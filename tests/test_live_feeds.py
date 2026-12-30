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
    assert _count(aioclient_mock, "PlayByPlay", 140) == 4  # nothing new in the Header: every 15 s
    assert _count(aioclient_mock, "Points", 140) <= 1  # every 60 s
    assert _count(aioclient_mock, "Evolution", 140) <= 1


async def test_the_plays_are_read_as_soon_as_the_header_moves(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header()
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    await _seconds(hass, freezer, 5)
    aioclient_mock.mock_calls.clear()
    header.value["RemainingPartialTime"] = "04:10"  # a play that isn't a basket
    await _seconds(hass, freezer, 5)
    assert _count(aioclient_mock, "PlayByPlay", 140) == 1


async def test_the_score_and_plays_skip_the_saved_copies(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    _with_header(aioclient_mock, _Header())
    await _setup(hass, _entry(5))
    aioclient_mock.mock_calls.clear()
    await _seconds(hass, freezer, 30)
    for feed in ("Header", "PlayByPlay"):
        urls = [str(c[1]) for c in aioclient_mock.mock_calls if f"/api/{feed}" in str(c[1])]
        assert all("&_=" in u for u in urls)
        assert len(set(urls)) == len(urls) > 1  # never the same address twice
    others = [str(c[1]) for c in aioclient_mock.mock_calls if "/api/Boxscore" in str(c[1])]
    assert others and not any("&_=" in u for u in others)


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


def _plays(*plays: tuple[str, str]) -> dict:
    """A play-by-play whose third quarter is these (type, clock) plays."""
    return {
        "Live": True,
        "CodeTeamA": "OLY",
        "CodeTeamB": "HTA",
        "ActualQuarter": 3,
        "ThirdQuarter": [
            {"PLAYTYPE": t, "MARKERTIME": c, "NUMBEROFPLAY": i, "CODETEAM": "OLY", "PLAYER": ""}
            for i, (t, c) in enumerate(plays, 1)
        ],
    }


async def test_the_clock_keeps_running_between_plays(hass: HomeAssistant, aioclient_mock, freezer):
    """7:01 stays on EuroLeague's clock until the next play: that isn't a stopped clock."""
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="07:01")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": _plays(("2FGA", "07:03"), ("D", "07:01"))})
    await _setup(hass, _entry(5))
    first = hass.states.get(GAME).attributes
    assert first["clock_running"] is True  # on the first read too (just restarted)
    for _ in range(5):
        await _seconds(hass, freezer, 5)
        attrs = hass.states.get(GAME).attributes
        assert attrs["clock_running"] is True
        assert attrs["clock_at"] == first["clock_at"]  # the card's count goes on, not back to 7:01


async def test_after_a_foul_the_clock_waits_then_runs(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="06:10")
    plays = _plays(("D", "06:20"), ("CM", "06:10"), ("RV", "06:10"), ("OUT", "06:10"), ("IN", "06:10"))
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": plays})
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).attributes["clock_running"] is False
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).attributes["clock_running"] is False
    await _seconds(hass, freezer, 15)
    assert hass.states.get(GAME).attributes["clock_running"] is True


async def test_a_challenge_ends_with_the_free_throws(hass: HomeAssistant, aioclient_mock, freezer):
    """As in game 184, Q3 2:28: unsportsmanlike foul, coach's challenge, then two free throws."""
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="02:28")
    foul = [("ST", "02:28"), ("CMU_DI", "02:28"), ("RV", "02:28")]
    plays = _plays(*foul)
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": plays})
    await _setup(hass, _entry(5))

    async def then(*more, seconds):
        plays["ThirdQuarter"] = _plays(*foul, *more)["ThirdQuarter"]
        aioclient_mock.clear_requests()
        _with_header(aioclient_mock, header, feeds={"PlayByPlay": plays})
        await _seconds(hass, freezer, seconds)
        return hass.states.get(GAME).attributes

    assert (await then(seconds=40))["clock_running"] is False
    attrs = await then(("CCH", "02:28"), seconds=60)
    assert attrs["timeout"]["challenge"] is True
    assert attrs["clock_running"] is False
    attrs = await then(("CCH", "02:28"), ("FTA", "02:28"), seconds=15)
    assert attrs["timeout"] is None
    await then(("CCH", "02:28"), ("FTA", "02:28"), ("FTM", "02:28"), seconds=15)
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).attributes["clock_running"] is True


