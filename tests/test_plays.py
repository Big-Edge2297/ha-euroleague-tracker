"""The Plays view's data: related rows joined, whole quarters on request.

The plays are real: the last 3:23 of Fenerbahce 76-72 Panathinaikos (game 193).
"""

from __future__ import annotations

from unittest.mock import MagicMock

from custom_components.euroleague_tracker import parser, websocket

from .conftest import load, mock_api
from .test_live_feeds import GAME, _entry, _setup


def _said(p):
    return (p["clock"], p["home"], p["who"], p["kind"], p["with"])


def test_related_rows_are_one_play():
    plays = parser.game_plays(load("pbp_193_q4_end.json"))
    assert [_said(p) for p in plays[:12]] == [
        ("00:01", False, "Brancou Badio", "fg3", None),
        ("00:01", False, "Brancou Badio", "oreb", None),
        ("00:02", False, "Nikolaos Rogkavopoulos", "miss3", None),
        ("00:16", False, None, "timeout", None),
        ("00:17", True, "Trent Forrest", "fg2", "Shavon Shields"),
        ("00:27", True, "Ignas Sargiunas", "oreb", None),
        ("00:29", True, "Shavon Shields", "miss3", None),
        ("00:46", True, "Marcus Bingham", "oreb", None),
        ("00:47", True, "Shavon Shields", "ft", None),
        ("00:47", False, "Jerian Grant", "foul", "Shavon Shields"),
        ("01:09", False, "Jerian Grant", "ft", None),
        ("01:09", True, "Ignas Sargiunas", "foul", "Jerian Grant"),
    ]
    # A trip to the line is one play, with the score after it.
    one_of_two, two_of_two = plays[8], plays[10]
    assert (one_of_two["made"], one_of_two["of"], one_of_two["score"]) == (1, 2, [74, 69])
    assert (two_of_two["made"], two_of_two["of"], two_of_two["score"], two_of_two["total"]) == (
        2,
        2,
        [73, 69],
        10,
    )
    assert (plays[0]["total"], plays[0]["score"]) == (18, [76, 72])
    # Two different trips by the same player stay two plays.
    powell = [p for p in plays if p["who"] == "Dwight Powell" and p["kind"] == "ft"]
    assert [(p["clock"], p["made"]) for p in powell] == [("02:10", 2), ("02:48", 2)]
    assert not any(k.startswith("_") for p in plays for k in p)


def _rows(*rows):
    return {
        "CodeTeamA": "OLY",
        "CodeTeamB": "HTA",
        "FirstQuarter": [
            {
                "NUMBEROFPLAY": i,
                "PLAYTYPE": t,
                "MARKERTIME": c,
                "CODETEAM": team,
                "PLAYER": who,
                "PLAYINFO": "",
            }
            for i, (t, c, team, who) in enumerate(rows)
        ],
    }


def test_steals_blocks_late_assists_and_the_disruptive_foul():
    plays = parser.game_plays(
        _rows(
            ("2FGM", "03:45", "OLY", "A, A"),
            ("AS", "03:39", "OLY", "B, B"),  # logged six seconds late, as in game 184
            ("TO", "03:20", "HTA", "C, C"),
            ("ST", "03:19", "OLY", "D, D"),
            ("2FGA", "03:10", "OLY", "A, A"),
            ("FV", "03:10", "HTA", "E, E"),
            ("AG", "03:10", "OLY", "A, A"),
            ("CMU_DI", "02:28", "HTA", "F, F"),
            ("RV", "02:28", "OLY", "D, D"),
            ("TOUT_TV", "02:28", "", ""),
        )
    )
    assert [(p["kind"], p["with"]) for p in plays] == [
        ("tv_timeout", None),
        ("disruptive", "D D"),
        ("miss2", "E E"),
        ("turnover", "D D"),
        ("fg2", "B B"),
    ]
    assert plays[0]["home"] is None


def test_a_disruptive_foul_counts_as_a_team_foul():
    assert "CMU_DI" in parser.TEAM_FOUL_TYPES


def test_quarters_and_overtimes_apart():
    pbp = load("pbp_140_final.json")
    third, fourth = parser.game_plays(pbp, 3), parser.game_plays(pbp, 4)
    assert third and fourth
    assert {p["q"] for p in third} == {3}
    assert parser.game_plays(pbp) == fourth  # the latest quarter by default
    assert parser.game_plays(pbp, 1) == []
    assert parser.game_plays(None) == parser.game_plays({}) == []


def _ask(hass, entity: str, quarter: int, *, allowed: bool = True):
    """The answer to the card's request: its plays, or the error code."""
    connection = MagicMock()
    connection.user.permissions.check_entity.return_value = allowed
    websocket._plays(hass, connection, {"id": 1, "type": "x", "entity_id": entity, "quarter": quarter})
    if connection.send_error.called:
        return connection.send_error.call_args.args[1]
    return connection.send_result.call_args.args[1]["plays"]


async def test_the_card_asks_for_a_quarter(hass, aioclient_mock, freezer):
    freezer.move_to("2026-11-26T09:00:00+00:00")
    mock_api(aioclient_mock)
    await _setup(hass, _entry(15))
    assert "euroleague_tracker/plays" in hass.data["websocket_api"]
    on_sensor = hass.states.get(GAME).attributes["plays"]
    assert 0 < len(on_sensor) <= parser.PLAYS_ON_SENSOR
    assert _ask(hass, GAME, 4)[: len(on_sensor)] == on_sensor
    assert _ask(hass, GAME, 3)
    assert _ask(hass, GAME, 1) == []
    assert _ask(hass, "sensor.nothing", 4) == "not_found"
    assert _ask(hass, GAME, 4, allowed=False) == "unauthorized"
