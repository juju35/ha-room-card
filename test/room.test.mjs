import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { load } from "./load.mjs";

const rc = load();
// Values built in the cards' sandbox, compared as plain data.
const plain = (v) => JSON.parse(JSON.stringify(v));
// The mock kitchen without its diagnostic door sensor (open): the room is then only its door, closed.
const kitchen = () => {
  const h = makeHass();
  delete h.states["binary_sensor.diag_door"];
  delete h.entities["binary_sensor.diag_door"];
  return h;
};
const ids = (items) => Array.from(items, (i) => i.id);
const room = (config, hass = kitchen()) => {
  const card = new rc.cards["room-card"]();
  card.setConfig({ area: "kitchen", language: "en", ...config });
  card.hass = hass;
  return card;
};

test("Room card: each section embeds its room card, framed by the room card, with the area's entities", () => {
  const card = room({});
  assert.deepEqual(Object.keys(card._kids), ["lights", "plugs", "sensors", "locks", "climate", "covers", "media", "appliances", "environment"]);
  assert.deepEqual(ids(card._items.lights), ["light.ceiling"]);
  assert.deepEqual(ids(card._items.plugs), ["switch.coffee_plug"]);
  assert.deepEqual(ids(card._items.sensors), ["binary_sensor.door"]);
  const lights = card._kids.lights._config;
  assert.equal(lights.embedded, true);
  assert.equal(lights.illustration, false);
  assert.equal(lights.title, "Lights");
  assert.equal(card._kids.plugs._config.title, "Plugs");
  // The readings have no zoom of their own and fetch no history.
  assert.equal(card._kids.environment._config.zoom, false);
  assert.equal(card._kids.environment._config.show_history, false);
});

test("Room card: `section_titles` renames the sections, the others keep their name (#115)", () => {
  const card = room({ section_titles: { lights: "Lighting", sensors: "Openings", plugs: "  " } });
  assert.equal(card._kids.lights._config.title, "Lighting");
  assert.equal(card._kids.sensors._config.title, "Openings");
  assert.equal(card._kids.plugs._config.title, "Plugs"); // blank: the default name
  assert.equal(card._kids.climate._config.title, "Climate");
});

test("Room card: status — an open door first, then the lights on, then all quiet", () => {
  const h = kitchen();
  const card = room({}, h);
  assert.deepEqual(plain(card._summary(card._items)), { level: "on", key: "lights_on", icon: "mdi:home-outline", status: "1 light on" });
  card.hass = { ...h, states: { ...h.states, "binary_sensor.door": { ...h.states["binary_sensor.door"], state: "on" } } };
  const s = card._summary(card._items);
  assert.equal(s.level, "warn");
  assert.equal(s.status, "1 open");
  card.hass = { ...h, states: { ...h.states, "light.ceiling": { ...h.states["light.ceiling"], state: "off" } } };
  assert.equal(card._summary(card._items).status, "All quiet");
});

test("Room cards: `hide_status` drops the status pill of the listed kinds only", () => {
  const h = kitchen();
  const dark = { ...h, states: { ...h.states, "light.ceiling": { ...h.states["light.ceiling"], state: "off" } } };
  const card = room({ hide_status: ["quiet"] }, dark);
  assert.equal(card._summary(card._items).key, "quiet");
  assert.equal(card._statusShown(card._summary(card._items)), false);
  // A light on is not listed: its status shows.
  card.hass = h;
  assert.equal(card._statusShown(card._summary(card._items)), true);
  // A reading out of range is named after its issue: too_cold / too_hot, too_dry / too_humid…
  const key = (kind, band) => card._summary({ ...card._items, worst: { sev: "warn", kind, band }, env: [] }).key;
  assert.equal(key("temperature", 0), "too_cold");
  assert.equal(key("temperature", 3), "too_hot");
  assert.equal(key("humidity", 3), "too_humid");
  assert.equal(key("co2", 3), "high_co2");
  // A single kind may be given without a list; by default every status shows.
  const one = room({ hide_status: "lights_on" }, h);
  assert.equal(one._statusShown(one._summary(one._items)), false);
  const plainCard = room({}, dark);
  assert.equal(plainCard._statusShown(plainCard._summary(plainCard._items)), true);
  // An alert always shows, even listed: a jammed lock, a reading at alert level.
  const alerts = room({ hide_status: ["lock_jammed", "high_co2"] }, h);
  assert.equal(alerts._statusShown({ level: "alert", key: "lock_jammed" }), true);
  assert.equal(alerts._statusShown({ level: "alert", key: "high_co2" }), true);
  assert.equal(alerts._statusShown({ level: "warn", key: "high_co2" }), false);
  // The mini card paints no status pill for a listed kind, and keeps it otherwise.
  const mini = new rc.cards["room-mini-card"]();
  let painted;
  mini._paintMini = (p) => {
    painted = p;
  };
  mini.setConfig({ area: "kitchen", language: "en", hide_status: ["quiet"] });
  mini.hass = dark;
  assert.equal(painted.hideStatus, true);
  mini.hass = h;
  assert.equal(painted.hideStatus, false);
});

test("Room card: `icon` sets the badge whatever the area says, an alert keeps its own icon (#132)", () => {
  const h = kitchen();
  const card = room({ icon: "mdi:desk" }, h);
  assert.equal(card._summary(card._items).icon, "mdi:desk");
  // Without an area (include only), the config's icon too.
  const loose = room({ area: undefined, include: ["light.ceiling"], icon: "mdi:desk", title: "Office" }, h);
  assert.equal(loose._summary(loose._items).icon, "mdi:desk");
  card.hass = { ...h, states: { ...h.states, "binary_sensor.door": { ...h.states["binary_sensor.door"], state: "on" } } };
  assert.equal(card._summary(card._items).icon, "mdi:home-alert-outline");
});