def test_what_stops_the_clock():
    def after(*plays, quarter="3"):
        pbp = _plays(*plays)
        if quarter == "4":
            pbp["ForthQuarter"] = pbp.pop("ThirdQuarter")
        header = {"Quarter": quarter, "RemainingPartialTime": plays[-1][1] or "00:00"}
        return parser.clock_restart(pbp, header)

    for running in ("2FGA", "3FGA", "D", "O", "ST", "AS", "FV", "AG", "2FGM", "3FGM"):
        assert after((running, "05:00")) == (True, 0), running
    for stopped in ("TOUT", "TOUT_TV", "CCH", "CMU", "CMU_DI", "CMT"):
        assert after((stopped, "05:00")) == (True, None), stopped
    assert after(("CMU_DI", "05:00"), ("RV", "05:00")) == (True, None)
    assert after(("CM", "05:00"), ("RV", "05:00")) == (True, 17)
    assert after(("EP", "")) == (True, None)
    assert after(("TO", "05:00")) == (True, 20)
    assert after(("ST", "05:00"), ("TO", "05:00")) == (True, 0)  # stolen: play goes on
    # In the last two minutes of the 4th quarter a basket stops the clock.
    assert after(("2FGM", "01:30"), quarter="4") == (True, 10)
    assert after(("2FGM", "02:30"), quarter="4") == (True, 0)
    # The clock has moved on since the last play, or there are no plays.
    assert parser.clock_restart(
        _plays(("CM", "05:00")), {"Quarter": "3", "RemainingPartialTime": "04:50"}
    ) == (True, 0)
    assert parser.clock_restart({}, {"Quarter": "3", "RemainingPartialTime": "04:50"}) == (False, None)


async def test_without_plays_the_clock_runs_when_it_moved(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="04:00")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).attributes["clock_running"] is False  # nothing to compare with yet
    header.value["RemainingPartialTime"] = "03:55"
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).attributes["clock_running"] is True


async def test_a_timeout_shows_until_the_clock_moves_again(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="04:00", TimeoutsA="1", TimeoutsB="1")
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).attributes["timeout"] is None

    header.value["TimeoutsB"] = "2"  # Hapoel (team B) calls one
    await _seconds(hass, freezer, 5)
    attrs = hass.states.get(GAME).attributes
    assert attrs["timeout"] == {"side": "opponent", "tv": False, "challenge": False}
    assert attrs["clock_running"] is False

    await _seconds(hass, freezer, 30)  # still the same clock: still a timeout
    assert hass.states.get(GAME).attributes["timeout"] == {
        "side": "opponent",
        "tv": False,
        "challenge": False,
    }

    header.value["RemainingPartialTime"] = "03:58"
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).attributes["timeout"] is None


