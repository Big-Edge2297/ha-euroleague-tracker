"""v0.5.0: timeouts, team fouls and the bonus, officials, and the new live events.

The play-by-play here is built in the feed's own format (same keys, padded
team codes, quarter lists), play by play, so each rule can be checked on a
game that does exactly what the test needs. The officials, coaches and Q3
foul counts mirror the real OLY 104-79 HTA game (25 Nov 2026).
"""

from __future__ import annotations

from datetime import timedelta

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_fire_time_changed,
)

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import (
    CONF_COMPETITION,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
    EVENT_NAME,
)

from .conftest import load, mock_api

QUARTERS = {1: "FirstQuarter", 2: "SecondQuarter", 3: "ThirdQuarter", 4: "ForthQuarter", 5: "ExtraTime"}


class Game:
    """A play-by-play feed built play by play, OLY (A) v HTA (B)."""

    def __init__(self) -> None:
        self.n = 0
        self.score = {"OLY": 0, "HTA": 0}
        self.feed: dict = {
            "CodeTeamA": "OLY       ",
            "CodeTeamB": "HTA       ",
            **{k: [] for k in QUARTERS.values()},
        }

    def play(self, quarter: int, clock: str, team: str, ptype: str, player: str = "X, Y") -> Game:
        self.n += 1
        points = {"FTM": 1, "2FGM": 2, "3FGM": 3}.get(ptype)
        if points:
            self.score[team] += points
        self.feed[QUARTERS[quarter]].append(
            {
                "NUMBEROFPLAY": self.n,
                "CODETEAM": f"{team:<10}" if team else "",
                "PLAYTYPE": ptype,
                "PLAYER": player,
                "MARKERTIME": clock,
                "POINTS_A": self.score["OLY"] if points else None,
                "POINTS_B": self.score["HTA"] if points else None,
                "PLAYINFO": ptype,
            }
        )
        return self


HEADER = {
    "CodeTeamA": "OLY",
    "CodeTeamB": "HTA",
    "CoachA": "BARTZOKAS, GEORGIOS",
    "CoachB": "ITOUDIS, DIMITRIS",
    "Referee1": "GARCIA, JUAN CARLOS",
    "Referee2": "BAENA, ALBERTO",
    "Referee3": "BOUBERT, MAXIME",
}


# ----------------------------------------------------------------- parser


def test_officials_and_coaches_from_the_header():
    s = parser.game_situation(HEADER, None, "OLY")
    assert s["referees"] == ["Juan Carlos Garcia", "Alberto Baena", "Maxime Boubert"]
    assert s["coaches"] == {"team": "Georgios Bartzokas", "opponent": "Dimitris Itoudis"}
    # Seen from the other side.
    assert parser.game_situation(HEADER, None, "HTA")["coaches"]["team"] == "Dimitris Itoudis"


def test_timeouts_reset_at_half_time_and_in_overtime():
    g = Game().play(2, "04:53", "HTA", "TOUT").play(2, "01:37", "OLY", "TOUT").play(2, "01:24", "HTA", "TOUT")
    g.play(2, "00:30", "", "TOUT_TV")  # TV timeouts belong to nobody
    assert parser.game_situation(HEADER, g.feed, "OLY")["timeouts_left"] == {"team": 1, "opponent": 0}
    g.play(3, "09:00", "", "BP")
    assert parser.game_situation(HEADER, g.feed, "OLY")["timeouts_left"] == {"team": 3, "opponent": 3}
    g.play(4, "03:00", "HTA", "TOUT").play(4, "01:00", "HTA", "TOUT")
    assert parser.game_situation(HEADER, g.feed, "OLY")["timeouts_left"] == {"team": 3, "opponent": 1}
    g.play(5, "05:00", "", "BP").play(5, "02:00", "OLY", "TOUT")
    assert parser.game_situation(HEADER, g.feed, "OLY")["timeouts_left"] == {"team": 0, "opponent": 1}
    g.play(5, "05:00", "", "BP")  # second overtime: one each again
    assert parser.game_situation(HEADER, g.feed, "OLY")["timeouts_left"] == {"team": 1, "opponent": 1}


