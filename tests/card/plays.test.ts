// The Plays view (two sides, quarters, baskets) and the box score's club colours.
import "./dom";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import "../../src/euroleague-tracker-card";
import { clubTones, luminance } from "../../src/theme";
import { IDS, gameState, makeHass } from "./fixture";

afterEach(() => {
  document.body.innerHTML = "";
});

const text = (n: Element | null) => (n?.textContent ?? "").replace(/\s+/g, " ").trim();
const $ = (el: any, sel: string) => el.shadowRoot.querySelector(sel);
const $$ = (el: any, sel: string): HTMLElement[] => [...el.shadowRoot.querySelectorAll(sel)];
const tick = async (el: any) => {
  await new Promise((r) => setImmediate(r));
  await el.updateComplete;
};

/** Plays as the integration gives them (parser.game_plays), Q4 unless said. */
const play = (p: Record<string, unknown>) => ({ n: 1, q: 4, clock: "00:17", home: true, who: null, with: null, total: null, score: null, ...p });
const LATEST = [
  play({ n: 9, clock: "00:01", home: false, who: "Brancou Badio", kind: "fg3", total: 18, score: [76, 72] }),
  play({ n: 8, clock: "00:16", home: false, kind: "timeout" }),
  play({ n: 7, who: "Trent Forrest", kind: "fg2", with: "Shavon Shields", total: 6, score: [76, 69] }),
  play({ n: 6, clock: "00:47", who: "Shavon Shields", kind: "ft", made: 1, of: 2, total: 10, score: [74, 69] }),
  play({ n: 5, clock: "00:47", home: false, who: "Jerian Grant", kind: "foul", with: "Shavon Shields" }),
  play({ n: 4, clock: "00:50", home: null, kind: "tv_timeout" }),
];

async function mount(config: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}, callWS?: any) {
  const g = gameState("live");
  Object.assign(g.attributes, { plays: LATEST, run: null, ...attrs });
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "game", theme: "dark", ...config });
  el.hass = makeHass("live", { game: g, hass: { callWS } });
  document.body.appendChild(el);
  el._gameView = "plays";
  await tick(el);
  return el;
}
const button = (el: any, label: string) => $$(el, ".chips button, button.wide").find((b) => text(b) === label)!;

test("plays: home on the left, away on the right, in words", async () => {
  const el = await mount();
  assert.deepEqual(
    $$(el, ".pl-row").map((r) => [r.classList.contains("home") ? "left" : r.classList.contains("away") ? "right" : "middle", text(r)]),
    [
      ["right", "B. Badio3-pointer · 18 pts 76–7200:01"],
      ["right", "Hapoel TLVtimeout 00:16"],
      ["left", "T. Forrest2-pointer · 6 pts · assist Shavon Shields 76–6900:17"],
      ["left", "S. Shields1 of 2 free throws · 10 pts 74–6900:47"],
      ["right", "J. Grantfoul on Shavon Shields 00:47"],
      ["middle", "TV timeout · 00:50"],
    ],
  );
  assert.equal($$(el, ".pl-row.basket").length, 3);
  assert.equal(text($$(el, ".pl-sc b.on")[0]), "72"); // the side that scored
});

test("plays: your team away is on the right, as in the score above", async () => {
  const el = await mount({}, { team_homeaway: "away" });
  assert.match(text($$(el, ".pl-row.away")[1]), /^Olympiacostimeout/);
});

test("plays: play_by_play_rows sets how many show, 0 hides the view", async () => {
  assert.equal($$(await mount({ play_by_play_rows: 2 }), ".pl-row").length, 2);
  const none = await mount({ play_by_play_rows: 0 });
  assert.equal($$(none, ".pl-row").length, 0);
  assert.ok(!$$(none, ".game-views button").some((b) => text(b) === "Plays"));
});

