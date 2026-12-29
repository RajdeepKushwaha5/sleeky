import assert from "node:assert/strict";
import { test } from "node:test";

import { toCommitWeeks } from "./commit-weeks";

const daysOf = (counts: number[]) =>
  counts.map((count, index) => ({
    date: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
    count,
  }));

test("ends the last week on the latest day and keeps every commit", () => {
  const weeks = toCommitWeeks(daysOf([5, ...Array(14).fill(1)]));

  assert.deepEqual(
    weeks.map(({ start, total }) => [start, total]),
    [
      ["2026-01-01", 5],
      ["2026-01-02", 7],
      ["2026-01-09", 7],
    ]
  );
});

test("marks the best quarter of the active weeks", () => {
  const weeks = toCommitWeeks(
    daysOf([10, 40, 20, 30, 0].flatMap((n) => [n, 0, 0, 0, 0, 0, 0]))
  );

  assert.deepEqual(
    weeks.map(({ isBest }) => isBest),
    [false, true, false, false, false]
  );
  assert.equal(weeks[2].share, 0.5);
});

test("copes with no data and with a year of no commits", () => {
  assert.deepEqual(toCommitWeeks([]), []);
  const [week] = toCommitWeeks(daysOf(Array(7).fill(0)));
  assert.equal(week.share, 0);
  assert.equal(week.isBest, false);
});
