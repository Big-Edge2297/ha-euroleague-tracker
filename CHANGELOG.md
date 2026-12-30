# Changelog

## v0.15.0 (2026-12-30)

### ✨ Added
- **Match my TV**: one delay for the whole live game. The card, sensors, events and lights all run as far behind as your TV or stream, and the clock runs smoother because the next play is already known.
- **Plays** in two columns, home on the left and away on the right, in the clubs' colours. Pick any quarter, open all of it, or show the baskets only.
- Related plays are joined: an assist with its basket, a steal with the turnover, a block with the shot, a foul with who drew it, and a trip's free throws on one line.
- Disruptive and offensive fouls in the plays.

### 🔄 Changed
- **Box score** in the clubs' colours: starters and bench apart, a bar for each player's points, the best figure of each column marked, and nothing listed that is zero.
- **Delay live events by** is now **Match my TV: delay live games by**, and also delays the card and the sensors. A delay you had set is kept.
- 12 plays show at first instead of 4 (`play_by_play_rows`, up to 15). A number saved in your card stays as it is.

### 🐛 Fixed
- The score, clock and plays could be up to a minute old: EuroLeague's live server hands out saved copies. They are now always read fresh.
- The live clock no longer jumps back up between plays, or stops while play goes on.
- The clock starts again after a coach's challenge followed by free throws.
- Disruptive fouls count as team fouls.

### ⚡ Performance
- The plays are read when the score or clock shows something new, otherwise every 15 seconds.
- A whole quarter's plays are sent to the card only when you open it, so the sensors stay small.

### 🔧 Internal
- Tests replay real plays from Bayern v Olympiacos (the clock) and Fenerbahçe v Panathinaikos (the plays).

### 📝 Notes
- Refresh your browser or the app after updating, so the new card loads.

## v0.14.1 (2026-12-21)

### 🐛 Fixed
- Player photos show again. Since v0.14.0 they come through Home Assistant, which turned away photos over 512 KB and ones the image server redirects; full-size photos are now accepted (up to 4 MB) and redirects followed within EuroLeague's image hosts.
- When a photo or crest still can't be shown, the Home Assistant log says why, once per image.
- Images kept in memory are capped at 32 MB per view.

### 📝 Notes
- Refresh your browser or the app after updating.

## v0.14.0 (2026-12-21)

### ✨ Added
- **Back to round …**: away from your team's round, a full-width line under the Round tab's header takes you back.
- Player headshots (roster, player pages, league leaders and followed-player sensors) come through Home Assistant, so your browser never asks EuroLeague for them.
- A followed player who leaves the club is still listed by name in the options, as "(left the club)".
- Basket events carry `player_code`, as the README said they did.
- `docs/attributes.md` lists every sensor attribute; the README links to it.

### 🔄 Changed
- The Game tab's view is called **Team stats**, so it isn't confused with the Stats tab.
- When the integration can't reach EuroLeague, the card says the data is unavailable instead of "No game found".
- The final-score blueprint sends club names ("Olympiacos 104 – 79 Hapoel TLV"). The game-day reminder also works while the sensor still shows the last result. The score-lights blueprint says plainly which entity to pick.
- An invalid `team_color` (e.g. "green") falls back to the club's colour instead of red.
- Screen readers: compact rows and roster rows read out the score and stats, the standings are a proper table, tab bars have names, and tile features no longer announce every score change.
- Options show their ranges and what each one does.

