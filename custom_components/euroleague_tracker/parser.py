"""Pure functions that turn EuroLeague API payloads into sensor data.

Nothing in here talks to the network or to Home Assistant, which keeps the
logic easy to test against recorded API responses.

API quirks handled here (all observed on the live API, Nov 2026):
- Live-feed team codes are padded with spaces ("OLY       ").
- The play-by-play key for the 4th quarter is spelled "ForthQuarter".
- `last5Form` in standings runs oldest -> newest.
- Standings points (`standingsScore`) exclude overtime points, so they can
  differ from real points scored (`score`).
- Header `ScoreQuarterNA` values are cumulative; Boxscore `ByQuarter` is not.
"""

from __future__ import annotations

from collections.abc import Iterator
from datetime import UTC, datetime, timedelta, tzinfo
import re
from typing import Any
from urllib.parse import urlsplit

from .const import (
    FORMATS,
    IMAGE_HOSTS,
    SHORT_NAMES,
    SHOWN_CODES,
    STATE_IN,
    STATE_NOT_FOUND,
    STATE_POST,
    STATE_PRE,
    TEAM_COLORS,
    Format,
)

GAME_LENGTH = timedelta(hours=2, minutes=15)
LIVE_CHECK_WINDOW = timedelta(hours=12)
PREFER_NEXT_WITHIN = timedelta(hours=6)

PBP_QUARTER_KEYS = (
    ("FirstQuarter", 1),
    ("SecondQuarter", 2),
    ("ThirdQuarter", 3),
    ("ForthQuarter", 4),
    ("FourthQuarter", 4),
    ("ExtraTime", 5),
)

# Play types worth showing in a ticker (made shots, misses, key events).
PBP_INTERESTING = {
    "2FGM",
    "3FGM",
    "FTM",
    "2FGA",
    "3FGA",
    "FTA",
    "TO",
    "ST",
    "FV",
    "AS",
    "D",
    "O",
    "CM",
    "CMU",
    "CMU_DI",
    "OF",
    "CMT",
    "TOUT",
    "TOUT_TV",
    "BP",
    "EP",
    "EG",
}
PBP_SCORING = {"2FGM", "3FGM", "FTM"}


# --------------------------------------------------------------------- utils


# "04:21", or the game sensor's "Q4 04:21" / "OT1 01:30".
CLOCK_RE = re.compile(r"([0-9]{1,2}):([0-9]{2})\s*$")


def short_name(club: dict[str, Any] | None) -> str:
    """The club's everyday name: 'LDLC ASVEL' -> 'ASVEL' (sponsor words dropped)."""
    club = club or {}
    code = clean_code(club.get("code"))
    return SHORT_NAMES.get(code) or club.get("abbreviatedName") or club.get("name") or code


def clean_code(value: Any) -> str:
    return str(value or "").strip().upper()


def parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def to_int(value: Any) -> int | None:
    """'104' -> 104, '+116' -> 116, 336.0 -> 336, '' / None -> None."""
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        try:
            return int(float(str(value).strip()))
        except (TypeError, ValueError):
            return None


def pretty_name(raw: str | None) -> str:
    """'JOSEPH, CORY' -> 'Cory Joseph'."""
    if not raw:
        return ""
    if "," in raw:
        last, first = [p.strip() for p in raw.split(",", 1)]
        raw = f"{first} {last}"
    words = []
    tokens = raw.split()
    for i, word in enumerate(tokens):
        if word.isupper():
            if i == 0 and len(tokens) > 1 and len(word) <= 2 and word.isalpha():
                words.append(word)  # initials such as "TJ", "CJ"
                continue
            parts = []
            for part in word.split("-"):
                part = part.capitalize()
                if part.startswith("Mc") and len(part) > 2:
                    part = "Mc" + part[2:].capitalize()
                parts.append(part)
            word = "-".join(parts)
        words.append(word)
    return " ".join(words)


def ordinal(n: int | None) -> str | None:
    if n is None:
        return None
    suffix = "th" if 11 <= n % 100 <= 13 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{n}{suffix}"


def humanize_delta(target: datetime, now: datetime, tz: tzinfo | None = None) -> str:
    """'in 3 hours', 'tomorrow', 'in 5 days', '2 hours ago'.

    Days ahead are calendar days in ``tz`` (Home Assistant's time zone), so the
    text stays the same all day rather than flipping at the half-day mark.
    """
    delta = target - now
    secs = abs(delta.total_seconds())
    if delta.total_seconds() >= 0 and secs >= 12 * 3600:
        zone = tz or now.tzinfo or UTC
        days = (target.astimezone(zone).date() - now.astimezone(zone).date()).days
        if days <= 0:
            return "today"
        return "tomorrow" if days == 1 else f"in {days} days"
    if secs < 90:
        text = "a minute"
    elif secs < 3600:
        text = f"{round(secs / 60)} minutes"
    elif secs < 86400 * 1.5:
        hours = round(secs / 3600)
        text = "an hour" if hours == 1 else f"{hours} hours"
    else:
        days = round(secs / 86400)
        text = "a day" if days == 1 else f"{days} days"
    return f"in {text}" if delta.total_seconds() >= 0 else f"{text} ago"


def team_color(code: str) -> str | None:
    return TEAM_COLORS.get(clean_code(code))


# ------------------------------------------------------------- game choice


def club_of(side: dict[str, Any] | None) -> dict[str, Any]:
    return (side or {}).get("club") or {}


def team_games(games: list[dict[str, Any]], code: str) -> list[dict[str, Any]]:
    code = clean_code(code)
    mine = [
        g
        for g in games
        if clean_code(club_of(g.get("local")).get("code")) == code
        or clean_code(club_of(g.get("road")).get("code")) == code
    ]
    return sorted(mine, key=lambda g: g.get("utcDate") or g.get("date") or "")


def game_start(game: dict[str, Any]) -> datetime | None:
    return parse_dt(game.get("utcDate")) or parse_dt(game.get("date"))


def select_game(
    games: list[dict[str, Any]], now: datetime, post_game_hours: float
) -> tuple[dict[str, Any] | None, str]:
    """Pick the game to show, and how to treat it.

    Returns (game, mode) where mode is "check_live" (may be in progress: ask
    the live feed), "pre", "post" or "none".
    """
    if not games:
        return None, "none"

    played = [g for g in games if g.get("played")]
    unplayed = [g for g in games if not g.get("played")]

    for game in unplayed:
        start = game_start(game)
        if start and start <= now <= start + LIVE_CHECK_WINDOW:
            return game, "check_live"

    upcoming = [g for g in unplayed if (game_start(g) or now) > now]
    nxt = upcoming[0] if upcoming else None
    last = played[-1] if played else None

    if last:
        last_end = (game_start(last) or now) + GAME_LENGTH
        within_hold = now - last_end <= timedelta(hours=post_game_hours)
        next_close = nxt is not None and (game_start(nxt) or now) - now <= PREFER_NEXT_WITHIN
        if (within_hold and not next_close) or nxt is None:
            return last, "post"
    if nxt:
        return nxt, "pre"
    return None, "none"


def live_state(header: dict[str, Any], start: datetime | None, now: datetime) -> str:
    """Decide PRE / IN / POST for a game that may be in progress."""
    if header.get("Live") is True:
        return STATE_IN
    score_a = to_int(header.get("ScoreA")) or 0
    score_b = to_int(header.get("ScoreB")) or 0
    if score_a + score_b > 0 and (start is None or now >= start):
        return STATE_POST
    return STATE_PRE


# --------------------------------------------------------------- standings


def parse_standings(payload: dict[str, Any], fmt: Format = FORMATS["E"]) -> list[dict[str, Any]]:
    """The table. In a competition played in groups, positions count within each group."""
    rows = []
    for team in payload.get("teams", []) or []:
        club = team.get("club") or {}
        pos = to_int(team.get("position"))
        zone = None
        if pos is not None:
            if pos <= fmt.playoff_spots:
                zone = "playoffs"
            elif fmt.play_in_spots and pos <= fmt.play_in_spots:
                zone = "play_in"
        # The EuroLeague's table is one group too ("Regular Season"); only grouped competitions say which.
        raw_group = " ".join(str(team.get("groupName") or "").split()) if fmt.grouped else ""
        group = raw_group.removeprefix("Group ").strip() or None
        rows.append(
            {
                "position": pos,
                "position_change": (team.get("positionChange") or "").lower() or None,
                "code": clean_code(club.get("code")),
                "name": short_name(club),
                "full_name": club.get("name"),
                "crest": safe_image((club.get("images") or {}).get("crest")),
                "played": to_int(team.get("gamesPlayed")),
                "wins": to_int(team.get("gamesWon")),
                "losses": to_int(team.get("gamesLost")),
                "win_pct": team.get("winPercentage"),
                "points_for": to_int(team.get("pointsFor")),
                "points_against": to_int(team.get("pointsAgainst")),
                "point_diff": to_int(team.get("pointsDifference")),
                "home_record": team.get("homeRecord"),
                "away_record": team.get("awayRecord"),
                "last10": team.get("lastTenRecord"),
                # API order is oldest -> newest; keep it and say so.
                "last5": list(team.get("last5Form") or []),
                "zone": zone,
                "group": group,
            }
        )
    rows.sort(key=lambda r: r["position"] or 99)
    return rows


