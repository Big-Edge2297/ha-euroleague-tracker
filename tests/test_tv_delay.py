"""Match my TV: the whole live game shown late, and a clock that knows the next play.

The plays are real: Bayern v Olympiacos (game 184), Q3 5:05 to 1:53, with the moment each
one was first seen in EuroLeague's feed.
"""

from __future__ import annotations

from datetime import datetime, timedelta
import re

from pytest_homeassistant_custom_component.common import async_capture_events
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMockResponse

from custom_components.euroleague_tracker.const import CONF_EVENT_DELAY, EVENT_NAME

from .conftest import load
from .test_live_feeds import GAME, _entry, _Header, _seconds, _with_header

SEEN = """
22:09:19 05:05 TO|22:09:19 05:03 ST|22:09:49 05:04 CM|22:09:49 05:04 RV|22:10:06 04:53 2FGM
22:10:06 04:52 AS|22:10:21 04:30 3FGA|22:10:21 04:28 O|22:10:21 04:27 2FGM|22:10:53 04:18 3FGA
22:10:53 04:16 D|22:11:08 03:54 2FGA|22:11:08 03:52 D|22:11:08 03:45 2FGM|22:11:24 03:39 AS
22:11:40 03:20 2FGA|22:11:40 03:19 O|22:11:40 03:16 TO|22:11:40 03:16 TOUT_TV|22:13:28 03:16 OUT
22:13:28 03:16 IN|22:13:49 03:02 3FGM|22:13:49 03:00 AS|22:14:28 02:41 3FGM|22:14:28 02:39 AS
22:14:28 02:29 TO|22:14:28 02:28 ST|22:14:28 02:28 CMU_DI|22:14:44 02:28 RV|22:14:44 02:28 CCH
22:16:02 02:28 FTA|22:16:18 02:28 FTM|22:16:33 02:13 2FGA|22:16:33 02:11 D|22:17:04 01:53 2FGM
22:17:04 01:53 AS|22:17:04 01:53 CM|22:17:04 01:53 RV
"""
PLAYS = [p.split() for line in SEEN.split("\n") for p in line.split("|") if p]
FIRST = datetime.fromisoformat("2026-11-25T19:05:00+00:00")
T0 = datetime.strptime(PLAYS[0][0], "%H:%M:%S")


def _secs(clock: str) -> int:
    m, s = re.search(r"(\d+):(\d+)$", clock).groups()
    return int(m) * 60 + int(s)


class _Game:
    """The Header and the plays as they were at each moment of the real game."""

    def __init__(self, freezer):
        self.freezer = freezer

    def _so_far(self):
        gone = (self.freezer.time_to_freeze - FIRST.replace(tzinfo=None)).total_seconds()
        return [p for p in PLAYS if (datetime.strptime(p[0], "%H:%M:%S") - T0).total_seconds() <= gone]

    async def header(self, method, url, data):
        now = self._so_far()[-1]
        header = {**load("header_140_live.json"), "Quarter": "3", "RemainingPartialTime": now[1]}
        return AiohttpClientMockResponse(method, url, json=header)

    async def plays(self, method, url, data):
        rows = [
            {"PLAYTYPE": t, "MARKERTIME": c, "NUMBEROFPLAY": i, "CODETEAM": "HTA", "PLAYER": ""}
            for i, (_, c, t) in enumerate(self._so_far(), 1)
        ]
        pbp = {"Live": True, "CodeTeamA": "OLY", "CodeTeamB": "HTA", "ActualQuarter": 3}
        return AiohttpClientMockResponse(method, url, json={**pbp, "ThirdQuarter": rows})


