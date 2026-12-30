"""Constants for EuroLeague Tracker."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import timedelta
from typing import Final

DOMAIN: Final = "euroleague_tracker"
NAME: Final = "EuroLeague Tracker"
ATTRIBUTION: Final = "Data provided by the EuroLeague API (unofficial integration)"

API_BASE: Final = "https://api-live.euroleague.net"
LIVE_BASE: Final = "https://live.euroleague.net/api"

CONF_COMPETITION: Final = "competition"
CONF_TEAM_CODE: Final = "team_code"
CONF_TEAM_NAME: Final = "team_name"
CONF_LIVE_INTERVAL: Final = "live_interval"
CONF_FETCH_LEADERS: Final = "fetch_leaders"
CONF_POST_GAME_HOURS: Final = "post_game_hours"
CONF_EVENT_DELAY: Final = "event_delay"
CONF_FOLLOWED: Final = "followed_players"
# Their names when picked, so one who leaves the club is still shown by name.
CONF_FOLLOWED_NAMES: Final = "followed_names"

COMPETITIONS: Final = {"E": "EuroLeague", "U": "EuroCup"}

DEFAULT_LIVE_INTERVAL: Final = 15  # seconds
DEFAULT_POST_GAME_HOURS: Final = 24
DEFAULT_FETCH_LEADERS: Final = True
DEFAULT_EVENT_DELAY: Final = 0  # seconds; raise it to match a TV stream that runs behind

# Polling cadence outside live games.
INTERVAL_IDLE: Final = timedelta(minutes=15)
INTERVAL_GAME_DAY: Final = timedelta(minutes=5)
INTERVAL_PRE_GAME: Final = timedelta(minutes=1)  # within an hour of tip-off
INTERVAL_POST_GAME: Final = timedelta(minutes=5)  # shortly after the final buzzer

# Cache lifetimes for the large/slow-changing endpoints.
CACHE_SEASONS: Final = timedelta(hours=24)
CACHE_CLUBS: Final = timedelta(hours=24)
CACHE_GAMES: Final = timedelta(hours=3)
CACHE_ROUNDS: Final = timedelta(hours=12)
CACHE_STANDINGS: Final = timedelta(minutes=30)
CACHE_TEAM_STATS: Final = timedelta(hours=2)
CACHE_LEADERS: Final = timedelta(hours=12)
CACHE_ROSTER: Final = timedelta(hours=6)
CACHE_PAST_GAMES: Final = timedelta(hours=1)
CACHE_FINAL_BOX: Final = timedelta(hours=6)
CACHE_ROUND_HEADER: Final = timedelta(seconds=50)
# A competition's shared client outlives its last entry by this long, so an options
# reload or a re-add finds its cache still there.
SHARED_API_LINGER: Final = timedelta(minutes=5)

# Season shot zones: finished games' shots fetched per update (once each).
ZONE_FETCHES_PER_UPDATE: Final = 10
# While some are still to read, the next update comes this soon.
ZONE_CATCH_UP: Final = timedelta(minutes=1)
# Rounds of past standings read per update for the position-by-round line (each is read once).
POSITION_READS: Final = 10
# Finished games' box scores read per update for the round's top performer (each is read once).
BOX_READS: Final = 10
# A catch-up read (shots, a past round's standings, a box score) that fails this
# many times is given up until the next restart, so one bad feed can't keep the
# coordinator on its one-minute catch-up loop.
READ_TRIES: Final = 3
# When catch-up updates stop getting anywhere, the wait doubles up to this.
CATCH_UP_MAX: Final = timedelta(minutes=15)
# After a failed update the wait doubles from ERROR_BACKOFF_MIN up to ERROR_BACKOFF_MAX
# (a server's Retry-After is honoured up to RETRY_AFTER_MAX).
ERROR_BACKOFF_MIN: Final = timedelta(seconds=10)
ERROR_BACKOFF_MAX: Final = timedelta(minutes=15)
# During a live game the wait after a failed update grows no further than this,
# so a few bad reads can't freeze the score for minutes.
LIVE_BACKOFF_MAX: Final = timedelta(seconds=30)
# ...and at most this long in the hour before tip-off, so the start isn't missed.
PRE_BACKOFF_MAX: Final = timedelta(minutes=2)
RETRY_AFTER_MAX: Final = timedelta(hours=1)


def zone_store_key(entry_id: str) -> str:
    """Where an entry's season shot zones are saved (.storage/)."""
    return f"{DOMAIN}.zones.{entry_id}"


# Head to head looks this many seasons back (plus the current one).
H2H_PAST_SEASONS: Final = 2

