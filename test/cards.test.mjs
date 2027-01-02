import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const rc = load();
const { cards } = rc;
// Arrays made inside the sandbox belong to another realm: copy them for deepStrictEqual.
const ids = (list) => [...list].map((x) => (typeof x === "string" ? x : x.id));

// A tile stand-in recording its listeners, to fire pointer events by hand.
const fakeTile = () => {
  const on = {};
  return {
    on,
    classList: { add() {}, remove() {} },
    setPointerCapture() {},
    addEventListener(type, fn) {
      on[type] = fn;
    },
    fire(type, ev = {}) {
      on[type]?.({ button: 0, clientX: 0, clientY: 0, preventDefault() {}, ...ev });
    },
  };
};

// A plugs card with one bound tile; `renders` counts the renders after setup.
const pressSetup = () => {
  const card = new cards["room-switch-card"]();
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  const t = { card, tile: fakeTile(), calls: [], renders: 0 };
  card._render = () => t.renders++;
  card._bindPress(t.tile, { onTap: () => t.calls.push("tap"), onHold: () => t.calls.push("hold") });
  return t;
};

test("no rewrite under a press anywhere in the card, rendered once released; focus kept for the keyboard only", async () => {
  const card = new cards["room-switch-card"]();
  const on = {};
  let tiles = [];
  card.attachShadow = () => {
    card.shadowRoot = { ...fakeNode(), addEventListener: (type, fn) => (on[type] = fn), querySelectorAll: (s) => (s === ".tile" ? tiles : []) };
    return card.shadowRoot;
  };
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  let renders = 0;
  card._render = () => renders++;
  // A press on the header button (not a tile): an update is held, then rendered once released.
  on.pointerdown({ button: 0 });
  card.hass = makeHass();
  assert.equal(renders, 0, "no rewrite under the pointer");
  rc.window.fire("pointerup", {});
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(renders, 1);
  assert.equal(card._pressing, false);
  // Detached mid-press: the next update renders.
  on.pointerdown({ button: 0 });
  card.disconnectedCallback();
  card.hass = makeHass();
  assert.equal(renders, 2);
  // The focus goes back to the tile after a rewrite for the keyboard only.
  delete card._render;
  const id = card._items[0].id;
  let focused = 0;
  tiles = [{ ...fakeTile(), dataset: { id }, focus: () => focused++ }];
  card.shadowRoot.activeElement = { dataset: { id } };
  on.pointerdown({ button: 0 });
  card._pressing = false;
  card._sig = null;
  card._render();
  assert.equal(focused, 0, "pointer: no focus put back");
  on.keydown({ key: " " });
  card._sig = null;
  card._render();
  assert.equal(focused, 1, "keyboard: focus kept");
});

test("an update during a press does not re-render, so the tap toggles instead of opening more-info", async () => {
  const t = pressSetup();
  const { card, tile, calls } = t;
  tile.fire("pointerdown");
  card.hass = makeHass(); // power sensor tick in the middle of the press
  assert.equal(t.renders, 0, "render deferred while pressing");
  tile.fire("pointerup");
  assert.deepEqual(calls, ["tap"]);
  assert.equal(t.renders, 1, "deferred update rendered after the press");

  await new Promise((r) => setTimeout(r, rc.RC_HOLD_MS + 50));
  assert.deepEqual(calls, ["tap"], "no hold fired after the tap");
  card.hass = makeHass();
  assert.equal(t.renders, 2, "renders normally again");
});

test("a hold still opens more-info and releases the render lock", async () => {
  const t = pressSetup();
  const { card, tile, calls } = t;
  tile.fire("pointerdown");
  card.hass = makeHass();
  await new Promise((r) => setTimeout(r, rc.RC_HOLD_MS + 50));
  assert.deepEqual(calls, ["hold"]);
  assert.equal(t.renders, 1);
  assert.equal(card._pressing, false);
});

test("a card detached mid-press never fires its hold", async () => {
  const t = pressSetup();
  const { card, tile, calls } = t;
  tile.fire("pointerdown");
  card.isConnected = false; // the card leaves the document before the hold delay
  await new Promise((r) => setTimeout(r, rc.RC_HOLD_MS + 50));
  assert.deepEqual(calls, []);
});

test("room discovery is cached on the registries, not on hass.states", () => {
  const card = new cards["room-switch-card"]();
  card.setConfig({ area: "kitchen" });
  const h = makeHass();
  card.hass = h;
  const first = card._areaIds();
  card.hass = { ...h, states: { ...h.states } }; // a state change: same registries
  assert.equal(card._areaIds(), first);
  card.hass = { ...h, entities: { ...h.entities } }; // registry change
  assert.notEqual(card._areaIds(), first);
  assert.deepEqual(ids(card._items), ["switch.coffee_plug"]);
});

test("the Overview counts what the sensors card shows (diagnostic door sensors included)", () => {
  const sensors = new cards["room-sensors-card"]();
  sensors.setConfig({ area: "kitchen" });
  sensors.hass = makeHass();
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults };
  overview._hass = makeHass();
  const [room] = overview._collect();
  assert.deepEqual(ids(room.sensors).sort(), ids(sensors._items).sort());
  assert.ok(ids(room.sensors).includes("binary_sensor.diag_door"));
  assert.equal(room.open, 1); // the diagnostic door sensor is open
  assert.deepEqual(ids(room.lights), ["light.ceiling"]);
  assert.deepEqual(ids(room.plugs), ["switch.coffee_plug"]);
});

test("the Overview counts a room's `include` there only, sorted by domain whatever its class, and passes it to the details", () => {
  const hass = makeHass();
  hass.areas.garden = { area_id: "garden", name: "Garden" };
  // A template gate without area nor device class, a presence sensor of the kitchen moved to the garden, a switch.
  const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  hass.states["binary_sensor.gate"] = st("binary_sensor.gate", "on", { friendly_name: "Gate" });
  hass.states["binary_sensor.motion"] = st("binary_sensor.motion", "on", { device_class: "motion", friendly_name: "Motion" });
  hass.states["switch.pump"] = st("switch.pump", "off", { friendly_name: "Pump" });
  hass.entities["binary_sensor.motion"] = { area_id: "kitchen" };
  const overview = new cards["room-overview-card"]();
  overview._config = {
    ...cards["room-overview-card"].defaults,
    zoom: false,
    rooms: [{ area: "garden", include: ["binary_sensor.gate", { entity: "binary_sensor.motion", name: "Lawn" }, "switch.pump", "sensor.missing"] }],
  };
  overview._hass = hass;
  const rooms = overview._collect();
  const garden = rooms.find((x) => x.id === "garden");
  assert.deepEqual(ids(garden.sensors), ["binary_sensor.gate"]);
  assert.deepEqual(ids(garden.presence), ["binary_sensor.motion"]);
  assert.deepEqual(ids(garden.plugs), ["switch.pump"]);
  assert.equal(garden.open, 1);
  assert.ok(!ids(rooms.find((x) => x.id === "kitchen").presence).includes("binary_sensor.motion"));
  // presence: false leaves an included presence sensor out too.
  overview._config = { ...overview._config, presence: false };
  overview._memo = {};
  assert.deepEqual(ids(overview._collect().find((x) => x.id === "garden").presence), []);
  // The details: each card gets the items it shows, the kitchen ones leave the moved sensor out.
  const configs = [];
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (q) => (q === ".panel" ? panel : null) };
  overview._config = { ...overview._config, presence: true };
  overview._rooms = overview._collect();
  for (const area of ["garden", "kitchen"]) {
    overview._openArea = area;
    overview._fillPanel();
    for (const el of panel.children) configs.push(JSON.parse(JSON.stringify(el._config)));
  }
  const byTag = (area, tag) => configs.find((c) => c.area === area && c.type === `custom:${tag}`);
  assert.deepEqual(byTag("garden", "room-sensors-card").include, [{ entity: "binary_sensor.gate" }, { entity: "binary_sensor.motion", name: "Lawn" }]);
  assert.deepEqual(byTag("garden", "room-switch-card").include, [{ entity: "switch.pump" }]);
  assert.equal(byTag("garden", "room-lights-card"), undefined);
  assert.equal(byTag("kitchen", "room-sensors-card").include, undefined);
  assert.ok(byTag("kitchen", "room-sensors-card").exclude.includes("binary_sensor.motion"));
});

test("the Overview gives a tile to a room with only covers, climate, readings, an include or a listed area, its Room card as details (#168)", () => {
  const hass = makeHass();
  const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  for (const [id, name] of [["bedroom", "Bedroom"], ["office", "Office"], ["attic", "Attic"], ["loft", "Loft"], ["porch", "Porch"], ["empty", "Empty"]]) {
    hass.areas[id] = { area_id: id, name };
  }
  hass.entities["cover.bedroom_shutter"] = { area_id: "bedroom" };
  hass.states["cover.bedroom_shutter"] = st("cover.bedroom_shutter", "open", { friendly_name: "Shutter" });
  hass.entities["climate.office"] = { area_id: "office" };
  hass.states["climate.office"] = st("climate.office", "heat", { friendly_name: "Office" });
  hass.entities["cover.hidden"] = { area_id: "empty", hidden: true };
  hass.states["cover.hidden"] = st("cover.hidden", "open", {});
  hass.entities["sensor.loft_temperature"] = { area_id: "loft" };
  hass.states["sensor.loft_temperature"] = st("sensor.loft_temperature", "12", { device_class: "temperature", unit_of_measurement: "°C", state_class: "measurement" });
  // A cover with no area, included in the porch, which holds nothing else.
  hass.states["cover.porch_awning"] = st("cover.porch_awning", "closed", { friendly_name: "Awning" });
  const overview = new cards["room-overview-card"]();
  overview._config = {
    ...cards["room-overview-card"].defaults,
    zoom: false,
    rooms: [{ area: "attic" }, { area: "porch", include: ["cover.porch_awning"] }],
  };
  overview._hass = hass;
  const found = ids(overview._collect());
  for (const id of ["bedroom", "office", "attic", "loft", "porch"]) assert.ok(found.includes(id), `${id} has no tile`);
  // A hidden cover makes no room.
  assert.ok(!found.includes("empty"));
  // A cover whose state comes after the registry still makes its room, the registry unchanged.
  hass.entities["cover.study_blind"] = { area_id: "empty" };
  overview._memo = {};
  assert.ok(!ids(overview._collect()).includes("empty"));
  hass.states["cover.study_blind"] = st("cover.study_blind", "closed", {});
  assert.ok(ids(overview._collect()).includes("empty"));
  // `exclude` and `exclude_areas` still leave them out.
  overview._config = { ...overview._config, exclude: ["cover.bedroom_shutter"], exclude_areas: ["office"] };
  overview._memo = {};
  const left = ids(overview._collect());
  assert.ok(!left.includes("bedroom") && !left.includes("office"));
  // The details of a room with nothing but covers: its Room card, with the room's include items whatever their domain.
  overview._config = { ...overview._config, exclude: [], exclude_areas: [] };
  overview._memo = {};
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (q) => (q === ".panel" ? panel : null) };
  overview._rooms = overview._collect();
  const details = (area) => {
    panel.children.length = 0; // the mock node keeps its children when innerHTML is emptied
    overview._openArea = area;
    overview._fillPanel();
    return [...panel.children].map((el) => JSON.parse(JSON.stringify(el._config)));
  };
  const bedroom = details("bedroom");
  assert.deepEqual(bedroom.map((c) => c.type), ["custom:room-card"]);
  assert.equal(bedroom[0].include, undefined);
  const porch = details("porch");
  assert.deepEqual(porch.map((c) => c.type), ["custom:room-card"]);
  assert.deepEqual(porch[0].include, [{ entity: "cover.porch_awning" }]);
});

test("the Overview: a room's `picture` takes the place of its icon in the tile (#131)", () => {
  const hass = makeHass();
  hass.areas.kitchen = { ...hass.areas.kitchen, picture: "/api/image/serve/k/512x512" };
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, zoom: false, rooms: [{ area: "kitchen", picture: "area" }] };
  overview._hass = hass;
  const [kitchen] = overview._collect();
  assert.equal(kitchen.picture, "/api/image/serve/k/512x512");
  overview._config = { ...overview._config, rooms: [{ area: "kitchen", picture: "/local/k.jpg" }] };
  overview._memo = {};
  assert.equal(overview._collect()[0].picture, "/local/k.jpg");
  overview._config = { ...overview._config, rooms: [] };
  overview._memo = {};
  assert.equal(overview._collect()[0].picture, null);
});

