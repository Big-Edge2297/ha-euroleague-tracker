"""EuroLeague Tracker: follow a EuroLeague / EuroCup team in Home Assistant."""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .api import EuroLeagueApi
from .const import CARD_FILENAME, CONF_COMPETITION, DOMAIN, FRONTEND_URL_BASE, zone_store_key
from .coordinator import EuroLeagueConfigEntry, EuroLeagueCoordinator
from .crest import CrestView
from .services import async_setup_services

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.EVENT, Platform.CALENDAR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the bundled card and the crest images, and register the actions."""
    await _register_card(hass)
    hass.http.register_view(CrestView(hass))
    async_setup_services(hass)
    return True


async def _register_card(hass: HomeAssistant) -> None:
    card = Path(__file__).parent / "frontend" / CARD_FILENAME
    if not card.is_file():
        _LOGGER.warning("Card file %s is missing; the dashboard card won't load", card)
        return
    integration = await async_get_integration(hass, DOMAIN)
    url = f"{FRONTEND_URL_BASE}/{CARD_FILENAME}"
    await hass.http.async_register_static_paths([StaticPathConfig(url, str(card), cache_headers=True)])
    # The version query string makes browsers fetch the new card after updates.
    add_extra_js_url(hass, f"{url}?v={integration.version}")


async def async_setup_entry(hass: HomeAssistant, entry: EuroLeagueConfigEntry) -> bool:
    api = EuroLeagueApi(async_get_clientsession(hass), entry.data.get(CONF_COMPETITION, "E"))
    coordinator = EuroLeagueCoordinator(hass, entry, api)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    entry.async_on_unload(coordinator.async_cancel_pending)
    _remove_unfollowed_players(hass, entry, coordinator.followed)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload))
    return True


def _remove_unfollowed_players(
    hass: HomeAssistant, entry: EuroLeagueConfigEntry, followed: list[str]
) -> None:
    """Delete the sensor and event entity of players taken out of "Players to follow".

    Without this they stay in the entity registry as unavailable, even after a restart.
    """
    registry = er.async_get(hass)
    prefix = f"{entry.unique_id}_player_"
    for ent in er.async_entries_for_config_entry(registry, entry.entry_id):
        if not ent.unique_id.startswith(prefix):
            continue
        code = ent.unique_id.removeprefix(prefix).removesuffix("_events")
        if code not in followed:
            registry.async_remove(ent.entity_id)


async def async_unload_entry(hass: HomeAssistant, entry: EuroLeagueConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: EuroLeagueConfigEntry) -> None:
    """Delete the saved shot zones when the integration is removed."""
    await Store(hass, 1, zone_store_key(entry.entry_id)).async_remove()


async def _async_reload(hass: HomeAssistant, entry: EuroLeagueConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
