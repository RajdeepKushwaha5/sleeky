import assert from "node:assert/strict";
import { test } from "node:test";

import { getPageTarget } from "./paging";

// The second screen is taller than the window.
const RANGES = [
  { start: 0, end: 0 },
  { start: 900, end: 1200 },
  { start: 2100, end: 2100 },
];

test("one small notch moves a whole screen", () => {
  assert.equal(getPageTarget(RANGES, 0, 100), 900);
  assert.equal(getPageTarget(RANGES, 2100, -100), 1200);
});

test("scrolls freely inside a tall screen", () => {
  assert.equal(getPageTarget(RANGES, 900, 100), null);
  assert.equal(getPageTarget(RANGES, 1200, -100), null);
});

test("stops at the edge of a tall screen before leaving it", () => {
  assert.equal(getPageTarget(RANGES, 1150, 100), 1200);
  assert.equal(getPageTarget(RANGES, 1200, 100), 2100);
  assert.equal(getPageTarget(RANGES, 950, -100), 900);
  assert.equal(getPageTarget(RANGES, 900, -100), 0);
});

test("has nowhere to go past either end", () => {
  assert.equal(getPageTarget(RANGES, 0, -100), null);
  assert.equal(getPageTarget(RANGES, 2100, 100), null);
});