test("the Overview: `layout: tiles` marks the card for the Tile-card sizes, compact by default (#146)", () => {
  const render = (config) => {
    const overview = new cards["room-overview-card"]();
    overview.attachShadow();
    const nodes = {};
    const node = () => ({ ...fakeNode(), style: { setProperty() {} }, querySelector: (q) => (nodes[q] ||= node()) });
    overview.shadowRoot.querySelector = (q) => (q === "ha-card" && !overview.shadowRoot.innerHTML ? null : (nodes[q] ||= node()));
    overview.setConfig({ zoom: false, ...config });
    overview.hass = makeHass();
    return nodes["ha-card"].className;
  };
  assert.match(render({ layout: "tiles" }), /\blayout-tiles\b/);
  assert.doesNotMatch(render({}), /layout-tiles/);
  // Two rooms per row up to 560 px, one up to 340 px, whatever `columns` says (a one-column grid stays one)
  const css = cards["room-overview-card"].styles;
  assert.match(css, /@container \(max-width: 560px\) \{ \.layout-tiles \.grid\.grid:not\(\.one\) \{ grid-template-columns: repeat\(2/);
  assert.match(css, /@container \(max-width: 340px\) \{ \.layout-tiles \.grid\.grid\.grid \{ grid-template-columns: minmax\(0, 1fr\)/);
});

test("the Overview passes its language to the room details", () => {
  const overview = new cards["room-overview-card"]();
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
  overview._config = { ...cards["room-overview-card"].defaults, language: "en" };
  overview._hass = makeHass();
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  overview._fillPanel();
  assert.ok(panel.children.length > 0);
  for (const el of panel.children) assert.equal(el._config.language, "en");
});

test("the Overview's plugs_off_button reaches the Plugs card of the room details", () => {
  const plugsCard = (options) => {
    const overview = new cards["room-overview-card"]();
    const panel = fakeNode();
    overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
    overview._config = { ...cards["room-overview-card"].defaults, ...options };
    overview._hass = makeHass();
    overview._rooms = overview._collect();
    overview._openArea = "kitchen";
    overview._fillPanel();
    return panel.children.find((el) => el._config.type === "custom:room-switch-card");
  };
  assert.equal(plugsCard({})._config.all_off_button, false);
  assert.equal(plugsCard({ plugs_off_button: true })._config.all_off_button, true);
});

test("the Plugs card of the room details turns its plugs off only through the Overview's confirmation", () => {
  const overview = new cards["room-overview-card"]();
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
  overview._config = { ...cards["room-overview-card"].defaults, plugs_off_button: true };
  const calls = [];
  const hass = { ...makeHass(), callService: (...a) => calls.push(a) };
  overview._hass = hass;
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  const asked = [];
  overview._openConfirm = (plugs) => asked.push(plugs);
  overview._fillPanel();
  const plugs = panel.children.find((el) => el._config.type === "custom:room-switch-card");
  // Re-render the Plugs card with a shadow root that hands out its status pill, then tap the pill.
  const listeners = {};
  const pill = { addEventListener: (type, fn) => (listeners[type] = fn) };
  plugs.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".pill.action" ? pill : null) };
  plugs._sig = null;
  plugs.hass = hass;
  assert.ok(listeners.click, "the all-off pill is wired");
  listeners.click({ stopPropagation() {} });
  assert.equal(calls.length, 0, "nothing turned off before confirming");
  assert.equal(asked.length, 1);
  assert.deepEqual(
    [...asked[0]].map((e) => [e.id, e.room]),
    [["switch.coffee_plug", "Kitchen"]],
  );
});

test("holding Enter on a tile toggles once, not on every key repeat", () => {
  const t = pressSetup();
  const key = (repeat) => t.tile.fire("keydown", { key: "Enter", repeat });
  key(false);
  key(true);
  key(true);
  assert.deepEqual(t.calls, ["tap"]);
});

test("a failing service call does not leave an unhandled rejection", async () => {
  const rejections = [];
  const onRejection = (e) => rejections.push(e);
  process.on("unhandledRejection", onRejection);
  await rc.rcCall({ callService: () => Promise.reject(new Error("read-only")) }, "homeassistant", "toggle", {});
  await new Promise((r) => setTimeout(r, 10));
  process.off("unhandledRejection", onRejection);
  assert.equal(rejections.length, 0);
});

test("getCardSize counts the tiles shown, and nothing when the card is hidden", () => {
  const card = new cards["room-switch-card"]();
  card.setConfig({ area: "kitchen", columns: 1, only_on: true });
  const h = makeHass();
  h.entities["switch.tv_plug"] = { area_id: "kitchen" };
  h.states["switch.tv_plug"] = { entity_id: "switch.tv_plug", state: "off", attributes: { friendly_name: "TV plug" } };
  card.hass = h;
  assert.equal(card._items.length, 2);
  assert.equal(card.getCardSize(), 2); // header + the one plug that is on
  card.setConfig({ area: "kitchen", hide_when_off: true });
  card.hass = { ...h, states: { ...h.states, "switch.coffee_plug": { ...h.states["switch.coffee_plug"], state: "off" } } };
  assert.equal(card.getCardSize(), 0);
});

test("the header with a navigation path is a keyboard-reachable link", () => {
  const card = new cards["room-switch-card"]();
  card.attachShadow();
  card.shadowRoot.querySelector = () => fakeNode();
  card.setConfig({ area: "kitchen", navigation_path: "/energy" });
  card.hass = makeHass();
  assert.match(card.shadowRoot.innerHTML, /class="head nav" role="link" tabindex="0"/);
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /role="link"/);
});

test("shared strings fall back per language before English", () => {
  const card = new cards["room-lights-card"]();
  card._config = { language: "fr" };
  assert.equal(card._t("turn_all_off"), "Tout éteindre");
  assert.equal(card._t("no_lights"), "Aucune lumière");
  card._config = { language: "ja" };
  assert.equal(card._t("err_config"), "Set `area` or `entities`");
});

test("the Overview stays unfolded when clicking inside a more-info dialog", () => {
  const overview = new cards["room-overview-card"]();
  let folded = 0;
  overview._toggle = () => folded++;
  overview._openArea = "kitchen";
  const click = (...names) => ({ composedPath: () => names.map((localName) => ({ localName })) });
  overview._onOutside(click("div", "ha-more-info-dialog", "home-assistant", "body"));
  overview._onOutside(click("div", "ha-dialog", "body"));
  assert.equal(folded, 0);
  overview._onOutside(click("div", "hui-view", "body"));
  assert.equal(folded, 1);
});

// An Overview whose shadow-root nodes are kept by selector and record their listeners, so that the header can be
// clicked and pressed by hand. `calls` collects the service calls.
const overviewSetup = (options = {}, hass = makeHass()) => {
  const overview = new cards["room-overview-card"]();
  const nodes = {};
  const node = () => {
    const on = {};
    return {
      ...fakeNode(),
      on,
      style: { setProperty() {} },
      addEventListener(type, fn) {
        (on[type] ||= []).push(fn);
      },
      fire(type, ev = {}) {
        for (const fn of on[type] || []) fn({ button: 0, stopPropagation() {}, ...ev });
      },
      focus(options) {
        focused.push(this);
        focusOptions.push(options);
      },
      querySelector: (s) => (nodes[s] ||= node()),
    };
  };
  const focused = [];
  const focusOptions = [];
  overview.attachShadow();
  // No <ha-card> until the first render has written the skeleton, so that the card wires its listeners.
  overview.shadowRoot.querySelector = (s) => (s === "ha-card" && !overview.shadowRoot.innerHTML ? null : (nodes[s] ||= node()));
  const calls = [];
  overview.setConfig({ ...options });
  overview.hass = { ...hass, callService: (...a) => calls.push(JSON.parse(JSON.stringify(a))) };
  return { overview, nodes, calls, focused, focusOptions };
};

// Event target inside the header: `kind` is the data-kind of the chip it belongs to, or null.
const chipTarget = (kind) => ({ closest: (s) => (kind && s === ".chip.action" ? { dataset: { kind } } : null) });

const withWatts = (w) => {
  const h = makeHass();
  h.states["sensor.coffee_power"] = { ...h.states["sensor.coffee_power"], state: String(w) };
  return h;
};

test("a power update during a press on a header chip does not rewrite the header", async () => {
  const { overview, nodes, calls } = overviewSetup({ plugs_off_button: true }, withWatts(80));
  const head = nodes[".head"];
  const before = head.innerHTML;
  assert.match(before, /80 W/);
  head.fire("pointerdown", { target: chipTarget("lights") });
  overview.hass = { ...withWatts(83), callService: (...a) => calls.push(a) };
  assert.equal(head.innerHTML, before, "header kept while the chip is pressed");
  head.fire("pointerup", { target: chipTarget("lights") });
  head.fire("click", { target: chipTarget("lights") });
  assert.equal(calls.length, 1, "the tap reached the chip");
  await new Promise((r) => setTimeout(r, 10));
  assert.match(head.innerHTML, /83 W/, "deferred update rendered after the tap");
});

test("a press on a header chip cut short by detaching the card does not freeze the header", () => {
  const { overview, nodes } = overviewSetup({ plugs_off_button: true }, withWatts(80));
  const head = nodes[".head"];
  head.fire("pointerdown", { target: chipTarget("lights") });
  overview.hass = withWatts(83); // deferred: the chip is pressed
  assert.match(head.innerHTML, /80 W/);
  // Detached before pointerup (view change): that pointerup never comes.
  overview.disconnectedCallback();
  overview.connectedCallback();
  assert.equal(overview._pressing, false);
  assert.match(head.innerHTML, /83 W/, "the deferred update is rendered");
  overview.hass = withWatts(90);
  assert.match(head.innerHTML, /90 W/, "later updates are rendered too");
});

// A home with a second room and plugs: the kitchen's coffee plug (on), a TV plug (on, excluded by entity), and a
// fridge plug in the cellar (on, excluded by room in some tests), plus an unavailable plug.
const plugsHass = () => {
  const h = makeHass();
  const st = (entity_id, state, friendly_name) => ({ entity_id, state, attributes: { device_class: "outlet", friendly_name } });
  h.areas = { ...h.areas, cellar: { area_id: "cellar", name: "Cellar" } };
  Object.assign(h.entities, {
    "switch.tv_plug": { area_id: "kitchen" },
    "switch.fridge_plug": { area_id: "cellar" },
    "switch.dead_plug": { area_id: "cellar" },
  });
  Object.assign(h.states, {
    "switch.tv_plug": st("switch.tv_plug", "on", "TV plug"),
    "switch.fridge_plug": st("switch.fridge_plug", "on", "Fridge plug"),
    "switch.dead_plug": st("switch.dead_plug", "unavailable", "Dead plug"),
  });
  return h;
};
const clickOn = (node, target) => node.fire("click", { target });
const confirmTarget = (action) => ({ closest: (s) => (s === "[data-action]" ? { dataset: { action } } : null) });

test("the plugs chip asks for confirmation, listing the plugs; Cancel, Escape and a click outside do nothing", () => {
  const { overview, nodes, calls, focused } = overviewSetup({ plugs_off_button: true, exclude: ["switch.tv_plug"] }, plugsHass());
  const open = () => {
    overview._closedAt = null; // the double-click guard is tested on its own
    clickOn(nodes[".head"], chipTarget("plugs"));
  };
  open();
  assert.equal(calls.length, 0, "no call before confirming");
  const box = nodes[".confirm"];
  assert.equal(box.hidden, false);
  assert.match(box.innerHTML, /Éteindre ces 2 prises \?/);
  assert.match(box.innerHTML, /Coffee plug/);
  assert.match(box.innerHTML, /Fridge plug/);
  assert.doesNotMatch(box.innerHTML, /TV plug|Dead plug/);
  assert.equal(focused.at(-1), box.querySelector(".primary"), "OK has the focus");

  clickOn(box, confirmTarget("cancel"));
  assert.equal(box.hidden, true);
  open();
  rc.window.fire("keydown", { key: "Escape", stopPropagation() {} });
  assert.equal(box.hidden, true, "Escape closes it, wherever the focus is");
  open();
  const backdrop = { dataset: { action: "backdrop" } };
  backdrop.closest = () => backdrop;
  const inside = { closest: (s) => (s === "[data-action]" ? backdrop : null) };
  clickOn(box, inside); // a click on the dialog itself, inside the backdrop
  assert.equal(box.hidden, false);
  clickOn(box, backdrop); // the backdrop itself
  assert.equal(box.hidden, true);
  open();
  overview._onOutside({ composedPath: () => [{ localName: "hui-view" }] });
  assert.equal(box.hidden, true);
  assert.equal(calls.length, 0);
});

test("confirming turns off the plugs listed, rooms and entities excluded spared, unavailable ones left out", () => {
  const { nodes, calls } = overviewSetup(
    { plugs_off_button: true, exclude: ["switch.tv_plug"], exclude_areas: ["cellar"] },
    plugsHass(),
  );
  clickOn(nodes[".head"], chipTarget("plugs"));
  assert.doesNotMatch(nodes[".confirm"].innerHTML, /Fridge plug/);
  assert.match(nodes[".confirm"].innerHTML, /Éteindre cette prise \?/);
  clickOn(nodes[".confirm"], confirmTarget("ok"));
  assert.deepEqual(calls, [["homeassistant", "turn_off", { entity_id: ["switch.coffee_plug"] }]]);
  assert.equal(nodes[".confirm"].hidden, true);
});

// The focus is handed back after a render (the popup's OK button, the zoom button redrawn after a keyboard press): it
// must not scroll the dashboard to the card (a phone user scrolled away, or the card half off-screen, jumps).
test("focus handed back after a render never scrolls the page", () => {
  const { nodes, focused, focusOptions } = overviewSetup({ plugs_off_button: true }, plugsHass());
  clickOn(nodes[".head"], chipTarget("plugs"));
  assert.equal(focused.at(-1), nodes[".primary"]);
  assert.deepEqual({ ...focusOptions.at(-1) }, { preventScroll: true }, "the popup's OK button");

  const zoomed = overviewSetup({}, makeHass());
  const zoomTarget = { closest: (s) => (s === ".zoom" ? {} : null) };
  zoomed.nodes[".head"].fire("click", { target: zoomTarget, detail: 0 });
  assert.equal(zoomed.overview._zoomed, true);
  assert.equal(zoomed.focused.at(-1), zoomed.nodes[".zoom"], "keyboard press: the redrawn zoom button keeps the focus");
  assert.deepEqual({ ...zoomed.focusOptions.at(-1) }, { preventScroll: true }, "the zoom button");
});

test("the lights chip turns the lights off at once, without confirmation", () => {
  const { nodes, calls } = overviewSetup({}, plugsHass());
  clickOn(nodes[".head"], chipTarget("lights"));
  assert.deepEqual(calls, [["homeassistant", "turn_off", { entity_id: ["light.ceiling"] }]]);
  assert.equal(nodes[".confirm"].innerHTML, "", "no popup");
});

test("the second click of a double click on OK does not reach the card under the popup", () => {
  const { overview, nodes, calls } = overviewSetup({ plugs_off_button: true }, plugsHass());
  clickOn(nodes[".head"], chipTarget("plugs"));
  clickOn(nodes[".confirm"], confirmTarget("ok"));
  clickOn(nodes[".head"], chipTarget("lights")); // what lies under OK
  nodes[".grid"].fire("click", { target: { closest: () => ({ dataset: { area: "kitchen" } }) } });
  assert.equal(calls.length, 1, "only the plugs call");
  assert.equal(overview._openArea, undefined, "no room unfolded");
  overview._closedAt -= 1000;
  clickOn(nodes[".head"], chipTarget("lights"));
  assert.equal(calls.length, 2, "clicks act again afterwards");
});

test("with a room unfolded, the second click of a double click on OK does not reach the detail tile under it", () => {
  const { overview, nodes, calls } = overviewSetup({ plugs_off_button: true }, plugsHass());
  overview._openArea = "kitchen"; // the details (room-* cards) lie under the popup
  // A pointer event on a detail tile: it goes through <ha-card> first (capture), then reaches the tile unless stopped.
  const tile = [];
  const dispatch = (type) => {
    let stopped = false;
    nodes["ha-card"].fire(type, { target: {}, stopPropagation: () => (stopped = true) });
    if (!stopped) tile.push(type);
  };
  clickOn(nodes[".head"], chipTarget("plugs"));
  clickOn(nodes[".confirm"], confirmTarget("ok"));
  for (const type of ["pointerdown", "pointerup", "click"]) dispatch(type);
  assert.deepEqual(tile, [], "the second click is swallowed");
  assert.equal(calls.length, 1, "only the plugs call");
  overview._closedAt -= 1000;
  for (const type of ["pointerdown", "pointerup", "click"]) dispatch(type);
  assert.deepEqual(tile, ["pointerdown", "pointerup", "click"], "taps reach the tiles again afterwards");
});

test("a new config rebuilds the details of the open room", () => {
  const overview = new cards["room-overview-card"]();
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
  overview._config = { ...cards["room-overview-card"].defaults, plugs_off_button: true };
  overview._hass = makeHass();
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  overview._fillPanel();
  overview._render = () => {};
  overview.setConfig({ plugs_off_button: false });
  overview._fillPanel();
  const plugs = panel.children.filter((el) => el._config.type === "custom:room-switch-card");
  assert.equal(plugs.at(-1)._config.all_off_button, false);
});

test("pressing a tile and leaving it with the mouse neither toggles nor opens more-info", async () => {
  const t = pressSetup();
  t.tile.fire("pointerdown");
  t.tile.fire("pointerleave");
  await new Promise((r) => setTimeout(r, rc.RC_HOLD_MS + 50));
  t.tile.fire("pointerup");
  assert.deepEqual(t.calls, []);
  assert.equal(t.card._pressing, false);
});

test("the sensors mini card: a named pill for each open sensor, quiet ones hidden, and a zoom to the full card", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen", illustration: false });
  const h = makeHass();
  h.states["binary_sensor.door"] = { ...h.states["binary_sensor.door"], state: "on" };
  card.hass = h;
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /class="mini"/);
  assert.match(html, /class="r on pill"[^>]*data-id="binary_sensor.door"/);
  assert.match(html, /<span>Door<\/span>/);
  assert.equal((html.match(/class="r /g) || []).length, 2); // the door and the (open) diagnostic door
  assert.match(html, /class="pt">2 ouvertures</); // the diagnostic door sensor is open too
  assert.equal(card.getCardSize(), 1);
  card._zoomed = true;
  card._sig = null;
  card._render();
  html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="mini"/);
  assert.match(html, /class="tile on/);
});

test("the sensors card uses the icon set on the entity, before the kind's (#115)", () => {
  const card = new cards["room-sensors-card"]();
  card.setConfig({ area: "kitchen", illustration: false });
  const h = makeHass();
  h.entities["binary_sensor.door"] = { ...h.entities["binary_sensor.door"], icon: "mdi:door-sliding" };
  card.hass = h;
  assert.equal(card._collect().find((i) => i.id === "binary_sensor.door").icon, "mdi:door-sliding");
  const h2 = makeHass();
  h2.states["binary_sensor.door"] = { ...h2.states["binary_sensor.door"], attributes: { ...h2.states["binary_sensor.door"].attributes, icon: "mdi:garage" } };
  card.hass = h2;
  assert.equal(card._collect().find((i) => i.id === "binary_sensor.door").icon, "mdi:garage");
});

test("the sensors mini card hides itself when clear, like the full card", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen", hide_when_clear: true, entities: ["binary_sensor.door"] });
  card.hass = makeHass();
  assert.equal(card.style.display, "none");
  assert.equal(card.getCardSize(), 0);
});

test("the sensors mini card hides quiet sensors, and shows them once zoomed in", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  assert.equal(card._shown, 1); // only the open diagnostic door sensor
  assert.ok(!card.shadowRoot.innerHTML.includes('data-id="binary_sensor.door"'));
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.equal(card._shown, 2);
  assert.match(card.shadowRoot.innerHTML, /data-id="binary_sensor.door"/);
  assert.equal(card._config.only_alerts, undefined, "the config itself is left alone");
});

// The kitchen with a second light, off: one light on out of two.
const twoLights = () => {
  const h = makeHass();
  h.entities["light.lamp"] = { area_id: "kitchen" };
  h.states["light.lamp"] = { entity_id: "light.lamp", state: "off", attributes: { friendly_name: "Lamp" } };
  return h;
};

test("the lights mini card: on out of the total, a named pill for each light on, the icon alone for the others", () => {
  const card = new cards["room-lights-mini-card"]();
  card.setConfig({ area: "kitchen", illustration: false, language: "en" });
  card.hass = twoLights();
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /class="mini"/);
  assert.match(html, /class="pt">1\/2 on</);
  assert.match(html, /class="r on pill" data-id="light.ceiling"[^>]*>\s*<ha-icon[^>]*><\/ha-icon><span>Ceiling light<\/span>/);
  assert.match(html, /class="r off" data-id="light.lamp"[^>]*>\s*<ha-icon[^>]*><\/ha-icon>\s*<\/button>/);
  assert.match(html, /class="st action" title="Turn everything off"/, "all_off_button is on by default for lights");
  assert.equal(card.getCardSize(), 1);
  card._zoomed = true;
  card._sig = null;
  card._render();
  html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="mini"/);
  assert.match(html, /class="pt">1 on</, "the full card counts without the total");
  assert.match(html, /class="tile on/);
});