### 🐛 Fixed
- At the final buzzer the score could go backwards and the `game_final` event could name the wrong winner when EuroLeague's Header lagged the plays.
- Overtime could be taken for the end of the game when the plays lagged the Header.
- After a restart mid-game, an empty Header no longer shows the game as not started, and no burst of old baskets and `game_started` fires.
- A finished game no longer flips back to "upcoming" when one Header read fails.
- A "too many requests" answer from the live server now pauses every live request for as long as it asks (30 s if it doesn't say, 5 minutes at most).
- The live clock counts right when the phone's clock differs from Home Assistant's, and keeps counting after a view switch.
- The second overtime no longer shows the first overtime's clock.
- The first baskets are announced even when the first play-by-play read after tip-off fails.
- With the Header down after a restart, the quarter table no longer puts the whole score in Q1.
- EuroCup playoff labels in `get_schedule` and the calendar.
- Before tip-off the error backoff stays at 2 minutes at most, so the start isn't missed.
- The game-day reminder no longer skips a game when "Keep showing the final result" is over 24 hours.
- Stricter checks on image URLs, codes and malformed API answers; one bad value no longer fails the whole update.

### ⚡ Performance
- All followed teams share one connection to EuroLeague: with three teams, setup makes 72 requests instead of 137, and an options change no longer downloads everything again.
- The game sensor isn't rewritten when nothing changed, and the attributes that change on every play (or never) are left out of the recorder.
- Season data is worked out again only when it changes: about half the processing per live update.
- Finished rounds' places and best lines are kept across restarts; catch-up reads wait until the game is over.
- The card's live clock redraws only itself each second; tile features redraw only for their own entity; faster JSON parsing.

### 🔧 Internal
- Dead card code and unused CSS removed; duplicated helpers merged; a test keeps the club codes in step between the integration and the card.
- ruff and mypy pinned in `requirements_test.txt`, with Dependabot updates; the screenshots workflow renders without write access and pushes from a separate job.
- The Final screenshot shows every Team stats row, from EuroLeague's real box score.

### 📝 Notes
- Refresh your browser or the app after updating, so the new card loads.

## v0.13.1 (2026-12-12)

### 🐛 Live game fixes
- The score no longer freezes when EuroLeague's Header feed stops answering mid-game, as it did during Panathinaikos v Olympiacos. The integration carries on with the last good Header and the play-by-play, or with the play-by-play alone right after a restart.
- During a live game, the wait after a failed update stays at 30 seconds at most, instead of growing for minutes.
- The quarter table follows the play-by-play too, so it agrees with the score.

### 🎨 Card
- The Stats view lists the teams in the same order as the score, home team on the left; your team keeps its colour on either side.
- Shooting rows with nothing attempted (0/0) show "–" and an empty ring instead of "0%".

### 📝 Notes
- EuroLeague's stats crew sometimes falls behind the TV for a minute or two. The card can't be faster than their feed: if the latest play in the Plays view matches the score, the delay is EuroLeague's.
- Refresh your browser or the app after updating, so the new card loads.

## v0.13.0 (2026-12-05)

### 📊 Match stats
- The Game tab has a switch during and after a game: **Stats**, **Box score**, **Plays** and **Flow**. The score, clock and quarters stay at the top.
- Stats puts the two teams side by side: field goals, 2- and 3-pointers and free throws with made/attempted and a percentage ring, then rebounds (total, defensive, offensive), assists, steals, blocks, turnovers, fouls, timeouts used, bench points, biggest run and biggest lead, each with a bar in the two clubs' colours. All of it comes straight from EuroLeague's box score and live comparison feed.

### 🔴 Live games
- The clock and score now keep pace with the play-by-play. EuroLeague's Header feed can run up to a minute behind its own plays, so the clock sat still and then jumped; the integration now reads both on every update and uses whichever is further into the game.
- A new quarter shows as soon as it starts, and the end of a quarter straight away.
- Badges for coach's challenges ("Challenge · OLY") and for breaks between quarters ("End of Q1", "Halftime", "End of Q3", "Before overtime").
- A game EuroLeague's feeds keep "live" after the final buzzer is now shown as final: at once when the plays show the end, or after 3 minutes with the clock at 0:01 or less and nothing changing.

### 🎨 Card
- One pill on the top line: during a break the live pill names it, and a timeout or challenge shows on its own line under the score, so the line no longer wraps on a phone.
- In the score flow, "Now" is the live margin, so it can't lag behind the score.

### 📝 Notes
- During a game each update now makes two requests (the score and the plays) instead of one; the heavier feeds keep their 30-60 second pace. 5 seconds is still a fine live interval.
- New in `game_stats`: field goals, offensive and defensive rebounds, timeouts used, bench points, biggest run and biggest lead. New game sensor attribute `period_break`; `timeout` gains `challenge`. None of these are kept in history.
- The comparison bars under a finished game are replaced by the Stats view.
- Refresh your browser or the app after updating, so the new card loads.

## v0.12.0 (2026-12-04)

### 🔴 Live games
- Faster and lighter: during a game the integration reads only the score and clock at your live interval, one request per update instead of five. The box score and play-by-play follow every 30 seconds, or at once when a basket or a timeout changes the score line, and the shot chart and score flow every minute. A short interval such as 5 seconds is now practical.
- The card counts the game clock down between updates while it's running, so it no longer sits still and then jumps. It stops counting if no fresh data comes in for 30 seconds.
- Timeouts: a badge next to the clock shows "Timeout · OLY" or "TV timeout" while one is on, until play restarts.
- A rate limit on one of the heavier feeds now only delays that feed; the score and clock keep their pace. After a failed update the first retry comes sooner (from 10 seconds).

### 🏀 Round tab
- Games that are on show their live score and clock, and games that just finished show their final score straight away, instead of "Live" until EuroLeague's results catch up. While other games are on, the Round tab refreshes every minute.

### 🐛 Fixes
- Head to head in the Game tab and the results line in the Vs tab now show the familiar club codes (VBC, EFS…) too.

### 📝 Notes
- New game sensor attributes: `clock_running`, `clock_at` and `timeout`. They aren't kept in history.
- EuroLeague's live feed itself runs a few seconds to a minute behind the arena; this release removes the extra delay on top, not that one.
- Refresh your browser or the app after updating, so the new card loads.

## v0.11.0 (2026-12-03)

### 🏀 Club codes
- Five clubs whose codes in EuroLeague's data come from old sponsor or club names now show EuroLeague's own TV codes on the card and the tile features: Valencia VBC (was PAM), Fenerbahçe FBT (was ULK), Anadolu Efes EFS (was IST), Maccabi MTA (was TEL) and Real Madrid RMB (was MAD). The same codes are used in the last-game result and playoff series texts.

### 📝 Notes
- Entity ids, attributes such as `team_abbr`, and automations keep the API codes, so nothing you've set up changes. The Team Tracker card reads `team_abbr`, so it still shows the API codes.
- The README explains how to use the game sensor with the Team Tracker card, whose visual editor doesn't list it.
- Refresh your browser or the app after updating, so the new card loads.

## v0.10.0 (2026-11-30)

### Security audit
- A full security review of v0.9.0, by two independent reviewers, found no serious issue: nothing in the API data can run as script on a dashboard, no outside request can be pointed at other hosts, and nothing breaks Home Assistant. This release fixes everything it found, each with a test.
- Requests: a shot feed or a past round's standings that keeps failing (a forfeited game has no shots) is given up after three tries. Before, it was retried every minute, forever. While catch-up reads get nowhere, the wait between them doubles up to 15 minutes.
- Errors: after a failed update the integration waits longer each time (from 30 seconds up to 15 minutes) and honours the server's Retry-After on a rate limit, instead of retrying at the live interval.
- Saved data: a damaged shot-zones file no longer stops the integration from loading; what can't be read is skipped. Data from a past season is cleared when a new season starts.
- Crests: large crest images are read in full instead of being cut short (which could show a broken crest for a day), and the size limit now works. A failed crest is remembered for 5 minutes, so the crest address, which needs no login, can't be used to make Home Assistant fetch over and over.
- Input checks: crest, logo and leader images are used only from EuroLeague's image servers, in the integration and the card. Club colours must be hex colours before the card uses them. Season and club codes are checked before they go into an API address, and API answers over 5 MB are refused.

### Notes
- The repository has a SECURITY.md with how to report a vulnerability privately, and CodeQL code scanning. The release and screenshot workflows give their write access only to the step that needs it, and every action is pinned to a commit.
- The card tests now all run: since v0.8.0 the test runner had been stopping before the last few tests of each file. They all passed.
- Refresh your browser or the app after updating, so the new card loads.

## v0.9.0 (2026-11-29)

### Box score
- Every player of both clubs, live and after the game, in place of the top four: points, rebounds, assists and PIR on the first line; minutes, 2P, 3P, FT, steals, turnovers, blocks and fouls under it, so nothing scrolls sideways on a phone. Starters first, the team's totals and who didn't play at the end; switch between the two clubs at the top.
- Tap one of your players (on a card with tabs) to open his page.

### Players
- A player's page: tap him in the roster for his season in the same five boxes as the Team tab, every figure from the EuroLeague's traditional and advanced player tables, ranked among all the players they list (228 after round 14).
- League leaders: a "Roster | League leaders" switch with the top five in points, rebounds, assists and PIR, your players marked. It shows when "Fetch league leaders" is on (the default).

### Notes
- The stats sensor reads one more table from the API, the advanced player table, cached like the others; only your roster's figures are kept.
- New attributes: `box_score` on the game sensor, and `season` on each roster player with the roster's `pool`. All are kept out of the recorder.
- Refresh your browser or the app after updating, so the new card loads.

## v0.8.1 (2026-11-29)

### Fixes
- Round tab: the round title no longer has a dotted underline when you're on another round; every round looks the same. Tapping the title still takes you back to your team's round.
- Stats · Team: the "Value" header sits right above the numbers.
- Stats · Form: the form numbers, the point margin and the position by round each sit in a box, like the Team tab.

## v0.8.0 (2026-11-29)

### Stats in boxes
- The Team tab shows 33 figures in five boxes (Summary, Offence, Rebounds, Defence, Other), each with its rank among all clubs in a ring, ranks 1–3 in the team colour. Every figure comes straight from the EuroLeague's team tables: the traditional one, plus the advanced one (effective field goal %, true shooting %, rebound shares, assist and turnover ratios) and the opponents one (points allowed, opponents' shooting, turnovers forced). Nothing is worked out by the card.
- The Vs tab uses the same five boxes, mirrored, with the better side in bold; the other club's top-3 ranks are in its own colour.
- The points-per-game line and the rank bars are gone from the Team tab; the Summary box has points scored and allowed.

