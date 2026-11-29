"""How the API client handles errors, and the diagnostics download."""

from __future__ import annotations

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.euroleague_tracker.api import EuroLeagueApi, EuroLeagueApiError, EuroLeagueAuthError
from custom_components.euroleague_tracker.const import (
    API_BASE,
    CONF_COMPETITION,
    CONF_TEAM_CODE,
    CONF_TEAM_NAME,
    DOMAIN,
)
from custom_components.euroleague_tracker.diagnostics import async_get_config_entry_diagnostics

from .conftest import mock_api

SEASONS = f"{API_BASE}/v2/competitions/E/seasons"


@pytest.mark.parametrize(
    ("kwargs", "error", "message"),
    [
        ({"status": 403}, EuroLeagueAuthError, r"refused access \(403\)"),
        ({"status": 401}, EuroLeagueAuthError, r"refused access \(401\)"),
        ({"status": 429}, EuroLeagueApiError, "rate limit"),
        ({"status": 500}, EuroLeagueApiError, "HTTP 500"),
        (
            {"exc": aiohttp.ClientConnectionError("down")},
            EuroLeagueApiError,
            "Error talking to EuroLeague API",
        ),
        ({"exc": TimeoutError()}, EuroLeagueApiError, "Error talking to EuroLeague API"),
        ({"text": "<html>not json</html>"}, EuroLeagueApiError, "Invalid JSON"),
    ],
)
async def test_errors_become_api_errors(hass: HomeAssistant, aioclient_mock, kwargs, error, message):
    aioclient_mock.get(SEASONS, **kwargs)
    api = EuroLeagueApi(async_get_clientsession(hass))
    with pytest.raises(error, match=message):
        await api.seasons()


async def test_no_seasons_is_an_error(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.get(SEASONS, json={"data": []})
    api = EuroLeagueApi(async_get_clientsession(hass))
    with pytest.raises(EuroLeagueApiError, match="No seasons"):
        await api.current_season()


async def test_answers_are_cached(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.get(SEASONS, json={"data": [{"code": "E2026"}]})
    api = EuroLeagueApi(async_get_clientsession(hass))
    assert await api.seasons() == await api.seasons()
    assert aioclient_mock.call_count == 1


async def test_diagnostics_have_the_entry_and_the_latest_data(hass: HomeAssistant, aioclient_mock, freezer):
    freezer.move_to("2026-11-27T15:00:00+00:00")
    mock_api(aioclient_mock)
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="E_OLY",
        data={CONF_COMPETITION: "E", CONF_TEAM_CODE: "OLY", CONF_TEAM_NAME: "Olympiacos Piraeus"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["entry"]["data"][CONF_TEAM_CODE] == "OLY"
    assert diag["last_update_success"] is True
    assert diag["data"]["standings"][0]["code"] == "OLY"
    assert diag["update_interval_seconds"] > 0
