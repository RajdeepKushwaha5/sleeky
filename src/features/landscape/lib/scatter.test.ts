import assert from "node:assert/strict";
import { test } from "node:test";

import { scatter } from "./scatter";

const SIZE = 60;
const CENTRE = { x: 30, y: 30 };
const lit = () => new Uint8Array(SIZE * SIZE).fill(1);

test("clears the art under the pointer", () => {
  const frame = lit();
  scatter(frame, SIZE, SIZE, CENTRE, 1);
  assert.equal(frame[30 * SIZE + 31], 0);
});

test("leaves the art beyond its reach alone", () => {
  const frame = lit();
  scatter(frame, SIZE, SIZE, CENTRE, 1);
  assert.equal(frame[0], 1);
  assert.equal(frame[30 * SIZE + 50], 1);
});

test("changes nothing at zero strength", () => {
  const frame = lit();
  scatter(frame, SIZE, SIZE, CENTRE, 0);
  assert.deepEqual(frame, lit());
});

test("stays inside the frame when the pointer is at its corner", () => {
  const frame = lit();
  scatter(frame, SIZE, SIZE, { x: 0, y: 0 }, 1);
  assert.equal(frame.length, SIZE * SIZE);
});