### Season insights
- Stats · Form: the team's position after each round, as a line with the playoff and play-in lines, from the EuroLeague's table for every round (each round is read once).
- Stats · Vs: your head to head with the club you pick (the last five meetings, this season and the two before).
- Round tab: the round's top PIR, from each finished game's box score, on your team's round and the one before ("so far" until every game is in).

### Automations and dashboards
- New blueprint: game-day reminder. On game day at a time you pick, the opponent, tip-off time and both clubs' places and records.
- Tile card features: "EuroLeague score" and "EuroLeague next game" rows for Home Assistant's tile card on a Game sensor.

### Notes
- The stats sensor reads two more team tables from the API (advanced and opponents), cached like the first. The league table's keys changed: `scored` is now `points`, and there are 20 new figures.
- New stats sensor attributes `position_history` and `head_to_head`; standings `scoreboard` rounds can have `top_pir`. All are kept out of the recorder.

## v0.7.3 (2026-11-29)

### Round tab
- The arrows go through the whole season, not only one round either side, so you can look ahead to upcoming rounds and back to round 1. The tab still opens on your team's round; when you're on another, tap the round's title to come back.

### Stats
- The Team tab's header says "After round 14", like the standings and the Vs tab, instead of "Per game · 14 GP".
- The Players tab's header just says how many players are on the roster ("18 players").

