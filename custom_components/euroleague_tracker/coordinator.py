"""Data coordinator: decides what to fetch and how often."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
import logging
import time
from typing import Any, TypeVar

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from . import parser
from .api import EuroLeagueApi, EuroLeagueApiError, EuroLeagueAuthError, EuroLeagueRateLimitError
from .const import (
    BOX_READS,
    CATCH_UP_MAX,
    COMPETITIONS,
    CONF_COMPETITION,
    CONF_EVENT_DELAY,
    CONF_FETCH_LEADERS,
    CONF_FOLLOWED,
    CONF_LIVE_INTERVAL,
    CONF_POST_GAME_HOURS,
    CONF_TEAM_CODE,
    DEFAULT_EVENT_DELAY,
    DEFAULT_FETCH_LEADERS,
    DEFAULT_LIVE_INTERVAL,
    DEFAULT_POST_GAME_HOURS,
    DOMAIN,
    END_QUIET,
    ERROR_BACKOFF_MAX,
    ERROR_BACKOFF_MIN,
    EVENT_NAME,
    FORMATS,
    H2H_PAST_SEASONS,
    INTERVAL_GAME_DAY,
    INTERVAL_IDLE,
    INTERVAL_POST_GAME,
    INTERVAL_PRE_GAME,
    INTERVAL_ROUND_LIVE,
    LIVE_BACKOFF_MAX,
    LIVE_FEED_EVERY,
    POSITION_READS,
    PRE_BACKOFF_MAX,
    READ_TRIES,
    RETRY_AFTER_MAX,
    ROUND_LIVE_EVERY,
    ROUND_LIVE_HOURS,
    STATE_IN,
    STATE_NOT_FOUND,
    STATE_POST,
    STATE_PRE,
    ZONE_CATCH_UP,
    ZONE_FETCHES_PER_UPDATE,
    zone_store_key,
)
from .crest import crests_from, remember_crests, remember_headshots

_T = TypeVar("_T")
# Box score, play-by-play, shots and score flow of one game.
type Feeds = tuple[dict[str, Any], dict[str, Any], dict[str, Any], dict[str, Any]]

_LOGGER = logging.getLogger(__name__)


@dataclass
class TrackerData:
    """Everything the sensors need, produced by one update."""

    state: str
    game: dict[str, Any] = field(default_factory=dict)
    standings: list[dict[str, Any]] = field(default_factory=list)
    standings_round: int | None = None
    # The team's group in a competition played in groups (the EuroCup), and that group's rows.
    standings_group: str | None = None
    group_rows: list[dict[str, Any]] = field(default_factory=list)
    team_stats: dict[str, Any] = field(default_factory=dict)
    leaders: dict[str, Any] = field(default_factory=dict)
    season: str | None = None
    next_game_start: datetime | None = None
    last_result: str | None = None
    streak: str | None = None
    games_behind_playoffs: float | None = None
    games_behind_play_in: float | None = None
    league_ranks: dict[str, Any] = field(default_factory=dict)
    attack_defence: dict[str, Any] | None = None
    league_table: dict[str, Any] = field(default_factory=dict)
    roster: dict[str, Any] = field(default_factory=dict)
    form: list[dict[str, Any]] = field(default_factory=list)
    position_history: list[dict[str, Any]] = field(default_factory=list)
    head_to_head: dict[str, Any] = field(default_factory=dict)
    shot_zones: dict[str, Any] | None = None
    scoreboard: dict[str, Any] = field(default_factory=dict)
    playoff_race: dict[str, Any] | None = None
    bracket: dict[str, Any] | None = None
    calendar: list[dict[str, Any]] = field(default_factory=list)
    schedule: list[dict[str, Any]] = field(default_factory=list)


def signal_scored(entry_id: str) -> str:
    """Dispatcher signal for each basket (after the configured delay)."""
    return f"{DOMAIN}_{entry_id}_scored"


def signal_player(entry_id: str) -> str:
    """Dispatcher signal for a followed player's baskets and milestones."""
    return f"{DOMAIN}_{entry_id}_player"


def signal_game_event(entry_id: str) -> str:
    """Dispatcher signal for tip-off, quarter end, lead change and final."""
    return f"{DOMAIN}_{entry_id}_game_event"


type EuroLeagueConfigEntry = ConfigEntry[EuroLeagueCoordinator]


@dataclass(slots=True)
class Reading:
    """One update's live inputs, kept while the TV delay holds them back."""

    at: datetime
    state: str
    header: dict[str, Any]
    feeds: Feeds | None
    cmp: dict[str, Any]
    clock: tuple[int, int] | None  # period and seconds left


