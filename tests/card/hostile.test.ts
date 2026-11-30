// Hostile entity attributes: whatever the API (or a crafted entity) puts in an
// attribute, the card shows it as text, never runs it, never puts anything but a
// hex colour into a style, and never loads an image from an unexpected host.
import "./dom";
import assert from "node:assert/strict";
import { test } from "node:test";
import "../../src/euroleague-tracker-card";
import { safeColor, safeImage } from "../../src/theme";
import { IDS, makeHass } from "./fixture";

const EVIL =
  `<img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>"'>` +
  `<svg onload=alert(1)>{{ 7*7 }}‮ ${"A".repeat(500)}`;
const EVIL_URL = "https://tracker.example/pixel.png";
const ALLOWED = ["media-cdn.incrowdsports.com", "media-cdn.cortextech.io"];

/** Every text attribute made hostile; URLs, colours, numbers and dates kept so the views still render. */
function poisonText(v: any): any {
  if (typeof v === "string") return /^(https?:|\/api|#|\d|20\d\d-)/.test(v) ? v : EVIL;
  if (Array.isArray(v)) return v.map(poisonText);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poisonText(x)]));
  return v;
}

/** Every URL pointed elsewhere and every colour made a CSS payload. */
function poisonLinks(v: any): any {
  if (typeof v === "string") {
    if (/^https?:/.test(v)) return EVIL_URL;
    if (/^#[0-9a-f]{3,8}$/i.test(v)) return "red;background-image:url(https://tracker.example/x.png)";
    return v;
  }
  if (Array.isArray(v)) return v.map(poisonLinks);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poisonLinks(x)]));
  return v;
}

const VIEWS: [string, string][] = [];
for (const view of ["tabs", "game", "standings", "round"]) VIEWS.push([view, "team"]);
for (const tab of ["team", "form", "players", "shots", "vs"]) VIEWS.push(["stats", tab]);

async function render(key: "pre" | "live" | "final", view: string, statsTab: string, poison: (v: any) => any) {
  const hass = makeHass(key);
  for (const id of Object.keys(hass.states)) {
    const st = hass.states[id];
    hass.states[id] = { ...st, attributes: poison(st.attributes) };
  }
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view });
  el.hass = hass;
  el._statsTab = statsTab;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function* allElements(root: ShadowRoot | Element): Generator<Element> {
  for (const n of root.querySelectorAll("*")) {
    yield n;
    if (n.shadowRoot) yield* allElements(n.shadowRoot);
  }
}

for (const key of ["pre", "live", "final"] as const) {
  for (const [view, statsTab] of VIEWS) {
    test(`hostile text stays text: ${key} ${view} ${statsTab}`, async () => {
      const el = await render(key, view, statsTab, poisonText);
      const root = el.shadowRoot as ShadowRoot;
      assert.equal(root.querySelectorAll("script").length, 0);
      for (const n of allElements(root)) {
        for (const a of n.getAttributeNames()) {
          assert.ok(!/^on/i.test(a), `event attribute ${a} on ${n.tagName}`);
          const v = n.getAttribute(a) ?? "";
          if (a === "src" || a === "href") assert.ok(!/javascript:/i.test(v), `${a}=${v}`);
        }
      }
      assert.equal((globalThis as any).__pwned, undefined);
      el.remove();
    });

    test(`only allowed images and hex colours: ${key} ${view} ${statsTab}`, async () => {
      const el = await render(key, view, statsTab, poisonLinks);
      for (const n of allElements(el.shadowRoot)) {
        const src = n.getAttribute("src");
        if (n.tagName === "IMG" && src) {
          assert.ok(
            src.startsWith("/api/euroleague_tracker/crest/") || ALLOWED.includes(new URL(src).hostname),
            `image from ${src}`,
          );
        }
        const style = n.getAttribute("style") ?? "";
        assert.ok(!/url\(|;\s*background/i.test(style), `style ${style} on ${n.tagName}`);
      }
      el.remove();
    });
  }
}

test("safeColor accepts hex colours only", () => {
  assert.equal(safeColor("#C62828"), "#C62828");
  assert.equal(safeColor("#fff"), "#fff");
  assert.equal(safeColor("red"), undefined);
  assert.equal(safeColor("#fff;background:url(x)"), undefined);
  assert.equal(safeColor(undefined), undefined);
});

test("safeImage accepts the EuroLeague image hosts and the crest view only", () => {
  assert.ok(safeImage("https://media-cdn.incrowdsports.com/a.png"));
  assert.ok(safeImage("https://media-cdn.cortextech.io/x/y.png"));
  assert.ok(safeImage("/api/euroleague_tracker/crest/OLY"));
  for (const bad of [
    "http://media-cdn.incrowdsports.com/a.png",
    "https://tracker.example/p.gif",
    "https://media-cdn.incrowdsports.com.evil.example/a.png",
    "javascript:alert(1)",
    "/api/euroleague_tracker/crest/../../x",
    "//tracker.example/p.gif",
    42,
  ]) {
    assert.equal(safeImage(bad), undefined, String(bad));
  }
});
