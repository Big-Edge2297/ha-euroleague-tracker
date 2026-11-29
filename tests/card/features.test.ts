// Tile card features: the score and next-game rows under a tile card.
import "./dom";

import assert from "node:assert/strict";
import { test } from "node:test";
import { isGameSensor, nextLine, scoreLine } from "../../src/tile-features";
import { IDS, gameState, makeHass } from "./fixture";

const text = (el: Element | null | undefined) =>
  (el?.textContent ?? "").replace(/\s+/g, " ").trim();

test("both features are offered for a Game sensor only", () => {
  const list = (window as any).customCardFeatures;
  const score = list.find(
    (f: any) => f.type === "euroleague-tracker-score-feature",
  );
  const next = list.find(
    (f: any) => f.type === "euroleague-tracker-next-feature",
  );
  assert.equal(score.name, "EuroLeague score");
  assert.equal(next.name, "EuroLeague next game");
  const hass = makeHass("pre");
  // Home Assistant 2024.12+: (hass, context).
  assert.equal(score.supported(hass, { entity_id: IDS.game }), true);
  assert.equal(score.supported(hass, { entity_id: IDS.standings }), false);
  assert.equal(score.supported(hass, { entity_id: "light.kitchen" }), false);
  // Before: (stateObj).
  assert.equal(next.supported(hass.states[IDS.game]), true);
  assert.equal(next.supported(hass.states[IDS.standings]), false);
  // With the entity registry, its word decides.
  hass.entities = {
    [IDS.game]: { platform: "euroleague_tracker", translation_key: "game" },
  };
  assert.equal(isGameSensor(hass, IDS.game), true);
});

test("score: the live score and clock, then the result", () => {
  const live = gameState("live");
  assert.deepEqual(scoreLine(live.state, live.attributes), {
    main: "OLY 63 – 58 HTA",
    sub: "Q3 04:21",
  });
  const fin = gameState("final");
  assert.deepEqual(scoreLine(fin.state, fin.attributes), {
    main: "OLY 104 – 79 HTA",
    sub: "Won · Final",
  });
  const pre = gameState("pre");
  assert.equal(scoreLine(pre.state, pre.attributes), null);
});

test("next game: before tip-off this game, after it the next one", () => {
  const now = new Date("2026-11-29T10:00:00Z");
  const pre = gameState("pre");
  assert.deepEqual(
    nextLine(pre.state, pre.attributes, now, "en-GB", "Asia/Nicosia", "24"),
    {
      main: "vs ASV · Fri 21:15",
      sub: "in 5 days",
    },
  );
  const fin = gameState("final");
  const line = nextLine(
    fin.state,
    fin.attributes,
    now,
    "en-GB",
    "Asia/Nicosia",
    "24",
  );
  assert.equal(line!.main, "vs ASV · Fri 21:15");
});

test("the feature element renders the row, with a live dot while the game is on", async () => {
  const hass = makeHass("live");
  const el = document.createElement("euroleague-tracker-score-feature") as any;
  el.setConfig({ type: "custom:euroleague-tracker-score-feature" });
  el.hass = hass;
  el.context = { entity_id: IDS.game };
  document.body.appendChild(el);
  await el.updateComplete;
  assert.equal(
    text(el.shadowRoot.querySelector(".row")),
    "OLY 63 – 58 HTA Q3 04:21",
  );
  assert.ok(el.shadowRoot.querySelector(".dot"));
  // Older Home Assistant: stateObj instead of context.
  const next = document.createElement("euroleague-tracker-next-feature") as any;
  next.hass = makeHass("pre");
  next.stateObj = next.hass.states[IDS.game];
  document.body.appendChild(next);
  await next.updateComplete;
  assert.match(text(next.shadowRoot.querySelector(".row")), /^vs ASV · /);
  assert.equal(next.shadowRoot.querySelector(".dot"), null);
});
