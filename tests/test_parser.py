"""Tests for the pure parsing layer, using real-data fixtures."""

from __future__ import annotations

import copy
from datetime import UTC, datetime
from zoneinfo import ZoneInfo

from custom_components.euroleague_tracker import parser
from custom_components.euroleague_tracker.const import FORMATS, STATE_IN, STATE_POST, STATE_PRE

from .conftest import load

UTC = UTC


def _oly_games(live=False):
    games = copy.deepcopy(load("games.json")["data"])
    if live:
        for g in games:
            if g["gameCode"] == 140:
                g["played"] = False
    return parser.team_games(games, "OLY")


def _standings():
    return parser.standings_by_code(parser.parse_standings(load("standings_r14.json")))


def test_pretty_name_and_ordinal():
    assert parser.pretty_name("JOSEPH, CORY") == "Cory Joseph"
    assert parser.pretty_name("MILLER-MCINTYRE, CODI") == "Codi Miller-McIntyre"
    assert parser.pretty_name("SHORTS, TJ") == "TJ Shorts"
    assert parser.pretty_name("DE COLO, NANDO") == "Nando De Colo"
    assert [parser.ordinal(n) for n in (1, 2, 3, 4, 11, 12, 13, 21, 22)] == [
        "1st",
        "2nd",
        "3rd",
        "4th",
        "11th",
        "12th",
        "13th",
        "21st",
        "22nd",
    ]


def test_standings_parse():
    rows = parser.parse_standings(load("standings_r14.json"))
    assert len(rows) == 20
    oly = rows[0]
    assert (oly["code"], oly["wins"], oly["losses"], oly["point_diff"]) == ("OLY", 11, 3, 116)
    # API order is oldest -> newest: R10 loss to Zvezda, then four wins.
    assert oly["last5"] == ["L", "W", "W", "W", "W"]
    assert oly["zone"] == "playoffs"
    by_pos = {r["position"]: r for r in rows}
    assert by_pos[6]["zone"] == "playoffs"
    assert by_pos[7]["zone"] == "play_in"
    assert by_pos[10]["zone"] == "play_in"
    assert by_pos[11]["zone"] is None
    assert by_pos[20]["code"] == "BAS"
    assert by_pos[11]["point_diff"] == -20


def test_current_round():
    rounds = load("rounds.json")["data"]
    assert parser.current_round(rounds, datetime(2026, 11, 27, 15, tzinfo=UTC)) == 14
    assert parser.current_round(rounds, datetime(2026, 12, 2, tzinfo=UTC)) == 15


def test_select_game_post_then_pre():
    games = _oly_games()
    # Two days after R14 (hold window 24h): the next game wins.
    game, mode = parser.select_game(games, datetime(2026, 11, 27, 15, tzinfo=UTC), 24)
    assert (game["gameCode"], mode) == (150, "pre")
    # The morning after R14: still showing the final.
    game, mode = parser.select_game(games, datetime(2026, 11, 26, 8, tzinfo=UTC), 24)
    assert (game["gameCode"], mode) == (140, "post")


def test_select_game_live_window():
    games = _oly_games(live=True)
    game, mode = parser.select_game(games, datetime(2026, 11, 25, 19, 5, tzinfo=UTC), 24)
    assert (game["gameCode"], mode) == (140, "check_live")


def test_live_state():
    start = datetime(2026, 11, 25, 18, 15, tzinfo=UTC)
    now = datetime(2026, 11, 25, 19, 5, tzinfo=UTC)
    assert parser.live_state(load("header_140_live.json"), start, now) == STATE_IN
    assert parser.live_state(load("header_140_final.json"), start, now) == STATE_POST
    assert parser.live_state(load("header_150_pre.json"), start, now) == STATE_PRE


