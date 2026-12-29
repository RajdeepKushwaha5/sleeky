import assert from "node:assert/strict";
import { test } from "node:test";

import { getScenePosition } from "./scroll";

const VIEWPORT = 1000;
const TOPS = [2000, 4000, 6000];
const at = (scrollY: number, max = 9000) =>
  getScenePosition(scrollY, TOPS, VIEWPORT, max);

test("rests on the opening scene at the top of the page", () => {
  assert.equal(at(0), 0);
});

test("rests on a section's scene while that section is being read", () => {
  assert.equal(at(2000), 1);
  assert.equal(at(4000), 2);
});

test("is mid-morph while a section enters the viewport", () => {
  const position = at(1450);
  assert.ok(position > 0 && position < 1);
});

test("never moves backwards while scrolling down", () => {
  let previous = 0;
  for (let y = 0; y <= 9000; y += 25) {
    const position = at(y);
    assert.ok(position >= previous);
    previous = position;
  }
});

test("reaches the last scene even when the final section cannot scroll up", () => {
  assert.equal(at(5400, 5400), 3);
});
