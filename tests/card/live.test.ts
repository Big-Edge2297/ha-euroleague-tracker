// Live games: the clock counting down between updates, the timeout badge, and
// the live scores of the round's other games.
import "./dom";
import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import "../../src/euroleague-tracker-card";
import { IDS, gameState, makeHass } from "./fixture";

const NOW = Date.parse("2026-12-03T19:30:00Z");

beforeEach(() => mock.timers.enable({ apis: ["Date", "setTimeout"], now: NOW }));
afterEach(() => {
  for (const el of document.querySelectorAll("euroleague-tracker-card")) el.remove();
  mock.timers.reset();
});

async function mount(attrs: Record<string, unknown>, config: Record<string, unknown> = {}) {
  const g = gameState("live");
  Object.assign(g.attributes, attrs);
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "game", ...config });
  el.hass = makeHass("live", { game: g });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const pill = (el: any) => el.shadowRoot.querySelector(".pill.live")?.textContent?.replace(/\s+/g, " ").trim();
const badge = (el: any) => el.shadowRoot.querySelector(".pill.timeout")?.textContent?.trim();

async function seconds(el: any, n: number) {
  for (let i = 0; i < n; i++) {
    mock.timers.tick(1000);
    await el.updateComplete;
  }
}

test("a running clock counts down between updates", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  assert.equal(pill(el), "LIVE · Q3 05:00");
  await seconds(el, 7);
  assert.equal(pill(el), "LIVE · Q3 04:53");
});

test("it stops counting after 30 seconds without fresh data", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  await seconds(el, 45);
  assert.equal(pill(el), "LIVE · Q3 04:30");
});

test("it never counts below zero", async () => {
  const el = await mount({ clock: "Q4 00:03", clock_running: true, clock_at: new Date(NOW).toISOString() });
  await seconds(el, 10);
  assert.equal(pill(el), "LIVE · Q4 00:00");
});

test("a stopped clock stays as the feed sent it", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: false, clock_at: new Date(NOW).toISOString() });
  await seconds(el, 5);
  assert.equal(pill(el), "LIVE · Q3 05:00");
});

test("a timeout shows a badge with the club that called it, and the clock holds", async () => {
  const el = await mount({
    clock: "Q2 03:10",
    clock_running: true,
    clock_at: new Date(NOW).toISOString(),
    opponent_abbr: "PAM",
    timeout: { side: "opponent", tv: false },
  });
  assert.equal(badge(el), "Timeout · VBC");
  await seconds(el, 5);
  assert.equal(pill(el), "LIVE · Q2 03:10");
});

test("a TV timeout has its own label; no badge without a timeout", async () => {
  const tv = await mount({ timeout: { side: null, tv: true } });
  assert.equal(badge(tv), "TV timeout");
  tv.remove();
  const none = await mount({ timeout: null });
  assert.equal(badge(none), undefined);
});

test("round: other live games show their score and clock, finished ones their final score", async () => {
  const hass = makeHass("live");
  const r14 = hass.states[IDS.standings].attributes.scoreboard.rounds.find((r: any) => r.round === 14);
  const others = r14.games.filter((x: any) => x.game_code !== 140);
  const [on, done] = others;
  Object.assign(on, {
    played: false,
    home_score: null,
    away_score: null,
    live: { home_score: 50, away_score: 48, clock: "Q3 04:12", final: false },
  });
  Object.assign(done, {
    played: false,
    home_score: null,
    away_score: null,
    live: { home_score: 77, away_score: 81, clock: "Final", final: true },
  });
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "round" });
  el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  const box = (g: any) =>
    [...el.shadowRoot.querySelectorAll(".bgame")].find((b: Element) =>
      (b.textContent ?? "").includes(String(g.live.home_score)),
    ) as Element;
  const text = (b: Element) => (b.textContent ?? "").replace(/\s+/g, " ").trim();
  assert.match(text(box(on)), /50\D+48 Q3 04:12$/);
  assert.match(text(box(done)), /77\D+81 Final$/);
  // The finished game's loser is dimmed, as for any result.
  assert.equal(box(done).querySelectorAll(".side.w").length, 1);
});