def test_final_game_attributes():
    games = _oly_games()
    game = next(g for g in games if g["gameCode"] == 140)
    attrs = parser.build_game_attributes(
        game=game,
        state=STATE_POST,
        team_code="OLY",
        competition_name="EuroLeague",
        season_code="E2026",
        now=datetime(2026, 11, 26, 8, tzinfo=UTC),
        header=load("header_140_final.json"),
        box=load("boxscore_140.json"),
        pbp=load("pbp_140_final.json"),
        standings=_standings(),
    )
    assert attrs["team_score"] == 104 and attrs["opponent_score"] == 79
    assert attrs["team_winner"] is True and attrs["opponent_winner"] is False
    assert attrs["clock"] == "Final"
    assert attrs["quarter_scores"] == {"team": [32, 17, 23, 32], "opponent": [29, 15, 22, 13]}
    assert attrs["attendance"] == 6337
    assert attrs["team_fouls"] == 18 and attrs["opponent_timeouts"] == 5
    # The live details are added on top; none of them may replace a game attribute
    # (team_fouls stays the game total, the per-quarter count is quarter_fouls).
    situation = parser.game_situation(load("header_140_final.json"), load("pbp_140_final.json"), "OLY")
    assert not set(situation) & set(attrs)
    top = attrs["top_players"]["team"][0]
    assert (top["name"], top["points"], top["pir"]) == ("Cory Joseph", 27, 31)
    assert attrs["game_stats"]["team"]["fg3"] == "12/30"
    assert attrs["game_stats"]["team"]["fg2_pct"] == 65.0
    assert attrs["game_stats"]["opponent"]["turnovers"] == 20
    assert attrs["play_by_play"][0]["text"] == "End Game"
    assert attrs["coach"]["team"] == "Georgios Bartzokas"
    # teamtracker-compatible basics
    assert attrs["team_homeaway"] == "home" and attrs["opponent_abbr"] == "HTA"
    assert attrs["team_record"] == "11-3"


def test_live_game_attributes():
    games = _oly_games(live=True)
    game = next(g for g in games if g["gameCode"] == 140)
    attrs = parser.build_game_attributes(
        game=game,
        state=STATE_IN,
        team_code="OLY",
        competition_name="EuroLeague",
        season_code="E2026",
        now=datetime(2026, 11, 25, 19, 5, tzinfo=UTC),
        header=load("header_140_live.json"),
        box=None,
        pbp=load("pbp_140_live.json"),
        standings=_standings(),
    )
    assert (attrs["team_score"], attrs["opponent_score"]) == (63, 58)
    assert attrs["quarter"] == 3
    assert attrs["clock"] == "Q3 04:21"
    assert attrs["last_play"] == "Sasha Vezenkov: Two Pointer (11 pt)"
    assert attrs["play_by_play"][0]["scoring"] is True
    assert attrs["play_by_play"][0]["is_team"] is True
    assert attrs["team_fouls"] is None  # blank in the feed -> None, not 0
    # Q1 32-29, Q2 17-15, Q3 in progress 14-14, no Q4 yet.
    assert attrs["quarter_scores"] == {"team": [32, 17, 14], "opponent": [29, 15, 14]}
    assert attrs["top_players"] is None


def test_header_quarters_with_overtime():
    header = {
        "CodeTeamA": "OLY",
        "ScoreA": "98",
        "ScoreB": "95",
        "ScoreQuarter1A": 20,
        "ScoreQuarter2A": 40,
        "ScoreQuarter3A": 60,
        "ScoreQuarter4A": 85,
        "ScoreQuarter1B": 22,
        "ScoreQuarter2B": 41,
        "ScoreQuarter3B": 63,
        "ScoreQuarter4B": 85,
        "ScoreExtraTimeA": 0,
        "ScoreExtraTimeB": 0,
    }
    q = parser._quarters_from_header(header, True)
    assert q == {"team": [20, 20, 20, 25, 13], "opponent": [22, 19, 22, 22, 10]}


def test_away_perspective():
    """Following Hapoel: same game, sides flipped."""
    games = parser.team_games(load("games.json")["data"], "HTA")
    game = next(g for g in games if g["gameCode"] == 140)
    attrs = parser.build_game_attributes(
        game=game,
        state=STATE_POST,
        team_code="HTA",
        competition_name="EuroLeague",
        season_code="E2026",
        now=datetime(2026, 11, 26, 8, tzinfo=UTC),
        header=load("header_140_final.json"),
        box=load("boxscore_140.json"),
        pbp=None,
        standings=_standings(),
    )
    assert (attrs["team_score"], attrs["opponent_score"]) == (79, 104)
    assert attrs["team_homeaway"] == "away"
    assert attrs["team_winner"] is False
    assert attrs["quarter_scores"]["team"] == [29, 15, 22, 13]
    assert attrs["top_players"]["team"][0]["name"] == "Antonio Blakeney"
    assert attrs["team_fouls"] == 20


