"""Security and robustness: what the integration does with failing, hostile or oversized data.

Each test here covers one finding of the v0.9.0 security audit.
"""

from __future__ import annotations

import asyncio
from datetime import timedelta
import re
from typing import Any
from urllib.parse import urlsplit

from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.api import (
    MAX_RESPONSE_BYTES,
    EuroLeagueApi,
    EuroLeagueApiError,
    EuroLeagueRateLimitError,
    ResponseTooLarge,
    club_path,
    read_capped,
    season_path,
)
from custom_components.euroleague_tracker.const import (
    API_BASE,
    CATCH_UP_MAX,
    ERROR_BACKOFF_MAX,
    INTERVAL_IDLE,
    LIVE_BASE,
    READ_TRIES,
    ZONE_CATCH_UP,
    zone_store_key,
)

from .conftest import load, mock_api
from .test_init import _entry

V3 = f"{API_BASE}/v3/competitions/E"
NOW = "2026-11-27T15:00:00+00:00"
CREST = "https://media-cdn.incrowdsports.com/e33c6d1a-95ca-4dbc-b8cb-0201812104cc.png"  # ASVEL


def _calls(aioclient_mock, part: str) -> int:
    """Requests to one full URL, or to any URL whose path contains part."""
    if part.startswith("https://"):
        return sum(str(c[1]).split("?")[0] == part for c in aioclient_mock.mock_calls)
    return sum(part in urlsplit(str(c[1])).path for c in aioclient_mock.mock_calls)


