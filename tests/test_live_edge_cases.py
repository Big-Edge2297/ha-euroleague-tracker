"""Live-game edge cases: the buzzer, overtime, restarts, failing and rate-limited feeds."""

from __future__ import annotations

import copy
import re

from pytest_homeassistant_custom_component.common import async_capture_events
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMockResponse

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import EVENT_NAME

from .conftest import load, mock_api
from .test_live_feeds import GAME, LIVE_AT, _count, _entry, _Header, _seconds, _setup, _with_header


def _pbp(q1=(), q2=(), q3=(), q4=(), ot=()):
    return {
        "Live": True,
        "CodeTeamA": "OLY",
        "CodeTeamB": "HTA",
        "FirstQuarter": list(q1),
        "SecondQuarter": list(q2),
        "ThirdQuarter": list(q3),
        "ForthQuarter": list(q4),
        "ExtraTime": list(ot),
    }


def _play(kind, clock, a, b, seq, team="", player=""):
    return {
        "PLAYTYPE": kind,
        "MARKERTIME": clock,
        "POINTS_A": a,
        "POINTS_B": b,
        "NUMBEROFPLAY": seq,
        "CODETEAM": team,
        "PLAYER": player,
    }


class _Feed:
    """A feed the test can change between updates: a payload, or an HTTP status."""

    def __init__(self, value, headers=None):
        self.value = value
        self.headers = headers

    async def __call__(self, method, url, data):
        if isinstance(self.value, int):
            return AiohttpClientMockResponse(method, url, status=self.value, headers=self.headers)
        return AiohttpClientMockResponse(method, url, json=copy.deepcopy(self.value))


TIED_AT_THE_END_OF_Q4 = [
    _play("2FGM", "00:04", 80, 80, 500, "HTA"),
    _play("EP", "", None, None, 501),
]


# ----------------------------------------------------------- the final buzzer


async def test_the_final_score_comes_from_the_plays_when_the_header_lags(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    # The Header still says 80-78 with 5 seconds left; the plays have HTA's three and the end.
    header = _Header(Quarter="4", RemainingPartialTime="00:05", ScoreA="80", ScoreB="78")
    pbp = _Feed(_pbp())
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=pbp)
    _with_header(aioclient_mock, header)
    events = async_capture_events(hass, EVENT_NAME)
    await _setup(hass, _entry(5))
    pbp.value = _pbp(q4=[_play("3FGM", "00:03", 80, 81, 500, "HTA"), _play("EG", "", None, None, 501)])
    await _seconds(hass, freezer, 10)

    state = hass.states.get(GAME)
    assert state.state == "POST"
    assert (state.attributes["team_score"], state.attributes["opponent_score"]) == (80, 81)
    assert state.attributes["team_winner"] is False
    finals = [e.data for e in events if e.data["type"] == "game_final"]
    assert len(finals) == 1
    assert finals[0]["won"] is False
    assert (finals[0]["team_score"], finals[0]["opponent_score"]) == (80, 81)


# ------------------------------------------------------------------ overtime


def test_a_tied_fourth_quarter_isnt_the_end_while_the_header_is_in_overtime():
    pbp = _pbp(q4=TIED_AT_THE_END_OF_Q4)
    header = {"Live": True, "Quarter": "5", "RemainingPartialTime": "04:31", "ScoreA": "82", "ScoreB": "80"}
    assert parser.game_ended_in_plays(pbp, parser.freshest_header(header, pbp)) is False
    # Even if the Header still says Q4: the score at the End Period play was level.
    header.update(Quarter="4", RemainingPartialTime="00:00")
    assert parser.game_ended_in_plays(pbp, header) is False
    assert parser.period_break(pbp, header) == {"after": 4}


def test_the_end_of_overtime_with_a_winner_is_the_end():
    pbp = _pbp(
        q4=TIED_AT_THE_END_OF_Q4,
        ot=[
            _play("BP", "", None, None, 502),
            _play("2FGM", "00:10", 82, 80, 503, "OLY"),
            _play("EP", "", None, None, 504),
        ],
    )
    header = {"Live": True, "Quarter": "5", "RemainingPartialTime": "00:10", "ScoreA": "82", "ScoreB": "80"}
    assert parser.game_ended_in_plays(pbp, header) is True
    assert parser.period_break(pbp, header) is None


