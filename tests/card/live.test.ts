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
  await settle(el);
  return el;
}

/** The card and its live clock (which has its own update cycle). */
async function settle(el: any) {
  await el.updateComplete;
  for (const c of el.shadowRoot.querySelectorAll("elt-live-clock")) await c.updateComplete;
}

const pill = (el: any) => el.shadowRoot.querySelector(".pill.live")?.textContent?.replace(/\s+/g, " ").trim();
const badge = (el: any) => el.shadowRoot.querySelector(".pill.timeout")?.textContent?.trim();

async function seconds(el: any, n: number) {
  for (let i = 0; i < n; i++) {
    mock.timers.tick(1000);
    await settle(el);
  }
}

test("a running clock counts down between updates", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  assert.equal(pill(el), "LIVE · Q3 05:00");
  await seconds(el, 7);
  assert.equal(pill(el), "LIVE · Q3 04:53");
});

test("the count goes from when the reading arrived, whatever the phone's clock says", async () => {
  // Home Assistant's clock 40 s behind the phone's, then 60 s ahead of it.
  for (const skew of [-40_000, 60_000]) {
    const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW + skew).toISOString() });
    assert.equal(pill(el), "LIVE · Q3 05:00");
    await seconds(el, 10);
    assert.equal(pill(el), "LIVE · Q3 04:50");
    el.remove();
  }
});

test("only the clock is redrawn each second, not the card", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  let renders = 0;
  const original = el.render.bind(el);
  el.render = () => (renders++, original());
  await seconds(el, 10);
  assert.equal(pill(el), "LIVE · Q3 04:50");
  assert.equal(renders, 0);
});

test("back on the page after a view switch, the clock counts on", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  el.remove();
  mock.timers.tick(5000);
  document.body.appendChild(el);
  await settle(el);
  assert.equal(pill(el), "LIVE · Q3 04:55");
  await seconds(el, 2);
  assert.equal(pill(el), "LIVE · Q3 04:53");
});

/** The card after another update with these game attributes. */
async function update(el: any, attrs: Record<string, unknown>) {
  const g = gameState("live");
  Object.assign(g.attributes, attrs);
  el.hass = makeHass("live", { game: g });
  await settle(el);
}

test("a repeated reading doesn't send the clock back up", async () => {
  const at = (s: number) => new Date(NOW + s * 1000).toISOString();
  const el = await mount({ clock: "Q3 04:59", clock_running: true, clock_at: at(0) });
  await seconds(el, 27);
  assert.equal(pill(el), "LIVE · Q3 04:32");
  // EuroLeague's clock is still on the last play: hold, don't jump to 4:59.
  await update(el, { clock: "Q3 04:59", clock_running: false, clock_at: at(0) });
  assert.equal(pill(el), "LIVE · Q3 04:32");
  // A basket at 4:40: held until the count gets below what is shown, then on from there.
  await update(el, { clock: "Q3 04:40", clock_running: true, clock_at: at(27) });
  assert.equal(pill(el), "LIVE · Q3 04:32");
  await seconds(el, 10);
  assert.equal(pill(el), "LIVE · Q3 04:30");
});

test("updates with nothing new don't stop or restart the count", async () => {
  const same = { clock: "Q3 07:01", clock_running: true, clock_at: new Date(NOW).toISOString() };
  const el = await mount(same);
  for (let i = 0; i < 5; i++) {
    await seconds(el, 5);
    await update(el, same);
  }
  assert.equal(pill(el), "LIVE · Q3 06:36");
  await update(el, { ...same, clock: "Q3 06:33", clock_at: new Date(NOW + 25000).toISOString() });
  assert.equal(pill(el), "LIVE · Q3 06:33");
});

test("the exact clock shows in a timeout, after a big correction and in a new period", async () => {
  const at = new Date(NOW).toISOString();
  const el = await mount({ clock: "Q3 04:59", clock_running: true, clock_at: at });
  await seconds(el, 20);
  await update(el, { clock: "Q3 04:59", clock_running: false, clock_at: at, timeout: { side: "team", tv: false, challenge: false } });
  assert.equal(el.shadowRoot.querySelector("elt-live-clock")?.shown()[0], "Q3 04:59");
  await update(el, { clock: "Q3 06:10", clock_running: false, clock_at: at });
  assert.equal(pill(el), "LIVE · Q3 06:10");
  await update(el, { clock: "Q4 10:00", clock_running: false, clock_at: at });
  assert.equal(pill(el), "LIVE · Q4 10:00");
});

