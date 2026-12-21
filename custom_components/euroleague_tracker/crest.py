"""Club crests on a light disc, and player headshots, served through Home Assistant.

Crests: Home Assistant shows an entity's picture as it is, and several clubs'
crests are black or dark grey; this view serves each crest inside a small SVG
with a white circle behind it.

Headshots: served as they are, so the browser only ever talks to Home Assistant
and EuroLeague's image host never sees your dashboard's address.

The rest of this note is about crests; headshots work the same way.

Home Assistant shows an entity's picture as it is, and several clubs' crests
are black or dark grey (ASVEL, Partizan, Virtus, Beşiktaş, Paris). This view
serves each crest inside a small SVG with a white circle behind it.

The images are public EuroLeague crests, so the view needs no login (the
frontend loads entity pictures with a plain <img>). It only ever serves crests
the integration has seen in EuroLeague data, from the EuroLeague image hosts;
the image is fetched once, size-limited and embedded as a raster data URI, so
nothing in the response can run script. A failed fetch is remembered for a few
minutes and only one fetch per club runs at a time, so requests to this view
can't turn into a stream of outbound requests. Unknown clubs and failed fetches
get the same 404.
"""

from __future__ import annotations

import asyncio
import base64
import logging
import re
import time
from typing import Any
from urllib.parse import urljoin

import aiohttp
from aiohttp import web
from homeassistant.components.http import HomeAssistantView  # type: ignore[attr-defined]
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import ResponseTooLarge, read_capped
from .const import DOMAIN, IMAGE_HOSTS
from .parser import image_allowed

CREST_PATH = f"/api/{DOMAIN}/crest"
PLAYER_PATH = f"/api/{DOMAIN}/player"
CODE = re.compile(r"[A-Z0-9]{2,5}")
PLAYER_CODE = re.compile(r"[A-Z0-9]{1,12}")
MAX_CACHED = 200  # images held in memory per view
MAX_CACHED_BYTES = 32 * 1024 * 1024  # and at most this much of them

_LOGGER = logging.getLogger(__name__)
ALLOWED_HOSTS = IMAGE_HOSTS
MAX_BYTES = 512 * 1024
HEADSHOT_MAX_BYTES = 4 * 1024 * 1024
# Only the formats sniff() accepts, so a CDN that picks by Accept never sends AVIF or SVG.
ACCEPT = "image/webp,image/png,image/jpeg,image/gif;q=0.8"
CACHE_SECONDS = 24 * 3600
FAIL_SECONDS = 5 * 60
TIMEOUT = aiohttp.ClientTimeout(total=10)


def crest_url(code: str | None) -> str | None:
    """The entity picture for a club, or None for a code we can't serve."""
    return f"{CREST_PATH}/{code}" if code and CODE.fullmatch(code) else None


def allowed_source(url: str | None) -> bool:
    """Only plain https images from the EuroLeague image hosts (see parser.image_allowed)."""
    return image_allowed(url)


def headshot_url(code: str | None) -> str | None:
    """A player's picture through Home Assistant, or None for a code we can't serve."""
    return f"{PLAYER_PATH}/{code}" if code and PLAYER_CODE.fullmatch(code) else None


@callback
def remember_headshots(
    hass: HomeAssistant, players: list[dict[str, Any]], key: str = "headshot"
) -> list[dict[str, Any]]:
    """Note each player's picture (under key) and give the players back pointing at this view."""
    known: dict[str, str] = hass.data.setdefault(DOMAIN, {}).setdefault("headshots", {})
    out = []
    for p in players:
        code, url = p.get("code"), p.get(key)
        local = headshot_url(code) if allowed_source(url) else None
        if local and isinstance(code, str) and isinstance(url, str):
            known[code] = url
        out.append({**p, key: local})
    return out


@callback
def remember_crests(hass: HomeAssistant, crests: dict[str, str | None]) -> None:
    """Note the crest URL of each club seen in the API data."""
    known: dict[str, str] = hass.data.setdefault(DOMAIN, {}).setdefault("crests", {})
    for code, url in crests.items():
        if code and CODE.fullmatch(code) and allowed_source(url):
            known[code] = url  # type: ignore[assignment]


def sniff(body: bytes) -> str | None:
    """The image type from its first bytes, for the raster formats we accept."""
    if body.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if body.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if body[:4] == b"RIFF" and body[8:12] == b"WEBP":
        return "image/webp"
    if body[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    return None


def disc_svg(image: bytes, content_type: str) -> str:
    data = base64.b64encode(image).decode("ascii")
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
        '<circle cx="50" cy="50" r="50" fill="#ffffff"/>'
        f'<image href="data:{content_type};base64,{data}" x="14" y="14" width="72" height="72" '
        'preserveAspectRatio="xMidYMid meet"/></svg>'
    )


