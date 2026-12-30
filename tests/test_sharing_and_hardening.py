"""Several followed teams share one client; odd API answers and image URLs are refused."""

from __future__ import annotations

import re

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_capture_events

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.api import EuroLeagueApiError, game_path, season_path
from custom_components.euroleague_tracker.const import (
    API_BASE,
    CONF_COMPETITION,
    CONF_FOLLOWED,
    CONF_LIVE_INTERVAL,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
    EVENT_NAME,
    FORMATS,
)
from custom_components.euroleague_tracker.crest import allowed_source

from .conftest import load, mock_api
from .test_live_feeds import GAME, LIVE_AT, _count, _entry, _round_live_games, _seconds, _setup

V2 = f"{API_BASE}/v2/competitions/E"
V3 = f"{API_BASE}/v3/competitions/E"
TRICK = "https://tracker.example\\@media-cdn.incrowdsports.com/pixel.png"


def _team_entry(code: str, name: str) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id=f"E_{code}",
        title=f"{name} (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: code, CONF_TEAM_NAME: name},
        options={CONF_LIVE_INTERVAL: 15},
    )


def _mock_other_team(aioclient_mock, code: str) -> None:
    aioclient_mock.get(f"{V2}/seasons/E2026/clubs/{code}/people", json=[])
    aioclient_mock.get(f"{V3}/seasons/E2026/clubs/{code}/stats", json={})


# ------------------------------------------------------------- shared client


async def test_followed_teams_share_downloads(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    _mock_other_team(aioclient_mock, "PAN")
    _mock_other_team(aioclient_mock, "MAD")
    mock_api(aioclient_mock)
    entries = [_entry(15), _team_entry("PAN", "Panathinaikos"), _team_entry("MAD", "Real Madrid")]
    for entry in entries:
        await _setup(hass, entry)
    assert all(e.state is ConfigEntryState.LOADED for e in entries)
    assert len({id(e.runtime_data.api) for e in entries}) == 1
    calls = [str(c[1]) for c in aioclient_mock.mock_calls]
    # League-wide answers are read once for all three teams.
    for heavy in ("/seasons/E2026/games", "/statistics/players/leaders", "/statistics/players/traditional"):
        assert sum(heavy in c for c in calls) == 1, heavy
    assert sum(c.endswith("/seasons/E2025/games") for c in calls) == 1


async def test_the_shared_client_survives_an_options_reload(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    api = entry.runtime_data.api
    aioclient_mock.mock_calls.clear()
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_LIVE_INTERVAL: 10})
    await hass.async_block_till_done()
    assert entry.runtime_data.api is api
    # The season's games, the leaders and the past seasons come from the cache.
    calls = [str(c[1]) for c in aioclient_mock.mock_calls]
    assert not any(c.endswith("/games") or "leaders" in c for c in calls)