def test_pre_game_attributes():
    games = _oly_games()
    game = next(g for g in games if g["gameCode"] == 150)
    attrs = parser.build_game_attributes(
        game=game,
        state=STATE_PRE,
        team_code="OLY",
        competition_name="EuroLeague",
        season_code="E2026",
        now=datetime(2026, 11, 27, 15, tzinfo=UTC),
        standings=_standings(),
    )
    assert attrs["opponent_name"] == "ASVEL"
    assert attrs["kickoff_in"] == "in 7 days"
    assert attrs["date"] == "2026-12-04T19:15:00+00:00"
    assert (attrs["team_record"], attrs["opponent_record"]) == ("11-3", "4-10")
    assert (attrs["team_position"], attrs["opponent_position"]) == (1, 19)
    assert attrs["opponent_form"] == ["L"] * 5
    assert attrs["team_score"] is None and attrs["clock"] is None
    assert attrs["capacity"] == 8300


def test_team_stats_and_leaders():
    stats = parser.parse_team_stats(load("team_stats_oly.json")[0])
    assert stats["points"] == 90.4
    assert (stats["fouls"], stats["fouls_drawn"]) == (18.4, 20.5)
    assert (stats["ftm"], stats["fta"]) == (15.0, 19.6)
    assert (stats["fg2_pct"], stats["fg3_pct"], stats["ft_pct"]) == (60.2, 34.0, 76.6)
    leaders = parser.parse_leaders(load("leaders.json"), "OLY")
    ranks = {(r["category"], r["name"]): r["rank"] for r in leaders["team"]}
    assert ranks[("pir", "Sasha Vezenkov")] == 1
    assert ranks[("points", "Sasha Vezenkov")] == 2
    assert ranks[("assists", "Codi Miller-McIntyre")] == 4
    assert leaders["league"]["points"][0]["name"] == "Nadir Hifi"


def test_shots_match_box_score():
    shots = parser.parse_shots(load("points_140.json"), "OLY")["team"]
    assert len(shots) == 70  # free throws excluded
    twos = [s for s in shots if s[3] == 2]
    threes = [s for s in shots if s[3] == 3]
    # Same as the box score: 26/40 twos, 12/30 threes.
    assert (sum(s[2] for s in twos), len(twos)) == (26, 40)
    assert (sum(s[2] for s in threes), len(threes)) == (12, 30)


def test_scoring_plays_in_order_with_scores():
    plays = parser.scoring_plays(load("pbp_140_final.json"), "OLY")
    # The fixture's Q3 excerpt and Q4 finish: Fournier FT, Vezenkov 2, then three in Q4.
    assert [(p["quarter"], p["player"], p["type"], p["points"]) for p in plays] == [
        (3, "Evan Fournier", "free_throw", 1),
        (3, "Sasha Vezenkov", "two_pointer", 2),
        (4, "Evan Fournier", "two_pointer", 2),
        (4, "Evan Fournier", "three_pointer", 3),
        (4, "Cory Joseph", "two_pointer", 2),
    ]
    last = plays[-1]
    assert (last["team_score"], last["opponent_score"], last["clock"], last["side"]) == (
        104,
        79,
        "00:02",
        "team",
    )
    assert [p["seq"] for p in plays] == sorted(p["seq"] for p in plays)


def test_scoring_plays_from_the_away_side():
    plays = parser.scoring_plays(load("pbp_140_final.json"), "HTA")
    assert all(p["side"] == "opponent" for p in plays)  # Hapoel didn't score in these excerpts
    assert (plays[-1]["team_score"], plays[-1]["opponent_score"]) == (79, 104)


