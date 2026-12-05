"""v0.7.0: a EuroCup team end to end (four groups of eight, the top four go through)."""

from __future__ import annotations

import re

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.euroleague_tracker.const import (
    API_BASE,
    CONF_COMPETITION,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
    LIVE_BASE,
)

from .conftest import load

PREFIX = "hapoel_jerusalem_eurocup"


def _club(code: str) -> dict:
    return {"club": {"code": code, "name": code, "editorialName": code, "images": {}}}


def _game(code: int, rnd: int, home: str, away: str, day: str, hs: int | None = None, as_: int | None = None):
    played = hs is not None
    return {
        "gameCode": code,
        "season": {"code": "U2026"},
        "phaseType": {"code": "RS"},
        "group": {"rawName": "Group A"},
        "round": rnd,
        "roundName": f"Round {rnd}",
        "played": played,
        "utcDate": f"{day}T18:00:00Z",
        "local": {**_club(home), "score": hs},
        "road": {**_club(away), "score": as_},
    }


GAMES = [
    _game(70, 7, "JER", "LEM", "2026-11-11", 91, 80),
    _game(80, 8, "ARI", "JER", "2026-12-02", 78, 85),
    _game(90, 9, "JER", "RIG", "2026-12-09"),
]


def mock_eurocup(aioclient_mock) -> None:
    comp = f"{API_BASE}/v2/competitions/U"
    v3 = f"{API_BASE}/v3/competitions/U"
    aioclient_mock.get(
        f"{comp}/seasons",
        json={
            "data": [
                {
                    "name": "EuroCup 2026-27",
                    "code": "U2026",
                    "competitionCode": "U",
                    "year": 2026,
                    "startDate": "2026-07-01T00:00:00",
                    "activationDate": "2026-07-01T00:00:00",
                    "endDate": "2027-06-30T23:59:59",
                }
            ]
        },
    )
    aioclient_mock.get(
        f"{comp}/seasons/U2026/rounds",
        json={
            "data": [
                {
                    "seasonCode": "U2026",
                    "phaseTypeCode": "RS",
                    "round": r,
                    "name": f"Round {r}",
                    "minGameStartDate": start,
                    "maxGameStartDate": end,
                }
                for r, start, end in (
                    (8, "2026-11-16T00:00:00", "2026-12-06T23:59:59"),
                    (9, "2026-12-07T00:00:00", "2026-12-13T23:59:59"),
                    (10, "2026-12-14T00:00:00", "2026-12-20T23:59:59"),
                )
            ]
        },
    )
    aioclient_mock.get(f"{comp}/seasons/U2026/clubs", json={"data": []})
    aioclient_mock.get(f"{comp}/seasons/U2026/games", json={"data": GAMES})
    aioclient_mock.get(re.compile(rf"{re.escape(comp)}/seasons/U2025/games"), json={"data": []})
    aioclient_mock.get(f"{comp}/seasons/U2026/clubs/JER/people", json=[])
    aioclient_mock.get(
        re.compile(rf"{re.escape(v3)}/seasons/U2026/rounds/\d+/basicstandings"),
        json=load("standings_U2026_r10.json"),
    )
    aioclient_mock.get(f"{v3}/seasons/U2026/clubs/JER/stats", json=[])
    aioclient_mock.get(f"{v3}/statistics/players/leaders", json={})
    aioclient_mock.get(f"{v3}/statistics/teams/traditional", json={})
    aioclient_mock.get(f"{v3}/statistics/teams/advanced", json={})
    aioclient_mock.get(f"{v3}/statistics/teams/opponentsTraditional", json={})
    aioclient_mock.get(f"{v3}/statistics/players/traditional", json={})
    aioclient_mock.get(f"{v3}/statistics/players/advanced", json={})
    for feed in ("Header", "Boxscore", "PlayByPlay", "Points", "Evolution", "Comparison"):
        aioclient_mock.get(f"{LIVE_BASE}/{feed}", json={})


async def test_a_eurocup_team_sees_its_group_and_the_line_after_fourth(
    hass: HomeAssistant, aioclient_mock, freezer
):
    freezer.move_to("2026-12-04T12:00:00+00:00")
    mock_eurocup(aioclient_mock)
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="U_JER",
        title="Hapoel Jerusalem (EuroCup)",
        data={CONF_COMPETITION: "U", CONF_TEAM_CODE: "JER", CONF_TEAM_NAME: "Hapoel Jerusalem"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    standings = hass.states.get(f"sensor.{PREFIX}_standings_position")
    assert standings.state == "1"
    attrs = standings.attributes
    assert attrs["group"] == "A"
    assert attrs["lines"] == {"playoffs": 4, "play_in": None}
    # The whole table stays on the sensor (each row says its group); the card shows the team's group.
    assert len(attrs["table"]) == 32
    assert sum(1 for r in attrs["table"] if r["group"] == "A") == 8
    race = attrs["playoff_race"]
    assert race["playoffs"]["line"] == 4 and race["playoffs"]["rival"] == "RIG"
    assert race["play_in"] is None

    game = hass.states.get(f"sensor.{PREFIX}_game")
    assert game.state == "PRE"
    assert game.attributes["opponent_abbr"] == "RIG"
    assert game.attributes["competition"] == "EuroCup"
