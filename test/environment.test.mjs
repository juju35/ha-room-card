import assert from "node:assert/strict";
import { test } from "node:test";
import { fakeNode, load } from "./load.mjs";

const rc = load();
const Card = rc.cards["room-environment-card"];

const st = (entity_id, state, device_class, unit, name) => ({
  entity_id,
  state: String(state),
  attributes: { device_class, unit_of_measurement: unit, friendly_name: name ?? entity_id },
  last_changed: "2026-01-01T00:00:00Z",
});

// A living room with the five kinds of readings, a diagnostic temperature, a battery and a door sensor.
const makeHass = (values = {}, extra = {}) => {
  const v = { temp: 21.4, hum: 48, co2: 650, noise: 38, lux: 320, ...values };
  const states = {
    "sensor.lr_temperature": st("sensor.lr_temperature", v.temp, "temperature", v.tempUnit ?? "°C", "Salon Température"),
    "sensor.lr_humidity": st("sensor.lr_humidity", v.hum, "humidity", "%", "Salon Humidité"),
    "sensor.lr_co2": st("sensor.lr_co2", v.co2, "carbon_dioxide", "ppm", "Salon CO2"),
    "sensor.lr_noise": st("sensor.lr_noise", v.noise, "sound_pressure", "dB", "Salon Bruit"),
    "sensor.lr_lux": st("sensor.lr_lux", v.lux, "illuminance", "lx", "Salon Luminosité"),
    "sensor.lr_cpu_temp": st("sensor.lr_cpu_temp", 55, "temperature", "°C", "TV CPU"),
    "sensor.lr_battery": st("sensor.lr_battery", 80, "battery", "%", "Remote battery"),
    "binary_sensor.lr_door": st("binary_sensor.lr_door", "off", "door", undefined, "Door"),
    "sensor.kitchen_temperature": st("sensor.kitchen_temperature", 20, "temperature", "°C", "Cuisine Température"),
    ...extra,
  };
  const entities = Object.fromEntries(
    Object.keys(states).map((id) => [id, { area_id: id.startsWith("sensor.kitchen") ? "kitchen" : "living_room" }]),
  );
  entities["sensor.lr_cpu_temp"].entity_category = "diagnostic";
  return {
    language: "fr",
    locale: { language: "fr" },
    areas: { living_room: { area_id: "living_room", name: "Salon" }, kitchen: { area_id: "kitchen", name: "Cuisine" } },
    devices: {},
    entities,
    states,
    callService() {},
  };
};

const render = (config, hass = makeHass()) => {
  const card = new Card();
  card.setConfig({ area: "living_room", ...config });
  card.hass = hass;
  return card;
};
const ids = (card) => [...card._items].map((i) => i.id);
// Every sensor behind the readings, the members of a merged mean included.
const members = (card) => [...card._items].flatMap((i) => i.ids ?? [i.id]);
const head = (card) => card.shadowRoot.innerHTML;

test("finds the environment sensors of the area, in kind order, skipping diagnostics and other classes", () => {
  const card = render();
  assert.deepEqual(ids(card), ["sensor.lr_temperature", "sensor.lr_humidity", "sensor.lr_co2", "sensor.lr_noise", "sensor.lr_lux"]);
  assert.deepEqual(
    [...card._items].map((i) => i.name),
    ["Température", "Humidité", "CO2", "Bruit", "Luminosité"],
  );
});

test("comfortable readings: green card, formatted values in the language of HA", () => {
  const card = render();
  assert.match(head(card), /lvl-ok/);
  assert.match(head(card), /Confortable/);
  const temp = card._items[0];
  assert.equal(temp.value, "21,4 °C");
  assert.equal(temp.word, "Confortable");
  assert.equal(card._items[4].word, "Lumineux");
});

test("the worst reading drives the header: CO₂ to ventilate, then a very humid room on top", () => {
  let card = render({}, makeHass({ co2: 1200 }));
  assert.match(head(card), /lvl-warn/);
  assert.match(head(card), /Aérer/);
  card = render({}, makeHass({ co2: 1200, hum: 75 }));
  assert.match(head(card), /lvl-alert/);
  assert.match(head(card), /Trop humide \+1/);
});

test("a cool room is information (blue), a cold one a warning, both blue", () => {
  let card = render({}, makeHass({ temp: 17.5 }));
  assert.equal(card._items[0].sev, "info");
  assert.match(head(card), /lvl-cold/);
  assert.match(head(card), /Frais/);
  card = render({}, makeHass({ temp: 15 }));
  assert.equal(card._items[0].sev, "warn");
  assert.match(head(card), /Trop froid/);
});

test("Fahrenheit sensors use converted thresholds", () => {
  const card = render({}, makeHass({ temp: 80, tempUnit: "°F" }));
  assert.equal(card._items[0].word, "Chaud");
  assert.equal(card._items[0].sev, "warn");
});

test("custom thresholds, in the sensor's unit", () => {
  const card = render({ thresholds: { co2: [800, 1200] } }, makeHass({ co2: 900 }));
  assert.equal(card._items.find((i) => i.kind === "co2").sev, "warn");
});

test("parts-per-billion VOC sensors use their own scale", () => {
  const voc = st("sensor.lr_voc", 700, "volatile_organic_compounds_parts", "ppb", "Salon COV");
  const card = render({}, makeHass({}, { "sensor.lr_voc": voc }));
  const item = card._items.find((i) => i.kind === "voc");
  assert.equal(item.sev, "alert");
  assert.match(head(card), /Air pollué/);
});

