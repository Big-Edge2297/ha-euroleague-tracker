import "./dom";

import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

import { EuroLeagueTrackerCard } from "../../src/euroleague-tracker-card";
import { IDS, gameState, makeHass, type GameKey } from "./fixture";

/** During and after a game the Game tab has a switch: open one of its views. */
async function openView(el: any, view: "stats" | "box" | "plays" | "flow") {
  el._gameView = view;
  await el.updateComplete;
}

// The card works out the countdown itself: pin the clock to the moment the demo
// states were made (attributes.last_update), so "in 7 days" stays true.
mock.timers.enable({ apis: ["Date"], now: Date.parse(gameState("pre").attributes.last_update) });

type Card = EuroLeagueTrackerCard & {
  hass: any;
  updateComplete: Promise<boolean>;
  shadowRoot: ShadowRoot;
};

async function mount(
  config: Record<string, unknown> = {},
  hass: any = makeHass(),
): Promise<Card> {
  const el = document.createElement("euroleague-tracker-card") as Card;
  el.setConfig({
    type: "custom:euroleague-tracker-card",
    entity: IDS.game,
    view: "game",
    ...config,
  } as any);
  el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}
const game = (key: GameKey, config: Record<string, unknown> = {}) =>
  mount(config, makeHass(key));
const $ = (el: Card, sel: string) => el.shadowRoot.querySelector(sel);
const $$ = (el: Card, sel: string) => [...el.shadowRoot.querySelectorAll(sel)];
/** Visible text, with a space between separate elements (grid cells, spans). */
function text(node: Node | null): string {
  if (!node) return "";
  const parts: string[] = [];
  const walk = (n: Node) => {
    if (n.nodeType === 3) parts.push(n.textContent ?? "");
    else if (n.nodeType === 1 || n.nodeType === 11) {
      if (
        n.nodeType === 1 &&
        ["STYLE", "SCRIPT"].includes((n as Element).tagName)
      )
        return;
      parts.push(" ");
      n.childNodes.forEach(walk);
      parts.push(" ");
    }
  };
  walk(node);
  return parts.join("").replace(/\s+/g, " ").trim();
}
const cardText = (el: Card) => text($(el, "ha-card"));

beforeEach(() => {
  document.body.innerHTML = "";
});

// ------------------------------------------------------------- configuration

test("setConfig needs the game sensor", () => {
  const el = document.createElement("euroleague-tracker-card") as Card;
  assert.throws(
    () => el.setConfig({ type: "custom:euroleague-tracker-card" } as any),
    /game sensor/,
  );
});

test("a missing entity shows a warning instead of breaking the dashboard", async () => {
  const el = await mount({ entity: "sensor.nope" });
  assert.match(cardText(el), /Entity not found: sensor\.nope/);
});

test("the card picker stub finds the integration's game sensor", () => {
  const hass = makeHass();
  hass.states["sensor.something_else"] = {
    entity_id: "sensor.something_else",
    state: "1",
    attributes: {},
  };
  const stub = (EuroLeagueTrackerCard as any).getStubConfig(hass);
  assert.equal(stub.entity, IDS.game);
  assert.equal(stub.theme, "auto");
});

test("the visual editor offers every option", () => {
  const form = (EuroLeagueTrackerCard as any).formSchema();
  const names: string[] = [];
  const walk = (items: any[]) =>
    items.forEach((i) => (i.schema ? walk(i.schema) : names.push(i.name)));
  walk(form.schema);
  assert.deepEqual(names.sort(), [
    "animations",
    "entity",
    "play_by_play_rows",
    "second_entity",
    "show_round_tab",
    "show_shot_chart",
    "standings_entity",
    "standings_rows",
    "stats_entity",
    "team_color",
    "theme",
    "third_entity",
    "view",
  ]);
  assert.equal(form.computeLabel({ name: "theme" }), "Theme");
});

test("it only re-renders when one of its own sensors changes", async () => {
  const el = await mount();
  const hass = makeHass();
  const unrelated = {
    ...hass,
    states: {
      ...el.hass.states,
      "light.kitchen": { state: "on", attributes: {} },
    },
  };
  assert.equal(
    (el as any).shouldUpdate(new Map([["hass", undefined]])),
    true,
    "the first hass always renders",
  );
  el.hass = unrelated;
  assert.equal(
    (el as any).shouldUpdate(new Map([["hass", { states: unrelated.states }]])),
    false,
  );
  const changed = {
    ...unrelated.states,
    [IDS.game]: { ...unrelated.states[IDS.game], state: "IN" },
  };
  el.hass = { ...unrelated, states: changed };
  assert.equal(
    (el as any).shouldUpdate(new Map([["hass", { states: unrelated.states }]])),
    true,
  );
});

// ------------------------------------------------------------------ next game

test("next game: kick-off in the user's time zone, positions, records and countdown", async () => {
  const el = await game("pre");
  const t = cardText(el);
  assert.match(t, /EuroLeague · Round 15/);
  assert.match(text($(el, ".pill")), /^in 7 days$/);
  assert.match(
    text($(el, ".when")),
    /Fri 4 Dec 21:15/,
    "19:15 UTC is 21:15 in Nicosia",
  );
  const teams = $$(el, ".team").map(text);
  assert.deepEqual(
    teams,
    ["Olympiacos 1st · 11-3", "ASVEL 19th · 4-10"],
    "crests are images, so no code text",
  );
  assert.match(t, /Sunel Arena · 8,300 seats/);
});

test("next game: last five (oldest first), home and away records, last ten and point difference", async () => {
  const el = await game("pre");
  const forms = $$(el, ".compare .form").map((f) =>
    [...f.querySelectorAll(".chip")].map((c) => c.textContent).join(""),
  );
  assert.deepEqual(forms, ["LWWWW", "LLLLL"]);
  const compare = text($(el, ".compare"));
  assert.match(
    compare,
    /5-2 Home \/ Away 1-5/,
    "Olympiacos at home, ASVEL away",
  );
  assert.match(compare, /8-2 Last 10 2-8/);
  assert.match(compare, /\+116 Point diff −115/);
});

test("next game in 12-hour time when the user prefers it", async () => {
  const hass = makeHass("pre", {
    hass: {
      locale: { language: "en-US", time_format: "12", time_zone: "server" },
    },
  });
  const el = await mount({}, hass);
  // No leading zero in 12-hour time.
  assert.match(text($(el, ".when .time")), /^9:15\s?PM$/i);
});

// ----------------------------------------------------------------------- live

test("live: score, clock and the quarter in play", async () => {
  const el = await game("live");
  assert.equal(text($(el, ".pill.live")), "LIVE · Q3 04:21");
  assert.equal(text($(el, ".score")), "63 – 58");
  const cells = $$(el, ".quarters span").map(text);
  // header row, then OLY and HTA rows: Q1, Q2, Q3 (in play), Q4 not started
  assert.deepEqual(cells, [
    "",
    "Q1",
    "Q2",
    "Q3",
    "Q4",
    "OLY",
    "32",
    "17",
    "14",
    "–",
    "HTA",
    "29",
    "15",
    "14",
    "–",
  ]);
  assert.deepEqual(
    $$(el, ".quarters .current").map(text),
    ["Q3", "14", "14"],
    "the current quarter is highlighted",
  );
});

test("live: play-by-play, newest first, with the score on scoring plays", async () => {
  const el = await game("live");
  const plays = $$(el, ".play").map(text);
  assert.equal(plays.length, 4);
  assert.equal(plays[0], "04:21 Sasha Vezenkov: Two Pointer (11 pt) 63-58");
  assert.equal(plays[1], "04:30 Evan Fournier: Def Rebound");
  assert.ok($(el, ".play.scoring"), "scoring plays are marked");
});

test("live: play_by_play_rows sets how many plays show, 0 hides them", async () => {
  assert.equal(
    $$(await game("live", { play_by_play_rows: 2 }), ".play").length,
    2,
  );
  const none = await game("live", { play_by_play_rows: 0 });
  assert.equal($$(none, ".play").length, 0);
  assert.doesNotMatch(cardText(none), /Play-by-play/);
});

test("live: the venue line shows attendance", async () => {
  assert.match(cardText(await game("live")), /Sunel Arena · 6,337 fans/);
});

// ---------------------------------------------------------------------- final

test("final: result pill, score and quarter scores", async () => {
  const el = await game("final");
  assert.equal(text($(el, ".pill")), "Final · W");
  assert.ok($(el, ".pill.win"));
  assert.equal(text($(el, ".score")), "104 – 79");
  const cells = $$(el, ".quarters span").map(text);
  assert.deepEqual(cells.slice(5), [
    "OLY",
    "32",
    "17",
    "23",
    "32",
    "HTA",
    "29",
    "15",
    "22",
    "13",
  ]);
});

test("final: the full box score, starters first, two lines a player", async () => {
  const el = await game("final");
  await openView(el, "box");
  const box = $(el, '.sbox[aria-label="Box score"]')!;
  assert.ok(box);
  const lines = [...box.querySelectorAll(".bs-line:not(.total)")];
  // 10 played; starters (S) first by PIR, then the bench by PIR.
  assert.equal(lines.length, 10);
  assert.equal(
    text(lines[0]),
    "#34 Cory Joseph S 27 1 3 31 37:49 · 2P 5/7 · 3P 5/6 · FT 2/2 · 2 stl · 2 to · 0 blk · 2 pf",
  );
  assert.deepEqual(
    lines.map((l) => text(l.querySelector(".bs-name"))).slice(0, 6),
    [
      "#34 Cory Joseph S",
      "#94 Evan Fournier S",
      "#14 Sasha Vezenkov S",
      "#88 Tyrique Jones S",
      "#3 Tyson Ward S",
      "#45 Donta Hall",
    ],
  );
  assert.match(text(box.querySelector(".bs-line.total")), /^Team 104 36 23 121 2P 26\/40 · 3P 12\/30 · FT 16\/22/);
  assert.match(text(box), /Did not play: Nikolaos Plotas, Bryant Dunston/);
  // With tabs, your players open their page; the other club's are plain.
  const tabs = await game("final", { view: "tabs" });
  await openView(tabs, "box");
  assert.ok($(tabs, "button.bs-name"));
  ($$(el, '.sbox[aria-label="Box score"] .seg button')[1] as HTMLElement).click();
  await el.updateComplete;
  assert.match(text($(el, '.sbox[aria-label="Box score"]')), /Antonio Blakeney/);
  assert.equal($(el, '.sbox[aria-label="Box score"] button.bs-name'), null);
});