async def test_overtime_with_failing_plays_stays_live(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(Quarter="4", RemainingPartialTime="00:00", ScoreA="80", ScoreB="80")
    pbp = _Feed(_pbp(q4=TIED_AT_THE_END_OF_Q4))
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=pbp)
    _with_header(aioclient_mock, header)
    entry = _entry(5)
    await _setup(hass, entry)
    # Overtime starts while the play-by-play fails (its last copy ends on the tied Q4).
    pbp.value = 503
    header.value.update(Quarter="5", RemainingPartialTime="04:31", ScoreA="82")
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).state == "IN"
    assert not entry.runtime_data._ended


def test_the_second_overtime_doesnt_take_the_first_ones_clock():
    pbp = _pbp(ot=[_play("BP", "", None, None, 599), _play("2FGM", "00:30", 90, 88, 600, "OLY")])
    header = {"Live": True, "Quarter": "6", "RemainingPartialTime": "05:00", "ScoreA": "90", "ScoreB": "90"}
    fresh = parser.freshest_header(header, pbp)
    assert (fresh["Quarter"], fresh["RemainingPartialTime"]) == ("6", "05:00")
    # Once the plays reach the second overtime they count again.
    pbp["ExtraTime"] += [
        _play("EP", "", None, None, 601),
        _play("BP", "", None, None, 602),
        _play("2FGM", "04:40", 92, 90, 603, "OLY"),
    ]
    fresh = parser.freshest_header(header, pbp)
    assert (fresh["Quarter"], fresh["RemainingPartialTime"]) == ("6", "04:40")


# ----------------------------------------------------- failing Header reads


async def test_a_finished_game_stays_final_when_the_header_fails(hass, aioclient_mock, freezer):
    freezer.move_to("2026-11-25T21:30:00+00:00")
    header = _Feed(load("header_140_final.json"))
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), side_effect=header)
    mock_api(aioclient_mock, live=True)  # the schedule doesn't mark 140 played yet
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).state == "POST"
    header.value = 503
    await _seconds(hass, freezer, 600, step=300)
    state = hass.states.get(GAME)
    assert state.state == "POST"
    assert state.attributes["team_score"] == 104


async def test_an_empty_header_after_a_restart_uses_the_plays_without_old_events(
    hass, aioclient_mock, freezer
):
    freezer.move_to(LIVE_AT)
    header = _Header()
    saved = header.value
    header.value = {}
    _with_header(aioclient_mock, header)
    events = async_capture_events(hass, EVENT_NAME)
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).state == "IN"  # from the plays, not "before tip-off"
    header.value = saved
    await _seconds(hass, freezer, 60)
    kinds = [e.data["type"] for e in events]
    assert "game_started" not in kinds
    assert "team_scored" not in kinds
    assert "opponent_scored" not in kinds


async def test_a_mid_game_pre_reading_doesnt_fire_the_old_baskets(hass, aioclient_mock, freezer):
    """Even if the game showed "before tip-off" once, Q3 plays are not a tip-off."""
    freezer.move_to(LIVE_AT)
    header = _Header(Live=False, ScoreA="0", ScoreB="0")
    pbp = _Feed({})
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=pbp)
    _with_header(aioclient_mock, header)
    events = async_capture_events(hass, EVENT_NAME)
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).state == "PRE"
    header.value = load("header_140_live.json")
    pbp.value = load("pbp_140_live.json")
    await _seconds(hass, freezer, 60)
    kinds = [e.data["type"] for e in events]
    assert hass.states.get(GAME).state == "IN"
    assert "team_scored" not in kinds and "game_started" not in kinds