# Minimum spacing between calls to the rate-limited live host.
LIVE_MIN_SPACING: Final = 0.25  # seconds
# After a 429 from the live host without a Retry-After, wait this long (seconds).
LIVE_HOLD_DEFAULT: Final = 30.0
# ...and at most this long, whatever it asks: a live game mustn't freeze for an hour.
LIVE_HOLD_MAX: Final = 300.0
# During a game the Header (score and clock) is read on every update, past the live
# host's caches. The play-by-play is read as soon as the Header shows something new,
# and otherwise this often (seconds), like the heavier feeds, so requests stay few.
LIVE_FEED_EVERY: Final = {"box": 30, "pbp": 15, "shots": 60, "evo": 60, "cmp": 30}
# Other games of the round: their live score is read this often while they're on.
ROUND_LIVE_EVERY: Final = 60  # seconds
INTERVAL_ROUND_LIVE: Final = timedelta(minutes=1)
# A game sitting at 0:01 or less in the 4th quarter or overtime, the score not
# level, with nothing changing for this long (seconds) is treated as over.
END_QUIET: Final = 180
# A started game still missing from the results is looked for this long.
ROUND_LIVE_HOURS: Final = 4

EVENT_NAME: Final = "euroleague_tracker_event"

STATE_PRE: Final = "PRE"
STATE_IN: Final = "IN"
STATE_POST: Final = "POST"
STATE_NOT_FOUND: Final = "NOT_FOUND"

PLAYOFF_SPOTS: Final = 6
PLAY_IN_SPOTS: Final = 10


@dataclass(frozen=True)
class Format:
    """How a competition's season works: the table's lines and the playoff series."""

    playoff_spots: int
    play_in_spots: int | None
    # The regular season is played in groups (the table has a groupName per team).
    grouped: bool
    # Postseason phase code -> best of how many games.
    series: dict[str, int]
    # Postseason phase code -> its name ("Quarterfinals").
    phase_names: dict[str, str]
    # Knockout phase code -> how many series it has (for rounds not on the schedule yet).
    knockout_sizes: dict[str, int] = field(default_factory=dict)


FORMATS: Final[dict[str, Format]] = {
    # 20 clubs in one table: 1-6 to the playoffs, 7-10 to the play-in, best-of-five series, Final Four.
    "E": Format(
        PLAYOFF_SPOTS,
        PLAY_IN_SPOTS,
        False,
        {"PO": 5},
        {"PI": "Play-in", "PO": "Playoffs", "FF": "Final Four"},
    ),
    # 2026-27: 32 clubs in four groups of eight, the top four of each go through, every round best-of-three.
    "U": Format(
        4,
        None,
        True,
        {"8F": 3, "4F": 3, "2F": 3, "FINAL": 3},
        {"8F": "Eighthfinals", "4F": "Quarterfinals", "2F": "Semifinals", "FINAL": "Finals"},
        {"8F": 8, "4F": 4, "2F": 2, "FINAL": 1},
    ),
}

FRONTEND_URL_BASE: Final = "/euroleague_tracker"
CARD_FILENAME: Final = "euroleague-tracker-card.js"

# Approximate primary club colours, used for the card's "team" theme.
# Users can override these with `team_color` in the card config.
# The clubs whose short name in the API carries a sponsor word.
# Codes shown in text for clubs whose API code comes from an old sponsor or
# club name (the API code stays the key everywhere). EuroLeague's own TV codes.
SHOWN_CODES: Final = {
    "PAM": "VBC",  # Valencia Basket
    "ULK": "FBT",  # Fenerbahce
    "IST": "EFS",  # Anadolu Efes
    "TEL": "MTA",  # Maccabi Tel Aviv
    "MAD": "RMB",  # Real Madrid
}

SHORT_NAMES: Final = {
    "ASV": "ASVEL",
    "BAR": "Barcelona",
}

TEAM_COLORS: Final = {
    "ASV": "#00843D",
    "BAR": "#A50044",
    "BAS": "#003C82",
    "BES": "#1A1A1A",
    "DUB": "#0B2545",
    "HTA": "#C8102E",
    "IST": "#002D72",
    "MAD": "#3D2B7A",
    "MIL": "#D50032",
    "MUN": "#DC052D",
    "OLY": "#C62828",
    "PAM": "#E5641E",
    "PAN": "#007A33",
    "PAR": "#1C1C1C",
    "PRS": "#101820",
    "RED": "#C8102E",
    "TEL": "#F2C200",
    "ULK": "#13245E",
    "VIR": "#222222",
    "ZAL": "#006A44",
}

# The only hosts the EuroLeague serves crests and headshots from.
IMAGE_HOSTS: Final = ("media-cdn.incrowdsports.com", "media-cdn.cortextech.io")
