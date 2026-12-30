"""EuroLeague Tracker: follow a EuroLeague / EuroCup team in Home Assistant."""

from __future__ import annotations

from dataclasses import dataclass, field
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .api import EuroLeagueApi, LiveGate
from .const import (
    CARD_FILENAME,
    CONF_COMPETITION,
    DOMAIN,
    FRONTEND_URL_BASE,
    SHARED_API_LINGER,
    zone_store_key,
)
from .coordinator import EuroLeagueConfigEntry, EuroLeagueCoordinator
from .crest import CrestView, HeadshotView
from .services import async_setup_services
from .websocket import async_setup_websocket

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.EVENT, Platform.CALENDAR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the bundled card and the crest images, and register the actions."""
    await _register_card(hass)
    hass.http.register_view(CrestView(hass))
    hass.http.register_view(HeadshotView(hass))
    async_setup_services(hass)
    async_setup_websocket(hass)
    return True


@dataclass
class _Shared:
    """One API client per competition for all followed teams: one cache, one live-host gate."""

    gate: LiveGate = field(default_factory=LiveGate)
    apis: dict[str, EuroLeagueApi] = field(default_factory=dict)
    users: dict[str, set[str]] = field(default_factory=dict)
    drops: dict[str, CALLBACK_TYPE] = field(default_factory=dict)


def _shared(hass: HomeAssistant) -> _Shared:
    data = hass.data.setdefault(DOMAIN, {})
    if "shared" not in data:
        data["shared"] = _Shared()
    shared: _Shared = data["shared"]
    return shared


@callback
def _acquire_api(hass: HomeAssistant, competition: str, entry_id: str) -> EuroLeagueApi:
    shared = _shared(hass)
    if cancel := shared.drops.pop(competition, None):
        cancel()
    api = shared.apis.get(competition)
    if api is None:
        api = shared.apis[competition] = EuroLeagueApi(
            async_get_clientsession(hass), competition, shared.gate
        )
    shared.users.setdefault(competition, set()).add(entry_id)
    return api


@callback
def _release_api(hass: HomeAssistant, competition: str, entry_id: str) -> None:
    """Forget the entry; the client stays a few minutes in case the entry comes back (a reload)."""
    shared = _shared(hass)
    users = shared.users.get(competition, set())
    users.discard(entry_id)
    if users or competition in shared.drops:
        return
    unsubs: list[CALLBACK_TYPE] = []

    @callback
    def _cancel() -> None:
        shared.drops.pop(competition, None)
        while unsubs:
            unsubs.pop()()

    @callback
    def _drop(_now: object) -> None:
        unsubs.pop(0)  # this timer has fired
        _cancel()
        if not shared.users.get(competition):
            shared.apis.pop(competition, None)

    @callback
    def _stopping(_event: object) -> None:
        unsubs.pop()  # a once-listener is gone after it runs
        _cancel()

    unsubs.append(async_call_later(hass, SHARED_API_LINGER, _drop))
    unsubs.append(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _stopping))
    shared.drops[competition] = _cancel


async def _register_card(hass: HomeAssistant) -> None:
    card = Path(__file__).parent / "frontend" / CARD_FILENAME
    if not await hass.async_add_executor_job(card.is_file):
        _LOGGER.warning("Card file %s is missing; the dashboard card won't load", card)
        return
    integration = await async_get_integration(hass, DOMAIN)
    url = f"{FRONTEND_URL_BASE}/{CARD_FILENAME}"
    await hass.http.async_register_static_paths([StaticPathConfig(url, str(card), cache_headers=True)])
    # The version query string makes browsers fetch the new card after updates.
    add_extra_js_url(hass, f"{url}?v={integration.version}")


async def async_setup_entry(hass: HomeAssistant, entry: EuroLeagueConfigEntry) -> bool:
    competition = entry.data.get(CONF_COMPETITION, "E")
    api = _acquire_api(hass, competition, entry.entry_id)
    entry.async_on_unload(lambda: _release_api(hass, competition, entry.entry_id))
    coordinator = EuroLeagueCoordinator(hass, entry, api)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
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
