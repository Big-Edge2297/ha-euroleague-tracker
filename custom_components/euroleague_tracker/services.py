"""Actions that return the team's data, for scripts and automations."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import COMPETITIONS, DOMAIN
from .coordinator import EuroLeagueCoordinator

ATTR_CONFIG_ENTRY = "config_entry_id"
ATTR_WHICH = "which"
ATTR_LIMIT = "limit"

SERVICE_GET_SCHEDULE = "get_schedule"
SERVICE_GET_STANDINGS = "get_standings"
SERVICE_GET_GAME = "get_game"

SCHEDULE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_CONFIG_ENTRY): cv.string,
        vol.Optional(ATTR_WHICH, default="upcoming"): vol.In(["upcoming", "played", "all"]),
        vol.Optional(ATTR_LIMIT): vol.All(vol.Coerce(int), vol.Range(min=1, max=100)),
    }
)
ENTRY_SCHEMA = vol.Schema({vol.Required(ATTR_CONFIG_ENTRY): cv.string})

# Game attributes a script is likely to want; the full set stays on the game sensor.
GAME_KEYS = (
    "game_code",
    "round",
    "round_name",
    "phase",
    "date",
    "venue",
    "team_abbr",
    "team_name",
    "team_homeaway",
    "team_score",
    "team_winner",
    "team_position",
    "opponent_abbr",
    "opponent_name",
    "opponent_score",
    "opponent_position",
    "quarter",
    "clock",
    "quarter_scores",
    "last_play",
    "top_players",
    "series",
    "timeouts_left",
    "quarter_fouls",
    "bonus",
    "run",
    "coaches",
    "referees",
)


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions once, for every followed team."""
    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_SCHEDULE,
        _get_schedule,
        schema=SCHEDULE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_STANDINGS,
        _get_standings,
        schema=ENTRY_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_GET_GAME, _get_game, schema=ENTRY_SCHEMA, supports_response=SupportsResponse.ONLY
    )


def _data(call: ServiceCall) -> EuroLeagueCoordinator:
    """The followed team's latest data, or a clear error."""
    entry_id = call.data[ATTR_CONFIG_ENTRY]
    entry = call.hass.config_entries.async_get_entry(entry_id)
    if entry is None or entry.domain != DOMAIN:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="entry_not_found",
            translation_placeholders={"entry": entry_id},
        )
    coordinator: EuroLeagueCoordinator | None = getattr(entry, "runtime_data", None)
    if entry.state is not ConfigEntryState.LOADED or coordinator is None or coordinator.data is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="entry_not_loaded",
            translation_placeholders={"team": entry.title},
        )
    return coordinator


def _team(coordinator: EuroLeagueCoordinator) -> dict[str, Any]:
    return {
        "team_abbr": coordinator.team_code,
        "competition": COMPETITIONS.get(coordinator.competition, coordinator.competition),
        "season": coordinator.data.season,
    }


async def _get_schedule(call: ServiceCall) -> ServiceResponse:
    coordinator = _data(call)
    which = call.data[ATTR_WHICH]
    games = coordinator.data.schedule
    now = dt_util.utcnow()
    if which == "upcoming":
        games = [g for g in games if not g["played"] and (when := _when(g)) is not None and when >= now]
    elif which == "played":
        # Newest first: "the last 5 results" is the usual question.
        games = [g for g in reversed(games) if g["played"]]
    if limit := call.data.get(ATTR_LIMIT):
        games = games[:limit]
    return {**_team(coordinator), "games": games}


async def _get_standings(call: ServiceCall) -> ServiceResponse:
    coordinator = _data(call)
    data = coordinator.data
    row = next((r for r in data.standings if r.get("code") == coordinator.team_code), None)
    return {
        **_team(coordinator),
        "round": data.standings_round,
        "position": row.get("position") if row else None,
        "table": data.standings,
        "playoff_race": data.playoff_race,
    }


async def _get_game(call: ServiceCall) -> ServiceResponse:
    coordinator = _data(call)
    data = coordinator.data
    game = {k: data.game.get(k) for k in GAME_KEYS if k in data.game}
    return {**_team(coordinator), "state": data.state, **game}


def _when(game: dict[str, Any]) -> datetime | None:
    return dt_util.parse_datetime(game["date"]) if game.get("date") else None
