# **EuroLeague Tracker**

<p align="center">

[![Marketplace Default](https://img.shields.io/badge/Marketplace-Default-41BDF5.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Big-Edge2297&repository=ha-euroleague-tracker&category=integration)
[![GitHub release](https://img.shields.io/github/v/release/Big-Edge2297/ha-euroleague-tracker?style=flat-square)](https://github.com/Big-Edge2297/ha-euroleague-tracker/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Big-Edge2297/ha-euroleague-tracker/total?style=flat-square&label=downloads)](https://github.com/Big-Edge2297/ha-euroleague-tracker/releases)
[![Latest release downloads](https://img.shields.io/github/downloads/Big-Edge2297/ha-euroleague-tracker/latest/total?style=flat-square&label=latest%20release)](https://github.com/Big-Edge2297/ha-euroleague-tracker/releases/latest)
[![Validate](https://img.shields.io/github/actions/workflow/status/Big-Edge2297/ha-euroleague-tracker/validate.yml?branch=main&style=flat-square&label=validate)](https://github.com/Big-Edge2297/ha-euroleague-tracker/actions/workflows/validate.yml)

</p>

<p align="center">
  <img src="docs/images/banner.png" alt="EuroLeague Tracker: live scores, standings and stats for your team, in Home Assistant" width="100%">
</p>

Follow your **EuroLeague** or **EuroCup** basketball team in Home Assistant: live score and play-by-play, the next game with a countdown and head to head, the standings with the playoff race, the whole round's scoreboard, season stats ranked against the league, your squad, any club side by side with yours, and the play-in, playoffs and Final Four as a bracket. The season's games also appear in your Home Assistant calendar. A dashboard card ships with the integration, with no separate install.

> [!NOTE]
> This is an unofficial project, not affiliated with or endorsed by Euroleague Basketball. It reads the same public data feeds as the EuroLeague website.

## Features

- **Game sensor**, compatible with [ha-teamtracker](https://github.com/vasqued2/ha-teamtracker): state `PRE`, `IN`, `POST` or `NOT_FOUND`, plus the attributes teamtracker uses. [ha-teamtracker-card](https://github.com/vasqued2/ha-teamtracker-card) works with it unchanged.
- **Live games**: score, quarter and clock (the card counts the clock down between updates while it runs), a badge for timeouts, coach's challenges and breaks between quarters, quarter-by-quarter scores, then a switch between **Stats** (the two teams side by side: shooting with percentages, rebounds, assists, steals, blocks, turnovers, fouls, timeouts, bench points, biggest run and lead), the **Box score**, the **Plays** with the current scoring run, and the **Flow** (score-flow chart, timeouts left, team fouls this quarter and who is in the bonus). The card pulses when your team scores and throws confetti when they win.
- **Box score**: every player of both clubs, live and after the game: points, rebounds, assists and PIR, with minutes, shooting, steals, turnovers, blocks and fouls under each. Tap one of your players to open his page.
- **Final result**: the same switch (Stats, Box score, Plays, Flow with the game's shot chart), the coaches and the referees.
- **Next game**: tip-off in your time zone, a countdown in calendar days ("tomorrow", "in 5 days", then hours and minutes on the day), both teams' league position, last 5, home/away record, last 10, point difference and the last meetings between the two teams.
- **Standings**: the full table, with your team's position as the sensor state and the playoff and play-in lines. The standings sensor also has the playoff race for automations: how many games clear of (or behind) each line, and when a place is clinched or out of reach.
- **Play-in, playoffs and Final Four**: proper round names ("Playoffs · Game 3"), the best-of-five series score, seeds, and the Final Four's neutral venue. Once the regular season ends, the Standings view becomes a bracket.
- **Calendar**: every game of the season in Home Assistant's calendar, with the results added as they come in.
- **Round scoreboard**: every game of the round, with arrows through the whole season; tap the round's title to come back to your team's round. Your team's round and the one before show the round's top PIR, from each game's box score.
- **Season stats**: 33 figures in five boxes (Summary, Offence, Rebounds, Defence, Other), each with its rank among all clubs, straight from the EuroLeague's three team tables (traditional, advanced and opponents). A Form tab: streak, last 5 and 10, home and away records, every game's margin (10 at a time, away games outlined) and the team's position after each round. The season's shooting by court zone. A Vs tab that puts your team side by side with any club in the same five boxes, with your head to head.
- **Roster**: the Players tab lists the whole squad best-first by PIR (top 8, then "Show all"), with number, position, country, height, games, minutes and points, rebounds, assists and PIR per game (tap a column to sort), their league-leader ranks, mid-season signings tagged NEW, and the coaching staff. Tap a player for his page: his season in the same five boxes as the Team tab, each figure ranked among every player in the EuroLeague's player tables.
- **League leaders**: the top five in points, rebounds, assists and PIR, with your players marked (when "Fetch league leaders" is on).
- **Follow players**: pick players in the options; each gets a sensor with their points in the latest game (live during it) and their season, and an event entity for their baskets and 20- and 30-point games, double- and triple-doubles.
- **An event for every basket**: *Team scored* and *Opponent scored* fire once per free throw, two- or three-pointer, with the player and the score, ready to flash your lights. A delay option lines them up with a TV stream that runs behind.
- **Game events** for tip-off, quarter ends, lead changes, scoring runs, close games, overtime, player milestones and the final buzzer.
- **Entities for everything you'd automate on**: next game (a timestamp), game status, live on/off, both scores, the opponent, plus last result, record, streak, point difference and games behind the playoffs.
- **Bundled cards**: the full card with four themes (follow Home Assistant, dark, light, team colours) and a visual editor, and a compact one-line card for sections dashboards.
- **Blueprints** you can import in one click: flash the lights when your team scores, a final-score notification, a tip-off reminder, a game-day reminder with both clubs' places and spoken announcements on a speaker.
- **Tile card features**: the live score or result, and the next game, as small rows under a Home Assistant tile card.
- **Adaptive polling**: every 15 minutes between games, every minute before tip-off, every 15 seconds during a game (adjustable). During a game only the score, clock and plays are read at that pace (from both the Header and the play-by-play, taking whichever is further on: the Header can lag a minute); the box score and team comparison every 30 seconds, shots and score flow every minute. A game EuroLeague's feeds keep "live" after the buzzer is shown as final once the plays end it, or after 3 quiet minutes at 0:01 or less. After errors it waits longer between tries, up to 15 minutes, and respects EuroLeague's rate limits.
- Follow several teams, in EuroLeague and EuroCup, by adding the integration once per team, and show up to three of them in one card.

## Installation

### Marketplace (recommended)

EuroLeague Tracker is in the Home Assistant Marketplace, built into Home Assistant 2026.11 and newer:

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Big-Edge2297&repository=ha-euroleague-tracker&category=integration)

Or by hand:

1. Go to **Settings → Marketplace** and search for **EuroLeague Tracker**.
2. Open it and install it.
3. Set it up as below. Updates need a restart of Home Assistant.

Installed it through HACS before? Nothing to do: when you update to 2026.11, the Marketplace takes over, and the integration stays installed and keeps getting updates.

### Manual

1. Download `euroleague_tracker.zip` from the [latest release](https://github.com/Big-Edge2297/ha-euroleague-tracker/releases/latest).
2. Unzip it into `config/custom_components/euroleague_tracker/`.
3. Restart Home Assistant.

### Removing

1. Go to **Settings → Devices & services → EuroLeague Tracker**, open each team's three-dot menu and choose **Delete**. This also removes its saved shot zones.
2. In **Settings → Marketplace**, open **EuroLeague Tracker** and remove it. For a manual install, delete `config/custom_components/euroleague_tracker/` instead.
3. Restart Home Assistant. Remove the card from your dashboards; the card file goes away with the integration.

## Setup

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=euroleague_tracker)

1. **Settings → Devices & services → Add integration → EuroLeague Tracker**.
2. Choose **EuroLeague** or **EuroCup**.
3. Pick your team.

The card registers itself, so you can add it straight away: edit a dashboard → **Add card** → **EuroLeague Tracker**.

### Options

Open the integration and click **Configure**:

| Option | Default | What it does |
|---|---|---|
| Update interval during live games | 15 s | How often the score and clock refresh while a game is on (5–120 s). Each refresh is two requests; the heavier feeds keep their own 30–60 s pace. |
| Keep showing the final result for | 24 h | How long the game sensor stays on `POST` before switching to the next game. |
| Delay live events by | 0 s | Holds baskets, lead changes and other live events back, so lights and notifications match a TV or stream that runs behind the live data. Usually 20–60 s. |
| Fetch league leaders | on | League leader rankings (a larger download, refreshed twice a day). |
| Players to follow | none | Pick players from the roster; each gets a sensor and an event entity (see below). A player who leaves the club keeps their entities, marked `on_roster: false`. Taking a player out of the list removes both entities. |

## Entities

Each team adds a device. For Olympiacos in the EuroLeague (entity ids start with `olympiacos_piraeus_euroleague_`):

| Entity | Example state | Notes |
|---|---|---|
| `event.…_team_scored` | `three_pointer` | Fires once per basket: `free_throw`, `two_pointer` or `three_pointer`, with `player`, `player_code`, `points`, `team_score`, `opponent_score`, `quarter`, `clock` |
| `event.…_opponent_scored` | `two_pointer` | The same for the other team |
| `event.…_game_events` | `lead_change` | `game_started`, `quarter_end`, `lead_change`, `scoring_run`, `close_game`, `overtime`, `milestone`, `game_final` (with `won`). See [Game events](#game-events) |
| `sensor.…_game` | `PRE` / `IN` / `POST` / `NOT_FOUND` | teamtracker-compatible; every game detail as attributes |
| `sensor.…_game_status` | Upcoming / Live / Final / No game | The same state, readable and translated |
| `binary_sensor.…_live` | on | On while the game is being played |
| `sensor.…_next_game` | 4 Dec, 21:15 | A timestamp: use it in time triggers |
| `sensor.…_team_score`, `sensor.…_opponent_score` | 63, 58 | During and after a game |
| `sensor.…_opponent` | ASVEL | With the opponent's crest on a light disc as its picture, so dark crests show on any theme |
| `calendar.…_schedule` | on during a game | Every game of the season; results in the description (installed before v0.4.2: `calendar.…_games`) |
| `sensor.…_standings_position` | 1 | The full table, the playoff race, the round scoreboard and, in the postseason, the bracket |
| `sensor.…_season_stats` | 90.4 pts/game | Per-game averages, league ranks, attack and defence, form, shot zones, league leader ranks, every club's figures and the roster |
| `sensor.…_sasha_vezenkov` | 21 pts | One per followed player: points in the latest game (live during it), with `game` (that game's line), `season` (averages), number, position and headshot |
| `event.…_sasha_vezenkov_events` | `three_pointer` | One per followed player: `free_throw`, `two_pointer`, `three_pointer`, `20_points`, `30_points`, `double_double`, `triple_double` |
| `sensor.…_last_result` | W 104-79 vs HTA | |
| `sensor.…_record` | 11-3 | |
| `sensor.…_streak` * | W4 | |
| `sensor.…_point_difference` * | +116 | |
| `sensor.…_games_behind_playoffs` * | 0 | Games behind 6th; `games_behind_play_in` (10th) as an attribute |

\* Disabled at first, to keep your entity list short: enable them from the integration's entity list. (Record and Last result are on from v0.4.2 for new installs; on an earlier install, enable them the same way.)

<details>
<summary>All game sensor attributes</summary>

**teamtracker-compatible:** `sport`, `league`, `event_name`, `date`, `kickoff_in` ("in 3 hours", "tomorrow", "in 5 days": days are calendar days in your Home Assistant time zone), `venue`, `location`, `team_abbr`, `team_id`, `team_name`, `team_record`, `team_homeaway`, `team_logo`, `team_colors`, `team_score`, `team_winner`, `team_timeouts`, the same `opponent_*` set, `quarter`, `clock`, `last_play`, `last_update`, `api_message`.

**Live clock, timeouts and breaks:** `clock_running` (the clock moved since the last read), `clock_at` (when the clock was read), and `timeout` (`{side, tv, challenge}` while a timeout or a coach's challenge is on: `side` is `team` or `opponent`, empty for a TV timeout; `challenge` is true for a coach's challenge). Reviews the referees start themselves aren't in EuroLeague's feed. `period_break` (`{after}` between periods: `after` is the quarter just ended, 5 for overtime) is set from the play-by-play's End Period play until the next period starts. EuroLeague's feed has no running or timeout flag, so these are worked out from successive reads: a timeout is a team's timeout count going up, or the latest play being one, and it ends when the clock moves again.

**EuroLeague extras:** `competition`, `season`, `round`, `round_name`, `phase`, `game_code`, `team_position`, `opponent_position`, `team_form`, `opponent_form` (last 5, oldest first), `team_fouls`, `opponent_fouls`, `attendance`, `capacity`, `quarter_scores`, `top_players`, `box_score` (every player of both clubs: number, name, starter, minutes or none if he didn't play, points, 2P/3P/FT made and attempted, rebounds, assists, steals, turnovers, blocks, fouls and PIR), `game_stats` (per side: field goals, 2P, 3P and FT made/attempted with percentages, rebounds total, offensive and defensive, assists, steals, blocks, turnovers, fouls, PIR, and during and after a game timeouts used, bench points, biggest run and biggest lead), `play_by_play`, `shots`, `score_flow` (the score after every minute, with the biggest leads), `head_to_head` (the last five meetings with this opponent, from this season and the two before), `phase_code` (`RS`, `PI`, `PO` or `FF`), `series` (the best-of-five score, game number and every game of the series), `team_seed`, `opponent_seed`, `neutral_site`, `coach`, `previous_game`, `next_game`, `team_color`.

**Live details (v0.5.0):** `timeouts_left` and `quarter_fouls` (each `{team, opponent}`; fouls count for the current quarter, and overtime carries on from the 4th), `bonus` (`team`, `opponent`, `both` or empty: the side that shoots free throws from the opponent's 5th foul), `run` (`{side, points}` from 5-0), `coaches` (`{team, opponent}`) and `referees`. Timeouts, fouls, bonus and run are only filled in during a game; `team_fouls` and `opponent_fouls` stay the game totals.

**Season stats sensor:** `per_game`, `league_ranks` (value, rank, league worst, best and average for points, rebounds, assists, steals, turnovers, blocks, PIR, 2P%, 3P%, FT%, free throws attempted, fouls committed and fouls drawn), `attack_defence` (points scored and allowed per game, with ranks and the league average), `form` (every game's margin), `shot_zones` (made and attempted at the rim, in the paint, mid-range, corner threes and above-the-break threes), `team_leader_ranks`, `league_leaders`, `league_table` (every club's figures from the API's traditional, advanced and opponents tables, their colours, and which figures are better lower, for the Stats boxes and the Vs tab), `position_history` (the team's place and record after each round, from that round's table), `head_to_head` (the last five meetings with every club, by club code), `roster` (players with `code`, `name`, `number`, `position`, `country`, `height`, `headshot`, `joined` for mid-season signings, `followed`, season `stats` and `season`, his figures from the API's traditional and advanced player tables as `[value, rank]`; `head_coach`; `assistants`; `pool`, how many players the ranks are out of).

**Standings sensor:** `table`; `scoreboard`: every game of the season by round, with the clubs' crests, `current` (the round the card opens on) and `top_pir` on the team's round and the one before (the round's best PIR line, with how many finished games it covers); `playoff_race`: for the playoff (6th) and play-in (10th) lines, whether the team is inside, how many games clear or behind, the rival on the other side of the line and `clinched` / `eliminated` once it is certain; `bracket`: the play-in, the four playoff series and the Final Four, from the moment they are on the schedule.

The bulky attributes (`play_by_play`, `top_players`, `box_score`, `game_stats`, `quarter_scores`, `shots`, `score_flow`, `head_to_head`, `series`, the standings `table`, `scoreboard`, `playoff_race` and `bracket`, the season stats lists, the league table, the position history, every club's head to head and the roster) are left out of the recorder so they don't fill your database.

</details>

<details>
<summary>Where the season stats come from</summary>

- **The Stats boxes** show the EuroLeague's own figures from its three team tables (traditional, advanced and opponents), as the API gives them. The card only ranks them among all clubs; the Vs tab ranks both clubs from the same figures. Rank 1 is the best; for points allowed, opponents' shooting, turnovers, turnover ratio, fouls committed and blocks against that means the lowest. A figure a table doesn't have (the EuroCup has fewer) is left out.
- **Position by round** is the team's place in the EuroLeague's table after each round. Each finished round is read once, ten a minute on the first start; a round the API can't give after three tries is left out.
- **The round's top PIR** is the best PIR line in each finished game's box score, for your team's round and the one before. Each game is read once.
- **`attack_defence`** (points scored and allowed per game, kept for scripts) is worked out from every game played this season, so overtime counts.
- **Clinched and eliminated** are worked out from wins alone, counting every tie against your team, so they never appear too early.
- **Shot zones** add up the shot locations from each of your team's finished games. Each game is read once, ten at a time a minute apart, and saved, so after the first start the zones are complete within a few minutes and a restart doesn't read them again. While they fill in, the card says how many games are in so far ("10 of 14 games"). They are not read during a live game. A game with no shot data (a forfeit, say) is left out after three tries.

</details>

## The card

Add it from the card picker, or in YAML:

```yaml
type: custom:euroleague-tracker-card
entity: sensor.olympiacos_piraeus_euroleague_game
```

During and after a game, the Game tab keeps the score, clock and quarters at the top and adds a switch under them: **Stats** (opens first), **Box score**, **Plays** and **Flow**. Everything in Stats comes straight from EuroLeague's box score and live comparison feed; percentages are made ÷ attempted and field goals are 2P + 3P. The better side of each row is bold and in full colour (fewer is better for turnovers, fouls and timeouts).

| Option | Default | Description |
|---|---|---|
| `entity` | required | The game sensor of your team. In the editor you pick the team by name. |
| `second_entity`, `third_entity` | none | Up to two more teams you follow (their game sensors). See [Several teams](#several-teams-in-one-card). |
| `view` | `tabs` | `tabs` (Game, Standings, Stats, Round), or just one of `game`, `standings`, `stats`, `round`. |
| `theme` | `auto` | `auto` follows your Home Assistant theme; also `dark`, `light`, `team`. A club colour that would be hard to see on the card (black or dark navy on a dark theme, yellow or white on a light one) is lightened or darkened to stay visible. |
| `team_color` | club colour | Any hex colour, used for accents and for the `team` theme background. |
| `play_by_play_rows` | `4` | Plays shown in the Plays view (0 hides the view). |
| `standings_rows` | all | Show fewer rows, centred on your team. |
| `show_shot_chart` | `true` | The game's shot chart, in the Flow view of a finished game. |
| `show_round_tab` | `true` | The Round tab with the round's scoreboard, with live scores and clocks while games are on. |
| `animations` | `true` | The pulse when your team scores and the confetti when they win. They are always off if your device asks for reduced motion. |
| `standings_entity`, `stats_entity` | found automatically | Only needed if you renamed the sensors. |

### Several teams in one card

Follow each team first (add the integration once per team), then pick up to two more in the card's editor, under **Second team** and **Third team**, or in YAML. The editor lists your teams by name, and offers only teams from the main team's competition: a EuroLeague card can't mix in a EuroCup team.

```yaml
type: custom:euroleague-tracker-card
entity: sensor.olympiacos_piraeus_euroleague_game
second_entity: sensor.real_madrid_euroleague_game
third_entity: sensor.panathinaikos_euroleague_game
```

A chip for each team sits above the tabs, with the live score or the next tip-off. The card always opens on your main team (the chips show if another is live); tap a chip to switch, and the Standings, Stats and Round tabs follow. Three is the most that fits across a phone; with three on a narrow screen, the tip-off time gets its own line in each chip. The compact card takes the same options and shows one row per team, live games first.

### Compact card

One row for a sections dashboard: the next game, the live score with the latest play, or the result (with the series score in the playoffs). Tap it for the game's details. Pick **EuroLeague Tracker (compact)** in the card picker, or:

```yaml
type: custom:euroleague-tracker-compact-card
entity: sensor.olympiacos_piraeus_euroleague_game
```

It takes `entity`, `theme` and `team_color`.

### Tile card features

Two small rows for Home Assistant's own tile card, on a team's *Game* sensor: **EuroLeague score** (the live score with the quarter and clock, then the result) and **EuroLeague next game** (the opponent, tip-off time and countdown). Add a tile card for the Game sensor, then pick them under **Features**, or:

```yaml
type: tile
entity: sensor.olympiacos_piraeus_euroleague_game
features:
  - type: custom:euroleague-tracker-score-feature
  - type: custom:euroleague-tracker-next-feature
```

### Themes

| | Dark | Light | Team colours |
|---|---|---|---|
| Next game | ![](docs/images/next-game-dark.png) | ![](docs/images/next-game-light.png) | ![](docs/images/next-game-team.png) |
| Live | ![](docs/images/live-dark.png) | ![](docs/images/live-light.png) | ![](docs/images/live-team.png) |
| Final | ![](docs/images/final-dark.png) | ![](docs/images/final-light.png) | ![](docs/images/final-team.png) |
| Standings | ![](docs/images/standings-dark.png) | ![](docs/images/standings-light.png) | ![](docs/images/standings-team.png) |
| Stats · Team | ![](docs/images/stats-dark.png) | ![](docs/images/stats-light.png) | ![](docs/images/stats-team.png) |
| Stats · Form | ![](docs/images/stats-form-dark.png) | ![](docs/images/stats-form-light.png) | ![](docs/images/stats-form-team.png) |
| Stats · Players | ![](docs/images/stats-players-dark.png) | ![](docs/images/stats-players-light.png) | ![](docs/images/stats-players-team.png) |
| Stats · Vs | ![](docs/images/stats-vs-dark.png) | ![](docs/images/stats-vs-light.png) | ![](docs/images/stats-vs-team.png) |
| Stats · Shots | ![](docs/images/stats-shots-dark.png) | ![](docs/images/stats-shots-light.png) | ![](docs/images/stats-shots-team.png) |
| Round | ![](docs/images/round-dark.png) | ![](docs/images/round-light.png) | ![](docs/images/round-team.png) |
| Playoff game | ![](docs/images/playoff-game-dark.png) | ![](docs/images/playoff-game-light.png) | ![](docs/images/playoff-game-team.png) |
| Final Four | ![](docs/images/final-four-dark.png) | ![](docs/images/final-four-light.png) | ![](docs/images/final-four-team.png) |
| Bracket | ![](docs/images/bracket-dark.png) | ![](docs/images/bracket-light.png) | ![](docs/images/bracket-team.png) |
| Compact | ![](docs/images/compact-dark.png) | ![](docs/images/compact-light.png) | ![](docs/images/compact-team.png) |
| Several teams | ![](docs/images/teams-dark.png) | ![](docs/images/teams-light.png) | ![](docs/images/teams-team.png) |
| Compact, several teams | ![](docs/images/compact-teams-dark.png) | ![](docs/images/compact-teams-light.png) | ![](docs/images/compact-teams-team.png) |

The playoff screenshots use the real 2025-26 postseason. These screenshots are generated automatically from real EuroLeague data every time the card changes (see [Development](#development)).

## Automations

### Blueprints

Import one, pick your entities and you're done:

| Blueprint | What it does | |
|---|---|---|
| Flash the lights when your team scores | Flashes lights in a colour you pick, on threes only or any basket; pick a followed player's events to flash for their baskets only | [![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FBig-Edge2297%2Fha-euroleague-tracker%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Feuroleague_tracker%2Fscore_lights.yaml) |
| Final score notification | Sends the result to your phone at the final buzzer | [![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FBig-Edge2297%2Fha-euroleague-tracker%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Feuroleague_tracker%2Ffinal_score.yaml) |
| Game-day reminder | On game day at a time you pick, a notification with the opponent, the tip-off time and both clubs' places, e.g. "Olympiacos (1st, 11-3) vs ASVEL (19th, 4-10) at 21:15, Sunel Arena" | [![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FBig-Edge2297%2Fha-euroleague-tracker%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Feuroleague_tracker%2Fgame_day_reminder.yaml) |
| Tip-off reminder | A notification a set time before the next game | [![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FBig-Edge2297%2Fha-euroleague-tracker%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Feuroleague_tracker%2Ftipoff_reminder.yaml) |
| Announce the game on a speaker | Says scoring runs, close games, overtime, milestones and the final score out loud, through any text-to-speech | [![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FBig-Edge2297%2Fha-euroleague-tracker%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Feuroleague_tracker%2Fannounce.yaml) |

### By hand

The event entities are the easiest trigger: pick *Olympiacos scored* in the automation editor and, if you like, a shot type. Each basket fires on its own, even when several land between two updates. With **Delay live events by** set, they fire that many seconds later, in step with your TV.

<details>
<summary>Flash the lights when your team scores (threes only)</summary>

```yaml
alias: Olympiacos three-pointer
triggers:
  - trigger: state
    entity_id: event.olympiacos_piraeus_euroleague_team_scored
    not_from: unavailable
conditions:
  - condition: state
    entity_id: event.olympiacos_piraeus_euroleague_team_scored
    attribute: event_type
    state: three_pointer
actions:
  - action: light.turn_on
    target:
      entity_id: light.living_room
    data:
      color_name: red
      flash: short
```

Remove the condition to flash on every basket.

</details>

<details>
<summary>Notify the final result</summary>

```yaml
alias: EuroLeague final score
triggers:
  - trigger: state
    entity_id: event.olympiacos_piraeus_euroleague_game_events
    attribute: event_type
    to: game_final
actions:
  - action: notify.mobile_app_my_phone
    data:
      title: "{{ 'Win!' if trigger.to_state.attributes.won else 'Loss' }}"
      message: >
        {{ trigger.to_state.attributes.team }} {{ trigger.to_state.attributes.team_score }} –
        {{ trigger.to_state.attributes.opponent_score }} {{ trigger.to_state.attributes.opponent }}
```

</details>

<details>
<summary>Reminder 30 minutes before tip-off</summary>

```yaml
alias: Game starting soon
triggers:
  - trigger: time
    at:
      entity_id: sensor.olympiacos_piraeus_euroleague_next_game
      offset: "-00:30:00"
actions:
  - action: notify.mobile_app_my_phone
    data:
      message: >
        Tip-off in 30 minutes against
        {{ state_attr('sensor.olympiacos_piraeus_euroleague_next_game', 'opponent') }}
```

</details>

### Game events

| Event type | When | Extra data |
|---|---|---|
| `game_started` | Tip-off | |
| `quarter_end` | End of each quarter | `quarter` |
| `lead_change` | The lead changes hands | |
| `scoring_run` | A run reaches 8, 10, 12, 15 or 20 unanswered points | `side` (`team` or `opponent`), `points`, `started_at` |
| `close_game` | Within 5 points in the last two minutes of the 4th quarter or overtime (once per period) | `margin` |
| `overtime` | Each overtime starts | `overtime` (1, 2, …) |
| `milestone` | One of your players reaches 20 or 30 points, a double-double or a triple-double | `player`, `kind` (`20_points`, `30_points`, `double_double`, `triple_double`), `points`, `rebounds`, `assists`, `steals`, `blocks` |
| `game_final` | The final buzzer, after the last baskets, runs and milestones | `won` |

Every event also has `team`, `opponent`, `team_name`, `opponent_name`, `team_score`, `opponent_score`, `quarter`, `clock` and `game_code`.

Every moment is also sent as an `euroleague_tracker_event` on the event bus, with a `type` of any of the above, `team_scored` or `opponent_scored`, and the same data as the entities (`points`, `shot` and `player` on baskets).

### Actions

Three actions return the team's data, for scripts and automations. Pick the team in the action editor (it's the integration entry) and store the answer with `response_variable`:

| Action | Returns |
|---|---|
| `euroleague_tracker.get_schedule` | The team's games: `which: upcoming` (default), `played` (newest first) or `all`, and an optional `limit`. Each game has `date`, `round`, `label`, `homeaway`, `opponent_abbr`, `opponent_name`, `venue`, `played` and, once played, `team_score`, `opponent_score` and `won`. |
| `euroleague_tracker.get_standings` | `position`, `round`, the full `table` and the `playoff_race`. |
| `euroleague_tracker.get_game` | The current or next game: `state`, both teams, score, quarter and clock, `top_players` and, during a game, timeouts, fouls, bonus and run. |

For example, a morning notification with the next game:

```yaml
actions:
  - action: euroleague_tracker.get_schedule
    data:
      config_entry_id: 01JDXXXXXXXXXXXXXXXXXXXXXX  # pick the team in the editor
      limit: 1
    response_variable: schedule
  - if: "{{ schedule.games | count > 0 }}"
    then:
      - action: notify.mobile_app_phone
        data:
          message: >-
            {% set g = schedule.games[0] %}
            Next: {{ 'vs' if g.homeaway == 'home' else '@' }} {{ g.opponent_name }},
            {{ as_datetime(g.date) | as_local | as_timestamp | timestamp_custom('%a %-d %b, %H:%M') }}
```

Every answer also has `team_abbr`, `competition` and `season`.

## FAQ

**Is the data official?**
It comes from EuroLeague's public API, the same one its website uses. There's no published developer programme, so EuroLeague could change or lock it at any time. If it starts refusing requests, a notice appears under **Settings → Repairs** and the integration keeps retrying, waiting longer between tries; check the [issues](https://github.com/Big-Edge2297/ha-euroleague-tracker/issues) for news.

**Why do standings points differ from points scored?**
EuroLeague leaves overtime points out of the standings (points for, against and difference). The standings sensor shows the official standings values; the stats sensor shows real points scored.

**The logos don't show.**
They load from EuroLeague's image servers in your browser (the card shows images from those servers only). If a network blocks them, the card shows the team code instead.

**Why don't I see the integration's icon?**
Home Assistant shows icons that ship with a custom integration from version 2026.3. On older versions you'll see a placeholder; everything else works.

**Do EuroCup teams work?**
Yes. The 2026-27 EuroCup is played in four groups of eight: the standings show your team's group, with the playoff line after 4th (the EuroCup has no play-in), and the playoff race is worked out within the group. Its knockout rounds (Eighthfinals, Quarterfinals, Semifinals, Finals) are best-of-three, the games are named that way, and once they start the Standings view shows them round by round, with seeds like A1 (1st in Group A).

**What changes in the playoffs?**
Nothing to set up. Games get their proper names (Play-in, Playoffs · Game 3, Final Four · Semifinal), the card shows the series score and seeds, the standings stay at the final regular-season table (the seeds), and the Standings view turns into a bracket. "If necessary" games of a series that is already decided are skipped.

**How live is the live score?**
As live as EuroLeague's own feed, which runs a few seconds to about a minute behind the arena. The integration reads the score and clock every 15 seconds by default (as often as every 5 in the options), and the card counts the clock down between reads while it's running, so it doesn't sit still. If the feed itself goes quiet, the card stops counting after 30 seconds and waits for the next read. EuroLeague's stats crew sometimes falls a minute or two behind the TV: if the latest play in the **Plays** view matches the score, the delay is on their side. Watching on TV? The stream is often behind too; **Delay live events by** in the options holds game events back to match it.

**Why does Valencia show as VBC, not PAM?**
A few clubs' codes in EuroLeague's data come from old sponsor or club names: PAM (Valencia, from Pamesa), ULK (Fenerbahçe, from Ülker), IST (Anadolu Efes), TEL (Maccabi) and MAD (Real Madrid). The card and the tile features show EuroLeague's own TV codes for those five instead: VBC, FBT, EFS, MTA and RMB. Entity ids, attributes such as `team_abbr`, and automations keep the API codes, so nothing you've set up changes.

**Can I use it with ha-teamtracker-card?**
Yes. Point the teamtracker card at the game sensor. The teamtracker card's visual editor only lists Team Tracker's own entities, so the game sensor won't show in its picker. Click **Show code editor** and set it there:

```yaml
type: custom:teamtracker-card
entity: sensor.your_game_sensor   # the Game sensor of your team
```

Keep the card in the code editor afterwards; switching back to the visual editor can clear the entity.

### Known limitations

- The data comes from EuroLeague's unofficial public API, which could change without notice.
- Live updates follow the API, which runs a few seconds to a minute behind the arena; use **Delay live events by** to line events up with a TV stream that runs behind further.
- Season shot zones are read game by game after the first start and aren't updated during a live game.

### Troubleshooting

- **The card says "No game" or the sensors are unavailable:** open the integration's entry; if it says it couldn't connect, EuroLeague's API was unreachable and it retries on its own. Look under **Settings → Repairs** for a notice.
- **The card doesn't appear in the card picker:** reload the browser (the card file is versioned, so a hard refresh picks up updates).
- **Something looks wrong:** download the diagnostics from the integration's entry (three-dot menu → **Download diagnostics**) and attach them to an [issue](https://github.com/Big-Edge2297/ha-euroleague-tracker/issues).

## Development

```bash
npm ci
npm run build        # build the card into custom_components/…/frontend/
npm test             # card tests in tests/card (Node's test runner + jsdom)
pip install -r requirements_test.txt
pip install "$(python scripts/frontend_requirement.py)"
pytest               # integration tests, against real recorded API data
python scripts/make_demo_states.py && python scripts/screenshots.py   # regenerate docs/images
```

Every push runs the integration tests on the oldest supported Home Assistant (2025.1) and the newest, the card tests, HACS and hassfest validation, a dependency audit and CodeQL code scanning. Workflow actions are pinned to commits, and Dependabot proposes updates every Monday. See [CONTRIBUTING.md](CONTRIBUTING.md) for how releases work.

### Security

Please report a vulnerability privately, not in an issue: see [SECURITY.md](SECURITY.md), which also sums up what the integration contacts and what it checks.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) or the [releases page](https://github.com/Big-Edge2297/ha-euroleague-tracker/releases).

## License

[MIT](LICENSE). EuroLeague, EuroCup and club names and logos belong to their owners.
