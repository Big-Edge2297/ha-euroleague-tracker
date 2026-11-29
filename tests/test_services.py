"""v0.7.0: the actions that return the team's data."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.euroleague_tracker.const import (
    CONF_COMPETITION,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
)

from .conftest import mock_api


async def _setup(hass: HomeAssistant, aioclient_mock, freezer) -> MockConfigEntry:
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        title="Olympiacos Piraeus (EuroLeague)",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _call(hass, service, **data):
    return await hass.services.async_call(DOMAIN, service, data, blocking=True, return_response=True)


async def test_get_schedule_upcoming_played_and_all(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    upcoming = await _call(hass, "get_schedule", config_entry_id=entry.entry_id, limit=2)
    assert (upcoming["team_abbr"], upcoming["competition"], upcoming["season"]) == (
        "OLY",
        "EuroLeague",
        "E2026",
    )
    first = upcoming["games"][0]
    assert (first["round"], first["opponent_abbr"], first["homeaway"], first["played"]) == (
        15,
        "ASV",
        "home",
        False,
    )
    assert first["label"] == "Round 15"
    assert first["date"] == "2026-12-04T19:15:00+00:00"
    assert len(upcoming["games"]) == 2

    played = await _call(hass, "get_schedule", config_entry_id=entry.entry_id, which="played", limit=3)
    # Newest first, with the score from Olympiacos's side.
    latest = played["games"][0]
    assert (
        latest["round"],
        latest["opponent_abbr"],
        latest["team_score"],
        latest["opponent_score"],
        latest["won"],
    ) == (
        14,
        "HTA",
        104,
        79,
        True,
    )
    assert [g["round"] for g in played["games"]] == [14, 13, 12]

    everything = await _call(hass, "get_schedule", config_entry_id=entry.entry_id, which="all")
    rounds = [g["round"] for g in everything["games"]]
    assert rounds == sorted(rounds) and len(rounds) == len(entry.runtime_data.data.schedule)


async def test_get_standings(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    result = await _call(hass, "get_standings", config_entry_id=entry.entry_id)
    assert result["position"] == 1
    assert result["round"] == 14
    assert len(result["table"]) == 20 and result["table"][0]["code"] == "OLY"
    assert result["playoff_race"]["playoffs"]["inside"] is True


async def test_get_game(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    result = await _call(hass, "get_game", config_entry_id=entry.entry_id)
    assert result["state"] == entry.runtime_data.data.state
    assert result["team_abbr"] == "OLY"
    assert result["opponent_abbr"] in ("HTA", "ASV")
    # Only the fields a script needs; the bulky ones stay on the sensor.
    assert "play_by_play" not in result and "shots" not in result


async def test_a_wrong_or_unloaded_team_says_so(hass, aioclient_mock, freezer):
    entry = await _setup(hass, aioclient_mock, freezer)
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "get_game", config_entry_id="nope")
    assert err.value.translation_key == "entry_not_found"
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "get_standings", config_entry_id=entry.entry_id)
    assert err.value.translation_key == "entry_not_loaded"
