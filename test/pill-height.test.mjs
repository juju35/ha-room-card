// The card keeps its height while the status pill is measured: off its own line for a moment, the pill leaves the card
// shorter, and a page scrolled to its end would move up.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

for (const file of ["src/shared/base-card.js"]) {
  test(`the card keeps its height while the status pill is measured (${file})`, () => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const fit = new Function(source.match(/\n {2}_fitPill\(\) \{\n([\s\S]*?)\n {2}\}\n/)[1]);
    const held = [];
    const card = {
      style: { minHeight: "" },
      offsetHeight: 120,
      _measurePill() {
        held.push(this.style.minHeight);
      },
    };
    fit.call(card);
    assert.equal(card.style.minHeight, "", "let go once the pill is placed");
    card.offsetHeight = 135;
    fit.call(card);
    fit.call(card);
    assert.deepEqual(held, ["0px", "120px", "135px"], "the height at the end of the last drawing");
    assert.equal(card.style.minHeight, "");
  });
}