test("air pressure is a reading for information, the generic pressure class only in the air's range (#149)", () => {
  const extra = {
    "sensor.lr_pressure": st("sensor.lr_pressure", 1013.2, "atmospheric_pressure", "hPa", "Salon Pression"),
    "sensor.lr_baro": st("sensor.lr_baro", 1015, "pressure", "mbar", "Salon Baromètre"),
    "sensor.lr_boiler": st("sensor.lr_boiler", 1.6, "pressure", "bar", "Chaudière pression"),
    "sensor.lr_tyre": st("sensor.lr_tyre", 240, "pressure", "kPa", "Pneu avant"),
  };
  const card = render({}, makeHass({}, extra));
  const items = [...card._items].filter((i) => i.kind === "pressure");
  // hPa and mbar make one mean (in the first sensor's unit), the boiler and the tyre are left out
  assert.equal(items.length, 1);
  assert.deepEqual([...items[0].ids].sort(), ["sensor.lr_baro", "sensor.lr_pressure"]);
  assert.equal(Math.round(items[0].num * 10), 10141);
  // A single sensor keeps Home Assistant's formatting
  const one = render({}, makeHass({}, { "sensor.lr_pressure": extra["sensor.lr_pressure"] }));
  const hpa = one._items.find((i) => i.kind === "pressure");
  assert.equal(hpa.sev, "ok");
  assert.equal(hpa.word, "");
  assert.equal(hpa.state, "1 013 hPa".replace(" ", "\u202f"));
  assert.equal(hpa.icon, "mdi:gauge");
  assert.equal(hpa.pct, Math.round(((1013.2 - 970) / 80) * 100));
  assert.doesNotMatch(head(card), /undefined/);
  // inHg: two decimals, the gauge converted
  const inhg = render({}, makeHass({}, { "sensor.lr_inhg": st("sensor.lr_inhg", 29.92, "atmospheric_pressure", "inHg", "Salon Pression") }));
  const i = inhg._items.find((x) => x.kind === "pressure");
  assert.equal(i.pct, Math.round(((29.92 * 33.8639 - 970) / 80) * 100));
  // …with custom thresholds too (in the sensor's unit)
  const inhgT = render({ thresholds: { pressure: [30.5, 31] } }, makeHass({}, { "sensor.lr_inhg": st("sensor.lr_inhg", 29.92, "atmospheric_pressure", "inHg", "Salon Pression") }));
  assert.equal(inhgT._items.find((x) => x.kind === "pressure").pct, i.pct);
  // Custom thresholds still apply
  const low = render({ thresholds: { pressure: [1000, 1030] } }, makeHass({}, { "sensor.lr_pressure": st("sensor.lr_pressure", 1025, "atmospheric_pressure", "hPa") }));
  assert.equal(low._items.find((x) => x.kind === "pressure").sev, "warn");
});

test("several sensors of the same kind make one reading: their mean", () => {
  const second = st("sensor.lr_netatmo_temperature", 22, "temperature", "°C", "Netatmo Salon Température");
  const card = render({}, makeHass({}, { "sensor.lr_netatmo_temperature": second }));
  const temps = [...card._items].filter((i) => i.kind === "temperature");
  assert.equal(temps.length, 1);
  assert.equal(temps[0].name, "Température");
  assert.equal(temps[0].value, "21,7 °C");
  assert.deepEqual([...temps[0].ids], ["sensor.lr_temperature", "sensor.lr_netatmo_temperature"]);
});

test("unavailable and unknown sensors are ignored, in the mean and as tiles", () => {
  const extra = {
    "sensor.lr_t2": st("sensor.lr_t2", "unavailable", "temperature", "°C", "T2"),
    "sensor.lr_t3": st("sensor.lr_t3", "unknown", "temperature", "°C", "T3"),
  };
  const card = render({}, makeHass({ noise: "unavailable" }, extra));
  const temp = card._items[0];
  assert.equal(temp.value, "21,4 °C");
  assert.deepEqual([...temp.ids], ["sensor.lr_temperature"]);
  assert.ok(!card._items.some((i) => i.kind === "noise"));
});

test("unavailable sensors show as one muted tile, N unavailable, that opens the first one", () => {
  const extra = {
    "sensor.lr_t2": st("sensor.lr_t2", "unavailable", "temperature", "°C", "T2"),
    "sensor.lr_t3": st("sensor.lr_t3", "unknown", "temperature", "°C", "T3"),
  };
  const card = render({ only_alerts: true }, makeHass({ noise: "unavailable" }, extra));
  const html = head(card);
  assert.match(html, /class="tile na k-na" data-id="sensor.lr_noise"/);
  assert.match(html, /3 indisponibles/);
  assert.match(html, /Salon Bruit, T2, T3/);
  assert.equal(card._shown, 1, "kept with only_alerts, counted in the card size");
  assert.match(html, /lvl-ok/, "muted: the room's level does not change");
  assert.ok(!render().shadowRoot.innerHTML.includes(`class="tile na`), "none when every sensor reports");
});

test("a room whose sensors are all unavailable says so instead of No sensor", () => {
  const h = makeHass({ temp: "unavailable", hum: "unavailable", co2: "unavailable", noise: "unavailable", lux: "unavailable" });
  const card = render({}, h);
  assert.match(head(card), /class="pt">5 indisponibles</);
  const mini = new rc.cards["room-environment-mini-card"]();
  mini.setConfig({ area: "living_room", language: "en" });
  mini.hass = makeHass({ noise: "unavailable" });
  assert.match(mini.shadowRoot.innerHTML, /class="r na" data-id="sensor.lr_noise"/);
  assert.match(mini.shadowRoot.innerHTML, /<span>1 unavailable<\/span>/);
});

test("only_alerts keeps the readings outside the comfort range", () => {
  const card = render({ only_alerts: true }, makeHass({ co2: 1600, noise: 72 }));
  assert.equal(card._shown, 2);
  assert.ok(head(card).includes('data-id="sensor.lr_co2"'));
  assert.ok(head(card).includes('data-id="sensor.lr_noise"'));
  assert.ok(!head(card).includes('data-id="sensor.lr_temperature"'));
});