### Standings
- On a phone, club names in the table no longer end in "…": "Last 5" shows as green and grey dots instead of W/L boxes, and the number columns are a little tighter.

## v0.7.2 (2026-11-29)

### Card editor
- The team pickers list your teams by name (Olympiacos, Paris…) instead of every sensor of the integration. With teams in both competitions, the main picker says which one each plays in.
- Second and third team only offer teams from the main team's competition, and not a team already picked. Switching the main team to the other competition clears them.
- The standings and stats sensor pickers only offer the main team's own sensors.
- "Show the shot chart", "Show the Round tab" and "Animate baskets and wins" show as on for a new card, matching what the card does.

### Stats
- "Fouls" is now "Fouls committed" in the Team and Vs tabs, the EuroLeague's own wording next to "Fouls drawn".
- The Vs tab's header says "After round 14", like the standings, instead of one side's games played.
- The other club in the Vs tab no longer sits in a box; the ▾ next to its name still opens the list.
- In the Vs tab the other club's top-3 ranks are in its own colour (Panathinaikos green, Real Madrid purple…), made a shade lighter or darker where needed to read on the card. Clubs without a known colour are bold in the text colour. On the team theme both sides keep the text colour, so they don't clash with the card's background.

### Several teams
- The card always opens on your main team, also when you come back to the app. Before, it opened on whichever team was live or played next. The chips still show another team's live score.

### Fixes
- Taking a player out of "Players to follow" now removes their sensor and event entity, instead of leaving both unavailable (even after a restart). Entities left behind by an earlier version are cleaned up the next time the integration loads.

