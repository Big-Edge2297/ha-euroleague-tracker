"""v0.8.0: the season-insight features: stats boxes data, position by round, head to head, MVP."""

from __future__ import annotations

import copy

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import (
    CONF_COMPETITION,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
    POSITION_READS,
)

from .conftest import load, mock_api

STATS = "sensor.olympiacos_piraeus_euroleague_season_stats"


def _entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        title="Olympiacos Piraeus (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
    )


def _table_with(position: int, wins: int, losses: int) -> dict:
    """The round-14 table with Olympiacos moved to the given place and record."""
    payload = copy.deepcopy(load("standings_r14.json"))
    for team in payload["teams"]:
        if team["club"]["code"] == "OLY":
            team.update(position=position, gamesWon=wins, gamesLost=losses)
    return payload


async def _setup(hass: HomeAssistant, aioclient_mock, freezer, **kwargs):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock, **kwargs)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


# ---------------------------------------------------------------- stats boxes


async def test_the_league_table_has_all_three_api_tables(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer)
    table = hass.states.get(STATS).attributes["league_table"]
    oly = table["clubs"]["OLY"]
    assert (oly["points"], oly["allowed"], oly["efg_pct"], oly["forced_turnovers"]) == (
        90.4,
        81.3,
        56.5,
        15.1,
    )
    assert len(table["clubs"]) == 20
    requested = {str(call[1]).split("?")[0].rsplit("/", 1)[-1] for call in aioclient_mock.mock_calls}
    assert {"traditional", "advanced", "opponentsTraditional"} <= requested


# ---------------------------------------------------------------- position by round


async def test_position_by_round_comes_from_each_rounds_table(hass, aioclient_mock, freezer):
    # Olympiacos climbed from 9th after round 1 to 1st after round 14 (the API's own tables).
    places = {1: (9, 0, 1), 2: (5, 1, 1), 3: (3, 2, 1), 10: (2, 8, 2), 13: (1, 10, 3)}
    rounds = {rnd: _table_with(*p) for rnd, p in places.items()}
    entry = await _setup(hass, aioclient_mock, freezer, standings_by_round=rounds)
    coordinator = entry.runtime_data
    history = hass.states.get(STATS).attributes["position_history"]
    # The first update reads at most POSITION_READS past rounds, plus the current one.
    assert len(history) == POSITION_READS + 1
    assert history[0] == {"round": 1, "position": 9, "wins": 0, "losses": 1}
    assert history[-1] == {"round": 14, "position": 1, "wins": 11, "losses": 3}
    assert coordinator._positions_pending
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    history = coordinator.data.position_history
    assert [h["round"] for h in history] == list(range(1, 15))
    assert [h["position"] for h in history if h["round"] in places] == [9, 5, 3, 2, 1]
    assert not coordinator._positions_pending
    # Finished rounds are read once: another update asks for none of them again.
    before = len(aioclient_mock.mock_calls)
    await coordinator.async_refresh()
    calls = [str(c[1]) for c in aioclient_mock.mock_calls[before:]]
    assert not any("/rounds/1/basicstandings" in c or "/rounds/13/basicstandings" in c for c in calls)


def test_team_place():
    rows = parser.parse_standings(load("standings_r14.json"))
    assert parser.team_place(rows, "OLY") == {"position": 1, "wins": 11, "losses": 3}
    assert parser.team_place(rows, "XXX") is None


# ---------------------------------------------------------------- round top performer


async def test_the_round_tab_gets_each_rounds_best_pir(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    coordinator = entry.runtime_data
    board = hass.states.get("sensor.olympiacos_piraeus_euroleague_standings_position").attributes[
        "scoreboard"
    ]
    r14 = next(r for r in board["rounds"] if r["round"] == 14)
    # Every game here shares the one recorded box score, so its best line wins each.
    assert r14["top_pir"]["name"] == "Cory Joseph" and r14["top_pir"]["pir"] == 31
    assert r14["top_pir"]["games"] == 10 and r14["top_pir"]["complete"]
    # The team's next round (15) hasn't been played; earlier rounds than 14 are not read.
    assert "top_pir" not in next(r for r in board["rounds"] if r["round"] == 15)
    assert "top_pir" not in next(r for r in board["rounds"] if r["round"] == 13)
    assert not coordinator._tops_pending
    # Each finished game's box score is read once.
    before = len(aioclient_mock.mock_calls)
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert not any("Boxscore" in str(c[1]) for c in aioclient_mock.mock_calls[before:])


def test_best_line_takes_the_highest_pir_then_points():
    box = load("boxscore_140.json")
    assert parser.best_line(box, "OLY")["name"] == "Cory Joseph"
    hta = parser.best_line(box, "HTA")
    assert hta["team"] == "HTA" and hta["pir"] < 31
    assert parser.best_line({}) is None


# ---------------------------------------------------------------- head to head for every club


async def test_every_clubs_head_to_head_is_on_the_stats_sensor(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer)
    h2h = hass.states.get(STATS).attributes["head_to_head"]
    game = hass.states.get("sensor.olympiacos_piraeus_euroleague_game").attributes["head_to_head"]
    # The next opponent's matches the game sensor's.
    assert h2h["ASV"] == game
    assert "OLY" not in h2h and len(h2h) > 10
    assert all(len(h["meetings"]) <= 5 for h in h2h.values())


# ---------------------------------------------------------------- v0.9.0: full box score


def test_the_box_score_has_every_player_of_both_clubs():
    out = parser.parse_boxscore(load("boxscore_140.json"), "OLY", ("OLYMPIACOS PIRAEUS",))
    oly, hta = out["box_score"]["team"], out["box_score"]["opponent"]
    assert len(oly) == 12 and len(hta) == 12
    vez = next(p for p in oly if p["name"] == "Sasha Vezenkov")
    assert vez == {
        "code": "003469",
        "number": "14",
        "name": "Sasha Vezenkov",
        "starter": True,
        "minutes": "30:58",
        "points": 21,
        "fg2": [6, 7],
        "fg3": [3, 5],
        "ft": [0, 2],
        "rebounds": 6,
        "assists": 3,
        "steals": 2,
        "turnovers": 2,
        "blocks": 0,
        "fouls": 2,
        "pir": 23,
    }
    # Didn't play: no minutes.
    assert next(p for p in oly if p["name"] == "Nikolaos Plotas")["minutes"] is None
    assert sum(p["points"] for p in oly) == 104 and sum(p["points"] for p in hta) == 79


# ---------------------------------------------------------------- v0.9.0: player page


async def test_roster_players_get_their_figures_and_ranks(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer)
    roster = hass.states.get(STATS).attributes["roster"]
    vez = next(p for p in roster["players"] if p["name"] == "Sasha Vezenkov")
    # From the traditional table (ranked among its players) and the advanced one.
    assert vez["season"]["points"] == [20.2, 1]
    assert vez["season"]["ts_pct"] == [70.5, 1]
    assert roster["pool"] == 11
    requested = {str(call[1]).split("?")[0] for call in aioclient_mock.mock_calls}
    assert any(u.endswith("/statistics/players/advanced") for u in requested)