async def test_a_mid_game_pre_reading_with_failing_plays_fires_nothing_old(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(Live=False, ScoreA="0", ScoreB="0")
    pbp = _Feed({})
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=pbp)
    _with_header(aioclient_mock, header)
    events = async_capture_events(hass, EVENT_NAME)
    await _setup(hass, _entry(5))
    header.value = load("header_140_live.json")  # Q3, 63-58
    pbp.value = 503
    await _seconds(hass, freezer, 60)
    pbp.value = load("pbp_140_live.json")
    await _seconds(hass, freezer, 5)
    kinds = [e.data["type"] for e in events]
    assert hass.states.get(GAME).state == "IN"
    assert "team_scored" not in kinds and "game_started" not in kinds


async def test_the_first_baskets_fire_when_the_first_plays_read_failed(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(Live=False, ScoreA="0", ScoreB="0", Quarter="1", RemainingPartialTime="10:00")
    pbp = _Feed(_pbp())
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=pbp)
    _with_header(aioclient_mock, header)
    events = async_capture_events(hass, EVENT_NAME)
    await _setup(hass, _entry(5))
    header.value.update(Live=True, RemainingPartialTime="09:50")
    pbp.value = 503
    await _seconds(hass, freezer, 60)
    assert hass.states.get(GAME).state == "IN"
    header.value.update(ScoreA="2", RemainingPartialTime="09:30")
    pbp.value = _pbp(q1=[_play("2FGM", "09:31", 2, 0, 3, "OLY", "VEZENKOV, SASHA")])
    await _seconds(hass, freezer, 5)
    scored = [e.data for e in events if e.data["type"] == "team_scored"]
    assert [e["player"] for e in scored] == ["Sasha Vezenkov"]
    assert "game_started" in [e.data["type"] for e in events]


async def test_a_stand_in_header_has_the_quarter_table(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    q3 = load("pbp_140_live.json")["ThirdQuarter"]
    plays = _pbp(
        q1=[_play("2FGM", "00:10", 20, 18, 100, "OLY"), _play("EP", "", None, None, 101)],
        q2=[_play("2FGM", "00:10", 40, 37, 200, "OLY"), _play("EP", "", None, None, 201)],
        q3=q3,
    )
    plays["ActualQuarter"] = 3
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), status=503)
    mock_api(aioclient_mock, live=True, feeds={"PlayByPlay": plays})
    await _setup(hass, _entry(5))
    attrs = hass.states.get(GAME).attributes
    assert attrs["quarter_scores"] == {"team": [20, 20, 23], "opponent": [18, 19, 21]}


# --------------------------------------------------------------- rate limits


async def test_a_rate_limited_header_holds_every_live_read(hass, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Feed(load("header_140_live.json"), headers={"Retry-After": "60"})
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), side_effect=header)
    mock_api(aioclient_mock, live=True)
    entry = _entry(5)
    await _setup(hass, entry)
    header.value = 429
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).state == "IN"  # the last good header carries on
    aioclient_mock.mock_calls.clear()
    await _seconds(hass, freezer, 30)
    # Nothing goes to the live host until the minute it asked for is over.
    assert _count(aioclient_mock, "Header") == 0
    assert _count(aioclient_mock, "PlayByPlay") == 0
    header.value = load("header_140_live.json")
    await _seconds(hass, freezer, 60)
    assert _count(aioclient_mock, "Header") >= 1


async def test_backoff_before_tip_off_stays_short(hass, aioclient_mock, freezer):
    from datetime import timedelta

    from custom_components.euroleague_tracker.api import EuroLeagueApiError
    from custom_components.euroleague_tracker.const import PRE_BACKOFF_MAX

    freezer.move_to("2026-11-25T17:30:00+00:00")  # 45 minutes before game 140
    pre = {**load("header_140_live.json"), "Live": False, "ScoreA": "0", "ScoreB": "0"}
    mock_api(aioclient_mock, live=True, feeds={"Header": pre})
    entry = _entry(5)
    await _setup(hass, entry)
    coordinator = entry.runtime_data
    assert hass.states.get(GAME).state == "PRE"
    for _ in range(8):
        coordinator._back_off(EuroLeagueApiError("down"))
    assert coordinator.update_interval == PRE_BACKOFF_MAX
    assert timedelta(minutes=2) >= PRE_BACKOFF_MAX
