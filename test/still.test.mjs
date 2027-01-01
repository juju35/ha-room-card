// `animations: false` holds a card still: its style sheet is on the card's shadow root, and only then.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const code = readFileSync(new URL("../src/shared/card-picker.js", import.meta.url), "utf8");

// The card class as `pickerDefine` registers it, over a stand-in for the browser.
const define = (Card) => {
  let defined;
  const sheets = class {
    replaceSync(css) {
      this.css = css;
    }
  };
  const run = new Function("customElements", "IntersectionObserver", "CSSStyleSheet", `const RC_VERSION = "", window = {}, console = { info() {} }; const pickerDefine = (tag, Card) => customElements.define(tag, pickerLazy(Card)); ${code.replace(/^import .*$/gm, "").replace(/^export /gm, "")}\nreturn pickerDefine;`);
  run({ define: (_, c) => (defined = c), get: () => undefined }, class {}, sheets)("x-card", Card);
  return defined;
};

class Base {
  static getStubConfig() {
    return {};
  }

  attachShadow() {
    this.shadowRoot = { adoptedStyleSheets: [] };
    return this.shadowRoot;
  }

  setConfig(config) {
    this.config = config;
  }
}

const still = (card) => card.shadowRoot.adoptedStyleSheets.some((s) => /animation: none !important; transition: none !important/.test(s.css));

test("animations: false holds the card still, and lets it go again", () => {
  const Card = define(
    class extends Base {
      constructor() {
        super();
        this.attachShadow();
      }
    },
  );
  const card = new Card();
  card.setConfig({});
  assert.equal(still(card), false);
  card.setConfig({ animations: false });
  card.setConfig({ animations: false });
  assert.equal(still(card), true);
  assert.equal(card.shadowRoot.adoptedStyleSheets.length, 1);
  assert.deepEqual(card.config, { animations: false });
  card.setConfig({ animations: true });
  assert.equal(still(card), false);
});

test("animations: false, for a card that makes its shadow root after its configuration", () => {
  const card = new (define(class extends Base {}))();
  card.setConfig({ animations: false });
  card.attachShadow();
  assert.equal(still(card), true);
});
