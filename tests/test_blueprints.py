"""The automation blueprints are valid and turn into working automations."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.automation.config import (
    AUTOMATION_BLUEPRINT_SCHEMA,
    async_validate_config_item,
)
from homeassistant.components.blueprint import models
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import load_yaml
import pytest

FOLDER = Path(__file__).parent.parent / "blueprints" / "automation" / "euroleague_tracker"

INPUTS = {
    "score_lights.yaml": {
        "scored": "event.olympiacos_piraeus_euroleague_team_scored",
        "lights": {"entity_id": "light.living_room"},
    },
    "final_score.yaml": {
        "game_events": "event.olympiacos_piraeus_euroleague_game_events",
        "phone": "abc123",
    },
    "announce.yaml": {
        "game_events": "event.olympiacos_piraeus_euroleague_game_events",
        "tts": "tts.piper",
        "speaker": "media_player.kitchen",
    },
    "game_day_reminder.yaml": {
        "game": "sensor.olympiacos_piraeus_euroleague_game",
        "phone": "abc123",
    },
    "tipoff_reminder.yaml": {
        "next_game": "sensor.olympiacos_piraeus_euroleague_next_game",
        "phone": "abc123",
    },
}


def test_every_blueprint_is_tested():
    assert sorted(p.name for p in FOLDER.glob("*.yaml")) == sorted(INPUTS)


@pytest.mark.parametrize("name", sorted(INPUTS))
async def test_blueprint_validates_and_substitutes(hass: HomeAssistant, name: str):
    await async_setup_component(hass, "homeassistant", {})
    blueprint = models.Blueprint(
        load_yaml(FOLDER / name), expected_domain="automation", schema=AUTOMATION_BLUEPRINT_SCHEMA
    )
    meta = blueprint.metadata
    assert meta["source_url"].endswith(f"/blueprints/automation/euroleague_tracker/{name}")
    assert meta["name"].startswith("EuroLeague Tracker")
    inputs = models.BlueprintInputs(blueprint, {"use_blueprint": {"path": name, "input": INPUTS[name]}})
    inputs.validate()
    config = inputs.async_substitute()
    config.pop("use_blueprint", None)
    # The phone step is a mobile_app device action, which needs a real phone;
    # check the same title and message templates through notify.notify instead.
    for i, step in enumerate(config.get("actions", [])):
        if step.get("domain") == "mobile_app":
            assert step["device_id"] == "abc123" and step["type"] == "notify"
            data = {"title": step["title"], "message": step["message"]}
            config["actions"][i] = {"action": "notify.notify", "data": data}
    validated = await async_validate_config_item(hass, f"test_{name}", config)
    assert validated is not None
    assert getattr(validated, "validation_error", None) is None


async def test_score_lights_flashes_on_threes_only(hass: HomeAssistant):
    from pytest_homeassistant_custom_component.common import async_mock_service

    blueprint = models.Blueprint(
        load_yaml(FOLDER / "score_lights.yaml"),
        expected_domain="automation",
        schema=AUTOMATION_BLUEPRINT_SCHEMA,
    )
    config = models.BlueprintInputs(
        blueprint, {"use_blueprint": {"path": "x", "input": INPUTS["score_lights.yaml"]}}
    ).async_substitute()
    config.pop("use_blueprint", None)
    calls = async_mock_service(hass, "light", "turn_on")
    entity = INPUTS["score_lights.yaml"]["scored"]
    hass.states.async_set(entity, "unknown", {"event_type": None})
    assert await async_setup_component(hass, "automation", {"automation": [config]})
    await hass.async_block_till_done()

    hass.states.async_set(entity, "2026-12-04T19:20:00+00:00", {"event_type": "two_pointer"})
    await hass.async_block_till_done()
    assert calls == []
    hass.states.async_set(entity, "2026-12-04T19:21:00+00:00", {"event_type": "three_pointer"})
    await hass.async_block_till_done()
    assert len(calls) == 1
    assert calls[0].data == {"entity_id": ["light.living_room"], "rgb_color": [198, 40, 40], "flash": "short"}


async def test_announce_speaks_runs_and_milestones(hass: HomeAssistant):
    from pytest_homeassistant_custom_component.common import async_mock_service

    blueprint = models.Blueprint(
        load_yaml(FOLDER / "announce.yaml"), expected_domain="automation", schema=AUTOMATION_BLUEPRINT_SCHEMA
    )
    inputs = {**INPUTS["announce.yaml"], "announce": ["scoring_run", "milestone", "game_final"]}
    config = models.BlueprintInputs(
        blueprint, {"use_blueprint": {"path": "x", "input": inputs}}
    ).async_substitute()
    config.pop("use_blueprint", None)
    spoken = async_mock_service(hass, "tts", "speak")
    entity = INPUTS["announce.yaml"]["game_events"]
    hass.states.async_set(entity, "unknown", {"event_type": None})
    assert await async_setup_component(hass, "automation", {"automation": [config]})
    await hass.async_block_till_done()

    base = {"team_name": "Olympiacos", "opponent_name": "ASVEL", "team_score": 63, "opponent_score": 58}
    hass.states.async_set(entity, "t1", {**base, "event_type": "scoring_run", "side": "team", "points": 10})
    await hass.async_block_till_done()
    hass.states.async_set(entity, "t2", {**base, "event_type": "close_game", "margin": 5})  # not picked
    await hass.async_block_till_done()
    hass.states.async_set(
        entity,
        "t3",
        {**base, "event_type": "milestone", "player": "Sasha Vezenkov", "kind": "20_points", "points": 21},
    )
    await hass.async_block_till_done()
    hass.states.async_set(entity, "t4", {**base, "event_type": "game_final", "won": True})
    await hass.async_block_till_done()
    assert [c.data["message"] for c in spoken] == [
        "Olympiacos on a 10-0 run. Olympiacos 63, ASVEL 58.",
        "Sasha Vezenkov has 21 points.",
        "Win! Olympiacos 63, ASVEL 58.",
    ]
    assert spoken[0].data["media_player_entity_id"] == "media_player.kitchen"
    assert spoken[0].data["entity_id"] == ["tts.piper"]


async def test_game_day_reminder_sends_the_opponent_time_and_both_places(hass: HomeAssistant, freezer):
    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import async_fire_time_changed, async_mock_service

    await hass.config.async_set_time_zone("Asia/Nicosia")
    freezer.move_to("2026-12-04T06:59:00+00:00")  # 08:59 in Nicosia, game day
    blueprint = models.Blueprint(
        load_yaml(FOLDER / "game_day_reminder.yaml"),
        expected_domain="automation",
        schema=AUTOMATION_BLUEPRINT_SCHEMA,
    )
    config = models.BlueprintInputs(
        blueprint, {"use_blueprint": {"path": "x", "input": INPUTS["game_day_reminder.yaml"]}}
    ).async_substitute()
    config.pop("use_blueprint", None)
    step = config["actions"][1]
    config["actions"][1] = {
        "action": "notify.notify",
        "data": {"title": step["title"], "message": step["message"]},
    }
    sent = async_mock_service(hass, "notify", "notify")
    game = INPUTS["game_day_reminder.yaml"]["game"]
    attrs = {
        "event_name": "ASVEL @ Olympiacos",
        "date": "2026-12-04T19:15:00+00:00",
        "venue": "SUNEL ARENA",
        "team_name": "Olympiacos",
        "team_position": 1,
        "team_record": "11-3",
        "team_homeaway": "home",
        "opponent_name": "ASVEL",
        "opponent_position": 19,
        "opponent_record": "4-10",
    }
    hass.states.async_set(game, "PRE", attrs)
    assert await async_setup_component(hass, "homeassistant", {})
    assert await async_setup_component(hass, "automation", {"automation": [config]})
    await hass.async_block_till_done()

    freezer.move_to("2026-12-04T07:00:00+00:00")
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    assert len(sent) == 1
    assert sent[0].data["title"] == "Game day: ASVEL @ Olympiacos"
    assert sent[0].data["message"] == "Olympiacos (1st, 11-3) vs ASVEL (19th, 4-10) at 21:15, Sunel Arena"

    # Not game day: nothing.
    hass.states.async_set(game, "PRE", {**attrs, "date": "2026-12-11T19:15:00+00:00"})
    freezer.move_to("2026-12-05T07:00:00+00:00")
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    assert len(sent) == 1

    # Game day while the sensor still shows the last result: the next game's details.
    hass.states.async_set(
        game,
        "POST",
        {
            **attrs,
            "date": "2026-12-04T19:15:00+00:00",
            "next_game": {
                "date": "2026-12-06T17:00:00+00:00",
                "homeaway": "away",
                "opponent_name": "Partizan",
                "venue": "BELGRADE ARENA",
            },
        },
    )
    freezer.move_to("2026-12-06T07:00:00+00:00")
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    assert len(sent) == 2
    assert sent[1].data["title"] == "Game day: Olympiacos @ Partizan"
    assert sent[1].data["message"] == "Olympiacos (1st, 11-3) @ Partizan at 19:00, Belgrade Arena"
    # Switch it off, so its daily time trigger doesn't outlive the test.
    await hass.services.async_call("automation", "turn_off", {"entity_id": "all"}, blocking=True)


async def test_names_with_template_syntax_are_spoken_as_they_are(hass: HomeAssistant):
    """A player or team name from the API is data: templates inside it never run."""
    from pytest_homeassistant_custom_component.common import async_mock_service

    blueprint = models.Blueprint(
        load_yaml(FOLDER / "announce.yaml"), expected_domain="automation", schema=AUTOMATION_BLUEPRINT_SCHEMA
    )
    inputs = {**INPUTS["announce.yaml"], "announce": ["milestone", "game_final"]}
    config = models.BlueprintInputs(
        blueprint, {"use_blueprint": {"path": "x", "input": inputs}}
    ).async_substitute()
    config.pop("use_blueprint", None)
    spoken = async_mock_service(hass, "tts", "speak")
    hass.states.async_set("sensor.secret", "TOPSECRET")
    entity = INPUTS["announce.yaml"]["game_events"]
    hass.states.async_set(entity, "unknown", {"event_type": None})
    assert await async_setup_component(hass, "automation", {"automation": [config]})
    await hass.async_block_till_done()

    secret = "{{ states('sensor.secret') }}"
    loop = "{% for i in range(10**9) %}x{% endfor %}"
    hass.states.async_set(
        entity, "t1", {"event_type": "milestone", "player": secret, "kind": "20_points", "points": 21}
    )
    await hass.async_block_till_done()
    hass.states.async_set(
        entity,
        "t2",
        {
            "event_type": "game_final",
            "won": False,
            "team_name": loop,
            "opponent_name": secret,
            "team_score": 70,
            "opponent_score": 72,
        },
    )
    await hass.async_block_till_done()
    messages = [c.data["message"] for c in spoken]
    assert len(messages) == 2
    assert all("TOPSECRET" not in m and "xxx" not in m for m in messages)
    assert messages[0] == f"{secret} has 21 points."
    assert loop in messages[1] and secret in messages[1]