test("the lights mini card turns every light that is on off from its status", () => {
  const calls = [];
  const card = new cards["room-lights-mini-card"]();
  card.setConfig({ area: "kitchen" });
  card.hass = { ...twoLights(), callService: (...a) => calls.push(JSON.parse(JSON.stringify(a))) };
  let stopped = false;
  card._allOff({ stopPropagation: () => (stopped = true) });
  assert.ok(stopped, "the click does not reach the title (navigation_path)");
  assert.deepEqual(calls, [["homeassistant", "turn_off", { entity_id: ["light.ceiling"] }]]);
});

test("the lights mini card: no off button when all is off or all_off_button is false, only_on and hide_when_off apply", () => {
  const card = new cards["room-lights-mini-card"]();
  card.setConfig({ area: "kitchen", all_off_button: false, only_on: true });
  card.hass = twoLights();
  let html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /st action/);
  assert.match(html, /<span class="st"/);
  assert.doesNotMatch(html, /data-id="light.lamp"/, "only_on hides the lights that are off");
  const h = twoLights();
  h.states["light.ceiling"] = { ...h.states["light.ceiling"], state: "off" };
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = h;
  html = card.shadowRoot.innerHTML;
  assert.match(html, /class="pt">All off</);
  assert.doesNotMatch(html, /st action/);
  card.setConfig({ area: "kitchen", hide_when_off: true });
  assert.equal(card.style.display, "none");
  assert.equal(card.getCardSize(), 0);
});

test("an unavailable entity is no proof that everything is off: it is told, and hide_when_off keeps the card (#226)", () => {
  const states = (on, lamp) => {
    const h = twoLights();
    h.states["light.ceiling"] = { ...h.states["light.ceiling"], state: on };
    h.states["light.lamp"] = { ...h.states["light.lamp"], state: lamp };
    return h;
  };
  for (const [tag, lit] of [["room-lights-card", "1 on · 1 unavailable"], ["room-lights-mini-card", "1/2 on · 1 unavailable"]]) {
    const card = new cards[tag]();
    card.attachShadow();
    card.shadowRoot.querySelector = () => fakeNode();
    card.setConfig({ area: "kitchen", language: "en", hide_when_off: true, only_on: true });
    card.hass = states("off", "unavailable");
    assert.notEqual(card.style.display, "none", tag);
    assert.ok(card.shadowRoot.innerHTML.includes(">1 unavailable<"), tag);
    assert.match(card.shadowRoot.innerHTML, /data-id="light.lamp"/, tag);
    assert.ok(!card.shadowRoot.innerHTML.includes("All off"), tag);
    card.hass = states("on", "unavailable");
    assert.ok(card.shadowRoot.innerHTML.includes(lit), tag);
    card.hass = states("off", "off");
    assert.equal(card.style.display, "none", tag);
    card.hass = states("off", "unavailable");
    assert.notEqual(card.style.display, "none", `${tag} comes back`);
  }
});

test("an outlet split into a child device (Home Assistant 2026.12) stays in its room with the plug's power", () => {
  const h = makeHass();
  h.devices = { ...h.devices, d1o2: { area_id: null, parent_device_id: "d1" } };
  h.entities = { ...h.entities, "switch.coffee_outlet_2": { device_id: "d1o2" } };
  h.states = { ...h.states, "switch.coffee_outlet_2": { entity_id: "switch.coffee_outlet_2", state: "on", attributes: { friendly_name: "Coffee outlet 2" } } };
  const card = new cards["room-switch-mini-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = h;
  assert.match(card.shadowRoot.innerHTML, /data-id="switch.coffee_outlet_2"[^>]*>[\s\S]*?<small>12 W<\/small>/);
  assert.equal(rc.rcDevicePower(h, { d1: "sensor.coffee_power" }, "d1o2"), "sensor.coffee_power");
  assert.equal(rc.rcDevicePower(h, { d1: "sensor.coffee_power", d1o2: "sensor.own" }, "d1o2"), "sensor.own");
  // The plug and its outlet share its sensor: its power counts once in the total
  assert.doesNotMatch(card.shadowRoot.innerHTML, /24 W/);
  assert.equal(rc.rcSumWatts([{ watts: 12, sensor: "a" }, { watts: 12, sensor: "a" }, { watts: 5, sensor: "b" }, { watts: 3 }, { watts: null }]), 20);
  assert.equal(rc.rcSumWatts([{ watts: null }]), null);
});

test("the plugs mini card: on out of the total with the power draw, each plug on with its own", () => {
  const card = new cards["room-switch-mini-card"]();
  card.setConfig({ area: "kitchen", language: "en", include: ["switch.relay"] });
  card.hass = makeHass();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="pt">1\/2 on · 12 W</);
  assert.match(html, /data-id="switch.coffee_plug"[^>]*>\s*<ha-icon[^>]*><\/ha-icon><span>Coffee<\/span><small>12 W<\/small>/);
  assert.match(html, /class="r off" data-id="switch.relay"/);
  assert.doesNotMatch(html, /st action/, "all_off_button is off by default for plugs");
  card.setConfig({ area: "kitchen", all_off_button: true });
  assert.match(card.shadowRoot.innerHTML, /class="st action"/);
  card.setConfig({ area: "kitchen", show_power: false });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<small>|W</);
});

