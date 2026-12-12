// The language loaded on demand (scripts/i18n-split.mjs) reaches every card, even one drawn in English while its
// file was loading and not attached to the page then (juju35/ha-scheduler-card#43): Home Assistant builds a view's cards and gives them
// `hass` before it attaches them. A file that fails to load is fetched again.
import assert from "node:assert/strict";
import { mkdtempSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { splitI18n } from "../scripts/i18n-split.mjs";

const STEM = "race-card";
const NS = "__i18n_race_card";
// A card reading a split table in the language of its config (or of hass), as the cards do.
const CARD = `
const T = {
  en: { hi: "Hello" },
  fr: { hi: "Bonjour" },
  de: { hi: "Hallo" },
  es: { hi: "Hola" },
  it: { hi: "Ciao" },
};
class Card extends HTMLElement {
  setConfig(config) {
    this.config = { ...config };
    this.render();
  }
  set hass(hass) {
    this._hass = hass;
    this.render();
  }
  render() {
    const l = this.config?.language || this._hass?.locale?.language || "en";
    this.text = (T[l] || T.en).hi;
  }
}
class Editor extends HTMLElement {
  setConfig(config) {
    this.config = config;
    this.text = T[config.language || "en"].hi;
  }
}
customElements.define("race-card", Card);
customElements.define("race-card-editor", Editor);
`;

const dirs = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

// Splits the card into a fresh directory and runs it in a page with no card attached: the document holds none,
// as when Home Assistant has built the cards and not yet attached them.
const page = ({ lang = "", stored, missing = [] } = {}) => {
  const dir = mkdtempSync(`${tmpdir()}/i18n-race-`);
  dirs.push(dir);
  const { code } = splitI18n(CARD, { stem: STEM, version: "1.0.0", outDir: dir });
  for (const l of missing) renameSync(`${dir}/${STEM}.i18n.${l}.js`, `${dir}/${STEM}.i18n.${l}.js.off`);
  const registry = new Map();
  const timers = [];
  const warnings = [];
  const context = {
    HTMLElement: class {},
    WeakRef,
    Promise,
    Set,
    Symbol,
    JSON,
    URL,
    customElements: { get: (n) => registry.get(n), define: (n, c) => registry.set(n, c) },
    document: { documentElement: { lang, children: [] }, currentScript: null, querySelectorAll: () => [] },
    performance: { getEntriesByType: () => [{ name: pathToFileURL(`${dir}/${STEM}.js`).href }] },
    localStorage: { getItem: (k) => (k === "selectedLanguage" && stored ? JSON.stringify(stored) : null) },
    setTimeout: (fn, ms) => timers.push({ fn, ms }),
    console: { warn: (m) => warnings.push(m), info() {}, log() {} },
  };
  vm.createContext(context);
  const ns = vm.runInContext(`${code}\n;${NS}`, context, { importModuleDynamically: vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER });
  // Lets the dynamic imports and the promises chained on them settle.
  const settle = async () => {
    for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r));
  };
  const make = (tag = "race-card") => {
    const Cls = registry.get(tag);
    assert.ok(Cls, `${tag} is defined`);
    return new Cls();
  };
  return { dir, ns, registry, timers, warnings, settle, make };
};

test("a card drawn in English while its language loads, not attached, is redrawn once it is in", async () => {
  const p = page();
  const card = p.make();
  card.setConfig({ language: "fr" });
  assert.equal(card.text, "Hello");
  await p.settle();
  assert.equal(card.text, "Bonjour");
});

test("the language of hass, read before its file is in, redraws the card too, with the config it was given", async () => {
  const p = page();
  const card = p.make();
  const config = { type: "custom:race-card" };
  card.setConfig(config);
  card.hass = { locale: { language: "de" } };
  assert.equal(card.text, "Hello");
  await p.settle();
  assert.equal(card.text, "Hallo");
  assert.equal(JSON.stringify(card.config), JSON.stringify(config));
});

test("the editor is redrawn as well", async () => {
  const p = page();
  const editor = p.make("race-card-editor");
  editor.setConfig({ language: "es" });
  assert.equal(editor.text, "Hello");
  await p.settle();
  assert.equal(editor.text, "Hola");
});

test("the language picked in Home Assistant is fetched before the cards are defined, even when the page's is not set yet", async () => {
  const p = page({ lang: "", stored: "it" });
  assert.equal(p.registry.get("race-card"), undefined);
  await p.settle();
  const card = p.make();
  card.setConfig({ language: "it" });
  assert.equal(card.text, "Ciao");
});

test("a language file that fails to load is fetched again, and the cards are redrawn once it is in", async () => {
  const p = page({ missing: ["fr"] });
  const card = p.make();
  card.setConfig({ language: "fr" });
  await p.settle();
  assert.equal(card.text, "Hello");
  assert.match(p.warnings.join("\n"), /"fr" translations not loaded .*retrying/);
  assert.equal(p.timers.length, 1);
  assert.equal(p.timers[0].ms, 1000);
  // Back online: the file is there again.
  renameSync(`${p.dir}/${STEM}.i18n.fr.js.off`, `${p.dir}/${STEM}.i18n.fr.js`);
  p.timers.shift().fn();
  await p.settle();
  assert.equal(card.text, "Bonjour");
});

test("a language file that keeps failing is given up after a few tries, with a growing delay", async () => {
  const p = page({ missing: ["fr"] });
  const card = p.make();
  card.setConfig({ language: "fr" });
  const delays = [];
  for (let i = 0; i < 10; i++) {
    await p.settle();
    const next = p.timers.shift();
    if (!next) break;
    delays.push(next.ms);
    next.fn();
  }
  assert.deepEqual(delays, [1000, 2000, 4000, 8000, 16000]);
  assert.equal(card.text, "Hello");
});