def test_team_fouls_and_the_bonus_like_the_real_third_quarter():
    # Q3 up to 04:21 of OLY-HTA: Hapoel 6 team fouls (two offensive), Olympiacos 2.
    g = Game().play(2, "05:00", "HTA", "CM").play(3, "09:44", "HTA", "CM").play(3, "08:56", "OLY", "CM")
    g.play(3, "08:05", "HTA", "OF").play(3, "07:50", "HTA", "CM").play(3, "06:50", "HTA", "OF")
    g.play(3, "06:35", "HTA", "CM").play(3, "05:00", "HTA", "CM").play(3, "04:45", "OLY", "CM")
    s = parser.game_situation(HEADER, g.feed, "OLY")
    assert s["quarter_fouls"] == {"team": 2, "opponent": 6}
    assert s["bonus"] == "team"  # Olympiacos shoot free throws
    g.play(3, "02:52", "HTA", "C")  # a coach foul doesn't count
    assert parser.game_situation(HEADER, g.feed, "OLY")["quarter_fouls"]["opponent"] == 6
    # A new quarter starts from zero; overtime carries on from the 4th.
    g.play(4, "09:00", "OLY", "CM").play(4, "08:00", "OLY", "CM").play(4, "07:00", "OLY", "CM")
    assert parser.game_situation(HEADER, g.feed, "OLY")["quarter_fouls"] == {"team": 3, "opponent": 0}
    g.play(5, "05:00", "", "BP").play(5, "04:00", "OLY", "CMU")
    s = parser.game_situation(HEADER, g.feed, "OLY")
    assert s["quarter_fouls"] == {"team": 4, "opponent": 0}
    assert s["bonus"] == "opponent"


def test_current_run_and_run_events():
    g = Game().play(1, "09:00", "HTA", "2FGM")
    for clock, shot in [
        ("08:40", "3FGM"),
        ("08:10", "2FGM"),
        ("07:50", "FTM"),
        ("07:30", "2FGM"),
        ("07:00", "3FGM"),
    ]:
        g.play(1, clock, "OLY", shot)
    plays = parser.scoring_plays(g.feed, "OLY")
    assert parser.current_run(plays) == {"side": "team", "points": 11}
    runs = parser.scoring_runs(plays)
    # 3+2+1+2 = 8 (8-0 run), then +3 = 11 passes 10: two events, each once.
    assert [(r["side"], r["threshold"], r["points"], r["team_score"], r["opponent_score"]) for r in runs] == [
        ("team", 8, 8, 8, 2),
        ("team", 10, 11, 11, 2),
    ]
    assert runs[0]["started_at"] == "08:40"
    g.play(1, "06:30", "HTA", "FTM")
    plays = parser.scoring_plays(g.feed, "OLY")
    assert parser.current_run(plays) is None  # 1-0 is not a run worth showing
    assert len(parser.scoring_runs(plays)) == 2


def test_close_game_window():
    assert parser.is_close(4, "02:00", 70, 66)
    assert parser.is_close(5, "00:30", 80, 80)
    assert parser.is_close(4, "Q4 01:59", 70, 66)  # the game sensor's clock
    assert not parser.is_close(4, "02:01", 70, 66)
    assert not parser.is_close(4, "01:00", 70, 64)
    assert not parser.is_close(3, "00:10", 70, 70)
    assert not parser.is_close(None, None, None, None)


def test_player_milestones_from_the_box_score():
    reached = {(m["player"], m["kind"]) for m in parser.player_milestones(load("boxscore_140.json"), "OLY")}
    assert ("Evan Fournier", "double_double") in reached  # 23 points, 11 assists
    assert ("Cory Joseph", "20_points") in reached
    assert not any(k == "30_points" for _, k in reached)
    assert parser.player_milestones({}, "OLY") == []