test("the Overview only shows active rooms until its detail button shows them all", () => {
  const h = makeHass();
  h.areas.office = { area_id: "office", name: "Office" };
  h.entities["light.office"] = { area_id: "office" };
  h.states["light.office"] = { entity_id: "light.office", state: "off", attributes: { friendly_name: "Office" } };
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults };
  overview._hass = h;
  assert.deepEqual([...overview._collect()].map((x) => x.id), ["kitchen"]);
  overview._zoomed = true;
  assert.deepEqual([...overview._collect()].map((x) => x.id), ["kitchen", "office"]);
  overview._zoomed = false;
  overview._config = { ...overview._config, zoom: false };
  assert.deepEqual([...overview._collect()].map((x) => x.id), ["kitchen", "office"], "zoom: false shows every room");
});

// A click event seen by the document: `path` is what it went through.
const clickVia = (...path) => ({ composedPath: () => path });

test("a click elsewhere brings a zoomed mini card back to its compact view, not one inside it or in a dialog", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen", illustration: false });
  card.hass = makeHass();
  card._zoomed = true;
  card._onUnzoom(clickVia(card));
  assert.equal(card._zoomed, true, "click inside the card");
  card._onUnzoom(clickVia({ localName: "ha-more-info-dialog" }));
  assert.equal(card._zoomed, true, "click in the more-info dialog");
  card._onUnzoom(clickVia({ localName: "div" }));
  assert.equal(card._zoomed, false);
  assert.match(card.shadowRoot.innerHTML, /class="mini"/);
});

test("folding: a tap elsewhere (pointer), not a drag that ends outside; leaving the page goes back too", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen", illustration: false });
  card.hass = makeHass();
  card.connectedCallback();
  card._zoomed = true;
  // Pressed in the card and released outside of it (a slider dragged out): nothing folds.
  card._unzoom.tap(clickVia(card));
  assert.equal(card._zoomed, true);
  // A tap on a spot that sends no click (iOS): the pointer alone folds it.
  card._unzoom.tap(clickVia({ localName: "div" }));
  assert.equal(card._zoomed, false);
  // Left zoomed and back on the page: compact.
  card._zoomed = true;
  card.disconnectedCallback();
  card.connectedCallback();
  assert.equal(card._zoomed, false);
  assert.match(card.shadowRoot.innerHTML, /class="mini"/);
  card.disconnectedCallback();
  // The Overview: a room left open comes back folded.
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults };
  overview._render = () => {};
  overview.connectedCallback();
  overview._openArea = "kitchen";
  overview._toggle = (aid) => {
    overview._openArea = aid;
  };
  overview._outside.tap(clickVia({ localName: "div" }));
  assert.equal(overview._openArea, null);
  overview._openArea = "kitchen";
  overview.disconnectedCallback();
  assert.equal(overview._openArea, null);
});

test("a click elsewhere brings the Overview back to the active rooms", () => {
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults };
  overview._zoomed = true;
  let renders = 0;
  overview._render = () => renders++;
  overview._onOutside(clickVia(overview));
  assert.equal(overview._zoomed, true);
  overview._onOutside(clickVia({ localName: "div" }));
  assert.equal(overview._zoomed, false);
  assert.equal(renders, 1);
});

// Every option of each card is in its visual editor: the field names of its schema, the folded "Advanced"
// section included (`include` / `exclude` only show when they have entities to offer, so they are not checked here).
const editorFields = (tag, config) => {
  const editor = new (rc.customElements.get(`${tag}-editor`))();
  editor.appendChild = () => {};
  editor.setConfig({ ...config });
  editor.hass = makeHass();
  const names = (schema) => [...schema].flatMap((f) => (f.schema ? names(f.schema) : [f.name]));
  return names(editor._form.schema);
};

test("each visual editor offers every option of its card", () => {
  const has = (tag, config, expected) => {
    const fields = editorFields(tag, config);
    for (const name of expected) assert.ok(fields.includes(name), `${tag}: ${name} missing from the editor`);
  };
  const room = { area: "kitchen" };
  has("room-sensors-card", room, ["area", "title", "navigation_path", "columns", "layout", "only_alerts", "hide_when_clear", "presence", "outdoor", "blink", "entities", "language"]);
  has("room-sensors-mini-card", room, ["navigation_path", "columns", "layout", "hide_when_clear", "presence", "outdoor", "blink", "zoom", "entities", "language"]);
  has("room-lights-card", room, ["navigation_path", "columns", "only_on", "hide_when_off", "show_brightness", "all_off_button", "show_scenes", "scenes", "entities", "language"]);
  has("room-switch-card", room, ["navigation_path", "columns", "only_on", "hide_when_off", "show_power", "all_off_button", "entities", "language"]);
  has("room-lights-mini-card", room, ["navigation_path", "columns", "only_on", "hide_when_off", "show_brightness", "all_off_button", "zoom", "show_scenes", "scenes", "entities", "language"]);
  has("room-switch-mini-card", room, ["navigation_path", "columns", "only_on", "hide_when_off", "show_power", "all_off_button", "zoom", "entities", "language"]);
  has("room-environment-card", room, ["navigation_path", "columns", "only_alerts", "show_gauge", "thresholds", "entities", "language"]);
  has("room-environment-mini-card", room, ["navigation_path", "columns", "only_alerts", "show_gauge", "zoom", "thresholds", "entities", "language"]);
  has("room-overview-card", {}, ["title", "columns", "sort", "presence", "zoom", "all_off_button", "plugs_off_button", "exclude_areas", "rooms", "language"]);
  has("room-environment-overview-card", {}, ["title", "columns", "sort", "zoom", "hide_when_clear", "exclude_areas", "thresholds", "rooms", "language"]);
});

test("the sensors editors show `outdoor` guessed from the room, and keep it out of the YAML at that guess", () => {
  for (const tag of ["room-sensors-card", "room-sensors-mini-card"]) {
    const editor = new (rc.customElements.get(`${tag}-editor`))();
    editor.appendChild = () => {};
    const hass = makeHass();
    hass.areas = { ...hass.areas, garden: { area_id: "garden", name: "Garden" } };
    editor.setConfig({ area: "garden" });
    editor.hass = hass;
    assert.equal(editor._form.data.outdoor, true, tag);
    assert.equal(editor._form.computeLabel({ name: "outdoor" }), "Pièce extérieure");
    assert.ok(editor._form.computeHelper({ name: "outdoor" }));
    const sent = [];
    editor.dispatchEvent = (ev) => sent.push(ev.detail.config);
    const change = (value) => editor._form.listeners["value-changed"]({ detail: { value } });
    change({ ...editor._form.data, title: "Garden" });
    assert.equal(sent.at(-1).outdoor, undefined, `${tag}: the guess is not written`);
    change({ ...editor._form.data, outdoor: false });
    assert.equal(sent.at(-1).outdoor, false, `${tag}: a change is written`);
    editor.setConfig({ area: "kitchen" });
    assert.equal(editor._form.data.outdoor, false);
  }
});

test("the editor's labels follow a language change", () => {
  const editor = new (rc.customElements.get("room-switch-card-editor"))();
  editor.appendChild = () => {};
  editor.setConfig({ language: "en" });
  editor.hass = makeHass();
  const label = () => editor._form.computeLabel({ name: "show_power" });
  assert.equal(label(), "Show power draw");
  editor.setConfig({ language: "fr" });
  assert.equal(label(), "Afficher la consommation");
});