def test_scoring_plays_reads_the_fourth_quarter_once():
    pbp = load("pbp_140_final.json")
    pbp["FourthQuarter"] = pbp["ForthQuarter"]  # both spellings present
    assert len(parser.scoring_plays(pbp, "OLY")) == 5
    assert (
        len([p for p in parser.parse_play_by_play(pbp, "OLY", limit=99)["plays"] if p["quarter"] == 4]) == 7
    )


def test_streak_record_and_result_text():
    games = _oly_games()
    played = [g for g in games if g.get("played")]
    # Real results, oldest first: ... L (R10), W, W, W, W (R14).
    assert parser.streak(played, "OLY") == "W4"
    assert parser.streak([g for g in played if g["round"] <= 10], "OLY") == "L1"
    assert parser.streak([], "OLY") is None
    assert parser.result_text(parser.summarize_game(played[-1], "OLY")) == "W 104-79 vs HTA"
    tel = next(g for g in played if g["gameCode"] == 117)
    assert parser.result_text(parser.summarize_game(tel, "OLY")) == "W 97-95 @ MTA"
    assert parser.result_text(None) is None


def test_games_behind_playoff_and_play_in_spots():
    rows = parser.parse_standings(load("standings_r14.json"))
    assert parser.games_behind(rows, "OLY", 6) == 0.0  # 1st
    assert parser.games_behind(rows, "RED", 6) == 0.0  # 8-6, level with 6th on record but 7th
    assert parser.games_behind(rows, "HTA", 6) == 1.0  # 7-7 vs Real Madrid 8-6
    assert parser.games_behind(rows, "BAS", 10) == 6.0  # 2-12 vs Zalgiris 8-6
    assert parser.games_behind(rows, "XXX", 6) is None


def test_summarize_game():
    games = _oly_games()
    tel = next(g for g in games if g["gameCode"] == 117)
    summary = parser.summarize_game(tel, "OLY")
    assert summary["homeaway"] == "away"
    assert (summary["team_score"], summary["opponent_score"], summary["won"]) == (97, 95, True)


def test_humanize():
    now = datetime(2026, 11, 27, 15, tzinfo=UTC)
    assert parser.humanize_delta(datetime(2026, 11, 27, 18, tzinfo=UTC), now) == "in 3 hours"
    assert parser.humanize_delta(datetime(2026, 11, 27, 14, tzinfo=UTC), now) == "an hour ago"
    assert parser.humanize_delta(datetime(2026, 11, 27, 15, 30, tzinfo=UTC), now) == "in 30 minutes"


def test_countdown_counts_calendar_days_in_the_home_assistant_time_zone():
    """Fri 21:15 in Nicosia says 'in 5 days' all Sunday, not 6 in the morning."""
    tz = ZoneInfo("Asia/Nicosia")
    tip = datetime(2026, 12, 4, 19, 15, tzinfo=UTC)
    for hour in (6, 10, 13, 21):  # UTC; 08:00 to 23:00 in Nicosia
        now = datetime(2026, 11, 29, hour, tzinfo=UTC)
        assert parser.humanize_delta(tip, now, tz) == "in 5 days"
    assert parser.humanize_delta(tip, datetime(2026, 11, 29, 22, 1, tzinfo=UTC), tz) == "in 4 days"
    assert parser.humanize_delta(tip, datetime(2026, 12, 3, 8, tzinfo=UTC), tz) == "tomorrow"
    assert parser.humanize_delta(tip, datetime(2026, 12, 4, 5, tzinfo=UTC), tz) == "today"
    assert parser.humanize_delta(tip, datetime(2026, 12, 4, 16, 15, tzinfo=UTC), tz) == "in 3 hours"


# ---------------------------------------------------------------- v0.3.0