def standings_by_code(rows: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {r["code"]: r for r in rows}


def current_round(rounds: list[dict[str, Any]], now: datetime) -> int | None:
    """Latest regular-season round that has started (for standings).

    The table stops at the last regular-season round, so during the play-in,
    playoffs and Final Four it shows the final table (the seeds).
    """
    started = [
        r
        for r in rounds
        if (parse_dt(r.get("minGameStartDate")) or now + timedelta(1)) <= now
        and (r.get("phaseTypeCode") or "RS") == "RS"
    ]
    if not started:
        return None
    return max(to_int(r.get("round")) or 0 for r in started) or None


# ---------------------------------------------------------------- box score


def _side_index(names_or_codes: list[Any], team_code: str, team_names: tuple[str, ...]) -> int:
    for i, value in enumerate(names_or_codes):
        v = str(value or "").strip().upper()
        if v == team_code or v in team_names:
            return i
    return 0


def parse_boxscore(box: dict[str, Any], team_code: str, team_names: tuple[str, ...]) -> dict[str, Any]:
    """Quarter scores, top players and team totals, split into team/opponent."""
    if not box:
        return {}
    stats = box.get("Stats") or []
    by_quarter = box.get("ByQuarter") or []

    def idx(items: list[dict[str, Any]], key: str) -> int:
        return _side_index([it.get(key) for it in items], team_code, team_names)

    out: dict[str, Any] = {}
    if len(by_quarter) == 2:
        t = idx(by_quarter, "Team")
        o = 1 - t
        quarters: dict[str, list[int]] = {}
        for side, i in (("team", t), ("opponent", o)):
            row = by_quarter[i]
            values = [to_int(row.get(f"Quarter{q}")) for q in range(1, 5)]
            values += [to_int(v) for k, v in sorted(row.items()) if k.startswith("Extra") and v]
            # An overtime the feed hasn't filled in yet ("-") is left out, not shown as None.
            quarters[side] = [v for v in values if v is not None]
        out["quarter_scores"] = quarters

    if len(stats) == 2:
        # Match the side by any player's team code (most reliable).
        t = 0
        for i, s in enumerate(stats):
            players = s.get("PlayersStats") or []
            if players and clean_code(players[0].get("Team")) == team_code:
                t = i
                break
        else:
            t = idx(stats, "Team")
        o = 1 - t
        for side, i in (("team", t), ("opponent", o)):
            block = stats[i]
            players = [p for p in block.get("PlayersStats") or [] if p.get("Minutes") not in (None, "DNP")]
            top = sorted(players, key=lambda p: to_int(p.get("Valuation")) or 0, reverse=True)[:5]
            out.setdefault("top_players", {})[side] = [
                {
                    "name": pretty_name(p.get("Player")),
                    "number": str(p.get("Dorsal") or "").strip(),
                    "minutes": p.get("Minutes"),
                    "points": to_int(p.get("Points")),
                    "rebounds": to_int(p.get("TotalRebounds")),
                    "assists": to_int(p.get("Assistances")),
                    "pir": to_int(p.get("Valuation")),
                }
                for p in top
            ]
            # Every player, in the feed's order: the card's box score (starters first, then by PIR).
            out.setdefault("box_score", {})[side] = [
                _box_line(p) for p in block.get("PlayersStats") or [] if p.get("Player")
            ]
            tot = block.get("totr") or {}
            out.setdefault("game_stats", {})[side] = _team_totals(tot)
            out.setdefault("coach", {})[side] = pretty_name(block.get("Coach"))
    return out


def to_float(value: Any) -> float | None:
    try:
        return float(str(value).strip())
    except (TypeError, ValueError):
        return None


def _pct(made: Any, att: Any) -> float | None:
    m, a = to_float(made), to_float(att)
    if not a:
        return None
    return round(100 * (m or 0) / a, 1)


def _box_line(p: dict[str, Any]) -> dict[str, Any]:
    """One player's line in the box score, as the feed gives it. minutes is None when he didn't play."""
    played = p.get("Minutes") not in (None, "", "DNP")

    def made(m: str, a: str) -> list[int]:
        return [to_int(p.get(m)) or 0, to_int(p.get(a)) or 0]

    return {
        "code": player_code(p.get("Player_ID")),
        "number": str(p.get("Dorsal") or "").strip(),
        "name": pretty_name(p.get("Player")),
        "starter": bool(to_int(p.get("IsStarter"))),
        "minutes": str(p.get("Minutes")).strip() if played else None,
        "points": to_int(p.get("Points")) or 0,
        "fg2": made("FieldGoalsMade2", "FieldGoalsAttempted2"),
        "fg3": made("FieldGoalsMade3", "FieldGoalsAttempted3"),
        "ft": made("FreeThrowsMade", "FreeThrowsAttempted"),
        "rebounds": to_int(p.get("TotalRebounds")) or 0,
        "assists": to_int(p.get("Assistances")) or 0,
        "steals": to_int(p.get("Steals")) or 0,
        "turnovers": to_int(p.get("Turnovers")) or 0,
        "blocks": to_int(p.get("BlocksFavour")) or 0,
        "fouls": to_int(p.get("FoulsCommited")) or 0,
        "pir": to_int(p.get("Valuation")) or 0,
    }


def _team_totals(tot: dict[str, Any]) -> dict[str, Any]:
    if not tot:
        return {}
    # Field goals: the 2- and 3-point shots together.
    fg_m = (to_int(tot.get("FieldGoalsMade2")) or 0) + (to_int(tot.get("FieldGoalsMade3")) or 0)
    fg_a = (to_int(tot.get("FieldGoalsAttempted2")) or 0) + (to_int(tot.get("FieldGoalsAttempted3")) or 0)
    return {
        "points": to_int(tot.get("Points")),
        "fg2": f"{to_int(tot.get('FieldGoalsMade2'))}/{to_int(tot.get('FieldGoalsAttempted2'))}",
        "fg2_pct": _pct(tot.get("FieldGoalsMade2"), tot.get("FieldGoalsAttempted2")),
        "fg3": f"{to_int(tot.get('FieldGoalsMade3'))}/{to_int(tot.get('FieldGoalsAttempted3'))}",
        "fg3_pct": _pct(tot.get("FieldGoalsMade3"), tot.get("FieldGoalsAttempted3")),
        "ft": f"{to_int(tot.get('FreeThrowsMade'))}/{to_int(tot.get('FreeThrowsAttempted'))}",
        "ft_pct": _pct(tot.get("FreeThrowsMade"), tot.get("FreeThrowsAttempted")),
        "fg": f"{fg_m}/{fg_a}",
        "fg_pct": _pct(fg_m, fg_a),
        "rebounds": to_int(tot.get("TotalRebounds")),
        "off_rebounds": to_int(tot.get("OffensiveRebounds")),
        "def_rebounds": to_int(tot.get("DefensiveRebounds")),
        "assists": to_int(tot.get("Assistances")),
        "steals": to_int(tot.get("Steals")),
        "turnovers": to_int(tot.get("Turnovers")),
        "blocks": to_int(tot.get("BlocksFavour")),
        "fouls": to_int(tot.get("FoulsCommited")),
        "pir": to_int(tot.get("Valuation")),
    }


# ------------------------------------------------------------- play by play


def parse_play_by_play(pbp: dict[str, Any], team_code: str, limit: int = 8) -> dict[str, Any]:
    if not pbp:
        return {}
    plays: list[dict[str, Any]] = []
    for quarter, row in _pbp_rows(pbp):
        ptype = (row.get("PLAYTYPE") or "").strip()
        if ptype not in PBP_INTERESTING:
            continue
        code = clean_code(row.get("CODETEAM"))
        text = _play_text(row)
        if not text:
            continue
        score = None
        if row.get("POINTS_A") is not None:
            score = f"{row.get('POINTS_A')}-{row.get('POINTS_B')}"
        plays.append(
            {
                "quarter": quarter,
                "clock": (row.get("MARKERTIME") or "").strip() or None,
                "team": code or None,
                "is_team": code == team_code if code else None,
                "type": ptype,
                "scoring": ptype in PBP_SCORING,
                "text": text,
                "score": score,
            }
        )
    plays.reverse()  # newest first
    return {
        "quarter": to_int(pbp.get("ActualQuarter")),
        "plays": plays[:limit],
        "last_play": plays[0]["text"] if plays else None,
    }


# The play types the card's Plays view shows, by what they are.
PLAY_KINDS = {
    "2FGM": "fg2",
    "3FGM": "fg3",
    "2FGA": "miss2",
    "3FGA": "miss3",
    "FTM": "ft",
    "FTA": "ft",
    "O": "oreb",
    "D": "dreb",
    "TO": "turnover",
    "ST": "steal",
    "FV": "block",
    "CM": "foul",
    "OF": "offensive_foul",
    "CMU": "unsportsmanlike",
    "CMU_DI": "disruptive",
    "CMT": "technical",
    "CMTI": "technical",
    "CMT1": "technical",
    "CMT2": "technical",
    "CMD": "disqualifying",
    "C": "coach_technical",
    "B": "bench_technical",
    "TOUT": "timeout",
    "TOUT_TV": "tv_timeout",
    "CCH": "challenge",
}
_FOUL_KINDS = {"foul", "offensive_foul", "unsportsmanlike", "disruptive", "technical", "disqualifying"}
PLAYS_ON_SENSOR = 15
# How far apart (rows, seconds) two rows of one play can be: an assist is often logged a few seconds late.
_JOIN_ROWS, _JOIN_SECONDS = 6, 8
_TOTAL_POINTS = re.compile(r"([0-9]+)\s*pt\)")


def game_plays(pbp: dict[str, Any] | None, quarter: int | None = None) -> list[dict[str, Any]]:
    """A quarter's plays (the latest one by default), newest first, related rows joined.

    An assist goes with its basket, a drawn foul with the foul, a steal with the
    turnover, a block with the shot, and a trip's free throws are one play. Each is
    {"n", "q", "clock", "home", "who", "kind", "with", "made", "of", "total", "score"};
    home is None for a play of neither team (a TV timeout), score is [home, away].
    """
    rows = numbered_periods(pbp_rows(pbp))
    if not rows:
        return []
    wanted = quarter or rows[-1][0]
    home_code = clean_code((pbp or {}).get("CodeTeamA"))
    plays: list[dict[str, Any]] = []
    # (row index, play) of the latest ones, to join the rows that belong to them.
    recent: list[tuple[int, dict[str, Any]]] = []
    drawn: list[tuple[int, int, bool, str]] = []  # drawn fouls logged before their foul

    def near(index: int, at: int, kinds: set[str], home: bool | None) -> dict[str, Any] | None:
        """The latest play of these kinds, close by and still on its own."""
        close = [p for i, p in recent if index - i <= _JOIN_ROWS and abs(int(p["_at"]) - at) <= _JOIN_SECONDS]
        fits = [p for p in close if p["kind"] in kinds and p["home"] is home and p["with"] is None]
        return fits[-1] if fits else None

    index = 0
    for q, row in rows:
        ptype = (row.get("PLAYTYPE") or "").strip()
        if q != wanted or ptype in ("IN", "OUT"):
            continue
        index += 1
        code = clean_code(row.get("CODETEAM"))
        home = (code == home_code) if code else None
        who = pretty_name(row.get("PLAYER")) or None
        at = clock_seconds(row.get("MARKERTIME"))
        if at is None:
            continue
        other = None if home is None else not home
        if ptype == "AS" and who:
            if p := near(index, at, {"fg2", "fg3"}, home):
                p["with"] = who
            continue
        if ptype == "ST" and who and (p := near(index, at, {"turnover"}, other)):
            p["with"] = who
            continue
        if ptype == "FV" and who and (p := near(index, at, {"miss2", "miss3"}, other)):
            p["with"] = who
            continue
        if ptype == "RV":
            if who and (p := near(index, at, _FOUL_KINDS, other)):
                p["with"] = who
            elif who and home is not None:
                drawn.append((index, at, home, who))
            continue
        kind = PLAY_KINDS.get(ptype)
        if kind is None:
            continue
        a, b = to_int(row.get("POINTS_A")), to_int(row.get("POINTS_B"))
        score = [a, b] if a is not None and b is not None else None
        points = _TOTAL_POINTS.search(row.get("PLAYINFO") or "")
        total = int(points.group(1)) if points else None
        if kind == "ft":
            made = int(ptype == "FTM")
            last = next((p for i, p in reversed(recent) if index - i <= _JOIN_ROWS), None)
            if (
                last
                and last["kind"] == "ft"
                and last["who"] == who
                and last["_at"] == at
                and last["home"] is home
            ):
                last["made"] += made
                last["of"] += 1
                last["total"] = total if total is not None else last["total"]
                last["score"] = score or last["score"]
                recent.append((index, last))
                continue
        play = {
            "n": to_int(row.get("NUMBEROFPLAY")),
            "q": q,
            "clock": f"{at // 60:02d}:{at % 60:02d}",
            "home": home,
            "who": who,
            "kind": kind,
            "with": None,
            "total": total if kind in ("fg2", "fg3", "ft") else None,
            "score": score if kind in ("fg2", "fg3", "ft") else None,
            "_at": at,
        }
        if kind == "ft":
            play.update(made=made, of=1)
        if kind in _FOUL_KINDS:
            for d in reversed(drawn):
                if index - d[0] <= _JOIN_ROWS and d[2] is other and abs(d[1] - at) <= 2:
                    play["with"] = d[3]
                    drawn.remove(d)
                    break
        plays.append(play)
        recent.append((index, play))
    for p in plays:
        del p["_at"]
    plays.reverse()
    return plays


SCORING_POINTS = {"FTM": 1, "2FGM": 2, "3FGM": 3}
SCORING_KIND = {"FTM": "free_throw", "2FGM": "two_pointer", "3FGM": "three_pointer"}


def _pbp_rows(pbp: dict[str, Any]) -> Iterator[tuple[int, dict[str, Any]]]:
    """(quarter, row) for every play, oldest first; ForthQuarter/FourthQuarter read once."""
    fourth_done = False
    for key, quarter in PBP_QUARTER_KEYS:
        rows = pbp.get(key) or []
        if quarter == 4:
            if fourth_done or not rows:
                continue
            fourth_done = True
        for row in rows:
            yield quarter, row


def scoring_plays(pbp: dict[str, Any], team_code: str) -> list[dict[str, Any]]:
    """Every made basket in the play-by-play, oldest first.

    `seq` is the feed's play number, which only grows during a game, so the
    coordinator can tell which baskets are new since its last update.
    """
    if not pbp:
        return []
    team_code = clean_code(team_code)
    team_is_a = clean_code(pbp.get("CodeTeamA")) == team_code
    plays = []
    for quarter, row in _pbp_rows(pbp):
        ptype = (row.get("PLAYTYPE") or "").strip()
        if ptype not in SCORING_POINTS:
            continue
        seq = to_int(row.get("NUMBEROFPLAY"))
        if seq is None:
            continue
        a, b = to_int(row.get("POINTS_A")), to_int(row.get("POINTS_B"))
        plays.append(
            {
                "seq": seq,
                "quarter": quarter,
                "clock": (row.get("MARKERTIME") or "").strip() or None,
                "side": "team" if clean_code(row.get("CODETEAM")) == team_code else "opponent",
                "type": SCORING_KIND[ptype],
                "points": SCORING_POINTS[ptype],
                "player": pretty_name(row.get("PLAYER")) or None,
                "player_code": player_code(row.get("PLAYER_ID")),
                "team_score": a if team_is_a else b,
                "opponent_score": b if team_is_a else a,
            }
        )
    plays.sort(key=lambda p: (p["quarter"], p["seq"]))
    return plays


# ------------------------------------------------------------ team summary


def streak(played_games: list[dict[str, Any]], team_code: str) -> str | None:
    """'W4' / 'L2' from the run of results ending with the latest game."""
    results = [summarize_game(g, team_code).get("won") for g in played_games if g.get("played")]
    results = [r for r in results if r is not None]
    if not results:
        return None
    last = results[-1]
    count = 0
    for result in reversed(results):
        if result != last:
            break
        count += 1
    return f"{'W' if last else 'L'}{count}"


def games_behind(rows: list[dict[str, Any]], team_code: str, spot: int) -> float | None:
    """Games behind the team in `spot` (0 when at or above it)."""
    me = next((r for r in rows if r["code"] == clean_code(team_code)), None)
    target = next((r for r in rows if r["position"] == spot), None)
    if not me or not target or me["position"] is None:
        return None
    if me["position"] <= spot:
        return 0.0
    gap = ((target["wins"] - me["wins"]) + (me["losses"] - target["losses"])) / 2
    return float(max(gap, 0.0))


def result_text(summary: dict[str, Any] | None) -> str | None:
    """'W 104-79 vs HTA' / 'W 97-95 @ TEL' from summarize_game()."""
    if not summary or summary.get("team_score") is None:
        return None
    where = "vs" if summary["homeaway"] == "home" else "@"
    letter = "W" if summary.get("won") else "L"
    return f"{letter} {summary['team_score']}-{summary['opponent_score']} {where} {shown_code(summary['opponent_abbr'])}"


def _play_text(row: dict[str, Any]) -> str | None:
    info = (row.get("PLAYINFO") or "").strip()
    player = pretty_name(row.get("PLAYER"))
    ptype = (row.get("PLAYTYPE") or "").strip()
    if ptype in ("BP", "EP", "EG"):
        return info or None
    if ptype == "TOUT_TV":
        return "TV timeout"
    if ptype == "TOUT":
        return f"Timeout {pretty_name(row.get('TEAM')) or ''}".strip()
    # "Two Pointer (4/5 -  11 pt)" -> "Two Pointer (11 pt)"
    if "(" in info and "pt)" in info:
        base = info.split("(")[0].strip()
        pts = info.split("-")[-1].replace(")", "").strip()
        info = f"{base} ({' '.join(pts.split())})"
    elif "(" in info:
        info = info.split("(")[0].strip()
    if player and info:
        return f"{player}: {info}"
    return info or player or None


# -------------------------------------------------------------------- shots


def parse_shots(points: dict[str, Any], team_code: str) -> dict[str, Any] | None:
    """Field-goal attempts for both sides as compact [x, y, made, value] rows.

    Coordinates are in centimetres with the basket at (0, 0); y grows away
    from the baseline. Free throws are left out.
    """
    rows = (points or {}).get("Rows") or []
    if not rows:
        return None
    out: dict[str, list[list[int]]] = {"team": [], "opponent": []}
    for row in rows:
        action = (row.get("ID_ACTION") or "").strip()
        if action not in ("2FGM", "2FGA", "3FGM", "3FGA"):
            continue
        x, y = to_int(row.get("COORD_X")), to_int(row.get("COORD_Y"))
        if x is None or y is None:
            continue
        side = "team" if clean_code(row.get("TEAM")) == team_code else "opponent"
        out[side].append([x, y, 1 if action.endswith("M") else 0, int(action[0])])
    return out


# ------------------------------------------------------------- season stats


def parse_team_stats(payload: dict[str, Any]) -> dict[str, Any]:
    avg = payload.get("averagePerGame") or {}
    acc = payload.get("accumulated") or {}
    if not avg:
        return {}

    def r(v: Any) -> float | None:
        return round(v, 1) if isinstance(v, (int, float)) else None

    return {
        "games_played": to_int(avg.get("gamesPlayed")),
        "points": r(avg.get("points")),
        "rebounds": r(avg.get("totalRebounds")),
        "offensive_rebounds": r(avg.get("offensiveRebounds")),
        "defensive_rebounds": r(avg.get("defensiveRebounds")),
        "assists": r(avg.get("assistances")),
        "steals": r(avg.get("steals")),
        "turnovers": r(avg.get("turnovers")),
        "blocks": r(avg.get("blocksFavour")),
        "fouls": r(avg.get("foulsCommited")),
        "fouls_drawn": r(avg.get("foulsReceived")),
        "ftm": r(avg.get("freeThrowsMade")),
        "fta": r(avg.get("freeThrowsAttempted")),
        "pir": r(avg.get("valuation")),
        "fg2_pct": _pct(acc.get("fieldGoalsMade2"), acc.get("fieldGoalsAttempted2")),
        "fg3_pct": _pct(acc.get("fieldGoalsMade3"), acc.get("fieldGoalsAttempted3")),
        "ft_pct": _pct(acc.get("freeThrowsMade"), acc.get("freeThrowsAttempted")),
        "total_points": to_int(acc.get("points")),
    }


LEADER_CATEGORIES = ("points", "rebounds", "assists", "pir", "steals", "blocks")


def parse_leaders(payload: dict[str, Any], team_code: str, top: int = 5) -> dict[str, Any]:
    """League top-N per category plus every ranking of the team's players."""
    league: dict[str, list[dict[str, Any]]] = {}
    team: list[dict[str, Any]] = []
    for cat in LEADER_CATEGORIES:
        rows = payload.get(cat) or []
        league[cat] = [_leader_row(r) for r in rows[:top]]
        for row in rows:
            details = row.get("details") or {}
            if clean_code((details.get("team") or {}).get("code")) == team_code:
                rank = to_int(row.get("rank"))
                if rank is not None and rank <= 20:
                    team.append({**_leader_row(row), "category": cat})
    team.sort(key=lambda r: (r["rank"], LEADER_CATEGORIES.index(r["category"])))
    return {"league": league, "team": team}


def _leader_row(row: dict[str, Any]) -> dict[str, Any]:
    details = row.get("details") or {}
    avg = row.get("average")
    return {
        "rank": to_int(row.get("rank")),
        "code": player_code(details.get("code")),
        "name": pretty_name(details.get("name")),
        "team": clean_code((details.get("team") or {}).get("code")),
        "value": round(avg, 1) if isinstance(avg, (int, float)) else None,
        "games": to_int(row.get("gamesPlayed")),
        "image": safe_image(details.get("imageUrl")),
    }


# -------------------------------------------------------- game attributes


def summarize_game(game: dict[str, Any], team_code: str) -> dict[str, Any]:
    """Small dict describing a game from the team's point of view."""
    home = clean_code(club_of(game.get("local")).get("code")) == team_code
    us, them = (game.get("local"), game.get("road")) if home else (game.get("road"), game.get("local"))
    start = game_start(game)
    out = {
        "game_code": game.get("gameCode"),
        "round": game.get("round"),
        "date": start.isoformat() if start else None,
        "homeaway": "home" if home else "away",
        "opponent_abbr": clean_code(club_of(them).get("code")),
        "opponent_name": short_name(club_of(them)),
        "opponent_logo": safe_image((club_of(them).get("images") or {}).get("crest")),
        "venue": (game.get("venue") or {}).get("name"),
    }
    if game.get("played"):
        ts, os_ = to_int((us or {}).get("score")), to_int((them or {}).get("score"))
        out.update({"team_score": ts, "opponent_score": os_, "won": (ts or 0) > (os_ or 0)})
    return out


def build_game_attributes(
    *,
    game: dict[str, Any] | None,
    state: str,
    team_code: str,
    competition_name: str,
    season_code: str,
    now: datetime,
    header: dict[str, Any] | None = None,
    box: dict[str, Any] | None = None,
    pbp: dict[str, Any] | None = None,
    standings: dict[str, dict[str, Any]] | None = None,
    prev_game: dict[str, Any] | None = None,
    next_game: dict[str, Any] | None = None,
    shots: dict[str, Any] | None = None,
    tz: tzinfo | None = None,
) -> dict[str, Any]:
    """Attributes compatible with ha-teamtracker, plus EuroLeague extras."""
    standings = standings or {}
    attrs: dict[str, Any] = {
        "sport": "basketball",
        "league": competition_name.upper(),
        "league_logo": None,
        "season": season_code,
        "api_message": None,
        "last_update": now.isoformat(),
    }
    if not game or state == STATE_NOT_FOUND:
        attrs["api_message"] = "No game found for this team in the current season"
        return attrs

    local, road = game.get("local") or {}, game.get("road") or {}
    is_home = clean_code(club_of(local).get("code")) == team_code
    us, them = (local, road) if is_home else (road, local)
    us_club, them_club = club_of(us), club_of(them)
    us_code, them_code = clean_code(us_club.get("code")), clean_code(them_club.get("code"))
    start = game_start(game)
    venue = game.get("venue") or {}

    def record(code: str) -> str | None:
        row = standings.get(code)
        return f"{row['wins']}-{row['losses']}" if row else None

    attrs.update(
        {
            "event_name": f"{short_name(club_of(road))} @ {short_name(club_of(local))}",
            "date": start.isoformat() if start else None,
            "kickoff_in": humanize_delta(start, now, tz) if start else None,
            "venue": venue.get("name"),
            "location": venue.get("address"),
            "tv_network": None,
            "odds": None,
            "overunder": None,
            "team_abbr": us_code,
            "team_id": us_code,
            "team_name": short_name(us_club),
            "team_long_name": us_club.get("name"),
            "team_record": record(us_code),
            "team_rank": None,
            "team_position": (standings.get(us_code) or {}).get("position"),
            "team_homeaway": "home" if is_home else "away",
            "team_logo": safe_image((us_club.get("images") or {}).get("crest")),
            "team_colors": [team_color(us_code) or "#444444", "#FFFFFF"],
            "team_form": (standings.get(us_code) or {}).get("last5"),
            "team_score": None,
            "team_win_probability": None,
            "team_winner": None,
            "team_timeouts": None,
            "team_fouls": None,
            "opponent_abbr": them_code,
            "opponent_id": them_code,
            "opponent_name": short_name(them_club),
            "opponent_long_name": them_club.get("name"),
            "opponent_record": record(them_code),
            "opponent_rank": None,
            "opponent_position": (standings.get(them_code) or {}).get("position"),
            "opponent_homeaway": "away" if is_home else "home",
            "opponent_logo": safe_image((them_club.get("images") or {}).get("crest")),
            "opponent_colors": [team_color(them_code) or "#444444", "#FFFFFF"],
            "opponent_form": (standings.get(them_code) or {}).get("last5"),
            "opponent_score": None,
            "opponent_win_probability": None,
            "opponent_winner": None,
            "opponent_timeouts": None,
            "opponent_fouls": None,
            "quarter": None,
            "clock": None,
            "possession": None,
            "last_play": None,
            "competition": competition_name,
            "round": game.get("round"),
            "round_name": game.get("roundName"),
            "phase": (game.get("phaseType") or {}).get("name"),
            "game_code": game.get("gameCode"),
            "attendance": None,
            "capacity": to_int(venue.get("capacity")),
            "quarter_scores": None,
            "top_players": None,
            "box_score": None,
            "game_stats": None,
            "play_by_play": None,
            "plays": None,
            "shots": None,
            "coach": None,
            "previous_game": prev_game,
            "next_game": next_game,
        }
    )

    if state == STATE_PRE:
        return attrs

    # Scores: live header first (freshest), then the schedule.
    header = header or {}
    header_home_is_a = clean_code(header.get("CodeTeamA")) == clean_code(club_of(local).get("code"))
    if header:
        a, b = to_int(header.get("ScoreA")), to_int(header.get("ScoreB"))
        home_s, away_s = (a, b) if header_home_is_a else (b, a)
    else:
        home_s, away_s = to_int(local.get("score")), to_int(road.get("score"))
    if home_s is None and game.get("played"):
        home_s, away_s = to_int(local.get("score")), to_int(road.get("score"))
    attrs["team_score"], attrs["opponent_score"] = (home_s, away_s) if is_home else (away_s, home_s)

    a_side_is_us = clean_code(header.get("CodeTeamA")) == us_code if header else True
    if header:
        fa, fb = to_int(header.get("FoultsA")), to_int(header.get("FoultsB"))
        ta, tb = to_int(header.get("TimeoutsA")), to_int(header.get("TimeoutsB"))
        attrs["team_fouls"], attrs["opponent_fouls"] = (fa, fb) if a_side_is_us else (fb, fa)
        attrs["team_timeouts"], attrs["opponent_timeouts"] = (ta, tb) if a_side_is_us else (tb, ta)
        attrs["attendance"] = to_int(header.get("Capacity"))  # the live feed puts attendance here

    team_names = tuple(n.upper() for n in (us_club.get("name"), us_club.get("abbreviatedName")) if n)
    if box:
        parsed = parse_boxscore(box, us_code, team_names)
        attrs.update({k: v for k, v in parsed.items() if v})
        attrs["attendance"] = to_int(box.get("Attendance")) or attrs["attendance"]
    if not attrs.get("quarter_scores") and header:
        attrs["quarter_scores"] = _quarters_from_header(header, a_side_is_us)
    if not attrs.get("quarter_scores") and state == STATE_POST:
        # The schedule's partials are only trusted once the game is over.
        attrs["quarter_scores"] = _quarters_from_schedule(us, them)

    if shots:
        attrs["shots"] = parse_shots(shots, us_code)

    if pbp:
        parsed_pbp = parse_play_by_play(pbp, us_code)
        attrs["play_by_play"] = parsed_pbp.get("plays")
        attrs["last_play"] = parsed_pbp.get("last_play")
        # The latest quarter's latest plays, for the card; it asks for the rest when needed.
        attrs["plays"] = game_plays(pbp)[:PLAYS_ON_SENSOR]
        if state == STATE_IN:
            attrs["quarter"] = parsed_pbp.get("quarter")

    if state == STATE_IN:
        q = to_int(header.get("Quarter")) or attrs.get("quarter")
        attrs["quarter"] = q
        attrs["clock"] = clock_label(q, header.get("RemainingPartialTime"))
    elif state == STATE_POST:
        ts, os_ = attrs["team_score"] or 0, attrs["opponent_score"] or 0
        attrs["team_winner"] = ts > os_
        attrs["opponent_winner"] = os_ > ts
        quarters = (attrs.get("quarter_scores") or {}).get("team") or []
        attrs["clock"] = "Final/OT" if len(quarters) > 4 else "Final"
        attrs["quarter"] = len(quarters) or 4
    return attrs


def clock_label(quarter: int | None, clock: Any) -> str | None:
    """'Q3 04:12', 'OT 01:30', or just the period when there's no clock."""
    clock = (clock or "").strip() if isinstance(clock, str) else None
    label = "OT" if quarter and quarter > 4 else f"Q{quarter}" if quarter else ""
    return f"{label} {clock}".strip() if clock else label or None


def round_live(header: dict[str, Any], home: str, state: str) -> dict[str, Any] | None:
    """A started game's score and clock from its live header, for the Round tab."""
    a, b = to_int(header.get("ScoreA")), to_int(header.get("ScoreB"))
    if a is None or b is None:
        return None
    a_is_home = clean_code(header.get("CodeTeamA")) == home or not header.get("CodeTeamA")
    home_s, away_s = (a, b) if a_is_home else (b, a)
    if state == STATE_POST:
        overtime = any(to_int(header.get(k)) for k in ("ScoreExtraTimeA", "ScoreExtraTimeB"))
        return {
            "home_score": home_s,
            "away_score": away_s,
            "clock": "Final/OT" if overtime else "Final",
            "final": True,
        }
    q = to_int(header.get("Quarter"))
    return {
        "home_score": home_s,
        "away_score": away_s,
        "clock": clock_label(q, header.get("RemainingPartialTime")),
        "final": False,
    }


def _quarters_from_header(header: dict[str, Any], a_side_is_us: bool) -> dict[str, list[int]] | None:
    """Per-quarter points from the live header's cumulative quarter scores.

    Finished quarters come from the cumulative values; the quarter in play is
    the current score minus the last finished cumulative value.
    """

    def side(letter: str) -> list[int]:
        score = to_int(header.get(f"Score{letter}")) or 0
        cums = [to_int(header.get(f"ScoreQuarter{q}{letter}")) or 0 for q in range(1, 5)]
        extra = to_int(header.get(f"ScoreExtraTime{letter}")) or 0
        out, prev = [], 0
        for cum in cums:
            if cum <= 0 or cum < prev:
                break
            out.append(cum - prev)
            prev = cum
        if extra > prev:
            out.append(extra - prev)
            prev = extra
        if score > prev:
            out.append(score - prev)
        return out

    a, b = side("A"), side("B")
    if not a and not b:
        return None
    # Both sides show the same number of quarters.
    n = max(len(a), len(b))
    a += [0] * (n - len(a))
    b += [0] * (n - len(b))
    return {"team": a, "opponent": b} if a_side_is_us else {"team": b, "opponent": a}


def _quarters_from_schedule(us: dict[str, Any], them: dict[str, Any]) -> dict[str, list[int]] | None:
    def q(side: dict[str, Any] | None) -> list[int]:
        parts = (side or {}).get("partials") or {}
        values = [to_int(parts.get(f"partials{i}")) for i in range(1, 5)]
        extra = parts.get("extraPeriods") or {}
        values += [to_int(v) for _, v in sorted(extra.items())]
        return [v for v in values if v is not None]

    t, o = q(us), q(them)
    return {"team": t, "opponent": o} if t or o else None


# ---------------------------------------------------------- v0.3.0 extras

# Season stats ranked across the league: attribute key -> (API field, lower is better).
RANK_STATS: dict[str, tuple[str, bool]] = {
    "points": ("pointsScored", False),
    "rebounds": ("totalRebounds", False),
    "assists": ("assists", False),
    "steals": ("steals", False),
    "turnovers": ("turnovers", True),
    "blocks": ("blocks", False),
    "pir": ("pir", False),
    "fg2_pct": ("twoPointersPercentage", False),
    "fg3_pct": ("threePointersPercentage", False),
    "ft_pct": ("freeThrowsPercentage", False),
    "fta": ("freeThrowsAttempted", False),
    "fouls": ("foulsCommited", True),
    "fouls_drawn": ("foulsDrawn", False),
}


def _num(value: Any) -> float | None:
    """60.2, '60.2', '60.2%' -> 60.2."""
    if isinstance(value, (int, float)):
        return float(value)
    return to_float(str(value or "").replace("%", ""))


def _rows_of(payload: Any) -> list[dict[str, Any]]:
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in ("teams", "players", "data", "rows"):
            rows = payload.get(key)
            if isinstance(rows, list):
                return rows
    return []


def parse_league_ranks(payload: Any, team_code: str) -> dict[str, dict[str, Any]]:
    """Where the team ranks in each season average among all clubs.

    Each stat gives the team's value, its rank (1 = best), and the league's
    worst, best and average, so the card can draw a worst-to-best bar.
    """
    rows = _rows_of(payload)
    out: dict[str, dict[str, Any]] = {}
    for key, (field_name, lower_better) in RANK_STATS.items():
        values = []
        for row in rows:
            code = clean_code((row.get("team") or {}).get("code") or row.get("teamCode"))
            value = _num(row.get(field_name))
            if code and value is not None:
                values.append((code, value))
        mine = next((v for c, v in values if c == team_code), None)
        if mine is None or len(values) < 2:
            continue
        nums = [v for _, v in values]
        better = sum(1 for v in nums if (v < mine if lower_better else v > mine))
        out[key] = {
            "value": round(mine, 1),
            "rank": better + 1,
            "teams": len(nums),
            "worst": round(max(nums) if lower_better else min(nums), 1),
            "best": round(min(nums) if lower_better else max(nums), 1),
            "average": round(sum(nums) / len(nums), 1),
            "lower_is_better": lower_better,
        }
    return out


def _points_per_game(all_games: list[dict[str, Any]]) -> dict[str, tuple[float, float]]:
    """Every club's points scored and allowed per game, from the schedule (overtime counts)."""
    totals: dict[str, list[int]] = {}
    for game in all_games:
        if not game.get("played"):
            continue
        local, road = game.get("local") or {}, game.get("road") or {}
        ls, rs = to_int(local.get("score")), to_int(road.get("score"))
        if ls is None or rs is None:
            continue
        for side, scored, allowed in ((local, ls, rs), (road, rs, ls)):
            code = clean_code(club_of(side).get("code"))
            if not code:
                continue
            t = totals.setdefault(code, [0, 0, 0])
            t[0] += scored
            t[1] += allowed
            t[2] += 1
    return {c: (s / n, a / n) for c, (s, a, n) in totals.items() if n}


def attack_defence(all_games: list[dict[str, Any]], team_code: str) -> dict[str, Any] | None:
    """Points scored and allowed per game, ranked against every club.

    Worked out from the schedule so overtime counts (the standings leave it out).
    """
    avg = _points_per_game(all_games)
    if team_code not in avg or len(avg) < 2:
        return None
    scored, allowed = avg[team_code]
    league = sum(s for s, _ in avg.values()) / len(avg)
    return {
        "scored": round(scored, 1),
        "allowed": round(allowed, 1),
        "net": round(scored - allowed, 1),
        "scored_rank": 1 + sum(1 for s, _ in avg.values() if s > scored),
        "allowed_rank": 1 + sum(1 for _, a in avg.values() if a < allowed),
        "league_average": round(league, 1),
        "teams": len(avg),
    }


# The Stats boxes: every figure as the API gives it, from one of its three team
# tables ("t" traditional, "a" advanced, "o" opponents). key: (table, field, lower is better)
BOX_STATS: dict[str, tuple[str, str, bool]] = {
    # Summary
    "points": ("t", "pointsScored", False),
    "allowed": ("o", "pointsScored", True),
    "assists": ("t", "assists", False),
    "ast_to": ("a", "assistsToTurnoversRatio", False),
    "pir": ("t", "pir", False),
    # Offence
    "fg2m": ("t", "twoPointersMade", False),
    "fg2a": ("t", "twoPointersAttempted", False),
    "fg2_pct": ("t", "twoPointersPercentage", False),
    "fg3m": ("t", "threePointersMade", False),
    "fg3a": ("t", "threePointersAttempted", False),
    "fg3_pct": ("t", "threePointersPercentage", False),
    "ftm": ("t", "freeThrowsMade", False),
    "fta": ("t", "freeThrowsAttempted", False),
    "ft_pct": ("t", "freeThrowsPercentage", False),
    "efg_pct": ("a", "effectiveFieldGoalPercentage", False),
    "ts_pct": ("a", "trueShootingPercentage", False),
    # Rebounds
    "oreb": ("t", "offensiveRebounds", False),
    "dreb": ("t", "defensiveRebounds", False),
    "rebounds": ("t", "totalRebounds", False),
    "oreb_pct": ("a", "offensiveReboundsPercentage", False),
    "dreb_pct": ("a", "defensiveReboundsPercentage", False),
    "reb_pct": ("a", "reboundsPercentage", False),
    # Defence
    "steals": ("t", "steals", False),
    "blocks": ("t", "blocks", False),
    "forced_turnovers": ("o", "turnovers", False),
    "opp_fg2_pct": ("o", "twoPointersPercentage", True),
    "opp_fg3_pct": ("o", "threePointersPercentage", True),
    # Other
    "turnovers": ("t", "turnovers", True),
    "tov_ratio": ("a", "turnoversRatio", True),
    "ast_ratio": ("a", "assistsRatio", False),
    "fouls": ("t", "foulsCommited", True),
    "fouls_drawn": ("t", "foulsDrawn", False),
    "blocks_against": ("t", "blocksAgainst", True),
}


def league_table(traditional: Any, advanced: Any = None, opponents: Any = None) -> dict[str, Any]:
    """Every club's season figures, straight from the API's three team tables.

    Only the numbers: the card ranks them for the Stats boxes and the Vs tab,
    and takes the names, crests and positions from the standings sensor. A
    figure a table doesn't have (an older season, the EuroCup) is left out.
    """
    tables = {"t": _rows_of(traditional), "a": _rows_of(advanced), "o": _rows_of(opponents)}
    by_code: dict[str, dict[str, dict[str, Any]]] = {}
    for name, rows in tables.items():
        for row in rows:
            code = clean_code((row.get("team") or {}).get("code") or row.get("teamCode"))
            if code:
                by_code.setdefault(code, {})[name] = row
    clubs: dict[str, dict[str, float]] = {}
    for code, club_rows in by_code.items():
        values = {}
        for key, (table, field_name, _) in BOX_STATS.items():
            value = _num((club_rows.get(table) or {}).get(field_name))
            if value is not None:
                values[key] = round(value, 1)
        if values:
            clubs[code] = values
    if len(clubs) < 2:
        return {}
    return {
        "clubs": clubs,
        "lower_is_better": [key for key, (_, _, lower) in BOX_STATS.items() if lower],
        # The clubs we know a colour for, so the Vs tab shows each side in its own.
        "colors": {code: color for code in clubs if (color := team_color(code))},
    }


def team_place(rows: list[dict[str, Any]], team_code: str) -> dict[str, Any] | None:
    """The team's place and record in one round's table (its group's, in a grouped competition)."""
    row = next((r for r in rows if r.get("code") == team_code), None)
    if not row or row.get("position") is None:
        return None
    return {"position": row["position"], "wins": row.get("wins"), "losses": row.get("losses")}


def season_form(played_games: list[dict[str, Any]], team_code: str) -> list[dict[str, Any]]:
    """Every played game, oldest first, with the point margin."""
    out = []
    for game in played_games:
        s = summarize_game(game, team_code)
        if s.get("team_score") is None:
            continue
        out.append(
            {
                "round": s["round"],
                "date": s["date"],
                "opponent_abbr": s["opponent_abbr"],
                "homeaway": s["homeaway"],
                "team_score": s["team_score"],
                "opponent_score": s["opponent_score"],
                "margin": s["team_score"] - (s["opponent_score"] or 0),
            }
        )
    return out


SHOT_ZONES = ("rim", "paint", "mid_range", "corner_three", "above_break_three")


def shot_zone(x: int, y: int, value: int) -> str:
    """Court zone of a shot; coordinates in cm with the basket at (0, 0)."""
    if value == 3:
        return "corner_three" if abs(x) > 660 and y < 141.5 else "above_break_three"
    if (x * x + y * y) ** 0.5 < 125:
        return "rim"
    if abs(x) <= 245 and y <= 423:
        return "paint"
    return "mid_range"


def zone_counts(points: dict[str, Any], team_code: str) -> dict[str, list[int]]:
    """Made and attempted field goals per zone for one game."""
    counts = {z: [0, 0] for z in SHOT_ZONES}
    for x, y, made, value in (parse_shots(points, team_code) or {}).get("team", []):
        zone = counts[shot_zone(x, y, value)]
        zone[0] += made
        zone[1] += 1
    return counts


def valid_zone_counts(counts: Any) -> dict[str, list[int]] | None:
    """One game's saved zone counts, if they have the shape zone_counts makes; else None.

    The zones file is read back from disk, so anything in it is checked before use.
    """
    if not isinstance(counts, dict):
        return None
    clean: dict[str, list[int]] = {}
    for zone in SHOT_ZONES:
        pair = counts.get(zone, [0, 0])
        if (
            not isinstance(pair, list)
            or len(pair) != 2
            or not all(isinstance(n, int) and not isinstance(n, bool) and 0 <= n <= 1000 for n in pair)
            or pair[0] > pair[1]
        ):
            return None
        clean[zone] = [pair[0], pair[1]]
    return clean


def merge_zones(per_game: list[dict[str, list[int]]]) -> dict[str, Any] | None:
    """Season totals per zone, with percentage and points per shot."""
    if not per_game:
        return None
    zones: dict[str, dict[str, Any]] = {}
    made_all = att_all = 0
    for zone in SHOT_ZONES:
        made = sum(g.get(zone, [0, 0])[0] for g in per_game)
        att = sum(g.get(zone, [0, 0])[1] for g in per_game)
        made_all += made
        att_all += att
        value = 3 if zone.endswith("three") else 2
        zones[zone] = {
            "made": made,
            "attempts": att,
            "pct": round(100 * made / att, 1) if att else None,
            "points_per_shot": round(value * made / att, 2) if att else None,
        }
    if not att_all:
        return None
    return {
        "games": len(per_game),
        "made": made_all,
        "attempts": att_all,
        "pct": round(100 * made_all / att_all, 1),
        "zones": zones,
    }


def parse_evolution(evo: dict[str, Any], team_is_home: bool) -> dict[str, Any] | None:
    """Score after every minute for both sides ("Evolution" feed).

    PointsList is [home, away]; minute 0 is the tip-off.
    """
    lists = (evo or {}).get("PointsList") or []
    if len(lists) != 2 or not lists[0]:
        return None
    home = [to_int(v) or 0 for v in lists[0]]
    away = [to_int(v) or 0 for v in lists[1]]
    n = min(len(home), len(away))
    home, away = home[:n], away[:n]
    team, opp = (home, away) if team_is_home else (away, home)
    diffs = [t - o for t, o in zip(team, opp, strict=True)]
    best = max(diffs) if diffs else 0
    worst = min(diffs) if diffs else 0
    return {
        "team": team,
        "opponent": opp,
        "largest_lead": max(best, 0),
        "largest_lead_minute": diffs.index(best) if best > 0 else None,
        "largest_deficit": max(-worst, 0),
        "largest_deficit_minute": diffs.index(worst) if worst < 0 else None,
    }


def head_to_head(
    games: list[dict[str, Any]],
    team_code: str,
    opponent_code: str,
    *,
    limit: int = 5,
) -> dict[str, Any] | None:
    """The latest played meetings with one opponent, newest first."""
    meetings = []
    for game in games:
        codes = {
            clean_code(club_of(game.get("local")).get("code")),
            clean_code(club_of(game.get("road")).get("code")),
        }
        if not game.get("played") or codes != {team_code, opponent_code}:
            continue
        s = summarize_game(game, team_code)
        if s.get("team_score") is None:
            continue
        meetings.append(
            {
                "date": s["date"],
                "season": (game.get("season") or {}).get("code"),
                "round": s["round"],
                "homeaway": s["homeaway"],
                "team_score": s["team_score"],
                "opponent_score": s["opponent_score"],
                "won": s["won"],
            }
        )
    if not meetings:
        return None
    meetings.sort(key=lambda m: m["date"] or "", reverse=True)
    meetings = meetings[:limit]
    wins = sum(1 for m in meetings if m["won"])
    margins = [m["team_score"] - m["opponent_score"] for m in meetings]
    return {
        "opponent_abbr": opponent_code,
        "wins": wins,
        "losses": len(meetings) - wins,
        "average_margin": round(sum(margins) / len(margins), 1),
        "meetings": meetings,
    }


def head_to_head_all(games: list[dict[str, Any]], team_code: str, *, limit: int = 5) -> dict[str, Any]:
    """head_to_head for every club the team has met in these games, by club code."""
    opponents = {
        clean_code(club_of(side).get("code"))
        for game in games
        if game.get("played")
        for side in (game.get("local"), game.get("road"))
    } - {team_code, ""}
    return {code: h for code in sorted(opponents) if (h := head_to_head(games, team_code, code, limit=limit))}


def round_scoreboard(
    all_games: list[dict[str, Any]],
    rounds: list[int] | None = None,
    current: int | None = None,
) -> dict[str, Any]:
    """Every game of the given rounds (all of the season's, by default) for the card's Round tab.

    ``current`` is the round the card opens on.
    """
    crests: dict[str, str] = {}
    by_round: dict[int, list[dict[str, Any]]] = {}
    for game in all_games:
        number = game.get("round")
        if not isinstance(number, int) or (rounds is not None and number not in rounds):
            continue
        local, road = game.get("local") or {}, game.get("road") or {}
        lc, rc = club_of(local), club_of(road)
        for club in (lc, rc):
            crest = safe_image((club.get("images") or {}).get("crest"))
            if crest:
                crests[clean_code(club.get("code"))] = crest
        start = game_start(game)
        played = bool(game.get("played"))
        by_round.setdefault(number, []).append(
            {
                "game_code": game.get("gameCode"),
                "date": start.isoformat() if start else None,
                "home": clean_code(lc.get("code")),
                "away": clean_code(rc.get("code")),
                "home_score": to_int(local.get("score")) if played else None,
                "away_score": to_int(road.get("score")) if played else None,
                "played": played,
            }
        )
    out = []
    for number in sorted(by_round):
        games = by_round[number]
        games.sort(key=lambda g: (g["date"] or "", g["game_code"] or 0))
        out.append({"round": number, "games": games})
    return {"rounds": out, "crests": crests, "current": current}


# ------------------------------------------------------ v0.4.0 postseason

POSTSEASON = ("PI", "PO", "FF")
PLAY_IN_LABELS = {"A": "7th v 8th", "B": "9th v 10th", "C": "for 8th place"}


def phase_code(game: dict[str, Any]) -> str:
    """'RS' (regular season), 'PI' (play-in), 'PO' (playoffs), 'FF' (Final Four)…"""
    return clean_code((game.get("phaseType") or {}).get("code")) or "RS"


def _group(game: dict[str, Any]) -> str:
    """'PLAYOFF A ' -> 'PLAYOFF A' (the API pads some names)."""
    group = game.get("group") or {}
    return " ".join(str(group.get("rawName") or group.get("name") or "").upper().split())


def _codes(game: dict[str, Any]) -> tuple[str, str]:
    return clean_code(club_of(game.get("local")).get("code")), clean_code(
        club_of(game.get("road")).get("code")
    )


def _series_games(games: list[dict[str, Any]], game: dict[str, Any]) -> list[dict[str, Any]]:
    """Every game of the playoff series this game belongs to, oldest first."""
    pair, group, phase = set(_codes(game)), _group(game), phase_code(game)
    out = [g for g in games if phase_code(g) == phase and _group(g) == group and set(_codes(g)) == pair]
    return sorted(
        out, key=lambda g: (game_start(g) or datetime.max.replace(tzinfo=UTC), g.get("gameCode") or 0)
    )


def _winner(game: dict[str, Any]) -> str | None:
    """The game's winner from the score (the API's `winner` field names the season champion)."""
    if not game.get("played"):
        return None
    (hc, ac), hs, as_ = (
        _codes(game),
        to_int((game.get("local") or {}).get("score")),
        to_int((game.get("road") or {}).get("score")),
    )
    if hs is None or as_ is None or hs == as_:
        return None
    return hc if hs > as_ else ac


def game_label(game: dict[str, Any], games: list[dict[str, Any]], fmt: Format = FORMATS["E"]) -> str | None:
    """'Playoffs · Game 3', 'Play-in · 7th v 8th', 'Final Four · Semifinal', 'Quarterfinals · Game 2';
    None in the regular season."""
    phase = phase_code(game)
    group = _group(game)
    if phase in fmt.series and phase != "PO":
        series = _series_games(games, game)
        number = next(
            (i + 1 for i, g in enumerate(series) if g.get("gameCode") == game.get("gameCode")), None
        )
        name = fmt.phase_names.get(phase, phase.title())
        return f"{name} · Game {number}" if number else name
    if phase == "PI":
        letter = group.split()[-1] if group else ""
        sub = PLAY_IN_LABELS.get(letter)
        return f"Play-in · {sub}" if sub else "Play-in"
    if phase == "PO":
        series = _series_games(games, game)
        number = next(
            (i + 1 for i, g in enumerate(series) if g.get("gameCode") == game.get("gameCode")), None
        )
        return f"Playoffs · Game {number}" if number else "Playoffs"
    if phase == "FF":
        if "SEMI" in group:
            return "Final Four · Semifinal"
        if "THIRD" in group:
            return "Final Four · Third place game"
        if "CHAMPIONSHIP" in group or "FINAL" in group:
            return "Final Four · Championship game"
        return "Final Four"
    return None


def series_state(
    games: list[dict[str, Any]], game: dict[str, Any], team_code: str, fmt: Format = FORMATS["E"]
) -> dict[str, Any] | None:
    """Where a playoff series (best-of-five in the EuroLeague, three in the EuroCup) stands, from the team's side."""
    best_of = fmt.series.get(phase_code(game))
    if not best_of:
        return None
    series = _series_games(games, game)
    codes = _codes(game)
    if team_code not in codes:
        return None
    opponent = codes[1] if codes[0] == team_code else codes[0]
    need = best_of // 2 + 1
    wins = losses = 0
    out_games = []
    this = next(
        (i for i, g in enumerate(series) if g.get("gameCode") == game.get("gameCode")), len(series) - 1
    )
    for number, g in enumerate(series, start=1):
        s = summarize_game(g, team_code)
        winner = _winner(g)
        # The series as it stood after this game (later games don't count yet).
        if number - 1 <= this:
            wins += winner == team_code
            losses += winner == opponent
        out_games.append(
            {
                "game_number": number,
                "date": s["date"],
                "homeaway": s["homeaway"],
                "played": bool(g.get("played")),
                "team_score": s.get("team_score"),
                "opponent_score": s.get("opponent_score"),
                "won": s.get("won") if g.get("played") else None,
            }
        )
    if wins >= need:
        status = f"{shown_code(team_code)} win the series {wins}-{losses}"
    elif losses >= need:
        status = f"{shown_code(opponent)} win the series {losses}-{wins}"
    elif wins == losses:
        status = f"Series tied {wins}-{losses}"
    elif wins > losses:
        status = f"{shown_code(team_code)} lead {wins}-{losses}"
    else:
        status = f"{shown_code(opponent)} lead {losses}-{wins}"
    return {
        "group": _group(game),
        "best_of": best_of,
        "game_number": this + 1,
        "wins": wins,
        "opponent_wins": losses,
        "decided": max(wins, losses) >= need,
        "status": status,
        "games": out_games,
    }


def drop_unneeded(
    games: list[dict[str, Any]], team_code: str, fmt: Format = FORMATS["E"]
) -> list[dict[str, Any]]:
    """Leave out 'if necessary' playoff games of a series that is already decided."""
    out = []
    for g in games:
        best_of = fmt.series.get(phase_code(g))
        if not g.get("played") and best_of:
            need = best_of // 2 + 1
            series = _series_games(games, g)
            winners = [_winner(s) for s in series]
            if any(winners.count(code) >= need for code in set(_codes(g))):
                continue
        out.append(g)
    return out


def postseason_attributes(
    game: dict[str, Any],
    games: list[dict[str, Any]],
    team_code: str,
    standings: dict[str, dict[str, Any]],
    fmt: Format = FORMATS["E"],
) -> dict[str, Any]:
    """Extra game attributes for play-in, playoff and Final Four games."""
    phase = phase_code(game)
    attrs: dict[str, Any] = {
        "phase_code": phase,
        "neutral_site": phase == "FF" or bool(game.get("isNeutralVenue")),
        "series": series_state(games, game, team_code, fmt),
        "team_seed": None,
        "opponent_seed": None,
    }
    label = game_label(game, games, fmt)
    if label:
        attrs["round_name"] = label
    if phase != "RS":
        codes = _codes(game)
        opponent = codes[1] if codes[0] == team_code else codes[0]
        attrs["team_seed"] = (standings.get(team_code) or {}).get("position")
        attrs["opponent_seed"] = (standings.get(opponent) or {}).get("position")
    return attrs


def _bracket_game(game: dict[str, Any]) -> dict[str, Any]:
    (hc, ac), start = _codes(game), game_start(game)
    played = bool(game.get("played"))
    return {
        "game_code": game.get("gameCode"),
        "date": start.isoformat() if start else None,
        "home": hc,
        "away": ac,
        "home_score": to_int((game.get("local") or {}).get("score")) if played else None,
        "away_score": to_int((game.get("road") or {}).get("score")) if played else None,
        "played": played,
        "winner": _winner(game),
    }


def parse_bracket(
    all_games: list[dict[str, Any]], standings_rows: list[dict[str, Any]], fmt: Format = FORMATS["E"]
) -> dict[str, Any] | None:
    """Play-in, playoff series and Final Four, once the postseason is on the schedule.

    A competition with only knockout rounds (the EuroCup) gets them round by round instead.
    """
    if "PO" not in fmt.series:
        return parse_knockout(all_games, standings_rows, fmt)
    post = [g for g in all_games if phase_code(g) in POSTSEASON and all(_codes(g))]
    if not post:
        return None
    seeds = {r["code"]: r["position"] for r in standings_rows}
    by_start = lambda g: (game_start(g) or datetime.max.replace(tzinfo=UTC), g.get("gameCode") or 0)  # noqa: E731

    play_in = []
    for g in sorted((g for g in post if phase_code(g) == "PI"), key=by_start):
        letter = _group(g).split()[-1] if _group(g) else ""
        play_in.append({**_bracket_game(g), "group": letter, "label": PLAY_IN_LABELS.get(letter)})

    best_of = fmt.series["PO"]
    need = best_of // 2 + 1
    series: dict[str, list[dict[str, Any]]] = {}
    for g in sorted((g for g in post if phase_code(g) == "PO"), key=by_start):
        series.setdefault(_group(g), []).append(g)
    playoffs = []
    for group in sorted(series):
        games = series[group]
        codes = sorted(set(_codes(games[0])), key=lambda c: seeds.get(c) or 99)
        winners = [_winner(g) for g in games]
        sides: list[dict[str, Any]] = [
            {"code": c, "seed": seeds.get(c), "wins": winners.count(c)} for c in codes
        ]
        champ = next((s["code"] for s in sides if s["wins"] >= need), None)
        playoffs.append(
            {
                "group": group.split()[-1],
                "top": sides[0],
                "bottom": sides[1] if len(sides) > 1 else None,
                "best_of": best_of,
                "winner": champ,
                "games": [_bracket_game(g) for g in games if g.get("played") or not champ],
            }
        )

    ff = sorted((g for g in post if phase_code(g) == "FF"), key=by_start)
    semis = [_bracket_game(g) for g in ff if "SEMI" in _group(g)]
    third = next((_bracket_game(g) for g in ff if "THIRD" in _group(g)), None)
    final = next((_bracket_game(g) for g in ff if "SEMI" not in _group(g) and "THIRD" not in _group(g)), None)
    venue = next(((g.get("venue") or {}).get("name") for g in ff if g.get("venue")), None)
    return {
        "play_in": play_in,
        "playoffs": playoffs,
        "final_four": {"semifinals": semis, "final": final, "third_place": third, "venue": venue},
        "champion": (final or {}).get("winner"),
        "seeds": {
            c: s for c, s in seeds.items() if s is not None and s <= (fmt.play_in_spots or fmt.playoff_spots)
        },
    }


def parse_knockout(
    all_games: list[dict[str, Any]], standings_rows: list[dict[str, Any]], fmt: Format
) -> dict[str, Any] | None:
    """Knockout rounds (the EuroCup's Eighthfinals to Finals): each round's series, oldest first.

    Seeds are group and place ("A1"). Rounds not on the schedule yet are left for the card to show
    as places to be decided.
    """
    by_start = lambda g: (game_start(g) or datetime.max.replace(tzinfo=UTC), g.get("gameCode") or 0)  # noqa: E731
    seeds = {
        r["code"]: f"{r['group'] or ''}{r['position']}"
        for r in standings_rows
        if r.get("position") is not None
    }
    rounds: list[dict[str, Any]] = []
    for phase, best_of in fmt.series.items():
        games = sorted((g for g in all_games if phase_code(g) == phase and all(_codes(g))), key=by_start)
        need = best_of // 2 + 1
        pairs: dict[frozenset[str], list[dict[str, Any]]] = {}
        for g in games:
            pairs.setdefault(frozenset(_codes(g)), []).append(g)
        series = []
        for pair_games in pairs.values():
            # The side at home in the first game (the higher seed) on top.
            codes = list(_codes(pair_games[0]))
            winners = [_winner(g) for g in pair_games]
            sides: list[dict[str, Any]] = [
                {"code": c, "seed": seeds.get(c), "wins": winners.count(c)} for c in codes
            ]
            winner = next((s["code"] for s in sides if s["wins"] >= need), None)
            series.append(
                {
                    "top": sides[0],
                    "bottom": sides[1] if len(sides) > 1 else None,
                    "best_of": best_of,
                    "winner": winner,
                    "games": [_bracket_game(g) for g in pair_games if g.get("played") or not winner],
                }
            )
        rounds.append(
            {
                "phase": phase,
                "name": fmt.phase_names.get(phase, phase.title()),
                "size": fmt.knockout_sizes.get(phase, len(series)),
                "best_of": best_of,
                "series": series,
            }
        )
    if not any(r["series"] for r in rounds):
        return None
    final = rounds[-1]["series"] if rounds else []
    return {"knockout": rounds, "champion": final[0]["winner"] if len(final) == 1 else None}


# ----------------------------------------------------------- playoff race


def playoff_race(
    rows: list[dict[str, Any]], all_games: list[dict[str, Any]], team_code: str, fmt: Format = FORMATS["E"]
) -> dict[str, Any] | None:
    """How the team stands against the playoff and play-in lines (6th and 10th in the EuroLeague;
    4th of the group in the EuroCup, which has no play-in). Pass the team's group's rows in a
    competition played in groups.

    Clinched and eliminated are worked out conservatively, from wins alone
    (ties count against the team), so they never show too early.
    """
    me = next((r for r in rows if r["code"] == team_code), None)
    if not me or me["position"] is None:
        return None
    remaining: dict[str, int] = {}
    last_date = None
    for g in all_games:
        if phase_code(g) != "RS":
            continue
        start = game_start(g)
        if start and (last_date is None or start > last_date):
            last_date = start
        if not g.get("played"):
            for code in _codes(g):
                remaining[code] = remaining.get(code, 0) + 1
    # A missing or partial schedule must never make a clinch look certain: in a
    # double round-robin every club plays 2 x (clubs - 1) games.
    full = 2 * (len(rows) - 1)
    for r in rows:
        played = (r.get("wins") or 0) + (r.get("losses") or 0)
        remaining[r["code"]] = max(remaining.get(r["code"], 0), full - played)
    others = [r for r in rows if r["code"] != team_code and r["wins"] is not None]
    my_max = me["wins"] + remaining.get(team_code, 0)

    def line(spot: int | None) -> dict[str, Any] | None:
        if spot is None or len(rows) <= spot:
            return None
        inside = me["position"] <= spot
        rival = next((r for r in rows if r["position"] == (spot + 1 if inside else spot)), None)
        if rival is None:
            return None
        gap = ((me["wins"] - rival["wins"]) + (rival["losses"] - me["losses"])) / 2
        can_catch = sum(1 for r in others if r["wins"] + remaining.get(r["code"], 0) >= me["wins"])
        ahead_for_sure = sum(1 for r in others if r["wins"] > my_max)
        status = (
            "clinched"
            if can_catch < spot
            else "eliminated"
            if ahead_for_sure >= spot
            else "in"
            if inside
            else "out"
        )
        # Inside the line: games clear of the first team below it; outside: games behind the last team in.
        return {"line": spot, "status": status, "inside": inside, "games": abs(gap), "rival": rival["code"]}

    return {
        "games_remaining": remaining.get(team_code, 0),
        "last_game_date": last_date.isoformat() if last_date else None,
        "playoffs": line(fmt.playoff_spots),
        "play_in": line(fmt.play_in_spots),
    }


# --------------------------------------------------------------- calendar


def schedule(games: list[dict[str, Any]], team_code: str, fmt: Format = FORMATS["E"]) -> list[dict[str, Any]]:
    """The team's season, oldest first: each game from its point of view, with a readable label."""
    out = []
    for g in games:
        s = summarize_game(g, team_code)
        s.pop("opponent_logo", None)
        s["label"] = (
            game_label(g, games, fmt)
            or g.get("roundName")
            or (f"Round {g['round']}" if g.get("round") else None)
        )
        s["venue"] = titlecase_venue(s.get("venue"))
        s["played"] = bool(g.get("played"))
        out.append(s)
    out.sort(key=lambda x: x.get("date") or "")
    return out


def calendar_events(
    games: list[dict[str, Any]], team_code: str, competition_name: str, fmt: Format = FORMATS["E"]
) -> list[dict[str, Any]]:
    """The team's season as calendar events (home team first)."""
    out: list[dict[str, Any]] = []
    for g in games:
        start = game_start(g)
        if not start:
            continue
        local, road = club_of(g.get("local")), club_of(g.get("road"))
        home_name = short_name(local)
        away_name = short_name(road)
        label = (
            game_label(g, games, fmt)
            or g.get("roundName")
            or (f"Round {g['round']}" if g.get("round") else "")
        )
        s = summarize_game(g, team_code)
        lines = [f"{competition_name} · {label}" if label else competition_name]
        if s.get("team_score") is not None:
            lines.append(result_text(s) or "")
        venue = (g.get("venue") or {}).get("name")
        out.append(
            {
                "uid": f"{(g.get('season') or {}).get('code', '')}_{g.get('gameCode')}",
                "summary": f"{home_name} vs {away_name}",
                "start": start,
                "end": start + GAME_LENGTH,
                "location": titlecase_venue(venue),
                "description": "\n".join(x for x in lines if x),
            }
        )
    out.sort(key=lambda e: e["start"])
    return out


def titlecase_venue(venue: str | None) -> str | None:
    """'SUNEL ARENA' -> 'Sunel Arena'."""
    if not venue:
        return None
    if venue != venue.upper():
        return venue
    return " ".join(w.capitalize() for w in venue.split())


# ------------------------------------------------- v0.5.0 live game details

# Fouls that count towards the team-foul penalty (FIBA): personal, offensive,
# unsportsmanlike, disqualifying and players' technical fouls. Coach and bench
# fouls ("C", "B") don't count.
TEAM_FOUL_TYPES = frozenset({"CM", "OF", "CMU", "CMU_DI", "CMD", "CMT", "CMT1", "CMT2", "CMTI"})
TEAM_FOUL_LIMIT = 4  # from the 5th team foul in a quarter, every foul gives free throws
RUN_THRESHOLDS = (8, 10, 12, 15, 20)
RUN_SHOWN_FROM = 5  # the card mentions a run from 5-0
CLOSE_MARGIN = 5
CLOSE_CLOCK = 120  # seconds left in the 4th quarter or overtime


def clock_seconds(clock: str | None) -> int | None:
    """Seconds left from '04:21', 'Q4 04:21' or 'OT 01:30'."""
    m = CLOCK_RE.search(clock or "")
    return int(m.group(1)) * 60 + int(m.group(2)) if m else None


def _row_clock(quarter: int, row: dict[str, Any]) -> int | None:
    """Seconds left at a play; the period start and end plays have no time of their own."""
    ptype = (row.get("PLAYTYPE") or "").strip()
    if ptype == "BP":
        return 300 if quarter >= 5 else 600
    if ptype in ("EP", "EG"):
        return 0
    return clock_seconds(row.get("MARKERTIME"))


def pbp_rows(pbp: dict[str, Any] | None) -> list[tuple[int, dict[str, Any]]]:
    """Every play with its period (1-4, 5 for overtime), in the feed's order."""
    return list(_pbp_rows(pbp)) if pbp else []


def numbered_periods(rows: list[tuple[int, dict[str, Any]]]) -> list[tuple[int, dict[str, Any]]]:
    """The rows with each overtime numbered 5, 6… by its "Begin Period" play.

    The feed puts every overtime in one list (period 5); the Header counts them on.
    """
    out: list[tuple[int, dict[str, Any]]] = []
    ot = 4
    for q, r in rows:
        if q == 5:
            if (r.get("PLAYTYPE") or "").strip() == "BP" or ot == 4:
                ot += 1
            out.append((ot, r))
        else:
            out.append((q, r))
    return out


def _last_play_index(rows: list[tuple[int, dict[str, Any]]]) -> int | None:
    """Index of the latest play that isn't a substitution."""
    for i in range(len(rows) - 1, -1, -1):
        if (rows[i][1].get("PLAYTYPE") or "").strip() not in ("IN", "OUT"):
            return i
    return None


def _score_at(rows: list[tuple[int, dict[str, Any]]], index: int) -> tuple[int, int] | None:
    """The running score at the play with this index (the last scored row up to it)."""
    for i in range(index, -1, -1):
        r = rows[i][1]
        a, b = to_int(r.get("POINTS_A")), to_int(r.get("POINTS_B"))
        if a is not None and b is not None:
            return a, b
    return None


def _level_at_end(
    rows: list[tuple[int, dict[str, Any]]], index: int, header: dict[str, Any] | None
) -> bool | None:
    """Whether the score was level at this End Period play (its own score, else the header's)."""
    score = _score_at(rows, index)
    if score is None:
        a, b = to_int((header or {}).get("ScoreA")), to_int((header or {}).get("ScoreB"))
        if a is None or b is None:
            return None
        score = (a, b)
    return score[0] == score[1]


def game_ended_in_plays(pbp: dict[str, Any] | None, header: dict[str, Any] | None) -> bool:
    """The play-by-play shows the game over: End Game, or the end of the 4th quarter
    or an overtime with the score not level at that moment.

    The score is the one at the End Period play, not the Header's: when the plays
    lag, the Header may already be into overtime with someone scored.
    """
    rows = numbered_periods(pbp_rows(pbp))
    i = _last_play_index(rows)
    if i is None:
        return False
    q, row = rows[i]
    ptype = (row.get("PLAYTYPE") or "").strip()
    if ptype == "EG":
        return True
    if ptype != "EP" or q < 4:
        return False
    if (to_int((header or {}).get("Quarter")) or 0) > q:
        return False  # the Header is already in the next period
    return _level_at_end(rows, i, header) is False


def period_break(pbp: dict[str, Any] | None, header: dict[str, Any] | None) -> dict[str, Any] | None:
    """The break between periods, while the latest play is an "End Period".

    {"after": 1-4, or 5 for overtime}. At the end of the 4th quarter or an
    overtime it's only a break when the score is level (overtime follows);
    otherwise the game is over.
    """
    rows = pbp_rows(pbp)
    i = _last_play_index(rows)
    if i is None or (rows[i][1].get("PLAYTYPE") or "").strip() != "EP":
        return None
    q = rows[i][0]
    if q >= 4 and _level_at_end(rows, i, header) is not True:
        return None
    return {"after": q}


def comparison_extras(
    comparison: dict[str, Any] | None, header: dict[str, Any] | None, team_code: str
) -> dict[str, dict[str, Any]]:
    """Per side: timeouts used (header), bench points, biggest run and biggest lead (Comparison feed).

    Both feeds call the home team A; the side is matched by the header's team code.
    """
    if not header or not header.get("CodeTeamA"):
        return {}  # without the header's team codes the sides can't be told apart
    comparison = comparison or {}
    a_is_us = clean_code(header.get("CodeTeamA")) == clean_code(team_code)
    out: dict[str, dict[str, Any]] = {}
    for letter, us in (("A", a_is_us), ("B", not a_is_us)):
        side = out.setdefault("team" if us else "opponent", {})
        if (n := to_int(header.get(f"Timeouts{letter}"))) is not None:
            side["timeouts"] = n
        starters, bench = (
            to_int(comparison.get(f"PointsStarters{letter}")),
            to_int(comparison.get(f"PointsBench{letter}")),
        )
        if bench is not None and starters is not None:
            side["bench_points"] = bench
        for key, field in (("max_run", "max"), ("max_lead", "maxLead")):
            if (n := to_int(comparison.get(f"{field}{letter}"))) is not None:
                side[key] = n
    return out


def header_from_pbp(pbp: dict[str, Any] | None) -> dict[str, Any]:
    """A stand-in header built from the play-by-play alone (its team codes, live flag,
    quarter, last play's clock, score and quarter scores), for when the Header feed fails."""
    if not pbp or pbp.get("Live") is not True:
        return {}
    base = {key: pbp.get(key) for key in ("TeamA", "TeamB", "CodeTeamA", "CodeTeamB")}
    base.update(Live=True, Quarter=str(to_int(pbp.get("ActualQuarter")) or 0), ScoreA="0", ScoreB="0")
    # The Header's quarter scores are running totals at the end of each quarter.
    running = (0, 0)
    ends: dict[int, tuple[int, int]] = {}
    for q, r in _pbp_rows(pbp):
        a, b = to_int(r.get("POINTS_A")), to_int(r.get("POINTS_B"))
        if a is not None and b is not None:
            running = (a, b)
        ends[min(q, 5)] = running
    for q, (a, b) in ends.items():
        key = f"ScoreQuarter{q}" if q <= 4 else "ScoreExtraTime"
        base[f"{key}A"], base[f"{key}B"] = str(a), str(b)
    return freshest_header(base, pbp)


def freshest_header(header: dict[str, Any], pbp: dict[str, Any] | None) -> dict[str, Any]:
    """The header, moved on to the play-by-play's latest play when that is newer.

    EuroLeague's Header feed can lag its own play-by-play by up to a minute (the
    clock sits still, then jumps), so the clock, quarter and score are taken from
    whichever of the two is further into the game. A copy is returned.
    """
    rows = numbered_periods(pbp_rows(pbp))
    if not rows:
        return header
    hq = to_int(header.get("Quarter")) or 0
    hclock = clock_seconds(header.get("RemainingPartialTime"))
    q, last = rows[-1]  # overtimes numbered 5, 6… as the Header does
    pclock = _row_clock(q, last)
    ahead = pclock is not None and (q > hq or (q == hq and (hclock is None or pclock < hclock)))
    fresh = dict(header)
    if ahead and pclock is not None:
        fresh["Quarter"] = str(q)
        fresh["RemainingPartialTime"] = f"{pclock // 60:02d}:{pclock % 60:02d}"
    scored = next(
        (
            r
            for _, r in reversed(rows)
            if to_int(r.get("POINTS_A")) is not None and to_int(r.get("POINTS_B")) is not None
        ),
        None,
    )
    if scored is not None:
        pa, pb = to_int(scored.get("POINTS_A")) or 0, to_int(scored.get("POINTS_B")) or 0
        ha, hb = to_int(header.get("ScoreA")) or 0, to_int(header.get("ScoreB")) or 0
        if pa + pb > ha + hb:
            fresh["ScoreA"], fresh["ScoreB"] = str(pa), str(pb)
            # The quarter table reads the header's running score per quarter: move the
            # quarter in play on with the score, so the table agrees with it.
            now_q = to_int(fresh.get("Quarter")) or 0
            for letter, pts in (("A", pa), ("B", pb)):
                if 1 <= now_q <= 4:
                    fresh[f"ScoreQuarter{now_q}{letter}"] = str(pts)
                elif now_q >= 5:
                    fresh[f"ScoreExtraTime{letter}"] = str(pts)
    return fresh


def timeout_now(
    pbp: dict[str, Any] | None, header: dict[str, Any] | None, team_code: str
) -> dict[str, Any] | None:
    """The timeout or coach's challenge under way: the latest play is one and the clock hasn't moved since.

    {"side": "team" | "opponent" | None, "tv": bool, "challenge": bool}. Substitutions
    made during it come after it in the feed, so they are skipped. A review the
    referees start themselves isn't in the feed.
    """
    if not pbp or not header:
        return None
    rows = numbered_periods(pbp_rows(pbp))
    i = _last_play_index(rows)
    if i is None:
        return None
    q, row = rows[i]
    ptype = (row.get("PLAYTYPE") or "").strip()
    if ptype not in ("TOUT", "TOUT_TV", "CCH"):
        return None
    if q != (to_int(header.get("Quarter")) or 0):
        return None
    clock = clock_seconds(header.get("RemainingPartialTime"))
    if clock is None or clock != clock_seconds(row.get("MARKERTIME")):
        return None
    if ptype == "TOUT_TV":
        return {"side": None, "tv": True, "challenge": False}
    team_code = clean_code(team_code)
    code = clean_code(row.get("CODETEAM"))
    side = "team" if code == team_code else "opponent" if code else None
    return {"side": side, "tv": False, "challenge": ptype == "CCH"}


# After these plays the clock is stopped until play restarts, which the feed doesn't log.
# The seconds are how long that usually takes, measured on a whole recorded game
# (Bayern v Olympiacos, 184); None: until the next play.
_CLOCK_STOPPED: dict[str, int | None] = {
    "CM": 17,
    "RV": 17,
    "OF": 12,
    "TO": 20,
    "FTM": 8,
    "FTA": 8,
    "JB": 10,
    "BP": 10,
    "TOUT": None,
    "TOUT_TV": None,
    "CCH": None,
    "EP": None,
    "EG": None,
}


def latest_play(pbp: dict[str, Any] | None) -> tuple[int, int | None, str] | None:
    """(period, number, type) of the latest play that isn't a substitution."""
    rows = numbered_periods(pbp_rows(pbp))
    i = _last_play_index(rows)
    if i is None:
        return None
    q, row = rows[i]
    return q, to_int(row.get("NUMBEROFPLAY")), (row.get("PLAYTYPE") or "").strip()


def clock_restart(pbp: dict[str, Any] | None, header: dict[str, Any] | None) -> tuple[bool, int | None]:
    """Whether the game clock runs, as (known, seconds until it does).

    EuroLeague's clock is the time of the latest play, so it stands still between
    plays while the real one runs on. The latest play tells which it is: after a
    rebound, a steal, a missed shot or a basket the clock runs (0); after a foul, a
    turnover or free throws it starts again a little later; after a timeout or the
    end of a period only with the next play (None). (False, None): no play to go by.
    """
    rows = numbered_periods(pbp_rows(pbp))
    i = _last_play_index(rows)
    quarter = to_int((header or {}).get("Quarter")) or 0
    clock = clock_seconds((header or {}).get("RemainingPartialTime"))
    if i is None or not quarter or clock is None:
        return False, None
    if clock == 0:
        return True, None
    q, row = rows[i]
    at = _row_clock(q, row)
    if at is None:
        return False, None
    if q < quarter or (q == quarter and at > clock):
        return True, 0  # the clock has moved on since that play
    ptype = (row.get("PLAYTYPE") or "").strip()
    if ptype == "RV" and i and _row_clock(*rows[i - 1]) == at:
        # A foul drawn: the foul itself, just before it, says what kind (CMU_DI is a kind of CMU).
        ptype = (rows[i - 1][1].get("PLAYTYPE") or "").strip()
    if ptype.startswith(("CMU", "CMT", "CMD")):
        return True, None  # free throws follow
    if ptype in ("2FGM", "3FGM") and quarter >= 4 and clock <= 120:
        return True, 10  # it stops after a basket in the last two minutes
    if ptype == "TO" and any(
        (r.get("PLAYTYPE") or "").strip() == "ST" and p == q and _row_clock(p, r) == at for p, r in rows[-6:]
    ):
        return True, 0  # stolen: play goes on
    return True, _CLOCK_STOPPED.get(ptype, 0)


def _timeout_allowance(quarter: int) -> tuple[int, tuple[int, ...]]:
    """(timeouts allowed, the periods they count over) at this point of the game."""
    if quarter <= 2:
        return 2, (1, 2)
    if quarter <= 4:
        return 3, (3, 4)
    return 1, (quarter,)


def game_situation(
    header: dict[str, Any] | None, pbp: dict[str, Any] | None, team_code: str
) -> dict[str, Any]:
    """Timeouts left, team fouls this quarter, who is in the bonus, coaches and referees.

    The header counts timeouts *used* over the whole game, so timeouts left are
    worked out from the play-by-play, per half (2 in the first, 3 in the
    second, 1 per overtime). Fouls in overtime carry on from the 4th quarter.
    """
    header = header or {}
    out: dict[str, Any] = {
        "referees": [
            pretty_name(header.get(f"Referee{i}"))
            for i in (1, 2, 3)
            if (header.get(f"Referee{i}") or "").strip()
        ],
        "coaches": None,
        "timeouts_left": None,
        "quarter_fouls": None,
        "bonus": None,
        "run": None,
    }
    team_code = clean_code(team_code)
    team_is_a = clean_code(header.get("CodeTeamA") or (pbp or {}).get("CodeTeamA")) == team_code
    a, b = ("team", "opponent") if team_is_a else ("opponent", "team")
    if (header.get("CoachA") or "").strip() or (header.get("CoachB") or "").strip():
        out["coaches"] = {a: pretty_name(header.get("CoachA")), b: pretty_name(header.get("CoachB"))}
    if not pbp:
        return out
    rows = pbp_rows(pbp)
    if not rows:
        return out
    codes = {
        "A": clean_code(pbp.get("CodeTeamA") or header.get("CodeTeamA")),
        "B": clean_code(pbp.get("CodeTeamB") or header.get("CodeTeamB")),
    }
    side_of = {codes["A"]: a, codes["B"]: b}

    period_rows = numbered_periods(rows)
    current = period_rows[-1][0]
    allowed, periods = _timeout_allowance(current)
    used = {"team": 0, "opponent": 0}
    fouls = {"team": 0, "opponent": 0}
    foul_periods = (4, *range(5, current + 1)) if current >= 4 else (current,)
    for q, r in period_rows:
        side = side_of.get(clean_code(r.get("CODETEAM")))
        if not side:
            continue
        ptype = (r.get("PLAYTYPE") or "").strip()
        if ptype == "TOUT" and q in periods:
            used[side] += 1
        if ptype in TEAM_FOUL_TYPES and q in foul_periods:
            fouls[side] += 1
    out["timeouts_left"] = {s: max(0, allowed - used[s]) for s in used}
    out["quarter_fouls"] = fouls
    # A team "in the bonus" shoots free throws because the other side reached the limit.
    if fouls["opponent"] >= TEAM_FOUL_LIMIT and fouls["team"] >= TEAM_FOUL_LIMIT:
        out["bonus"] = "both"
    elif fouls["opponent"] >= TEAM_FOUL_LIMIT:
        out["bonus"] = "team"
    elif fouls["team"] >= TEAM_FOUL_LIMIT:
        out["bonus"] = "opponent"
    out["run"] = current_run(scoring_plays(pbp, team_code))
    return out


def current_run(plays: list[dict[str, Any]]) -> dict[str, Any] | None:
    """The unanswered run going on right now ("OLY on a 5-0 run"), from 5 points."""
    if not plays:
        return None
    side = plays[-1]["side"]
    points = 0
    for p in reversed(plays):
        if p["side"] != side:
            break
        points += p["points"]
    return {"side": side, "points": points} if points >= RUN_SHOWN_FROM else None


def scoring_runs(plays: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Every time an unanswered run reaches 8, 10, 12, 15 or 20 points.

    Each entry carries the `seq` of the basket that took the run there, so the
    coordinator fires it once, at the same moment as that basket.
    """
    out: list[dict[str, Any]] = []
    side = None
    points = 0
    start: dict[str, Any] | None = None
    for p in plays:
        if p["side"] != side:
            side, points, start = p["side"], 0, p
        before = points
        points += p["points"]
        for threshold in RUN_THRESHOLDS:
            if before < threshold <= points:
                out.append(
                    {
                        "seq": p["seq"],
                        "side": side,
                        "points": points,
                        "threshold": threshold,
                        "quarter": p["quarter"],
                        "clock": p["clock"],
                        "started_at": start["clock"] if start else None,
                        "team_score": p["team_score"],
                        "opponent_score": p["opponent_score"],
                    }
                )
    return out


def is_close(
    quarter: int | None, clock: str | None, team_score: int | None, opponent_score: int | None
) -> bool:
    """Within 5 points with 2 minutes or less left in the 4th quarter or overtime."""
    left = clock_seconds(clock)
    if quarter is None or quarter < 4 or left is None or team_score is None or opponent_score is None:
        return False
    return left <= CLOSE_CLOCK and abs(team_score - opponent_score) <= CLOSE_MARGIN


MILESTONES = (("30_points", 30), ("20_points", 20))


CODE_RE_ROSTER = re.compile(r"[A-Z0-9]{1,12}")


def image_allowed(url: Any) -> bool:
    """Only plain https URLs on the EuroLeague image hosts.

    Python and browsers read odd URLs differently (a backslash ends the host for a
    browser, not for urlsplit), so anything but a bare host is refused.
    """
    if not isinstance(url, str) or not url.isascii() or any(c in url for c in "\\ \t\r\n@"):
        return False
    try:
        parts = urlsplit(url)
    except ValueError:
        return False
    return parts.scheme == "https" and parts.netloc.lower() in IMAGE_HOSTS


def shown_code(code: Any) -> str:
    """The club code to show in text: the familiar one for a few clubs, else the API code."""
    return SHOWN_CODES.get(code, code) if isinstance(code, str) else ""


def safe_image(url: Any) -> str | None:
    """The URL if it is an https image on the EuroLeague image hosts, else None."""
    return url if image_allowed(url) else None


def player_code(raw: Any) -> str | None:
    """'P003469   ' (play-by-play, box score) -> '003469' (the roster's code)."""
    code = clean_code(raw)
    if code.startswith("P") and code[1:].isascii() and code[1:].isdigit():
        code = code[1:]
    return code if CODE_RE_ROSTER.fullmatch(code) else None


def player_lines(box: dict[str, Any] | None, team_code: str) -> list[dict[str, Any]]:
    """Each of your players' line in this game's box score (players who didn't play are left out)."""
    if not box:
        return []
    team_code = clean_code(team_code)
    out = []
    for block in box.get("Stats") or []:
        players = block.get("PlayersStats") or []
        if not players or clean_code(players[0].get("Team")) != team_code:
            continue
        for p in players:
            if p.get("Minutes") in (None, "", "DNP"):
                continue
            out.append(
                {
                    "code": player_code(p.get("Player_ID")),
                    "name": pretty_name(p.get("Player")),
                    "minutes": str(p.get("Minutes")).strip(),
                    "points": to_int(p.get("Points")) or 0,
                    "rebounds": to_int(p.get("TotalRebounds")) or 0,
                    "assists": to_int(p.get("Assistances")) or 0,
                    "steals": to_int(p.get("Steals")) or 0,
                    "blocks": to_int(p.get("BlocksFavour")) or 0,
                    "pir": to_int(p.get("Valuation")) or 0,
                }
            )
    return out


def best_line(box: dict[str, Any] | None, team_code: str | None = None) -> dict[str, Any] | None:
    """The game's best PIR, from its box score: the team's own, or (no team) either side's.

    Ties go to the player with more points. PIR, points and the rest are the
    box score's own figures.
    """
    best: dict[str, Any] | None = None
    for block in (box or {}).get("Stats") or []:
        for p in block.get("PlayersStats") or []:
            team = clean_code(p.get("Team"))
            if (team_code and team != clean_code(team_code)) or p.get("Minutes") in (None, "", "DNP"):
                continue
            pir = to_int(p.get("Valuation"))
            if pir is None:
                continue
            line = {
                "code": player_code(p.get("Player_ID")),
                "name": pretty_name(p.get("Player")),
                "team": team,
                "pir": pir,
                "points": to_int(p.get("Points")) or 0,
                "rebounds": to_int(p.get("TotalRebounds")) or 0,
                "assists": to_int(p.get("Assistances")) or 0,
            }
            if best is None or (pir, line["points"]) > (best["pir"], best["points"]):
                best = line
    return best


def player_milestones(box: dict[str, Any] | None, team_code: str) -> list[dict[str, Any]]:
    """Milestones your players have reached in this game: 20 and 30 points, double- and triple-doubles."""
    if not box:
        return []
    team_code = clean_code(team_code)
    out: list[dict[str, Any]] = []
    for block in box.get("Stats") or []:
        players = block.get("PlayersStats") or []
        if not players or clean_code(players[0].get("Team")) != team_code:
            continue
        for p in players:
            if p.get("Minutes") in (None, "DNP"):
                continue
            name = pretty_name(p.get("Player"))
            pcode = player_code(p.get("Player_ID"))
            stats = {
                "points": to_int(p.get("Points")) or 0,
                "rebounds": to_int(p.get("TotalRebounds")) or 0,
                "assists": to_int(p.get("Assistances")) or 0,
                "steals": to_int(p.get("Steals")) or 0,
                "blocks": to_int(p.get("BlocksFavour")) or 0,
            }
            for kind, need in MILESTONES:
                if stats["points"] >= need:
                    out.append({"player": name, "player_code": pcode, "kind": kind, **stats})
            tens = sum(1 for v in stats.values() if v >= 10)
            if tens >= 3:
                out.append({"player": name, "player_code": pcode, "kind": "triple_double", **stats})
            elif tens >= 2:
                out.append({"player": name, "player_code": pcode, "kind": "double_double", **stats})
    return out


# ------------------------------------------------------------------ roster

PLAYER_TYPE = "J"
HEAD_COACH_TYPE = "E"
ASSISTANT_TYPE = "A"
POSITIONS = {1: "Guard", 2: "Forward", 3: "Center"}


def _player_averages(payload: Any, team_code: str) -> dict[str, dict[str, Any]]:
    """Season averages for one club's players, by player code, from the league-wide table."""
    out: dict[str, dict[str, Any]] = {}
    for row in _rows_of(payload):
        player = row.get("player") or {}
        if clean_code((player.get("team") or {}).get("code")) != team_code:
            continue
        code = clean_code(player.get("code"))
        if not code:
            continue
        gp = to_int(row.get("gamesPlayed"))

        def r(key: str, row: dict[str, Any] = row) -> float | None:
            value = _num(row.get(key))
            return round(value, 1) if value is not None else None

        out[code] = {
            "games": gp or 0,
            "starts": to_int(row.get("gamesStarted")),
            "minutes": r("minutesPlayed"),
            "points": r("pointsScored"),
            "rebounds": r("totalRebounds"),
            "assists": r("assists"),
            "steals": r("steals"),
            "blocks": r("blocks"),
            "pir": r("pir"),
        }
    return out


def _roster_order(p: dict[str, Any]) -> tuple[float, int]:
    """Best first by PIR, then the players without averages by number."""
    stats: dict[str, Any] = p.get("stats") or {}
    return (-(stats.get("pir") or -999), to_int(p["number"]) or 999)


# A player's page: every figure as the API's two player tables give it ("t" traditional,
# "a" advanced). key: (table, field, lower is better)
PLAYER_STATS: dict[str, tuple[str, str, bool]] = {
    "points": ("t", "pointsScored", False),
    "pir": ("t", "pir", False),
    "minutes": ("t", "minutesPlayed", False),
    "assists": ("t", "assists", False),
    "ast_to": ("a", "assistsToTurnoversRatio", False),
    "fg2m": ("t", "twoPointersMade", False),
    "fg2a": ("t", "twoPointersAttempted", False),
    "fg2_pct": ("t", "twoPointersPercentage", False),
    "fg3m": ("t", "threePointersMade", False),
    "fg3a": ("t", "threePointersAttempted", False),
    "fg3_pct": ("t", "threePointersPercentage", False),
    "ftm": ("t", "freeThrowsMade", False),
    "fta": ("t", "freeThrowsAttempted", False),
    "ft_pct": ("t", "freeThrowsPercentage", False),
    "efg_pct": ("a", "effectiveFieldGoalPercentage", False),
    "ts_pct": ("a", "trueShootingPercentage", False),
    "oreb": ("t", "offensiveRebounds", False),
    "dreb": ("t", "defensiveRebounds", False),
    "rebounds": ("t", "totalRebounds", False),
    "oreb_pct": ("a", "offensiveReboundsPercentage", False),
    "dreb_pct": ("a", "defensiveReboundsPercentage", False),
    "reb_pct": ("a", "reboundsPercentage", False),
    "steals": ("t", "steals", False),
    "blocks": ("t", "blocks", False),
    "turnovers": ("t", "turnovers", True),
    "tov_ratio": ("a", "turnoversRatio", True),
    "ast_ratio": ("a", "assistsRatio", False),
    "fouls": ("t", "foulsCommited", True),
    "fouls_drawn": ("t", "foulsDrawn", False),
    "blocks_against": ("t", "blocksAgainst", True),
}


def player_figures(traditional: Any, advanced: Any, team_code: str) -> tuple[dict[str, dict[str, Any]], int]:
    """The club's players' figures, each as [value, rank among every player the table lists].

    The figures are the API's own; only the ranks are worked out here (1 = best,
    ties share; for turnovers, fouls and blocks against the lowest is best).
    Returns them by player code, and how many players the traditional table has.
    """
    tables = {"t": _rows_of(traditional), "a": _rows_of(advanced)}
    values: dict[str, dict[str, float]] = {}  # stat key -> player code -> value
    mine: set[str] = set()
    for key, (table, field_name, _) in PLAYER_STATS.items():
        col = values.setdefault(key, {})
        for row in tables[table]:
            player = row.get("player") or {}
            code = clean_code(player.get("code"))
            value = _num(row.get(field_name))
            if code and value is not None:
                col[code] = value
                if clean_code((player.get("team") or {}).get("code")) == team_code:
                    mine.add(code)
    out: dict[str, dict[str, Any]] = {}
    for code in mine:
        figures: dict[str, Any] = {}
        for key, (_, _, lower) in PLAYER_STATS.items():
            col = values[key]
            if code not in col:
                continue
            v = col[code]
            better = sum(1 for o in col.values() if (o < v if lower else o > v))
            figures[key] = [round(v, 1), better + 1]
        out[code] = figures
    return out, len(tables["t"])


def parse_roster(
    people: Any,
    player_stats: Any,
    team_code: str,
    first_game: datetime | None,
    now: datetime | None = None,
    player_advanced: Any = None,
) -> dict[str, Any]:
    """The club's players with season averages, and the coaching staff.

    A player who joined after the season's first game is marked with the date
    (a mid-season signing); one whose contract ended before now is left out.
    """
    now = now or datetime.now(UTC)
    averages = _player_averages(player_stats, team_code)
    figures, pool = player_figures(player_stats, player_advanced, team_code)
    players, coaches, assistants = [], [], []
    for entry in people if isinstance(people, list) else _rows_of(people):
        if not isinstance(entry, dict) or entry.get("active") is False:
            continue
        end = parse_dt(entry.get("endDate"))
        if end and end < now:
            continue
        person = entry.get("person") or {}
        kind = str(entry.get("type") or "").upper()
        name = pretty_name(person.get("name"))
        if not name:
            continue
        if kind == HEAD_COACH_TYPE:
            coaches.append(name)
            continue
        if kind == ASSISTANT_TYPE:
            assistants.append(name)
            continue
        if kind != PLAYER_TYPE:
            continue
        code = clean_code(person.get("code"))
        if not CODE_RE_ROSTER.fullmatch(code):
            continue
        start = parse_dt(entry.get("startDate"))
        joined = start.date().isoformat() if start and first_game and start > first_game else None
        height = to_int(person.get("height"))
        headshot = (entry.get("images") or {}).get("headshot")
        players.append(
            {
                "code": code,
                "name": name,
                "number": str(entry.get("dorsal") or "").strip() or None,
                "position": entry.get("positionName") or POSITIONS.get(to_int(entry.get("position")) or 0),
                "country": (person.get("country") or {}).get("code") or None,
                "height": height if height else None,
                "headshot": safe_image(headshot),
                "joined": joined,
                **({"stats": averages[code]} if code in averages else {}),
                **({"season": figures[code]} if code in figures else {}),
            }
        )
    # Best first by PIR, then the players without averages by number.
    players.sort(key=_roster_order)
    if not players:
        return {}
    return {
        "players": players,
        "head_coach": coaches[0] if coaches else None,
        "assistants": assistants,
        # How many players the league's table lists: what each player's ranks are out of.
        "pool": pool or None,
    }
