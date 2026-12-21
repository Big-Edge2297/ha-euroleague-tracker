// Fixes from the v0.13.1 review (released in v0.14.0): outages, colours, screen readers, sibling lookups, images.
import "./dom";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import "../../src/euroleague-tracker-card";
import { safeImage } from "../../src/theme";
import { IDS, gameState, makeHass } from "./fixture";

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(config: Record<string, unknown> = {}, hass: any = makeHass("live")) {
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "game", ...config });
  el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const $ = (el: any, sel: string) => el.shadowRoot.querySelector(sel);
const text = (n: Element | null) => (n?.textContent ?? "").replace(/\s+/g, " ").trim();

test("an unavailable sensor says the data is unavailable, not that there's no game", async () => {
  const el = await mount({}, makeHass("live", { game: { state: "unavailable", attributes: {} } }));
  assert.match(text($(el, ".empty-state")), /unavailable right now/);
  assert.doesNotMatch(text($(el, "ha-card")), /No game found/);
});

test("a team colour that isn't a valid hex falls back to the club's, not to red", async () => {
  const g = gameState("live");
  g.attributes.team_color = "#007A33";
  const el = await mount({ team_color: "green", theme: "team" }, makeHass("live", { game: g }));
  assert.match($(el, "ha-card").getAttribute("style"), /--elt-bg:#007A33/);
});

test("compact rows tell screen readers the score, not only 'more details'", async () => {
  const el = await mount({ view: "compact" });
  const label = $(el, "ha-card").getAttribute("aria-label");
  assert.match(label, /\d+, .* \d+, /);
  assert.match(label, /More details$/);
});

test("the standings are a table with cells; the tab bar has a name", async () => {
  const el = await mount({ view: "tabs" });
  assert.equal($(el, ".tabs").getAttribute("aria-label"), "Card sections");
  el._tab = "standings";
  await el.updateComplete;
  const row = el.shadowRoot.querySelectorAll('.standings [role="row"]')[1];
  assert.ok(row);
  assert.ok([...row.children].every((c: Element) => c.getAttribute("role") === "cell"));
  assert.equal(el.shadowRoot.querySelectorAll('[role="table"] [role="columnheader"]').length, 5);
  // No other table roles without cells.
  assert.equal(el.shadowRoot.querySelectorAll('[role="table"]').length, 1);
});

test("renamed sibling sensors are found through the registry, once", async () => {
  const hass = makeHass("final");
  const standings = hass.states[IDS.standings];
  const stats = hass.states[IDS.stats];
  delete hass.states[IDS.standings];
  delete hass.states[IDS.stats];
  hass.states["sensor.my_table"] = { ...standings, entity_id: "sensor.my_table" };
  hass.states["sensor.my_numbers"] = { ...stats, entity_id: "sensor.my_numbers" };
  const reg = {
    [IDS.game]: { entity_id: IDS.game, device_id: "d1", platform: "euroleague_tracker", translation_key: "game" },
    "sensor.my_table": { entity_id: "sensor.my_table", device_id: "d1", platform: "euroleague_tracker", translation_key: "standings" },
    "sensor.my_numbers": { entity_id: "sensor.my_numbers", device_id: "d1", platform: "euroleague_tracker", translation_key: "stats" },
  };
  (hass as any).entities = reg;
  const el = await mount({ view: "standings" }, hass);
  assert.ok($(el, ".standings"));
  // Later state changes elsewhere don't scan every entity again.
  let scans = 0;
  const states = new Proxy(
    { ...hass.states, "sensor.unrelated": { state: "1", attributes: {} } },
    {
      ownKeys(t) {
        scans++;
        return Reflect.ownKeys(t);
      },
    },
  );
  el.hass = { ...hass, states };
  await el.updateComplete;
  assert.equal(scans, 0);
});

test("headshots served through Home Assistant are allowed; look-alikes aren't", () => {
  assert.equal(safeImage("/api/euroleague_tracker/player/003469"), "/api/euroleague_tracker/player/003469");
  assert.equal(safeImage("/api/euroleague_tracker/player/../../x"), undefined);
  assert.equal(safeImage("//evil.example/api/euroleague_tracker/player/1"), undefined);
});

test("tile features aren't live regions and only redraw for their own entity", async () => {
  await import("../../src/tile-features");
  const el: any = document.createElement("euroleague-tracker-score-feature");
  const hass = makeHass("live");
  el.hass = hass;
  el.context = { entity_id: IDS.game };
  document.body.appendChild(el);
  await el.updateComplete;
  assert.equal(el.shadowRoot.querySelector('[role="status"]'), null);
  let renders = 0;
  const original = el.render.bind(el);
  el.render = () => (renders++, original());
  el.hass = { ...hass, states: { ...hass.states, "light.kitchen": { state: "on", attributes: {} } } };
  await el.updateComplete;
  assert.equal(renders, 0);
});