def test_league_ranks_read_percent_strings_and_flip_turnovers():
    ranks = parser.parse_league_ranks(load("team_traditional.json"), "OLY")
    assert ranks["fg3_pct"]["rank"] == 15 and ranks["fg3_pct"]["value"] == 34.0
    to = ranks["turnovers"]
    assert to["lower_is_better"] is True and to["best"] < to["worst"] and to["rank"] == 8
    # Fouls committed: fewer is better (Olympiacos commit the fewest); fouls drawn: more is better.
    assert ranks["fouls"] == {
        "value": 18.4,
        "rank": 1,
        "teams": 20,
        "worst": 25.2,
        "best": 18.4,
        "average": 21.4,
        "lower_is_better": True,
    }
    assert ranks["fouls_drawn"]["rank"] == 13 and ranks["fouls_drawn"]["best"] == 23.0
    # Free throws attempted: more is better (getting to the line).
    assert ranks["fta"]["value"] == 19.6 and ranks["fta"]["rank"] == 11 and ranks["fta"]["best"] == 22.7
    assert parser.parse_league_ranks({}, "OLY") == {}
    # Other response shapes the endpoint has used.
    rows = load("team_traditional.json")["teams"]
    assert parser.parse_league_ranks({"data": rows}, "OLY") == parser.parse_league_ranks(rows, "OLY")


def test_attack_defence_counts_overtime_and_ranks():
    def g(h, hs, a, as_):
        return {
            "played": True,
            "local": {"club": {"code": h}, "score": hs},
            "road": {"club": {"code": a}, "score": as_},
        }

    games = [g("OLY", 100, "ASV", 80), g("ASV", 90, "MAD", 95), g("MAD", 70, "OLY", 72), {"played": False}]
    out = parser.attack_defence(games, "OLY")
    assert out == {
        "scored": 86.0,
        "allowed": 75.0,
        "net": 11.0,
        "scored_rank": 1,
        "allowed_rank": 1,
        "league_average": 84.5,
        "teams": 3,
    }
    assert parser.attack_defence(games, "BAR") is None


def test_season_form_margins_oldest_first():
    form = parser.season_form([g for g in _oly_games() if g.get("played")], "OLY")
    assert [f["margin"] for f in form] == [17, 2, -2, 23, 5, 5, -3, 8, 6, -5, 29, 2, 16, 25]
    assert form[2] == {
        "round": 3,
        "date": "2026-10-01T18:00:00+00:00",
        "opponent_abbr": "VIR",
        "homeaway": "away",
        "team_score": 94,
        "opponent_score": 96,
        "margin": -2,
    }


def test_shot_zones():
    assert parser.shot_zone(10, 20, 2) == "rim"
    assert parser.shot_zone(200, 300, 2) == "paint"
    assert parser.shot_zone(400, 300, 2) == "mid_range"
    assert parser.shot_zone(700, 50, 3) == "corner_three"
    assert parser.shot_zone(700, 300, 3) == "above_break_three"
    one = parser.zone_counts(load("points_140.json"), "OLY")
    assert sum(a for _, a in one.values()) == 70 and sum(m for m, _ in one.values()) == 38
    season = parser.merge_zones([one, one])
    assert (season["games"], season["made"], season["attempts"]) == (2, 76, 140)
    rim = season["zones"]["rim"]
    assert rim["pct"] == round(100 * rim["made"] / rim["attempts"], 1)
    assert parser.merge_zones([]) is None


def test_evolution_from_either_side():
    evo = load("evolution_140.json")
    home = parser.parse_evolution(evo, True)
    away = parser.parse_evolution(evo, False)
    assert home["team"][-1] == 104 and away["team"][-1] == 79
    assert (away["largest_lead"], away["largest_lead_minute"]) == (6, 12)
    assert parser.parse_evolution({}, True) is None


def test_head_to_head_newest_first():
    past = []
    for season in ("E2025", "E2024"):
        past += load(f"games_{season}.json")["data"]
    h2h = parser.head_to_head(past, "OLY", "ASV")
    assert [m["season"] for m in h2h["meetings"]] == ["E2025", "E2025", "E2024", "E2024"]
    assert [m["won"] for m in h2h["meetings"]] == [True, True, False, True]
    assert h2h["meetings"][0]["homeaway"] == "away"
    assert parser.head_to_head(past, "OLY", "ASV", limit=2)["wins"] == 2
    assert parser.head_to_head(past, "OLY", "MAD") is None