test("plays: nothing extra is asked for until a quarter, all of it or the baskets are wanted", async () => {
  const asked: any[] = [];
  const third = [play({ q: 3, clock: "00:56", who: "Ignas Sargiunas", kind: "ft", made: 1, of: 1, total: 4, score: [60, 49] })];
  const el = await mount({ play_by_play_rows: 4 }, {}, async (m: any) => {
    asked.push(m);
    return { plays: m.quarter === 3 ? third : [...LATEST, play({ n: 1, clock: "09:40", who: "Will Clyburn", kind: "miss3" })] };
  });
  assert.equal(asked.length, 0);
  assert.deepEqual($$(el, ".chips")[0].textContent!.replace(/\s+/g, " ").trim(), "Q4 Q3 Q2 Q1");

  button(el, "Show the whole quarter").click();
  await tick(el);
  await tick(el);
  assert.deepEqual(asked, [{ type: "euroleague_tracker/plays", entity_id: IDS.game, quarter: 4 }]);
  assert.equal($$(el, ".pl-row").length, 7);
  button(el, "Show fewer").click();
  await tick(el);
  assert.equal($$(el, ".pl-row").length, 4);

  button(el, "Q3").click();
  await tick(el);
  await tick(el);
  assert.equal(asked[asked.length - 1]?.quarter, 3);
  assert.match(text($(el, ".pl-row")), /I. Sargiunasfree throw · 4 pts 60–4900:56/);

  button(el, "Q4").click();
  button(el, "Baskets only").click();
  await tick(el);
  await tick(el);
  assert.equal($$(el, ".pl-row").length, 3);
});

test("plays: the open quarter is asked for again only when a play comes in", async () => {
  let asked = 0;
  const el = await mount({}, {}, async () => {
    asked++;
    return { plays: LATEST };
  });
  button(el, "Baskets only").click();
  await tick(el);
  await tick(el);
  assert.equal(asked, 1);
  const again = async (plays: unknown[]) => {
    const g = gameState("live");
    Object.assign(g.attributes, { plays, run: null, last_update: String(Math.random()) });
    el.hass = { ...el.hass, states: { ...el.hass.states, [IDS.game]: { entity_id: IDS.game, ...g } } };
    await tick(el);
    await tick(el);
  };
  await again(LATEST);
  assert.equal(asked, 1);
  await again([play({ n: 10, clock: "00:00", who: "Will Clyburn", kind: "miss3" }), ...LATEST]);
  assert.equal(asked, 2);
});

test("plays: a quarter that can't be loaded says so", async () => {
  const el = await mount({}, {}, async () => {
    throw new Error("no");
  });
  button(el, "Q2").click();
  await tick(el);
  await tick(el);
  assert.match(text($(el, ".pl-box")), /couldn't be loaded/);
});

test("club tones: a navy stays navy but visible, and its text is readable", () => {
  const t = clubTones("dark", "#13245E", false);
  const ratio = (a: string, b: number) => (Math.max(luminance(a), b) + 0.05) / (Math.min(luminance(a), b) + 0.05);
  assert.ok(ratio(t.fill, 0.012) >= 2);
  assert.ok(ratio(t.text, 0.012) >= 4.5);
  assert.equal(t.on, "#FFFFFF");
  assert.equal(clubTones("dark", "#007A33", true).fill, "#007A33");
  // On the team theme the card is the club's colour, so the theme's own two sides are used.
  assert.equal(clubTones("team", "#007A33", true).fill, "var(--elt-accent)");
  assert.equal(clubTones("team", "#13245E", false).fill, "var(--elt-other)");
  assert.equal(clubTones("dark", "red;x:url(y)", false).fill, "var(--elt-other)");
});

test("box score: each club's button and rows are in its colour", async () => {
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "game", theme: "dark" });
  el.hass = makeHass("final");
  document.body.appendChild(el);
  el._gameView = "box";
  await tick(el);
  const color = () => $(el, ".sbox.bs").getAttribute("style").match(/--c-fill:([^;]+)/)[1];
  const mine = color();
  $$(el, ".seg.clubs button")[1].click();
  await tick(el);
  assert.notEqual(color(), mine);
  assert.equal(text($$(el, ".seg.clubs button")[0]), "Olympiacos 104");
});
