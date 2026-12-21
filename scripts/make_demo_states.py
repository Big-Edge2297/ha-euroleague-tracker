"""Build demo Home Assistant states from the real-data test fixtures.

Runs the integration's own parser (no Home Assistant needed), so the
screenshots always show exactly what the sensors would produce.

    python3 scripts/make_demo_states.py  ->  scripts/harness/demo-states.json
"""

from __future__ import annotations

from datetime import UTC, datetime
import importlib
import json
from pathlib import Path
import sys
import types

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / "tests" / "fixtures"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "scripts" / "harness" / "demo-states.json"

# Import parser.py/const.py without running the integration's __init__.py
# (which needs Home Assistant).
pkg = types.ModuleType("elt")
pkg.__path__ = [str(ROOT / "custom_components" / "euroleague_tracker")]
sys.modules["elt"] = pkg
parser = importlib.import_module("elt.parser")
const = importlib.import_module("elt.const")

ATTRIBUTION = const.ATTRIBUTION
TEAM = "OLY"


STANDINGS_POINTS = {  # points for / against after 14 games, from the standings
    "OLY": (1226, 1110),
    "PAM": (1304, 1203),
    "PAN": (1188, 1091),
    "ULK": (1163, 1082),
    "DUB": (1183, 1175),
    "MAD": (1335, 1245),
    "RED": (1155, 1129),
    "BAR": (1226, 1205),
    "PAR": (1089, 1072),
    "ZAL": (1208, 1202),
    "PRS": (1256, 1276),
    "HTA": (1254, 1242),
    "IST": (1208, 1209),
    "VIR": (1226, 1253),
    "BES": (1208, 1244),
    "MIL": (1158, 1220),
    "MUN": (1235, 1316),
    "TEL": (1170, 1254),
    "ASV": (1227, 1342),
    "BAS": (1128, 1277),
}


def demo_league_table():
    """All 20 clubs from the API's three team tables after round 14 (29 Nov 2026), as the integration builds it."""
    return parser.league_table(
        load("team_traditional.json"), load("team_advanced.json"), load("team_opponents.json")
    )


# Olympiacos's place after each round of 2026-27, from the API's table for that round (29 Nov 2026).
POSITION_HISTORY = [
    {"round": r, "position": p, "wins": won, "losses": lost}
    for r, p, won, lost in [
        (1, 2, 1, 0),
        (2, 5, 2, 0),
        (3, 5, 2, 1),
        (4, 3, 3, 1),
        (5, 4, 4, 1),
        (6, 3, 5, 1),
        (7, 4, 5, 2),
        (8, 5, 6, 2),
        (9, 2, 7, 2),
        (10, 5, 7, 3),
        (11, 3, 8, 3),
        (12, 2, 9, 3),
        (13, 2, 10, 3),
        (14, 1, 11, 3),
    ]
]


def demo_scoreboard():
    """Rounds 13-15; round 14's top performer from the one box score on file (so: 1 game so far)."""
    board = parser.round_scoreboard(load("games.json")["data"], [13, 14, 15], current=14)
    best = parser.best_line(load("boxscore_140.json"))
    r14 = next(r for r in board["rounds"] if r["round"] == 14)
    r14["top_pir"] = {**best, "games": 1, "complete": False}
    return board


# Sasha Vezenkov's season after round 14 (29 Nov 2026): the API's traditional and advanced
# player tables, ranked among the 228 players they list. [value, rank]
VEZENKOV_SEASON = {
    k: [float(v), int(r)]
    for k, v, r in (
        item.split(":")
        for item in [
            "points:20.2:2",
            "pir:23.9:1",
            "minutes:27.9:3",
            "assists:1.1:122",
            "ast_to:1.1:146",
            "fg2m:5.4:2",
            "fg2a:7.5:8",
            "fg2_pct:71.4:17",
            "fg3m:1.9:19",
            "fg3a:4.9:21",
            "fg3_pct:39.1:77",
            "ftm:3.7:6",
            "fta:4.4:9",
            "ft_pct:85.2:64",
            "efg_pct:66.4:30",
            "ts_pct:70.5:17",
            "oreb:1.4:39",
            "dreb:4.8:3",
            "rebounds:6.1:10",
            "oreb_pct:5.8:93",
            "dreb_pct:19.3:21",
            "reb_pct:12.7:38",
            "steals:0.7:67",
            "blocks:0.1:104",
            "turnovers:1.0:106",
            "tov_ratio:6.1:20",
            "ast_ratio:6.9:211",
            "fouls:0.9:8",
            "fouls_drawn:3.3:24",
            "blocks_against:0.1:41",
        ]
    )
}