test("the sensors card redraws its \"since\" labels every minute, and stops once detached", () => {
  const card = new cards["room-sensors-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  card.connectedCallback();
  let label = "5 min";
  card._ago = () => label;
  card.hass = makeHass(); // the diagnostic door is open
  assert.match(card.shadowRoot.innerHTML, /5 min/);
  label = "6 min";
  rc.window.tick();
  assert.match(card.shadowRoot.innerHTML, /6 min/, "redrawn without a new hass");
  card.disconnectedCallback();
  assert.equal(rc.window.intervals.size, 0);
});

test("Spanish light tiles take the feminine state, plugs the masculine", () => {
  const lights = new cards["room-lights-card"]();
  lights._config = { language: "es" };
  assert.equal(lights._t("on"), "Encendida");
  const plugs = new cards["room-switch-card"]();
  plugs._config = { language: "es" };
  assert.equal(plugs._t("on"), "Encendido");
});

test("both overviews unfold and fold a room the same way, and fold it on an outside click", () => {
  for (const tag of ["room-overview-card", "room-environment-overview-card"]) {
    const card = new (rc.customElements.get(tag))();
    const panel = { ...fakeNode(), innerHTML: "<x>", hidden: false };
    card.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
    let renders = 0;
    card._render = () => renders++;
    card._rooms = card._items = [{ id: "kitchen" }, { id: "office" }];
    card._panelArea = "stale";
    card._tap("kitchen");
    assert.equal(card._openArea, "kitchen", tag);
    assert.equal(card._panelArea, null, tag);
    assert.equal(renders, 1, tag);
    card._details = [{}];
    card._detail = {};
    card._tap("kitchen"); // same tile again: folded back
    assert.equal(card._openArea, null, tag);
    assert.equal(panel.hidden, true, tag);
    assert.equal(panel.innerHTML, "", tag);
    assert.ok(tag === "room-overview-card" ? card._details.length === 0 : card._detail === null, tag);
    card._openArea = "office";
    card._onOutside({ composedPath: () => [{ localName: "hui-view" }] });
    assert.equal(card._openArea, null, tag);
    card._panelArea = "office";
    card.setConfig({});
    assert.equal(card._panelArea, null, tag);
  }
});

test("an outside click cancels the Overview's confirmation before folding the room", () => {
  const card = new cards["room-overview-card"]();
  const order = [];
  card._confirm = [{ id: "switch.coffee_plug" }];
  card._closeConfirm = () => order.push("confirm");
  card._toggle = () => order.push("fold");
  card._openArea = "kitchen";
  card._onOutside({ composedPath: () => [{ localName: "hui-view" }] });
  assert.deepEqual(order, ["confirm", "fold"]);
});

test("the Plugs card's confirmation shows the room's current power, not the one seen when the room was unfolded", () => {
  const { overview, nodes } = overviewSetup({ plugs_off_button: true, language: "en" }, withWatts(12));
  overview._toggle("kitchen");
  const plugs = overview._details.find((el) => el._config.type === "custom:room-switch-card");
  assert.ok(plugs, "the Plugs card is in the room details");
  overview.hass = withWatts(1500); // same entities: the panel is kept, not rebuilt
  assert.equal(overview._rooms[0].watts, 1500);
  plugs._confirmOff(["switch.coffee_plug"]);
  const box = nodes[".confirm"].innerHTML;
  assert.match(box, /Kitchen · 1[.,]5 kW/);
  assert.doesNotMatch(box, /12 W/);
});

test("the Plugs card's confirmation still lists its plugs once the room is no longer among the rooms shown", () => {
  const { overview, nodes } = overviewSetup({ plugs_off_button: true, language: "en" }, withWatts(12));
  overview._toggle("kitchen");
  const plugs = overview._details.find((el) => el._config.type === "custom:room-switch-card");
  overview._rooms = []; // e.g. compact mode, the room went idle in between
  plugs._confirmOff(["switch.coffee_plug"]);
  assert.match(nodes[".confirm"].innerHTML, /Coffee plug/);
  assert.match(nodes[".confirm"].innerHTML, /Kitchen/);
});

// The kitchen with a light and a plug, and with or without its (closed) door sensor.
const doorHass = (door) => {
  const h = makeHass();
  for (const id of door ? ["binary_sensor.diag_door"] : ["binary_sensor.door", "binary_sensor.diag_door"]) {
    delete h.entities[id];
    delete h.states[id];
  }
  return h;
};

test("a door sensor added to an idle room updates the header and tile from 'all quiet' to 'all closed'", () => {
  const { overview, nodes } = overviewSetup({ language: "en" }, doorHass(false));
  assert.match(nodes[".head"].innerHTML, /All quiet/);
  assert.match(nodes[".grid"].innerHTML, /All quiet/);
  overview.hass = doorHass(true); // registry change only: the door is closed, no aggregate moves
  assert.match(nodes[".head"].innerHTML, /All closed/);
  assert.match(nodes[".grid"].innerHTML, /All closed/);
  overview.hass = doorHass(false); // and back when it is removed
  assert.match(nodes[".head"].innerHTML, /All quiet/);
  assert.match(nodes[".grid"].innerHTML, /All quiet/);
});

// The room cards unfolded in an overview's panel are custom elements with no display of their own: inline, they wrap
// their block <ha-card>, and the separator drawn by `.panel > * + *` (border-top) only paints on an empty first line
// box, so the Sensors, Lights and Plugs cards ran together with no line between them.
test("the room cards unfolded in an overview's panel are blocks, so their separator spans the panel", () => {
  const rules = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const blockChildren = (css) =>
    rules(css).some(([, sel, body]) => sel.split(",").some((s) => s.trim() === ".panel > *") && /\bdisplay:\s*block\b/.test(body));
  for (const tag of ["room-overview-card", "room-environment-overview-card"]) {
    const card = rc.customElements.get(tag);
    assert.ok(blockChildren(`${rc.RC_BASE_STYLES}${card.styles}`), tag);
  }
});

// The open room shows its room cards (one per kind it has), and they, not a plain list, follow the states: an entity
// becoming unavailable leaves the panel as is and reaches the room card through its hass.
test("the Overview unfolds a room into its room cards, kept and fed with every hass update", () => {
  const { overview, nodes } = overviewSetup({ language: "en" });
  overview._toggle("kitchen");
  const tags = overview._details.map((el) => el._config.type);
  assert.deepEqual([...tags], ["custom:room-sensors-card", "custom:room-lights-card", "custom:room-switch-card"]);
  assert.deepEqual([...nodes[".panel"].children], [...overview._details]);
  const before = [...overview._details];
  const h = makeHass();
  h.states["binary_sensor.door"] = { ...h.states["binary_sensor.door"], state: "unavailable" };
  overview.hass = h;
  assert.deepEqual([...overview._details], before, "same cards, not rebuilt");
  for (const el of overview._details) assert.equal(el._hass, h);
});

test("the Overview only unfolds the room cards of the kinds a room has", () => {
  const h = makeHass();
  for (const id of Object.keys(h.states)) if (!id.startsWith("light.")) delete h.states[id];
  const { overview } = overviewSetup({ language: "en", zoom: false }, h);
  overview._toggle("kitchen");
  assert.deepEqual([...overview._details.map((el) => el._config.type)], ["custom:room-lights-card"]);
});

// The kitchen with its door sensor unavailable (the diagnostic door left out: it is open).
const deadDoor = (state = "unavailable") => {
  const h = makeHass();
  h.states["binary_sensor.door"] = { ...h.states["binary_sensor.door"], state };
  return h;
};

test("an unavailable door sensor is no all-clear: the card warns, counts it and never hides", () => {
  for (const tag of ["room-sensors-card", "room-sensors-mini-card"]) {
    const card = new cards[tag]();
    card.setConfig({ entities: ["binary_sensor.door"], hide_when_clear: true, language: "en" });
    card.hass = deadDoor();
    assert.notEqual(card.style.display, "none", `${tag} shown`);
    assert.match(card.shadowRoot.innerHTML, /lvl-warn/, tag);
    assert.match(card.shadowRoot.innerHTML, /class="pt">1 unavailable</, tag);
    card.hass = deadDoor("unknown");
    assert.match(card.shadowRoot.innerHTML, /class="pt">1 unavailable</, `${tag} unknown`);
    card.hass = deadDoor("off");
    assert.equal(card.style.display, "none", `${tag} hidden once it reports closed`);
  }
});

test("an unavailable presence sensor alone does not warn", () => {
  const h = makeHass();
  h.entities["binary_sensor.motion"] = { area_id: "kitchen" };
  h.states["binary_sensor.motion"] = { entity_id: "binary_sensor.motion", state: "unavailable", attributes: { device_class: "motion" } };
  const card = new cards["room-sensors-card"]();
  card.setConfig({ entities: ["binary_sensor.door", "binary_sensor.motion"], language: "en" });
  card.hass = h;
  assert.match(card.shadowRoot.innerHTML, /lvl-ok/);
  assert.match(card.shadowRoot.innerHTML, /All closed/);
});

test("the Overview keeps a room with an unavailable sensor among the rooms needing a look, and warns", () => {
  const h = deadDoor();
  h.states["binary_sensor.diag_door"] = { ...h.states["binary_sensor.diag_door"], state: "off" };
  h.states["light.ceiling"] = { ...h.states["light.ceiling"], state: "off" };
  h.states["switch.coffee_plug"] = { ...h.states["switch.coffee_plug"], state: "off" };
  const { nodes } = overviewSetup({ language: "en" }, h);
  assert.match(nodes[".grid"].innerHTML, /data-area="kitchen"/);
  assert.match(nodes[".grid"].innerHTML, /class="room lvl-warn/);
  assert.match(nodes[".grid"].innerHTML, /1 unavailable/);
  assert.match(nodes[".head"].innerHTML, /1 unavailable/);
});

test("from the keyboard: Shift+Enter and the context-menu key open the details, arrows step a drag", () => {
  const t = pressSetup();
  t.tile.fire("keydown", { key: "Enter", shiftKey: true });
  t.tile.fire("keydown", { key: "ContextMenu" });
  t.tile.fire("keydown", { key: "ContextMenu", repeat: true });
  assert.deepEqual(t.calls, ["hold", "hold"]);
  t.tile.fire("keydown", { key: "ArrowRight" }); // no drag on this tile: nothing
  assert.deepEqual(t.calls, ["hold", "hold"]);
  const tile = fakeTile();
  const steps = [];
  t.card._bindPress(tile, { onTap() {}, onHold() {}, drag: { move() {}, end() {}, step: (d) => steps.push(d) } });
  tile.fire("keydown", { key: "ArrowRight" });
  tile.fire("keydown", { key: "ArrowLeft" });
  assert.deepEqual(steps, [10, -10]);
});

test("the arrow keys dim a dimmable light by 10 %, within 1-100 %", () => {
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen" });
  const calls = [];
  const h = makeHass({ callService: (...a) => calls.push(a) });
  h.states["light.ceiling"] = {
    ...h.states["light.ceiling"],
    attributes: { friendly_name: "Ceiling", brightness: 242, supported_color_modes: ["brightness"] },
  };
  card.hass = h;
  const item = card._items.find((i) => i.id === "light.ceiling");
  assert.ok(item.dimmable);
  const tile = fakeTile();
  const state = { textContent: "" };
  tile.querySelector = (s) => (s === ".state" ? state : { style: {} });
  card._bindTile(tile, item);
  tile.fire("keydown", { key: "ArrowRight" });
  assert.match(state.textContent, /100 %/, "the label follows at once");
  tile.fire("keydown", { key: "ArrowRight" });
  tile.fire("keydown", { key: "ArrowLeft" });
  assert.match(state.textContent, /90 %/);
  assert.deepEqual(calls, [], "nothing sent while stepping");
  tile.fire("keyup", { key: "ArrowLeft" });
  assert.deepEqual(
    calls.map((c) => c[2].brightness_pct),
    [90],
    "95 % → 100 %, a second step up does nothing, then 90 %: one call, on the key's release",
  );
  tile.fire("keyup", { key: "ArrowLeft" });
  assert.equal(calls.length, 1, "nothing left to send");
});

test("keyboard dimming: a held arrow steps at a limited rate, one trailing call after the pause", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen" });
  const calls = [];
  const h = makeHass({ callService: (...a) => calls.push(a) });
  h.states["light.ceiling"] = {
    ...h.states["light.ceiling"],
    attributes: { friendly_name: "Ceiling", brightness: 26, supported_color_modes: ["brightness"] },
  };
  card.hass = h;
  const item = card._items.find((i) => i.id === "light.ceiling");
  const tile = fakeTile();
  const state = { textContent: "" };
  tile.querySelector = (s) => (s === ".state" ? state : { style: {} });
  card._bindTile(tile, item);
  tile.fire("keydown", { key: "ArrowRight", timeStamp: 1000 }); // 10 % → 20 %
  for (let i = 1; i <= 10; i++) {
    // Auto-repeat, ~30 a second: over 330 ms, two more steps.
    tile.fire("keydown", { key: "ArrowRight", repeat: true, timeStamp: 1000 + 33 * i });
  }
  assert.match(state.textContent, /40 %/);
  assert.equal(card._pressing, true, "updates wait until the call is sent");
  assert.deepEqual(calls, []);
  t.mock.timers.tick(299);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1);
  assert.deepEqual(
    calls.map((c) => c[2].brightness_pct),
    [40],
  );
  assert.equal(card._pressing, false);
});

test("powers follow the card's language", () => {
  assert.equal(rc.rcWatts(1234, "en"), "1.2 kW");
  assert.equal(rc.rcWatts(1234, "fr"), "1,2 kW");
  assert.equal(rc.rcWatts(12345, "de"), "12 kW");
  assert.equal(rc.rcWatts(80.4, "fr"), "80 W");
});

// The Lights card's scenes: one scene of the area, a Hue scene of the Hue room named like the area (no area of its
// own, dynamic), a Hue scene of another room and a scene of another area.
const scenesHass = (calls = []) => {
  const h = makeHass({ callService: (...a) => calls.push(a) });
  const st = (entity_id, attributes) => ({ entity_id, state: "2026-01-01T00:00:00Z", attributes, last_changed: "2026-01-01T00:00:00Z" });
  Object.assign(h.entities, {
    "scene.kitchen_dinner": { area_id: "kitchen" },
    "scene.kitchen_relax": { platform: "hue" },
    "scene.office_focus": { platform: "hue" },
    "scene.garden_party": { area_id: "garden" },
  });
  Object.assign(h.states, {
    "scene.kitchen_dinner": st("scene.kitchen_dinner", { friendly_name: "Scene Dinner" }),
    "scene.kitchen_relax": st("scene.kitchen_relax", { friendly_name: "Kitchen Relax", group_name: "Kitchen", is_dynamic: true, brightness: 60 }),
    "scene.office_focus": st("scene.office_focus", { friendly_name: "Office Focus", group_name: "Office" }),
    "scene.garden_party": st("scene.garden_party", { friendly_name: "Party" }),
  });
  return h;
};

test("the lights card: the room's scenes, Hue ones by their Hue room, in a section folded until its title is tapped", () => {
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = scenesHass();
  assert.deepEqual(
    [...card._scenes()].map((x) => [x.id, x.name, x.dynamic]),
    [
      ["scene.kitchen_dinner", "Dinner", false],
      ["scene.kitchen_relax", "Relax", true],
    ],
  );
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<button class="section-title" aria-expanded="false">.*Scenes<\/span><span class="count">2<\/span><ha-icon class="chev" icon="mdi:chevron-right">/s);
  assert.doesNotMatch(html, /class="scene"/, "folded: no chip");
  card._scenesOpen = true;
  card._sig = null;
  card._render();
  const open = card.shadowRoot.innerHTML;
  assert.match(open, /aria-expanded="true">.*icon="mdi:chevron-down"/s);
  assert.match(open, /<button class="scene" data-scene="scene\.kitchen_dinner" title="Activate Dinner">/);
  assert.match(open, /data-scene="scene\.kitchen_relax"/);
  assert.doesNotMatch(open, /office_focus|garden_party/);
});

test("the lights card: a tap on a scene activates it, a dynamic Hue scene through hue.activate_scene", () => {
  const calls = [];
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = scenesHass(calls);
  card._activateScene(null, "scene.kitchen_dinner");
  card._activateScene(null, "scene.kitchen_relax");
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["scene", "turn_on", { entity_id: "scene.kitchen_dinner" }],
    ["hue", "activate_scene", { entity_id: "scene.kitchen_relax", dynamic: true }],
  ]);
});

test("the lights card: a scene never activated (state unknown) can be tapped, an unavailable one cannot", () => {
  const calls = [];
  const h = scenesHass(calls);
  h.states["scene.kitchen_dinner"] = { ...h.states["scene.kitchen_dinner"], state: "unknown" };
  h.states["scene.kitchen_relax"] = { ...h.states["scene.kitchen_relax"], state: "unavailable" };
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = h;
  assert.deepEqual(
    [...card._scenes()].map((x) => [x.id, x.unavailable]),
    [
      ["scene.kitchen_dinner", false],
      ["scene.kitchen_relax", true],
    ],
  );
  card._activateScene(null, "scene.kitchen_dinner");
  card._activateScene(null, "scene.kitchen_relax");
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [["scene", "turn_on", { entity_id: "scene.kitchen_dinner" }]]);
});

test("the lights card: show_scenes: false hides the scenes, `scenes` lists them, a click elsewhere folds them", () => {
  const card = new cards["room-lights-card"]();
  card.setConfig({ area: "kitchen", language: "en", show_scenes: false });
  card.hass = scenesHass();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<button class="section-title"/);
  card.setConfig({ area: "kitchen", language: "en", scenes: ["scene.garden_party", { entity: "scene.office_focus", name: "Work", icon: "mdi:briefcase" }, "scene.missing"] });
  assert.deepEqual(
    [...card._scenes()].map((x) => [x.id, x.name, x.icon]),
    [
      ["scene.garden_party", "Party", "mdi:palette-outline"],
      ["scene.office_focus", "Work", "mdi:briefcase"],
    ],
  );
  card._scenesOpen = true;
  card._onScenesOutside({ composedPath: () => [] });
  assert.equal(card._scenesOpen, false);
  assert.match(card.shadowRoot.innerHTML, /aria-expanded="false"/);
});

test("the lights mini card: no scenes in the compact view, the section once zoomed in", () => {
  const card = new cards["room-lights-mini-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = scenesHass();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<button class="section-title"/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /<button class="section-title"/);
});

test("layout: tiles enlarges the tiles of the lights, plugs and sensors cards and counts taller rows", () => {
  for (const tag of ["room-lights-card", "room-switch-card", "room-sensors-card"]) {
    const Card = rc.cards[tag];
    const card = new Card();
    card.setConfig({ area: "kitchen", layout: "tiles" });
    card.hass = makeHass();
    assert.match(card.shadowRoot.innerHTML, /<ha-card class="[^"]*layout-tiles/, tag);
    const compact = new Card();
    compact.setConfig({ area: "kitchen" });
    compact.hass = makeHass();
    assert.doesNotMatch(compact.shadowRoot.innerHTML, /<ha-card class="[^"]*layout-tiles/, tag);
    assert.ok(card.getCardSize() >= compact.getCardSize(), tag);
  }
});