async def _setup(hass: HomeAssistant):
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _minutes(hass: HomeAssistant, freezer: FrozenDateTimeFactory, n: int) -> None:
    for _ in range(n):
        freezer.tick(timedelta(minutes=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()


# --------------------------------------------------- F1: retries that never end


async def test_failing_shot_feed_is_given_up_after_three_tries(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(NOW)
    aioclient_mock.get(f"{LIVE_BASE}/Points", status=500)
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    coordinator = entry.runtime_data

    await _minutes(hass, freezer, 90)
    after_90 = _calls(aioclient_mock, "/Points")
    played = {code for (_, code) in coordinator._zone_tries}
    # Every finished game's shots asked for three times at most, then left out...
    assert played and all(t == READ_TRIES for t in coordinator._zone_tries.values())
    assert after_90 <= READ_TRIES * len(played) + 1  # +1: the latest final's own feeds
    # ...and nothing more after that: back to the normal 15-minute interval.
    await _minutes(hass, freezer, 60)
    assert _calls(aioclient_mock, "/Points") == after_90
    assert not coordinator._zones_pending
    assert coordinator.update_interval == INTERVAL_IDLE


async def test_empty_shot_feed_counts_as_a_failed_try(hass: HomeAssistant, aioclient_mock, freezer):
    """A forfeit or awarded game has no shots: it mustn't stay pending forever."""
    freezer.move_to(NOW)
    aioclient_mock.get(f"{LIVE_BASE}/Points", json={})
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    await _minutes(hass, freezer, 90)
    assert not entry.runtime_data._zones_pending


async def test_failing_past_round_standings_are_given_up(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(NOW)
    aioclient_mock.get(f"{V3}/seasons/E2026/rounds/3/basicstandings", status=404)
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    await _minutes(hass, freezer, 90)
    assert _calls(aioclient_mock, "/rounds/3/basicstandings") == READ_TRIES
    coordinator = entry.runtime_data
    assert coordinator._positions[("E2026", 3)] == {}
    assert not coordinator._positions_pending
    # The other rounds are still there.
    rounds = [p["round"] for p in coordinator.data.position_history]
    assert 3 not in rounds and 2 in rounds and 4 in rounds


async def test_catch_up_waits_longer_while_it_gets_nowhere(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(NOW)
    aioclient_mock.get(f"{LIVE_BASE}/Points", status=500)
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    coordinator = entry.runtime_data
    coordinator._catch_up = ZONE_CATCH_UP
    seen = []
    for _ in range(40):
        await _minutes(hass, freezer, 1)
        seen.append(coordinator.update_interval)
    assert max(seen) > ZONE_CATCH_UP
    assert all(i <= CATCH_UP_MAX for i in seen)


# --------------------------------------------- F10: backoff after failed updates


async def test_failed_updates_back_off_and_recover(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    coordinator = entry.runtime_data

    real = coordinator._update

    async def failing(now):
        raise EuroLeagueApiError("HTTP 503")

    coordinator._update = failing
    waits = []
    for _ in range(8):
        await coordinator.async_refresh()
        waits.append(coordinator.update_interval)
    assert waits == sorted(waits) and waits[0] >= timedelta(seconds=30)
    assert waits[-1] == ERROR_BACKOFF_MAX

    coordinator._update = real
    await coordinator.async_refresh()
    assert coordinator.last_update_success
    # The good update's own interval is back, and the next failure starts the backoff over.
    assert coordinator._failures == 0
    assert coordinator._good_interval == coordinator.update_interval <= INTERVAL_IDLE
    coordinator._back_off(EuroLeagueApiError("HTTP 503"))
    assert coordinator.update_interval == max(coordinator._good_interval, timedelta(seconds=30))


async def test_live_rate_limit_backs_off_from_the_live_interval(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    coordinator = entry.runtime_data
    coordinator._good_interval = timedelta(seconds=15)  # as during a game
    coordinator._back_off(EuroLeagueApiError("HTTP 500"))
    assert coordinator.update_interval == timedelta(seconds=30)
    coordinator._back_off(EuroLeagueApiError("HTTP 500"))
    assert coordinator.update_interval == timedelta(seconds=60)
    coordinator._back_off(EuroLeagueRateLimitError("429", retry_after=600))
    assert coordinator.update_interval == timedelta(seconds=600)


async def test_429_carries_retry_after(hass: HomeAssistant, aioclient_mock):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    aioclient_mock.get(f"{API_BASE}/v2/competitions/E/seasons", status=429, headers={"Retry-After": "120"})
    api = EuroLeagueApi(async_get_clientsession(hass), "E")
    with pytest.raises(EuroLeagueRateLimitError) as err:
        await api.seasons()
    assert err.value.retry_after == 120


async def test_rate_limited_optional_read_delays_the_next_update(
    hass: HomeAssistant, aioclient_mock, freezer
):
    freezer.move_to(NOW)
    aioclient_mock.get(f"{V3}/statistics/players/leaders", status=429, headers={"Retry-After": "300"})
    mock_api(aioclient_mock)
    entry = await _setup(hass)
    assert entry.state is ConfigEntryState.LOADED
    assert entry.runtime_data.update_interval >= timedelta(seconds=300)


# ------------------------------------------------ F2: a broken saved zones file


@pytest.mark.parametrize(
    "stored",
    [
        {"team": "OLY", "zones": ["not", "a", "dict"]},
        {"team": "OLY", "zones": {"E2026": ["x"]}},
        ["not a dict"],
        "a string",
        {"team": "OLY", "zones": {"E2026": {"140": {"rim": "bad"}}}},
        {"team": "OLY", "zones": {"E2026": {"140": {"rim": [5, 2]}}}},  # more made than attempted
        {"team": "OLY", "zones": {"E2026": {"140": {"rim": [True, 3]}}}},
    ],
)
async def test_broken_zones_file_never_blocks_setup(
    hass: HomeAssistant, aioclient_mock, freezer, hass_storage, stored: Any
):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)
    key = zone_store_key(entry.entry_id)
    hass_storage[key] = {"version": 1, "key": key, "data": stored}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED


async def test_good_saved_zones_are_kept_next_to_broken_ones(
    hass: HomeAssistant, aioclient_mock, freezer, hass_storage
):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)
    key = zone_store_key(entry.entry_id)
    good = {"rim": [3, 5], "paint": [1, 2]}
    hass_storage[key] = {
        "version": 1,
        "key": key,
        "data": {"team": "OLY", "zones": {"E2026": {"7": good, "8": {"rim": "bad"}, "x": good}}},
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    zones = entry.runtime_data._zones
    assert zones[("E2026", 7)]["rim"] == [3, 5]
    assert zones[("E2026", 7)]["mid_range"] == [0, 0]
    assert ("E2026", 8) not in zones or zones[("E2026", 8)] != {"rim": "bad"}


def test_valid_zone_counts():
    assert parser.valid_zone_counts({"rim": [1, 2]})["rim"] == [1, 2]
    for bad in (
        None,
        [],
        {"rim": [1]},
        {"rim": [3, 2]},
        {"rim": ["1", 2]},
        {"rim": [-1, 2]},
        {"rim": [1, 10**6]},
    ):
        assert parser.valid_zone_counts(bad) is None, bad


# --------------------------------------------- F11: nothing kept across seasons


async def test_a_new_season_forgets_the_last_ones_games(
    hass: HomeAssistant, aioclient_mock, freezer, hass_storage
):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)
    key = zone_store_key(entry.entry_id)
    old = {"rim": [3, 5]}
    hass_storage[key] = {"version": 1, "key": key, "data": {"team": "OLY", "zones": {"E2025": {"7": old}}}}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    # Last season's saved zones are dropped on the first update.
    assert not any(s == "E2025" for s, _ in coordinator._zones)

    for cache in (coordinator._positions, coordinator._game_best, coordinator._box_tries):
        cache[("E2025", 1)] = {} if cache is not coordinator._box_tries else 1  # type: ignore[index]
    coordinator._zone_tries[("E2025", 1)] = 1
    coordinator._lines_tried.add(140)
    await coordinator._new_season("E2026")
    for cache in (
        coordinator._zones,
        coordinator._positions,
        coordinator._game_best,
        coordinator._box_tries,
        coordinator._zone_tries,
    ):
        assert all(s == "E2026" for s, _ in cache)
    assert not coordinator._lines_tried


def test_expired_api_answers_are_pruned():
    api = EuroLeagueApi(session=None, competition="E")  # type: ignore[arg-type]
    from custom_components.euroleague_tracker.api import _CacheEntry

    api._cache["old"] = _CacheEntry(1, 0.0)
    api._cache["new"] = _CacheEntry(2, float("inf"))
    api.prune()
    assert list(api._cache) == ["new"]


# ------------------------------------------- F8: codes that go into URL paths


def test_codes_in_url_paths_are_checked():
    assert season_path("E2026") == "E2026" and season_path("U2025") == "U2025"
    assert club_path("OLY") == "OLY" and club_path("PAM") == "PAM"
    for bad in ("../x", "E2026/../../v1", "E2026?x=1", "E2026#", "", None, 2026, "e2026"):
        with pytest.raises(EuroLeagueApiError):
            season_path(bad)
    for bad in ("OL/Y", "..", "oly", "TOOLONG", None):
        with pytest.raises(EuroLeagueApiError):
            club_path(bad)


async def test_a_season_without_a_valid_code_is_an_api_error(hass: HomeAssistant, aioclient_mock):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    seasons = load("seasons.json")
    for s in seasons["data"]:
        s["code"] = "../../x"
    aioclient_mock.get(f"{API_BASE}/v2/competitions/E/seasons", json=seasons)
    api = EuroLeagueApi(async_get_clientsession(hass), "E")
    with pytest.raises(EuroLeagueApiError):
        await api.current_season()
    with pytest.raises(EuroLeagueApiError):
        await api.clubs("E2026/../../v1")


# --------------------------------------------------- F9: response size limit


async def test_oversized_responses_are_refused(hass: HomeAssistant, aioclient_mock):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    comp = f"{API_BASE}/v2/competitions/E"
    aioclient_mock.get(f"{comp}/seasons", content=b"[" + b"0," * (MAX_RESPONSE_BYTES // 2) + b"0]")
    aioclient_mock.get(
        f"{comp}/seasons/E2026/rounds", content=b"{}", headers={"Content-Length": str(MAX_RESPONSE_BYTES + 1)}
    )
    api = EuroLeagueApi(async_get_clientsession(hass), "E")
    with pytest.raises(EuroLeagueApiError, match="larger than"):
        await api.seasons()
    with pytest.raises(EuroLeagueApiError, match="larger than"):
        await api.rounds("E2026")


class _Chunked:
    """A response that arrives in network-sized pieces, like a real one."""

    def __init__(self, body: bytes, chunk: int = 16 * 1024, length: str | None = None) -> None:
        self.headers = {"Content-Length": length} if length else {}
        self.content = self
        self._parts = [body[i : i + chunk] for i in range(0, len(body), chunk)]

    async def iter_chunked(self, _n: int):
        for part in self._parts:
            await asyncio.sleep(0)
            yield part


async def test_read_capped_reads_the_whole_body():
    body = b"\x89PNG\r\n\x1a\n" + b"0" * (300 * 1024)
    assert await read_capped(_Chunked(body), 512 * 1024) == body  # type: ignore[arg-type]
    with pytest.raises(ResponseTooLarge):
        await read_capped(_Chunked(b"0" * (2 * 1024 * 1024)), 512 * 1024)  # type: ignore[arg-type]
    with pytest.raises(ResponseTooLarge):
        await read_capped(_Chunked(b"0", length=str(10**9)), 512 * 1024)  # type: ignore[arg-type]


# ------------------------------------------------ F4, F5: the crest endpoint


async def test_large_crest_is_served_whole(hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth):
    import base64

    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    png = b"\x89PNG\r\n\x1a\n" + bytes(range(256)) * 1200  # ~300 KB, many network chunks
    aioclient_mock.get(CREST, content=png)
    await _setup(hass)
    client = await hass_client_no_auth()
    resp = await client.get("/api/euroleague_tracker/crest/ASV")
    assert resp.status == 200
    assert base64.b64encode(png).decode() in await resp.text()


async def test_oversized_crest_is_refused(hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    aioclient_mock.get(CREST, content=b"\x89PNG\r\n\x1a\n" + b"0" * (2 * 1024 * 1024))
    await _setup(hass)
    client = await hass_client_no_auth()
    assert (await client.get("/api/euroleague_tracker/crest/ASV")).status == 404


async def test_failed_crest_fetch_is_remembered(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth
):
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    aioclient_mock.get(CREST, status=503)
    await _setup(hass)
    client = await hass_client_no_auth()

    statuses = await asyncio.gather(*(client.get("/api/euroleague_tracker/crest/ASV") for _ in range(10)))
    statuses += [await client.get("/api/euroleague_tracker/crest/ASV") for _ in range(10)]
    # 20 requests without a login, one outbound fetch; same answer as an unknown club.
    assert {r.status for r in statuses} == {404}
    assert _calls(aioclient_mock, CREST) == 1
    assert (await client.get("/api/euroleague_tracker/crest/ZZZ")).status == 404

    # Tried again once the failure has been remembered for a while.
    freezer.tick(timedelta(minutes=6))
    await client.get("/api/euroleague_tracker/crest/ASV")
    assert _calls(aioclient_mock, CREST) == 2


# ----------------------------------------------- F6: image URLs from the API


def test_image_urls_off_the_euroleague_hosts_are_dropped():
    evil = "https://tracker.example/pixel.png"
    game = {
        "gameCode": 1,
        "local": {"club": {"code": "OLY", "images": {"crest": "javascript:alert(1)"}}},
        "road": {"club": {"code": "ASV", "images": {"crest": evil}}},
    }
    summary = parser.summarize_game(game, "OLY")
    assert summary["opponent_logo"] is None
    row = {"rank": 1, "details": {"name": "X", "team": {"code": "OLY"}, "imageUrl": "javascript:alert(1)"}}
    assert parser._leader_row(row)["image"] is None
    ok = "https://media-cdn.cortextech.io/a.png"
    row["details"]["imageUrl"] = ok
    assert parser._leader_row(row)["image"] == ok


async def test_no_attribute_carries_an_image_from_another_host(hass: HomeAssistant, aioclient_mock, freezer):
    """Every image URL in the fixtures is pointed elsewhere; none reaches a state attribute."""
    freezer.move_to(NOW)

    def repoint(v: Any) -> Any:
        if isinstance(v, str) and v.startswith("https://media-cdn."):
            return "https://tracker.example/pixel.png"
        if isinstance(v, list):
            return [repoint(x) for x in v]
        if isinstance(v, dict):
            return {k: repoint(x) for k, x in v.items()}
        return v

    comp = f"{API_BASE}/v2/competitions/E"
    aioclient_mock.get(f"{comp}/seasons/E2026/games", json=repoint(load("games.json")))
    aioclient_mock.get(f"{V3}/statistics/players/leaders", json=repoint(load("leaders.json")))
    for rnd in range(1, 15):
        name = "standings_r14.json"
        aioclient_mock.get(f"{V3}/seasons/E2026/rounds/{rnd}/basicstandings", json=repoint(load(name)))
    aioclient_mock.get(f"{comp}/seasons/E2026/clubs/OLY/people", json=repoint(load("roster_oly.json")))
    mock_api(aioclient_mock)
    await _setup(hass)
    found = [
        (s.entity_id, v)
        for s in hass.states.async_all()
        for v in re.findall(r"https?://[^\s'\"]+", str(s.attributes))
        if "tracker.example" in v
    ]
    assert not found, found[:5]


# ------------------------------------------------------- F13: network scope

ALLOWED_HOSTS = {
    "api-live.euroleague.net",
    "live.euroleague.net",
    "media-cdn.incrowdsports.com",
    "media-cdn.cortextech.io",
}


async def test_only_the_euroleague_hosts_are_contacted(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth
):
    """Setup, catch-up, a live game and the crest view: every request goes to an expected host."""
    freezer.move_to(NOW)
    mock_api(aioclient_mock)
    aioclient_mock.get(CREST, content=b"\x89PNG\r\n\x1a\n" + b"0" * 64)
    aioclient_mock.get(re.compile(r".*"), status=404)  # records anything else instead of failing
    entry = await _setup(hass)
    await _minutes(hass, freezer, 5)
    client = await hass_client_no_auth()
    await client.get("/api/euroleague_tracker/crest/ASV")

    aioclient_mock.clear_requests()
    mock_api(aioclient_mock, live=True)
    aioclient_mock.get(re.compile(r".*"), status=404)
    freezer.move_to("2026-12-04T19:50:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    for _ in range(4):
        freezer.tick(timedelta(seconds=15))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()
    assert entry.runtime_data.data.state == "IN"

    hosts = {urlsplit(str(c[1])).hostname for c in aioclient_mock.mock_calls}
    assert hosts and hosts <= ALLOWED_HOSTS, hosts - ALLOWED_HOSTS
