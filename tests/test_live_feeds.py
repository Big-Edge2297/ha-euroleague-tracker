"""Live games: how often each feed is read, the running clock, timeouts, and the round's other live games."""

from __future__ import annotations

import copy
from datetime import timedelta
import re
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMockResponse

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import (
    CONF_COMPETITION,
    CONF_LIVE_INTERVAL,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
    INTERVAL_ROUND_LIVE,
    LIVE_BASE,
)

from .conftest import load, mock_api

LIVE_AT = "2026-11-25T19:05:00+00:00"  # game 140, OLY v HTA, in the 3rd quarter
GAME = "sensor.olympiacos_piraeus_euroleague_game"


def _entry(interval: int = 5) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        title="Olympiacos Piraeus (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
        options={CONF_LIVE_INTERVAL: interval},
    )


async def _setup(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


async def _seconds(hass: HomeAssistant, freezer: FrozenDateTimeFactory, n: int, step: int = 5) -> None:
    for _ in range(n // step):
        freezer.tick(timedelta(seconds=step))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()


def _count(aioclient_mock, feed: str, game: int | None = None) -> int:
    return sum(
        f"/api/{feed}" in str(c[1]) and (game is None or f"gamecode={game}&" in str(c[1]))
        for c in aioclient_mock.mock_calls
    )


class _Header:
    """A live header the test can change between updates."""

    def __init__(self, **changes: Any) -> None:
        self.value = load("header_140_live.json")
        self.value.update(changes)

    async def __call__(self, method, url, data):
        return AiohttpClientMockResponse(method, url, json=copy.deepcopy(self.value))


def _with_header(aioclient_mock, header: _Header, **kwargs) -> None:
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), side_effect=header)
    mock_api(aioclient_mock, live=True, **kwargs)


# ----------------------------------------------------- how often feeds are read


async def test_score_and_clock_every_update_the_rest_less_often(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    _with_header(aioclient_mock, _Header())
    await _setup(hass, _entry(5))
    aioclient_mock.mock_calls.clear()

    await _seconds(hass, freezer, 60)
    assert _count(aioclient_mock, "Header", 140) == 12  # every 5 s
    assert _count(aioclient_mock, "Boxscore", 140) <= 2  # every 30 s
    assert _count(aioclient_mock, "PlayByPlay", 140) <= 2  # every 30 s while the score stands still
    assert _count(aioclient_mock, "Points", 140) <= 1  # every 60 s
    assert _count(aioclient_mock, "Evolution", 140) <= 1


async def test_a_basket_reads_the_play_by_play_at_once(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header()
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    await _seconds(hass, freezer, 5)
    before = _count(aioclient_mock, "PlayByPlay", 140)

    header.value["ScoreA"] = "65"
    await _seconds(hass, freezer, 5)
    assert _count(aioclient_mock, "PlayByPlay", 140) == before + 1
    # The score then stands still: no new read until 30 s have passed.
    await _seconds(hass, freezer, 15)
    assert _count(aioclient_mock, "PlayByPlay", 140) == before + 1


async def test_a_rate_limited_feed_waits_without_slowing_the_score(
    hass: HomeAssistant, aioclient_mock, freezer
):
    freezer.move_to(LIVE_AT)
    aioclient_mock.get(f"{LIVE_BASE}/Boxscore", status=429, headers={"Retry-After": "120"})
    _with_header(aioclient_mock, _Header())
    entry = _entry(5)
    await _setup(hass, entry)
    first = _count(aioclient_mock, "Boxscore", 140)
    await _seconds(hass, freezer, 90)
    assert _count(aioclient_mock, "Boxscore", 140) == first  # waits the 120 s it was asked to
    assert entry.runtime_data.update_interval == timedelta(seconds=5)
    assert hass.states.get(GAME).attributes["team_score"] == 63


# ----------------------------------------------------- running clock and timeouts


async def test_the_clock_is_running_when_it_moved_since_the_last_read(
    hass: HomeAssistant, aioclient_mock, freezer
):
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="05:00")
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    attrs = hass.states.get(GAME).attributes
    assert attrs["clock_running"] is False  # nothing to compare with yet
    assert attrs["clock_at"]

    header.value["RemainingPartialTime"] = "04:55"
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).attributes["clock_running"] is True

    await _seconds(hass, freezer, 5)  # same clock: stopped (a foul, free throws...)
    assert hass.states.get(GAME).attributes["clock_running"] is False


