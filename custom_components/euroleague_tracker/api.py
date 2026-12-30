"""Thin async client for EuroLeague's public (undocumented) API.

Every call to EuroLeague's servers lives in this module, so that if the API
changes shape or starts requiring a key, there is only one place to fix.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
import logging
import re
import time
from typing import Any

import aiohttp
from homeassistant.util.json import json_loads

from .const import (
    API_BASE,
    CACHE_CLUBS,
    CACHE_FINAL_BOX,
    CACHE_GAMES,
    CACHE_LEADERS,
    CACHE_PAST_GAMES,
    CACHE_ROSTER,
    CACHE_ROUND_HEADER,
    CACHE_ROUNDS,
    CACHE_SEASONS,
    CACHE_STANDINGS,
    CACHE_TEAM_STATS,
    LIVE_BASE,
    LIVE_HOLD_DEFAULT,
    LIVE_HOLD_MAX,
    LIVE_MIN_SPACING,
)
from .parser import parse_dt

_LOGGER = logging.getLogger(__name__)

TIMEOUT = aiohttp.ClientTimeout(total=30)
# The largest answers (the season's games, the leaders) are under 1 MB.
MAX_RESPONSE_BYTES = 5 * 1024 * 1024
# Codes that go into URL paths. The API's own values always match these.
SEASON_CODE = re.compile(r"[EU][0-9]{4}")
CLUB_CODE = re.compile(r"[A-Z0-9]{2,5}")
USER_AGENT = "ha-euroleague-tracker (+https://github.com/Big-Edge2297/ha-euroleague-tracker)"


class EuroLeagueApiError(Exception):
    """Raised when the API can't be reached or returns an unexpected answer."""


class EuroLeagueAuthError(EuroLeagueApiError):
    """Raised when the API starts refusing anonymous access."""


class EuroLeagueRateLimitError(EuroLeagueApiError):
    """Raised on HTTP 429; retry_after is the server's wait in seconds, when it gives one."""

    def __init__(self, message: str, retry_after: float | None = None) -> None:
        super().__init__(message)
        self.retry_after = retry_after


class ResponseTooLarge(Exception):
    """The body went over the size limit."""


async def read_capped(resp: aiohttp.ClientResponse, limit: int) -> bytes:
    """The whole body, or ResponseTooLarge once it passes limit bytes.

    resp.content.read(n) only returns what is buffered so far, so read to the end.
    """
    declared = resp.headers.get("Content-Length")
    if declared and declared.isdigit() and int(declared) > limit:
        raise ResponseTooLarge
    body = bytearray()
    async for chunk in resp.content.iter_chunked(64 * 1024):
        body += chunk
        if len(body) > limit:
            raise ResponseTooLarge
    return bytes(body)


def season_path(code: Any) -> str:
    """A season code safe to put in a URL path ("E2025", "U2025")."""
    if not isinstance(code, str) or not SEASON_CODE.fullmatch(code):
        raise EuroLeagueApiError(f"Unexpected season code from the API: {code!r}")
    return code


def club_path(code: Any) -> str:
    """A club code safe to put in a URL path ("OLY", "PAN")."""
    if not isinstance(code, str) or not CLUB_CODE.fullmatch(code):
        raise EuroLeagueApiError(f"Unexpected club code: {code!r}")
    return code


def _retry_after(value: str | None) -> float | None:
    if value and value.strip().isdigit():
        return float(value.strip())
    return None


def game_path(code: Any) -> int:
    """A game code safe to put in a URL query (a positive number)."""
    if isinstance(code, bool) or not isinstance(code, int | str):
        raise EuroLeagueApiError(f"Unexpected game code: {code!r}")
    text = str(code).strip()
    if not text.isascii() or not text.isdigit() or not 0 < int(text) < 100_000:
        raise EuroLeagueApiError(f"Unexpected game code: {code!r}")
    return int(text)


@dataclass
class LiveGate:
    """Spacing and rate-limit hold for live.euroleague.net, shared by every entry.

    All teams followed in Home Assistant talk to the same host, so they share one
    lock and one clock: requests are spaced out, and after a 429 none of them
    calls the host again until it said to (or LIVE_HOLD_DEFAULT seconds).
    """

    lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    last_call: float = 0.0
    hold_until: float = 0.0


@dataclass
class _CacheEntry:
    value: Any
    expires: float