## v0.7.1 (2026-11-29)

### Fixes
- The countdown counts calendar days in your Home Assistant time zone, so it no longer flips from "in 6 days" to "in 5 days" around midday. It says "tomorrow" the day before, hours on the day and minutes in the last hour, and the card keeps it up to date between refreshes.
- With three teams on a phone, each chip puts the tip-off time on its own line, so it isn't cut off.
- Black and dark navy club colours (Paris, Partizan, Virtus, Efes, Dubai and others) are now visible on dark Home Assistant themes with the card's `auto` theme too: the chip underline, the stats dots and the top-3 ranks are lightened until they stand out. Yellow or white colours are darkened on light themes.
- In the Vs tab, a long club name (Panathinaikos) no longer runs out of its box: the crests and names are a little smaller on phones, and a name that still doesn't fit ends in "…" with the ▾ kept.

## v0.7.0 (2026-11-29)

### Several teams in one card
- Show up to three teams you follow in one card: a chip for each, with the live score or the next tip-off, above the tabs. The card opens on the team that's live, otherwise on the one that plays next; tap a chip to switch, and every tab follows. Set them under **Second team** and **Third team** in the editor (`second_entity`, `third_entity`).
- The compact card shows one row per team, live games first.

### EuroCup
- The 2026-27 format: the standings show your team's group of eight, with the playoff line after 4th and no play-in; the playoff race and games behind the playoffs are worked out within the group.
- Knockout rounds (Eighthfinals, Quarterfinals, Semifinals, Finals) are best-of-three: games are named "Quarterfinals · Game 2", series scores count to two, and "if necessary" games of a decided series are dropped.
- Once the knockout rounds start, the Standings view shows them round by round, with seeds like A1 and places still to be decided.

### Actions
- `euroleague_tracker.get_schedule`, `get_standings` and `get_game` return the team's data for scripts and automations. See the README for an example.

### Quality
- Icons come from `icons.json`, every error message is translated, and the code passes strict type checks (now run in CI).
- Tests cover 96% of the integration, including the API's error answers and the diagnostics.
- The README has removal steps, known limitations and troubleshooting.
- Fixed: an overtime the live feed hadn't filled in yet could show as an empty value in the quarter scores.
- Fixed: an unexpected season-stats answer could fail the update.

## v0.6.0 (2026-11-29)

### Roster and players
- **The Players tab is now the roster**: the whole squad best-first by PIR (top 8, then "Show all"), with number, position, country, height, games, minutes and points, rebounds, assists and PIR per game. Tap a column to sort. League-leader ranks sit under the player's name, mid-season signings are tagged NEW with the date they joined, and the coaching staff is listed at the bottom.
- **Follow players**: a new "Players to follow" option. Each player you pick gets a sensor with their points in the latest game (live during it), that game's line and their season averages, and an event entity for their baskets and 20- and 30-point games, double- and triple-doubles. Followed players have a star in the roster.
- The score-lights blueprint works with a followed player's events, to flash only for their baskets.
- Players who leave the club drop off the roster; a followed player keeps their entities, marked `on_roster: false`.

### Stats
- **Vs tab** (the last tab): your team side by side with any club, picked from a list that opens on your next opponent. Points per game and the 13 league-rank stats, mirrored with the ranks in fixed columns and the better side in bold.
- **Form tab**: streak, last 5, last 10, home and away as one strip without boxes; away games are outlined bars; the chart shows 10 games and you swipe back for the earlier ones.

### Standings
- The playoff line, play-in line and games left boxes are gone; the lines stay in the table, and the playoff race stays on the standings sensor.

### Sensors
- The season stats sensor has `league_table` and `roster`.
- Baskets and milestones carry the player's code (`player_code`).

### Development
- The league table in the tests is the real one for every club (only the Olympiacos row was real before).
- New fixtures for the roster and the players' averages, from the real responses.

## v0.5.1 (2026-11-28)

