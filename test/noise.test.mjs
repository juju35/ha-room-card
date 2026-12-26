// The last night's noise and the overview's 24 hours: what the recorder's statistics become, when they show, and the
// redraws they must not cause.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { load } from "./load.mjs";

const rc = load();
const plain = (v) => JSON.parse(JSON.stringify(v));
const { reMinutes, reNight, reNightMarks, reNightSpan, reNoiseHours } = rc.cards["room-environment-card"].nightFns;
const at = (s) => new Date(s).getTime();
const NIGHT = { night_from: "22:30", night_to: "07:00", night_threshold: 45 };
const SPAN = { start: at("2026-01-14T22:30:00"), end: at("2026-01-15T07:00:00") };
// A point every 5 minutes at `quiet`, and `peaks`: [time, dB]
const points = (span, quiet, peaks = []) => {
  const out = [];
  for (let t = span.start; t < span.end; t += 300000) out.push({ t, mean: quiet, max: peaks.find(([p]) => at(p) === t)?.[1] ?? quiet });
  return out;
};

test("the hours of the night, in every shape they come in", () => {
  assert.equal(reMinutes("22:30", 0), 1350);
  assert.equal(reMinutes("07:05:00", 0), 425);
  assert.equal(reMinutes(1350, 0), 1350);
  for (const bad of ["25:00", "", null, "noon"]) assert.equal(reMinutes(bad, 7), 7);
});

test("the last night is the last one over, its statistics included", () => {
  const span = (now, c = NIGHT) => plain(reNightSpan(at(now), c));
  assert.deepEqual(span("2026-01-15T08:00:00"), SPAN);
  assert.deepEqual(span("2026-01-15T23:50:00"), SPAN);
  // Still in the night, or just out of it: the night before
  for (const now of ["2026-01-15T03:00:00", "2026-01-15T07:05:00"]) assert.equal(span(now).end, at("2026-01-14T07:00:00"));
  // A night shift: both ends on the same day
  assert.deepEqual(span("2026-01-15T18:00:00", { night_from: "08:00", night_to: "16:00" }), { start: at("2026-01-15T08:00:00"), end: at("2026-01-15T16:00:00") });
});

test("peaks: neighbouring quarters are one, the loudest first; the share of quiet and the average", () => {
  const n = plain(reNight(points(SPAN, 31, [["2026-01-15T03:15:00", 58], ["2026-01-15T00:30:00", 50], ["2026-01-15T00:50:00", 52]]), SPAN, 45));
  assert.deepEqual(n.peaks, [
    { t: at("2026-01-15T03:15:00"), minutes: 15, max: 58, loud: true },
    { t: at("2026-01-15T00:30:00"), minutes: 30, max: 52, loud: false },
  ]);
  assert.equal(n.quiet, 91);
  assert.equal(n.avg, 31);
  assert.equal(n.slots.length, 34);
  assert.equal(reNight(points(SPAN, 31), SPAN, 45).peaks.length, 0);
  assert.equal(reNight([], SPAN, 45), null);
  assert.equal(reNight(points(SPAN, 31).slice(0, 5), SPAN, 45), null, "less than an hour recorded says nothing");
  assert.deepEqual(plain(reNightMarks(SPAN)).map(([t]) => new Date(t).getHours()), [22, 0, 2, 4, 7]);
});

test("24 hours: the loudest moment of each, the night's limit where people sleep, gaps left empty", () => {
  const now = at("2026-01-15T08:20:00");
  const list = [["2026-01-15T03:15:00", 58], ["2026-01-14T12:10:00", 58], ["2026-01-14T18:00:00", 72], ["2026-01-14T18:30:00", 90]].map(([t, max]) => ({ t: at(t), mean: 30, max }));
  const asleep = plain(reNoiseHours(list, now, { warn: 70, alert: 85 }, { ...SPAN, limit: 45 }));
  const hour = (h) => (h - 9 + 24) % 24;
  assert.equal(asleep.cells[hour(3)], 3);
  assert.equal(asleep.cells[hour(12)], 1);
  assert.equal(asleep.cells[hour(18)], 3);
  assert.equal(asleep.cells[hour(5)], null);
  assert.equal(reNoiseHours(list, now, { warn: 70, alert: 85 }).cells[hour(3)], 1);
});

