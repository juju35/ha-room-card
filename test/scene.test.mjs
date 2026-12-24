// The illustrated header (src/scene.js): room type, night, and pictures that follow the cards' state.
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { load } from "./load.mjs";

const rc = load();
const { cards } = rc;

test("Room type: guessed from the area's name, then its icon; room_type wins, none when unknown", () => {
  assert.equal(rc.rcGuessRoomType({ name: "Chambre enfant" }), "kids");
  assert.equal(rc.rcGuessRoomType({ name: "Salle de bain" }), "bathroom");
  assert.equal(rc.rcGuessRoomType({ name: "Hall d'entrée" }), "entry");
  assert.equal(rc.rcGuessRoomType({ name: "Kitchen" }), "kitchen");
  for (const name of ["Loggia", "Loggia salon", "Logia", "Lógia", "Logie", "Lodžie", "Lodžija", "Loža", "Lođa", "Лоджия", "Лоджія", "Лођа", "Λότζια"]) assert.equal(rc.rcGuessRoomType({ name }), "loggia", name);
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3", icon: "mdi:balcony" }), "loggia");
  for (const name of ["Balcon", "Balcony", "Balcón", "Balcone", "Varanda", "Balkon", "Balkong", "Balkón", "Balkons", "Altan", "Erkély", "Балкон", "Μπαλκόνι"]) assert.equal(rc.rcGuessRoomType({ name }), "loggia", name);
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3", icon: "mdi:sofa-outline" }), "living");
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3" }), "none");
  assert.equal(rc.rcRoomType({ room_type: "garage" }, { name: "Kitchen" }), "garage");
  assert.equal(rc.rcRoomType({ room_type: "none" }, { name: "Kitchen" }), "none");
  assert.equal(rc.rcRoomType({ room_type: "auto" }, { name: "Kitchen" }), "kitchen");
});

test("Room type: every room is guessed from its name", () => {
  const names = {
    nursery: ["Nursery", "Chambre bébé", "Baby's room"],
    teen: ["Chambre ado", "Teen bedroom", "Jugendzimmer"],
    guest: ["Chambre d'amis", "Guest room", "Gästezimmer"],
    cinema: ["Home cinéma", "Heimkino", "Sala de cine", "Cinema"],
    gym: ["Salle de sport", "Gym", "Palestra"],
    games: ["Games room", "Billard", "Sala giochi"],
    workshop: ["Atelier", "Workshop", "Werkstatt"],
    cellar: ["Cave", "Basement", "Keller"],
    attic: ["Grenier", "Attic", "Dachboden"],
    veranda: ["Véranda", "Conservatory", "Wintergarten", "Jardin d'hiver"],
    terrace: ["Terrasse", "Patio", "Terraza"],
    garden: ["Jardin", "Garden", "Garten", "Jardín"],
    pool: ["Piscine", "Swimming pool", "Pool"],
  };
  for (const [type, list] of Object.entries(names)) for (const name of list) assert.equal(rc.rcGuessRoomType({ name }), type, name);
  // What was guessed before stays: a room is not outdoors for a word of its name.
  for (const [name, type] of [["Salle de bain amis", "bathroom"], ["Guest toilet", "toilets"], ["Salon terrasse", "living"], ["Garden bedroom", "bedroom"], ["Salle de jeux", "kids"], ["Garage atelier", "garage"]])
    assert.equal(rc.rcGuessRoomType({ name }), type, name);
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3", icon: "mdi:pool" }), "pool");
});

test("Every card of a room draws its furniture, the neutral room's when there is none", () => {
  const states = { lights: { lamps: [{ on: true }] }, sensors: {}, environment: { tone: "ok" }, plugs: { on: [true] }, room: {} };
  for (const [theme, s] of Object.entries(states)) {
    const drawn = ["none", ...rc.RC_ROOM_TYPES].map((type) => rc.rcScene(theme, type, s, false).svg);
    assert.equal(new Set(drawn).size, drawn.length, `${theme}: a picture for each room`);
    assert.equal(rc.rcScene(theme, "unknown", s, false).svg, drawn[0], `${theme}: neutral`);
  }
});

test("Sensors: each room has its kind of door, the front door in the entrance alone", () => {
  const front = /#8f5d33|#83552e/;
  for (const door of [false, true])
    for (const type of ["none", ...rc.RC_ROOM_TYPES]) assert.equal(front.test(rc.rcScene("sensors", type, { door }, false).svg), type === "entry", `${type} ${door ? "open" : "closed"}`);
});