@dataclass
class EuroLeagueApi:
    """Client with a small in-memory cache and live-host request spacing."""

    session: aiohttp.ClientSession
    competition: str = "E"
    gate: LiveGate = field(default_factory=LiveGate)
    _cache: dict[str, _CacheEntry] = field(default_factory=dict)

    # ------------------------------------------------------------------ basics

    async def _get_json(self, url: str, params: dict[str, Any] | None = None) -> Any:
        try:
            async with self.session.get(
                url,
                params=params,
                timeout=TIMEOUT,
                headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
            ) as resp:
                if resp.status in (401, 403):
                    raise EuroLeagueAuthError(f"EuroLeague API refused access ({resp.status}) for {url}")
                if resp.status == 429:
                    raise EuroLeagueRateLimitError(
                        "EuroLeague API rate limit reached", _retry_after(resp.headers.get("Retry-After"))
                    )
                if resp.status >= 400:
                    raise EuroLeagueApiError(f"HTTP {resp.status} for {url}")
                body = await read_capped(resp, MAX_RESPONSE_BYTES)
            if body.startswith(b"\xef\xbb\xbf"):
                body = body[3:]
            return json_loads(body) if body.strip() else None
        except ResponseTooLarge as err:
            raise EuroLeagueApiError(
                f"Response from {url} is larger than {MAX_RESPONSE_BYTES} bytes"
            ) from err
        except (TimeoutError, aiohttp.ClientError) as err:
            raise EuroLeagueApiError(f"Error talking to EuroLeague API: {err}") from err
        except (ValueError, RecursionError) as err:  # invalid or absurdly nested JSON
            raise EuroLeagueApiError(f"Invalid JSON from {url}") from err

    async def _cached(self, key: str, ttl: timedelta, url: str, params: dict[str, Any] | None = None) -> Any:
        now = time.monotonic()
        entry = self._cache.get(key)
        if entry and entry.expires > now:
            return entry.value
        value = await self._get_json(url, params)
        self._cache[key] = _CacheEntry(value, now + ttl.total_seconds())
        return value

    def prune(self) -> None:
        """Drop expired entries, so answers from a past season don't stay in memory."""
        now = time.monotonic()
        for key in [k for k, e in self._cache.items() if e.expires <= now]:
            del self._cache[key]

    def invalidate(self, prefix: str) -> None:
        """Drop cached entries whose key starts with prefix."""
        for key in [k for k in self._cache if k.startswith(prefix)]:
            del self._cache[key]

    async def _get_live(self, endpoint: str, season_code: str, game_code: int, *, fresh: bool = False) -> Any:
        """Call live.euroleague.net, spacing requests and honouring its rate limit.

        The host's caches hand out copies that can be half a minute old or more, each
        feed's its own (that is why the Header and the plays seemed to disagree).
        fresh adds a changing parameter, so the answer is the feed as it is now.
        """
        params: dict[str, Any] = {"gamecode": game_path(game_code), "seasoncode": season_path(season_code)}
        if fresh:
            params["_"] = time.time_ns() // 1_000_000
        gate = self.gate
        async with gate.lock:
            held = gate.hold_until - time.monotonic()
            if held > 0:
                raise EuroLeagueRateLimitError("EuroLeague live feed rate limited", held)
            wait = LIVE_MIN_SPACING - (time.monotonic() - gate.last_call)
            if wait > 0:
                await asyncio.sleep(wait)
            try:
                return await self._get_json(f"{LIVE_BASE}/{endpoint}", params)
            except EuroLeagueRateLimitError as err:
                hold = min(err.retry_after or LIVE_HOLD_DEFAULT, LIVE_HOLD_MAX)
                gate.hold_until = time.monotonic() + hold
                err.retry_after = hold
                raise
            finally:
                gate.last_call = time.monotonic()

    # ------------------------------------------------------- competition data

    @property
    def _comp(self) -> str:
        return f"{API_BASE}/v2/competitions/{self.competition}"

    async def seasons(self) -> list[dict[str, Any]]:
        data = await self._cached("seasons", CACHE_SEASONS, f"{self._comp}/seasons")
        return data.get("data", []) if isinstance(data, dict) else []

    async def current_season(self, now: datetime | None = None) -> dict[str, Any]:
        """Return the season whose date range contains now (else the newest)."""
        now = now or datetime.now(UTC)
        seasons = await self.seasons()
        if not seasons:
            raise EuroLeagueApiError("No seasons returned by the API")
        for season in seasons:
            start = parse_dt(season.get("startDate"))
            end = parse_dt(season.get("endDate"))
            if start and end and start <= now <= end:
                return _checked_season(season)
        return _checked_season(max(seasons, key=lambda s: s.get("year") or 0))

    async def clubs(self, season_code: str) -> list[dict[str, Any]]:
        data = await self._cached(
            f"clubs:{season_code}", CACHE_CLUBS, f"{self._comp}/seasons/{season_path(season_code)}/clubs"
        )
        return data.get("data", []) if isinstance(data, dict) else []

    async def rounds(self, season_code: str) -> list[dict[str, Any]]:
        data = await self._cached(
            f"rounds:{season_code}", CACHE_ROUNDS, f"{self._comp}/seasons/{season_path(season_code)}/rounds"
        )
        return data.get("data", []) if isinstance(data, dict) else []

    async def games(self, season_code: str, *, force: bool = False) -> list[dict[str, Any]]:
        """All games of the season (~750 KB, so it is cached for hours)."""
        key = f"games:{season_code}"
        if force:
            self.invalidate(key)
        data = await self._cached(key, CACHE_GAMES, f"{self._comp}/seasons/{season_path(season_code)}/games")
        return _games_of(data)

    async def past_games(self, season_code: str) -> list[dict[str, Any]]:
        """A finished season's games, kept for an hour: long enough for every followed
        team's first update and an options reload, short enough not to hold them."""
        data = await self._cached(
            f"past:{season_code}", CACHE_PAST_GAMES, f"{self._comp}/seasons/{season_path(season_code)}/games"
        )
        return _games_of(data)

    async def team_traditional(self, season_code: str) -> Any:
        """Per-game averages for every club, used to rank the team."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/teams/traditional"
        params = {"seasonMode": "Single", "seasonCode": season_path(season_code), "statisticMode": "PerGame"}
        return await self._cached(f"teamtrad:{season_code}", CACHE_TEAM_STATS, url, params)

    async def team_advanced(self, season_code: str) -> Any:
        """Every club's shooting efficiency, rebound shares and ratios (eFG%, TS%, OREB%...)."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/teams/advanced"
        params = {"seasonMode": "Single", "seasonCode": season_path(season_code), "statisticMode": "PerGame"}
        return await self._cached(f"teamadv:{season_code}", CACHE_TEAM_STATS, url, params)

    async def team_opponents(self, season_code: str) -> Any:
        """What every club's opponents averaged against it: points allowed, their shooting..."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/teams/opponentsTraditional"
        params = {"seasonMode": "Single", "seasonCode": season_path(season_code), "statisticMode": "PerGame"}
        return await self._cached(f"teamopp:{season_code}", CACHE_TEAM_STATS, url, params)

    async def roster(self, season_code: str, club_code: str) -> list[dict[str, Any]]:
        """The club's people this season: players, coaches and staff."""
        data = await self._cached(
            f"roster:{season_code}:{club_code}",
            CACHE_ROSTER,
            f"{self._comp}/seasons/{season_path(season_code)}/clubs/{club_path(club_code)}/people",
        )
        return data if isinstance(data, list) else []

    async def player_traditional(self, season_code: str) -> Any:
        """Per-game averages for every player in the league (~200 KB), for the roster."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/players/traditional"
        params = {
            "seasonMode": "Single",
            "seasonCode": season_path(season_code),
            "statisticMode": "PerGame",
            "limit": 500,
        }
        return await self._cached(f"playertrad:{season_code}", CACHE_TEAM_STATS, url, params)

    async def player_advanced(self, season_code: str) -> Any:
        """Every player's shooting efficiency, rebound shares and ratios, for the player page."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/players/advanced"
        params = {
            "seasonMode": "Single",
            "seasonCode": season_path(season_code),
            "statisticMode": "PerGame",
            "limit": 500,
        }
        return await self._cached(f"playeradv:{season_code}", CACHE_TEAM_STATS, url, params)

    async def standings(self, season_code: str, round_number: int, *, force: bool = False) -> dict[str, Any]:
        key = f"standings:{season_code}:{round_number}"
        if force:
            self.invalidate(key)
        url = (
            f"{API_BASE}/v3/competitions/{self.competition}/seasons/{season_path(season_code)}"
            f"/rounds/{int(round_number)}/basicstandings"
        )
        data = await self._cached(key, CACHE_STANDINGS, url)
        return data if isinstance(data, dict) else {}

    async def team_stats(self, season_code: str, club_code: str) -> dict[str, Any]:
        url = f"{API_BASE}/v3/competitions/{self.competition}/seasons/{season_path(season_code)}/clubs/{club_path(club_code)}/stats"
        data = await self._cached(f"teamstats:{season_code}:{club_code}", CACHE_TEAM_STATS, url)
        if isinstance(data, list):
            data = data[0] if data else {}
        return data if isinstance(data, dict) else {}

    async def leaders(self, season_code: str) -> dict[str, Any]:
        """League leaders by category (~740 KB, cached for 12 hours)."""
        url = f"{API_BASE}/v3/competitions/{self.competition}/statistics/players/leaders"
        params = {
            "seasonMode": "Single",
            "seasonCode": season_path(season_code),
            "statisticMode": "PerGame",
            "category": "Score",
        }
        data = await self._cached(f"leaders:{season_code}", CACHE_LEADERS, url, params)
        return data if isinstance(data, dict) else {}

    # -------------------------------------------------------------- live data

    async def _live_cached(
        self, endpoint: str, season_code: str, game_code: int, ttl: timedelta
    ) -> dict[str, Any]:
        """A live feed shared by every followed team for ttl; an empty answer isn't kept."""
        key = f"live:{endpoint}:{season_code}:{game_code}"
        now = time.monotonic()
        entry = self._cache.get(key)
        if entry and entry.expires > now:
            return entry.value  # type: ignore[no-any-return]
        value = await self._get_live(endpoint, season_code, game_code) or {}
        if value:
            self._cache[key] = _CacheEntry(value, time.monotonic() + ttl.total_seconds())
        return value

    async def final_boxscore(self, season_code: str, game_code: int) -> dict[str, Any]:
        """A finished game's box score (for top performers and player lines), kept for hours."""
        return await self._live_cached("Boxscore", season_code, game_code, CACHE_FINAL_BOX)

    async def round_header(self, season_code: str, game_code: int) -> dict[str, Any]:
        """Another game of the round's Header, shared for most of a minute."""
        return await self._live_cached("Header", season_code, game_code, CACHE_ROUND_HEADER)

    async def header(self, season_code: str, game_code: int) -> dict[str, Any]:
        return await self._get_live("Header", season_code, game_code, fresh=True) or {}

    async def boxscore(self, season_code: str, game_code: int) -> dict[str, Any]:
        return await self._get_live("Boxscore", season_code, game_code) or {}

    async def play_by_play(self, season_code: str, game_code: int) -> dict[str, Any]:
        return await self._get_live("PlayByPlay", season_code, game_code, fresh=True) or {}

    async def shots(self, season_code: str, game_code: int) -> dict[str, Any]:
        """Shot locations ("Points" feed), made and missed field goals."""
        return await self._get_live("Points", season_code, game_code) or {}

    async def comparison(self, season_code: str, game_code: int) -> dict[str, Any]:
        """Team comparison ("Comparison" feed): bench points, biggest run and lead."""
        return await self._get_live("Comparison", season_code, game_code) or {}

    async def evolution(self, season_code: str, game_code: int) -> dict[str, Any]:
        """Score after every minute ("Evolution" feed)."""
        return await self._get_live("Evolution", season_code, game_code) or {}


def _games_of(data: Any) -> list[dict[str, Any]]:
    """The games in a games answer; one without a proper game number is left out."""
    games = data.get("data") if isinstance(data, dict) else None
    if not isinstance(games, list):
        return []
    if all(isinstance(g, dict) and _good_code(g.get("gameCode")) for g in games):
        return games  # the usual case: the cached list itself, so results built from it are kept
    return [g for g in games if isinstance(g, dict) and _good_code(g.get("gameCode"))]


def _good_code(code: Any) -> bool:
    return isinstance(code, int) and not isinstance(code, bool) and 0 < code < 100_000


def _checked_season(season: Any) -> dict[str, Any]:
    if not isinstance(season, dict):
        raise EuroLeagueApiError("Unexpected season from the API")
    season_path(season.get("code"))
    return season