# ------------------------------------------------------------ integration


def _entry():
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        title="Olympiacos Piraeus (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
    )


def _live_header(quarter: str, clock: str, a: int, b: int) -> dict:
    header = load("header_140_live.json")
    header.update(HEADER, Quarter=quarter, RemainingPartialTime=clock, ScoreA=str(a), ScoreB=str(b))
    return header


async def test_live_events_runs_close_game_overtime(
    hass: HomeAssistant, aioclient_mock, freezer: FrozenDateTimeFactory
):
    freezer.move_to("2026-11-25T19:05:00+00:00")
    g = Game().play(4, "03:00", "HTA", "2FGM")
    mock_api(
        aioclient_mock, live=True, feeds={"PlayByPlay": g.feed, "Header": _live_header("4", "03:00", 0, 2)}
    )
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    events = async_capture_events(hass, EVENT_NAME)

    async def update(feed, header):
        aioclient_mock.clear_requests()
        mock_api(aioclient_mock, live=True, feeds={"PlayByPlay": feed, "Header": header})
        freezer.tick(timedelta(seconds=16))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()

    # An 8-0 Olympiacos run inside two minutes, ending level: a run and a close game.
    for clock, shot in [("02:40", "3FGM"), ("02:10", "3FGM"), ("01:40", "2FGM")]:
        g.play(4, clock, "OLY", shot)
    g.play(4, "01:10", "HTA", "3FGM").play(4, "00:40", "HTA", "3FGM")
    await update(g.feed, _live_header("4", "00:40", 8, 8))
    kinds = [e.data["type"] for e in events]
    run = next(e.data for e in events if e.data["type"] == "scoring_run")
    assert (run["side"], run["points"], run["team_score"], run["opponent_score"]) == ("team", 8, 8, 2)
    assert (run["team_name"], run["opponent_name"]) == ("Olympiacos", "Hapoel TLV")
    close = [e.data for e in events if e.data["type"] == "close_game"]
    assert len(close) == 1 and close[0]["margin"] == 0

    game = hass.states.get("sensor.olympiacos_piraeus_euroleague_game")
    assert game.attributes["referees"] == ["Juan Carlos Garcia", "Alberto Baena", "Maxime Boubert"]
    assert game.attributes["timeouts_left"] == {"team": 3, "opponent": 3}
    assert game.attributes["run"] == {"side": "opponent", "points": 6}

    # Still close a minute later: no second close-game event for the same quarter.
    await update(g.feed, _live_header("4", "00:10", 8, 8))
    assert [e.data["type"] for e in events].count("close_game") == 1

    # Overtime: a quarter-end, an overtime event, and a new close-game window.
    g.play(5, "05:00", "", "BP")
    await update(g.feed, _live_header("5", "01:30", 8, 8))
    kinds = [e.data["type"] for e in events]
    assert "overtime" in kinds
    assert next(e.data for e in events if e.data["type"] == "overtime")["overtime"] == 1
    assert kinds.count("close_game") == 2


async def test_no_stale_events_on_a_first_look_mid_game(
    hass: HomeAssistant, aioclient_mock, freezer: FrozenDateTimeFactory
):
    """Started during a game (a restart): runs and milestones so far are only recorded."""
    freezer.move_to("2026-11-25T19:05:00+00:00")
    g = Game()
    for clock in ("09:00", "08:30", "08:00", "07:30", "07:00"):
        g.play(1, clock, "OLY", "2FGM")
    events = async_capture_events(hass, EVENT_NAME)
    mock_api(
        aioclient_mock, live=True, feeds={"PlayByPlay": g.feed, "Header": _live_header("1", "07:00", 10, 0)}
    )
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert not [e for e in events if e.data["type"] in ("scoring_run", "milestone")]
    assert hass.states.get("sensor.olympiacos_piraeus_euroleague_game").attributes["run"] == {
        "side": "team",
        "points": 10,
    }