class EuroLeagueCoordinator(DataUpdateCoordinator[TrackerData]):
    """Fetches EuroLeague data for one followed team."""

    config_entry: EuroLeagueConfigEntry

    def __init__(self, hass: HomeAssistant, entry: EuroLeagueConfigEntry, api: EuroLeagueApi) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN}_{entry.data[CONF_TEAM_CODE]}",
            update_interval=INTERVAL_IDLE,
        )
        self.api = api
        self.team_code: str = entry.data[CONF_TEAM_CODE]
        self.competition: str = entry.data.get(CONF_COMPETITION, "E")
        self.format = FORMATS.get(self.competition, FORMATS["E"])
        self._final_box_cache: dict[int, Feeds] = {}
        self._tracked_live_game: int | None = None
        # Basket tracking: the game being followed and the last play number seen.
        self._scoring_game: int | None = None
        self._last_seq: int = 0
        # Per game: milestones and close-game/overtime periods already announced.
        self._milestones_seen: dict[int, set[tuple[str, str]]] = {}
        # Followed players' line in their latest game, by player code.
        self.player_lines: dict[str, dict[str, Any]] = {}
        self._lines_tried: set[int] = set()
        self._followed_by_name: dict[str, str] = {}
        self._periods_seen: dict[int, set[str]] = {}
        # Season shot zones per finished game, and our games from past seasons.
        self._zones: dict[tuple[str, int], dict[str, list[int]]] = {}
        # Saved on disk, so a restart doesn't read every game's shots again.
        self._zone_store: Store[dict[str, Any]] = Store(hass, 1, zone_store_key(entry.entry_id))
        self._zones_loaded = False
        self._zones_pending = False
        self._past_games: dict[str, list[dict[str, Any]]] = {}
        # The team's place in each finished round's table, from the API's standings for that round.
        self._positions: dict[tuple[str, int], dict[str, Any]] = {}
        self._positions_pending = False
        # Each finished game's best PIR (from its box score), for the Round tab's top performer.
        self._game_best: dict[tuple[str, int], dict[str, Any]] = {}
        self._tops_pending = False
        self._box_tries: dict[tuple[str, int], int] = {}
        # Failed catch-up reads per finished game (shots) and per round (standings).
        self._zone_tries: dict[tuple[str, int], int] = {}
        self._zones_given_up: set[tuple[str, int]] = set()
        self._position_tries: dict[tuple[str, int], int] = {}
        # Catch-up wait: one minute while reads succeed, doubling while they don't.
        self._catch_up = ZONE_CATCH_UP
        # Error backoff: the wait of the last good update, failures in a row, and
        # the longest Retry-After a rate-limited optional read asked for this update.
        self._good_interval: timedelta | None = None
        self._failures = 0
        self._throttle: timedelta | None = None
        self._season: str | None = None
        # The live game's heavier feeds: kind -> (monotonic time read, payload).
        self._live_code: int | None = None
        self._live_feeds: dict[str, tuple[float, Any]] = {}
        self._pbp_mark: tuple[str, ...] | None = None
        self._header_fresh = True  # this update's Header is a new read, not a stand-in
        self._feed_hold: dict[str, float] = {}
        self._cmp_read: dict[str, Any] = {}  # the live or final game's Comparison feed, as last read
        self._cmp: dict[str, Any] = {}  # and the one that goes with what is shown
        # What came in during the TV delay, oldest (the one on show) first.
        self._tape: list[Reading] = []
        self._tape_game: tuple[str, int] | None = None
        self._plan: tuple[int, float, bool, datetime] | None = None  # the delayed clock (_planned_clock)
        self._shown_pbp: dict[str, Any] | None = None  # the play-by-play of the game on show
        self._catching_up = False  # the game is on, or its end isn't shown yet
        # Games over before EuroLeague's feeds say so, and the last change seen at the buzzer.
        self._ended: set[tuple[str, int]] = set()
        self._end_watch: tuple[int, tuple[Any, ...], float] | None = None
        # The live game's last good Header, for when a read fails mid-game.
        self._last_header: tuple[tuple[str, int], dict[str, Any]] | None = None
        # The previous header read of the live game, to tell a running clock and a new timeout.
        self._last_read: dict[str, Any] | None = None
        self._timeout: dict[str, Any] | None = None
        # Other games of the round while they're on: (season, game) -> (monotonic time, header).
        self._round_headers: dict[tuple[str, int], tuple[float, dict[str, Any]]] = {}
        self._round_live_on = False
        self._tipoff = False  # this update is the game's tip-off (see _just_tipped_off)
        self._current_round: tuple[str, int] | None = None  # the standings round now being played
        self._clock_since = dt_util.utcnow()  # when the clock reading on show first came in
        self._play: tuple[int, int | None, str] | None = None
        self._play_since = self._clock_since  # and when the latest play did
        # Season-level results kept while their inputs (cached API answers) stay the same.
        self._memo: dict[str, tuple[tuple[Any, ...], Any]] = {}
        self._past_combined: tuple[tuple[str, ...], list[dict[str, Any]]] = ((), [])

    # ------------------------------------------------------------- options

    @property
    def live_interval(self) -> timedelta:
        return timedelta(seconds=self.config_entry.options.get(CONF_LIVE_INTERVAL, DEFAULT_LIVE_INTERVAL))

    @property
    def post_game_hours(self) -> float:
        return float(self.config_entry.options.get(CONF_POST_GAME_HOURS, DEFAULT_POST_GAME_HOURS))

    @property
    def fetch_leaders(self) -> bool:
        return bool(self.config_entry.options.get(CONF_FETCH_LEADERS, DEFAULT_FETCH_LEADERS))

    @property
    def followed(self) -> list[str]:
        """Player codes picked in the options."""
        return [str(c) for c in self.config_entry.options.get(CONF_FOLLOWED, []) if c]

    @property
    def event_delay(self) -> float:
        """Seconds to hold live events back, to line up with a delayed TV stream."""
        return float(self.config_entry.options.get(CONF_EVENT_DELAY, DEFAULT_EVENT_DELAY))

    # -------------------------------------------------------------- update

    async def _async_update_data(self) -> TrackerData:
        try:
            data = await self._update(datetime.now(UTC))
        except EuroLeagueApiError as err:
            self._back_off(err)
            self._raise_failed(err)
        self._failures = 0
        self._good_interval = self.update_interval
        ir.async_delete_issue(self.hass, DOMAIN, "api_access_refused")
        return data

    def _back_off(self, err: EuroLeagueApiError) -> None:
        """Wait longer after each failed update, so a bad API day or a 429 isn't hammered."""
        self._failures += 1
        base = max(self._good_interval or self.update_interval or ERROR_BACKOFF_MIN, ERROR_BACKOFF_MIN)
        wait = min(base * 2 ** (self._failures - 1), ERROR_BACKOFF_MAX)
        if self.data is not None and self.data.state == STATE_IN:
            wait = min(wait, LIVE_BACKOFF_MAX)  # mid-game: keep trying every 30 s at most
        elif self._near_tipoff():
            wait = min(wait, PRE_BACKOFF_MAX)  # don't miss the start
        if isinstance(err, EuroLeagueRateLimitError) and err.retry_after:
            wait = max(wait, min(timedelta(seconds=err.retry_after), RETRY_AFTER_MAX))
        self.update_interval = wait

    def plays(self, quarter: int) -> list[dict[str, Any]]:
        """A quarter's plays of the game on show, for the card."""
        return parser.game_plays(self._shown_pbp, quarter)

    def _near_tipoff(self) -> bool:
        """The shown game starts within the hour, or has started (by the schedule)."""
        if self.data is None or self.data.state != STATE_PRE:
            return False
        start = parser.parse_dt(self.data.game.get("date"))
        return start is not None and start - datetime.now(UTC) <= timedelta(hours=1)

    def _raise_failed(self, err: EuroLeagueApiError) -> None:
        if isinstance(err, EuroLeagueAuthError):
            # EuroLeague started refusing anonymous access. There's nothing the
            # user can enter, so show a Repairs issue and keep retrying.
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                "api_access_refused",
                is_fixable=False,
                severity=ir.IssueSeverity.ERROR,
                translation_key="api_access_refused",
                learn_more_url="https://github.com/Big-Edge2297/ha-euroleague-tracker/issues",
            )
            raise UpdateFailed(
                translation_domain=DOMAIN,
                translation_key="api_refused",
                translation_placeholders={"error": str(err)},
            ) from err
        raise UpdateFailed(
            translation_domain=DOMAIN,
            translation_key="api_error",
            translation_placeholders={"error": str(err)},
        ) from err

    async def _update(self, now: datetime) -> TrackerData:
        api = self.api
        season = await api.current_season(now)
        season_code = season["code"]
        self._throttle = None
        api.prune()
        if season_code != self._season:
            await self._new_season(season_code)
        progress = self._progress()
        comp_name = COMPETITIONS.get(self.competition, self.competition)

        all_games = await api.games(season_code)
        # "If necessary" playoff games of a decided series never happen.
        mine = self._memo_get(
            "mine",
            (all_games,),
            lambda: parser.drop_unneeded(
                parser.team_games(all_games, self.team_code), self.team_code, self.format
            ),
        )
        game, mode = parser.select_game(mine, now, self.post_game_hours)

        header = box = pbp = shots = evo = None
        baskets: list[dict[str, Any]] = []
        runs: list[dict[str, Any]] = []
        milestones: list[dict[str, Any]] = []
        state = STATE_NOT_FOUND
        if game is not None:
            code = game["gameCode"]
            start = parser.game_start(game)
            if mode == "check_live":
                state, header, feeds = await self._live_inputs(season_code, code, start, now)
                if feeds is not None:
                    box, pbp, shots, evo = feeds
            elif mode == "post":
                state = STATE_POST
                box, pbp, shots, evo = await self._game_feeds(season_code, code, final=True)
                self._cmp = self._cmp_read
                header = await self._safe(api.header(season_code, code)) or {}
            else:
                state = STATE_PRE

            if state in (STATE_IN, STATE_POST):
                if header and mode == "check_live":
                    # Also when the game was marked over before the Header says so: its
                    # score lags the plays, and the final score mustn't go backwards.
                    header = parser.freshest_header(header, pbp)
                if state == STATE_IN and header and self._game_over(code, header, pbp):
                    self._ended.add((season_code, code))

            self._shown_pbp = pbp
            self._tipoff = self._just_tipped_off(code, state, pbp, header)
            following = self._following(code, state)
            baskets = self._new_baskets(code, state, pbp)
            new_seqs = {b["seq"] for b in baskets}
            runs = [
                r
                for r in parser.scoring_runs(parser.scoring_plays(pbp or {}, self.team_code))
                if r["seq"] in new_seqs
            ]
            milestones = self._new_milestones(code, state, box, following)

            # The game we followed live just ended: drop cached schedule,
            # standings and season stats so they reflect the result.
            if self._tracked_live_game == code and state == STATE_POST:
                for prefix in (
                    "games:",
                    "standings:",
                    "teamstats:",
                    "teamtrad:",
                    "teamadv:",
                    "teamopp:",
                    "playertrad:",
                    "playeradv:",
                    "leaders:",
                ):
                    api.invalidate(prefix)
            self._tracked_live_game = code if state == STATE_IN else None

        standings_rows, standings_round = await self._standings(season_code, now)
        by_code = parser.standings_by_code(standings_rows)

        played = [g for g in mine if g.get("played")]
        upcoming = [g for g in mine if not g.get("played") and g is not game]
        prev_game = next(
            (parser.summarize_game(g, self.team_code) for g in reversed(played) if g is not game),
            None,
        )
        next_game = next(
            (
                parser.summarize_game(g, self.team_code)
                for g in upcoming
                if (parser.game_start(g) or now) > now
            ),
            None,
        )

        game_attrs = parser.build_game_attributes(
            game=game,
            state=state,
            team_code=self.team_code,
            competition_name=comp_name,
            season_code=season_code,
            now=now,
            tz=dt_util.get_default_time_zone(),
            header=header,
            box=box,
            pbp=pbp,
            standings=by_code,
            prev_game=prev_game,
            next_game=next_game,
            shots=shots,
        )

        if game is not None:
            game_attrs.update(parser.postseason_attributes(game, mine, self.team_code, by_code, self.format))
            situation = parser.game_situation(header, pbp, self.team_code)
            if state != STATE_IN:
                # Timeouts, fouls and runs only mean something while the game is on.
                situation.update(timeouts_left=None, quarter_fouls=None, bonus=None, run=None)
            game_attrs.update(situation)
            if state in (STATE_IN, STATE_POST) and game_attrs.get("game_stats"):
                for side, extra in parser.comparison_extras(self._cmp, header, self.team_code).items():
                    game_attrs["game_stats"].setdefault(side, {}).update(extra)
            if state == STATE_IN and header:
                game_attrs.update(self._clock_and_timeout(game["gameCode"], header, pbp))
                gap = parser.period_break(pbp, header)
                game_attrs["period_break"] = gap
                if gap:
                    game_attrs.update(clock_running=False, timeout=None)
            else:
                game_attrs.update(clock_running=None, clock_at=None, timeout=None, period_break=None)
            home = game_attrs.get("team_homeaway") == "home"
            game_attrs["score_flow"] = parser.parse_evolution(evo, home) if evo else None
        past = await self._past_meetings(season)
        h2h = self._memo_get(
            "h2h", (past, mine), lambda: parser.head_to_head_all(past + played, self.team_code)
        )
        if game is not None:
            game_attrs["head_to_head"] = h2h.get(game_attrs.get("opponent_abbr") or "")

        stats_payload = await self._safe(api.team_stats(season_code, self.team_code)) or {}
        team_stats = self._memo_get(
            "team_stats", (stats_payload,), lambda: parser.parse_team_stats(stats_payload)
        )
        leaders: dict[str, Any] = {}
        if self.fetch_leaders:
            leaders_payload = await self._safe(api.leaders(season_code)) or {}
            leaders = self._memo_get("leaders", (leaders_payload,), lambda: self._leaders(leaders_payload))

        if state == STATE_PRE and game is not None:
            next_start = parser.game_start(game)
        else:
            next_start = parser.parse_dt((next_game or {}).get("date"))
        if state == STATE_POST:
            # Right after the buzzer the cached schedule may not mark this game
            # as played yet, so the result comes from the live data.
            last_summary: dict[str, Any] | None = {
                "team_score": game_attrs.get("team_score"),
                "opponent_score": game_attrs.get("opponent_score"),
                "homeaway": game_attrs.get("team_homeaway"),
                "opponent_abbr": game_attrs.get("opponent_abbr"),
                "won": game_attrs.get("team_winner"),
            }
            earlier = [g for g in played if g is not game]
            current_streak = _streak_with_final(earlier, self.team_code, game_attrs.get("team_winner"))
        else:
            last_summary = prev_game
            current_streak = parser.streak(played, self.team_code)

        centre = (game or {}).get("round") or standings_round
        # The whole season, so the Round tab can go back to round 1 and on to the last.
        # Built once per games list; each update gets its own copy to add live scores to.
        scoreboard = _copy_board(
            self._memo_get(
                "scoreboard",
                (all_games, centre),
                lambda: parser.round_scoreboard(all_games, current=centre) if all_games else {},
            )
        )
        if scoreboard and centre:
            await self._round_tops(season_code, scoreboard, centre, fetch=state != STATE_IN)
            await self._round_live(
                season_code, scoreboard, centre, now, game["gameCode"] if game and state == STATE_IN else None
            )

        traditional = await self._safe(api.team_traditional(season_code)) or {}
        advanced = await self._safe(api.team_advanced(season_code)) or {}
        opponents = await self._safe(api.team_opponents(season_code)) or {}
        # In a competition played in groups, the race and the lines are within the team's group.
        group = next((r.get("group") for r in standings_rows if r["code"] == self.team_code), None)
        group_rows = [r for r in standings_rows if r.get("group") == group] if group else standings_rows
        people = await self._safe(api.roster(season_code, self.team_code)) or []
        player_trad = await self._safe(api.player_traditional(season_code)) or {}
        player_adv = await self._safe(api.player_advanced(season_code)) or {}
        roster = self._memo_get(
            "roster",
            (people, player_trad, player_adv, mine),
            lambda: self._roster(people, player_trad, player_adv, mine),
        )
        await self._update_player_lines(season_code, roster, game, state, box, played)
        old_game = self.data.game if self.data is not None else None
        if old_game and old_game.get("last_update") and _same_apart_from_time(old_game, game_attrs):
            # Nothing new: keep the time too, so the sensor isn't written again for nothing.
            game_attrs["last_update"] = old_game["last_update"]
        data = TrackerData(
            state=state,
            game=game_attrs,
            standings=standings_rows,
            standings_round=standings_round,
            team_stats=team_stats,
            leaders=leaders,
            season=season_code,
            next_game_start=next_start,
            last_result=parser.result_text(last_summary),
            streak=current_streak,
            standings_group=group,
            group_rows=group_rows,
            games_behind_playoffs=parser.games_behind(group_rows, self.team_code, self.format.playoff_spots),
            games_behind_play_in=parser.games_behind(group_rows, self.team_code, self.format.play_in_spots)
            if self.format.play_in_spots
            else None,
            league_ranks=self._memo_get(
                "ranks", (traditional,), lambda: parser.parse_league_ranks(traditional, self.team_code)
            ),
            attack_defence=self._memo_get(
                "attack", (all_games,), lambda: parser.attack_defence(all_games, self.team_code)
            ),
            league_table=self._memo_get(
                "league",
                (traditional, advanced, opponents),
                lambda: parser.league_table(traditional, advanced, opponents),
            ),
            roster=roster,
            form=self._memo_get("form", (mine,), lambda: parser.season_form(played, self.team_code)),
            position_history=await self._position_history(
                season_code, standings_round, standings_rows, fetch=state != STATE_IN
            ),
            # Every club's meetings with the team, for the Vs tab (the next opponent's is on the game too).
            head_to_head=h2h,
            shot_zones=await self._season_zones(season_code, played, fetch=state != STATE_IN),
            scoreboard=scoreboard,
            playoff_race=self._memo_get(
                "race",
                (standings_rows, all_games),
                lambda: parser.playoff_race(group_rows, all_games, self.team_code, self.format),
            ),
            bracket=self._memo_get(
                "bracket",
                (all_games, standings_rows),
                lambda: parser.parse_bracket(all_games, standings_rows, self.format),
            ),
            calendar=self._memo_get(
                "calendar",
                (mine,),
                lambda: parser.calendar_events(mine, self.team_code, comp_name, self.format),
            ),
            schedule=self._memo_get(
                "schedule", (mine,), lambda: parser.schedule(mine, self.team_code, self.format)
            ),
        )
        self._fire_events(self.data, data)
        for basket in baskets:
            self._send_basket(basket, data.game)
        for run in runs:
            extra = {
                k: run[k]
                for k in ("side", "points", "started_at", "quarter", "clock", "team_score", "opponent_score")
            }
            self._send_event("scoring_run", data.game, extra)
        for m in milestones:
            self._send_event("milestone", data.game, m)
        # The final buzzer comes after the last baskets, runs and milestones.
        if self.data is not None and self.data.state == STATE_IN and data.state == STATE_POST:
            self._send_event("game_final", data.game, {"won": bool(data.game.get("team_winner"))})
        remember_crests(self.hass, crests_from(data))
        self.update_interval = self._next_interval(state, game, now)
        if self._zones_pending or self._positions_pending or self._tops_pending:
            # More finished games' shots still to read: come back soon for them,
            # sooner while reads succeed, later while they don't.
            if self._progress() > progress:
                self._catch_up = ZONE_CATCH_UP
            else:
                self._catch_up = min(self._catch_up * 2, CATCH_UP_MAX)
            self.update_interval = min(self.update_interval, self._catch_up)
        else:
            self._catch_up = ZONE_CATCH_UP
        if self._round_live_on:
            # Other games of the round are on: keep their scores fresh.
            self.update_interval = min(self.update_interval, INTERVAL_ROUND_LIVE)
        if self._throttle and state != STATE_IN:
            # An optional read was rate limited (during a game the score and clock keep
            # their pace; the live feeds wait on their own): don't come back before the server asked.
            self.update_interval = max(self.update_interval, self._throttle)
        return data

    def _memo_get(self, name: str, inputs: tuple[Any, ...], build: Callable[[], _T]) -> _T:
        """build(), kept while the inputs are the very same objects.

        The API client hands back the same cached answer until it expires, so
        season-level data is worked out again only when one of its inputs changed.
        The inputs are held with the result, so their ids can't be reused meanwhile.
        """
        hit = self._memo.get(name)
        if (
            hit is not None
            and len(hit[0]) == len(inputs)
            and all(a is b for a, b in zip(hit[0], inputs, strict=True))
        ):
            return hit[1]  # type: ignore[no-any-return]
        value = build()
        self._memo[name] = (inputs, value)
        return value

    def _leaders(self, payload: dict[str, Any]) -> dict[str, Any]:
        """League leaders, their photos served through Home Assistant like the roster's."""
        parsed = parser.parse_leaders(payload, self.team_code)
        return {
            "league": {
                cat: remember_headshots(self.hass, rows, "image") for cat, rows in parsed["league"].items()
            },
            "team": remember_headshots(self.hass, parsed["team"], "image"),
        }

    def _roster(
        self, people: Any, player_trad: Any, player_adv: Any, mine: list[dict[str, Any]]
    ) -> dict[str, Any]:
        roster = parser.parse_roster(
            people,
            player_trad,
            self.team_code,
            parser.game_start(mine[0]) if mine else None,
            player_advanced=player_adv,
        )
        if roster.get("players"):
            # Headshots go through Home Assistant, so the browser never asks EuroLeague.
            roster["players"] = remember_headshots(self.hass, roster["players"])
        return roster

    def _progress(self) -> int:
        """How many catch-up reads are settled, to tell whether an update got anywhere."""
        return len(self._zones) + len(self._positions) + len(self._game_best) + len(self._zones_given_up)

    async def _new_season(self, season_code: str) -> None:
        """Forget other seasons' per-game data (game codes start again every season).

        Runs on the first update too, so a saved zones file from last season is trimmed.
        """
        await self._load_zones()
        zones_before = len(self._zones)
        for cache in (
            self._zones,
            self._positions,
            self._game_best,
            self._box_tries,
            self._zone_tries,
            self._position_tries,
            self._round_headers,
        ):
            for key in [k for k in cache if k[0] != season_code]:
                del cache[key]
        self._zones_given_up = {k for k in self._zones_given_up if k[0] == season_code}
        self._ended = {k for k in self._ended if k[0] == season_code}
        if self._season is not None:
            self._final_box_cache.clear()
            self._milestones_seen.clear()
            self._lines_tried.clear()
            self._periods_seen.clear()
            self._past_games.clear()
            self._past_combined = ((), [])
            self._memo.clear()
        if len(self._zones) != zones_before:
            self._save_zones()
        self._season = season_code

    async def _standings(self, season_code: str, now: datetime) -> tuple[list[dict[str, Any]], int | None]:
        rounds = await self._safe(self.api.rounds(season_code)) or []
        rnd = parser.current_round(rounds, now)
        if rnd is None:
            return [], None
        payload = await self._safe(self.api.standings(season_code, rnd)) or {}
        rows = self._memo_get("standings", (payload,), lambda: parser.parse_standings(payload, self.format))
        if not rows and rnd > 1:  # round just started and has no table yet
            payload = await self._safe(self.api.standings(season_code, rnd - 1)) or {}
            rows = self._memo_get(
                "standings_prev", (payload,), lambda: parser.parse_standings(payload, self.format)
            )
            rnd -= 1
        return rows, rnd

    async def _position_history(
        self, season_code: str, upto: int | None, current_rows: list[dict[str, Any]], *, fetch: bool = True
    ) -> list[dict[str, Any]]:
        """Where the team stood after each round so far, as the API's standings for that round say.

        A finished round's table is read once and kept; at most POSITION_READS
        rounds are read per update, so a new season or a restart catches up
        over a few minutes instead of all at once.
        """
        if not upto:
            return []
        place = parser.team_place(current_rows, self.team_code)
        self._current_round = (season_code, upto)
        if place:
            self._positions[(season_code, upto)] = place
        reads = 0 if fetch else POSITION_READS  # no catch-up reads while the game is live
        for rnd in range(1, upto):
            if (season_code, rnd) in self._positions or reads >= POSITION_READS:
                continue
            reads += 1
            payload = await self._safe(self.api.standings(season_code, rnd))
            if payload is None:
                tries = self._position_tries.get((season_code, rnd), 0) + 1
                self._position_tries[(season_code, rnd)] = tries
                if tries >= READ_TRIES:
                    # Keeps failing (a 404 for that round): leave the round out instead of asking forever.
                    _LOGGER.debug("Giving up on round %s standings of %s", rnd, season_code)
                    self._positions[(season_code, rnd)] = {}
                continue
            place = parser.team_place(parser.parse_standings(payload, self.format), self.team_code)
            # Before the team's first game it has no row: remember that too, so it isn't read again.
            self._positions[(season_code, rnd)] = place or {}
            if place:
                self._save_zones()
        self._positions_pending = fetch and any(
            (season_code, r) not in self._positions for r in range(1, upto)
        )
        return [
            {"round": rnd, **place}
            for rnd in range(1, upto + 1)
            if (place := self._positions.get((season_code, rnd)))
        ]

    async def _round_tops(
        self, season_code: str, board: dict[str, Any], centre: int, *, fetch: bool = True
    ) -> None:
        """The best PIR of the team's round and the one before, from each finished game's box score.

        Every finished game is read once (at most BOX_READS per update) and only
        its best line is kept. Each round in the scoreboard that has any of them
        gets "top_pir", with how many of its finished games it covers.
        """
        reads = 0 if fetch else BOX_READS  # no catch-up reads while the game is live
        wanted = {centre - 1, centre}
        for rnd in board.get("rounds") or []:
            if rnd["round"] not in wanted:
                continue
            for game in rnd["games"]:
                key = (season_code, game.get("game_code"))
                if not game.get("played") or not isinstance(key[1], int) or key in self._game_best:
                    continue
                if reads >= BOX_READS:
                    continue
                reads += 1
                box = await self._safe(self.api.final_boxscore(season_code, key[1]))
                tries = self._box_tries.get(key, 0) + 1
                self._box_tries[key] = tries
                # No box score yet (just finished, or a feed hiccup): try again, three times at most.
                if box or tries >= READ_TRIES:
                    self._game_best[key] = parser.best_line(box) or {}
                    if self._game_best[key]:
                        self._save_zones()
        self._tops_pending = fetch and any(
            g.get("played") and (season_code, g.get("game_code")) not in self._game_best
            for rnd in board.get("rounds") or []
            if rnd["round"] in wanted
            for g in rnd["games"]
        )
        for rnd in board.get("rounds") or []:
            finished = [g for g in rnd["games"] if g.get("played")]
            lines = [
                line for g in finished if (line := self._game_best.get((season_code, g.get("game_code"))))
            ]
            if lines:
                best = max(lines, key=lambda line: (line["pir"], line["points"]))
                rnd["top_pir"] = {
                    **best,
                    "games": len(lines),
                    "complete": len(lines) == len(rnd["games"]),
                }

    async def _live_inputs(
        self, season_code: str, code: int, start: datetime | None, now: datetime
    ) -> tuple[str, dict[str, Any], Feeds | None]:
        """The game's state, Header and feeds as they are to be shown: now, or as they
        were the TV delay ago.

        Everything about a live game (sensors, card, events) is worked out from what
        this returns, so with a delay all of it is late by the same time.
        """
        key = (season_code, code)
        header = await self._live_header(season_code, code, started=start is None or now >= start)
        state = parser.live_state(header, start, now)
        if state == STATE_IN and key in self._ended:
            state = STATE_POST  # over, though EuroLeague's feeds haven't said so yet
        feeds = None
        if state in (STATE_IN, STATE_POST):
            feeds = await self._game_feeds(season_code, code, final=state == STATE_POST, header=header)
        shown_final = (
            self.data is not None
            and self.data.state == STATE_POST
            and self.data.game.get("game_code") == code
        )
        delay = self.event_delay
        if delay <= 0 or shown_final or key in self._ended:
            self._tape = []
            self._catching_up = False
            self._cmp = self._cmp_read
            return state, header, feeds
        if self._tape_game != key:
            self._tape, self._tape_game, self._plan = [], key, None
        clock: tuple[int, int] | None = None
        if state == STATE_IN:
            ahead = parser.freshest_header(header, feeds[1] if feeds else None)
            left = parser.clock_seconds(ahead.get("RemainingPartialTime"))
            clock = (parser.to_int(ahead.get("Quarter")) or 0, left) if left is not None else None
        self._tape.append(Reading(now, state, header, feeds, self._cmp_read, clock))
        # Half an update early at most rather than up to a whole one late. Just started
        # (or restarted) there is nothing that old yet: the first reading stays on.
        shown_at = now - timedelta(seconds=delay - self._half_update)
        while len(self._tape) > 1 and self._tape[1].at <= shown_at:
            self._tape.pop(0)
        shown = self._tape[0]
        self._catching_up = state != STATE_PRE
        self._cmp = shown.cmp
        return shown.state, shown.header, shown.feeds

    @property
    def _half_update(self) -> float:
        return min(self.live_interval.total_seconds() / 2, 5.0)

    def _planned_clock(self, now: datetime, quarter: int, clock: int, running: bool) -> tuple[int, bool]:
        """With a TV delay: the seconds left to show now, and whether they count down.

        The readings still to be shown are already here, so the clock is planned to
        reach each of them on time: it runs as soon as one is no further away than the
        seconds to count, and rests otherwise. EuroLeague often sends half a minute of
        play at once; the clock then starts before it instead of jumping after it.
        running is the live estimate, for when nothing later has come in yet.
        """
        left = float(clock)
        if self._plan is not None and self._plan[0] == quarter:
            _, was, ran, at = self._plan
            counted = was - (min((now - at).total_seconds(), 30.0) if ran else 0.0)
            if clock - 30 <= counted <= clock:
                left = counted  # else behind the reading, or it was corrected: take the reading
        ahead: list[tuple[float, int]] = []
        for later in self._tape[1:]:
            if later.clock is None:
                continue
            due = (later.at - now).total_seconds() + self.event_delay
            if later.clock[0] != quarter:
                ahead.append((due, 0))  # another period: this one runs out first
                break
            ahead.append((due, later.clock[1]))
        lowest = min((c for _, c in ahead), default=clock)
        if lowest < clock:
            left = max(left, lowest)
            running = any(due <= left - c + self._half_update for due, c in ahead if c < left)
        elif (self._tape[-1].at - self._tape[0].at).total_seconds() >= 30:
            running = False  # the same time for the next half a minute
        self._plan = (quarter, left, running, now)
        return round(left), running

    async def _game_feeds(
        self, season_code: str, code: int, final: bool, header: dict[str, Any] | None = None
    ) -> Feeds:
        """Box score, play-by-play, shots and score flow. A finished game is fetched once."""
        if final and code in self._final_box_cache:
            return self._final_box_cache[code]
        if final:
            box = await self._safe(self.api.boxscore(season_code, code)) or {}
            pbp = await self._safe(self.api.play_by_play(season_code, code)) or {}
            shots = await self._safe(self.api.shots(season_code, code)) or {}
            evo = await self._safe(self.api.evolution(season_code, code)) or {}
            self._cmp_read = await self._safe(self.api.comparison(season_code, code)) or {}
        else:
            # Live: the score and clock come from the header on every update; these
            # heavier feeds are read every 30-60 seconds, which keeps a 5-second
            # interval to about one request per update.
            if code != self._live_code:
                self._live_code, self._live_feeds, self._pbp_mark, self._feed_hold = code, {}, None, {}
            # Something new in the Header (its clock moves with each play) since the last
            # play-by-play read: read the plays now, so basket events and the timeout's
            # kind aren't held back. Also while the Header can't be read: the plays then
            # move the score and clock on by themselves.
            mark = tuple(
                str((header or {}).get(k))
                for k in ("Quarter", "RemainingPartialTime", "ScoreA", "ScoreB", "TimeoutsA", "TimeoutsB")
            )
            left = parser.clock_seconds((header or {}).get("RemainingPartialTime"))
            # In the last seconds the end of the game is a play, with nothing new in the Header.
            closing = (
                left is not None and left <= 10 and (parser.to_int((header or {}).get("Quarter")) or 0) >= 4
            )
            changed = header is not None and (mark != self._pbp_mark or closing or not self._header_fresh)
            box = await self._live_feed("box", lambda: self.api.boxscore(season_code, code))
            self._cmp_read = await self._live_feed("cmp", lambda: self.api.comparison(season_code, code))
            read_before = self._live_feeds.get("pbp", (None, None))[0]
            pbp = await self._live_feed(
                "pbp", lambda: self.api.play_by_play(season_code, code), force=changed
            )
            if self._live_feeds.get("pbp", (None, None))[0] != read_before:
                self._pbp_mark = mark  # read this update; a failed read is tried again next time
            shots = await self._live_feed("shots", lambda: self.api.shots(season_code, code))
            evo = await self._live_feed("evo", lambda: self.api.evolution(season_code, code))
        if final and box:
            self._final_box_cache = {code: (box, pbp, shots, evo)}  # keep only the latest final
            if shots:
                self._zones[(season_code, code)] = parser.zone_counts(shots, self.team_code)
                self._save_zones()
        return box, pbp, shots, evo

    async def _live_feed(self, kind: str, fetch: Callable[[], Awaitable[Any]], *, force: bool = False) -> Any:
        """One of the live game's heavier feeds, read again once it's LIVE_FEED_EVERY old.

        A failed read keeps the last good payload; a rate limit only delays this feed,
        so the score and clock keep their own pace.
        """
        now = time.monotonic()
        every = LIVE_FEED_EVERY[kind]
        at, value = self._live_feeds.get(kind, (None, None))
        if now < self._feed_hold.get(kind, 0.0):
            return value or {}  # rate limited: wait as the server asked, even for a basket
        if at is not None and now - at < every and not force:
            return value or {}
        try:
            fresh = await fetch()
        except EuroLeagueAuthError:
            raise
        except EuroLeagueRateLimitError as err:
            wait = min(err.retry_after or 60, RETRY_AFTER_MAX.total_seconds())
            _LOGGER.debug("Live %s feed rate limited; next read in %ss", kind, wait)
            self._feed_hold[kind] = now + wait
            return value or {}
        except EuroLeagueApiError as err:
            _LOGGER.debug("Live %s feed failed: %s", kind, err)
            return value or {}
        # An empty answer (no plays yet) counts as read too; the last good payload is kept.
        self._live_feeds[kind] = (now, fresh or value)
        return fresh or value or {}

    async def _live_header(self, season_code: str, code: int, *, started: bool = True) -> dict[str, Any]:
        """The game's Header, or the best stand-in when a read fails or comes back empty.

        EuroLeague's Header feed sometimes answers with nothing readable mid-game. The
        play-by-play still moves the clock and score on (freshest_header), so one bad
        read mustn't fail the whole update and freeze the card. The stand-in is the
        last good Header of this game (live or final), else one built from the plays.
        After a 429 the live host isn't asked again (the plays are on the same host).
        """
        last = (
            self._last_header[1]
            if self._last_header and self._last_header[0] == (season_code, code)
            else None
        )
        self._header_fresh = False
        try:
            fresh = await self.api.header(season_code, code)
        except EuroLeagueAuthError:
            raise
        except EuroLeagueRateLimitError:
            if last:
                _LOGGER.debug("Live header of game %s rate limited; using the last one", code)
                return dict(last)
            raise
        except EuroLeagueApiError as err:
            if last:
                _LOGGER.debug(
                    "Live header of game %s failed (%s); using the last one and the plays", code, err
                )
                return dict(last)
            # Nothing to fall back on (just restarted): build it from the plays.
            stand_in = await self._header_from_plays(season_code, code) if started else {}
            if not stand_in:
                raise
            _LOGGER.debug("Live header of game %s failed (%s); built one from the plays", code, err)
            return stand_in
        if fresh:
            self._last_header = ((season_code, code), fresh)
            self._header_fresh = True
            return fresh
        if last:
            _LOGGER.debug("Live header of game %s came back empty; using the last one and the plays", code)
            return dict(last)
        # Empty, and nothing before it (just restarted): the plays, if the game is on.
        # Before the scheduled tip-off an empty Header is normal: don't ask twice.
        return await self._header_from_plays(season_code, code) if started else {}

    async def _header_from_plays(self, season_code: str, code: int) -> dict[str, Any]:
        try:
            pbp = await self.api.play_by_play(season_code, code)
        except EuroLeagueAuthError:
            raise
        except EuroLeagueApiError:
            return {}
        return parser.header_from_pbp(pbp)

    def _game_over(self, code: int, header: dict[str, Any], pbp: dict[str, Any] | None) -> bool:
        """Whether the game is over, from the plays, before the Header's Live flag catches up.

        EuroLeague can keep a finished game "live" for minutes. It's over when the
        play-by-play has the End Game play, or the end of the 4th quarter or an
        overtime with the score not level; or when the clock has sat at 0:01 or less
        in the 4th quarter or overtime, the score not level, with no change for
        END_QUIET seconds (a review or free throws at the buzzer change something
        well within that).
        """
        if parser.game_ended_in_plays(pbp, header):
            return True
        quarter = parser.to_int(header.get("Quarter")) or 0
        clock = parser.clock_seconds(header.get("RemainingPartialTime"))
        a, b = parser.to_int(header.get("ScoreA")), parser.to_int(header.get("ScoreB"))
        if quarter < 4 or clock is None or clock > 1 or a is None or a == b:
            self._end_watch = None
            return False
        mark = (quarter, clock, a, b, len(parser.pbp_rows(pbp)))
        now = time.monotonic()
        if self._end_watch is None or self._end_watch[:2] != (code, mark):
            self._end_watch = (code, mark, now)
            return False
        return now - self._end_watch[2] >= END_QUIET

    def _clock_and_timeout(
        self, code: int, header: dict[str, Any], pbp: dict[str, Any] | None
    ) -> dict[str, Any]:
        """Whether the live clock is running, when it was read, and any timeout under way.

        The header has no "clock running" or "timeout" flag. Whether the clock runs
        comes from the latest play (parser.clock_restart), or without plays from
        whether it moved down since the last read. clock_at is when this reading first
        came in, so an update with nothing new doesn't start the card's count again.
        A timeout has just been called when a team's timeouts-used count went up. It
        lasts until the clock moves again.
        """
        quarter = parser.to_int(header.get("Quarter"))
        clock = parser.clock_seconds(header.get("RemainingPartialTime"))
        counts = (parser.to_int(header.get("TimeoutsA")) or 0, parser.to_int(header.get("TimeoutsB")) or 0)
        team_is_a = parser.clean_code(header.get("CodeTeamA")) == parser.clean_code(self.team_code)
        last = self._last_read if (self._last_read or {}).get("code") == code else None
        running = (
            last is not None
            and last["quarter"] == quarter
            and clock is not None
            and last["clock"] is not None
            and clock < last["clock"]
        )

        now = dt_util.utcnow()
        if last is None or (last["quarter"], last["clock"]) != (quarter, clock):
            self._clock_since = now
        play = parser.latest_play(pbp)
        if play != self._play or (last or {}).get("clock") != clock:
            self._play, self._play_since = play, now
        known, restart = parser.clock_restart(pbp, header)
        if known:
            # Counted from the latest play: free throws can come minutes after the clock stopped.
            running = restart is not None and (now - self._play_since).total_seconds() >= restart

        if self._timeout and (self._timeout["quarter"] != quarter or self._timeout["clock"] != clock):
            self._timeout = None  # the clock moved on: play has restarted
        if self._timeout and play and play[2] in ("FTM", "FTA"):
            self._timeout = None  # free throws: the timeout or review is over, the clock still stopped
        if last is not None:
            for i, side_is_us in ((0, team_is_a), (1, not team_is_a)):
                if counts[i] > last["counts"][i]:
                    side = "team" if side_is_us else "opponent"
                    self._timeout = {
                        "side": side,
                        "tv": False,
                        "challenge": False,
                        "quarter": quarter,
                        "clock": clock,
                    }
        planned: int | None = None
        if self._tape and quarter and clock:
            planned, running = self._planned_clock(now, quarter, clock, running)
        from_pbp = parser.timeout_now(pbp, header, self.team_code)
        if from_pbp is not None:
            # The play-by-play says which kind (a TV timeout has no team).
            self._timeout = {**from_pbp, "quarter": quarter, "clock": clock}
        if planned is not None and running:
            self._timeout = None  # play restarts, though the next play isn't on show yet
        self._last_read = {"code": code, "quarter": quarter, "clock": clock, "counts": counts}
        timeout = (
            {k: self._timeout.get(k, False) for k in ("side", "tv", "challenge")} if self._timeout else None
        )
        running = running and timeout is None
        out = {
            "clock_running": running,
            "clock_at": self._clock_since.isoformat(timespec="seconds"),
            "timeout": timeout,
        }
        if planned is not None:
            out["clock"] = parser.clock_label(quarter, f"{planned // 60:02d}:{planned % 60:02d}")
            if running:
                out["clock_at"] = now.isoformat(timespec="seconds")
        return out

    async def _round_live(
        self, season_code: str, scoreboard: dict[str, Any], centre: int, now: datetime, mine: int | None
    ) -> None:
        """Add the live score and clock of the round's games that are on (the games list has none).

        Each game's header is read once a minute while it's on; a finished game's
        final score is kept until the games list has it.
        """
        self._round_live_on = False
        rnd = next((r for r in scoreboard.get("rounds", []) if r.get("round") == centre), None)
        if rnd is None:
            return
        mono = time.monotonic()
        for g in rnd["games"]:
            code = g.get("game_code")
            start = parser.parse_dt(g.get("date"))
            if g.get("played") or code is None or code == mine or start is None:
                continue
            if not (start <= now <= start + timedelta(hours=ROUND_LIVE_HOURS)):
                continue
            key = (season_code, code)
            at, header = self._round_headers.get(key, (None, None))
            final = header is not None and parser.live_state(header, start, now) == STATE_POST
            if not final and (at is None or mono - at >= ROUND_LIVE_EVERY):
                try:
                    # Shared by every followed team: one read per game and minute.
                    fresh = await self.api.round_header(season_code, code)
                except EuroLeagueAuthError:
                    raise
                except EuroLeagueApiError as err:
                    _LOGGER.debug("Live score of game %s failed: %s", code, err)
                    fresh = None
                if fresh:
                    header = fresh
                self._round_headers[key] = (mono, header or {})
            if not header:
                self._round_live_on = True  # started, nothing yet: look again soon
                continue
            state = parser.live_state(header, start, now)
            if state == STATE_PRE:
                self._round_live_on = True
                continue
            g["live"] = parser.round_live(header, g["home"], state)
            if state == STATE_IN:
                self._round_live_on = True

    async def _season_zones(
        self, season_code: str, played: list[dict[str, Any]], *, fetch: bool
    ) -> dict[str, Any] | None:
        """Season shooting by zone. Each finished game's shots are fetched once,
        a few games per update so the first start stays quick, and never while
        a game is live (those updates must stay fast)."""
        await self._load_zones()
        missing = [
            g["gameCode"]
            for g in played
            if (season_code, g["gameCode"]) not in self._zones
            and (season_code, g["gameCode"]) not in self._zones_given_up
        ]
        fetched = False
        for code in missing[:ZONE_FETCHES_PER_UPDATE] if fetch else []:
            key = (season_code, code)
            points = await self._safe(self.api.shots(season_code, code))
            if points:
                self._zones[key] = parser.zone_counts(points, self.team_code)
                fetched = True
                continue
            # Failing or empty (a forfeit has no shots): three tries, then leave that game out.
            tries = self._zone_tries.get(key, 0) + 1
            self._zone_tries[key] = tries
            if tries >= READ_TRIES:
                _LOGGER.debug("Giving up on the shots of game %s in %s", code, season_code)
                self._zones_given_up.add(key)
        if fetched:
            self._save_zones()
        codes = {g["gameCode"] for g in played}
        self._zones_pending = fetch and any(
            (season_code, c) not in self._zones and (season_code, c) not in self._zones_given_up
            for c in codes
        )
        merged = parser.merge_zones(
            [z for (s, c), z in self._zones.items() if s == season_code and c in codes]
        )
        if merged:
            merged["total_games"] = len(codes)
        return merged

    async def _load_zones(self) -> None:
        if self._zones_loaded:
            return
        self._zones_loaded = True
        try:
            stored = await self._zone_store.async_load()
        except Exception:  # noqa: BLE001 - a broken file must never block setup
            _LOGGER.warning("Saved shot zones could not be read; starting them again")
            return
        if not isinstance(stored, dict) or stored.get("team") != self.team_code:
            return
        seasons = stored.get("zones")
        for season, games in (seasons if isinstance(seasons, dict) else {}).items():
            if not isinstance(season, str) or not isinstance(games, dict):
                continue
            for code, counts in games.items():
                if _digits(code) and (clean := parser.valid_zone_counts(counts)):
                    self._zones[(season, int(code))] = clean
        # Finished rounds' places and finished games' best lines never change either.
        for name, target in (("positions", self._positions), ("best", self._game_best)):
            saved = stored.get(name)
            for season, items in (saved if isinstance(saved, dict) else {}).items():
                if not isinstance(season, str) or not isinstance(items, dict):
                    continue
                for key, value in items.items():
                    if _digits(key) and (clean := _flat(value)):
                        target[(season, int(key))] = clean

    @callback
    def _save_zones(self) -> None:
        def data() -> dict[str, Any]:
            def by_season(
                items: dict[tuple[str, int], Any], skip: tuple[str, int] | None = None
            ) -> dict[str, dict[str, Any]]:
                out: dict[str, dict[str, Any]] = {}
                for (season, key), value in items.items():
                    # A read given up on isn't kept (it's tried again after a restart), nor the
                    # round still being played (its table can change until it ends).
                    if value and (season, key) != skip:
                        out.setdefault(season, {})[str(key)] = value
                return out

            return {
                "team": self.team_code,
                "zones": by_season(self._zones),
                "positions": by_season(self._positions, self._current_round),
                "best": by_season(self._game_best),
            }

        self._zone_store.async_delay_save(data, 10)

    async def _past_meetings(self, season: dict[str, Any]) -> list[dict[str, Any]]:
        """Our games from the two seasons before this one (fetched once each)."""
        seasons = await self._safe(self.api.seasons()) or []
        year = season.get("year") or 0
        earlier = sorted((s for s in seasons if (s.get("year") or 0) < year), key=lambda s: s.get("year", 0))
        got: list[str] = []
        for past in earlier[-H2H_PAST_SEASONS:]:
            code = past.get("code")
            if not isinstance(code, str):
                continue
            if code not in self._past_games:
                games = await self._safe(self.api.past_games(code))
                if games is None:
                    continue
                self._past_games[code] = [
                    g for g in parser.team_games(games, self.team_code) if g.get("played")
                ]
            got.append(code)
        # The same list object while nothing changes, so what is built from it is kept.
        if self._past_combined[0] != tuple(got):
            self._past_combined = (tuple(got), [g for c in got for g in self._past_games[c]])
        return self._past_combined[1]

    async def _safe(self, coro: Awaitable[_T]) -> _T | None:
        """Optional data: log and carry on instead of failing the whole update."""
        try:
            return await coro
        except EuroLeagueAuthError:
            raise
        except EuroLeagueApiError as err:
            _LOGGER.debug("Optional EuroLeague request failed: %s", err)
            if isinstance(err, EuroLeagueRateLimitError):
                wait = min(timedelta(seconds=err.retry_after or 60), RETRY_AFTER_MAX)
                self._throttle = max(self._throttle or wait, wait)
            return None

    def _next_interval(self, state: str, game: dict[str, Any] | None, now: datetime) -> timedelta:
        if state == STATE_IN or (self._catching_up and state != STATE_POST):
            return self.live_interval  # also from the real tip-off, while the TV delay still hides it
        start = parser.game_start(game) if game else None
        if state == STATE_PRE and start:
            until = start - now
            if until <= timedelta(hours=1):
                return INTERVAL_PRE_GAME
            if until <= timedelta(hours=12):
                return INTERVAL_GAME_DAY
        if state == STATE_POST and start and now - start <= timedelta(hours=4):
            return INTERVAL_POST_GAME
        return INTERVAL_IDLE

    # ------------------------------------------------------------- baskets

    def _new_baskets(self, code: int, state: str, pbp: dict[str, Any] | None) -> list[dict[str, Any]]:
        """Baskets scored since the last update, oldest first.

        The first time a game is seen live (for example after a restart mid-game)
        its baskets so far are only recorded, not fired, so nobody gets a burst of
        old events. If the previous update showed this game before tip-off, the
        baskets since then are real news and do fire.
        """
        if state not in (STATE_IN, STATE_POST):
            return []
        if not pbp:
            if state == STATE_IN and self._tipoff and self._scoring_game != code:
                # The plays couldn't be read at tip-off: follow from the start, so the
                # first baskets still fire once they can be.
                self._scoring_game, self._last_seq = code, 0
            return []
        plays = parser.scoring_plays(pbp, self.team_code)
        if self._scoring_game == code:
            new = [p for p in plays if p["seq"] > self._last_seq]
        elif self._tipoff:
            new = plays
        else:
            new = []
        if plays:
            self._last_seq = max(self._last_seq if self._scoring_game == code else 0, plays[-1]["seq"])
        # Keep following until the final update has been read.
        self._scoring_game = code if state == STATE_IN else None
        return new

    def _just_tipped_off(
        self, code: int, state: str, pbp: dict[str, Any] | None, header: dict[str, Any] | None
    ) -> bool:
        """The previous update showed this game before tip-off, and it has only just begun.

        Only then are its plays so far news. If the "before tip-off" was a bad read in
        the middle of the game (after a restart, say), the plays are well past the
        first quarter and are only recorded, so nobody gets a burst of old events.
        """
        return (
            state == STATE_IN
            and self.data is not None
            and self.data.state == STATE_PRE
            and self.data.game.get("game_code") == code
            and _early(parser.pbp_rows(pbp), header)
        )

    def _following(self, code: int, state: str) -> bool:
        """Whether this game's live events are news (not a first look mid-game)."""
        if state not in (STATE_IN, STATE_POST):
            return False
        return self._scoring_game == code or self._tipoff

    def _new_milestones(
        self, code: int, state: str, box: dict[str, Any] | None, following: bool
    ) -> list[dict[str, Any]]:
        """Player milestones reached since the last update (20 or 30 points, double-doubles…).

        On a first look at a game already under way they are only recorded.
        """
        if state not in (STATE_IN, STATE_POST) or not box:
            return []
        seen = self._milestones_seen.setdefault(code, set())
        reached = parser.player_milestones(box, self.team_code)
        new = [m for m in reached if (m["player"], m["kind"]) not in seen]
        seen.update((m["player"], m["kind"]) for m in reached)
        # Only the latest games are worth remembering.
        for old in list(self._milestones_seen)[:-3]:
            self._milestones_seen.pop(old, None)
        return new if following else []

    # ------------------------------------------------------------- players

    async def _update_player_lines(
        self,
        season_code: str,
        roster: dict[str, Any],
        game: dict[str, Any] | None,
        state: str,
        box: dict[str, Any] | None,
        played: list[dict[str, Any]],
    ) -> None:
        """Keep each followed player's line from their latest game.

        During and after a game it comes from that game's box score. Before a
        game (after a restart, say) the previous game's box score is read once.
        """
        followed = set(self.followed)
        names = {p["name"]: p["code"] for p in roster.get("players", []) if p["code"] in followed}
        self._followed_by_name = names
        if not followed:
            self.player_lines = {}
            return
        source = game if state in (STATE_IN, STATE_POST) and box else None
        if source is None and played and any(c not in self.player_lines for c in followed):
            last = played[-1]
            code = last.get("gameCode")
            if code is not None and code not in self._lines_tried:
                self._lines_tried.add(code)
                box = await self._safe(self.api.final_boxscore(season_code, code))
                source = last if box else None
        if source is None:
            return
        summary = parser.summarize_game(source, self.team_code)
        for line in parser.player_lines(box, self.team_code):
            code = line["code"] if line["code"] in followed else names.get(line["name"])
            if code:
                self.player_lines[code] = {
                    **line,
                    "code": code,
                    "game_code": source.get("gameCode"),
                    "date": summary.get("date"),
                    "opponent_abbr": summary.get("opponent_abbr"),
                    "live": state == STATE_IN and source is game,
                }

    def _followed_code(self, code: str | None, name: str | None) -> str | None:
        if code and code in self.followed:
            return code
        return self._followed_by_name.get(name or "")

    # -------------------------------------------------------------- events

    def _fire_events(self, old: TrackerData | None, new: TrackerData) -> None:
        if old is None:
            return
        o, n = old.game, new.game
        if o.get("game_code") != n.get("game_code") and not (
            old.state == STATE_IN and new.state == STATE_POST
        ):
            # Different game: only announce a new tip-off.
            if new.state == STATE_IN:
                self._send_event("game_started", n, {})
            return

        if old.state == STATE_PRE and new.state == STATE_IN and self._tipoff:
            self._send_event("game_started", n, {})
        if new.state != STATE_IN or old.state != STATE_IN:
            return

        if (o.get("quarter") or 0) < (n.get("quarter") or 0):
            self._send_event("quarter_end", n, {"quarter": o.get("quarter")})
            if (n.get("quarter") or 0) >= 5:
                self._send_event("overtime", n, {"overtime": n["quarter"] - 4})
        code = n.get("game_code")
        periods = self._periods_seen.setdefault(code, set()) if isinstance(code, int) else set()
        period = str(n.get("quarter"))
        if period not in periods and parser.is_close(
            n.get("quarter"), n.get("clock"), n.get("team_score"), n.get("opponent_score")
        ):
            periods.add(period)
            margin = (n.get("team_score") or 0) - (n.get("opponent_score") or 0)
            self._send_event("close_game", n, {"margin": margin})
        ts_o, ts_n = o.get("team_score") or 0, n.get("team_score") or 0
        os_o, os_n = o.get("opponent_score") or 0, n.get("opponent_score") or 0
        lead_o = (ts_o > os_o) - (ts_o < os_o)
        lead_n = (ts_n > os_n) - (ts_n < os_n)
        if lead_n != 0 and lead_n != lead_o:
            self._send_event("lead_change", n, {"leader": "team" if lead_n > 0 else "opponent"})

    def _base(self, game: dict[str, Any]) -> dict[str, Any]:
        return {
            "entry_id": self.config_entry.entry_id,
            "team": self.team_code,
            "opponent": game.get("opponent_abbr"),
            "team_name": game.get("team_name"),
            "opponent_name": game.get("opponent_name"),
            "team_score": game.get("team_score"),
            "opponent_score": game.get("opponent_score"),
            "quarter": game.get("quarter"),
            "clock": game.get("clock"),
            "game_code": game.get("game_code"),
        }

    @callback
    def _send_event(self, kind: str, game: dict[str, Any], extra: dict[str, Any]) -> None:
        data = {**self._base(game), **extra}
        self.hass.bus.async_fire(EVENT_NAME, {"type": kind, **data})
        async_dispatcher_send(self.hass, signal_game_event(self.config_entry.entry_id), kind, data)
        if kind == "milestone":
            followed = self._followed_code(extra.get("player_code"), extra.get("player"))
            if followed:
                async_dispatcher_send(
                    self.hass, signal_player(self.config_entry.entry_id), followed, extra["kind"], data
                )

    @callback
    def _send_basket(self, basket: dict[str, Any], game: dict[str, Any]) -> None:
        kind = "team_scored" if basket["side"] == "team" else "opponent_scored"
        data = {
            **self._base(game),
            # The score and clock at this basket, not at the end of the update.
            "team_score": basket["team_score"],
            "opponent_score": basket["opponent_score"],
            "quarter": basket["quarter"],
            "clock": basket["clock"],
            "points": basket["points"],
            "shot": basket["type"],
            "player": basket["player"],
            "player_code": basket.get("player_code"),
        }
        self.hass.bus.async_fire(EVENT_NAME, {"type": kind, **data})
        async_dispatcher_send(
            self.hass, signal_scored(self.config_entry.entry_id), basket["side"], basket["type"], data
        )
        followed = basket["side"] == "team" and self._followed_code(
            basket.get("player_code"), basket["player"]
        )
        if followed:
            async_dispatcher_send(
                self.hass, signal_player(self.config_entry.entry_id), followed, basket["type"], data
            )