// ── In Chromium: what the cards show, and what they redraw ──
let harness;
try {
  harness = await import("../scripts/screenshots/harness.mjs");
} catch {}
const built = harness && existsSync(`${harness.root}dist/ha-room-card.js`);
const browser = built ? await harness.launch().catch(() => null) : null;
const skip = !browser && (built ? "no Chromium" : "no bundle (npm run build)");
test.after(() => browser?.close());

const st = (entity_id, state, device_class, unit) => ({ entity_id, state: String(state), last_changed: "2026-01-01T00:00:00Z", attributes: { device_class, unit_of_measurement: unit, friendly_name: entity_id } });
const home = (values = {}) => {
  const list = [["sensor.b_noise", values.noise ?? 34, "sound_pressure", "dB"], ["sensor.b_temp", values.temp ?? 19.2, "temperature", "°C"], ["sensor.k_noise", 49, "sound_pressure", "dB"]];
  return {
    states: Object.fromEntries(list.map((s) => [s[0], st(...s)])),
    entities: Object.fromEntries(list.map(([id]) => [id, { entity_id: id, area_id: id.startsWith("sensor.b") ? "bedroom" : "kitchen" }])),
    devices: {},
    areas: { bedroom: { area_id: "bedroom", name: "Bedroom" }, kitchen: { area_id: "kitchen", name: "Kitchen" } },
    language: "en",
    locale: { language: "en", time_format: "24" },
  };
};
const ws = (peak = 58) => `window.__asked = 0; window.__ws = async (msg) => {
  window.__asked++;
  const out = {};
  for (const id of msg.statistic_ids) {
    out[id] = [];
    for (let t = Date.parse(msg.start_time); t < (msg.end_time ? Date.parse(msg.end_time) : Date.now()); t += 300000)
      out[id].push({ start: t, mean: 31, max: id === "sensor.b_noise" && new Date(t).toTimeString().startsWith("03:15") ? ${peak} : 32 });
  }
  return out;
};`;
const open = async (tag, config, { now = "2026-01-15T08:20:00", hass = home(), recorder = ws() } = {}) => {
  const page = await harness.openPage(browser, { theme: "light", width: 420, icons: harness.iconsFor([]), ws: recorder, lit: true, now });
  await harness.mountCard(page, { tag, hass, config });
  await page.waitForTimeout(200);
  return { page, text: (sel) => page.evaluate((s) => document.querySelector("#root > *").shadowRoot.querySelector(s)?.textContent.replace(/\s+/g, " ").trim() ?? null, sel) };
};

test("the card: unfolded after a restless night, one line after a quiet one, only where people sleep", { skip }, async () => {
  const restless = await open("room-environment-card", { area: "bedroom" });
  assert.equal(await restless.text(".pill"), "Restless night");
  assert.match(await restless.text(".pk"), /03:15\s*less than 15 min\s*58 dB/);
  await restless.page.close();
  const quiet = await open("room-environment-card", { area: "bedroom" }, { recorder: ws(33) });
  assert.match(await quiet.text(".ngt"), /Last night\s*31 dB on average, no peak/);
  assert.equal(await quiet.text(".night-b"), null);
  assert.equal(await quiet.text(".pill"), "Comfortable");
  await quiet.page.close();
  const afternoon = await open("room-environment-card", { area: "bedroom" }, { now: "2026-01-15T15:00:00" });
  assert.equal(await afternoon.text(".pill"), "Comfortable", "the header speaks of the night in the morning only");
  assert.ok(await afternoon.text(".night-b"));
  await afternoon.page.close();
  const hot = await open("room-environment-card", { area: "bedroom" }, { hass: home({ temp: 30 }) });
  assert.equal(await hot.text(".pill"), "Too hot", "what needs a look now comes first");
  await hot.page.close();
  for (const [config, shown] of [[{ area: "kitchen" }, false], [{ area: "kitchen", show_night: true }, true], [{ area: "bedroom", show_night: false }, false]]) {
    const card = await open("room-environment-card", config);
    assert.equal((await card.text(".ngt")) !== null, shown, JSON.stringify(config));
    await card.page.close();
  }
});