async def test_a_rate_limited_round_header_is_held(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-25T18:30:00+00:00")
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=141&"), status=429, headers={"Retry-After": "3600"})
    mock_api(aioclient_mock, games=_round_live_games())
    await _setup(hass, _entry(15))
    before = _count(aioclient_mock, "Header", 141)
    await _seconds(hass, freezer, 240, step=60)
    assert _count(aioclient_mock, "Header", 141) == before
    # Held 5 minutes at most, though it asked for an hour: the live score mustn't freeze.
    await _seconds(hass, freezer, 180, step=60)
    assert _count(aioclient_mock, "Header", 141) > before


# ------------------------------------------------------------ fewer writes


async def test_an_update_with_nothing_new_writes_nothing(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    await _setup(hass, _entry(15))
    for _ in range(8):  # the first minutes catch up on finished rounds and games
        await _seconds(hass, freezer, 60, step=60)
    changes = async_capture_events(hass, "state_changed")
    for _ in range(4):
        await _seconds(hass, freezer, 900, step=900)
    changed = {e.data["entity_id"]: _diff(e.data["old_state"], e.data["new_state"]) for e in changes}
    assert changed == {}


async def test_finished_rounds_and_best_lines_are_saved(
    hass: HomeAssistant, aioclient_mock, freezer, hass_storage
):
    from custom_components.euroleague_tracker.const import zone_store_key

    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    for _ in range(6):
        await _seconds(hass, freezer, 60, step=60)
    await _seconds(hass, freezer, 15, step=15)  # the delayed save
    saved = hass_storage[zone_store_key(entry.entry_id)]["data"]
    assert saved["positions"]["E2026"]
    assert saved["best"]["E2026"]
    first = next(iter(saved["positions"]["E2026"].values()))
    assert "position" in first
    # The round being played isn't saved: its table can still change.
    season, current = entry.runtime_data._current_round
    assert str(current) not in saved["positions"][season]


# ----------------------------------------------------------- basket events


async def test_basket_events_carry_the_player_code(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    pbp = load("pbp_140_live.json")
    last = pbp["ThirdQuarter"].pop()
    mock_api(aioclient_mock, live=True, feeds={"PlayByPlay": pbp})
    await _setup(hass, _entry(5))
    events = async_capture_events(hass, EVENT_NAME)
    pbp["ThirdQuarter"].append(last)
    aioclient_mock.clear_requests()
    mock_api(aioclient_mock, live=True, feeds={"PlayByPlay": pbp})
    await _seconds(hass, freezer, 15)
    scored = [e.data for e in events if e.data["type"] in ("team_scored", "opponent_scored")]
    assert scored
    assert all(e["player_code"] == parser.player_code(last.get("PLAYER_ID")) for e in scored)


def test_eurocup_schedule_labels_use_its_format():
    def ko(code, phase, local, road):
        return {
            "gameCode": code,
            "date": f"2027-03-0{code}T18:00:00Z",
            "phaseType": {"code": phase},
            "group": {"rawName": "EIGHTHFINALS A"},
            "played": False,
            "local": {"club": {"code": local}},
            "road": {"club": {"code": road}},
        }

    games = [ko(1, "8F", "PAR", "VAL"), ko(2, "8F", "VAL", "PAR")]
    labels = [s["label"] for s in parser.schedule(games, "PAR", FORMATS["U"])]
    calendar = parser.calendar_events(games, "PAR", "EuroCup", FORMATS["U"])
    assert labels[1].endswith("Game 2")
    assert labels[1] in calendar[1]["description"]


# -------------------------------------------------------------- hardening


def test_image_urls_that_browsers_read_differently_are_refused():
    assert parser.safe_image(TRICK) is None
    assert not allowed_source(TRICK)
    for bad in (
        "https://user@media-cdn.cortextech.io/a.png",
        "https://media-cdn.cortextech.io:8443/a.png",
        "https://media-cdn.cortextech.io /a.png",
        "https://media-cdn.cortextech.io\t/a.png",
        "http://media-cdn.cortextech.io/a.png",
    ):
        assert parser.safe_image(bad) is None, bad
    assert parser.safe_image("https://media-cdn.cortextech.io/a.png")


def test_codes_must_match_exactly():
    for bad in ("E2026\n", "E２０２６", "E2026x"):
        try:
            season_path(bad)
        except EuroLeagueApiError:
            continue
        raise AssertionError(bad)
    for bad in ("141x", "١٤١", True, None, -1, 0):
        try:
            game_path(bad)
        except EuroLeagueApiError:
            continue
        raise AssertionError(bad)
    assert game_path("141") == 141


async def test_a_headshot_with_a_tricky_url_isnt_shown(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    roster = load("roster_oly.json")
    first = next(p for p in roster if p["type"] == "J")
    first["images"] = {"headshot": TRICK}
    aioclient_mock.get(f"{V2}/seasons/E2026/clubs/OLY/people", json=roster)
    mock_api(aioclient_mock)
    entry = _entry(15)
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, CONF_FOLLOWED: [first["person"]["code"]]}
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    pictures = [s.attributes.get("entity_picture") for s in hass.states.async_all()]
    assert TRICK not in pictures
    assert not any(p and "tracker.example" in p for p in pictures)


async def test_headshots_come_through_home_assistant(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth
):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    players = entry.runtime_data.data.roster["players"]
    with_picture = next(p for p in players if p["headshot"])
    assert with_picture["headshot"] == f"/api/euroleague_tracker/player/{with_picture['code']}"
    source = hass.data[DOMAIN]["headshots"][with_picture["code"]]
    png = b"\x89PNG\r\n\x1a\n" + b"1" * 32
    aioclient_mock.get(source, content=png)
    client = await hass_client_no_auth()
    resp = await client.get(with_picture["headshot"])
    assert resp.status == 200
    assert resp.content_type == "image/png"
    assert resp.headers["X-Content-Type-Options"] == "nosniff"
    assert await resp.read() == png
    assert (await client.get("/api/euroleague_tracker/player/999999")).status == 404


async def test_a_malformed_game_code_doesnt_fail_the_update(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-25T18:30:00+00:00")
    games = _round_live_games()
    for g in games["data"]:
        if g["gameCode"] == 141:
            g["gameCode"] = "141x"
    mock_api(aioclient_mock, games=games)
    entry = _entry(15)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED


async def test_absurdly_nested_json_is_an_api_error(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    aioclient_mock.get(f"{V3}/statistics/players/leaders", text="[" * 100000)
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get(GAME) is not None


async def test_a_json_answer_with_a_byte_order_mark_is_read(hass: HomeAssistant, aioclient_mock, freezer):
    import json

    freezer.move_to("2026-11-27T15:00:00+00:00")
    aioclient_mock.get(f"{V2}/seasons", content=b"\xef\xbb\xbf" + json.dumps(load("seasons.json")).encode())
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED


def _diff(old, new):
    keys = set(old.attributes) | set(new.attributes)
    return sorted(k for k in keys if old.attributes.get(k) != new.attributes.get(k)) + (
        ["state"] if old.state != new.state else []
    )


def test_the_card_shows_the_same_club_codes():
    """const.SHOWN_CODES and the card's clubs.ts must list the same codes."""
    import pathlib

    from custom_components.euroleague_tracker.const import SHOWN_CODES

    text = (pathlib.Path(__file__).parent.parent / "src" / "clubs.ts").read_text()
    pairs = dict(re.findall(r'^\s+([A-Z0-9]+): "([A-Z0-9]+)"', text, re.M))
    assert pairs == SHOWN_CODES


async def test_league_leader_photos_come_through_home_assistant(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    rows = [r for rows in entry.runtime_data.data.leaders["league"].values() for r in rows]
    assert rows
    assert all(r["image"] is None or r["image"].startswith("/api/euroleague_tracker/player/") for r in rows)
    assert any(r["image"] for r in rows)


async def _headshot_setup(hass, aioclient_mock, freezer, hass_client_no_auth):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(15)
    await _setup(hass, entry)
    player = next(p for p in entry.runtime_data.data.roster["players"] if p["headshot"])
    source = hass.data[DOMAIN]["headshots"][player["code"]]
    return player["headshot"], source, await hass_client_no_auth()


async def test_a_full_size_headshot_is_served(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth
):
    path, source, client = await _headshot_setup(hass, aioclient_mock, freezer, hass_client_no_auth)
    big = b"\x89PNG\r\n\x1a\n" + b"1" * (1536 * 1024)  # 1.5 MB, larger than any crest
    aioclient_mock.get(source, content=big)
    resp = await client.get(path)
    assert resp.status == 200
    assert len(await resp.read()) == len(big)


async def test_a_headshot_redirect_on_the_image_hosts_is_followed(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth
):
    path, source, client = await _headshot_setup(hass, aioclient_mock, freezer, hass_client_no_auth)
    moved = "https://media-cdn.cortextech.io/moved/photo.png"
    aioclient_mock.get(source, status=302, headers={"Location": moved})
    aioclient_mock.get(moved, content=b"\x89PNG\r\n\x1a\n" + b"1" * 32)
    assert (await client.get(path)).status == 200


async def test_a_headshot_redirect_elsewhere_is_refused_and_logged(
    hass: HomeAssistant, aioclient_mock, freezer, hass_client_no_auth, caplog
):
    path, source, client = await _headshot_setup(hass, aioclient_mock, freezer, hass_client_no_auth)
    aioclient_mock.get(source, status=302, headers={"Location": "https://tracker.example/pixel.png"})
    assert (await client.get(path)).status == 404
    assert "can't be shown: redirect to another host" in caplog.text