test("Sensors: a patio door opens a glazed door towards the garden, not the window", () => {
  const card = new cards["room-sensors-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen", illustration_theme: "day" });
  const state = (...items) => {
    card._items = items.map(([kind, on]) => ({ kind, on }));
    return JSON.parse(JSON.stringify(card._sceneState()));
  };
  assert.deepEqual(state(["slide", true], ["window", false]), { window: false, door: true, patio: true, motion: false });
  assert.deepEqual(state(["window", true], ["slide", false]), { window: true, door: false, patio: true, motion: false }, "closed: the only door stays glazed");
  assert.deepEqual(state(["door", false], ["slide", false]), { window: false, door: false, patio: false, motion: false });
  assert.deepEqual(state(["door", false], ["slide", true]), { window: false, door: true, patio: true, motion: false }, "the open one shows");
  assert.deepEqual(state(["door", true], ["slide", true]), { window: false, door: true, patio: false, motion: false });
  const svg = (s) => rc.rcScene("sensors", "kitchen", s, false).svg;
  assert.notEqual(svg({ door: true, patio: true }), svg({ door: true }));
  assert.notEqual(svg({ patio: true }), svg({}));
});

test("Outdoors: no lamp hangs from the sky, the door to the house takes the window's place", () => {
  for (const type of ["terrace", "garden", "pool"]) assert.doesNotMatch(rc.rcScene("room", type, { lamp: { on: true } }, false).svg, /class="sc-window"/, type);
  assert.equal(rc.rcScene("room", "garden", {}, false).floor, "lawn");
  // Sensors: the house is lit inside its open door, the garden is not seen through it.
  for (const type of ["loggia", "terrace", "garden", "pool"]) assert.match(rc.rcScene("sensors", type, { door: true }, false).svg, /#ffd97a/, type);
  assert.doesNotMatch(rc.rcScene("sensors", "kitchen", { door: true }, false).svg, /#ffd97a/);
});

test("Night: illustration_theme, else the dark mode alone", () => {
  const sun = (state, darkMode = false) => ({ states: { "sun.sun": { state } }, themes: { darkMode } });
  // The theme decides: a dark theme takes the night picture even while the sun is up, a light theme keeps the day
  // after sunset.
  assert.equal(rc.rcIsNight(sun("above_horizon", true), {}), true);
  assert.equal(rc.rcIsNight(sun("above_horizon"), {}), false);
  assert.equal(rc.rcIsNight(sun("below_horizon"), {}), false);
  assert.equal(rc.rcIsNight(sun("below_horizon", true), {}), true);
  assert.equal(rc.rcIsNight(sun("below_horizon", true), { illustration_theme: "day" }), false);
  assert.equal(rc.rcIsNight(sun("above_horizon"), { illustration_theme: "night" }), true);
  assert.equal(rc.rcIsNight(sun("unavailable"), {}), false);
  assert.equal(rc.rcIsNight({ states: {}, themes: { darkMode: true } }, {}), true);
  assert.equal(rc.rcIsNight({ states: {} }, { illustration_theme: "night" }), true);
});

test("Floor strip: tiles in wet rooms, concrete in the garage, parquet otherwise; lawn under the house", () => {
  assert.equal(rc.rcScene("sensors", "kitchen", {}, false).floor, "tiles");
  assert.equal(rc.rcScene("plugs", "garage", {}, false).floor, "concrete");
  assert.equal(rc.rcScene("environment", "loggia", { tone: "ok" }, false).floor, "deck");
  // The loggia is open: the sky behind it
  assert.match(rc.rcScene("environment", "loggia", { tone: "ok" }, false).walls, /#8fc9f2/);
  assert.doesNotMatch(rc.rcScene("environment", "bedroom", { tone: "ok" }, false).walls, /#8fc9f2/);
  assert.equal(rc.rcScene("environment", "bedroom", { tone: "ok" }, false).floor, "parquet");
  assert.equal(rc.rcScene("overview", "kitchen", {}, false).floor, "lawn");
  const lights = rc.rcScene("lights", "kitchen", { lamps: [{ on: true }] }, false);
  assert.equal(lights.floor, "tiles");
  assert.notEqual(lights.svg, rc.rcScene("lights", "bedroom", { lamps: [{ on: true }] }, false).svg, "each room its furniture and lamps");
  assert.notEqual(rc.rcScene("room", "bedroom", {}, false).svg, rc.rcScene("room", "kitchen", {}, false).svg, "each room its furniture");
  assert.notEqual(rc.rcScene("sensors", "kitchen", {}, true).wall, rc.rcScene("sensors", "kitchen", {}, false).wall);
});

test("The cards draw the banner by default, the classic header with illustration: false", () => {
  const card = new cards["room-sensors-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner/);
  assert.match(html, /class="rc-scene"/);
  assert.match(html, /class="banner f-tiles/, "kitchen: tiles");
  card.setConfig({ area: "kitchen", illustration: false });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="banner/);
});

test("Sensors: an open door opens the door of the picture", () => {
  const card = new cards["room-sensors-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen", illustration_theme: "day" });
  const hass = makeHass();
  hass.states["binary_sensor.door"].state = "on";
  card.hass = hass;
  assert.equal(card._sceneState().door, true);
  const open = card.shadowRoot.innerHTML;
  assert.match(open, /class="sc-blink" cx="272.1"/, "its contact blinks");
  hass.states["binary_sensor.door"].state = "off";
  card.hass = { ...hass };
  assert.notEqual(card.shadowRoot.innerHTML.match(/<svg class="rc-scene"[\s\S]*/)[0], open.match(/<svg class="rc-scene"[\s\S]*/)[0]);
});

test("Plugs: the plugs on carry current; 3 kW together is an overload (amber level, panel in alert)", () => {
  const card = new cards["room-switch-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  const hass = makeHass();
  card.hass = hass;
  assert.equal(JSON.stringify(card._sceneState()), JSON.stringify({ on: [true], total: 1, high: false }));
  hass.states["sensor.coffee_power"].state = "3200";
  card._sig = null;
  card.hass = { ...hass };
  assert.equal(card._sceneState().high, true);
  assert.match(card.shadowRoot.innerHTML, /lvl-high/);
});

test("Plugs: overload_power sets the overload threshold, 0 never warns", () => {
  const hass = makeHass();
  hass.states["sensor.coffee_power"].state = "1500";
  const card = new cards["room-switch-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen", overload_power: 1200 });
  card.hass = hass;
  assert.equal(card._sceneState().high, true);
  card.setConfig({ area: "kitchen", overload_power: 2000 });
  card._sig = null;
  card.hass = { ...hass };
  assert.equal(card._sceneState().high, false);
  hass.states["sensor.coffee_power"].state = "9000";
  card.setConfig({ area: "kitchen", overload_power: 0 });
  card._sig = null;
  card.hass = { ...hass };
  assert.equal(card._sceneState().high, false);
  card.setConfig({ area: "kitchen", overload_power: "abc" });
  card._sig = null;
  card.hass = { ...hass };
  assert.equal(card._sceneState().high, true);
});

test("Lights: the lamps are lit in the lights' colours", () => {
  const card = new cards["room-lights-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  const hass = makeHass();
  hass.states["light.ceiling"].attributes.rgb_color = [255, 0, 0];
  card.hass = hass;
  assert.equal(JSON.stringify(card._sceneState()), JSON.stringify({ lamps: [{ on: true, color: "rgb(255,0,0)" }] }));
  assert.match(card.shadowRoot.innerHTML, /stop-color="#ff0000"/);
});

test("Lights: every room type draws one lamp per light, up to four, in its colour; the room dim when all are off", () => {
  const types = ["none", ...rc.RC_ROOM_TYPES];
  const colors = ["#010203", "#040506", "#070809", "#0a0b0c", "#0d0e0f"];
  for (const type of types) {
    for (const night of [false, true]) {
      for (const n of [1, 2, 3, 4, 5]) {
        const { svg } = rc.rcScene("lights", type, { lamps: colors.slice(0, n).map((color) => ({ on: true, color })) }, night);
        assert.equal(svg.match(/class="sc-glow /g).length, Math.min(n, 4), `${type}: ${n} lights`);
        for (const [i, c] of colors.entries()) assert.equal(svg.includes(c), i < Math.min(n, 4), `${type}: light ${i + 1} of ${n}`);
      }
      const off = rc.rcScene("lights", type, { lamps: [{ on: false }, { on: false }, { on: false }] }, night);
      assert.doesNotMatch(off.svg, /class="sc-glow /, `${type}: no glow when off`);
      assert.notEqual(off.walls, rc.rcScene("lights", type, { lamps: [{ on: true }] }, night).walls, `${type}: dim when off`);
    }
  }
  // Beyond four lights, the lit ones are drawn first.
  const last = rc.rcScene("lights", "living", { lamps: [{}, {}, {}, {}, { on: true, color: "#0d0e0f" }] }, false);
  assert.match(last.svg, /#0d0e0f/);
});

test("Every picture is clean markup, with ids of its own", () => {
  const states = {
    lights: [{}, { lamps: [{ on: true }, { on: false }, { on: true, color: "rgb(1, 2, 3)" }] }],
    sensors: [{}, { door: true, window: true, motion: true }],
    environment: ["", "hot", "cold", "humid", "air"].map((fx) => ({ tone: fx ? "alert" : "ok", fx, top: "21.4°", bottom: "47%" })),
    plugs: [{}, { on: [true, true, true], total: 3, high: true }],
    overview: [{}, { slots: [{ light: true }, { warn: true }, { presence: true }, null] }],
    room: [{}, { lamp: { on: true }, window: true, motion: true, plug: true, shutter: { pos: 40, moving: true }, climate: { action: "heat", cool: false } }, { climate: { action: "cool", cool: true }, garage: { pos: null } }],
  };
  for (const [theme, list] of Object.entries(states)) {
    for (const type of ["none", ...rc.RC_ROOM_TYPES]) {
      for (const night of [false, true]) {
        for (const s of list) {
          const { walls, svg } = rc.rcScene(theme, type, s, night);
          const html = walls + svg;
          assert.doesNotMatch(html, /undefined|NaN|null/, `${theme} ${type}`);
          const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
          assert.equal(new Set(ids).size, ids.length, `${theme} ${type}: ids`);
          for (const [, ref] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), `${theme} ${type}: ${ref}`);
        }
      }
    }
  }
});

test("Lights: room_type picks the room of the picture, the area's name otherwise", () => {
  const card = new cards["room-lights-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  assert.match(card.shadowRoot.innerHTML, /class="banner f-tiles/);
  card.setConfig({ area: "kitchen", room_type: "garage" });
  assert.match(card.shadowRoot.innerHTML, /class="banner f-concrete/);
});

test("Room scene: the roller shutter down to its position, the radiator or split unit, still when idle (#137)", () => {
  const svg = (s) => rc.rcScene("room", "living", s, false).svg;
  assert.doesNotMatch(svg({}), /sc-shutter|sc-radiator|sc-split/);
  // Open: the box alone; half: slats over half the 34 px window; closed: all of it; the LED blinks while it moves.
  assert.match(svg({ shutter: { pos: 100 } }), /<g class="sc-shutter"><rect x="373" y="4" width="48" height="9"/);
  assert.match(svg({ shutter: { pos: 50 } }), /<g class="sc-shutter"><rect x="378" y="14" width="38" height="17"/);
  assert.match(svg({ shutter: { pos: 0 } }), /<g class="sc-shutter"><rect x="378" y="14" width="38" height="34"/);
  assert.match(svg({ shutter: { pos: 30, moving: true } }), /class="sc-blink" cx="416"/);
  // Heating only: the radiator, glowing and its heat rising only while it heats.
  assert.match(svg({ climate: { action: "idle", cool: false } }), /sc-radiator/);
  assert.doesNotMatch(svg({ climate: { action: "idle", cool: false } }), /sc-heat|sc-glow2/);
  assert.match(svg({ climate: { action: "heat", cool: false } }), /sc-heat/);
  // A heat pump: the split unit, blowing warm or cool air.
  assert.doesNotMatch(svg({ climate: { action: "idle", cool: true } }), /sc-air|sc-radiator/);
  assert.match(svg({ climate: { action: "heat", cool: true } }), /<g class="sc-air"[^>]*stroke="#ff8a4c"/);
  assert.match(svg({ climate: { action: "cool", cool: true } }), /<g class="sc-air"[^>]*stroke="#3fa7e8"/);
});

test("Room scene: a windowless room has no window, contact, breeze nor shutter, the rest unchanged (#140)", () => {
  const svg = (s) => rc.rcScene("room", "living", s, false).svg;
  const glass = /class="sc-window"/;
  assert.match(svg({}), glass);
  const busy = { window: true, motion: true, plug: true, lamp: { on: true }, shutter: { pos: 50 }, climate: { action: "heat", cool: false } };
  const bare = svg({ ...busy, windowless: true });
  assert.doesNotMatch(bare, glass);
  assert.doesNotMatch(bare, /sc-shutter/);
  // The window's contact and breeze go with it; the radiator, the plug's current and the lamp stay.
  assert.equal(bare.length < svg(busy).length, true);
  assert.match(bare, /sc-radiator/);
  assert.match(bare, /sc-heat/);
  assert.match(bare, /sc-flow/);
});