test("layout: tiles on the sensors mini card shapes its zoomed-in view only (#79)", () => {
  const card = new rc.cards["room-sensors-mini-card"]();
  card.setConfig({ area: "kitchen", layout: "tiles" });
  card.hass = makeHass();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<ha-card class="[^"]*layout-tiles/, "the compact two-line view is unchanged");
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="[^"]*layout-tiles/);
});

test("the sensors card editors offer the layout: compact or tiles (#79)", () => {
  for (const tag of ["room-sensors-card", "room-sensors-mini-card"]) {
    const editor = new (rc.customElements.get(`${tag}-editor`))();
    editor.appendChild = () => {};
    editor.setConfig({ area: "kitchen" });
    editor.hass = makeHass();
    const field = [...editor._form.schema].find((f) => f.name === "layout");
    assert.ok(field, tag);
    assert.deepEqual([...field.selector.select.options].map((o) => o.value), ["compact", "tiles"], tag);
    assert.ok(editor._form.computeHelper({ name: "layout" }), `${tag}: help text`);
  }
});

test("the editor shows included entities written with a name as their entity, and keeps their name (#77)", () => {
  const editor = new (rc.customElements.get("room-lights-card-editor"))();
  editor.appendChild = () => {};
  const config = { area: "kitchen", include: [{ entity: "switch.coffee_plug", name: "Cuisine", icon: "mdi:ceiling-light" }] };
  editor.setConfig(config);
  editor.hass = makeHass();
  assert.deepEqual([...editor._form.data.include], ["switch.coffee_plug"]);
  const field = [...editor._form.schema].flatMap((f) => (f.schema ? [...f.schema] : [f])).find((s) => s.name === "include");
  assert.ok(field && [...field.selector.entity.include_entities].includes("switch.coffee_plug"));
  const sent = [];
  editor.dispatchEvent = (ev) => sent.push(ev.detail.config);
  const fire = (value) => editor._form.listeners["value-changed"]({ detail: { value } });
  fire({ ...editor._form.data, include: ["switch.coffee_plug", "switch.relay"] });
  assert.deepEqual(JSON.parse(JSON.stringify(sent.at(-1).include)), [{ entity: "switch.coffee_plug", name: "Cuisine", icon: "mdi:ceiling-light" }, "switch.relay"]);
});

test("names renames an entity on the card, default kept otherwise (#81)", () => {
  const named = new cards["room-sensors-card"]();
  named.setConfig({ area: "kitchen", names: { "binary_sensor.door": "Front door" } });
  named.hass = makeHass();
  assert.equal(named._collect().find((i) => i.id === "binary_sensor.door")?.name, "Front door");

  const plain = new cards["room-sensors-card"]();
  plain.setConfig({ area: "kitchen" });
  plain.hass = makeHass();
  assert.equal(plain._collect().find((i) => i.id === "binary_sensor.door")?.name, "Door");
});

// Hidden cards drop their slot in a sections view: hui-card reads `hidden` on card-visibility-changed, and keeps the
// card in the DOM (connectedWhileHidden) so that it shows again on its own; never hidden in the editor preview.
const visibilityEvents = (card) => {
  const seen = [];
  card.dispatchEvent = (ev) => {
    if (ev.type === "card-visibility-changed") seen.push(ev.detail.value);
  };
  return seen;
};

test("a hidden card sets `hidden`, tells Lovelace and stays connected; shown again, it clears it", () => {
  const card = new cards["room-sensors-card"]();
  assert.equal(card.connectedWhileHidden, true);
  const seen = visibilityEvents(card);
  card.setConfig({ area: "kitchen", hide_when_clear: true, entities: ["binary_sensor.door"] });
  card.hass = makeHass();
  assert.equal(card.hidden, true);
  assert.equal(card.style.display, "none");
  assert.equal(card.connectedWhileHidden, true);
  assert.equal(card.getCardSize(), 0);
  assert.deepEqual([...seen], [false]);
  card.setConfig({ area: "kitchen", hide_when_clear: false, entities: ["binary_sensor.door"] });
  assert.equal(card.hidden, false);
  assert.equal(card.style.display, "");
  assert.deepEqual([...seen], [false, true]);
});

for (const [flag, value] of [
  ["preview", true],
  ["editMode", true],
]) {
  test(`a card hidden by hide_when_off shows in ${flag}, and hides again once left`, () => {
    const card = new cards["room-lights-card"]();
    const seen = visibilityEvents(card);
    card.setConfig({ area: "kitchen", hide_when_off: true });
    const h = makeHass();
    for (const id of Object.keys(h.states)) if (id.startsWith("light.")) h.states[id] = { ...h.states[id], state: "off" };
    card.hass = h;
    assert.equal(card.hidden, true);
    card[flag] = value;
    assert.equal(card[flag], true);
    assert.equal(card.hidden, false);
    assert.notEqual(card.style.display, "none");
    assert.ok(card.getCardSize() > 0);
    card[flag] = false;
    assert.equal(card.hidden, true);
    assert.deepEqual([...seen], [false, true, false]);
  });
}

test("the mini card is not hidden in the editor preview either", () => {
  const card = new cards["room-sensors-mini-card"]();
  card.preview = true;
  card.setConfig({ area: "kitchen", hide_when_clear: true, entities: ["binary_sensor.door"] });
  card.hass = makeHass();
  assert.equal(card.hidden, false);
  assert.equal(card.getCardSize(), 1);
});

test("the Overview (#142): floors, readings, indicators, every power sensor, names and the Room card as details", () => {
  const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  const hass = makeHass();
  hass.floors = { up: { floor_id: "up", name: "Upstairs", level: 1 }, down: { floor_id: "down", name: "Downstairs", level: 0 } };
  hass.areas.kitchen = { ...hass.areas.kitchen, floor_id: "up" };
  hass.areas.hall = { area_id: "hall", name: "Hall", floor_id: "down" };
  hass.areas.attic = { area_id: "attic", name: "Attic" };
  for (const [id, area, state, attributes] of [
    ["binary_sensor.hall_door", "hall", "off", { device_class: "door" }],
    ["binary_sensor.attic_window", "attic", "off", { device_class: "window" }],
    ["sensor.kitchen_temperature", "kitchen", "21.4", { device_class: "temperature", unit_of_measurement: "°C", state_class: "measurement" }],
    ["sensor.kitchen_humidity", "kitchen", "48", { device_class: "humidity", unit_of_measurement: "%", state_class: "measurement" }],
    ["sensor.fridge_power", "kitchen", "90", { device_class: "power", unit_of_measurement: "W" }],
    ["sensor.oven_power", "kitchen", "1.2", { device_class: "power", unit_of_measurement: "kW" }],
    ["climate.kitchen", "kitchen", "heat", { hvac_action: "heating", current_temperature: 20 }],
  ]) {
    hass.entities[id] = { area_id: area };
    hass.states[id] = st(id, state, attributes);
  }
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, zoom: false, group_by: "floor" };
  overview._hass = hass;
  const rooms = overview._collect();
  assert.deepEqual([...rooms.map((x) => x.id)], ["hall", "kitchen", "attic"], "Downstairs, Upstairs, then no floor");
  const kitchen = rooms.find((x) => x.id === "kitchen");
  assert.deepEqual([...kitchen.readings.map((i) => i.kind)], ["temperature", "humidity"]);
  assert.equal(kitchen.watts, 12 + 90 + 1200, "every power sensor of the room");
  assert.ok(kitchen.indicators.some((i) => i.cls === "heat"), "heating indicator");
  // The rooms with only a power sensor make no room; `power: plugs` keeps the plugs on only
  overview._config = { ...overview._config, power: "plugs" };
  overview._memo = {};
  assert.equal(overview._collect().find((x) => x.id === "kitchen").watts, 12);
  // Excluded power sensors are left out
  overview._config = { ...overview._config, power: "all", exclude: ["sensor.oven_power"] };
  overview._memo = {};
  assert.equal(overview._collect().find((x) => x.id === "kitchen").watts, 102);
  // Without readings nor indicators when turned off
  overview._config = { ...overview._config, show_environment: false, auto_indicators: false };
  overview._memo = {};
  const quiet = overview._collect().find((x) => x.id === "kitchen");
  assert.deepEqual([quiet.readings.length, quiet.indicators.length], [0, 0]);
  // names reach the details; details: room unfolds the Room card
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (q) => (q === ".panel" ? panel : null) };
  overview._config = { ...overview._config, names: { "light.ceiling": "Main light" } };
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  overview._fillPanel();
  assert.ok(panel.children.every((el) => el._config.names?.["light.ceiling"] === "Main light"));
  overview._config = { ...overview._config, details: "room" };
  overview._panelArea = null;
  overview._fillPanel();
  assert.equal(panel.children.at(-1)._config.type, "custom:room-card");
});

test("the Overview (#142): a power sensor nested under one of the same room (Energy dashboard) is not counted twice", async () => {
  const st = (entity_id, state) => ({ entity_id, state, attributes: { device_class: "power", unit_of_measurement: "W" }, last_changed: "2026-01-01T00:00:00Z" });
  const hass = makeHass();
  for (const [id, w] of [["sensor.circuit_power", "500"], ["sensor.oven_power", "300"], ["sensor.lamp_power", "40"]]) {
    hass.entities[id] = { area_id: "kitchen" };
    hass.states[id] = st(id, w);
  }
  // The coffee plug (12 W) and the oven hang under the circuit; the lamp is on its own
  hass.callWS = async () => ({
    device_consumption: [
      { stat_consumption: "sensor.circuit_energy", stat_rate: "sensor.circuit_power" },
      { stat_consumption: "sensor.oven_energy", stat_rate: "sensor.oven_power", included_in_stat: "sensor.circuit_energy" },
      { stat_consumption: "sensor.coffee_energy", stat_rate: "sensor.coffee_power", included_in_stat: "sensor.oven_energy" },
      { stat_consumption: "sensor.lamp_energy", stat_rate: "sensor.lamp_power" },
    ],
  });
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, zoom: false };
  overview._hass = hass;
  overview._render = () => {};
  assert.equal(overview._collect()[0].watts, 500 + 300 + 40 + 12, "before the Energy settings come");
  await new Promise((r) => setTimeout(r, 0));
  overview._memo = {};
  assert.equal(overview._collect()[0].watts, 500 + 40, "the oven and the coffee plug are in the circuit's figure");
  // The circuit left out: the oven counts again, the plug stays under it
  overview._config = { ...overview._config, exclude: ["sensor.circuit_power"] };
  overview._memo = {};
  assert.equal(overview._collect()[0].watts, 300 + 40);
});

test("charter: no filled button — controls, scenes and the confirmation are outlines on a see-through face", () => {
  const T18 = "1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent)";
  const css = ["room-controls-section", "room-lights-card", "room-overview-card"].map((tag) => rc.customElements.get(tag).styles).join("\n");
  for (const [, sel, body] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]*(?:\.cb|\.scene|button\.act|button\.cancel|button\.primary)\b[^{}]*)\{([^}]*)\}/g)) {
    if (/:hover/.test(sel)) continue;
    const bg = body.match(/background(?:-color)?:\s*([^;]+)/);
    if (bg) assert.equal(bg[1].trim(), "transparent", `${sel.trim()} is filled: ${bg[1]}`);
  }
  assert.ok(css.includes(`.cb { all: unset;`) && css.includes(T18));
  assert.match(css, /\.cb\.on \{ color: var\(--k\); border-color: color-mix\(in srgb, var\(--k\) 60%, transparent\); \}/);
  assert.match(css, /\.scene \{[^}]*border-radius: 18px;[^}]*font-size: 13px;/);
  assert.match(css, /\.modal button\.act \{[^}]*border-radius: 18px;/);
  assert.match(css, /\.modal button\.primary \{ border-color: color-mix\(in srgb, var\(--primary-color, #03a9f4\) 60%, transparent\)/);
});

test("overview: a room's lights popup lists its lights with what each supports, and sets them (#147)", () => {
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults };
  const calls = [];
  overview._hass = {
    language: "en",
    states: {
      "light.ceiling": { entity_id: "light.ceiling", state: "on", attributes: { friendly_name: "Ceiling", brightness: 153, supported_color_modes: ["color_temp", "xy"], min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500, color_temp_kelvin: 3000 } },
      "light.lamp": { entity_id: "light.lamp", state: "off", attributes: { friendly_name: "Lamp", supported_color_modes: ["onoff"] } },
    },
    callService: (d, s, data) => calls.push([d, s, data]),
  };
  const ceiling = overview._lightRow("light.ceiling");
  assert.match(ceiling, /Ceiling/);
  assert.match(ceiling, /aria-checked="true"/);
  assert.match(ceiling, /data-k="br"[^>]*>|value="60" data-k="br"/);
  assert.match(ceiling, /min="2200" max="6500" step="50" value="3000" data-k="ct"/);
  assert.match(ceiling, /data-action="lt-color"/);
  // An on/off light: its switch only
  const lamp = overview._lightRow("light.lamp");
  assert.doesNotMatch(lamp, /data-k=/);
  assert.doesNotMatch(lamp, /lt-color/);
  overview._lightInput({ value: "40", dataset: { id: "light.ceiling", k: "br" } });
  overview._lightInput({ value: "4000", dataset: { id: "light.ceiling", k: "ct" } });
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["light", "turn_on", { entity_id: "light.ceiling", brightness_pct: 40 }],
    ["light", "turn_on", { entity_id: "light.ceiling", color_temp_kelvin: 4000 }],
  ]);
});