def demo_roster():
    roster = parser.parse_roster(
        load("roster_oly.json"),
        load("players_traditional.json"),
        TEAM,
        datetime(2026, 9, 24, 18, tzinfo=UTC),
        datetime(2026, 11, 27, 15, tzinfo=UTC),
    )
    roster["players"] = [{**p, "followed": p["code"] == "003469"} for p in roster["players"]]
    # The fixtures hold a trimmed player table, so only Vezenkov has his full, real page.
    for p in roster["players"]:
        p.pop("season", None)
        if p["code"] == "003469":
            p["season"] = VEZENKOV_SEASON
            p["stats"]["starts"] = 14
    roster["pool"] = 228
    return roster


def demo_attack_defence():
    """The attack_defence attribute (kept for scripts), from the same demo tables."""
    clubs = demo_league_table()["clubs"]
    me = clubs[TEAM]
    return {
        "scored": me["points"],
        "allowed": me["allowed"],
        "net": round(me["points"] - me["allowed"], 1),
        "scored_rank": 1 + sum(1 for c in clubs.values() if c["points"] > me["points"]),
        "allowed_rank": 1 + sum(1 for c in clubs.values() if c["allowed"] < me["allowed"]),
        "league_average": round(sum(c["points"] for c in clubs.values()) / len(clubs), 1),
        "teams": len(clubs),
    }


def load(name):
    return json.loads((FIX / name).read_text())


def games(live=False):
    data = load("games.json")["data"]
    if live:
        for g in data:
            if g["gameCode"] == 140:
                g["played"] = False
    return parser.team_games(data, TEAM)


rows = parser.parse_standings(load("standings_r14.json"))
by_code = parser.standings_by_code(rows)
common = {"attribution": ATTRIBUTION, "friendly_name": "Olympiacos Game"}


def game_state(state, game_code, now, **feeds):
    mine = games(live=feeds.pop("live", False))
    game = next(g for g in mine if g["gameCode"] == game_code)
    played = [g for g in mine if g.get("played") and g is not game]
    upcoming = [g for g in mine if not g.get("played") and g is not game and parser.game_start(g) > now]
    attrs = parser.build_game_attributes(
        game=game,
        state=state,
        team_code=TEAM,
        competition_name="EuroLeague",
        season_code="E2026",
        now=now,
        standings=by_code,
        prev_game=parser.summarize_game(played[-1], TEAM) if played else None,
        next_game=parser.summarize_game(upcoming[0], TEAM) if upcoming else None,
        **feeds,
    )
    attrs["team_color"] = const.TEAM_COLORS[TEAM]
    return {"state": state, "attributes": {**common, **attrs}}


past = load("games_E2025.json")["data"] + load("games_E2024.json")["data"]
evolution = load("evolution_140.json")

pre = game_state("PRE", 150, datetime(2026, 11, 27, 15, tzinfo=UTC))
pre["attributes"]["head_to_head"] = parser.head_to_head(past, TEAM, "ASV")
pre["attributes"]["score_flow"] = None
live = game_state(
    "IN",
    140,
    datetime(2026, 11, 25, 19, 5, tzinfo=UTC),
    live=True,
    header=load("header_140_live.json"),
    pbp=load("pbp_140_live.json"),
    shots=None,
)
# Q3 04:21 is minute 25 of 40.
live["attributes"]["score_flow"] = parser.parse_evolution(
    {"PointsList": [side[:26] for side in evolution["PointsList"]]}, True
)
live["attributes"]["head_to_head"] = None
live["attributes"].update(
    parser.game_situation(load("header_140_live.json"), load("pbp_140_live.json"), TEAM)
)
final = game_state(
    "POST",
    140,
    datetime(2026, 11, 26, 8, tzinfo=UTC),
    header=load("header_140_final.json"),
    box=load("boxscore_140.json"),
    pbp=load("pbp_140_final.json"),
    shots=load("points_140.json"),
)

# Bench points, biggest run and lead from the game's Comparison feed (read after the game).
for side, extra in parser.comparison_extras(
    load("comparison_140_final.json"), load("header_140_final.json"), TEAM
).items():
    final["attributes"]["game_stats"].setdefault(side, {}).update(extra)
final["attributes"]["score_flow"] = parser.parse_evolution(evolution, True)
final["attributes"]["head_to_head"] = None
final["attributes"].update(
    parser.game_situation(load("header_140_final.json"), load("pbp_140_final.json"), TEAM)
    | {"timeouts_left": None, "quarter_fouls": None, "bonus": None, "run": None}
)

