// `fold`: the card folds on its header, by itself when nothing in it is on, open, running or wrong. In a real page, with the
// built card: skipped without Chromium (`npx playwright install chromium`), or before `npm run build`.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { after, test } from "node:test";

const dist = new URL("../dist/ha-room-card.js", import.meta.url);
let browser = null;
try {
  const { chromium } = await import("playwright");
  if (existsSync(dist)) browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
} catch {}
after(() => browser?.close());

const state = (entity_id, value, friendly_name, attributes) => ({ entity_id, state: value, attributes: { friendly_name, ...attributes }, last_changed: "2026-01-01T00:00:00Z", last_updated: "2026-01-01T00:00:00Z" });
const list = (awake) => [
  state("sensor.a", awake ? "2400" : "600", "CO2", {"device_class": "carbon_dioxide", "unit_of_measurement": "ppm"}),
  state("sensor.b", "21", "Temperature", {"device_class": "temperature", "unit_of_measurement": "°C"}),
];
const home = (awake) => ({
  states: Object.fromEntries(list(awake).map((s) => [s.entity_id, s])),
  entities: Object.fromEntries(list(awake).map(({ entity_id }) => [entity_id, { entity_id, area_id: "kitchen", device_id: entity_id, platform: "test" }])),
  devices: Object.fromEntries(list(awake).map(({ entity_id }) => [entity_id, { id: entity_id, area_id: "kitchen" }])),
  areas: { kitchen: { area_id: "kitchen", name: "Kitchen" } },
  config: { unit_system: { temperature: "°C" } },
  language: "en",
  locale: { language: "en" },
  themes: { darkMode: false },
});

for (const illustration of [false, true]) {
  test(`the card folds on its header (illustration: ${illustration})`, { skip: !browser && "no Chromium, or not built" }, async () => {
    const page = await browser.newPage({ viewport: { width: 600, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent('<!doctype html><div id="root" style="width: 440px"></div>');
    await page.evaluate(() => customElements.define("ha-card", class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = "<style>:host { display: block }</style><slot></slot>";
      }
    }));
    await page.addScriptTag({ content: readFileSync(dist, "utf8") });
    const now = () => page.evaluate(() => [el.hasAttribute("folded"), el.shadowRoot.querySelector(".rc-chev")?.getAttribute("aria-expanded") ?? null, !!el.shadowRoot.querySelector(".tile")?.getBoundingClientRect().height]);
    const show = (fold, hass) => page.evaluate(([config, h]) => {
      window.el = document.createElement("room-environment-card");
      Object.assign(h, { callService: async () => {}, callWS: async () => ({}), callApi: async () => [] });
      window.hass = h;
      el.setConfig(config);
      document.querySelector("#root").replaceChildren(el);
      el.hass = h;
    }, [{ type: "custom:room-environment-card", area: "kitchen", illustration, ...(fold === undefined ? {} : { fold }) }, hass]);
    await show("auto", home(true));
    assert.deepEqual(await now(), [false, "true", true], "unfolded: a bad reading");
    // A press on the header, wherever nothing else takes it
    await page.locator(".rc-chev").click({ position: { x: 4, y: 4 } });
    assert.deepEqual(await now(), [true, "false", false]);
    await page.evaluate(() => {
      el.hass = { ...hass, themes: { darkMode: true } };
    });
    assert.deepEqual(await now(), [true, "false", false], "as it was left");
    await show("auto", home(false));
    assert.deepEqual(await now(), [true, "false", false], "folded: all is quiet");
    await show(false, home(false));
    assert.deepEqual(await now(), [false, "true", true]);
    await show(undefined, home(false));
    assert.deepEqual(await now(), [false, null, true], "nothing to fold unless asked");
    assert.deepEqual(errors, []);
    await page.close();
  });
}