test("the Overviews follow Home Assistant's own order of the areas and the floors with `sort: ha` (#157)", () => {
  const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });
  const hass = makeHass();
  // Reordered by hand: the registry's order, not by name nor level.
  hass.floors = { up: { floor_id: "up", name: "Upstairs", level: 1 }, down: { floor_id: "down", name: "Downstairs", level: 0 } };
  hass.areas = { zen: { area_id: "zen", name: "Zen room", floor_id: "down" }, attic: { area_id: "attic", name: "Attic", floor_id: "up" }, bath: { area_id: "bath", name: "Bathroom", floor_id: "down" } };
  for (const [id, area] of [["binary_sensor.zen_door", "zen"], ["binary_sensor.attic_window", "attic"], ["binary_sensor.bath_door", "bath"]]) {
    hass.entities[id] = { area_id: area };
    hass.states[id] = st(id, "off", { device_class: "door" });
  }
  const overview = new cards["room-overview-card"]();
  overview._hass = hass;
  const order = (config) => {
    overview._config = { ...cards["room-overview-card"].defaults, zoom: false, ...config };
    overview._memo = {};
    return [...overview._collect().map((x) => x.id)];
  };
  assert.deepEqual(order({}), ["attic", "bath", "zen"], "by name by default");
  assert.deepEqual(order({ sort: "ha" }), ["zen", "attic", "bath"], "Home Assistant's order");
  assert.deepEqual(order({ group_by: "floor" }), ["bath", "zen", "attic"], "floors by level by default");
  assert.deepEqual(order({ sort: "ha", group_by: "floor" }), ["attic", "zen", "bath"], "floors and rooms in Home Assistant's order");
  assert.deepEqual(order({ sort: "ha", rooms: [{ area: "bath" }] }), ["bath", "zen", "attic"], "the `rooms` list still comes first");
});

test("locked plugs (#170): state and power kept, a tap opens the details, turn-everything-off leaves them on", () => {
  const calls = [];
  const setup = (options) => {
    const card = new cards["room-switch-card"]();
    card.setConfig({ area: "kitchen", language: "en", all_off_button: true, ...options });
    card.hass = { ...makeHass(), callService: (...a) => calls.push(a) };
    return card;
  };
  const card = setup({ locked: ["switch.coffee_plug"] });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="tile on locked" data-id="switch.coffee_plug"/);
  assert.match(html, /icon="mdi:lock"/);
  assert.match(html, /On · 12 W/, "state and power draw stay");
  assert.doesNotMatch(html, /pill action/, "no turn-everything-off button when only locked plugs are on");

  // A tap on the locked tile opens the more-info dialog, no service call.
  const tile = fakeTile();
  tile.dataset = { id: "switch.coffee_plug" };
  const opened = [];
  card.dispatchEvent = (ev) => opened.push(ev.detail?.entityId);
  card._bindTile(tile, card._items.find((i) => i.id === "switch.coffee_plug"));
  tile.fire("pointerdown");
  tile.fire("pointerup");
  assert.equal(calls.length, 0);
  assert.deepEqual(opened, ["switch.coffee_plug"]);
  card._allOff({ stopPropagation() {} });
  assert.equal(calls.length, 0, "the locked plug stays on");

  // read_only locks every plug of the card.
  const ro = setup({ read_only: true, include: ["switch.relay"] });
  assert.ok(ro._items.every((i) => i.locked));
  assert.ok(!setup({})._items.some((i) => i.locked));
});

test("locked plugs (#170) reach the Room card's Plugs section and the Overview's details and plugs chip", () => {
  const room = new cards["room-card"]();
  room.setConfig({ area: "kitchen", locked: ["switch.coffee_plug"], read_only: true });
  room._hass = makeHass();
  const plugs = room._kidConfigs().plugs;
  assert.deepEqual([...plugs.locked], ["switch.coffee_plug"]);
  assert.equal(plugs.read_only, true);

  const overview = new cards["room-overview-card"]();
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
  overview._config = { ...cards["room-overview-card"].defaults, plugs_off_button: true, locked: ["switch.coffee_plug"] };
  overview._hass = makeHass();
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  overview._fillPanel();
  const details = panel.children.find((el) => el._config.type === "custom:room-switch-card");
  assert.deepEqual([...details._config.locked], ["switch.coffee_plug"]);
  assert.equal(overview._switchablePlugs(overview._rooms).length, 0);
  const asked = [];
  overview._openConfirm = (p) => asked.push(p);
  overview._headAction("plugs");
  assert.equal(asked.length, 0, "the header chip does not turn the locked plug off");
});

test("locked (#170): a single ID or {entity} items, the More section shows a locked switch with no toggle", () => {
  assert.deepEqual([...rc.rcLockedIds("switch.a")], ["switch.a"]);
  assert.deepEqual([...rc.rcLockedIds(["switch.a", { entity: "switch.b" }, 3, null])], ["switch.a", "switch.b"]);
  assert.deepEqual([...rc.rcLockedIds(undefined)], []);
  const card = new cards["room-switch-card"]();
  card.setConfig({ area: "kitchen", language: "en", locked: "switch.coffee_plug" });
  card.hass = makeHass();
  assert.match(card.shadowRoot.innerHTML, /class="tile on locked"[^>]*title="Coffee — On · 12 W · Locked: cannot be switched from the card"/);
  const mini = new cards["room-switch-mini-card"]();
  mini.setConfig({ area: "kitchen", language: "en", locked: ["switch.coffee_plug"] });
  mini.hass = makeHass();
  assert.match(mini.shadowRoot.innerHTML, /<small>12 W<\/small><ha-icon class="lock"/);
  const room = new cards["room-card"]();
  room.setConfig({ area: "kitchen", locked: "switch.coffee_plug", custom_entities: ["switch.coffee_plug"] });
  room._hass = makeHass();
  assert.deepEqual([...room._kidConfigs().custom.locked], ["switch.coffee_plug"]);
});

test("Overview #173: All quiet stays visible by default and hiding it preserves other statuses", () => {
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, language: "fr" };
  overview._hass = makeHass();
  const idle = { sensors: [] };
  assert.equal(overview._roomState(idle).text, "Tout est calme");
  assert.equal(overview._overviewStatus(0, false), "Tout est calme");
  overview._config.hide_quiet = true;
  assert.equal(overview._roomState(idle).text, "");
  assert.equal(overview._overviewStatus(0, false), "");
  assert.ok(overview._overviewStatus(0, true));
  assert.ok(overview._overviewStatus(1, false));
  assert.ok(overview._overviewStatus(0, false, 1));
});

test("Overview #181: presence is the last chip of the header and of the tiles, not a state line", () => {
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, language: "en" };
  overview._hass = makeHass();
  const room = { sensors: [{ id: "binary_sensor.door" }], occupied: true };
  assert.deepEqual({ ...overview._roomState(room) }, { lvl: "info", text: "All closed", hint: "All closed · Presence" });
  // Someone is in: a room without opening sensors is not said to be quiet.
  assert.deepEqual({ ...overview._roomState({ sensors: [], occupied: true }) }, { lvl: "info", text: "", hint: "Presence" });
  assert.equal(overview._roomState({ ...room, open: 1 }).lvl, "warn");
  // One order for both places: nothing is added to either group of chips after the person icon.
  const source = String(cards["room-overview-card"].prototype._render);
  assert.equal([...source.matchAll(/occupied \? chip\("info", "mdi:account", [^\n]*\n\s*\]\.join\(""\)/g)].length, 2);
});

test("Overview #172: split temperatures include named sensors and reach the details", () => {
  const overview = new cards["room-overview-card"]();
  const hass = makeHass();
  for (const [id, state] of [["sensor.low", "18"], ["sensor.high", "24"]]) {
    hass.entities[id] = { area_id: id === "sensor.low" ? "kitchen" : null };
    hass.states[id] = { entity_id: id, state, attributes: { device_class: "temperature", unit_of_measurement: "°C", state_class: "measurement" } };
  }
  overview._hass = hass;
  overview._config = { ...cards["room-overview-card"].defaults, zoom: false, rooms: [{ area: "kitchen", include: [{ entity: "sensor.high", name: "Upstairs" }] }] };
  assert.equal(overview._readings().kitchen[0].num, 21);
  overview._config.individual_temperatures = true;
  overview._rooms = overview._collect();
  overview._openArea = "kitchen";
  const readings = overview._rooms.find((x) => x.id === "kitchen").readings;
  assert.deepEqual(Array.from(readings, (i) => i.num), [18, 24]);
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (q) => (q === ".phead" ? null : panel) };
  overview._fillPanel();
  const detail = panel.children.at(-1)._config;
  assert.equal(detail.type, "custom:room-environment-card");
  assert.equal(detail.layout, "tiles");
  assert.equal(detail.entities[1].name, "Upstairs");
});

test("Overview editor #173: the French toggle saves only an explicit opt-in", () => {
  const editor = new (rc.customElements.get("room-overview-card-editor"))();
  editor.appendChild = () => {};
  editor.setConfig({ language: "fr" });
  editor.hass = { ...makeHass(), language: "fr" };
  const form = editor._form;
  const field = form.schema.find((f) => f.name === "hide_quiet");
  assert.ok(field.selector.boolean);
  assert.equal(form.computeLabel(field), "Masquer « Tout est calme »");
  assert.equal(form.data.hide_quiet, false);
  const sent = [];
  editor.dispatchEvent = (ev) => sent.push(ev.detail.config);
  for (const hide_quiet of [true, false]) {
    form.listeners["value-changed"]({ detail: { value: { ...form.data, hide_quiet } } });
    assert.equal(sent.at(-1).hide_quiet, hide_quiet || undefined);
  }
});

test("SONOFF BASIC-ZB1GSP (#189): found by its device's model, its settings left out, with its power draw", () => {
  const h = makeHass();
  h.devices = { ...h.devices, zb: { area_id: "kitchen", manufacturer: "SONOFF", model: "Zigbee smart plug with power monitoring", model_id: "BASIC-ZB1GSP" } };
  const add = (id, state, attributes, reg = {}) => {
    h.entities[id] = { device_id: "zb", ...reg };
    h.states[id] = { entity_id: id, state, attributes };
  };
  add("switch.freezer", "on", { friendly_name: "Freezer" });
  add("switch.freezer_network_indicator", "on", { friendly_name: "Freezer Network indicator" }, { entity_category: "config" });
  add("switch.freezer_outlet_control_protect", "on", { friendly_name: "Freezer Outlet control protect" });
  add("switch.freezer_ac_power_max_overload_enable", "off", { friendly_name: "Freezer Ac power max overload enable" });
  add("sensor.freezer_power", "85", { device_class: "power", unit_of_measurement: "W" });
  const card = new cards["room-switch-card"]();
  card.setConfig({ area: "kitchen", language: "en" });
  card.hass = h;
  assert.deepEqual(ids(card._items), ["switch.freezer", "switch.coffee_plug"]);
  assert.equal(card._items[0].watts, 85);

  // ZHA gives the model name in `model`; named like a light, it belongs to the lights.
  h.devices.zb = { area_id: "kitchen", model: "BASIC-ZB1GSP" };
  assert.equal(rc.rcMatchPlug(h, "switch.freezer"), true);
  h.states["switch.freezer"].attributes.friendly_name = "Lampe";
  assert.equal(rc.rcMatchPlug(h, "switch.freezer"), false);
  assert.equal(rc.rcMatchLight(h, "switch.freezer"), true);
  h.states["switch.freezer_outlet_control_protect"].attributes.friendly_name = "Lampe Outlet control protect";
  assert.equal(rc.rcMatchLight(h, "switch.freezer_outlet_control_protect"), false);
});