me = by_code[TEAM]
standings = {
    "state": str(me["position"]),
    "attributes": {
        "attribution": ATTRIBUTION,
        "team_abbr": TEAM,
        "competition": "EuroLeague",
        "season": "E2026",
        "round": 14,
        "table": rows,
        "scoreboard": demo_scoreboard(),
        "playoff_race": {
            **parser.playoff_race(rows, load("games.json")["data"], TEAM),
            # The fixtures hold a few rounds; the real regular season ends on 18 Apr 2027.
            "last_game_date": "2027-04-18T00:00:00+00:00",
        },
        "bracket": None,
        "friendly_name": "Olympiacos Standings position",
    },
}
leaders = parser.parse_leaders(load("leaders.json"), TEAM)
stats = {
    "state": "90.4",
    "attributes": {
        "attribution": ATTRIBUTION,
        "team_abbr": TEAM,
        "competition": "EuroLeague",
        "season": "E2026",
        "per_game": parser.parse_team_stats(load("team_stats_oly.json")[0]),
        "team_leader_ranks": leaders["team"],
        "league_leaders": leaders["league"],
        "league_ranks": parser.parse_league_ranks(load("team_traditional.json"), TEAM),
        # Real season figures (27 Nov 2026); the fixtures only hold a few games.
        "attack_defence": demo_attack_defence(),
        # Every club's numbers for the Vs tab. The fixtures hold only a few games, so points
        # scored and allowed are the real standings figures (28 Nov 2026), and Olympiacos's
        # the real schedule figures above.
        "league_table": demo_league_table(),
        # The real roster; Vezenkov is the followed player in the demo.
        "roster": demo_roster(),
        "form": parser.season_form([g for g in games() if g.get("played")], TEAM),
        "position_history": POSITION_HISTORY,
        "head_to_head": parser.head_to_head_all(
            parser.team_games(
                load("games_E2024.json")["data"]
                + load("games_E2025.json")["data"]
                + load("games.json")["data"],
                TEAM,
            ),
            TEAM,
        ),
        "shot_zones": parser.merge_zones(
            [
                {
                    "rim": [171, 209],
                    "paint": [138, 282],
                    "mid_range": [27, 67],
                    "corner_three": [32, 77],
                    "above_break_three": [96, 299],
                }
            ]
        )
        | {"games": 14, "total_games": 14},
        "friendly_name": "Olympiacos Season stats",
    },
}

# ------------------------------------------------- 2025-26 postseason (real)
post_games = load("games_E2025_postseason.json")["data"]
post_rows = parser.parse_standings(load("standings_E2025_r38.json"))
post_seeds = parser.standings_by_code(post_rows)


def post_state(state, game_code, now, keep_after=False):
    """A postseason game as the sensor showed it at `now` (later games unplayed)."""
    games_now = []
    for g in json.loads(json.dumps(post_games)):
        if parser.game_start(g) > now and not keep_after:
            if parser.phase_code(g) == "FF" and g["gameCode"] != game_code and state == "POST":
                continue
            g["played"] = False
            g["local"]["score"] = g["road"]["score"] = 0
        games_now.append(g)
    mine = parser.drop_unneeded(parser.team_games(games_now, TEAM), TEAM)
    game = next(g for g in mine if g["gameCode"] == game_code)
    played = [g for g in mine if g.get("played") and g is not game]
    upcoming = [g for g in mine if not g.get("played") and g is not game and parser.game_start(g) > now]
    attrs = parser.build_game_attributes(
        game=game,
        state=state,
        team_code=TEAM,
        competition_name="EuroLeague",
        season_code="E2025",
        now=now,
        standings=post_seeds,
        prev_game=parser.summarize_game(played[-1], TEAM) if played else None,
        next_game=parser.summarize_game(upcoming[0], TEAM) if upcoming else None,
    )
    attrs.update(parser.postseason_attributes(game, mine, TEAM, post_seeds))
    attrs.update(team_color=const.TEAM_COLORS[TEAM], score_flow=None, head_to_head=None)
    return {"state": state, "attributes": {**common, **attrs}}


# Game 3 at Monaco, and the semifinal the day before (both 2025-26).
po_final = post_state("POST", 392, datetime(2026, 5, 5, 21, tzinfo=UTC))
ff_pre = post_state("PRE", 406, datetime(2026, 5, 22, 20, tzinfo=UTC))
standings_post = {
    "state": "1",
    "attributes": {
        "attribution": ATTRIBUTION,
        "team_abbr": TEAM,
        "competition": "EuroLeague",
        "season": "E2025",
        "round": 38,
        "table": post_rows,
        "scoreboard": parser.round_scoreboard(post_games, [45, 46, 47]),
        "playoff_race": None,
        "bracket": parser.parse_bracket(post_games, post_rows),
        "friendly_name": "Olympiacos Standings position",
    },
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(
    json.dumps(
        {
            "pre": pre,
            "live": live,
            "final": final,
            "standings": standings,
            "stats": stats,
            "po_final": po_final,
            "ff_pre": ff_pre,
            "standings_post": standings_post,
        },
        indent=1,
        default=str,
    )
)
print(f"wrote {OUT}")