async def test_a_timeout_shows_until_the_clock_moves_again(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="05:00", TimeoutsA="1", TimeoutsB="1")
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).attributes["timeout"] is None

    header.value["TimeoutsB"] = "2"  # Hapoel (team B) calls one
    await _seconds(hass, freezer, 5)
    attrs = hass.states.get(GAME).attributes
    assert attrs["timeout"] == {"side": "opponent", "tv": False}
    assert attrs["clock_running"] is False

    await _seconds(hass, freezer, 30)  # still the same clock: still a timeout
    assert hass.states.get(GAME).attributes["timeout"] == {"side": "opponent", "tv": False}

    header.value["RemainingPartialTime"] = "04:58"
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).attributes["timeout"] is None


def test_tv_timeout_from_the_play_by_play():
    pbp = load("pbp_140_live.json")
    header = {"Quarter": "3", "RemainingPartialTime": "04:00"}
    tv = {"PLAYTYPE": "TOUT_TV", "CODETEAM": "", "MARKERTIME": "04:00", "NUMBEROFPLAY": 999}
    sub = {"PLAYTYPE": "OUT", "CODETEAM": "OLY", "MARKERTIME": "04:00", "NUMBEROFPLAY": 1000}
    pbp["ThirdQuarter"] += [tv, sub]
    assert parser.timeout_now(pbp, header, "OLY") == {"side": None, "tv": True}
    team = {**tv, "PLAYTYPE": "TOUT", "CODETEAM": "HTA       "}
    pbp["ThirdQuarter"][-2] = team
    assert parser.timeout_now(pbp, header, "OLY") == {"side": "opponent", "tv": False}
    # Play has restarted: the clock moved on from the timeout.
    assert parser.timeout_now(pbp, {**header, "RemainingPartialTime": "03:50"}, "OLY") is None


# ----------------------------------------------------- the round's other games


def _round_live_games() -> dict:
    """Round 14 with two other games not yet in the results: 141 still on, 143 just finished."""
    games = copy.deepcopy(load("games.json"))
    for g in games["data"]:
        if g["gameCode"] in (141, 143):
            g["played"] = False
    return games


async def test_other_live_games_of_the_round_get_their_score(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-25T18:30:00+00:00")
    on = {
        **load("header_140_live.json"),
        "CodeTeamA": "BAS",
        "CodeTeamB": "IST",
        "ScoreA": "50",
        "ScoreB": "48",
    }
    on.update(Quarter="3", RemainingPartialTime="04:12")
    done = {
        **load("header_140_final.json"),
        "CodeTeamA": "BAR",
        "CodeTeamB": "ULK",
        "ScoreA": "77",
        "ScoreB": "81",
    }
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=141&"), json=on)
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=143&"), json=done)
    mock_api(aioclient_mock, games=_round_live_games())
    entry = _entry(15)
    await _setup(hass, entry)

    board = hass.states.get("sensor.olympiacos_piraeus_euroleague_standings_position").attributes[
        "scoreboard"
    ]
    r14 = next(r for r in board["rounds"] if r["round"] == 14)
    by_code = {g["game_code"]: g for g in r14["games"]}
    assert by_code[141]["live"] == {"home_score": 50, "away_score": 48, "clock": "Q3 04:12", "final": False}
    assert by_code[143]["live"]["final"] is True
    assert (by_code[143]["live"]["home_score"], by_code[143]["live"]["away_score"]) == (77, 81)
    # Others are on, so the integration looks again within a minute even with no game of its own.
    assert entry.runtime_data.update_interval <= INTERVAL_ROUND_LIVE

    # A minute later: the live one is read again, the finished one isn't.
    reads = (_count(aioclient_mock, "Header", 141), _count(aioclient_mock, "Header", 143))
    await _seconds(hass, freezer, 60, step=60)
    assert _count(aioclient_mock, "Header", 141) == reads[0] + 1
    assert _count(aioclient_mock, "Header", 143) == reads[1]


def test_round_live_maps_header_sides_to_home_and_away():
    header = {"CodeTeamA": "IST", "CodeTeamB": "PAM", "ScoreA": "78", "ScoreB": "79", "Live": False}
    assert parser.round_live(header, "PAM", "POST") == {
        "home_score": 79,
        "away_score": 78,
        "clock": "Final",
        "final": True,
    }
