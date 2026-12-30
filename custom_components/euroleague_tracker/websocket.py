"""The card's request for a quarter's plays: too many to keep on the game sensor."""

from __future__ import annotations

from typing import Any

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.websocket_api import async_register_command
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.const import ERR_NOT_FOUND, ERR_UNAUTHORIZED
from homeassistant.components.websocket_api.decorators import websocket_command
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
import voluptuous as vol

from .const import DOMAIN


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    async_register_command(hass, _plays)


@websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/plays",
        vol.Required("entity_id"): str,
        vol.Required("quarter"): vol.All(int, vol.Range(min=1, max=12)),
    }
)
@callback
def _plays(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """One quarter's plays of the game on show, newest first (as late as the TV delay)."""
    entity_id = msg["entity_id"]
    if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
        connection.send_error(msg["id"], ERR_UNAUTHORIZED, "Not allowed to read this entity")
        return
    reg = er.async_get(hass).async_get(entity_id)
    entry = hass.config_entries.async_get_entry(reg.config_entry_id) if reg and reg.config_entry_id else None
    if reg is None or reg.platform != DOMAIN or entry is None or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Not a followed team's sensor")
        return
    connection.send_result(msg["id"], {"plays": entry.runtime_data.plays(msg["quarter"])})
