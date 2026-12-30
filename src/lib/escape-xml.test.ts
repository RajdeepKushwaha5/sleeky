import assert from "node:assert/strict";
import { test } from "node:test";

import { escapeXml } from "./escape-xml";

test("escapes every character that XML reserves", () => {
  assert.equal(
    escapeXml(`Developer & "AI" <Engineer>'s`),
    "Developer &amp; &quot;AI&quot; &lt;Engineer&gt;&apos;s"
  );
});

test("leaves other text alone", () => {
  assert.equal(escapeXml("India 🇮🇳, 11× winner"), "India 🇮🇳, 11× winner");
});