test("Room card: `picture` puts a photo in the banner instead of the scene, `area` the area's own (#131)", () => {
  const h = kitchen();
  h.areas.kitchen = { ...h.areas.kitchen, picture: "/api/image/serve/abc/512x512" };
  const parts = (config, hh = h) => {
    const card = room(config, hh);
    return card._bannerParts();
  };
  const plainScene = parts({});
  assert.match(plainScene.art, /rc-scene/);
  const url = parts({ picture: "/local/rooms/kitchen.jpg", picture_position: "center 30%" });
  assert.match(url.cls, /\bphoto\b/);
  assert.match(url.cls, /\bnight\b/, "the night look keeps the title readable");
  assert.doesNotMatch(url.art, /rc-scene/);
  assert.match(url.art, /background-image:url\(&quot;\/local\/rooms\/kitchen\.jpg&quot;\);background-position:center 30%/);
  assert.match(parts({ picture: "area" }).art, /\/api\/image\/serve\/abc\/512x512/);
  // By night, `picture_night`.
  const night = parts({ picture: "/local/day.jpg", picture_night: "/local/night.jpg", illustration_theme: "night" });
  assert.match(night.art, /night\.jpg/);
  // A quote cannot leave the url(), a position cannot inject a declaration.
  const evil = parts({ picture: '/local/a.jpg");color:red;("', picture_position: "center; color: red" });
  assert.match(evil.art, /url\(&quot;\/local\/a\.jpg%22\);color:red;\(%22&quot;\)"/, "the quotes stay encoded, inside the url()");
  assert.doesNotMatch(evil.art, /background-position/);
  // `area` with no picture on the area: the drawn scene.
  delete h.areas.kitchen.picture;
  assert.match(parts({ picture: "area" }).art, /rc-scene/);
});

test("Room card: header chips count the lights on and the room's power draw", () => {
  const card = room({});
  const chips = card._chips(card._items);
  assert.match(chips, /mdi:lightbulb.*<span>1<\/span>/);
  assert.match(chips, /mdi:flash.*12 W/);
});

test("Room card: `sections` picks and orders the sections, `show_environment: false` drops the readings", () => {
  const card = room({ sections: ["sensors", "lights", "nope", "lights"], show_environment: false });
  assert.deepEqual(Object.keys(card._kids), ["sensors", "lights"]);
});

test("Room card: each `include` entity goes to the section of its kind", () => {
  const h = kitchen();
  const st = (entity_id, state, attributes) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  h.states["light.porch"] = st("light.porch", "off", { friendly_name: "Porch" });
  h.states["switch.hall_light"] = st("switch.hall_light", "off", { friendly_name: "Hall light" });
  h.states["switch.pump"] = st("switch.pump", "off", { friendly_name: "Pump" });
  h.states["binary_sensor.gate"] = st("binary_sensor.gate", "off", { friendly_name: "Gate" });
  h.states["sensor.temp"] = st("sensor.temp", "20", { device_class: "temperature", unit_of_measurement: "°C" });
  const card = room({ include: ["light.porch", "switch.hall_light", { entity: "switch.pump", name: "Pond" }, "binary_sensor.gate", "sensor.temp"] }, h);
  const inc = (k) => plain(card._kids[k]._config.include);
  assert.deepEqual(inc("lights"), ["light.porch", "switch.hall_light"]);
  assert.deepEqual(inc("plugs"), [{ entity: "switch.pump", name: "Pond" }]);
  assert.deepEqual(inc("sensors"), ["binary_sensor.gate"]);
  assert.deepEqual(inc("environment"), ["sensor.temp"]);
  assert.ok(ids(card._items.plugs).includes("switch.pump"));
});

test("Room card: `exclude` reaches every section, and the editor lists what the sections find", () => {
  const card = room({ exclude: ["light.ceiling"] });
  assert.deepEqual(ids(card._items.lights), []);
  const probe = new rc.cards["room-card"]();
  probe._hass = kitchen();
  probe._config = { ...rc.cards["room-card"].defaults, area: "kitchen", language: "en" };
  assert.deepEqual(
    Array.from(probe._entries(), (e) => e.entity),
    ["light.ceiling", "switch.coffee_plug", "binary_sensor.door", "sensor.coffee_power"],
  );
});

test("Room card: a section with no area and nothing included is left out", () => {
  const h = kitchen();
  const card = new rc.cards["room-card"]();
  card.setConfig({ include: ["light.ceiling"], language: "en" });
  card.hass = h;
  assert.deepEqual(Object.keys(card._kids), ["lights"]);
});

test("Room card: `embedded` leaves the header and the empty text to the card around it, the sections as they are", () => {
  const card = room({ embedded: true });
  assert.equal(card.hasAttribute("embedded"), true);
  assert.equal(card._illustrated(), false);
  assert.deepEqual(Object.keys(card._kids), Object.keys(room({})._kids));
  assert.match(rc.cards["room-card"].styles, /:host\(\[embedded\]\) ha-card > \.head \{ display: none; \}/);
  // On its own, the card keeps its banner.
  assert.equal(room({})._illustrated(), true);
  const empty = { hidden: false, textContent: "" };
  const place = (config) => {
    const c = room(config);
    const secs = { children: [], replaceChildren() {} };
    c.shadowRoot.querySelector = (q) => ({ ".env": { hidden: false, replaceChildren() {} }, ".secs": secs, ".empty": empty })[q] || null;
    c._kids = {};
    c._place();
    return empty.hidden;
  };
  assert.equal(place({}), false);
  assert.equal(place({ embedded: true }), true);
});

test("Room card: `embedded` keeps the room's level on the card, the control sections take their colour from it", () => {
  const h = kitchen();
  const open = { ...h, states: { ...h.states, "binary_sensor.door": { ...h.states["binary_sensor.door"], state: "on" } } };
  const level = (hass) => {
    const card = room({ embedded: true });
    const node = { className: "" };
    card.shadowRoot.querySelector = (q) => (q === "ha-card" ? node : null);
    card._sig = null;
    card.hass = hass;
    return node.className;
  };
  assert.equal(level(h), "lvl-on");
  assert.equal(level(open), "lvl-warn");
});

test("Room card: the embedded cards are built again only when the config or the registries change", () => {
  const h = kitchen();
  const card = room({}, h);
  const kids = card._kids;
  card.hass = { ...h, states: { ...h.states } };
  assert.equal(card._kids, kids);
  card.setConfig({ area: "kitchen", language: "en", columns: 3 });
  assert.notEqual(card._kids, kids);
  assert.equal(card._kids.lights._config.columns, 3);
});

test("Room mini card: readings, then a pill for the lights on, the plugs on and someone there", () => {
  const h = kitchen();
  h.states["binary_sensor.motion"] = { entity_id: "binary_sensor.motion", state: "on", attributes: { device_class: "occupancy", friendly_name: "Motion" }, last_changed: "2026-01-01T00:00:00Z" };
  h.entities["binary_sensor.motion"] = { area_id: "kitchen" };
  const card = new rc.cards["room-mini-card"]();
  let painted;
  card._paintMini = (p) => {
    painted = p;
  };
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = h;
  assert.match(painted.chips, /data-id="light.ceiling"/);
  assert.match(painted.chips, /data-id="sensor.coffee_power"[^>]*>.*12 W/s);
  assert.match(painted.chips, /data-id="binary_sensor.motion"/);
});

test("Room cards: an included power sensor is counted, not shown as a tile; the editor can exclude the meters (#176)", () => {
  const h = kitchen();
  h.entities["sensor.oven"] = { area_id: "living" };
  h.states["sensor.oven"] = { ...h.states["sensor.coffee_power"], entity_id: "sensor.oven", state: "80" };
  const card = room({ include: ["sensor.oven"] }, h);
  assert.equal(card._items.watts, 92);
  assert.ok(!ids(card._items.sensors).includes("sensor.oven"));
  // `power: plugs` does not count it: shown, as before.
  assert.ok(ids(room({ include: ["sensor.oven"], power: "plugs" }, h)._items.sensors).includes("sensor.oven"));
  const entries = Array.from(card._entries(), (e) => e.entity);
  assert.ok(entries.includes("sensor.oven") && entries.includes("sensor.coffee_power"));
});

test("Room cards: a hidden meter is not counted, as on the overview (#176)", () => {
  const h = kitchen();
  h.entities["sensor.coffee_power"] = { device_id: "d1", hidden: true };
  assert.equal(room({}, h)._items.watts, null);
});

test("Room cards: the power chip shows as soon as the draw reaches 1 W, whatever its rounding (#176)", () => {
  const h = kitchen();
  h.states["sensor.coffee_power"].state = "0.6";
  const card = room({}, h);
  const sig = () => JSON.stringify(card._sigOf(card._items, card._summary(card._items)));
  const before = sig();
  card.hass = { ...h, states: { ...h.states, "sensor.coffee_power": { ...h.states["sensor.coffee_power"], state: "1.2" } } };
  assert.equal(card._items.draw, true);
  assert.notEqual(sig(), before);
});

// #114: climate, covers, media and appliances of the room as control sections, and as indicators.
const busyKitchen = () => {
  const h = kitchen();
  const add = (id, state, attributes, extra = {}) => {
    h.states[id] = { entity_id: id, state, attributes, last_changed: "2026-01-01T00:00:00Z" };
    h.entities[id] = { area_id: "kitchen", ...extra };
  };
  add("climate.radiator", "heat", { friendly_name: "Kitchen Radiator", hvac_action: "heating", current_temperature: 19.6, temperature: 20, target_temp_step: 0.5, min_temp: 7, max_temp: 30 });
  add("cover.bay", "open", { friendly_name: "Bay", current_position: 40, supported_features: 15 });
  add("media_player.tv", "playing", { friendly_name: "TV", media_title: "News", supported_features: 16385 });
  add("sensor.dishwasher_operation_state", "run", { friendly_name: "Dishwasher Operation state" }, { device_id: "dw" });
  add("sensor.dishwasher_remaining_program_time", "42", { friendly_name: "Remaining", unit_of_measurement: "min" }, { device_id: "dw" });
  add("binary_sensor.smoke", "off", { friendly_name: "Smoke", device_class: "smoke" });
  h.devices = { ...(h.devices || {}), dw: { id: "dw", name: "Dishwasher", area_id: "kitchen" } };
  return h;
};

test("Room card: an appliance's machine state found by its translation key, a coffee machine by its name, and one included goes to Appliances", () => {
  const h = busyKitchen();
  const add = (id, state, attributes, extra = {}) => {
    h.states[id] = { entity_id: id, state, attributes, last_changed: "2026-01-01T00:00:00Z" };
    h.entities[id] = { ...extra };
  };
  // A renamed Home Connect operation state: only its translation key says what it is.
  add("sensor.washer_status_now", "run", { friendly_name: "Washer" }, { area_id: "kitchen", device_id: "wm", translation_key: "operation_state" });
  // A coffee machine whose state sensor ends with `_status`.
  add("sensor.bean_to_cup_status", "ready", { friendly_name: "Bean to cup" }, { device_id: "cm" });
  // An appliance of another room, included by hand.
  add("sensor.cellar_freezer_operation_state", "run", { friendly_name: "Freezer" }, { area_id: "cellar", device_id: "fz" });
  h.devices = { ...h.devices, wm: { id: "wm", name: "Washer", area_id: "kitchen" }, cm: { id: "cm", name: "Coffee machine", area_id: "kitchen" }, fz: { id: "fz", name: "Freezer", area_id: "cellar" } };
  const card = room({ include: ["sensor.cellar_freezer_operation_state"] }, h);
  assert.deepEqual(ids(card._items.controls.appliances).sort(), ["sensor.bean_to_cup_status", "sensor.cellar_freezer_operation_state", "sensor.dishwasher_operation_state", "sensor.washer_status_now"]);
  assert.equal(card._kids.sensors._config.include.length, 0);
  assert.equal(rc.cards["room-card"].includeMatch(h, "sensor.cellar_freezer_operation_state"), true);
});

test("Room card: the machine state wins over a status guessed from the device name, a select only as an appliance state", () => {
  const h = busyKitchen();
  const add = (id, state, extra) => {
    h.states[id] = { entity_id: id, state, attributes: { friendly_name: id }, last_changed: "2026-01-01T00:00:00Z" };
    h.entities[id] = { area_id: "kitchen", ...extra };
  };
  // Listed before the operation state, a water tank status of the same coffee machine.
  add("sensor.coffee_machine_water_tank_status", "ok", { device_id: "cm" });
  add("sensor.coffee_machine_operation_state", "ready", { device_id: "cm" });
  add("select.tv_input", "hdmi1", {});
  h.devices = { ...h.devices, cm: { id: "cm", name: "Coffee machine", area_id: "kitchen" } };
  const card = room({ include: ["select.tv_input"] }, h);
  const apps = ids(card._items.controls.appliances);
  assert.ok(apps.includes("sensor.coffee_machine_operation_state"));
  assert.ok(!apps.includes("sensor.coffee_machine_water_tank_status"));
  assert.equal(rc.cards["room-card"].includeMatch(h, "select.tv_input"), false);
  // A Steam account is no appliance: its status is no machine state.
  delete h.states["sensor.coffee_machine_operation_state"];
  delete h.entities["sensor.coffee_machine_operation_state"];
  h.devices = { ...h.devices, cm: { ...h.devices.cm, name: "Steam Deck" } };
  assert.ok(!ids(room({}, h)._items.controls.appliances).includes("sensor.coffee_machine_water_tank_status"));
});

test("Room card: climate, covers, media and appliances of the area as control sections (#114)", () => {
  const card = room({}, busyKitchen());
  const ctl = card._items.controls;
  assert.deepEqual(ids(ctl.climate), ["climate.radiator"]);
  assert.deepEqual(ids(ctl.covers), ["cover.bay"]);
  assert.deepEqual(ids(ctl.media), ["media_player.tv"]);
  assert.deepEqual(ids(ctl.appliances), ["sensor.dishwasher_operation_state"]);
  assert.equal(ctl.appliances[0].remaining, 42);
  assert.equal(card._kids.climate._config.title, "Climate");
  assert.equal(card._kids.custom, undefined); // nothing configured
  const html = card._kids.climate.shadowRoot.innerHTML;
  assert.match(html, /data-act="down"/);
  assert.match(html, /20°/);
  assert.match(card._kids.covers.shadowRoot.innerHTML, /data-act="open"[\s\S]*data-act="stop"[\s\S]*data-act="close"/);
  assert.match(card._kids.media.shadowRoot.innerHTML, /data-act="playpause"/);
});

test("Room card: the set temperature steps with − / +, sent once the taps pause", async () => {
  const h = busyKitchen();
  const calls = [];
  h.callService = (d, s, data) => calls.push([d, s, plain(data)]);
  const card = room({}, h);
  const sec = card._kids.climate;
  const item = sec._items[0];
  sec._step(item, 1);
  sec._step(item, 1);
  assert.equal(calls.length, 0);
  await new Promise((r) => setTimeout(r, 800));
  assert.deepEqual(calls, [["climate", "set_temperature", { entity_id: "climate.radiator", temperature: 21 }]]);
});

test("Room card: indicators for heating, covers open, playing, an appliance running, and the configured ones (#114)", () => {
  const h = busyKitchen();
  const card = room({ indicators: [{ entity: "binary_sensor.smoke", icon: "mdi:smoke-detector-variant", color: "red" }] }, h);
  let ind = plain(card._indicators(card._items));
  assert.deepEqual(ind.map((i) => i.cls), ["heat", "cover", "media", "run"]); // the smoke detector is clear
  assert.equal(ind[3].text, "42 min");
  h.states["binary_sensor.smoke"] = { ...h.states["binary_sensor.smoke"], state: "on" };
  card.hass = { ...h, states: { ...h.states } };
  ind = plain(card._indicators(card._items));
  assert.equal(ind.at(-1).id, "binary_sensor.smoke");
  assert.equal(ind.at(-1).style, "--ind:var(--rc-alert)");
  // auto_indicators: false keeps only the configured ones.
  const quiet = room({ auto_indicators: false, indicators: ["binary_sensor.smoke"] }, card._hass);
  assert.deepEqual(plain(quiet._indicators(quiet._items)).map((i) => i.id), ["binary_sensor.smoke"]);
});

test("Room card: indicator conditions — state, state_not, above / below; a colour cannot carry another declaration", () => {
  const st = (state) => ({ state, attributes: {} });
  assert.equal(rc.cards["room-card"].indicatorActive(st("on"), {}), true);
  assert.equal(rc.cards["room-card"].indicatorActive(st("off"), {}), false);
  assert.equal(rc.cards["room-card"].indicatorActive(st("programmed"), { state: ["programmed", "run"] }), true);
  assert.equal(rc.cards["room-card"].indicatorActive(st("idle"), { state_not: "idle" }), false);
  assert.equal(rc.cards["room-card"].indicatorActive(st("31"), { above: 30 }), true);
  assert.equal(rc.cards["room-card"].indicatorActive(st("x"), { below: 3 }), false);
  assert.equal(rc.cards["room-card"].indicatorColor("blue"), "var(--rc-info)");
  assert.equal(rc.cards["room-card"].indicatorColor("#ff0000"), "#ff0000");
  assert.equal(rc.cards["room-card"].indicatorColor("red;background:url(x)"), "");
});

test("Room mini card: the indicators follow the lights, plugs and presence pills (#114)", () => {
  const card = new rc.cards["room-mini-card"]();
  let painted;
  card._paintMini = (p) => {
    painted = p;
  };
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = busyKitchen();
  assert.match(painted.chips, /class="r pill heat" data-id="climate.radiator"/);
  assert.match(painted.chips, /class="r pill cover" data-id="cover.bay"[^>]*>.*<span>1<\/span>/s);
  assert.match(painted.chips, /class="r pill run" data-id="sensor.dishwasher_operation_state"[^>]*>.*42 min/s);
});

// #127: the room's locks as a section, lock / unlock at once, open the latch on a second tap.
const lockedKitchen = (state = "locked", attributes = {}) => {
  const h = kitchen();
  h.states["lock.front_door"] = { entity_id: "lock.front_door", state, attributes: { friendly_name: "Front door", supported_features: 1, ...attributes }, last_changed: "2026-01-01T00:00:00Z" };
  h.entities["lock.front_door"] = { area_id: "kitchen" };
  return h;
};

test("Room card: the area's locks as a section after the sensors, with lock / unlock / open (#127)", () => {
  const card = room({}, lockedKitchen());
  assert.deepEqual(ids(card._items.controls.locks), ["lock.front_door"]);
  assert.equal(card._kids.locks._config.title, "Locks");
  const html = card._kids.locks.shadowRoot.innerHTML;
  assert.match(html, /class="row locked"/);
  assert.match(html, /data-act="unlatch"[\s\S]*data-act="unlock"/);
  assert.match(html, /All locked/);
  assert.deepEqual(plain(card._indicators(card._items)), []);
  const open = room({}, lockedKitchen("unlocked"));
  assert.match(open._kids.locks.shadowRoot.innerHTML, /class="row unlocked"[\s\S]*data-act="lock"/);
  assert.match(open._kids.locks.shadowRoot.innerHTML, /1 unlocked/);
  assert.deepEqual(plain(open._indicators(open._items)).map((i) => i.cls), ["unlock"]);
  const jam = room({}, lockedKitchen("jammed"));
  assert.deepEqual(plain(jam._indicators(jam._items)).map((i) => i.cls), ["alert"]);
  // In motion: no button until it settles.
  assert.doesNotMatch(room({}, lockedKitchen("unlocking"))._kids.locks.shadowRoot.innerHTML, /data-act=/);
  // A jammed lock is an alert: its status shows even when `hide_status` lists it.
  const hidden = room({ hide_status: ["lock_jammed", "quiet"] }, lockedKitchen("jammed"));
  const sum = hidden._summary(hidden._items);
  assert.deepEqual([sum.level, sum.key], ["alert", "lock_jammed"]);
  assert.equal(hidden._statusShown(sum), true);
  // `include` routes a lock of another area to the section.
  assert.equal(rc.cards["room-card"].includeDomains.includes("lock"), true);
});

test("Room card: a lock unlocks at once, opens on a second tap, and asks for its code in its details (#127)", () => {
  const h = lockedKitchen();
  const calls = [];
  h.callService = (d, s, data) => calls.push([d, s, plain(data)]);
  const card = room({}, h);
  const sec = card._kids.locks;
  const item = sec._items[0];
  sec._act(item, "unlock");
  assert.deepEqual(calls, [["lock", "unlock", { entity_id: "lock.front_door" }]]);
  sec._act(item, "unlatch");
  assert.equal(calls.length, 1); // armed only
  assert.match(sec.shadowRoot.innerHTML, /class="cb arm" data-act="unlatch"/);
  sec._act(item, "unlatch");
  assert.deepEqual(calls.at(-1), ["lock", "open", { entity_id: "lock.front_door" }]);
  const hc = lockedKitchen("locked", { code_format: "^\\d{4}$" });
  hc.callService = (d, s, data) => calls.push([d, s, plain(data)]);
  const coded = room({}, hc);
  const n = calls.length;
  coded._kids.locks._act(coded._kids.locks._items[0], "unlock");
  assert.equal(calls.length, n);
});

test("Room card: custom_entities make a custom section with toggles and buttons", () => {
  const h = busyKitchen();
  h.states["input_boolean.guest"] = { entity_id: "input_boolean.guest", state: "off", attributes: { friendly_name: "Guest mode" } };
  h.states["script.coffee"] = { entity_id: "script.coffee", state: "off", attributes: { friendly_name: "Coffee" } };
  const card = room({ custom_entities: ["input_boolean.guest", "script.coffee"] }, h);
  assert.deepEqual(ids(card._items.controls.custom), ["input_boolean.guest", "script.coffee"]);
  const html = card._kids.custom.shadowRoot.innerHTML;
  assert.match(html, /data-act="toggle"/);
  assert.match(html, /data-act="press"/);
});

// #118: helpers and template entities in the sensors.
const helpersHass = () => {
  const h = kitchen();
  const st = (entity_id, state, attributes) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  h.states["input_boolean.entrydoor_hook"] = st("input_boolean.entrydoor_hook", "on", { friendly_name: "Entry door hook" });
  h.states["sensor.gate_status"] = st("sensor.gate_status", "Ajar", { friendly_name: "Gate status" });
  h.states["sensor.hall_temp"] = st("sensor.hall_temp", "20", { device_class: "temperature", unit_of_measurement: "°C" });
  h.states["sensor.tv_power"] = st("sensor.tv_power", "80", { device_class: "power", unit_of_measurement: "W" });
  h.states["sensor.hidden_status"] = st("sensor.hidden_status", "On", {});
  h.entities["sensor.hidden_status"] = { hidden: true };
  return h;
};
// The entities a card's editor offers in `include`.
const offered = (tag, hass) => {
  const editor = new (rc.customElements.get(`${tag}-editor`))();
  editor.appendChild = () => {};
  editor.setConfig({ area: "kitchen" });
  editor.hass = hass;
  const field = [...editor._form.schema].flatMap((f) => (f.schema ? [...f.schema] : [f])).find((f) => f.name === "include");
  return field ? [...field.selector.entity.include_entities] : [];
};

test("the editors offer helpers and text sensors in `include`, not measured values nor hidden entities (#118)", () => {
  const h = helpersHass();
  const sensors = offered("room-sensors-card", h);
  assert.ok(sensors.includes("input_boolean.entrydoor_hook") && sensors.includes("sensor.gate_status"));
  for (const id of ["sensor.hall_temp", "sensor.tv_power", "sensor.hidden_status"]) assert.ok(!sensors.includes(id), id);
  const roomOffer = offered("room-card", h);
  for (const id of ["input_boolean.entrydoor_hook", "sensor.gate_status", "sensor.hall_temp"]) assert.ok(roomOffer.includes(id), id);
  assert.ok(roomOffer.includes("sensor.tv_power"));
  assert.ok(!roomOffer.includes("sensor.hidden_status"));
});

test("Room cards: the editors offer `hide_status` as a list of the card's statuses, in the card's language", () => {
  let offered;
  for (const tag of ["room-card", "room-mini-card"]) {
    const editor = new (rc.customElements.get(`${tag}-editor`))();
    editor.appendChild = () => {};
    editor.setConfig({ area: "kitchen", language: "fr" });
    editor.hass = kitchen();
    const field = [...editor._form.schema].flatMap((f) => (f.schema ? [...f.schema] : [f])).find((f) => f.name === "hide_status");
    assert.ok(field, tag);
    const options = plain(field.selector.select.options);
    assert.equal(field.selector.select.multiple, true);
    assert.deepEqual(options.slice(0, 2), [
      { value: "quiet", label: "Tout est calme" },
      { value: "lights_on", label: "Lumières allumées" },
    ]);
    assert.ok(options.some((o) => o.value === "too_cold" && o.label === "Trop froid"), tag);
    assert.ok(!options.some((o) => o.value === "lock_jammed"), tag);
    offered = options.map((o) => o.value);
  }
  // Every status the card can name below the alert level is offered by the editor.
  const card = room({});
  const offeredKeys = new Set(offered);
  for (const key of ["quiet", "lights_on", "occupied", "open"]) assert.ok(offeredKeys.has(key), key);
  for (const [kind, band] of [["temperature", 0], ["temperature", 3], ["humidity", 0], ["humidity", 3], ["co2", 3], ["pm25", 3], ["voc", 3], ["aqi", 3], ["noise", 3]]) {
    assert.ok(offeredKeys.has(card._summary({ ...card._items, worst: { sev: "warn", kind, band }, env: [] }).key), kind);
  }
});

test("Room card: an included boolean or text sensor goes to Sensors, a reading to the environment line (#118)", () => {
  const card = room({ include: ["input_boolean.entrydoor_hook", "sensor.gate_status", "sensor.hall_temp"] }, helpersHass());
  assert.deepEqual(plain(card._kids.sensors._config.include), ["input_boolean.entrydoor_hook", "sensor.gate_status"]);
  assert.deepEqual(plain(card._kids.environment._config.include), ["sensor.hall_temp"]);
  const items = card._kids.sensors._collect();
  const hook = items.find((i) => i.id === "input_boolean.entrydoor_hook");
  const gate = items.find((i) => i.id === "sensor.gate_status");
  // The boolean reads as an opening (on = open); the text sensor shows its state, with a neutral icon, never open.
  assert.equal(hook.on, true);
  assert.equal(hook.state, "Open");
  assert.equal(gate.on, false);
  assert.equal(gate.state, "Ajar");
  assert.equal(gate.icon, "mdi:information-outline");
});

test("Room card: a reading that reports its device class late moves to the environment line (#118)", () => {
  const h = helpersHass();
  const temp = h.states["sensor.hall_temp"];
  h.states["sensor.hall_temp"] = { ...temp, state: "unavailable", attributes: {} };
  const card = room({ include: ["sensor.hall_temp"] }, h);
  assert.deepEqual(plain(card._kids.sensors._config.include), ["sensor.hall_temp"]);
  // Loaded: same registries, a new state with its device class.
  card.hass = { ...h, states: { ...h.states, "sensor.hall_temp": temp } };
  assert.deepEqual(plain(card._kids.sensors._config.include), []);
  assert.deepEqual(plain(card._kids.environment._config.include), ["sensor.hall_temp"]);
});

test("Sensors card: an included text sensor never warns, unknown or not, nor counts as an opening (#118)", () => {
  const h = helpersHass();
  h.states["sensor.gate_status"] = { ...h.states["sensor.gate_status"], state: "unknown" };
  const card = new rc.cards["room-sensors-card"]();
  card.setConfig({ include: ["sensor.gate_status"], language: "en" });
  card.hass = h;
  const sum = card._summary(card._collect());
  assert.equal(sum.level, "ok");
  assert.equal(sum.status, "All quiet");
  // With the room's door (closed) as well: all closed, still no warning.
  const both = new rc.cards["room-sensors-card"]();
  both.setConfig({ area: "kitchen", include: ["sensor.gate_status"], language: "en" });
  both.hass = h;
  const s2 = both._summary(both._collect());
  assert.equal(s2.level, "ok");
  assert.equal(s2.status, "All closed");
});

test("Room card: each lock row shows the drawn lock of ha-smartlock-card for its family and state (#127)", () => {
  const h = lockedKitchen("unlocked");
  h.devices = { ...(h.devices || {}), nuki: { id: "nuki", manufacturer: "Nuki", model: "Smart Lock 4.0" } };
  h.entities["lock.front_door"].device_id = "nuki";
  const html = room({}, h)._kids.locks.shadowRoot.innerHTML;
  assert.match(html, /class="ic pic"><img src="data:image\/svg\+xml,/);
  // A configured icon replaces the picture (a lock of another area brought in by `include`).
  const other = lockedKitchen();
  other.entities["lock.front_door"].area_id = "hall";
  const iconed = room({ include: [{ entity: "lock.front_door", icon: "mdi:door" }] }, other);
  assert.deepEqual(ids(iconed._items.controls.locks), ["lock.front_door"]);
  assert.doesNotMatch(iconed._kids.locks.shadowRoot.innerHTML, /class="ic pic"/);
});

test("Room card: a jammed lock turns the room's status red (#127)", () => {
  const sum = (card) => plain(card._summary(card._items));
  assert.deepEqual(sum(room({}, lockedKitchen())), sum(room({}))); // a locked lock changes nothing
  const jam = sum(room({}, lockedKitchen("jammed")));
  assert.deepEqual([jam.level, jam.status], ["alert", "Lock jammed"]);
});

test("Room card: another button or the card leaving the page disarms the latch; confirm_unlock asks twice (#127)", () => {
  const h = lockedKitchen();
  const calls = [];
  h.callService = (d, s, data) => calls.push([d, s, plain(data)]);
  const sec = room({}, h)._kids.locks;
  const item = () => sec._items[0];
  sec._act(item(), "unlatch");
  assert.match(sec.shadowRoot.innerHTML, /class="cb arm"/);
  sec._act(item(), "unlock");
  assert.deepEqual(calls.at(-1), ["lock", "unlock", { entity_id: "lock.front_door" }]);
  assert.doesNotMatch(sec.shadowRoot.innerHTML, /class="cb arm"/); // redrawn at once
  sec._act(item(), "unlatch");
  sec.disconnectedCallback();
  assert.equal(sec._arm, null);
  const n = calls.length;
  sec._act(item(), "unlatch");
  assert.equal(calls.length, n); // two taps again
  // confirm_unlock: unlocking is armed first, locking is not.
  const guarded = room({ confirm_unlock: true }, h)._kids.locks;
  guarded._act(guarded._items[0], "unlock");
  assert.equal(calls.length, n);
  assert.match(guarded.shadowRoot.innerHTML, /class="cb arm" data-act="unlock"/);
  guarded._act(guarded._items[0], "unlock");
  assert.deepEqual(calls.at(-1), ["lock", "unlock", { entity_id: "lock.front_door" }]);
});

test("Room card: a lock's picture is built once per model and state (#127)", () => {
  const h = lockedKitchen();
  const sec = room({}, h)._kids.locks;
  const first = sec._items[0].picture;
  sec.hass = { ...h, states: { ...h.states } };
  assert.equal(sec._items[0].picture, first);
});

// #137: the banner draws the room's roller shutter at its position and its heating or cooling.
test("Room card: the banner's shutter follows the covers' mean position, its heating the climate (#137)", () => {
  const h = busyKitchen();
  const scene = (config = {}, hass = h) => plain(room(config, hass)._sceneState());
  assert.deepEqual(scene().shutter, { pos: 40, moving: false });
  assert.deepEqual(scene().climate, { action: "heat", cool: false });
  // A second shutter, closing and reporting no position (taken as open, 100): the mean, moving.
  h.states["cover.side"] = { entity_id: "cover.side", state: "closing", attributes: { friendly_name: "Side", device_class: "shutter" } };
  h.entities["cover.side"] = { area_id: "kitchen" };
  assert.deepEqual(scene().shutter, { pos: 70, moving: true });
  // illustration_cover picks the one to draw; a garage door is never the window's shutter.
  assert.deepEqual(scene({ illustration_cover: "cover.bay" }).shutter, { pos: 40, moving: false });
  // … the room's own shutters when that cover is missing.
  assert.deepEqual(scene({ illustration_cover: "cover.gone" }).shutter, { pos: 70, moving: true });
  // … and when it is not a cover at all (a switch's `on` read as a position would draw a shutter).
  h.states["switch.fan"] = { entity_id: "switch.fan", state: "on", attributes: {} };
  assert.deepEqual(scene({ illustration_cover: "switch.fan" }).shutter, { pos: 70, moving: true });
  h.states["cover.side"].attributes.device_class = "garage";
  assert.deepEqual(scene().shutter, { pos: 40, moving: false });
  // A heat pump (it can cool) cooling: the split unit.
  h.states["climate.radiator"].attributes = { ...h.states["climate.radiator"].attributes, hvac_action: "cooling", hvac_modes: ["off", "heat", "cool"] };
  assert.deepEqual(scene().climate, { action: "cool", cool: true });
  // An A/C announcing only heat, dry and fan (no cool mode): still the split unit, idle.
  h.states["climate.radiator"].attributes = { ...h.states["climate.radiator"].attributes, hvac_action: "idle", hvac_modes: ["off", "heat", "dry", "fan_only"] };
  assert.deepEqual(scene().climate, { action: "idle", cool: true });
  // The Covers and Climate sections left out: their parts leave the picture, as the window and the plug do.
  const only = scene({ sections: ["lights"] });
  assert.equal(only.shutter, null);
  assert.equal(only.climate, null);
  // No cover nor climate: nothing drawn.
  const empty = scene({}, kitchen());
  assert.equal(empty.shutter, null);
  assert.equal(empty.climate, null);
});

// #140: a room with no window (an entrance hall) can leave the window out of its picture.
test("Room card: `illustration_window: false` leaves the window and its shutter out of the banner (#140)", () => {
  const h = busyKitchen();
  const scene = (config = {}) => plain(room(config, h)._sceneState());
  assert.equal(scene().windowless, false);
  assert.deepEqual(scene().shutter, { pos: 40, moving: false });
  const bare = scene({ illustration_window: false, illustration_cover: "cover.bay" });
  assert.equal(bare.windowless, true);
  assert.equal(bare.shutter, null);
  // The heating stays.
  assert.deepEqual(bare.climate, { action: "heat", cool: false });
  assert.doesNotMatch(room({ illustration_window: false }, h).shadowRoot.innerHTML, /sc-shutter/);
});

test("Room cards: the power draw counts the meters of the room that are on no plug (#176)", () => {
  const h = kitchen();
  h.states["switch.coffee_plug"].state = "off";
  h.entities["sensor.oven"] = { area_id: "kitchen" };
  h.states["sensor.oven"] = { ...h.states["sensor.coffee_power"], entity_id: "sensor.oven", state: "80" };
  const all = room({}, h);
  assert.equal(all._items.watts, 92);
  assert.equal(all._items.meter, "sensor.oven");
  assert.match(all._chips(all._items), /mdi:flash.*92 W/);
  assert.equal(room({ exclude: ["sensor.oven"] }, h)._items.watts, 12);
  // `power: plugs`: the plugs on only, their draw on the plugs chip.
  const plugs = room({ power: "plugs" }, h);
  assert.equal(plugs._items.watts, null);
  assert.doesNotMatch(plugs._chips(plugs._items), /mdi:flash|mdi:power-socket-fr/);
  h.states["switch.coffee_plug"].state = "on";
  const on = room({ power: "plugs" }, h);
  assert.match(on._chips(on._items), /mdi:power-socket-fr.*12 W/);
});

test("Room cards: under 1 W no power chip, the plugs on are counted instead (#176)", () => {
  const h = kitchen();
  h.states["sensor.coffee_power"].state = "0.4";
  const card = room({}, h);
  assert.doesNotMatch(card._chips(card._items), /mdi:flash/);
  assert.match(card._chips(card._items), /mdi:power-socket-fr"><\/ha-icon><span>1</);
});

test("Room cards: a plug included without an area brings its own meter to the power draw (#176)", () => {
  const card = room({ area: undefined, title: "Office", include: ["switch.coffee_plug"] });
  assert.equal(card._items.watts, 12);
  assert.equal(room({ area: undefined, title: "Office", include: ["switch.coffee_plug"], exclude: ["sensor.coffee_power"] })._items.watts, null);
});

test("Lights and Room cards: `light_navigation_path` opens a dashboard on a tap, the icon still toggles (#178)", () => {
  const taps = (path) => {
    const calls = [];
    const h = { ...kitchen(), callService: (...a) => calls.push(a.slice(0, 2).join(".")) };
    const lights = room({ light_navigation_path: path }, h)._kids.lights;
    let press;
    lights._bindPress = (_el, handlers) => {
      press = handlers;
    };
    const el = { dataset: { id: "light.ceiling" }, dispatchEvent: (ev) => calls.push(ev.detail.config.tap_action.navigation_path) };
    lights._bindTile(el, lights._items.find((i) => i.id === "light.ceiling"));
    press.onTap({ target: { closest: () => null } });
    press.onTap({ target: { closest: (s) => (s === ".ic" ? {} : null) } });
    press.onTap({ key: "Enter", target: { closest: () => null } });
    press.onTap({ key: " ", target: { closest: () => null } });
    return calls;
  };
  const toggle = "homeassistant.toggle";
  assert.deepEqual(taps("/light"), ["/light", toggle, "/light", toggle]);
  assert.deepEqual(taps({ "light.ceiling": "/lights/ceiling" }), ["/lights/ceiling", toggle, "/lights/ceiling", toggle]);
  assert.deepEqual(taps({ "light.other": "/lights/other" }), [toggle, toggle, toggle, toggle]);
  assert.deepEqual(taps(undefined), [toggle, toggle, toggle, toggle]);
});

// #193: a garage shows its garage door in place of the window.
test("Room card: a garage's door takes the window's place in the banner (#193)", () => {
  const h = kitchen();
  const add = (id, device_class, state, attributes = {}) => {
    h.states[id] = { entity_id: id, state, attributes: { friendly_name: id, device_class, ...attributes } };
    h.entities[id] = { area_id: "kitchen" };
  };
  const card = (config = {}) => room({ room_type: "garage", ...config }, h);
  const opening = (config) => {
    const { windowless, garage, shutter } = plain(card(config)._sceneState());
    return { windowless, garage, shutter };
  };
  const window = { windowless: false, garage: null, shutter: null };
  const none = { windowless: true, garage: null, shutter: null };
  const door = (pos, moving = false) => ({ windowless: false, garage: { pos, moving }, shutter: null });
  // No garage door in the room: its window stays, unless asked for (drawn closed, unknown).
  assert.deepEqual(opening(), window);
  assert.deepEqual(opening({ illustration_opening: "garage_door" }), door(null));
  // A sensor alone: open or closed.
  add("binary_sensor.garage", "garage_door", "on");
  assert.deepEqual(opening(), door(100));
  h.states["binary_sensor.garage"].state = "off";
  assert.deepEqual(opening(), door(0));
  // A cover first: its position, moving; the sensor again when it is unavailable.
  add("cover.garage", "garage", "opening", { current_position: 45 });
  assert.deepEqual(opening(), door(45, true));
  h.states["cover.garage"].state = "unavailable";
  assert.deepEqual(opening(), door(0));
  h.states["cover.garage"] = { ...h.states["cover.garage"], state: "closed", attributes: { device_class: "garage" } };
  assert.deepEqual(opening(), door(0));
  // Several: the most open, or the one picked.
  add("cover.second", "garage", "open", { current_position: 80 });
  assert.deepEqual(opening(), door(80));
  assert.deepEqual(opening({ illustration_cover: "cover.garage" }), door(0));
  // The options.
  assert.deepEqual(opening({ illustration_opening: "window" }), window);
  assert.deepEqual(opening({ illustration_opening: "none" }), none);
  assert.deepEqual(opening({ illustration_window: false }), none);
  assert.deepEqual(opening({ illustration_window: false, illustration_opening: "garage_door" }), door(80));
  // Another room type keeps its window.
  assert.deepEqual(opening({ room_type: "kitchen" }), window);
  // The drawing: the door, no window; the leaf gone when fully open.
  const html = card()._bannerParts().art;
  assert.match(html, /sc-garage.*translate\(0 -48\)/s);
  assert.doesNotMatch(html, /sc-window/);
  h.states["cover.second"].attributes.current_position = 100;
  assert.doesNotMatch(card()._bannerParts().art, /sc-gdoor/);
});

test("Room card: a garage door open by its cover alone counts in the status pill (#193)", () => {
  const h = kitchen();
  const add = (id, device_class, state) => {
    h.states[id] = { entity_id: id, state, attributes: { friendly_name: id, device_class } };
    h.entities[id] = { area_id: "kitchen" };
  };
  const summary = (config = {}) => {
    const card = room(config, h);
    const { level, key, status } = card._summary(card._items);
    return `${level} ${key} ${status}`;
  };
  add("cover.garage", "garage", "closed");
  assert.equal(summary(), "on lights_on 1 light on");
  for (const state of ["open", "opening", "closing"]) {
    h.states["cover.garage"].state = state;
    assert.equal(summary(), "warn open 1 open");
  }
  // With another opening, both count; a shutter or a door that does not report never does.
  h.states["binary_sensor.door"].state = "on";
  assert.equal(summary(), "warn open 2 open");
  h.states["binary_sensor.door"].state = "off";
  h.states["cover.garage"].state = "unavailable";
  add("cover.shutter", "shutter", "open");
  assert.equal(summary(), "on lights_on 1 light on");
  // A door with its sensor too counts once.
  h.states["cover.garage"].state = "open";
  add("binary_sensor.garage", "garage_door", "on");
  assert.equal(summary(), "warn open 1 open");
  // Left out of the card: not counted.
  assert.equal(summary({ exclude: ["cover.garage", "binary_sensor.garage"] }), "on lights_on 1 light on");
});

test("Room card and mini card: `thresholds` set the comfort limits of the readings, and the status (#208)", () => {
  const h = kitchen();
  const st = (id, state, attributes) => ({ entity_id: id, state, attributes, last_changed: new Date().toISOString() });
  h.states["sensor.cellar_humidity"] = st("sensor.cellar_humidity", "77.6", { device_class: "humidity", unit_of_measurement: "%" });
  for (const tag of ["room-card", "room-mini-card"]) {
    const sev = (config) => {
      const card = new rc.cards[tag]();
      card.setConfig({ area: "kitchen", language: "en", include: ["sensor.cellar_humidity"], ...config });
      card.hass = h;
      const { sev: level } = [...(card._items.env || card._items.environment)].find((i) => i.id === "sensor.cellar_humidity");
      return level;
    };
    assert.equal(sev({}), "alert", tag);
    assert.equal(sev({ thresholds: { humidity: [30, 40, 70, 80] } }), "warn", tag);
    assert.equal(sev({ thresholds: { humidity: [30, 40, 80, 90] } }), "ok", tag);
  }
});
