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