def test_the_clock_and_score_come_from_whichever_feed_is_further_on():
    header = {
        "Quarter": "1",
        "RemainingPartialTime": "09:45",
        "ScoreA": "0",
        "ScoreB": "0",
        "CodeTeamA": "BES",
    }
    plays = [
        {"PLAYTYPE": "2FGA", "MARKERTIME": "09:27", "POINTS_A": None, "POINTS_B": None, "NUMBEROFPLAY": 5},
        {"PLAYTYPE": "2FGM", "MARKERTIME": "09:10", "POINTS_A": 2, "POINTS_B": 0, "NUMBEROFPLAY": 6},
        {"PLAYTYPE": "D", "MARKERTIME": "08:58", "POINTS_A": None, "POINTS_B": None, "NUMBEROFPLAY": 7},
    ]
    pbp = {
        "FirstQuarter": plays,
        "SecondQuarter": [],
        "ThirdQuarter": [],
        "ForthQuarter": [],
        "ExtraTime": [],
    }
    fresh = parser.freshest_header(header, pbp)
    assert (fresh["Quarter"], fresh["RemainingPartialTime"]) == ("1", "08:58")
    assert (fresh["ScoreA"], fresh["ScoreB"]) == ("2", "0")
    assert header["RemainingPartialTime"] == "09:45"  # a copy; the original is untouched

    # The header further on (the plays lag this time): the header stays.
    ahead = {**header, "RemainingPartialTime": "08:30", "ScoreA": "4"}
    assert parser.freshest_header(ahead, pbp) == ahead

    # A new quarter in the plays before the header has it. The period start and end
    # plays have no time ("Begin Period" / "End Period" with an empty MARKERTIME).
    pbp["SecondQuarter"] = [{"PLAYTYPE": "BP", "MARKERTIME": "", "NUMBEROFPLAY": 99}]
    late = {**header, "RemainingPartialTime": "00:12"}
    fresh = parser.freshest_header(late, pbp)
    assert (fresh["Quarter"], fresh["RemainingPartialTime"]) == ("2", "10:00")


def test_the_end_of_a_quarter_moves_the_clock_to_zero_and_starts_a_break():
    header = {"Quarter": "2", "RemainingPartialTime": "00:12", "ScoreA": "40", "ScoreB": "38"}
    end = {"PLAYTYPE": "EP", "MARKERTIME": "", "PLAYINFO": "End Period", "NUMBEROFPLAY": 299}
    pbp = {
        "FirstQuarter": [],
        "SecondQuarter": [end],
        "ThirdQuarter": [],
        "ForthQuarter": [],
        "ExtraTime": [],
    }
    assert parser.freshest_header(header, pbp)["RemainingPartialTime"] == "00:00"
    assert parser.period_break(pbp, header) == {"after": 2}
    # Substitutions during the break don't end it; the next period's start does.
    pbp["SecondQuarter"].append({"PLAYTYPE": "OUT", "MARKERTIME": "00:00", "NUMBEROFPLAY": 300})
    assert parser.period_break(pbp, header) == {"after": 2}
    pbp["ThirdQuarter"] = [{"PLAYTYPE": "BP", "MARKERTIME": "", "NUMBEROFPLAY": 310}]
    assert parser.period_break(pbp, header) is None
    # The end of the 4th quarter is a break only when the score is level (overtime follows).
    pbp4 = {**pbp, "ThirdQuarter": [], "ForthQuarter": [end]}
    assert parser.period_break(pbp4, {"ScoreA": "80", "ScoreB": "78"}) is None
    assert parser.period_break(pbp4, {"ScoreA": "80", "ScoreB": "80"}) == {"after": 4}


def test_tv_timeout_from_the_play_by_play():
    pbp = load("pbp_140_live.json")
    header = {"Quarter": "3", "RemainingPartialTime": "04:00"}
    tv = {"PLAYTYPE": "TOUT_TV", "CODETEAM": "", "MARKERTIME": "04:00", "NUMBEROFPLAY": 999}
    sub = {"PLAYTYPE": "OUT", "CODETEAM": "OLY", "MARKERTIME": "04:00", "NUMBEROFPLAY": 1000}
    pbp["ThirdQuarter"] += [tv, sub]
    assert parser.timeout_now(pbp, header, "OLY") == {"side": None, "tv": True, "challenge": False}
    team = {**tv, "PLAYTYPE": "TOUT", "CODETEAM": "HTA       "}
    pbp["ThirdQuarter"][-2] = team
    assert parser.timeout_now(pbp, header, "OLY") == {"side": "opponent", "tv": False, "challenge": False}
    # A coach's challenge (as Besiktas called one against Panathinaikos on 4 Dec 2026).
    pbp["ThirdQuarter"][-2] = {**tv, "PLAYTYPE": "CCH", "CODETEAM": "OLY", "PLAYINFO": "Coach Challenge (1)"}
    assert parser.timeout_now(pbp, header, "OLY") == {"side": "team", "tv": False, "challenge": True}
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