### Stats
- **Fouls committed, fouls drawn and free throws attempted** per game in the Stats tab's league ranks, ranked against every club. Fewer fouls committed ranks higher, like turnovers; more free throws attempted ranks higher.
- **Points per game** replaces the Attack and Defence boxes: the bar shows points scored and allowed with their league ranks in the labels ("90.4 scored · 4th"), and the labels never overlap.
- **A Form tab** between Team and Players: streak, last 5, last 10, the home and away records, and the season's point margin game by game, with away games drawn lighter. The record and table position moved to its corner; the Players tab now shows just the league leaders, with the games played in the corner.
- The season stats sensor has `fouls_drawn`, `ftm` and `fta` in `per_game`, next to `fouls`.

## v0.5.0 (2026-11-28)

### Live game
- **Timeouts and fouls**: the card shows each team's timeouts left (2 in the first half, 3 in the second, 1 per overtime) and team fouls this quarter, with a BONUS tag on the side that shoots free throws from the 5th foul.
- **Scoring runs**: "OLY on a 9-0 run" next to the play-by-play heading, from a 5-0 run.
- **Basket pulse and win confetti**: the card glows and the score pops with a "+2" or "+3" tag when your team scores, and confetti falls when they win. Turn them off with the new `animations: false` option; they are always off if your device asks for reduced motion.
- **Coaches and referees** under the final result.

### Events and automations
- New game events: `scoring_run` (8, 10, 12, 15 and 20 unanswered points), `close_game` (within 5 in the last two minutes), `overtime` and `milestone` (20 or 30 points, double- and triple-doubles for your players). They are also sent on the event bus.
- `game_final` now comes after the last baskets, runs and milestones of the game.
- Every event has `team_name` and `opponent_name`.
- New blueprint: **announce the game on a speaker**, with text-to-speech for runs, close games, overtime, milestones and the final score.

### Game sensor
- New attributes: `timeouts_left`, `quarter_fouls`, `bonus`, `run`, `coaches` and `referees`. `team_fouls` and `opponent_fouls` stay the game totals.

### Fixed
- The next game's date was in small capitals since v0.4.2.

### Development
- The card tests moved from `test/` to `tests/card/`, next to the integration tests.

## v0.4.2 (2026-11-28)

### Card
- The countdown pill on the next game is in your team's colour (white with the team colour on the team-colour theme).
- In the next-game comparison, the side that's ahead on each row (last 5, home/away, last 10, point difference) is bold; a tie highlights neither.
- The Round tab groups games under a heading per day, with only the time next to each game; your game shows its live score and clock while it's on.
- Your team's row in the standings has the same coloured edge as in the Round tab and the bracket.
- Softer playoff and play-in colours, so your team's colour stands out (and the play-in numbers are now easier to read).
- "8,300 seats" instead of "cap. 8,300".