test("a new reading restarts the count", async () => {
  const el = await mount({ clock: "Q3 05:00", clock_running: true, clock_at: new Date(NOW).toISOString() });
  await seconds(el, 6);
  const g = gameState("live");
  Object.assign(g.attributes, { clock: "Q3 04:52", clock_running: true, clock_at: new Date(NOW + 6000).toISOString() });
  el.hass = makeHass("live", { game: g });
  await settle(el);
  assert.equal(pill(el), "LIVE · Q3 04:52");
  await seconds(el, 2);
  assert.equal(pill(el), "LIVE · Q3 04:50");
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
  // Under the score, not crowding the top line.
  assert.ok(el.shadowRoot.querySelector(".pause-line .pill.timeout"));
  assert.equal(el.shadowRoot.querySelectorAll(".head .pill").length, 1);
  await seconds(el, 5);
  assert.equal(pill(el), "LIVE · Q2 03:10");
});

test("breaks between periods show a badge, and the clock holds", async () => {
  for (const [after, label] of [
    [1, "End of Q1"],
    [2, "Halftime"],
    [3, "End of Q3"],
    [4, "Before overtime"],
    [5, "Before overtime"],
  ] as const) {
    const el = await mount({
      clock: "Q1 00:00",
      clock_running: true,
      clock_at: new Date(NOW).toISOString(),
      period_break: { after },
    });
    // The live pill itself names the break; no second pill.
    assert.equal(pill(el), label);
    assert.equal(badge(el), undefined);
    el.remove();
  }
});

test("a coach's challenge shows its own badge", async () => {
  const el = await mount({ team_abbr: "OLY", timeout: { side: "team", tv: false, challenge: true } });
  assert.equal(badge(el), "Challenge · OLY");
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

test("score flow: 'Now' is the live margin, even when the flow lags behind", async () => {
  const el = await mount({ team_score: 2, opponent_score: 2 });
  el._gameView = "flow";
  await el.updateComplete;
  const now = [...el.shadowRoot.querySelectorAll(".facts .tile")].find(
    (t: Element) => t.querySelector(".k")?.textContent?.trim() === "Now",
  ) as Element | undefined;
  assert.ok(now, "the live fixture has a score flow");
  assert.equal(now!.querySelector(".v")?.textContent?.trim(), "0");
});

test("stats follow the score's order: playing away, the home team is on the left", async () => {
  // 11 Dec 2026: Panathinaikos (home) v Olympiacos.
  const el = await mount({
    team_abbr: "OLY",
    opponent_abbr: "PAN",
    team_homeaway: "away",
    game_stats: {
      team: { fg: "2/3", fg3: "0/0", rebounds: 3 },
      opponent: { fg: "2/4", fg3: "0/2", rebounds: 1 },
    },
  });
  const fg = el.shadowRoot.querySelector('.ms-shot[aria-label^="Field goals"]') as Element;
  assert.equal(fg.getAttribute("aria-label"), "Field goals: 2/4, 50%; 2/3, 67%");
  assert.equal(el.shadowRoot.querySelector(".ms-h .dim")?.textContent?.trim(), "PAN · OLY");
  const reb = el.shadowRoot.querySelector('.ms-row[aria-label^="Total"]') as Element;
  assert.equal(reb.getAttribute("aria-label"), "Total: 1 – 3");
  // Our colour stays ours, now on the right.
  assert.ok(reb.querySelector(".ms-bar span:last-child")!.classList.contains("us"));
  // Nothing attempted: no percentage and no arc.
  const three = el.shadowRoot.querySelector('.ms-shot[aria-label^="3-pointers"]') as Element;
  assert.equal(three.getAttribute("aria-label"), "3-pointers: 0/2, 0%; 0/0");
  const rings = three.querySelectorAll(".ms-ring");
  assert.equal(rings[1].querySelector("text")?.textContent, "–");
  assert.equal(rings[1].querySelector(".arc"), null);
});