test("final: without the full box score (older integration), the top performers as before", async () => {
  const hass = makeHass("final");
  hass.states[IDS.game].attributes.box_score = null;
  const el = await mount({}, hass);
  await openView(el, "box");
  assert.match(text($(el, ".players")), /^Player PTS REB AST PIR Cory Joseph #34 27 1 3 31/);
});

test("final: the Game tab opens on Stats, the two teams side by side", async () => {
  const el = await game("final");
  assert.deepEqual($$(el, ".seg.game-views button").map(text), ["Team stats", "Box score", "Plays", "Flow"]);
  assert.equal(text($(el, '.seg.game-views button[aria-selected="true"]')), "Team stats");
  // Shooting: made/attempted and a ring with the percentage (field goals are 2P + 3P).
  const fg = $(el, '.ms-shot[aria-label^="Field goals"]')!;
  assert.match(fg.getAttribute("aria-label")!, /^Field goals: 38\/70, 54%/);
  assert.match(text($(el, '.ms-shot[aria-label^="Free throws"]')), /^16\/22 73%/, "72.7% rounds to 73%");
  // Split bars: our share in the accent, 36 of 60 rebounds.
  const reb = $(el, '.ms-row[aria-label^="Total"]')!;
  assert.equal(reb.getAttribute("aria-label"), "Total: 36 – 24");
  assert.equal((reb.querySelector(".ms-bar .us") as HTMLElement).getAttribute("style"), "flex-grow:60.0");
  // Fewer is better for turnovers and fouls: the side with fewer is the bold one.
  const tov = $(el, '.ms-row[aria-label^="Turnovers"]')!;
  const [l, , r] = [...tov.querySelectorAll(".ms-vals span")];
  assert.equal(Number(text(l)) < Number(text(r)), l.classList.contains("lead"));
});

test("a 0-0 row has an empty bar, and halves round up (5/8 is 63%)", async () => {
  const g = gameState("live");
  g.attributes.game_stats = {
    team: { fg2: "5/8", blocks: 0, fouls: 2 },
    opponent: { fg2: "4/8", blocks: 0, fouls: 3 },
  };
  const el = await mount({}, makeHass("live", { game: g }));
  assert.match(text($(el, '.ms-shot[aria-label^="2-pointers"]')), /^5\/8 63%/);
  assert.ok($(el, '.ms-row[aria-label^="Blocks"] .ms-bar.empty'));
});

test("final: the footer points to the next game", async () => {
  assert.match(
    cardText(await game("final")),
    /6,337 fans · Next: vs ASV, Fri 4 Dec/,
  );
});

test("final: a loss shows L", async () => {
  const lost = gameState("final");
  Object.assign(lost.attributes, { team_winner: false, opponent_winner: true });
  const el = await mount({}, makeHass("final", { game: lost }));
  assert.equal(text($(el, ".pill")), "Final · L");
  assert.ok($(el, ".pill.loss"));
});

test("the home team is always on the left, whichever team you follow", async () => {
  const away = gameState("final");
  const a = away.attributes;
  // Same game seen by a Hapoel fan: swap the team and opponent fields.
  for (const key of Object.keys(a)) {
    if (key.startsWith("team_") && `opponent_${key.slice(5)}` in a) {
      const other = `opponent_${key.slice(5)}`;
      [a[key], a[other]] = [a[other], a[key]];
    }
  }
  a.quarter_scores = {
    team: a.quarter_scores.opponent,
    opponent: a.quarter_scores.team,
  };
  const el = await mount({}, makeHass("final", { game: away }));
  assert.deepEqual($$(el, ".team-name").map(text), [
    "Olympiacos",
    "Hapoel TLV",
  ]);
  assert.equal(text($(el, ".score")), "104 – 79");
  assert.deepEqual($$(el, ".quarters .name").map(text), ["OLY", "HTA"]);
});

test("no game this season shows the sensor's message", async () => {
  const none = {
    state: "NOT_FOUND",
    attributes: {
      api_message: "No game found for this team in the current season",
    },
  };
  const el = await mount({}, makeHass("pre", { game: none }));
  assert.match(
    cardText(el),
    /No game found for this team in the current season/,
  );
});

// ------------------------------------------------------------------ standings

test("standings: all 20 teams, zones, your team highlighted", async () => {
  const el = await mount({ view: "standings" });
  const rows = $$(el, ".srow:not(.header)");
  assert.equal(rows.length, 20);
  assert.equal(text(rows[0]), "1 Olympiacos 11-3 +116 L W W W W");
  assert.ok(rows[0].classList.contains("me"));
  assert.equal($$(el, ".pos.playoffs").length, 6);
  assert.equal($$(el, ".pos.play_in").length, 4);
  assert.match(text(rows[10]), /^11 Paris 8-6 −20/);
  assert.match(text($(el, ".pill")), /After round 14/);
});

test("standings_rows shows a window around your team", async () => {
  const top = await mount({ view: "standings", standings_rows: 5 });
  assert.deepEqual(
    $$(top, ".srow:not(.header) .pos").map(text),
    ["1", "2", "3", "4", "5"],
    "first place: the window starts at the top",
  );

  const asvel = gameState("pre");
  Object.assign(asvel.attributes, { team_abbr: "ASV" });
  const bottom = await mount(
    { view: "standings", standings_rows: 5 },
    makeHass("pre", { game: asvel }),
  );
  assert.deepEqual($$(bottom, ".srow:not(.header) .pos").map(text), [
    "16",
    "17",
    "18",
    "19",
    "20",
  ]);
  assert.equal(text($(bottom, ".srow.me .tn")), "ASVEL");
});

// ---------------------------------------------------------------------- stats

test("stats · team: five boxes, every figure from the API with its rank", async () => {
  const el = await mount({ view: "stats" });
  assert.deepEqual($$(el, ".subtabs button").map(text), [
    "Team",
    "Form",
    "Players",
    "Shots",
    "Vs",
  ]);
  assert.match(text($(el, ".head")), /Olympiacos · 2026-27 After round 14/);
  assert.deepEqual(
    $$(el, ".sbox").map((b) => b.getAttribute("aria-label")),
    ["Summary", "Offence", "Rebounds", "Defence", "Other"],
  );
  const rows = $$(el, ".sbox-r").map((n) => n.getAttribute("aria-label"));
  assert.equal(rows.length, 33);
  // Sofascore agrees: 3-pointers made 16th, effective FG% 6th, true shooting 5th.
  for (const r of [
    "Points 90.4, 4th of 20",
    "Points allowed 81.3, 4th of 20",
    "Assists per turnover 1.6, 4th of 20",
    "PIR 107, 2nd of 20",
    "2-pointers made 24.0, 1st of 20",
    "3-pointers made 9.1, 16th of 20",
    "3-point % 34%, 15th of 20",
    "Effective field goal % 56.5%, 6th of 20",
    "True shooting % 60%, 5th of 20",
    "Offensive rebound % 35.9%, 3rd of 20",
    "Turnovers forced 15.1, 1st of 20",
    "Opponents' 3-point % 35.2%, 10th of 20",
    "Fouls committed 18.4, 1st of 20",
    "Blocks against 1.4, 1st of 20",
  ]) {
    assert.ok(rows.includes(r), r);
  }
  // Ranks 1–3 in the team colour.
  const summary = $$(el, ".sbox")[0];
  assert.deepEqual(
    [...summary.querySelectorAll(".rk")].map((n) => [text(n), n.classList.contains("top")]),
    [["4", false], ["4", false], ["2", true], ["4", false], ["2", true]],
  );
  // No bars, no worked-out figures.
  assert.equal($(el, ".rb"), null);
  assert.equal($(el, "svg.chart"), null);
});

test("stats · team: a figure the API doesn't have is left out, and an empty box with it", async () => {
  const hass = makeHass();
  const table = hass.states[IDS.stats].attributes.league_table;
  const strip = (keep: string[]) =>
    Object.fromEntries(
      Object.entries(table.clubs).map(([c, v]: [string, any]) => [
        c,
        Object.fromEntries(Object.entries(v).filter(([k]) => keep.includes(k))),
      ]),
    );
  hass.states[IDS.stats].attributes.league_table = {
    ...table,
    clubs: strip(["points", "assists", "steals"]),
  };
  const el = await mount({ view: "stats" }, hass);
  assert.deepEqual(
    $$(el, ".sbox").map((b) => b.getAttribute("aria-label")),
    ["Summary", "Defence"],
  );
  assert.equal($$(el, ".sbox-r").length, 3);
});

test("stats · team: without the league table it falls back to the season averages", async () => {
  const hass = makeHass();
  hass.states[IDS.stats].attributes.league_table = null;
  const el = await mount({ view: "stats" }, hass);
  assert.deepEqual($$(el, ".tiles .tile").map(text), [
    "Points 90.4",
    "Rebounds 36.6",
    "Assists 20.6",
    "2P% 60.2",
    "3P% 34.0",
    "PIR 107",
  ]);
});

async function statsTab(name: string, hass = makeHass()) {
  const el = await mount({ view: "stats" }, hass);
  const btn = $$(el, ".subtabs button").find(
    (b) => text(b) === name,
  ) as HTMLElement;
  btn.click();
  await el.updateComplete;
  return el;
}

test("stats · form: season form, one bar per game", async () => {
  const el = await statsTab("Form");
  assert.equal(
    $$(el, ".subtabs button")[1].getAttribute("aria-selected"),
    "true",
  );
  assert.equal($$(el, "svg.chart rect.win").length, 11);
  assert.equal($$(el, "svg.chart rect.loss").length, 3);
  assert.deepEqual($$(el, "svg.chart text.val").map(text), [
    "+17",
    "+2",
    "−2",
    "+23",
    "+5",
    "+5",
    "−3",
    "+8",
    "+6",
    "−5",
    "+29",
    "+2",
    "+16",
    "+25",
  ]);
  assert.match(cardText(el), /Point margin Avg \+9\.1/);
  assert.match(text($(el, ".head")), /11-3 · 1st/);
});

test("stats · form: streak, last 5, last 10, home and away", async () => {
  const el = await statsTab("Form");
  // One strip, no boxes.
  assert.equal($$(el, ".tile").length, 0);
  const tiles = $$(el, ".fstrip .fs").map(text);
  const form = makeHass().states[IDS.stats].attributes.form as {
    margin: number;
    homeaway: string;
  }[];
  const rec = (g: typeof form) =>
    `${g.filter((x) => x.margin > 0).length}-${g.filter((x) => x.margin < 0).length}`;
  assert.deepEqual(tiles, [
    "Streak W4",
    `Last 5 ${rec(form.slice(-5))}`,
    `Last 10 ${rec(form.slice(-10))}`,
    `Home ${rec(form.filter((g) => g.homeaway === "home"))}`,
    `Away ${rec(form.filter((g) => g.homeaway !== "home"))}`,
  ]);
  // Away games are outlined, with a key under the chart.
  assert.equal(
    $$(el, "svg.chart rect.away").length,
    form.filter((g) => g.homeaway !== "home").length,
  );
  assert.match(text($(el, ".legend")), /Home\s*Away/);
});

test("stats · form: a losing streak and an empty season", async () => {
  const hass = makeHass();
  const form = hass.states[IDS.stats].attributes.form as { margin: number }[];
  form.push({ ...form.at(-1)!, margin: -4 }, { ...form.at(-1)!, margin: -1 });
  const el = await statsTab("Form", hass);
  assert.equal(text($$(el, ".fstrip .fs")[0]), "Streak L2");
  const empty = makeHass();
  empty.states[IDS.stats].attributes.form = [];
  assert.match(cardText(await statsTab("Form", empty)), /No games played yet/);
});

function noRoster() {
  const hass = makeHass();
  hass.states[IDS.stats].attributes.roster = null;
  return hass;
}

test("stats · players: without a roster, the league leaders as before", async () => {
  const el = await statsTab("Players", noRoster());
  assert.equal($(el, "svg.chart"), null);
  assert.match(text($(el, ".head")), /Per game · 14 GP/);
  const rows = $$(el, ".leader").map(text);
  assert.equal(rows[0], "Sasha Vezenkov PIR · League leader 23.9 1st");
  assert.equal(
    rows[1],
    "Sasha Vezenkov Points · Leader: Nadir Hifi (PRS) 20.4 20.2 2nd",
  );
  // No headshot in the data: initials instead.
  assert.equal(
    rows[2],
    "CM Codi Miller-McIntyre Assists · Leader: TJ Shorts (VBC) 5.9 5.1 4th",
  );
  assert.match(
    ($(el, ".leader img.head-shot") as HTMLImageElement).src,
    /^https:\/\/media-cdn/,
  );
});

test("stats · players: a leader's headshot that fails to load shows initials", async () => {
  const el = await statsTab("Players", noRoster());
  const img = $(el, ".leader img.head-shot") as HTMLImageElement;
  img.dispatchEvent(new Event("error"));
  await el.updateComplete;
  assert.equal(text($(el, ".leader .head-shot.fallback")), "SV");
});

const rosterRows = (el: Card) => $$(el, ".rrow:not(.rhead)");
const rosterNames = (el: Card) =>
  rosterRows(el).map((r) => text(r.querySelector(".rname > span")!));

test("stats · players: the roster, top 8 by PIR, with the player count in the corner", async () => {
  const el = await statsTab("Players");
  assert.match(text($(el, ".head")), /18 players$/);
  assert.deepEqual(rosterNames(el), [
    "Sasha Vezenkov",
    "Evan Fournier",
    "Mbaye Ndiaye",
    "Tyson Ward",
    "Codi Miller-McIntyre",
    "Donta Hall",
    "Tyrique Jones",
    "Nikola Milutinov",
  ]);
  const first = rosterRows(el)[0];
  assert.deepEqual([...first.querySelectorAll(".rsub")].map(text), [
    "#14 · F · GRE · 206 cm",
    "14 GP · 27.9 min",
  ]);
  assert.deepEqual([...first.querySelectorAll(".rv")].map(text), [
    "20.2",
    "6.1",
    "1.1",
    "23.9",
  ]);
  // The sorted column is bold; the league-leader ranks sit under the name (the best two).
  assert.ok(first.querySelectorAll(".rv")[3].classList.contains("b"));
  assert.equal(text(first.querySelector(".rbadge")!), "PIR 1st · Points 2nd");
  // The followed player has a star.
  assert.ok(first.querySelector(".star"));
  assert.equal(rosterRows(el)[1].querySelector(".star"), null);
  assert.match(text($(el, ".rmore")), /Show all 18 players/);
  assert.match(
    cardText(el),
    /Coaching staff Head coach Georgios Bartzokas Assistants Christos Pappas, Giannis Kalampokis/,
  );
  // The leaders list is now part of the roster.
  assert.equal($(el, ".leader"), null);
});

test("stats · players: show all, signings tagged, players without averages last", async () => {
  const el = await statsTab("Players");
  ($(el, ".rmore") as HTMLButtonElement).click();
  await el.updateComplete;
  assert.equal(rosterRows(el).length, 18);
  const konchar = rosterRows(el).find((r) => /John Konchar/.test(text(r)))!;
  assert.ok(konchar.querySelector(".new"));
  assert.match(text(konchar), /– · joined 28 Oct/);
  assert.deepEqual([...konchar.querySelectorAll(".rv")].map(text), [
    "–",
    "–",
    "–",
    "–",
  ]);
  assert.equal(text($(el, ".rmore")), "Show fewer");
});

test("stats · players: tap a column to sort", async () => {
  const el = await statsTab("Players");
  const ast = $$(el, ".rhead button").find((b) =>
    /AST/.test(text(b)),
  ) as HTMLButtonElement;
  ast.click();
  await el.updateComplete;
  assert.equal(ast.getAttribute("aria-pressed"), "true");
  assert.equal(rosterNames(el)[0], "Codi Miller-McIntyre");
  assert.equal(text(ast), "AST ▾");
});

test("stats · players: a roster headshot that fails to load shows initials", async () => {
  const el = await statsTab("Players");
  const img = rosterRows(el)[0].querySelector(
    "img.head-shot",
  ) as HTMLImageElement;
  img.dispatchEvent(new Event("error"));
  await el.updateComplete;
  assert.equal(
    text(rosterRows(el)[0].querySelector(".head-shot.fallback")!),
    "SV",
  );
});

test("stats · shots: season zones from 934 shots", async () => {
  const el = await statsTab("Shots");
  assert.match(text($(el, ".head")), /14 games · 934 shots/);
  assert.match(cardText(el), /Season shooting by zone 464\/934 FG · 49\.7%/);
  const table = text($(el, ".zone-table"));
  assert.match(table, /At the rim 171\/209 81\.8% 1\.64/);
  assert.match(table, /Above-break three 96\/299 32\.1% 0\.96/);
  const label = $(el, "svg.court.zones")!.getAttribute("aria-label")!;
  assert.match(
    label,
    /At the rim 82%, Paint 49%, Mid-range 40%, Corner three 42%, Above-break three 32%/,
  );
  // The rim (1.64 points a shot) is shaded darker than mid-range (0.81).
  const op = (i: number) =>
    Number(($$(el, ".zone-table .sw")[i] as HTMLElement).style.opacity);
  assert.ok(op(0) > op(2));
});

test("stats · shots: nothing yet shows a message", async () => {
  const hass = makeHass();
  hass.states[IDS.stats].attributes.shot_zones = null;
  const el = await statsTab("Shots", hass);
  assert.match(cardText(el), /Shot locations aren't available yet/);
});

test("final: score flow with the biggest leads", async () => {
  const el = await game("final");
  await openView(el, "flow");
  const label = $(el, "svg.chart")!.getAttribute("aria-label")!;
  assert.equal(label, "Score flow: largest OLY lead 25, largest HTA lead 6");
  assert.deepEqual($$(el, ".facts .tile").map(text), [
    "Biggest lead +25 · 39'",
    "HTA biggest +6 · 12'",
    "Final margin +25",
  ]);
  assert.equal(
    $$(el, "svg.chart polyline.flow")[0].getAttribute("points")!.split(" ")
      .length,
    41,
  );
});

test("live: the score flow so far", async () => {
  const el = await game("live");
  await openView(el, "flow");
  assert.equal(
    $(el, "svg.chart polyline.flow")!.getAttribute("points")!.split(" ").length,
    26,
  );
  assert.match(text($$(el, ".facts .tile")[2]), /Now \+5/);
});

test("final: the last game's shot chart has all 70 field goals, 38 made", async () => {
  const el = await game("final");
  await openView(el, "flow");
  assert.equal($$(el, "svg.court circle.made").length, 38);
  assert.equal($$(el, "svg.court circle.miss").length, 32);
  assert.match(text($(el, ".shot-legend")), /2P 26\/40 · 3P 12\/30/);
  assert.match(
    $(el, "svg.court")!.getAttribute("aria-label")!,
    /38 of 70 field goals/,
  );
});

test("show_shot_chart: false hides the last game's chart", async () => {
  const el = await game("final", { show_shot_chart: false });
  assert.equal($(el, "svg.court"), null);
});

test("next game: head to head, newest first", async () => {
  const el = await game("pre");
  assert.match(cardText(el), /Head to head · last 4 OLY leads 3-1/);
  assert.deepEqual($$(el, ".h2h-row").map(text), [
    "3 Apr 2026 ASV 74 – 82 OLY W",
    "19 Dec 2025 OLY 107 – 84 ASV W",
    "25 Mar 2025 ASV 81 – 70 OLY L",
    "12 Nov 2024 OLY 94 – 92 ASV W",
  ]);
  assert.match(cardText(el), /Average margin \+5\.5/);
});

test("round: every game of the round, yours highlighted", async () => {
  const el = await mount({ view: "round" }, makeHass("final"));
  // The round's days, not a game count (always 10).
  assert.match(text($(el, ".head")), /^Round 14 · results 25 – 26 Nov$/);
  const games = $$(el, ".bgame");
  assert.equal(games.length, 10);
  const mine = $$(el, ".bgame.me");
  assert.equal(mine.length, 1);
  assert.equal(text(mine[0]), "OLY 104 HTA 79");
  assert.equal(text(mine[0].querySelector(".side.w")), "OLY 104");
});

test("round: arrows step through rounds; fixtures show tip-off times", async () => {
  const el = await mount({ view: "round" }, makeHass("final"));
  const [prev, next] = $$(el, ".nav") as HTMLButtonElement[];
  next.click();
  await el.updateComplete;
  assert.match(text($(el, ".head")), /^Round 15 · fixtures 3 – 4 Dec$/);
  // Grouped under a heading per day, with only the time next to each game.
  assert.deepEqual($$(el, ".round-day").map(text), [
    "Thursday 3 Dec",
    "Friday 4 Dec",
  ]);
  assert.equal(text($(el, ".bgame.me")), "OLY ASV 21:15");
  assert.equal(($$(el, ".nav")[1] as HTMLButtonElement).disabled, true);
  for (let i = 0; i < 2; i++) {
    ($$(el, ".nav")[0] as HTMLElement).click();
    await el.updateComplete;
  }
  assert.match(text($(el, ".head")), /Round 13/);
  assert.equal(prev.disabled, true);
  // Away from the team's round, a line under the header takes you back to it.
  ($(el, "button.round-back") as HTMLElement).click();
  await el.updateComplete;
  assert.match(text($(el, ".head")), /^Round 14 · results/);
  assert.equal($(el, "button.round-back"), null);
});

test("round: the whole season, opening on the integration's current round", async () => {
  const hass = makeHass("final");
  const st = hass.states[IDS.standings];
  const board = st.attributes.scoreboard;
  const later = (n: number) => ({
    round: n,
    games: board.rounds[2].games.map((g: any) => ({ ...g, game_code: g.game_code + 10 * n })),
  });
  hass.states[IDS.standings] = {
    ...st,
    attributes: {
      ...st.attributes,
      scoreboard: { ...board, rounds: [...board.rounds, later(16), later(17)], current: 14 },
    },
  };
  // A game sensor without a round: the board's current round decides.
  hass.states[IDS.game] = {
    ...hass.states[IDS.game],
    attributes: { ...hass.states[IDS.game].attributes, round: null },
  };
  const el = await mount({ view: "round" }, hass);
  assert.match(text($(el, ".head")), /^Round 14/);
  for (let i = 0; i < 3; i++) {
    ($$(el, ".nav")[1] as HTMLElement).click();
    await el.updateComplete;
  }
  assert.match(text($(el, ".head")), /^Round 17/);
});

test("stats and standings find their sensors even when renamed", async () => {
  const hass = makeHass("final");
  for (const [from, to] of [
    [IDS.standings, "sensor.my_table"],
    [IDS.stats, "sensor.my_stats"],
  ]) {
    hass.states[to] = { ...hass.states[from], entity_id: to };
    delete hass.states[from];
  }
  assert.equal(
    $$(await mount({ view: "standings" }, hass), ".srow:not(.header)").length,
    20,
  );
  assert.equal(
    $$(await mount({ view: "stats" }, hass), ".sbox-r").length,
    33,
  );
  assert.equal($$(await mount({ view: "round" }, hass), ".bgame").length, 10);
});

// ----------------------------------------------------------------- tabs, theme

test("tabs switch between game, standings, stats and round", async () => {
  const el = await mount({ view: "tabs" }, makeHass("live"));
  const tabs = $$(el, ".tabs button") as HTMLButtonElement[];
  assert.deepEqual(tabs.map(text), ["Game", "Standings", "Stats", "Round"]);
  assert.equal(tabs[0].getAttribute("aria-selected"), "true");
  assert.ok($(el, ".score"));

  tabs[1].click();
  await el.updateComplete;
  assert.equal(
    ($$(el, ".tabs button")[1] as HTMLElement).getAttribute("aria-selected"),
    "true",
  );
  assert.equal($$(el, ".srow:not(.header)").length, 20);

  ($$(el, ".tabs button")[2] as HTMLElement).click();
  await el.updateComplete;
  assert.equal($$(el, ".sbox-r").length, 33);

  ($$(el, ".tabs button")[3] as HTMLElement).click();
  await el.updateComplete;
  assert.equal($$(el, ".bgame").length, 10);
});

test("show_round_tab: false hides the Round tab", async () => {
  const el = await mount({ view: "tabs", show_round_tab: false });
  assert.deepEqual($$(el, ".tabs button").map(text), [
    "Game",
    "Standings",
    "Stats",
  ]);
});

test("a single view has no tabs", async () => {
  assert.equal($(await mount({ view: "standings" }), ".tabs"), null);
});

test("themes set the colours on the card", async () => {
  const style = async (config: Record<string, unknown>) =>
    (await mount(config)).shadowRoot
      .querySelector("ha-card")!
      .getAttribute("style")!;
  assert.match(
    await style({ theme: "team" }),
    /--elt-bg:#C62828;--elt-fg:#FFFFFF/,
  );
  assert.match(
    await style({ theme: "team", team_color: "#F2C200" }),
    /--elt-bg:#F2C200;--elt-fg:#111111/,
  );
  assert.match(await style({ theme: "dark" }), /--elt-bg:#1C1C1C/);
  assert.match(await style({ theme: "light" }), /--elt-bg:#FFFFFF/);
  assert.match(
    await style({}),
    /--elt-bg:var\(--ha-card-background/,
    "auto is the default",
  );
  assert.match(
    await style({ theme: "dark", team_color: "not a colour" }),
    /--elt-accent:#C62828/,
    "invalid colours are ignored",
  );
});

test("team theme: the crest is a watermark, and disappears if it can't load", async () => {
  const el = await mount({ theme: "team" });
  const mark = $(el, "img.watermark") as HTMLImageElement;
  assert.ok(mark);
  mark.dispatchEvent(new Event("error"));
  await el.updateComplete;
  assert.equal($(el, "img.watermark"), null);
});

test("crests sit on a backing disc, small ones in the standings", async () => {
  const el = await game("pre");
  assert.equal($$(el, ".team .plate:not(.small) img.crest").length, 2);
  const table = await mount({ view: "standings" });
  assert.ok($$(table, ".srow .plate.small img").length > 0);
});

test("a crest that fails to load falls back to the team code", async () => {
  const el = await game("pre");
  const crests = $$(el, ".team img.crest") as HTMLImageElement[];
  assert.equal(crests.length, 2);
  assert.match(crests[0].src, /media-cdn\.incrowdsports\.com/);
  crests[0].dispatchEvent(new Event("error"));
  await el.updateComplete;
  assert.equal(text($(el, ".team .crest-fallback")), "OLY");
  assert.equal($$(el, ".team img.crest").length, 1);
});

test("the card registers itself in the card picker", () => {
  const entry = (window as any).customCards.find(
    (c: any) => c.type === "euroleague-tracker-card",
  );
  assert.equal(entry.name, "EuroLeague Tracker");
  assert.equal(entry.preview, true);
});

// ------------------------------------------------------- v0.4.0 postseason

const post = (key: GameKey, config: Record<string, unknown> = {}) =>
  mount(config, makeHass(key, { standings: "standings_post" }));

test("playoffs: round label, seeds and the series score (real 2025-26 Game 3)", async () => {
  const el = await post("po_final");
  assert.equal(text($(el, ".eyebrow")), "Playoffs · Game 3");
  assert.deepEqual($$(el, ".team-sub").map(text), [
    "8th seed · Home",
    "1st seed · Away",
  ]);
  assert.match(
    text($(el, ".series .head")),
    /^OLY win the series 3-0 Best of 5$/,
  );
  assert.deepEqual($$(el, ".series .sg").map(text), [
    "G1 W 91-70",
    "G2 W 94-64",
    "G3 W 105-82",
    "G4 not needed",
    "G5 not needed",
  ]);
  assert.equal(text($(el, ".series .sg.current")), "G3 W 105-82");
});

test("playoffs: a series still open shows the coming games", async () => {
  const hass = makeHass("po_final", { standings: "standings_post" });
  const se = hass.states[IDS.game].attributes.series;
  se.games = se.games.slice(0, 2);
  se.games.push({
    game_number: 3,
    played: false,
    date: "2026-05-05T17:45:00+00:00",
  });
  Object.assign(se, { decided: false, status: "OLY lead 2-0", game_number: 3 });
  hass.states[IDS.game].state = "PRE";
  const el = await mount({}, hass);
  assert.deepEqual($$(el, ".series .sg").map(text).slice(2), [
    "G3 Tue 5 May",
    "G4 if needed",
    "G5 if needed",
  ]);
  assert.equal(text($(el, ".series .sg.current")), "G3 Tue 5 May");
});

test("Final Four: neutral venue, seeds instead of home and away, the road there", async () => {
  const el = await post("ff_pre");
  assert.equal(text($(el, ".eyebrow")), "Final Four · Championship game");
  assert.deepEqual($$(el, ".team-sub").map(text), ["1st seed", "3rd seed"]);
  assert.equal(
    text($(el, ".compare")),
    "W 79-61 FBT Semifinal W 105-90 VBC 3-0 MCO Playoffs 3-1 HTA 26-12 Regular season 24-14",
  );
  assert.match(text($(el, ".foot")), /^Neutral venue · Telekom Center Athens/);
});

test("standings: the bracket once the regular season is over, the table one tap away", async () => {
  const el = await post("po_final", { view: "standings" });
  assert.match(
    text($(el, ".head")),
    /EuroLeague 2025-26 · postseason Champion OLY/,
  );
  assert.deepEqual($$(el, ".subtabs button").map(text), ["Bracket", "Table"]);
  const boxes = $$(el, ".bbox").map(text);
  assert.deepEqual(boxes.slice(0, 3), [
    "7th v 8th 7 PAN 87 8 MCO 79",
    "9th v 10th 9 BAR 80 10 RED 72",
    "for 8th place 8 MCO 79 9 BAR 70",
  ]);
  assert.deepEqual(boxes.slice(3, 7), [
    "Playoff A · OLY win 3-0 1 OLY 3 8 MCO 0",
    "Playoff B · FBT win 3-1 4 FBT 3 5 ZAL 1",
    "Playoff C · RMB win 3-1 3 RMB 3 6 HTA 1",
    "Playoff D · VBC win 3-2 2 VBC 3 7 PAN 2",
  ]);
  assert.deepEqual(boxes.slice(7), [
    "Semifinal · 22 May 1 OLY 79 4 FBT 61",
    "Semifinal · 22 May 2 VBC 90 3 RMB 105",
    "Championship game · 24 May 1 OLY 92 3 RMB 85",
  ]);
  // Olympiacos's boxes are marked: series A, semifinal, final.
  assert.equal($$(el, ".bbox.me").length, 3);
  ($$(el, ".subtabs button")[1] as HTMLElement).click();
  await el.updateComplete;
  assert.equal($$(el, ".srow:not(.header)").length, 20);
});

test("standings: no race boxes, just the two lines in the table", async () => {
  const el = await mount({ view: "standings" });
  assert.equal($$(el, ".tile").length, 0);
  assert.doesNotMatch(cardText(el), /Games left/);
  assert.deepEqual($$(el, ".cutline").map(text), [
    "Playoff line",
    "Play-in line",
  ]);
  assert.equal($(el, ".subtabs"), null);
});

// ------------------------------------------------------------ compact card

async function compact(key: GameKey, config: Record<string, unknown> = {}) {
  const el = document.createElement("euroleague-tracker-compact-card") as Card;
  el.setConfig({
    type: "custom:euroleague-tracker-compact-card",
    entity: IDS.game,
    ...config,
  } as any);
  el.hass = makeHass(key);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

test("compact: next game, live score and result on one line", async () => {
  const pre = await compact("pre");
  assert.equal($$(pre, ".crests img.c-crest").length, 2);
  assert.equal(
    text($(pre, ".compact")),
    "OLY vs ASV Fri 4 Dec · 21:15 · Round 15 in 7 days",
  );
  assert.equal(
    text($(await compact("live"), ".compact")),
    "OLY 63 – 58 HTA Sasha Vezenkov: Two Pointer (11 pt) Q3 04:21",
  );
  assert.equal(
    text($(await compact("final"), ".compact")),
    "OLY 104 – 79 HTA Next: vs ASV, Fri 4 Dec Final · W",
  );
  assert.equal(
    text($(await compact("po_final"), ".compact")),
    "MCO 82 – 105 OLY Playoffs · Game 3 · OLY win the series 3-0 Final · W",
  );
});

test("compact: tapping opens the game sensor's details", async () => {
  const el = await compact("pre");
  const seen: string[] = [];
  el.addEventListener("hass-more-info", (e: any) =>
    seen.push(e.detail.entityId),
  );
  ($(el, "ha-card") as HTMLElement).click();
  ($(el, "ha-card") as HTMLElement).dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter" }),
  );
  assert.deepEqual(seen, [IDS.game, IDS.game]);
  assert.equal($(el, "ha-card")!.getAttribute("role"), "button");
});

test("compact: one row in sections, a short editor and its own picker entry", () => {
  const Compact = customElements.get("euroleague-tracker-compact-card") as any;
  const el = new Compact();
  assert.deepEqual(el.getGridOptions(), {
    columns: 12,
    min_columns: 6,
    rows: 1,
    min_rows: 1,
  });
  assert.deepEqual(
    Compact.formSchema().schema.map((s: any) => s.name),
    ["entity", "second_entity", "third_entity", "theme", "team_color"],
  );
  assert.deepEqual(Compact.getStubConfig(makeHass()), {
    entity: IDS.game,
    theme: "auto",
  });
  const entry = (window as any).customCards.find(
    (c: any) => c.type === "euroleague-tracker-compact-card",
  );
  assert.equal(entry.name, "EuroLeague Tracker (compact)");
});

test("stats · shots: while the season's shots are still being read, it says so", async () => {
  const hass = makeHass();
  Object.assign(hass.states[IDS.stats].attributes.shot_zones, {
    games: 10,
    total_games: 14,
    attempts: 660,
  });
  const el = await statsTab("Shots", hass);
  assert.match(text($(el, ".head")), /10 of 14 games · 660 shots$/);
  hass.states[IDS.stats].attributes.shot_zones.total_games = 10;
  const done = await statsTab("Shots", hass);
  assert.match(text($(done, ".head")), /10 games · 660 shots$/);
});

test("round: a round on one day shows that day", async () => {
  const hass = makeHass("final");
  const r14 = hass.states[IDS.standings].attributes.scoreboard.rounds.find(
    (r: any) => r.round === 14,
  );
  r14.games.forEach((g: any) => (g.date = "2026-11-25T19:15:00+00:00"));
  const el = await mount({ view: "round" }, hass);
  assert.match(text($(el, ".head")), /results 25 Nov$/);
});

// ---------------------------------------------------------- v0.4.2 polish

test("next game: the countdown pill is in the team colour", async () => {
  const el = await game("pre");
  const pill = $(el, ".pill.countdown") as HTMLElement;
  assert.equal(text(pill), "in 7 days");
});

test("next game: the side that's ahead on each row is bold", async () => {
  const el = await game("pre");
  const lead = $$(el, ".compare .lead").map(text);
  const trail = $$(el, ".compare .trail").map(text);
  // Olympiacos (left, at home) lead every row against ASVEL.
  assert.deepEqual(lead, ["L W W W W", "5-2", "8-2", "+116"]);
  assert.deepEqual(trail, ["L L L L L", "1-5", "2-8", "−115"]);
  assert.ok($$(el, ".compare .r.trail").length === 4);
});

test("next game: the opponent's side is bold where it leads; a tie highlights neither", async () => {
  const hass = makeHass("pre");
  const table = hass.states[IDS.standings].attributes.table;
  const asv = table.find((r: any) => r.code === "ASV");
  Object.assign(asv, {
    last5: ["W", "W", "W", "W", "W"],
    away_record: "6-1",
    last10: "8-2",
  });
  const el = await mount({}, hass);
  const rows = $$(el, ".compare > span");
  const cls = (i: number) => rows[i].className.replace(/\s+/g, " ").trim();
  assert.equal(cls(0), "trail"); // Last 5: ASVEL 5 wins to 4
  assert.equal(cls(2), "r lead");
  assert.equal(cls(3), "trail"); // Home 5-2 (71%) v away 6-1 (86%)
  assert.equal(cls(5), "r lead");
  assert.equal(cls(6), ""); // Last 10: 8-2 each
  assert.equal(cls(8), "r");
});

test("round: your live game shows its score and clock in place of the time", async () => {
  const hass = makeHass("live");
  const r14 = hass.states[IDS.standings].attributes.scoreboard.rounds.find(
    (r: any) => r.round === 14,
  );
  const g = r14.games.find((x: any) => x.game_code === 140);
  Object.assign(g, { played: false, home_score: null, away_score: null });
  const el = await mount({ view: "round" }, hass);
  assert.equal(text($(el, ".bgame.me")), "OLY 63 HTA 58 Q3 04:21");
});

test("the next-game date keeps its own style (not the Round tab's day headings)", async () => {
  const el = await game("pre");
  assert.equal($(el, ".when .day")!.className, "day");
  assert.equal($(el, ".round-day"), null);
});

// ------------------------------------------------------------ v0.5.0 live details

const live = (
  attrs: Record<string, unknown>,
  config: Record<string, unknown> = {},
) => {
  const g = gameState("live");
  Object.assign(g.attributes, attrs);
  return mount(config, makeHass("live", { game: g }));
};

test("the live panel shows timeouts left as dots, home team on the left", async () => {
  const el = await live({
    quarter: 3,
    timeouts_left: { team: 1, opponent: 3 },
    quarter_fouls: { team: 2, opponent: 6 },
    bonus: "team",
  });
  await openView(el, "flow");
  const [home, away] = $$(el, ".situation .tdots");
  // Three allowed in the second half.
  assert.equal(home.querySelectorAll(".tdot").length, 3);
  assert.equal(home.querySelectorAll(".tdot.on").length, 1);
  assert.equal(away.querySelectorAll(".tdot.on").length, 3);
  assert.equal(home.getAttribute("aria-label"), "1 of 3 timeouts left");
  assert.match(text($(el, ".situation")), /Team fouls · Q3/);
});

test("BONUS sits next to the side that shoots the free throws", async () => {
  const el = await live({
    quarter: 4,
    timeouts_left: { team: 2, opponent: 2 },
    quarter_fouls: { team: 2, opponent: 5 },
    bonus: "team",
  });
  await openView(el, "flow");
  const [left, right] = $$(el, ".situation .fl");
  assert.ok(left.querySelector(".bonus"));
  assert.equal(right.querySelector(".bonus"), null);
});

test("overtime allows one timeout", async () => {
  const el = await live({
    quarter: 5,
    timeouts_left: { team: 1, opponent: 0 },
    quarter_fouls: { team: 1, opponent: 1 },
  });
  await openView(el, "flow");
  assert.equal(
    $$(el, ".situation .tdots")[0].querySelectorAll(".tdot").length,
    1,
  );
  assert.match(text($(el, ".situation")), /Team fouls · OT/);
});

test("no live panel when the feed has nothing", async () => {
  const el = await live({ timeouts_left: null, quarter_fouls: null });
  assert.equal($(el, ".situation"), null);
});

test("a scoring run shows in the play-by-play heading", async () => {
  const el = await live({ run: { side: "team", points: 9 } });
  assert.equal(text($(el, ".run")), "OLY on a 9-0 run");
  const el2 = await live({ run: null });
  assert.equal($(el2, ".run"), null);
});

test("the final shows the coaches and referees", async () => {
  const el = await game("final");
  const t = text($(el, ".officials"));
  assert.match(t, /Coaches Georgios Bartzokas · Dimitris Itoudis/);
  assert.match(t, /Referees Juan Carlos Garcia, Alberto Baena, Maxime Boubert/);
  // The live-only panel stays away.
  assert.equal($(el, ".situation"), null);
});

async function bump(el: Card, attrs: Record<string, unknown>, state?: string) {
  const old = el.hass;
  const cur = old.states[IDS.game];
  el.hass = {
    ...old,
    states: {
      ...old.states,
      [IDS.game]: {
        ...cur,
        state: state ?? cur.state,
        attributes: { ...cur.attributes, ...attrs },
      },
    },
  };
  await el.updateComplete;
}

test("a basket by your team pulses the card and tags the points", async () => {
  const el = await live({});
  const score = el.hass.states[IDS.game].attributes.team_score;
  await bump(el, { team_score: score + 3 });
  assert.ok($(el, "ha-card")!.classList.contains("pulse"));
  assert.equal(text($(el, ".score .plus")), "+3");
  // Olympiacos are at home, on the left.
  assert.ok($(el, ".score .plus")!.classList.contains("left"));
  assert.ok($$(el, ".score > span")[0].classList.contains("pop"));
});

test("the opponent's baskets don't pulse", async () => {
  const el = await live({});
  const score = el.hass.states[IDS.game].attributes.opponent_score;
  await bump(el, { opponent_score: score + 2 });
  assert.equal($(el, ".score .plus"), null);
  assert.ok(!$(el, "ha-card")!.classList.contains("pulse"));
});

test("a win throws confetti once, a loss doesn't", async () => {
  const el = await live({});
  await bump(el, { team_winner: true }, "POST");
  assert.ok($(el, ".confetti"));
  const lost = await live({});
  await bump(lost, { team_winner: false }, "POST");
  assert.equal($(lost, ".confetti"), null);
});

test("animations: false turns both off", async () => {
  const el = await live({}, { animations: false });
  const score = el.hass.states[IDS.game].attributes.team_score;
  await bump(el, { team_score: score + 2 });
  assert.equal($(el, ".score .plus"), null);
  await bump(el, { team_winner: true }, "POST");
  assert.equal($(el, ".confetti"), null);
});

test("reduced motion turns both off", async () => {
  const before = (window as any).matchMedia;
  (window as any).matchMedia = (q: string) => ({
    matches: q.includes("reduce"),
  });
  try {
    const el = await live({});
    const score = el.hass.states[IDS.game].attributes.team_score;
    await bump(el, { team_score: score + 2 });
    assert.equal($(el, ".score .plus"), null);
  } finally {
    (window as any).matchMedia = before;
  }
});

// ------------------------------------------------------------ v0.6.0 Vs tab

test("stats · vs: the last tab, opening on the next opponent", async () => {
  const el = await statsTab("Vs");
  assert.deepEqual($$(el, ".subtabs button").map(text), [
    "Team",
    "Form",
    "Players",
    "Shots",
    "Vs",
  ]);
  // The final is on screen, so the next opponent is the following game's: ASVEL.
  assert.match(text($(el, ".vs-pick .vs-name")), /^ASVEL/);
  // The name is cut with an ellipsis on its own, so the ▾ always shows.
  assert.equal(text($(el, ".vs-pick .vs-name .nm")), "ASVEL");
  // Two clubs: the round, like the standings, rather than one side's games.
  assert.match(text($(el, ".head")), /After round 14$/);
  assert.ok($(el, ".vs-pick .vs-name .caret"));
  assert.equal(text($(el, ".vs-side .vs-sub")), "1st · 11-3");
});

test("stats · vs: the same five boxes, mirrored, the better side in bold", async () => {
  const el = await statsTab("Vs");
  assert.deepEqual(
    $$(el, ".vs .sbox").map((b) => b.getAttribute("aria-label")),
    ["Summary", "Offence", "Rebounds", "Defence", "Other"],
  );
  assert.equal(text($(el, ".vs .sbox-h")), "OLY Summary ASV");
  const rows = $$(el, ".vsrow");
  assert.equal(rows.length, 33);
  const cells = (i: number) => [...rows[i].children].map(text);
  // Value, rank, label, rank, value.
  assert.deepEqual(cells(0), ["90.4", "4", "Points", "8", "87.6"]);
  assert.deepEqual(cells(1), ["81.3", "4", "Points allowed", "20", "95.9"]);
  assert.deepEqual(cells(2), ["20.6", "2", "Assists", "1", "21.4"]);
  const bold = (i: number) =>
    [...rows[i].children].filter((c) => c.classList.contains("b")).map(text);
  assert.deepEqual(bold(0), ["90.4"]);
  // Fewer points allowed is better.
  assert.deepEqual(bold(1), ["81.3"]);
  assert.deepEqual(bold(2), ["21.4"]);
  const fouls = rows.find((r) => /Fouls committed/.test(text(r)))!;
  assert.equal(fouls.querySelector(".vv.b")?.textContent?.trim(), "18.4");
  assert.equal(
    rows[0].getAttribute("aria-label"),
    "Points: OLY 90.4, 4th; ASV 87.6, 8th",
  );
});

test("stats · vs: pick any club from the list", async () => {
  const el = await statsTab("Vs");
  const picker = $(el, "button.vs-side") as HTMLButtonElement;
  assert.equal(picker.getAttribute("aria-expanded"), "false");
  picker.click();
  await el.updateComplete;
  assert.equal(picker.getAttribute("aria-expanded"), "true");
  const options = $$(el, '.vs-list [role="option"]');
  // The next opponent first, then the 19 other clubs by table position.
  assert.equal(options.length, 1 + 19);
  assert.match(text($(el, ".vs-list")), /Next opponent\s*ASVEL/);
  assert.ok(!$$(el, ".vs-list .nm").map(text).includes("Olympiacos"));
  const real = options.find(
    (o) => text(o.querySelector(".nm")!) === "Real Madrid",
  ) as HTMLButtonElement;
  real.click();
  await el.updateComplete;
  assert.equal($(el, ".vs-list"), null);
  assert.match(text($(el, ".vs-pick .vs-name")), /^Real Madrid/);
  assert.deepEqual([...$$(el, ".vsrow")[0].children].map(text), [
    "90.4",
    "4",
    "Points",
    "1",
    "96.1",
  ]);
  // The choice stays when switching tabs and back.
  ($$(el, ".subtabs button")[0] as HTMLButtonElement).click();
  await el.updateComplete;
  ($$(el, ".subtabs button")[4] as HTMLButtonElement).click();
  await el.updateComplete;
  assert.match(text($(el, ".vs-pick .vs-name")), /^Real Madrid/);
});

test("stats · vs: Escape and a tap outside close the list", async () => {
  const el = await statsTab("Vs");
  ($(el, "button.vs-side") as HTMLButtonElement).click();
  await el.updateComplete;
  $(el, ".vs-list")!.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await el.updateComplete;
  assert.equal($(el, ".vs-list"), null);
  ($(el, "button.vs-side") as HTMLButtonElement).click();
  await el.updateComplete;
  ($(el, ".vs-scrim") as HTMLElement).click();
  await el.updateComplete;
  assert.equal($(el, ".vs-list"), null);
});

test("stats · vs: before the game, the game's own opponent; without the table, a message", async () => {
  const pre = makeHass("pre");
  const el = await statsTab("Vs", pre);
  assert.match(text($(el, ".vs-pick .vs-name")), /^ASVEL/);
  const empty = makeHass();
  empty.states[IDS.stats].attributes.league_table = null;
  assert.match(
    cardText(await statsTab("Vs", empty)),
    /The league table isn't available yet/,
  );
});

test("stats · form: ten games fill the width, the rest scroll in from the left", async () => {
  const el = await statsTab("Form");
  const form = makeHass().states[IDS.stats].attributes.form as unknown[];
  const box = $(el, ".fscroll") as HTMLElement;
  const svgEl = box.querySelector("svg.chart") as SVGElement;
  // 14 games, 10 shown: the chart is 140% of the visible width.
  assert.equal(
    svgEl.getAttribute("style"),
    `width:${((form.length / 10) * 100).toFixed(2)}%`,
  );
  assert.equal(svgEl.querySelectorAll("rect").length, form.length);
  // Every bar has its margin and opponent.
  assert.equal(svgEl.querySelectorAll("text.axis").length, form.length);
  assert.ok(box.classList.contains("more"));
  assert.equal(text($(el, ".legend .earlier")), "‹ 4 earlier · swipe");
});

test("stats · form: ten games or fewer don't scroll", async () => {
  const hass = makeHass();
  const at = hass.states[IDS.stats].attributes;
  at.form = (at.form as unknown[]).slice(-8);
  const el = await statsTab("Form", hass);
  assert.equal(
    ($(el, ".fscroll svg") as SVGElement).getAttribute("style"),
    "width:100.00%",
  );
  assert.ok(!$(el, ".fscroll")!.classList.contains("more"));
  assert.equal($(el, ".legend .earlier"), null);
});

// ------------------------------------------------------------ v0.7.0 EuroCup groups

test("standings: a EuroCup team sees its group, the line after 4th and no play-in", async () => {
  const hass = makeHass();
  const at = hass.states[IDS.standings].attributes;
  // Four groups of five here; positions count within each group.
  at.table = (at.table as Record<string, unknown>[]).map((r, i) => ({
    ...r,
    group: "ABCD"[Math.floor(i / 5)],
    position: (i % 5) + 1,
    zone: i % 5 < 4 ? "playoffs" : null,
  }));
  at.group = "A";
  at.lines = { playoffs: 4, play_in: null };
  at.playoff_race = null;
  const el = await mount({ view: "standings" }, hass);
  assert.equal($$(el, ".srow:not(.header)").length, 5);
  assert.deepEqual($$(el, ".cutline").map(text), ["Playoff line"]);
  assert.match(text($(el, ".legend")), /Playoffs \(1–4\)/);
  assert.doesNotMatch(text($(el, ".legend")), /Play-in/);
  assert.match(text($(el, ".head")), /Group A/);
});

test("standings: the EuroLeague table keeps its two lines", async () => {
  const el = await mount({ view: "standings" });
  assert.match(text($(el, ".legend")), /Playoffs \(1–6\)\s*Play-in \(7–10\)/);
});

// ------------------------------------------------------------ v0.7.0 several teams

const MAD = "sensor.real_madrid_euroleague_game";
const PAN = "sensor.panathinaikos_euroleague_game";

/** Olympiacos as in the fixture, plus Real Madrid and Panathinaikos before their next games. */
function threeTeams(key: GameKey = "live") {
  const hass = makeHass(key);
  const base = hass.states[IDS.game];
  const team = (code: string, name: string, date: string) => ({
    ...base,
    entity_id: code === "MAD" ? MAD : PAN,
    state: "PRE",
    attributes: {
      ...base.attributes,
      team_abbr: code,
      team_name: name,
      team_logo: null,
      opponent_abbr: code === "MAD" ? "BAR" : "BES",
      date,
      team_score: null,
      opponent_score: null,
    },
  });
  hass.states[MAD] = team("MAD", "Real Madrid", "2026-12-03T19:45:00+00:00");
  hass.states[PAN] = team("PAN", "Panathinaikos", "2026-12-04T17:00:00+00:00");
  return hass;
}

const chips = (el: Card) => $$(el, ".teams .team-chip");

test("several teams: one chip each, opening on the main team", async () => {
  const el = await mount(
    { second_entity: MAD, third_entity: PAN },
    threeTeams("live"),
  );
  assert.deepEqual(
    chips(el).map((c) => text(c.querySelector(".tc-code")!)),
    ["OLY", "RMB", "PAN"],
  );
  assert.equal(chips(el)[0].getAttribute("aria-selected"), "true");
  assert.match(
    text(chips(el)[0].querySelector(".tc-status")!),
    /^\d+-\d+ · Q3$/,
  );
  assert.ok(chips(el)[0].querySelector(".tc-status.live"));
  assert.match(text(chips(el)[1].querySelector(".tc-status")!), /^Thu /);
});

test("several teams: it always opens on the main team, even when another plays first or is live", async () => {
  // Real Madrid play on 3 Dec, before Olympiacos on 4 Dec.
  const el = await mount(
    { view: "tabs", second_entity: MAD, third_entity: PAN },
    threeTeams("pre"),
  );
  assert.equal(chips(el)[0].getAttribute("aria-selected"), "true");
  assert.match(text($(el, ".tabs")!), /Game/);
  // Coming back to the app builds the card again: still the main team.
  const hass = threeTeams("pre");
  hass.states[MAD] = { ...hass.states[MAD], state: "IN" };
  const again = await mount({ view: "tabs", second_entity: MAD, third_entity: PAN }, hass);
  assert.equal(chips(again)[0].getAttribute("aria-selected"), "true");
});

test("several teams: tap a chip to switch, and every tab follows", async () => {
  const el = await mount(
    { view: "tabs", second_entity: MAD, third_entity: PAN },
    threeTeams("live"),
  );
  (chips(el)[2] as HTMLButtonElement).click();
  await el.updateComplete;
  assert.equal(chips(el)[2].getAttribute("aria-selected"), "true");
  assert.match(cardText(el), /Panathinaikos|PAN/);
  // The stats come from the shown team's own sensor (found by its code); PAN has none here.
  const stats = $$(el, ".tabs button").find(
    (b) => text(b) === "Stats",
  ) as HTMLButtonElement;
  stats.click();
  await el.updateComplete;
  assert.match(
    cardText(el),
    /aren't available yet|isn't available yet|Season stats/,
  );
});

test("several teams: one team means no chips, as before", async () => {
  const el = await mount();
  assert.equal($(el, ".teams"), null);
  // A second team that doesn't exist is ignored.
  const missing = await mount({ second_entity: "sensor.nope_game" });
  assert.equal($(missing, ".teams"), null);
});

test("several teams: the compact card stacks them, live first, then by tip-off", async () => {
  const el = document.createElement("euroleague-tracker-compact-card") as Card;
  el.setConfig({
    type: "custom:euroleague-tracker-compact-card",
    entity: IDS.game,
    second_entity: PAN,
    third_entity: MAD,
  } as any);
  el.hass = threeTeams("live");
  document.body.appendChild(el);
  await el.updateComplete;
  const rows = $$(el, ".compact-row");
  assert.equal(rows.length, 3);
  assert.match(text(rows[0]), /OLY/);
  assert.match(text(rows[1]), /RMB/);
  assert.match(text(rows[2]), /PAN/);
  assert.deepEqual(el.getGridOptions(), {
    columns: 12,
    min_columns: 6,
    rows: 3,
    min_rows: 3,
  });
  let opened = "";
  el.addEventListener(
    "hass-more-info",
    (e: Event) => (opened = (e as CustomEvent).detail.entityId),
  );
  (rows[2] as HTMLElement).click();
  assert.equal(opened, PAN);
});

test("standings: the EuroCup's knockout rounds, with places still to be decided", async () => {
  const hass = makeHass();
  const at = hass.states[IDS.standings].attributes;
  const side = (code: string, seed: string, wins: number) => ({
    code,
    seed,
    wins,
  });
  at.bracket = {
    knockout: [
      {
        phase: "8F",
        name: "Eighthfinals",
        size: 8,
        best_of: 3,
        series: [
          {
            top: side("OLY", "A1", 2),
            bottom: side("VNC", "B4", 0),
            best_of: 3,
            winner: "OLY",
            games: [],
          },
          {
            top: side("BUR", "C2", 1),
            bottom: side("MAN", "D3", 0),
            best_of: 3,
            winner: null,
            games: [],
          },
        ],
      },
      { phase: "4F", name: "Quarterfinals", size: 4, best_of: 3, series: [] },
      { phase: "2F", name: "Semifinals", size: 2, best_of: 3, series: [] },
      { phase: "FINAL", name: "Finals", size: 1, best_of: 3, series: [] },
    ],
    champion: null,
  };
  const el = await mount({ view: "standings" }, hass);
  assert.deepEqual($$(el, ".section-title").map(text), [
    "Eighthfinals · best of 3",
    "Quarterfinals · best of 3",
    "Semifinals · best of 3",
    "Finals · best of 3",
  ]);
  const boxes = $$(el, ".bbox");
  // 8 + 4 + 2 + 1, the ones not on the schedule yet as places to be decided.
  assert.equal(boxes.length, 15);
  assert.equal($$(el, ".bbox.tbd").length, 13);
  assert.match(text(boxes[0]), /OLY win 2-0 A1 .*OLY 2 B4 .*VNC 0/);
  assert.ok(boxes[0].classList.contains("me"));
  assert.match(text(boxes[1]), /BUR lead 1-0/);
});

test("several teams: three chips get the narrow layout class, so the time has its own line", async () => {
  const el = await mount(
    { second_entity: MAD, third_entity: PAN },
    threeTeams("pre"),
  );
  assert.ok($(el, ".teams.n3"));
  const two = await mount({ second_entity: MAD }, threeTeams("pre"));
  assert.ok($(two, ".teams.n2"));
});

test("auto theme: a black club's accent is lightened in Home Assistant's dark mode", async () => {
  const hass = makeHass("pre");
  hass.themes = { darkMode: true };
  const el = await mount({ team_color: "#101820" }, hass);
  const style = $(el, "ha-card")!.getAttribute("style")!;
  assert.match(style, /--elt-accent:#888C90/);
  hass.themes = { darkMode: false };
  const light = await mount({ team_color: "#101820" }, { ...hass });
  assert.match($(light, "ha-card")!.getAttribute("style")!, /--elt-accent:#101820/);
});


// ------------------------------------------------------------ v0.7.2 editor

const BUR = "sensor.bursaspor_eurocup_game";

/** Three EuroLeague teams and one EuroCup team, plus the integration's other sensors. */
function editorHass(withRegistry = false) {
  const hass: any = threeTeams("pre");
  const base = hass.states[IDS.game];
  hass.states[BUR] = {
    entity_id: BUR,
    state: "PRE",
    attributes: {
      ...base.attributes,
      team_abbr: "BUR",
      team_name: "Bursaspor",
      league: "EUROCUP",
      competition: "EuroCup",
      season: "U2026",
    },
  };
  hass.states["sensor.olympiacos_euroleague_record"] = {
    entity_id: "sensor.olympiacos_euroleague_record",
    state: "11-3",
    attributes: { attribution: base.attributes.attribution },
  };
  if (withRegistry) {
    const reg = (entity_id: string, translation_key: string, device_id: string) => ({
      entity_id,
      platform: "euroleague_tracker",
      translation_key,
      device_id,
    });
    hass.entities = {
      [IDS.game]: reg(IDS.game, "game", "d_oly"),
      [IDS.standings]: reg(IDS.standings, "standings", "d_oly"),
      [IDS.stats]: reg(IDS.stats, "stats", "d_oly"),
      [MAD]: reg(MAD, "game", "d_mad"),
      [PAN]: reg(PAN, "game", "d_pan"),
      [BUR]: reg(BUR, "game", "d_bur"),
      "sensor.mad_standings": reg("sensor.mad_standings", "standings", "d_mad"),
    };
  }
  return hass;
}

function field(schema: any[], name: string): any {
  for (const i of schema) {
    if (i.name === name) return i;
    if (i.schema) {
      const f = field(i.schema, name);
      if (f) return f;
    }
  }
  return undefined;
}
const labels = (f: any) => f.selector.select.options.map((o: any) => o.label);

test("editor: the team pickers list teams by name, not every sensor", () => {
  const { schema } = (EuroLeagueTrackerCard as any).formSchema(editorHass(), {
    entity: IDS.game,
  });
  // Both competitions are followed, so the main picker says which.
  assert.deepEqual(labels(field(schema, "entity")), [
    "Bursaspor · EuroCup",
    "Olympiacos · EuroLeague",
    "Panathinaikos · EuroLeague",
    "Real Madrid · EuroLeague",
  ]);
  // The other teams: the main team's competition only, without the main team.
  assert.deepEqual(labels(field(schema, "second_entity")), [
    "Panathinaikos · EuroLeague",
    "Real Madrid · EuroLeague",
  ]);
});

test("editor: a team picked as second is not offered as third", () => {
  const { schema } = (EuroLeagueTrackerCard as any).formSchema(editorHass(), {
    entity: IDS.game,
    second_entity: MAD,
  });
  assert.deepEqual(
    field(schema, "third_entity").selector.select.options.map((o: any) => o.value),
    [PAN],
  );
});

test("editor: a team from the other competition set in YAML stays visible, marked", () => {
  const { schema } = (EuroLeagueTrackerCard as any).formSchema(editorHass(), {
    entity: IDS.game,
    second_entity: BUR,
  });
  assert.ok(
    labels(field(schema, "second_entity")).includes("Bursaspor · EuroCup (another competition)"),
  );
});

test("editor: with the entity registry, game sensors and the team's own standings and stats", () => {
  const hass = editorHass(true);
  const { schema } = (EuroLeagueTrackerCard as any).formSchema(hass, { entity: IDS.game });
  assert.equal(field(schema, "entity").selector.select.options.length, 4);
  assert.deepEqual(field(schema, "standings_entity").selector.entity.include_entities, [
    IDS.standings,
  ]);
  assert.deepEqual(field(schema, "stats_entity").selector.entity.include_entities, [IDS.stats]);
});

test("editor: changing the main team to the other competition drops the extra teams", async () => {
  const hass = editorHass();
  const editor = (EuroLeagueTrackerCard as any).getConfigElement();
  editor.hass = hass;
  editor.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, second_entity: MAD });
  document.body.appendChild(editor);
  await editor.updateComplete;
  let sent: any;
  editor.addEventListener("config-changed", (e: any) => (sent = e.detail.config));
  editor.shadowRoot
    .querySelector("ha-form")
    .dispatchEvent(
      new CustomEvent("value-changed", {
        detail: { value: { ...editor._config, entity: BUR, third_entity: "" } },
      }),
    );
  assert.equal(sent.entity, BUR);
  assert.ok(!("second_entity" in sent) && !("third_entity" in sent));
});

test("editor: the compact card's editor has the short field list", () => {
  const editor = (customElements.get("euroleague-tracker-compact-card") as any).getConfigElement();
  assert.equal(editor.compact, true);
});


test("editor: a new card shows the shot chart, Round tab and animations as on", async () => {
  const stub = (EuroLeagueTrackerCard as any).getStubConfig(makeHass());
  assert.equal(stub.show_round_tab, true);
  assert.equal(stub.show_shot_chart, true);
  assert.equal(stub.animations, true);
  // A card saved before, without them: the editor still shows them on.
  const editor = (EuroLeagueTrackerCard as any).getConfigElement();
  editor.hass = makeHass();
  editor.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game });
  document.body.appendChild(editor);
  await editor.updateComplete;
  const data = editor.shadowRoot.querySelector("ha-form").data;
  assert.equal(data.show_round_tab, true);
  assert.equal(data.show_shot_chart, true);
  assert.equal(data.animations, true);
});


test("stats · vs: the other club's top-3 ranks are in its own colour, kept visible", async () => {
  const hass = makeHass();
  hass.themes = { darkMode: true };
  const el = await statsTab("Vs", hass);
  const vs = $(el, ".vs") as HTMLElement;
  // ASVEL's green (#00843D), a shade lighter to read on the dark panel.
  assert.match(vs.getAttribute("style")!, /--elt-vs-other:#26965A/);
  // Assists: Olympiacos 2nd (accent), ASVEL 1st (their colour).
  const row = [...$$(el, ".vsrow")[2].children];
  assert.ok(row[1].classList.contains("l") && row[1].classList.contains("top"));
  assert.ok(row[3].classList.contains("r") && row[3].classList.contains("top"));
  // On the team theme the card is Olympiacos red: no other club colour there.
  const team = await mount({ view: "stats", theme: "team" }, hass);
  (team as any)._statsTab = "vs";
  await team.updateComplete;
  assert.equal(($(team, ".vs") as HTMLElement).getAttribute("style") ?? "", "");
});

// ------------------------------------------------------------ v0.8.0

test("stats · form: position by round, from each round's table, 1st at the top", async () => {
  const el = await statsTab("Form");
  const svgEl = $(el, "svg.chart.pos")!;
  assert.match(
    svgEl.getAttribute("aria-label")!,
    /^Position by round: round 1 2nd, round 2 5th, .*round 14 1st$/,
  );
  assert.equal(svgEl.querySelectorAll("circle.dot").length, 14);
  // 1st is at the top: round 14's dot sits above round 2's.
  const dots = [...svgEl.querySelectorAll("circle.dot")];
  assert.ok(Number(dots[13].getAttribute("cy")) < Number(dots[1].getAttribute("cy")));
  // The playoff (6) and play-in (10) lines, dashed.
  assert.equal(svgEl.querySelectorAll("line.grid").length, 2);
  assert.match(cardText(el), /Position by round 1st after round 14/);
  assert.match(cardText(el), /Best: 1st\./);
});

test("stats · form: no position line with fewer than two rounds", async () => {
  const hass = makeHass();
  hass.states[IDS.stats].attributes.position_history = [{ round: 1, position: 3, wins: 1, losses: 0 }];
  const el = await statsTab("Form", hass);
  assert.equal($(el, "svg.chart.pos"), null);
});

test("round: the round's top PIR, marked 'so far' until every game is in", async () => {
  const el = await mount({ view: "round" }, makeHass("final"));
  const top = $(el, ".round-top")!;
  assert.equal(
    text(top),
    "Top PIR Cory Joseph (OLY) · 31 PIR · 27 pts, 1 reb, 3 ast · so far, 1 of 10 games",
  );
  // Round 15 (not played) has none.
  ($$(el, ".nav")[1] as HTMLElement).click();
  await el.updateComplete;
  assert.equal($(el, ".round-top"), null);
});

test("stats · vs: head to head with the picked club, above the boxes", async () => {
  const el = await statsTab("Vs");
  const vs = $(el, ".vs")!;
  // ASVEL, the next opponent: the same meetings as the Game tab.
  assert.match(text(vs), /Head to head · last 4 OLY leads 3-1/);
  const rows = vs.querySelectorAll(".h2h-row");
  assert.equal(rows.length, 4);
  assert.ok(rows[0].compareDocumentPosition(vs.querySelector(".sbox")!) & 4);
  // A club with no meetings on record: no section.
  (el as any)._vsCode = "PAN";
  await el.updateComplete;
  assert.equal($$(el, ".vs .h2h-row").length, 0);
});

test("stats · form: each part in a box like the Team tab", async () => {
  const el = await statsTab("Form");
  assert.deepEqual(
    $$(el, ".sbox").map((b) => b.getAttribute("aria-label")),
    ["Form", "Point margin", "Position by round"],
  );
  assert.equal(text($$(el, ".sbox")[0].querySelector(".sbox-h")), "Form");
});

test("round: away from the team's round, a full-width line takes you back", async () => {
  const el = await mount({ view: "round" }, makeHass("final"));
  assert.equal($(el, ".round-back"), null);
  ($$(el, ".nav")[1] as HTMLElement).click();
  await el.updateComplete;
  const back = $(el, "button.round-back")!;
  assert.equal(text(back), "Back to round 14");
  // The title is plain text, the same on every round.
  assert.equal($(el, "button.round-title"), null);
});

test("stats · team: the Value and # headers sit over their columns", async () => {
  const el = await mount({ view: "stats" });
  const h = $(el, ".sbox-h")!;
  assert.ok(h.querySelector(".c.v") && h.querySelector(".c.n"));
});

// ------------------------------------------------------------ v0.9.0

test("players: a roster row opens his page, the Team tab's boxes ranked among the league's players", async () => {
  const el = await statsTab("Players");
  const vez = $$(el, ".rrow.tap").find((r) => /Sasha Vezenkov/.test(text(r))) as HTMLElement;
  vez.click();
  await el.updateComplete;
  assert.equal(text($(el, ".phead")), "Sasha Vezenkov #14 · Forward · GRE · 206 cm 14 games · 14 starts · 27.9 min");
  assert.deepEqual(
    $$(el, ".sbox").map((b) => b.getAttribute("aria-label")),
    ["Summary", "Offence", "Rebounds", "Defence", "Other"],
  );
  const rows = $$(el, ".sbox-r").map((r) => r.getAttribute("aria-label"));
  assert.equal(rows.length, 30);
  assert.equal(rows[0], "Points 20.2, 2nd of 228");
  assert.ok(rows.includes("PIR 23.9, 1st of 228"));
  assert.ok(rows.includes("True shooting % 70.5%, 17th of 228"));
  assert.match(cardText(el), /ranked among the 228 players they list/);
  // Back to the roster.
  ($(el, "button.back") as HTMLElement).click();
  await el.updateComplete;
  assert.ok($(el, ".roster"));
});

test("players: a player without season figures gets his header and a note", async () => {
  const el = await statsTab("Players");
  const other = $$(el, ".rrow.tap").find((r) => /Evan Fournier/.test(text(r))) as HTMLElement;
  other.click();
  await el.updateComplete;
  assert.match(text($(el, ".phead")), /Evan Fournier/);
  assert.equal($$(el, ".sbox").length, 0);
  assert.match(cardText(el), /His season figures aren't available yet/);
});

test("players: the league leaders, top five of each, your players marked", async () => {
  const el = await statsTab("Players");
  assert.deepEqual($$(el, ".seg button").map(text), ["Roster", "League leaders"]);
  ($$(el, ".seg button")[1] as HTMLElement).click();
  await el.updateComplete;
  assert.deepEqual(
    $$(el, ".sbox").map((b) => b.getAttribute("aria-label")),
    ["Points", "Rebounds", "Assists", "PIR"],
  );
  const points = [...$$(el, ".sbox")[0].querySelectorAll(".lrow")];
  assert.equal(points.length, 5);
  assert.equal(text(points[0]), "1 PRS Nadir Hifi 20.4");
  assert.ok(points[1].classList.contains("me"));
  assert.equal($(el, ".roster"), null);
});

test("players: without the leaders table (option off), no switch, just the roster", async () => {
  const hass = makeHass();
  hass.states[IDS.stats].attributes.league_leaders = {};
  const el = await statsTab("Players", hass);
  assert.equal($(el, ".seg"), null);
  assert.ok($(el, ".roster"));
});

test("box score: your player's name opens his page in Stats · Players", async () => {
  // A card showing only the game view has nowhere to go: plain names.
  assert.equal($(await game("final", { view: "game" }), "button.bs-name"), null);
  const el = await game("final", { view: "tabs" });
  await openView(el, "box");
  const vez = $$(el, "button.bs-name").find((b) => /Vezenkov/.test(text(b))) as HTMLElement;
  vez.click();
  await el.updateComplete;
  assert.match(text($(el, ".phead")), /Sasha Vezenkov/);
  const on = $$(el, ".subtabs button").find((b) => b.getAttribute("aria-selected") === "true");
  assert.equal(text(on ?? null), "Players");
});