def test_round_scoreboard():
    board = parser.round_scoreboard(load("games.json")["data"], [13, 14, 15, 99])
    assert [r["round"] for r in board["rounds"]] == [13, 14, 15]
    r14 = board["rounds"][1]["games"]
    oly = next(g for g in r14 if g["game_code"] == 140)
    assert (oly["home"], oly["home_score"], oly["away"], oly["away_score"]) == ("OLY", 104, "HTA", 79)
    r15 = board["rounds"][2]["games"]
    assert len(r15) == 10 and not any(g["played"] for g in r15)
    assert r15[0]["home_score"] is None
    assert [g["date"] for g in r15] == sorted(g["date"] for g in r15)
    assert len(board["crests"]) == 20


def test_round_scoreboard_has_the_whole_season_by_default():
    games = load("games.json")["data"]
    board = parser.round_scoreboard(games, current=15)
    numbers = [r["round"] for r in board["rounds"]]
    assert numbers == sorted({g["round"] for g in games if isinstance(g.get("round"), int)})
    assert numbers[0] == 1 and numbers[-1] > 16
    assert board["current"] == 15


# ---------------------------------------------------------------- v0.6.0


def test_league_table_takes_every_figure_from_the_three_api_tables():
    table = parser.league_table(
        load("team_traditional.json"), load("team_advanced.json"), load("team_opponents.json")
    )
    assert len(table["clubs"]) == 20
    oly = table["clubs"]["OLY"]
    # Traditional, advanced and opponents tables, as the API gives them (Sofascore agrees).
    assert (oly["points"], oly["fg2m"], oly["fg3m"], oly["oreb"], oly["blocks_against"]) == (
        90.4,
        24.0,
        9.1,
        12.4,
        1.4,
    )
    assert (oly["efg_pct"], oly["ts_pct"], oly["ast_to"], oly["oreb_pct"]) == (56.5, 60.0, 1.6, 35.9)
    assert (oly["allowed"], oly["opp_fg3_pct"], oly["forced_turnovers"]) == (81.3, 35.2, 15.1)
    assert set(table["lower_is_better"]) == {
        "allowed",
        "opp_fg2_pct",
        "opp_fg3_pct",
        "turnovers",
        "tov_ratio",
        "fouls",
        "blocks_against",
    }
    # Each club's own colour, for the other side of the Vs tab.
    assert table["colors"]["PAN"] == "#007A33" and table["colors"]["OLY"] == "#C62828"
    # A table that isn't there (the EuroCup's advanced one, say): its figures are simply left out.
    only_traditional = parser.league_table(load("team_traditional.json"))
    assert (
        "efg_pct" not in only_traditional["clubs"]["OLY"]
        and only_traditional["clubs"]["OLY"]["fg2_pct"] == 60.2
    )
    assert parser.league_table({}) == {}


def _roster(**kw):
    return parser.parse_roster(
        kw.get("people", load("roster_oly.json")),
        kw.get("stats", load("players_traditional.json")),
        "OLY",
        datetime(2026, 9, 24, 18, tzinfo=UTC),
        datetime(2026, 11, 29, tzinfo=UTC),
    )


def test_roster_players_best_first_with_averages_and_the_staff():
    roster = _roster()
    players = roster["players"]
    assert len(players) == 18
    assert players[0] == {
        "code": "003469",
        "name": "Sasha Vezenkov",
        "number": "14",
        "position": "Forward",
        "country": "GRE",
        "height": 206,
        "headshot": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjCjnONx/cdb64620-0a73-4980-8325-da950d4aeaed.png",
        "joined": None,
        "stats": {
            "games": 14,
            "starts": None,
            "minutes": 27.9,
            "points": 20.2,
            "rebounds": 6.1,
            "assists": 1.1,
            "steals": None,
            "blocks": None,
            "pir": 23.9,
        },
        # The trimmed fixture's figures, ranked among its 11 players (the real table has 228).
        "season": {
            "points": [20.2, 1],
            "pir": [23.9, 1],
            "minutes": [27.9, 2],
            "assists": [1.1, 6],
            "rebounds": [6.1, 1],
        },
    }
    assert roster["pool"] == 11
    assert [p["name"] for p in players[:3]] == ["Sasha Vezenkov", "Evan Fournier", "Mbaye Ndiaye"]
    # Players without averages come last, by number; another club's players never show up.
    assert [p["number"] for p in players[10:]] == ["4", "8", "9", "21", "22", "29", "42", "55"]
    assert "PLAYER" not in " ".join(p["name"].upper() for p in players)
    # Staff other than the coaches (team followers, score crew…) are left out.
    assert roster["head_coach"] == "Georgios Bartzokas"
    assert roster["assistants"] == [
        "Christos Pappas",
        "Giannis Kalampokis",
        "Stefanos Triantafyllos",
        "Georgios Bozikas",
    ]
    assert "Georgios Statharas" not in str(roster)