// Four plugs of the kitchen and a Home Assistant group of two of them (#188).
const groupHass = (calls = []) => {
  const h = makeHass();
  for (const [name, state, watts] of [["tv", "on", 80], ["box", "on", 10], ["amp", "off", 0]]) {
    h.devices[name] = { area_id: "kitchen" };
    h.entities[`switch.${name}`] = { device_id: name };
    h.entities[`sensor.${name}_power`] = { device_id: name };
    h.states[`switch.${name}`] = { entity_id: `switch.${name}`, state, attributes: { friendly_name: name.toUpperCase(), device_class: "outlet" } };
    h.states[`sensor.${name}_power`] = { entity_id: `sensor.${name}_power`, state: String(watts), attributes: { device_class: "power", unit_of_measurement: "W" } };
  }
  return { ...h, callService: (...a) => calls.push(a) };
};
const withHelper = (h, name = "Cinema", members = ["switch.tv", "switch.box"]) => {
  h.entities["switch.cinema"] = { area_id: "kitchen" };
  h.states["switch.cinema"] = { entity_id: "switch.cinema", state: "on", attributes: { friendly_name: name, entity_id: members } };
  return h;
};
const plugsCard = (options, h, tag = "room-switch-card") => {
  const card = new cards[tag]();
  card.setConfig({ area: "kitchen", language: "en", ...options });
  card.hass = h;
  return card;
};
const press = (card, id, item) => {
  const tile = fakeTile();
  tile.dataset = { id };
  card._bindTile(tile, item);
  tile.fire("pointerdown");
  tile.fire("pointerup");
};
const plain = (v) => JSON.parse(JSON.stringify(v));

test("groups of plugs (#188): one tile for the members, each plug counted once", () => {
  const card = plugsCard({ groups: [{ name: "Media", icon: "mdi:television", entities: ["switch.tv", "switch.box", "switch.amp", "switch.gone"] }] }, groupHass());
  assert.equal(card._items.length, 4);
  const [g] = card._groups;
  assert.equal(g.state, "2/3 on · 90 W");
  assert.deepEqual(ids(g.members), ["switch.tv", "switch.box", "switch.amp"]);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, />3 on · 102 W</, "the header counts the plugs, not the group");
  assert.deepEqual([...html.matchAll(/class="tile [^"]*" data-id="([^"]+)"/g)].map((m) => m[1]), ["group:0", "switch.coffee_plug"]);
  // Unfolded: a tile per member, the locked look and the state of each.
  card._toggleGroup("group:0");
  assert.match(card.shadowRoot.innerHTML, /class="group foldable open"[\s\S]*data-id="switch.tv"[\s\S]*data-id="switch.amp"/);
  card.disconnectedCallback();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /data-id="switch.tv"/, "folded back once off the page");
  assert.doesNotMatch(plugsCard({ show_members: false, groups: [{ entities: ["switch.tv"] }] }, groupHass()).shadowRoot.innerHTML, /class="more"/);
});

test("groups of plugs (#188): a tap switches the members that are not locked", () => {
  const calls = [];
  const groups = [{ name: "Media", entities: ["switch.tv", "switch.box", "switch.amp"] }];
  press(plugsCard({ groups }, groupHass(calls)), "group:0");
  press(plugsCard({ groups, locked: ["switch.tv"] }, groupHass(calls)), "group:0");
  // Only locked plugs are on: the tap turns the others on.
  press(plugsCard({ groups, locked: ["switch.tv", "switch.box"] }, groupHass(calls)), "group:0");
  press(plugsCard({ groups, read_only: true }, groupHass(calls)), "group:0");
  assert.deepEqual(plain(calls), [
    ["homeassistant", "turn_off", { entity_id: ["switch.tv", "switch.box"] }],
    ["homeassistant", "turn_off", { entity_id: ["switch.box"] }],
    ["homeassistant", "turn_on", { entity_id: ["switch.amp"] }],
  ]);
});

test("groups of plugs (#188): Home Assistant switch groups, found with their members", () => {
  const calls = [];
  const card = plugsCard({ locked: "switch.box" }, withHelper(groupHass(calls)));
  assert.deepEqual(card._items.length, 4);
  assert.equal(card._groups[0].name, "Cinema");
  press(card, "switch.cinema");
  assert.deepEqual(plain(calls), [["homeassistant", "turn_off", { entity_id: ["switch.tv"] }]], "never the group itself");
  // The group locked: so are its members. Listed under `groups`: renamed, not doubled.
  const locked = plugsCard({ locked: ["switch.cinema"], groups: [{ entity: "switch.cinema", name: "Den" }] }, withHelper(groupHass()));
  assert.deepEqual(plain(locked._groups.map((g) => [g.name, g.locked])), [["Den", true]]);
  assert.ok(locked._entries().some((e) => e.entity === "switch.cinema"), "offered in the editor's lists");
  // Members that are not plugs: left out unless included; a group in a group is followed, a loop stops.
  const h = withHelper(groupHass(), "Boiler and co", ["switch.tv", "switch.boiler"]);
  h.states["switch.boiler"] = { entity_id: "switch.boiler", state: "on", attributes: { friendly_name: "Boiler" } };
  assert.equal(plugsCard({}, h)._groups.length, 0);
  assert.equal(plugsCard({ include: ["switch.cinema"] }, h)._groups.length, 1);
  h.states["switch.nest"] = { entity_id: "switch.nest", state: "on", attributes: { entity_id: ["switch.cinema", "switch.amp", "switch.nest"] } };
  assert.deepEqual([...rc.rcSwitchMembers(h, "switch.nest")], ["switch.tv", "switch.boiler", "switch.amp"]);
});

test("groups of plugs (#188): the mini card, the Room card and the Overview", () => {
  const groups = [{ name: "Media", entities: ["switch.tv", "switch.box", "switch.amp"] }];
  const mini = plugsCard({ groups }, groupHass(), "room-switch-mini-card");
  assert.match(mini.shadowRoot.innerHTML, /data-id="group:0"[^>]*>\s*<ha-icon[^>]*><\/ha-icon><span>Media<\/span><small>2\/3 · 90 W<\/small>/);
  assert.match(mini.shadowRoot.innerHTML, />3\/4 on · 102 W</);
  mini._chipTap("group:0");
  assert.ok(mini._zoomed && mini._openGroups.has("group:0"), "a tap on the pill unfolds the group in the full card");

  const room = new cards["room-card"]();
  room.setConfig({ area: "kitchen", groups, show_members: false });
  room._hass = groupHass();
  assert.deepEqual(plain(room._kidConfigs().plugs.groups), groups);
  assert.equal(room._kidConfigs().plugs.show_members, false);

  // "Prise TV" named like a plug: its members count, not the group; a member with no area counts in the group's room.
  const h = withHelper(groupHass(), "Prise TV", ["switch.tv", "switch.attic"]);
  h.states["switch.attic"] = { entity_id: "switch.attic", state: "on", attributes: { friendly_name: "Attic", device_class: "outlet" } };
  const overview = new cards["room-overview-card"]();
  overview._config = { ...cards["room-overview-card"].defaults, locked: ["switch.cinema"] };
  overview._hass = h;
  const rooms = overview._collect();
  assert.deepEqual(ids(rooms[0].plugs).sort(), ["switch.amp", "switch.attic", "switch.box", "switch.coffee_plug", "switch.tv"]);
  assert.deepEqual(ids(overview._switchablePlugs(rooms)).sort(), ["switch.box", "switch.coffee_plug"]);
});

test("groups of plugs (#188): in the Overview, a member named like a light counts once, a group of other rooms' plugs shows", () => {
  const h = withHelper(groupHass(), "Prise TV", ["switch.tv", "switch.lamp"]);
  h.entities["switch.lamp"] = { area_id: "kitchen" };
  h.states["switch.lamp"] = { entity_id: "switch.lamp", state: "on", attributes: { friendly_name: "Lampe TV", device_class: "outlet" } };
  h.areas = { ...h.areas, attic: { area_id: "attic", name: "Attic" } };
  h.entities["switch.far"] = { area_id: "attic" };
  h.states["switch.far"] = { entity_id: "switch.far", state: "on", attributes: { friendly_name: "Prise far", entity_id: ["switch.box"] } };
  const overview = new cards["room-overview-card"]();
  const panel = fakeNode();
  overview.shadowRoot = { ...fakeNode(), querySelector: (s) => (s === ".panel" ? panel : null) };
  overview._config = { ...cards["room-overview-card"].defaults, zoom: false };
  overview._hass = h;
  const rooms = (overview._rooms = overview._collect());
  const of = (id) => rooms.find((r) => r.id === id);
  assert.deepEqual(ids(of("kitchen").lights), ["light.ceiling", "switch.lamp"]);
  assert.equal(ids(of("kitchen").plugs).includes("switch.lamp"), false);
  assert.equal(of("attic").plugs.length, 0);
  overview._openArea = "attic";
  overview._fillPanel();
  assert.ok(panel.children.some((el) => el._config.type === "custom:room-switch-card"), "the group's tile is in the details");
});

test("groups of plugs (#188): an unavailable Home Assistant group stays a group, without its members in the state", () => {
  const h = withHelper(groupHass(), "Prise TV");
  h.entities["switch.cinema"].platform = "group";
  const gone = (id) => {
    h.states[id] = { ...h.states[id], state: "unavailable", attributes: { friendly_name: h.states[id].attributes.friendly_name, device_class: h.states[id].attributes.device_class } };
  };
  plugsCard({}, h);
  for (const id of ["switch.tv", "switch.box", "switch.cinema"]) gone(id);
  const card = plugsCard({}, h);
  assert.deepEqual(ids(card._groups[0].members).sort(), ["switch.box", "switch.tv"], "the last members seen");
  assert.equal(card._items.some((i) => i.id === "switch.cinema"), false, "not one more plug");
  // Never seen with its members: a tile of its own, nothing to unfold nor to switch.
  h.entities["switch.new"] = { area_id: "kitchen", platform: "group" };
  h.states["switch.new"] = { entity_id: "switch.new", state: "unavailable", attributes: { friendly_name: "Desk" } };
  const listed = plugsCard({ groups: { entity: "switch.new" } }, h);
  const g = listed._groups.find((x) => x.id === "switch.new");
  assert.equal(g.state, "Unavailable");
  assert.equal(g.locked, false);
  assert.doesNotMatch(listed.shadowRoot.innerHTML, /data-group="switch.new"/);
});

test("groups of plugs (#188): a single group and a single entity, with no list", () => {
  const card = plugsCard({ area: undefined, groups: { name: "TV", entities: "switch.tv" } }, groupHass());
  assert.deepEqual(ids(card._groups[0].members), ["switch.tv"]);
  assert.equal(plugsCard({ groups: [null, { name: "T", entities: [null] }] }, groupHass())._groups.length, 0);
});

test("the details of an open room start with its name and a button that folds them (#215)", () => {
  for (const tag of Object.keys(cards).filter((k) => /overview-card$/.test(k) && !k.endsWith("editor"))) {
    const overview = new cards[tag]();
    const [head, name, button, panel] = [fakeNode(), fakeNode(), fakeNode(), fakeNode()];
    const detail = { hidden: true };
    head.querySelector = (q) => (q === "span" ? name : button);
    overview.shadowRoot = { ...fakeNode(), querySelector: (q) => ({ ".phead": head, ".panel": panel, ".detail": detail })[q] ?? null };
    overview._config = { ...cards[tag].defaults };
    overview._hass = makeHass();
    overview._shownRooms = () => [{ id: "kitchen", name: "Kitchen <b>" }];
    overview._render = () => {};
    overview._openArea = "kitchen";
    overview._panelHead();
    assert.deepEqual([detail.hidden, name.textContent, button.title], [false, "Kitchen <b>", "Replier le détail"], tag);
    button.onclick({ detail: 1 });
    assert.deepEqual([overview._openArea, detail.hidden, panel.hidden], [null, true, true], tag);
  }
});

test("the details of a room open under the row of its tile, whatever the columns and the floors", () => {
  const tag = Object.keys(cards).find((k) => /overview-card$/.test(k) && !k.endsWith("editor"));
  const overview = new cards[tag]();
  // "a b c d e", and "#" for a floor's heading
  const place = (layout, open, cols) => {
    const grid = { clientWidth: 0, children: [] };
    const node = (area) => ({
      dataset: area ? { area } : {},
      get nextSibling() { return grid.children[grid.children.indexOf(this) + 1]; },
      after(el) {
        moves++;
        grid.children = grid.children.filter((n) => n !== el);
        grid.children.splice(grid.children.indexOf(this) + 1, 0, el);
      },
    });
    let moves = 0;
    const detail = { parentNode: grid, dataset: {} };
    grid.children = [...[...layout].map((c) => node(c === "#" ? null : c)), detail];
    grid.clientWidth = cols > 1 ? 300 : 0;
    rc.window.getComputedStyle = () => ({ gridTemplateColumns: Array(cols).fill("90px").join(" ") });
    overview.shadowRoot = { ...fakeNode(), querySelector: (q) => (q === ".detail" ? detail : null) };
    overview._openArea = open;
    overview._placeDetail();
    const before = moves;
    overview._placeDetail();
    assert.equal(moves, before, "not moved again");
    return grid.children.map((n) => (n === detail ? "|" : (n.dataset.area ?? "#"))).join("");
  };
  assert.equal(place("abcde", "a", 3), "abc|de");
  assert.equal(place("abcde", "e", 3), "abcde|");
  assert.equal(place("abcde", "b", 1), "ab|cde");
  assert.equal(place("#ab#cde", "a", 3), "#ab|#cde");
  assert.equal(place("#ab#cdef", "d", 2), "#ab#cd|ef");
  assert.equal(place("abc", "gone", 2), "abc|");
});