test("the editor offers only environment sensors to add", () => {
  const editor = new (rc.customElements.get("room-environment-card-editor"))();
  editor.appendChild = () => {};
  editor.setConfig({ area: "living_room" });
  editor.hass = makeHass();
  const field = [...editor._form.schema].find((s) => s.name === "include");
  assert.deepEqual([...field.selector.entity.include_entities], ["sensor.kitchen_temperature"]);
});

test("the mini card shows one chip per reading with a short unit, and the status on the title line", () => {
  const card = new rc.cards["room-environment-mini-card"]();
  card.setConfig({ area: "living_room" });
  card.hass = makeHass({ co2: 1200 });
  const html = card.shadowRoot.innerHTML;
  assert.equal((html.match(/class="r /g) || []).length, 5);
  assert.match(html, /<span>21,4<\/span><small>°<\/small>/);
  assert.match(html, /class="r s-warn pill k-co2"/);
  assert.match(html, /class="pt">Aérer</);
  assert.match(html, /lvl-warn/);
  assert.equal(card.getCardSize(), 1);
});

test("the mini card with only_alerts keeps the readings that need a look", () => {
  const card = new rc.cards["room-environment-mini-card"]();
  card.setConfig({ area: "living_room", only_alerts: true });
  card.hass = makeHass({ hum: 72 });
  const html = card.shadowRoot.innerHTML;
  assert.equal((html.match(/class="r /g) || []).length, 1);
  assert.ok(html.includes('data-id="sensor.lr_humidity"'));
});

// Two rooms for the overview: the living room of makeHass and the kitchen with its temperature sensor.
const overview = (config = {}, hass = makeHass()) => {
  const card = new (rc.customElements.get("room-environment-overview-card"))();
  // Every room unless the test says otherwise (`zoom: true`: the compact view, rooms needing a look only).
  card._config = { ...card.constructor.defaults, zoom: false, ...config };
  card._hass = hass;
  return card;
};

test("the overview groups the environment sensors by room, with each room's status", () => {
  const rooms = [...overview({}, makeHass({ co2: 1200 }))._collect()];
  assert.deepEqual(
    rooms.map((x) => [x.id, x.items.length, x.status, x.level]),
    [
      ["kitchen", 1, "Confortable", "ok"],
      ["living_room", 5, "Aérer", "warn"],
    ],
  );
});

test("the overview counts a room's `include` sensors there only, a room of included sensors alone included", () => {
  // A template temperature without area, and the kitchen probe moved to the cellar.
  const hass = makeHass({}, { "sensor.cellar_template": st("sensor.cellar_template", 12, "temperature", "°C", "Cave") });
  delete hass.entities["sensor.cellar_template"];
  hass.areas.cellar = { area_id: "cellar", name: "Cave" };
  const card = overview({ rooms: [{ area: "cellar", include: ["sensor.cellar_template", "sensor.kitchen_temperature"] }] }, hass);
  const rooms = [...card._collect()];
  assert.deepEqual(
    rooms.map((x) => x.id),
    ["cellar", "living_room"],
  );
  assert.equal(rooms[0].items[0].kind, "temperature");
  assert.equal(rooms[0].items[0].num, 16);
});

test("the overview sorts rooms needing a look first, shows only those until zoomed in, and leaves excluded rooms out", () => {
  const hass = makeHass({ hum: 75 });
  const ids = (config) => [...overview(config, hass)._collect()].map((x) => x.id);
  assert.deepEqual(
    ids({ sort: "state" }),
    ["living_room", "kitchen"],
  );
  assert.deepEqual(
    ids({ zoom: true }),
    ["living_room"],
  );
  assert.deepEqual(
    ids({ exclude_areas: ["living_room"] }),
    ["kitchen"],
  );
});

test("the overview editor offers every sensor behind an averaged reading to exclude", () => {
  const second = st("sensor.lr_temperature_2", 25, "temperature", "°C", "Salon Température 2");
  const hass = makeHass({}, { "sensor.lr_temperature_2": second });
  const editor = new (rc.customElements.get("room-environment-overview-card-editor"))();
  editor.appendChild = () => {};
  editor.setConfig({});
  editor.hass = hass;
  const field = [...editor._form.schema].find((s) => s.name === "exclude");
  const ids = field.selector.entity.include_entities;
  assert.ok(ids.includes("sensor.lr_temperature"));
  assert.ok(ids.includes("sensor.lr_temperature_2"));
});

test("the banner's wall sensor shows another reading, with its unit, without temperature nor humidity", () => {
  const card = render();
  const items = [...card._items];
  assert.equal(card._envScene(items).top, "21,4°");
  const only = (...kinds) => ({ ...card._envScene(items.filter((i) => kinds.includes(i.kind))) });
  assert.deepEqual(only("illuminance"), { tone: "ok", fx: "", top: "320", bottom: "lx" });
  const noisy = { ...items.find((i) => i.kind === "noise"), sev: "warn", band: 3 };
  const s = card._envScene([noisy, items.find((i) => i.kind === "illuminance")]);
  assert.equal(`${s.tone} ${s.top} ${s.bottom}`, "warn 38 dB");
  assert.equal(card._envScene([]).top, "—");
});

test("the overview's wall sensor shows the average of another kind without temperature nor humidity", () => {
  const card = overview();
  const lux = (num) => ({ items: [{ kind: "illuminance", num, value: `${num} lx`, unit: "lx", sev: "ok" }] });
  card._everyRoom = [lux(100), lux(300)];
  const s = card._sceneState();
  assert.equal(`${s.top} ${s.bottom}`, "200 lx");
});

test("the overview averages the first temperature of each room", () => {
  const card = overview();
  assert.equal(card._average(card._collect(), "temperature", 1), "20,7");
  assert.equal(card._average(card._collect(), "humidity", 0), "48");
});

test("the overview averages rooms in different temperature units in one unit", () => {
  // Salon in °F (70 °F = 21.1 °C), Cuisine in °C (20 °C): about 20.6 °C, not 45.0.
  const hass = makeHass({ temp: 70, tempUnit: "°F" });
  const card = overview({}, hass);
  assert.equal(card._average(card._collect(), "temperature", 1), "20,6");
  // Home Assistant's unit system wins when it is known: the same rooms in °F.
  hass.config = { unit_system: { temperature: "°F" } };
  const f = overview({}, hass);
  assert.equal(f._average(f._collect(), "temperature", 1), "69,0");
  // Every room in °F with no unit system known: the mean stays in °F.
  const allF = makeHass({ temp: 70, tempUnit: "°F" });
  allF.states["sensor.kitchen_temperature"] = st("sensor.kitchen_temperature", 68, "temperature", "°F", "Cuisine Température");
  const g = overview({}, allF);
  assert.equal(g._average(g._collect(), "temperature", 1), "69,0");
  // A room whose thermometer is unavailable counts for nothing, whatever the unit system.
  allF.states["sensor.kitchen_temperature"] = { ...allF.states["sensor.kitchen_temperature"], state: "unavailable" };
  allF.config = { unit_system: { temperature: "°C" } };
  const u = overview({}, allF);
  assert.equal(u._average(u._collect(), "temperature", 1), "21,1");
  assert.equal(u._average(u._collect(), "humidity", 0), "48");
});

test("a bathroom tolerates more humidity: 61 % is comfortable there, not in the living room", () => {
  const bath = st("sensor.bath_humidity", 61, "humidity", "%", "Salle de bain Humidité");
  const hass = makeHass({ hum: 61 }, { "sensor.bath_humidity": bath });
  hass.areas.bathroom = { area_id: "bathroom", name: "Salle de bain" };
  hass.entities["sensor.bath_humidity"] = { area_id: "bathroom" };
  const rooms = Object.fromEntries([...overview({}, hass)._collect()].map((x) => [x.id, x]));
  assert.equal(rooms.bathroom.level, "ok");
  assert.equal(rooms.living_room.items.find((i) => i.kind === "humidity").sev, "warn");
  hass.states["sensor.bath_humidity"] = st("sensor.bath_humidity", 72, "humidity", "%", "Salle de bain Humidité");
  assert.equal([...overview({}, hass)._collect()].find((x) => x.id === "bathroom").level, "warn");
  // The room card of the bathroom applies the same limits.
  const card = render({ area: "bathroom" }, hass);
  assert.equal(card._items[0].sev, "warn");
  assert.equal(card._items[0].word, "Humide");
});

test("thresholds can be set per room in the overview, over the card's", () => {
  const hass = makeHass({ hum: 63, co2: 900 });
  const rooms = (config) => Object.fromEntries([...overview(config, hass)._collect()].map((x) => [x.id, x]));
  assert.equal(rooms({}).living_room.level, "warn");
  const lr = rooms({ thresholds: { co2: [800, 1200] }, rooms: [{ area: "living_room", thresholds: { humidity: [20, 30, 65, 75] } }] })
    .living_room;
  assert.equal(lr.items.find((i) => i.kind === "humidity").sev, "ok");
  assert.equal(lr.items.find((i) => i.kind === "co2").sev, "warn");
});

test("the mini card zoomed in draws the full Environment card, and back", () => {
  const card = new rc.cards["room-environment-mini-card"]();
  card.setConfig({ area: "living_room", illustration: false });
  card.hass = makeHass();
  assert.match(card.shadowRoot.innerHTML, /class="mini"/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="mini"/);
  assert.equal((html.match(/class="tile /g) || []).length, 5);
  assert.match(html, /class="gauge"/);
  assert.ok(card.getCardSize() > 1);
  card._zoomed = false;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="mini"/);
  assert.equal(card.getCardSize(), 1);
});

test("zoomed in, the environment mini card shows every reading, whatever only_alerts says", () => {
  const card = new rc.cards["room-environment-mini-card"]();
  card.setConfig({ area: "living_room", only_alerts: true });
  card.hass = makeHass({ co2: 1200 });
  assert.equal(card._shown, 1);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.equal(card._shown, 5);
});

test("the overview's detail button shows every room, and back", () => {
  const card = overview({ zoom: true }, makeHass({ hum: 75 }));
  assert.deepEqual([...card._collect()].map((x) => x.id), ["living_room"]);
  card._zoomed = true;
  assert.deepEqual([...card._collect()].map((x) => x.id), ["kitchen", "living_room"]);
  card._zoomed = false;
  assert.deepEqual([...card._collect()].map((x) => x.id), ["living_room"]);
  // The averages still count every room.
  assert.equal(card._average(card._everyRoom, "temperature", 1), "20,7");
});

test("a click elsewhere brings the environment mini card and overview back to their compact view", () => {
  const mini = new rc.cards["room-environment-mini-card"]();
  mini.setConfig({ area: "living_room" });
  mini.hass = makeHass();
  mini._zoomed = true;
  mini._onUnzoom({ composedPath: () => [{ localName: "div" }] });
  assert.equal(mini._zoomed, false);
  const card = overview({ zoom: true });
  card._zoomed = true;
  card._render = () => {};
  card._onOutside({ composedPath: () => [{ localName: "div" }] });
  assert.equal(card._zoomed, false);
});

test("outdoors, temperature, humidity and noise are information only, unless thresholds are set for them", () => {
  const hass = makeHass({ temp: 15, hum: 82, co2: 1200, noise: 78 });
  hass.areas.living_room.name = "Terrasse";
  const card = render({}, hass);
  const of = (c, kind) => c._items.find((i) => i.kind === kind);
  assert.equal(of(card, "temperature").sev, "ok");
  assert.equal(of(card, "temperature").cold, false);
  assert.equal(of(card, "humidity").sev, "ok");
  assert.equal(of(card, "noise").sev, "ok");
  assert.equal(of(card, "co2").sev, "warn", "other readings keep their thresholds");
  // The status pill (the tiles' tooltips may still say "Frais" or "Bruyant", as information).
  const pill = head(card).match(/<button class="pill"[^>]*>\s*<span class="pt">([^<]*)/)[1].trim();
  assert.equal(pill, "Aérer");
  hass.areas.living_room.name = "Loggia";
  assert.equal(of(render({}, hass), "temperature").sev, "ok", "a loggia is outdoors");
  hass.areas.living_room.name = "Terrasse";
  // The user's own thresholds still apply outdoors.
  assert.equal(of(render({ thresholds: { temperature: [5, 10, 30, 35] } }, hass), "temperature").sev, "ok");
  assert.equal(of(render({ thresholds: { temperature: [16, 18, 30, 35] } }, hass), "temperature").sev, "warn");
  // In the overview, a terrace at 15 °C is not a room to check.
  const rooms = Object.fromEntries([...overview({}, makeHass({ temp: 15 }))._collect()].map((x) => [x.id, x]));
  assert.equal(rooms.living_room.level, "cold", "indoors, 15 °C is too cold");
  const h2 = makeHass({ temp: 15 });
  h2.areas.living_room.name = "Terrasse";
  const outdoor = Object.fromEntries([...overview({}, h2)._collect()].map((x) => [x.id, x]));
  assert.equal(outdoor.living_room.level, "ok");
});

test("noise: conversation and TV are quiet, 70 dB noisy, 85 dB very noisy", () => {
  const sev = (noise) => render({}, makeHass({ noise }))._items.find((i) => i.kind === "noise").sev;
  assert.equal(sev(62), "ok");
  assert.equal(sev(72), "warn");
  assert.equal(sev(88), "alert");
});

test("the overview header follows the averages of hidden rooms in the compact view", () => {
  const card = new (rc.customElements.get("room-environment-overview-card"))();
  const nodes = {};
  const node = () => ({ ...fakeNode(), style: { setProperty() {} }, querySelector: (s) => (nodes[s] ||= node()) });
  card.attachShadow();
  card.shadowRoot.querySelector = (s) => (s === "ha-card" && !card.shadowRoot.innerHTML ? null : (nodes[s] ||= node()));
  card.setConfig({ zoom: true });
  card.hass = makeHass(); // every room comfortable: no room shown in the compact view
  assert.match(nodes[".head"].innerHTML, /20,7°/);
  card.hass = makeHass({ temp: 23.4 }); // only a hidden room changes
  assert.match(nodes[".head"].innerHTML, /21,7°/);
});

test("hide_when_clear hides the overview while every room is comfortable, and shows it again when a room needs a look", () => {
  const card = new (rc.customElements.get("room-environment-overview-card"))();
  const nodes = {};
  const node = () => ({ ...fakeNode(), style: { setProperty() {} }, querySelector: (s) => (nodes[s] ||= node()) });
  card.attachShadow();
  card.shadowRoot.querySelector = (s) => (s === "ha-card" && !card.shadowRoot.innerHTML ? null : (nodes[s] ||= node()));
  const seen = [];
  card.dispatchEvent = (ev) => {
    if (ev.type === "card-visibility-changed") seen.push(ev.detail.value);
  };
  card.setConfig({ hide_when_clear: true });
  card.hass = makeHass();
  assert.equal(card.hidden, true);
  assert.equal(card.style.display, "none");
  assert.equal(card.getCardSize(), 0);
  card.hass = makeHass({ co2: 1200 });
  assert.equal(card.hidden, false);
  assert.equal(card.style.display, "");
  assert.deepEqual(seen, [false, true]);
  // Never hidden in the editor preview.
  card.preview = true;
  card.hass = makeHass();
  assert.equal(card.hidden, false);
});

test("sensors of one kind in different units are not averaged together", () => {
  const ugm3 = st("sensor.lr_voc", 200, "volatile_organic_compounds", "µg/m³", "Salon COV");
  const ppb = st("sensor.lr_voc_ppb", 700, "volatile_organic_compounds_parts", "ppb", "Salon COV ppb");
  const card = render({}, makeHass({}, { "sensor.lr_voc": ugm3, "sensor.lr_voc_ppb": ppb }));
  const voc = [...card._items].filter((i) => i.kind === "voc");
  assert.deepEqual(
    voc.map((i) => [i.num, i.unit, i.sev]),
    [
      [200, "µg/m³", "ok"],
      [700, "ppb", "alert"],
    ],
  );
  // Temperatures convert: 21.4 °C and 71.6 °F (22 °C) make 21.7 °C.
  const f = st("sensor.lr_temp_f", 71.6, "temperature", "°F", "Salon Température F");
  const temps = [...render({}, makeHass({}, { "sensor.lr_temp_f": f }))._items].filter((i) => i.kind === "temperature");
  assert.equal(temps.length, 1);
  assert.equal(temps[0].value, "21,7 °C");
});

test("numbers use European Portuguese for HA's pt, keep pt-BR, and follow the language option", () => {
  const card = new Card();
  const fmt = (locale) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(12345.6);
  const at = (language, config = {}) => {
    card._hass = { locale: { language }, language };
    card._config = config;
    return card._formatNumber(12345.6, 1);
  };
  assert.notEqual(fmt("pt-PT"), fmt("pt-BR"));
  assert.equal(at("pt"), fmt("pt-PT"));
  assert.equal(at("pt-BR"), fmt("pt-BR"));
  assert.equal(at("pt", { language: "de" }), fmt("de"));
  assert.equal(at("de", { language: "pt" }), fmt("pt-PT"));
});

test("24 h curves: one statistics query for the shown readings, drawn as a sparkline in each tile", async () => {
  const calls = [];
  const hass = makeHass();
  const now = Date.now();
  hass.callWS = async (msg) => {
    calls.push(msg);
    return Object.fromEntries(
      msg.statistic_ids.map((id) => [id, [0, 1, 2, 3].map((k) => ({ start: now - (3 - k) * 3600000, mean: 20 + k }))]),
    );
  };
  const card = render({}, hass);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].type, "recorder/statistics_during_period");
  assert.equal(calls[0].period, "5minute");
  assert.deepEqual(JSON.stringify(calls[0].statistic_ids), JSON.stringify(ids(card)));
  assert.equal((head(card).match(/<svg class="spark"/g) || []).length, 5);
  // The curve's lowest and highest values in the tile's tooltip (the curve itself has no scale).
  const titles = [...head(card).matchAll(/title="([^"]*24 h[^"]*)"/g)].map((m) => m[1]);
  assert.equal(titles.length, 5);
  assert.ok(titles.every((t) => / · 24 h 20(\.0)?\D.* – 23(\.0)?\D/.test(t)), titles.join(" | "));
  card.hass = hass;
  assert.equal(calls.length, 1, "no refetch within 5 minutes");
});

test("24 h curves off: no query, no sparkline", async () => {
  const hass = makeHass();
  let n = 0;
  hass.callWS = async () => {
    n++;
    return {};
  };
  const card = render({ show_history: false }, hass);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(n, 0);
  assert.doesNotMatch(head(card), /class="spark"/);
});

test("layout: tiles shows one tile per sensor, named after it, instead of one mean per kind", () => {
  const extra = {
    "sensor.lr_temperature_2": st("sensor.lr_temperature_2", 24, "temperature", "°C", "Salon Sonde fenêtre"),
  };
  const hass = makeHass({}, extra);
  hass.entities["sensor.lr_temperature_2"] = { area_id: "living_room" };
  const compact = render({}, hass);
  assert.equal(compact._items.filter((i) => i.kind === "temperature").length, 1);
  const tiles = render({ layout: "tiles" }, hass);
  const temps = tiles._items.filter((i) => i.kind === "temperature");
  assert.deepEqual(Array.from(temps, (i) => [i.id, i.name]), [
    ["sensor.lr_temperature", "Température"],
    ["sensor.lr_temperature_2", "Sonde fenêtre"],
  ]);
  assert.match(head(tiles), /class="lvl-\w+ layout-tiles"/);
});

test("layout: tiles colours the temperature tiles by default: blue, light blue, green, yellow, red", () => {
  const color = (temp, config = { layout: "tiles" }, unit) => {
    const html = head(render(config, makeHass({ temp, tempUnit: unit })));
    const tile = html.split('<button class="tile').find((t) => t.includes('data-id="sensor.lr_temperature"'));
    return tile.match(/style="--t: ([^"]+)"/)?.[1] ?? null;
  };
  assert.equal(color(14), "#1565c0");
  assert.equal(color(17.5), "#4fc3f7");
  assert.equal(color(21), "#43a047");
  assert.equal(color(24), "#fbc02d");
  assert.equal(color(28), "#e53935");
  // A °F sensor is compared in °C: 70 °F ≈ 21 °C.
  assert.equal(color(70, { layout: "tiles" }, "°F"), "#43a047");
  // Compact layout: no colour unless asked; `false` turns them off.
  assert.equal(color(28, {}), null);
  assert.equal(color(28, { layout: "tiles", color_thresholds: false }), null);
});

test("color_thresholds: a bare list for the temperature, or per kind, in the sensor's unit", () => {
  const tileStyle = (config, id, values) => {
    const html = head(render(config, makeHass(values)));
    const tile = html.split('<button class="tile').find((t) => t.includes(`data-id="${id}"`));
    return tile.match(/style="--t: ([^"]+)"/)?.[1] ?? null;
  };
  const list = [{ below: 20, color: "blue" }, { color: "orange" }];
  assert.equal(tileStyle({ color_thresholds: list }, "sensor.lr_temperature", { temp: 19 }), "blue");
  assert.equal(tileStyle({ color_thresholds: list }, "sensor.lr_temperature", { temp: 22 }), "orange");
  const perKind = { humidity: [{ below: 40, color: "tan" }, { below: 60, color: "green" }] };
  assert.equal(tileStyle({ layout: "tiles", color_thresholds: perKind }, "sensor.lr_humidity", { hum: 50 }), "green");
  // No step matches (no catch-all): no colour.
  assert.equal(tileStyle({ layout: "tiles", color_thresholds: perKind }, "sensor.lr_humidity", { hum: 70 }), null);
  // Kinds left out of a per-kind map keep the default temperature colours in tiles.
  assert.equal(tileStyle({ layout: "tiles", color_thresholds: perKind }, "sensor.lr_temperature", { temp: 21 }), "#43a047");
});

// ── Appliance sensors (issue #89) ───────────────────────────────────────────────
// Only a room's ambient readings count: an appliance's own sensors (oven cavity, fridge, heat-pump water…) are left
// out, by a word list and by companion-entity detection, unless forced back in through `entities`.
test("excludes an appliance sensor caught by the word list (oven)", () => {
  const oven = st("sensor.four_current_oven_cavity_temperature", 60, "temperature", "°C", "Four cavity temperature");
  const card = render({}, makeHass({}, { "sensor.four_current_oven_cavity_temperature": oven }));
  assert.ok(!ids(card).includes("sensor.four_current_oven_cavity_temperature"));
  assert.ok(ids(card).includes("sensor.lr_temperature"));
});

test("excludes a sensor whose device also exposes an appliance entity (companion detection)", () => {
  // A generically named reading the word list cannot catch, on a device that also has a climate entity.
  const hass = makeHass({}, { "sensor.lr_hp_water_temp": st("sensor.lr_hp_water_temp", 45, "temperature", "°C", "Water temperature") });
  hass.entities["sensor.lr_hp_water_temp"].device_id = "dev_hp";
  hass.entities["climate.lr_hp"] = { area_id: "living_room", device_id: "dev_hp" };
  hass.states["climate.lr_hp"] = { entity_id: "climate.lr_hp", state: "heat", attributes: {} };
  const card = render({}, hass);
  assert.ok(!ids(card).includes("sensor.lr_hp_water_temp"));
  assert.ok(ids(card).includes("sensor.lr_temperature"));
});

test("a sensor for an operation state / program marks its device's readings as an appliance", () => {
  const hass = makeHass({}, { "sensor.lr_dw_cavity": st("sensor.lr_dw_cavity", 50, "temperature", "°C", "Inside temperature") });
  hass.entities["sensor.lr_dw_cavity"].device_id = "dev_dw";
  hass.entities["sensor.lr_dw_operation_state"] = { area_id: "living_room", device_id: "dev_dw" };
  hass.states["sensor.lr_dw_operation_state"] = { entity_id: "sensor.lr_dw_operation_state", state: "run", attributes: {} };
  const card = render({}, hass);
  assert.ok(!ids(card).includes("sensor.lr_dw_cavity"));
});

test("a diagnostic number on the device does not disqualify an ambient sensor", () => {
  const hass = makeHass();
  hass.entities["sensor.lr_temperature"].device_id = "dev_multi";
  hass.entities["number.lr_led"] = { area_id: "living_room", device_id: "dev_multi", entity_category: "config" };
  hass.states["number.lr_led"] = { entity_id: "number.lr_led", state: "5", attributes: {} };
  const card = render({}, hass);
  assert.ok(ids(card).includes("sensor.lr_temperature"));
});

test("a temperature/humidity sensor's own uncategorised settings do not disqualify it (issue #98)", () => {
  // SONOFF SNZB-02DR2 under Zigbee2MQTT / ZHA: comfort range, calibration and remote-source numbers with no category.
  const hass = makeHass();
  for (const id of ["sensor.lr_temperature", "sensor.lr_humidity"]) if (hass.entities[id]) hass.entities[id].device_id = "dev_snzb";
  const settings = {
    "number.snzb_02dr2_comfort_temperature_min": "Comfort temperature min",
    "number.snzb_02dr2_comfort_temperature_max": "Comfort temperature max",
    "number.snzb_02dr2_comfort_humidity_min": "Comfort humidity min",
    "number.snzb_02dr2_temperature_calibration": "Temperature calibration",
    "number.snzb_02dr2_humidity_calibration": "Humidity calibration",
    "number.snzb_02dr2_temperature_offset": "Décalage de température",
    "number.snzb_02dr2_source_1_temperature": "Source 1 temperature",
    "number.snzb_02dr2_source_2_humidity": "Source 2 humidity",
    "number.snzb_02dr2_external_temperature": "External temperature",
  };
  for (const [id, name] of Object.entries(settings)) {
    hass.entities[id] = { area_id: "living_room", device_id: "dev_snzb" };
    hass.states[id] = { entity_id: id, state: "0", attributes: { friendly_name: name, device_class: "temperature" } };
  }
  const card = render({}, hass);
  assert.ok(ids(card).includes("sensor.lr_temperature"));
  // A real setpoint still marks the device as an appliance.
  hass.entities["number.snzb_target_temperature"] = { area_id: "living_room", device_id: "dev_snzb" };
  hass.states["number.snzb_target_temperature"] = { entity_id: "number.snzb_target_temperature", state: "45", attributes: { friendly_name: "Target temperature" } };
  hass.entities = { ...hass.entities };
  assert.ok(!ids(render({}, hass)).includes("sensor.lr_temperature"));
});

test("excludes a 3D printer's nozzle / bed / chamber readings caught by the word list", () => {
  const extra = {
    "sensor.p1s_nozzle_temperature": st("sensor.p1s_nozzle_temperature", 220, "temperature", "°C", "P1S Nozzle temperature"),
    "sensor.octoprint_actual_bed_temp": st("sensor.octoprint_actual_bed_temp", 60, "temperature", "°C", "OctoPrint actual bed temp"),
    "sensor.imprimante_temperature_buse": st("sensor.imprimante_temperature_buse", 28, "temperature", "°C", "Température de la buse"),
  };
  const card = render({}, makeHass({}, extra));
  for (const id of Object.keys(extra)) assert.ok(!members(card).includes(id), id);
  assert.ok(members(card).includes("sensor.lr_temperature"));
});

test("Bambu Lab A1 + AMS with French names is left out of the room (issue #153)", () => {
  const extra = {
    "sensor.bambulab_a1_ams_temperature": st("sensor.bambulab_a1_ams_temperature", 0, "temperature", "°C", "AMS Température"),
    "sensor.bambulab_a1_ams_humidity": st("sensor.bambulab_a1_ams_humidity", 0, "humidity", "%", "AMS Humidité"),
    "sensor.bambulab_a1_printer_temperature_du_lit": st("sensor.bambulab_a1_printer_temperature_du_lit", 65, "temperature", "°C", "Température du lit"),
    "sensor.bambulab_a1_printer_temperature_cible_du_lit": st("sensor.bambulab_a1_printer_temperature_cible_du_lit", 65, "temperature", "°C", "Température cible du lit"),
    "sensor.bambulab_a1_printer_temperature_de_la_buse": st("sensor.bambulab_a1_printer_temperature_de_la_buse", 220, "temperature", "°C", "Température de la buse"),
    "sensor.bambulab_a1_printer_temperature_cible_de_la_buse": st("sensor.bambulab_a1_printer_temperature_cible_de_la_buse", 220, "temperature", "°C", "Température cible de la buse"),
  };
  const card = render({}, makeHass({}, extra));
  for (const id of Object.keys(extra)) assert.ok(!members(card).includes(id), id);
  assert.ok(members(card).includes("sensor.lr_temperature"));
  assert.ok(members(card).includes("sensor.lr_humidity"));
});

test("an entity of a 3D printer integration is left out whatever its name", () => {
  const hass = makeHass({}, { "sensor.a1_temp": st("sensor.a1_temp", 30, "temperature", "°C", "Temp") });
  hass.entities["sensor.a1_temp"].platform = "bambu_lab";
  assert.ok(!members(render({}, hass)).includes("sensor.a1_temp"));
});

test("a print status on the device marks its generically named temperature as a printer's", () => {
  // A printer whose temperature reads in the ambient range and carries no printer word: only its device gives it away.
  for (const sib of ["sensor.x1_print_status", "binary_sensor.x1_printing", "sensor.x1_print_progress"]) {
    const hass = makeHass({}, { "sensor.x1_temperature": st("sensor.x1_temperature", 36.8, "temperature", "°C", "Temperature") });
    hass.entities["sensor.x1_temperature"].device_id = "dev_x1";
    hass.entities[sib] = { area_id: "living_room", device_id: "dev_x1" };
    hass.states[sib] = { entity_id: sib, state: "idle", attributes: {} };
    assert.ok(!members(render({}, hass)).includes("sensor.x1_temperature"), sib);
  }
});

test("a renamed operation state (its translation key) marks its device's temperature as an appliance's", () => {
  const hass = makeHass({}, { "sensor.bosch_temp": st("sensor.bosch_temp", 36.8, "temperature", "°C", "Temperature") });
  hass.entities["sensor.bosch_temp"].device_id = "dev_bosch";
  hass.entities["sensor.bosch_now"] = { area_id: "living_room", device_id: "dev_bosch", translation_key: "operation_state" };
  hass.states["sensor.bosch_now"] = { entity_id: "sensor.bosch_now", state: "ready", attributes: {} };
  assert.ok(!members(render({}, hass)).includes("sensor.bosch_temp"));
});

test("a temperature above 50 °C (122 °F) is not a room reading, except in a sauna", () => {
  const extra = {
    "sensor.lr_gadget_c": st("sensor.lr_gadget_c", 98.2, "temperature", "°C", "Gadget"),
    "sensor.lr_gadget_f": st("sensor.lr_gadget_f", 130, "temperature", "°F", "Gadget F"),
    "sensor.lr_warm_f": st("sensor.lr_warm_f", 98.2, "temperature", "°F", "Warm F"),
    "sensor.sauna_temperature": st("sensor.sauna_temperature", 80, "temperature", "°C", "Sauna"),
  };
  const card = render({}, makeHass({}, extra));
  assert.ok(!members(card).includes("sensor.lr_gadget_c"));
  assert.ok(!members(card).includes("sensor.lr_gadget_f"));
  // 98.2 °F is 36.8 °C: still under the bound.
  assert.ok(members(card).includes("sensor.lr_warm_f"));
  assert.ok(members(card).includes("sensor.sauna_temperature"));
});

test("an explicit entities list re-includes a sensor the heuristic would drop", () => {
  const oven = st("sensor.four_oven_temperature", 60, "temperature", "°C", "Oven");
  const hass = makeHass({}, { "sensor.four_oven_temperature": oven });
  const card = new Card();
  card.setConfig({ area: "living_room", entities: ["sensor.four_oven_temperature"] });
  card.hass = hass;
  assert.deepEqual(ids(card), ["sensor.four_oven_temperature"]);
});

test("appliance_filter: false keeps the old behaviour", () => {
  // In the compact layout the two temperatures merge into one mean reading; the oven is back in its members.
  const oven = st("sensor.four_oven_temperature", 60, "temperature", "°C", "Oven");
  const card = render({ appliance_filter: false }, makeHass({}, { "sensor.four_oven_temperature": oven }));
  const temp = [...card._items].find((i) => i.kind === "temperature");
  assert.ok(temp.ids.includes("sensor.four_oven_temperature"));
});

test("a room left with only an appliance sensor shows the no-sensor state and drops out of the average", () => {
  const hass = makeHass();
  // The kitchen keeps only an oven: no ambient reading.
  delete hass.states["sensor.kitchen_temperature"];
  delete hass.entities["sensor.kitchen_temperature"];
  hass.states["sensor.kitchen_oven_temperature"] = st("sensor.kitchen_oven_temperature", 60, "temperature", "°C", "Oven");
  hass.entities["sensor.kitchen_oven_temperature"] = { area_id: "kitchen" };
  const card = new Card();
  card.setConfig({ area: "kitchen" });
  card.hass = hass;
  assert.deepEqual(ids(card), []);
  assert.match(head(card), /Aucun capteur/);
  // Overview: the kitchen drops out, so the home average is the living room alone (21.4 °C, not a 40 °C mix).
  const ov = overview({}, hass);
  const rooms = [...ov._collect()];
  assert.deepEqual(rooms.map((x) => x.id), ["living_room"]);
  assert.equal(ov._average(rooms, "temperature", 1), "21,4");
});
