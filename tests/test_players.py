"""v0.6.0: the roster on the stats sensor, and followed players' sensors and events."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import (
    CONF_COMPETITION,
    CONF_EVENT_DELAY,
    CONF_FETCH_LEADERS,
    CONF_FOLLOWED,
    CONF_LIVE_INTERVAL,
    CONF_POST_GAME_HOURS,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
)

from .conftest import load, mock_api

PREFIX = "olympiacos_piraeus_euroleague"
VEZENKOV = "003469"
PLAYER = f"sensor.{PREFIX}_sasha_vezenkov"
EVENTS = f"event.{PREFIX}_sasha_vezenkov_events"


def _entry(options: dict | None = None) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        title="Olympiacos Piraeus (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
        options=options or {},
    )


async def _setup(hass: HomeAssistant, aioclient_mock, freezer, options: dict | None = None):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = _entry(options)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_the_roster_is_on_the_stats_sensor(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer)
    roster = hass.states.get(f"sensor.{PREFIX}_season_stats").attributes["roster"]
    assert len(roster["players"]) == 18
    assert roster["players"][0]["name"] == "Sasha Vezenkov"
    assert roster["head_coach"] == "Georgios Bartzokas"
    # Nobody followed: no player entities.
    assert hass.states.get(PLAYER) is None


async def test_options_offer_the_roster_and_add_the_player(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    field = next(k for k in result["data_schema"].schema if k == CONF_FOLLOWED)
    options = result["data_schema"].schema[field].config["options"]
    assert {"value": VEZENKOV, "label": "#14 Sasha Vezenkov"} in options
    assert len(options) == 18
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_LIVE_INTERVAL: 15,
            CONF_POST_GAME_HOURS: 12,
            CONF_EVENT_DELAY: 0,
            CONF_FETCH_LEADERS: True,
            CONF_FOLLOWED: [VEZENKOV],
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert hass.states.get(PLAYER) is not None
    assert hass.states.get(EVENTS) is not None


async def test_unfollowing_a_player_removes_their_entities(hass, aioclient_mock, freezer):
    """They used to stay behind as unavailable, even after a restart."""
    entry = await _setup(hass, aioclient_mock, freezer, {CONF_FOLLOWED: [VEZENKOV, "003500"]})
    registry = er.async_get(hass)
    assert registry.async_get(PLAYER) and registry.async_get(EVENTS)
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_FOLLOWED: ["003500"]})
    await hass.async_block_till_done()
    assert registry.async_get(PLAYER) is None and hass.states.get(PLAYER) is None
    assert registry.async_get(EVENTS) is None and hass.states.get(EVENTS) is None
    # The player still followed keeps theirs, and so does the team.
    kept = {e.unique_id for e in er.async_entries_for_config_entry(registry, entry.entry_id)}
    assert {"E_OLY_player_003500", "E_OLY_player_003500_events", "E_OLY_game"} <= kept


async def test_a_followed_player_has_their_latest_game_and_season(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer, {CONF_FOLLOWED: [VEZENKOV]})
    state = hass.states.get(PLAYER)
    # 21 points against Hapoel in the latest game (the recorded box score).
    assert state.state == "21"
    assert state.attributes["unit_of_measurement"] == "pts"
    assert state.attributes["friendly_name"] == "Olympiacos Piraeus (EuroLeague) Sasha Vezenkov"
    # Through Home Assistant, so EuroLeague's image host never sees the dashboard.
    assert state.attributes["entity_picture"] == "/api/euroleague_tracker/player/003469"
    game = state.attributes["game"]
    assert (game["opponent_abbr"], game["game_code"], game["minutes"], game["live"]) == (
        "HTA",
        140,
        "30:58",
        False,
    )
    assert state.attributes["season"]["pir"] == 23.9
    assert (state.attributes["number"], state.attributes["position"]) == ("14", "Forward")
    assert state.attributes["on_roster"] is True


async def test_a_followed_player_who_left_stays_but_says_so(hass, aioclient_mock, freezer):
    await _setup(hass, aioclient_mock, freezer, {CONF_FOLLOWED: ["999999"]})
    state = hass.states.get(f"sensor.{PREFIX}_999999")
    assert state.state == "unknown"
    assert state.attributes["on_roster"] is False


async def test_baskets_and_milestones_reach_the_player_events(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer, {CONF_FOLLOWED: [VEZENKOV]})
    coordinator = entry.runtime_data
    game = coordinator.data.game
    basket = {
        "side": "team",
        "type": "three_pointer",
        "points": 3,
        "player": "Sasha Vezenkov",
        "player_code": VEZENKOV,
        "team_score": 66,
        "opponent_score": 58,
        "quarter": 3,
        "clock": "03:40",
    }
    coordinator._send_basket(basket, game)
    await hass.async_block_till_done()
    state = hass.states.get(EVENTS)
    assert state.attributes["event_type"] == "three_pointer"
    assert state.attributes["points"] == 3

    # Someone else's basket, and an opponent's, leave it alone.
    for other in (
        {**basket, "player": "Evan Fournier", "player_code": "013380"},
        {**basket, "side": "opponent"},
    ):
        coordinator._send_basket({**other, "type": "two_pointer"}, game)
    await hass.async_block_till_done()
    assert hass.states.get(EVENTS).attributes["event_type"] == "three_pointer"

    # The box score's codes don't always match the roster: the name does.
    coordinator._send_event(
        "milestone",
        game,
        {"player": "Sasha Vezenkov", "player_code": "000014", "kind": "20_points", "points": 21},
    )
    await hass.async_block_till_done()
    assert hass.states.get(EVENTS).attributes["event_type"] == "20_points"


def test_player_codes_from_the_live_feeds():
    assert parser.player_code("P003469   ") == "003469"
    assert parser.player_code("p003469") == "003469"
    assert parser.player_code("BZQ") == "BZQ"
    assert parser.player_code("") is None
    assert parser.player_code("../x") is None
    lines = parser.player_lines(load("boxscore_140.json"), "OLY")
    # In the feed's order (by shirt number); players who didn't play are left out.
    assert [(line["name"], line["points"]) for line in lines][:3] == [
        ("Tyson Ward", 6),
        ("Sasha Vezenkov", 21),
        ("Kostas Papanikolaou", 3),
    ]
    assert len(lines) == 10
    assert next(line for line in lines if line["name"] == "Sasha Vezenkov")["code"] == "003469"
    assert parser.player_lines(None, "OLY") == []