def test_roster_marks_signings_and_drops_departures():
    joined = {p["name"]: p["joined"] for p in _roster()["players"] if p["joined"]}
    # Signed after the season's first game (24 Sep).
    assert joined == {"Bryant Dunston": "2026-09-28", "John Konchar": "2026-10-28"}
    people = load("roster_oly.json")
    for e in people:
        if e["person"]["name"] == "WARD, TYSON":
            e["endDate"] = "2026-11-20T00:00:00"
        if e["person"]["name"] == "JONES, TYRIQUE":
            e["active"] = False
    names = [p["name"] for p in _roster(people=people)["players"]]
    assert "Tyson Ward" not in names and "Tyrique Jones" not in names and len(names) == 16


def test_roster_is_careful_with_what_it_passes_on():
    people = load("roster_oly.json")
    people[1]["images"] = {"headshot": "javascript:alert(1)"}
    people[4]["images"] = {"headshot": "https://evil.example/x.png"}
    people[2]["person"]["code"] = "../../x"
    roster = _roster(people=people, stats={})
    assert all(
        p["headshot"] is None or p["headshot"].startswith("https://media-cdn.cortextech.io/")
        for p in roster["players"]
    )
    assert sum(1 for p in roster["players"] if p["headshot"] is None) == 2
    assert len(roster["players"]) == 17
    assert all("stats" not in p for p in roster["players"])
    assert parser.parse_roster([], {}, "OLY", None) == {}


# ---------------------------------------------------------------- v0.7.0 EuroCup

EUROCUP = FORMATS["U"]


def test_eurocup_table_has_groups_and_the_line_after_fourth():
    rows = parser.parse_standings(load("standings_U2026_r10.json"), EUROCUP)
    assert len(rows) == 32
    group_a = [r for r in rows if r["group"] == "A"]
    assert [r["code"] for r in sorted(group_a, key=lambda r: r["position"])] == [
        "JER",
        "ARI",
        "LEM",
        "TRT",
        "RIG",
        "LJU",
        "RTK",
        "BGS",
    ]
    # Top four go through; there's no play-in.
    assert [r["zone"] for r in sorted(group_a, key=lambda r: r["position"])] == ["playoffs"] * 4 + [None] * 4
    # The EuroLeague's table has no groups.
    assert {r["group"] for r in parser.parse_standings(load("standings_r14.json"))} == {None}


def test_eurocup_race_is_within_the_group():
    rows = [r for r in parser.parse_standings(load("standings_U2026_r10.json"), EUROCUP) if r["group"] == "A"]
    race = parser.playoff_race(rows, [], "JER", EUROCUP)
    # 7 games left of 14 (a double round-robin of eight).
    assert race["games_remaining"] == 7
    assert race["playoffs"] == {"line": 4, "status": "in", "inside": True, "games": 4.0, "rival": "RIG"}
    assert race["play_in"] is None
    assert parser.games_behind(rows, "RIG", EUROCUP.playoff_spots) == 0.0


def _ko(code: int, phase: str, home: str, away: str, hs=None, as_=None, day: int = 1):
    played = hs is not None
    return {
        "gameCode": code,
        "played": played,
        "phaseType": {"code": phase},
        "group": {"rawName": "Quarterfinals A"},
        "utcDate": f"2027-02-{day:02d}T18:00:00Z",
        "local": {"club": {"code": home}, "score": hs},
        "road": {"club": {"code": away}, "score": as_},
    }