async def _start(hass, delay: int):
    entry = _entry(5)
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_EVENT_DELAY: delay})
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _watch(hass, aioclient_mock, freezer, delay: int, seconds: int) -> list[tuple[int, int]]:
    """What the card's clock shows each second (its rules are in src/live-clock.ts)."""
    freezer.move_to(FIRST)
    game = _Game(freezer)
    aioclient_mock.get(re.compile(r"/api/Header\?gamecode=140&"), side_effect=game.header)
    aioclient_mock.get(re.compile(r"/api/PlayByPlay\?gamecode=140&"), side_effect=game.plays)
    _with_header(aioclient_mock, _Header())
    await _start(hass, delay)
    out, key, since, last = [], None, 0, None
    for second in range(seconds):
        a = hass.states.get(GAME).attributes
        if (new := (a["clock_at"], a["clock"], a["clock_running"])) != key:
            key, since = new, second
        left = _secs(a["clock"]) - (min(second - since, 30) if a["clock_running"] else 0)
        if last is not None and not a["timeout"] and last < left <= last + 30:
            left = last
        out.append((second, left))
        last = left
        await _seconds(hass, freezer, 1, step=1)
    return out


def _worst_jump(shown):
    return max(a[1] - b[1] for a, b in zip(shown, shown[1:], strict=False))


async def test_with_the_delay_the_clock_is_smooth(hass, aioclient_mock, freezer):
    shown = await _watch(hass, aioclient_mock, freezer, delay=40, seconds=510)
    after = shown[45:]  # the first 40 seconds have nothing older to show
    assert _worst_jump(after) <= 4  # live, the same plays jump by 16
    assert all(b[1] <= a[1] for a, b in zip(after, after[1:], strict=False))  # never back up
    assert abs(after[-1][1] - _secs("01:53")) <= 5


async def test_live_the_clock_never_goes_back_up(hass, aioclient_mock, freezer):
    shown = await _watch(hass, aioclient_mock, freezer, delay=0, seconds=480)
    assert _worst_jump(shown) <= 17
    assert all(b[1] <= a[1] for a, b in zip(shown, shown[1:], strict=False))


async def test_the_score_and_its_events_are_late_together(hass, aioclient_mock, freezer):
    freezer.move_to(FIRST)
    header = _Header(ScoreA="63", ScoreB="64", RemainingPartialTime="04:00")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    await _start(hass, 30)
    events = async_capture_events(hass, EVENT_NAME)
    await _seconds(hass, freezer, 40)
    header.value.update(ScoreA="66", RemainingPartialTime="03:50")
    await _seconds(hass, freezer, 25)
    assert hass.states.get(GAME).attributes["team_score"] == 63
    assert not events
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).attributes["team_score"] == 66
    assert [e.data["type"] for e in events] == ["lead_change"]


async def test_tip_off_and_the_end_are_late_too(hass, aioclient_mock, freezer):
    freezer.move_to(FIRST)
    header = _Header(Live=False, ScoreA="0", ScoreB="0", Quarter="1", RemainingPartialTime="10:00")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    entry = await _start(hass, 30)
    assert hass.states.get(GAME).state == "PRE"
    await _seconds(hass, freezer, 60, step=60)
    header.value.update(Live=True)
    await _seconds(hass, freezer, 60, step=60)
    assert hass.states.get(GAME).state == "PRE"
    assert entry.runtime_data.update_interval == timedelta(seconds=5)  # already reading live
    await _seconds(hass, freezer, 35)
    assert hass.states.get(GAME).state == "IN"

    header.value.update(Quarter="4", RemainingPartialTime="00:05", ScoreA="80", ScoreB="78")
    await _seconds(hass, freezer, 40)
    header.value.update(Live=False, RemainingPartialTime="00:00", ScoreA="83")
    await _seconds(hass, freezer, 25)
    assert hass.states.get(GAME).state == "IN"
    assert hass.states.get(GAME).attributes["team_score"] == 80
    await _seconds(hass, freezer, 10)
    assert hass.states.get(GAME).state == "POST"
    assert hass.states.get(GAME).attributes["team_score"] == 83


async def test_without_a_delay_everything_is_straight_away(hass, aioclient_mock, freezer):
    freezer.move_to(FIRST)
    header = _Header(ScoreA="63", ScoreB="64", RemainingPartialTime="04:00")
    _with_header(aioclient_mock, header, feeds={"PlayByPlay": {}})
    entry = await _start(hass, 0)
    header.value.update(ScoreA="66", RemainingPartialTime="03:50")
    await _seconds(hass, freezer, 5)
    assert hass.states.get(GAME).attributes["team_score"] == 66
    assert entry.runtime_data._tape == []
