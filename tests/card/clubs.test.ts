// Familiar short codes for the clubs whose API code comes from an old name.
import "./dom";
import assert from "node:assert/strict";
import { test } from "node:test";
import { clubCode } from "../../src/clubs";

test("five clubs are shown with their familiar codes", () => {
  assert.equal(clubCode("PAM"), "VBC");
  assert.equal(clubCode("ULK"), "FBT");
  assert.equal(clubCode("IST"), "EFS");
  assert.equal(clubCode("TEL"), "MTA");
  assert.equal(clubCode("MAD"), "RMB");
});

test("every other code is shown as it is", () => {
  for (const c of ["OLY", "PAN", "BAR", "RED", "BAS", "MUN", "PRS", "ASV", "HTA"]) assert.equal(clubCode(c), c);
  assert.equal(clubCode(undefined), "");
  assert.equal(clubCode(null), "");
});

test("head to head rows show the familiar codes", async () => {
  const { makeHass, IDS } = await import("./fixture");
  const hass = makeHass("pre");
  const st = hass.states[IDS.game];
  const h2h = st.attributes.head_to_head;
  hass.states[IDS.game] = {
    ...st,
    attributes: { ...st.attributes, team_abbr: "PAM", head_to_head: { ...h2h, opponent_abbr: "IST" } },
  };
  await import("../../src/euroleague-tracker-card");
  const el: any = document.createElement("euroleague-tracker-card");
  el.setConfig({ type: "custom:euroleague-tracker-card", entity: IDS.game, view: "game" });
  el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  const rows = [...el.shadowRoot.querySelectorAll(".h2h-row")].map((r: Element) => r.textContent ?? "");
  assert.ok(rows.length > 0);
  for (const r of rows) {
    assert.match(r, /VBC/);
    assert.match(r, /EFS/);
    assert.doesNotMatch(r, /PAM|IST/);
  }
  el.remove();
});
