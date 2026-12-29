import assert from "node:assert/strict";
import { test } from "node:test";

import { withoutDashes, withoutDashesInTitle } from "./dashes";

test("turns a dash in a title into a colon", () => {
  assert.equal(withoutDashesInTitle("Agents — Chapter 1"), "Agents: Chapter 1");
  assert.equal(withoutDashesInTitle("Ch 1: LLMs — Intro"), "Ch 1: LLMs, Intro");
});

test("turns dashes in prose into commas, across tags and entities", () => {
  assert.equal(
    withoutDashes("<p><b>Two</b> — three&mdash;four &#8212; five</p>"),
    "<p><b>Two</b>, three, four, five</p>"
  );
});

test("adds no comma after punctuation", () => {
  assert.equal(withoutDashes("Really? — yes"), "Really? yes");
});

test("drops a dash that opens a block", () => {
  assert.equal(withoutDashes("<p>— Ada</p>"), "<p>Ada</p>");
});

test("uses a colon in headings and a hyphen in code", () => {
  assert.equal(withoutDashes("<h2>A — B</h2>"), "<h2>A: B</h2>");
  assert.equal(withoutDashes("<pre># a — b</pre>"), "<pre># a - b</pre>");
});

test("keeps number ranges", () => {
  assert.equal(withoutDashes("2020–2024"), "2020–2024");
});