### Entities and device
- Club names without sponsor words: "ASVEL" instead of "LDLC ASVEL", "Barcelona" instead of "FC Barcelona".
- The Opponent sensor's crest is served on a light disc, so dark crests (ASVEL, Partizan, Virtus, Beşiktaş, Paris) show on dark themes.
- Only the Opponent sensor shows a crest; the score sensors have scoreboard icons. Live and Game status have icons of their own.
- The device shows "Olympiacos Piraeus · EuroLeague" instead of the team code, and Visit opens your team's page on the EuroLeague site.
- Record and Last result are enabled by default on new installs.
- The calendar is called Schedule on new installs (existing entity IDs don't change).

## v0.4.1 (2026-11-28)

### Fixed
- **Season shot zones fill in within minutes.** After the first ten games, the rest are read a minute later instead of fifteen, and the zones are saved so a restart doesn't read them again. While they fill in, the Shots tab says "10 of 14 games". The saved zones are deleted when you remove the integration.
- **The Round tab shows the round's days** ("3 – 4 Dec") instead of a game count that was always 10.
- **Times without a leading zero** in 12-hour format ("9:15 PM").
- **Screenshots workflow:** starts from the newest main and catches up before committing, so an upload during a run no longer makes it fail.

## v0.4.0 (2026-11-28)

### New
- **Play-in, playoffs and Final Four.** Postseason games get their real names ("Play-in · 7th v 8th", "Playoffs · Game 3", "Final Four · Championship game"), the best-of-five series score with every game of the series, both seeds, and a neutral venue at the Final Four (seeds instead of home and away). "If necessary" games of a decided series are skipped, and the standings stay at the final regular-season table.
- **Bracket**: once the regular season ends, the Standings view shows the play-in, the four series and the Final Four, with the table one tap away.
- **Playoff race** on the standings: how many games clear of (or behind) the playoff and play-in lines, dashed lines in the table, and clinched or out of reach once it is certain.
- **Calendar** entity with every game of the season, results added as they come in.
- **Compact card** (`custom:euroleague-tracker-compact-card`): next game, live score or result on one line for sections dashboards. Tap for the details.
- **Blueprints**, with one-click import buttons: flash the lights when your team scores, a final-score notification and a tip-off reminder.
- New sensor attributes: `phase_code`, `series`, `team_seed`, `opponent_seed`, `neutral_site` on the game sensor; `playoff_race` and `bracket` on the standings sensor.

## v0.3.0 (2026-11-28)

### New
- **Stats, redesigned** into three tabs:
  - **Team**: where your team ranks in the league for ten stats, each on a bar from the league's worst to its best with the league average marked; attack against defence, with points scored and allowed per game and their ranks.
  - **Players**: the season's form, with the point margin of every game; your players among the league leaders, with their headshots and the current leader for comparison.
  - **Shots**: the season's shooting by court zone (at the rim, paint, mid-range, corner threes, above the break), shaded by points per shot.
- **Score flow** on live and final games: who led and by how much, minute by minute, with the biggest leads.
- **Head to head** on the next game: the last five meetings with that opponent, from this season and the two before.
- **Round tab**: every game of the round, your team's highlighted, with arrows to the rounds before and after. Turn it off with `show_round_tab: false`, or show it alone with `view: round`.
- New sensor attributes for all of the above (`league_ranks`, `attack_defence`, `form`, `shot_zones`, `score_flow`, `head_to_head`, `scoreboard`), kept out of the recorder.

### Changed
- The last game's shot chart moved from the Stats view to the final result on the Game view.

## v0.2.0 (2026-11-27)

### New
- **An event for every basket.** *Team scored* and *Opponent scored* event entities fire once per free throw, two- or three-pointer, with the player, the points and the score at that moment. Baskets that land between two updates each fire on their own, in order.
- **Delay live events by** (option): holds baskets and other live events back by up to 180 seconds, so lights and notifications line up with a TV or stream that runs behind.
- **Game events** event entity: tip-off, quarter ends, lead changes and the final buzzer.
- New entities: *Next game* (timestamp), *Game status*, *Live* (binary sensor), *Team score*, *Opponent score* and *Opponent* (with the crest as its picture). Also *Last result*, *Record*, *Streak*, *Point difference* and *Games behind playoffs*, which start disabled.

### Changed
- The `team_scored` and `opponent_scored` bus events now fire once per basket (with `points`, `shot` and `player`) instead of once per score change, and honour the new delay option.

### Fixed
- Dark crests (ASVEL, Partizan, Beşiktaş, Virtus) were hard to see on the dark and team themes; crests now sit on a light disc there.

## v0.1.0 (2026-11-27)

First release.

### Integration
- Set up from the UI: choose EuroLeague or EuroCup, then your team. Add it again to follow more teams.
- **Game sensor**, compatible with ha-teamtracker (`PRE`, `IN`, `POST`, `NOT_FOUND`): score, quarter and clock, quarter-by-quarter scores, play-by-play, top players by PIR, team stats, shot locations, both teams' form, records and league positions, the previous and next game.
- **Standings sensor**: your position as the state, the full table as an attribute, with playoff and play-in zones.
- **Season stats sensor**: per-game averages and where your players rank among the league leaders.
- `euroleague_tracker_event` for automations: `game_started`, `quarter_end`, `team_scored`, `opponent_scored`, `lead_change`, `game_final`.
- Updates every 15 minutes between games, every minute before tip-off and every 15 seconds during a game (adjustable).
- A Repairs notice if the EuroLeague API ever stops accepting requests; it clears itself when access returns.
- Diagnostics download; large attributes are kept out of the recorder.
- Its own icon and logo (shown on Home Assistant 2026.3 and later).

### Dashboard card
- Ships with the integration and loads by itself, with a visual editor.
- Game, Standings and Stats views, as tabs or one at a time.
- Themes: follow Home Assistant, dark, light, or your team's colours.
- Next game in your time zone with a countdown, live score with play-by-play, final result with top performers and a team comparison, shot chart.

### Supported versions
- Home Assistant 2025.1 or newer.