def test_eurocup_knockout_rounds_are_best_of_three_with_their_names():
    games = [
        _ko(1, "4F", "JER", "MAN", 90, 80, 1),
        _ko(2, "4F", "MAN", "JER", 85, 88, 4),
        _ko(3, "4F", "JER", "MAN", day=7),
    ]
    assert parser.game_label(games[1], games, EUROCUP) == "Quarterfinals · Game 2"
    state = parser.series_state(games, games[1], "JER", EUROCUP)
    assert (state["best_of"], state["wins"], state["decided"], state["status"]) == (
        3,
        2,
        True,
        "JER win the series 2-0",
    )
    # The "if necessary" game 3 is dropped once the series is decided.
    assert [g["gameCode"] for g in parser.drop_unneeded(games, "JER", EUROCUP)] == [1, 2]
    # Other round codes the API uses for the EuroCup.
    final = _ko(9, "Final", "JER", "NAP")
    assert parser.game_label(final, [final], EUROCUP) == "Finals · Game 1"
    assert parser.postseason_attributes(final, [final], "JER", {}, EUROCUP)["round_name"] == "Finals · Game 1"
    # The EuroCup gets its knockout rounds instead of the EuroLeague's bracket.
    assert "knockout" in parser.parse_bracket(games, [], EUROCUP)


def test_eurocup_knockout_rounds_round_by_round_with_group_seeds():
    rows = parser.parse_standings(load("standings_U2026_r10.json"), EUROCUP)
    games = [
        _ko(1, "8F", "JER", "VNC", 90, 80, 1),
        _ko(2, "8F", "VNC", "JER", 70, 75, 4),
        _ko(3, "8F", "JER", "VNC", day=7),
        _ko(4, "8F", "BUR", "MAN", 81, 77, 2),
    ]
    out = parser.parse_bracket(games, rows, EUROCUP)
    rounds = out["knockout"]
    assert [(r["name"], r["size"], r["best_of"]) for r in rounds] == [
        ("Eighthfinals", 8, 3),
        ("Quarterfinals", 4, 3),
        ("Semifinals", 2, 3),
        ("Finals", 1, 3),
    ]
    first, second = rounds[0]["series"]
    assert (first["top"]["code"], first["top"]["seed"], first["bottom"]["code"], first["bottom"]["seed"]) == (
        "JER",
        "A1",
        "VNC",
        "B4",
    )
    # 2-0: decided, and the "if necessary" game 3 is left out.
    assert (first["winner"], first["top"]["wins"], len(first["games"])) == ("JER", 2, 2)
    assert (second["winner"], second["top"]["wins"], second["bottom"]["wins"]) == (None, 1, 0)
    # Rounds not on the schedule yet: empty, for the card to show as places to be decided.
    assert rounds[1]["series"] == [] and out["champion"] is None
    assert parser.parse_bracket([], rows, EUROCUP) is None


def test_player_figures_rank_against_every_player_in_the_tables():
    trad = {
        "players": [
            {"player": {"code": "A", "team": {"code": "OLY"}}, "pointsScored": 20.0, "turnovers": 1.0},
            {"player": {"code": "B", "team": {"code": "PAN"}}, "pointsScored": 25.0, "turnovers": 3.0},
            {"player": {"code": "C", "team": {"code": "OLY"}}, "pointsScored": 25.0, "turnovers": 0.5},
        ]
    }
    adv = {"players": [{"player": {"code": "A", "team": {"code": "OLY"}}, "trueShootingPercentage": "70.5%"}]}
    figures, pool = parser.player_figures(trad, adv, "OLY")
    assert pool == 3 and set(figures) == {"A", "C"}
    # Ties share the better rank; fewer turnovers is better.
    assert figures["A"]["points"] == [20.0, 3] and figures["C"]["points"] == [25.0, 1]
    assert figures["A"]["turnovers"] == [1.0, 2] and figures["C"]["turnovers"] == [0.5, 1]
    assert figures["A"]["ts_pct"] == [70.5, 1] and "ts_pct" not in figures["C"]


def test_shown_codes_for_clubs_named_after_old_sponsors():
    assert parser.shown_code("PAM") == "VBC"
    assert parser.shown_code("ULK") == "FBT"
    assert parser.shown_code("IST") == "EFS"
    assert parser.shown_code("TEL") == "MTA"
    assert parser.shown_code("MAD") == "RMB"
    assert parser.shown_code("OLY") == "OLY"
    assert parser.shown_code(None) == ""