async def test_game_stats_carry_the_match_stats(hass: HomeAssistant, aioclient_mock, freezer):
    """Field goals, rebounds by kind, timeouts used, and the Comparison feed's bench points, run and lead."""
    freezer.move_to(LIVE_AT)
    aioclient_mock.get(f"{LIVE_BASE}/Boxscore", json=load("boxscore_140.json"))
    _with_header(aioclient_mock, _Header(TimeoutsA="2", TimeoutsB="1"))
    await _setup(hass, _entry(5))
    stats = hass.states.get(GAME).attributes["game_stats"]
    us, them = stats["team"], stats["opponent"]
    assert us["fg"] and "/" in us["fg"] and us["off_rebounds"] is not None and us["def_rebounds"] is not None
    # Olympiacos is team A (home) in the header: A's Comparison figures are ours.
    assert (us["timeouts"], them["timeouts"]) == (2, 1)
    assert (us["bench_points"], them["bench_points"]) == (7, 15)
    assert (us["max_run"], them["max_run"]) == (10, 6)
    assert (us["max_lead"], them["max_lead"]) == (13, 0)


def test_comparison_sides_follow_the_header():
    cmp = {
        "PointsStartersA": 25,
        "PointsBenchA": 7,
        "PointsStartersB": 6,
        "PointsBenchB": 15,
        "maxA": 10,
        "maxB": 6,
    }
    away = parser.comparison_extras(cmp, {"CodeTeamA": "ASV", "TimeoutsA": "1", "TimeoutsB": "0"}, "OLY")
    assert away["team"] == {"timeouts": 0, "bench_points": 15, "max_run": 6}
    assert parser.comparison_extras(cmp, {}, "OLY") == {}  # no header: sides unknown, nothing added


async def test_a_game_stuck_at_the_buzzer_is_treated_as_over(hass: HomeAssistant, aioclient_mock, freezer):
    """4 Dec 2026, Olympiacos 97-81 ASVEL: the last basket at 0:01, then EuroLeague kept the game "live"."""
    freezer.move_to(LIVE_AT)
    header = _Header(Quarter="4", RemainingPartialTime="00:01", ScoreA="97", ScoreB="81")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    await _setup(hass, _entry(5))
    assert hass.states.get(GAME).state == "IN"
    await _seconds(hass, freezer, 120)
    assert hass.states.get(GAME).state == "IN"  # a review or free throws could still change it
    await _seconds(hass, freezer, 90)
    assert hass.states.get(GAME).state == "POST"


async def test_a_change_at_the_buzzer_restarts_the_wait(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header(Quarter="4", RemainingPartialTime="00:01", ScoreA="96", ScoreB="81")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    await _setup(hass, _entry(5))
    await _seconds(hass, freezer, 150)
    header.value["ScoreA"] = "97"  # free throw after a review
    await _seconds(hass, freezer, 150)
    assert hass.states.get(GAME).state == "IN"
    await _seconds(hass, freezer, 40)
    assert hass.states.get(GAME).state == "POST"


def test_end_game_in_the_plays():
    end = {"PLAYTYPE": "EG", "MARKERTIME": "", "NUMBEROFPLAY": 600}
    pbp = {
        "FirstQuarter": [],
        "SecondQuarter": [],
        "ThirdQuarter": [],
        "ForthQuarter": [end],
        "ExtraTime": [],
    }
    assert parser.game_ended_in_plays(pbp, {})
    ep = {**end, "PLAYTYPE": "EP"}
    pbp["ForthQuarter"] = [ep]
    assert parser.game_ended_in_plays(pbp, {"ScoreA": "80", "ScoreB": "78"})
    assert not parser.game_ended_in_plays(pbp, {"ScoreA": "80", "ScoreB": "80"})  # overtime follows


async def test_a_failing_header_mid_game_doesnt_freeze_the_score(
    hass: HomeAssistant, aioclient_mock, freezer
):
    """11 Dec 2026, Panathinaikos v Olympiacos: the Header stopped answering while the plays went on."""
    freezer.move_to(LIVE_AT)
    header = _Header(RemainingPartialTime="05:00")
    _with_header(aioclient_mock, header)
    entry = _entry(5)
    await _setup(hass, entry)
    assert hass.states.get(GAME).state == "IN"

    class _Broken:
        async def __call__(self, method, url, data):
            return AiohttpClientMockResponse(method, url, text="\x1f\x8b not json")

    aioclient_mock.clear_requests()
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), side_effect=_Broken())
    mock_api(aioclient_mock, live=True)
    await _seconds(hass, freezer, 15)
    assert entry.runtime_data.last_update_success
    attrs = hass.states.get(GAME).attributes
    assert hass.states.get(GAME).state == "IN"
    # The plays move the clock and score on (the fixture's last play is Q3 04:21).
    assert attrs["clock"] == "Q3 04:21"