def _early(rows: list[tuple[int, dict[str, Any]]], header: dict[str, Any] | None) -> bool:
    """The game is in its first minutes: plays only in Q1, or with no plays to go by,
    a Header in Q1 with a low score (not a bad read in the middle of the game)."""
    if rows:
        return all(q == 1 for q, _ in rows)
    h = header or {}
    quarter = parser.to_int(h.get("Quarter")) or 0
    score = (parser.to_int(h.get("ScoreA")) or 0) + (parser.to_int(h.get("ScoreB")) or 0)
    return quarter <= 1 and score <= 12


def _same_apart_from_time(old: dict[str, Any], new: dict[str, Any]) -> bool:
    return old.keys() == new.keys() and all(old[k] == new[k] for k in new if k != "last_update")


def _digits(value: Any) -> bool:
    return isinstance(value, str) and value.isascii() and value.isdigit() and len(value) < 8


def _flat(value: Any) -> dict[str, Any] | None:
    """A saved place or best line: a small dict of plain values, else None."""
    if not isinstance(value, dict) or not value or len(value) > 20:
        return None
    if not all(
        isinstance(k, str) and (v is None or isinstance(v, str | int | float)) for k, v in value.items()
    ):
        return None
    return dict(value)


def _copy_board(board: dict[str, Any]) -> dict[str, Any]:
    """A copy of the scoreboard whose rounds and games can take this update's live scores."""
    if not board:
        return {}
    return {
        **board,
        "rounds": [{**r, "games": [dict(g) for g in r["games"]]} for r in board.get("rounds", [])],
    }


def _streak_with_final(earlier: list[dict[str, Any]], team_code: str, won: bool | None) -> str | None:
    """The streak once the just-finished game is added to the earlier results."""
    before = parser.streak(earlier, team_code)
    if won is None:
        return before
    letter = "W" if won else "L"
    if before and before[0] == letter:
        return f"{letter}{int(before[1:]) + 1}"
    return f"{letter}1"