test("the mini card's chip and the overview's rows", { skip }, async () => {
  const mini = await open("room-environment-mini-card", { area: "bedroom" });
  assert.equal(await mini.text(".k-night"), "58 dB at 03:15");
  assert.equal(await mini.text(".st"), "1 peak");
  await mini.page.close();
  const all = await open("room-environment-overview-card", { view: "noise" });
  assert.equal(await all.text(".pill"), "Bedroom to check");
  assert.match(await all.text(".nz"), /Bedroom\s*1 peak.*34 dB.*Kitchen\s*Quiet.*49 dB/);
  await all.page.close();
});

// The recorder takes a moment to answer; the clock then moves on.
const later = async (tag, config, from, to) => {
  const { page } = await open(tag, config, { now: from, recorder: ws().replace("const out = {};", "await new Promise((r) => setTimeout(r, 300)); const out = {};") });
  await page.waitForTimeout(500);
  const see = () =>
    page.evaluate(() => {
      const el = document.querySelector("#root > *");
      return [window.__asked, el.offsetHeight, el.shadowRoot.querySelectorAll(".nz-b i[class], .night-bars i[class]").length];
    });
  const before = await see();
  await page.evaluate((now) => {
    Date.now = () => now;
    const el = document.querySelector("#root > *");
    el.hass = { ...el._hass, states: { ...el._hass.states, "sensor.b_noise": { ...el._hass.states["sensor.b_noise"], state: "36" } } };
  }, at(to));
  await page.waitForTimeout(80);
  const during = await see();
  await page.waitForTimeout(600);
  const settled = await see();
  await page.close();
  return { before, during, settled };
};

test("the noise view keeps its hours while the next ones are read, even hidden when all is quiet", { skip }, async () => {
  const { before, during, settled } = await later("room-environment-overview-card", { view: "noise", hide_when_clear: true }, "2026-01-15T08:58:00", "2026-01-15T09:01:00");
  assert.ok(before[1] > 0 && during[0] > before[0], "asked again at the new hour");
  assert.deepEqual([during[1], during[2]], [before[1], before[2]]);
  assert.deepEqual([settled[1], settled[2]], [before[1], before[2]]);
});

test("the last night stays until the next one is read", { skip }, async () => {
  const { before, during, settled } = await later("room-environment-card", { area: "bedroom" }, "2026-01-15T22:00:00", "2026-01-16T07:15:00");
  assert.ok(before[2] > 0 && during[0] > before[0], "a new night is asked for");
  assert.deepEqual([during[1], during[2]], [before[1], before[2]]);
  assert.equal(settled[1], before[1]);
});

for (const [tag, config] of [["room-environment-card", { area: "bedroom" }], ["room-environment-mini-card", { area: "bedroom" }], ["room-environment-overview-card", { view: "noise" }]])
  test(`${tag}: a hundred updates of the house ask, draw and move nothing`, { skip }, async () => {
    const { page } = await open(tag, config);
    try {
      const r = await page.evaluate(async () => {
        const el = document.querySelector("#root > *");
        const frame = () => new Promise((res) => requestAnimationFrame(res));
        const spacer = document.createElement("div");
        spacer.style.height = "3000px";
        document.body.append(spacer);
        document.getElementById("root").before(spacer.cloneNode());
        document.scrollingElement.style.overflowAnchor = "none";
        window.scrollTo(0, 2900);
        await frame();
        const asked = window.__asked;
        const height = el.offsetHeight;
        let nodes = 0;
        new MutationObserver((l) => (nodes += l.length)).observe(el.shadowRoot, { childList: true, subtree: true, attributes: true, characterData: true });
        for (let i = 0; i < 100; i++) el.hass = { ...el._hass, states: { ...el._hass.states, "sensor.elsewhere": { entity_id: "sensor.elsewhere", state: String(i), attributes: {} } } };
        await frame();
        const still = { nodes, asked: window.__asked - asked };
        // A change of its own: drawn, at the same height, the page where it was
        const s = el._hass.states["sensor.b_noise"];
        el.hass = { ...el._hass, states: { ...el._hass.states, "sensor.b_noise": { ...s, state: "36" } } };
        await frame();
        await frame();
        return { still, drawn: nodes > 0, moved: window.scrollY - 2900, grown: el.offsetHeight - height };
      });
      assert.deepEqual(r, { still: { nodes: 0, asked: 0 }, drawn: true, moved: 0, grown: 0 });
    } finally {
      await page.close();
    }
  });