async def test_an_empty_header_mid_game_keeps_the_game_live(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to(LIVE_AT)
    header = _Header()
    _with_header(aioclient_mock, header)
    await _setup(hass, _entry(5))
    header.value = {}
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).state == "IN"


def test_the_quarter_table_follows_the_plays_too():
    """11 Dec 2026: the plays had 25-29 in Q2 while a stale header still had Q2 at 22-24."""
    header = {
        "Quarter": "2",
        "RemainingPartialTime": "09:18",
        "ScoreA": "22",
        "ScoreB": "24",
        "ScoreQuarter1A": "22",
        "ScoreQuarter1B": "21",
        "ScoreQuarter2A": "22",
        "ScoreQuarter2B": "24",
        "CodeTeamA": "PAN",
    }
    play = {"PLAYTYPE": "2FGM", "MARKERTIME": "08:08", "POINTS_A": 25, "POINTS_B": 29, "NUMBEROFPLAY": 140}
    pbp = {
        "FirstQuarter": [],
        "SecondQuarter": [play],
        "ThirdQuarter": [],
        "ForthQuarter": [],
        "ExtraTime": [],
    }
    fresh = parser.freshest_header(header, pbp)
    assert (fresh["ScoreQuarter2A"], fresh["ScoreQuarter2B"]) == ("25", "29")
    assert parser._quarters_from_header(fresh, a_side_is_us=False) == {"team": [21, 8], "opponent": [22, 3]}


async def test_mid_game_a_failing_update_retries_within_30_seconds(
    hass: HomeAssistant, aioclient_mock, freezer
):
    """11 Dec 2026: the score froze for minutes while failed updates waited longer and longer."""
    freezer.move_to(LIVE_AT)
    _with_header(aioclient_mock, _Header())
    entry = _entry(5)
    await _setup(hass, entry)
    coordinator = entry.runtime_data
    for _ in range(8):
        coordinator._back_off(parser_error())
    assert coordinator.update_interval == timedelta(seconds=30)


def parser_error():
    from custom_components.euroleague_tracker.api import EuroLeagueApiError

    return EuroLeagueApiError("HTTP 503")


async def test_a_header_failing_right_after_a_restart_uses_the_plays(
    hass: HomeAssistant, aioclient_mock, freezer
):
    """No earlier Header to fall back on: the game state comes from the play-by-play alone."""
    freezer.move_to(LIVE_AT)
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), status=503)
    mock_api(aioclient_mock, live=True)
    entry = _entry(5)
    await _setup(hass, entry)
    assert entry.runtime_data.last_update_success
    state = hass.states.get(GAME)
    assert state.state == "IN"
    assert state.attributes["clock"] == "Q3 04:21"  # the fixture's last play
    assert (state.attributes["team_score"], state.attributes["opponent_score"]) == (63, 58)


def test_header_from_pbp():
    pbp = load("pbp_140_live.json")
    h = parser.header_from_pbp(pbp)
    assert h["Live"] is True and h["CodeTeamA"].strip() == "OLY"
    assert (h["Quarter"], h["RemainingPartialTime"]) == ("3", "04:21")
    assert parser.header_from_pbp({**pbp, "Live": False}) == {}