class _ImageView(HomeAssistantView):
    """GET <url>/{code}: an image the integration has seen in EuroLeague data, fetched once."""

    requires_auth = False
    store: str
    pattern: re.Pattern[str]

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        # code -> (when, source, body or None for a failed fetch, content type).
        # Keys are codes seen in EuroLeague data only, and at most MAX_CACHED of them.
        self._cache: dict[str, tuple[float, str, bytes | None, str]] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._warned: set[str] = set()

    def _fresh(self, code: str, source: str) -> tuple[float, str, bytes | None, str] | None:
        cached = self._cache.get(code)
        if cached is None or cached[1] != source:
            return None
        ttl = CACHE_SECONDS if cached[2] is not None else FAIL_SECONDS
        return cached if time.monotonic() - cached[0] <= ttl else None

    def _keep(self, code: str, entry: tuple[float, str, bytes | None, str]) -> None:
        self._cache.pop(code, None)
        size = len(entry[2] or b"")
        while self._cache and (
            len(self._cache) >= MAX_CACHED
            or sum(len(c[2] or b"") for c in self._cache.values()) + size > MAX_CACHED_BYTES
        ):
            self._cache.pop(next(iter(self._cache)))  # the oldest
        self._cache[code] = entry

    async def get(self, request: web.Request, code: str) -> web.Response:
        if not self.pattern.fullmatch(code):
            return web.Response(status=404)
        source = (self.hass.data.get(DOMAIN) or {}).get(self.store, {}).get(code)
        if not allowed_source(source):
            return web.Response(status=404)
        cached = self._fresh(code, source)
        if cached is None:
            # One fetch per image at a time; requests that arrive meanwhile share its result.
            async with self._locks.setdefault(code, asyncio.Lock()):
                cached = self._fresh(code, source)
                if cached is None:
                    body, content_type = await self._fetch(source)
                    cached = (time.monotonic(), source, body, content_type)
                    self._keep(code, cached)
        if cached[2] is None:
            return web.Response(status=404)
        return web.Response(
            body=cached[2],
            content_type=cached[3],
            headers={
                "Cache-Control": f"public, max-age={CACHE_SECONDS}",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'none'",
            },
        )

    max_bytes = MAX_BYTES

    def _wrap(self, image: bytes, content_type: str) -> tuple[bytes, str]:
        return image, content_type

    async def _fetch(self, source: str) -> tuple[bytes | None, str]:
        session = async_get_clientsession(self.hass)
        url = source
        try:
            # A redirect is followed only to another URL on the image hosts, twice at most.
            for _hop in range(3):
                # No Referer or cookies go with it: EuroLeague only sees Home Assistant asking.
                async with session.get(
                    url, timeout=TIMEOUT, allow_redirects=False, headers={"Accept": ACCEPT}
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        target = urljoin(url, resp.headers.get("Location", ""))
                        if not allowed_source(target):
                            return self._failed(source, f"redirect to another host ({resp.status})")
                        url = target
                        continue
                    if resp.status != 200:
                        return self._failed(source, f"HTTP {resp.status}")
                    body = await read_capped(resp, self.max_bytes)
                    break
            else:
                return self._failed(source, "too many redirects")
        except ResponseTooLarge:
            return self._failed(source, f"larger than {self.max_bytes // 1024} KB")
        except (aiohttp.ClientError, TimeoutError) as err:
            return self._failed(source, repr(err))
        if not body:
            return self._failed(source, "empty answer")
        # Go by the bytes, not the header: CDNs label images inconsistently, and
        # only plain raster images are ever served (never SVG or HTML).
        content_type = sniff(body)
        if not content_type:
            return self._failed(source, f"not a PNG, JPEG, WebP or GIF (starts {body[:12]!r})")
        return self._wrap(body, content_type)

    def _failed(self, source: str, why: str) -> tuple[None, str]:
        """Say once per image why it can't be shown (it's tried again in 5 minutes)."""
        if source not in self._warned:
            self._warned.add(source)
            _LOGGER.warning("Image %s can't be shown: %s", source, why)
        return None, ""


class CrestView(_ImageView):
    """GET /api/euroleague_tracker/crest/{code}: the crest on a white disc."""

    url = CREST_PATH + "/{code}"
    name = f"api:{DOMAIN}:crest"
    store = "crests"
    pattern = CODE

    def _wrap(self, image: bytes, content_type: str) -> tuple[bytes, str]:
        return disc_svg(image, content_type).encode(), "image/svg+xml"


class HeadshotView(_ImageView):
    """GET /api/euroleague_tracker/player/{code}: the player's headshot as it is."""

    url = PLAYER_PATH + "/{code}"
    name = f"api:{DOMAIN}:player"
    store = "headshots"
    pattern = PLAYER_CODE
    max_bytes = HEADSHOT_MAX_BYTES  # full-size photos, larger than crests


def crests_from(data: Any) -> dict[str, str | None]:
    """Every club crest in one update's data (standings, round scoreboard, game)."""
    pairs: list[tuple[Any, Any]] = [
        (row.get("code"), row.get("crest")) for row in getattr(data, "standings", None) or []
    ]
    pairs += list(((getattr(data, "scoreboard", None) or {}).get("crests") or {}).items())
    game = getattr(data, "game", None) or {}
    pairs += [
        (game.get("team_abbr"), game.get("team_logo")),
        (game.get("opponent_abbr"), game.get("opponent_logo")),
    ]
    return {code: url for code, url in pairs if isinstance(code, str) and code}
