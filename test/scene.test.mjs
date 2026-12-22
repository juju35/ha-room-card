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
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3", icon: "mdi:sofa-outline" }), "living");
  assert.equal(rc.rcGuessRoomType({ name: "Zone 3" }), "none");
  assert.equal(rc.rcRoomType({ room_type: "garage" }, { name: "Kitchen" }), "garage");
  assert.equal(rc.rcRoomType({ room_type: "none" }, { name: "Kitchen" }), "none");
  assert.equal(rc.rcRoomType({ room_type: "auto" }, { name: "Kitchen" }), "kitchen");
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
  // The sky behind the loggia drawn whole, the wall of the house behind a door
  assert.match(rc.rcScene("environment", "loggia", { tone: "ok" }, false).wall, /#9fd0f5/);
  assert.doesNotMatch(rc.rcScene("sensors", "loggia", {}, false).wall, /#9fd0f5/);
  assert.equal(rc.rcScene("environment", "bedroom", { tone: "ok" }, false).floor, "parquet");
  assert.equal(rc.rcScene("overview", "kitchen", {}, false).floor, "lawn");
  const lights = rc.rcScene("lights", "kitchen", { lamps: [{ on: true }] }, false);
  assert.equal(lights.floor, "tiles");
  assert.notEqual(lights.svg, rc.rcScene("lights", "bedroom", { lamps: [{ on: true }] }, false).svg, "each room its furniture and lamps");
  assert.match(rc.rcScene("lights", "loggia", {}, false).wall, /#9fd0f5/);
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
  assert.match(html, /class="ground g-tiles"/, "kitchen: tiles");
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
  assert.match(card.shadowRoot.innerHTML, /scale\(0.42 1\)/);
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
  assert.match(card.shadowRoot.innerHTML, /fill="rgb\(255,0,0\)"/);
});

test("Lights: every room type draws one lamp per light, up to three, in its colour; the wall darker when all are off", () => {
  const types = ["none", "living", "bedroom", "kids", "kitchen", "dining", "bathroom", "toilets", "hallway", "entry", "office", "laundry", "loggia", "garage"];
  const colors = ["#010203", "#040506", "#070809", "#0a0b0c"];
  for (const type of types) {
    for (const night of [false, true]) {
      for (const n of [1, 2, 3, 4]) {
        const { svg } = rc.rcScene("lights", type, { lamps: colors.slice(0, n).map((color) => ({ on: true, color })) }, night);
        assert.doesNotMatch(svg, /undefined|NaN/, type);
        assert.equal(svg.match(/class="sc-glow /g).length, Math.min(n, 3), `${type}: ${n} lights`);
        for (const [i, c] of colors.entries()) assert.equal(svg.includes(c), i < Math.min(n, 3), `${type}: light ${i + 1} of ${n}`);
      }
      const off = rc.rcScene("lights", type, { lamps: [{ on: false }, { on: false }, { on: false }] }, night);
      assert.doesNotMatch(off.svg, /class="sc-glow /, `${type}: no glow when off`);
      assert.notEqual(off.wall, rc.rcScene("lights", type, { lamps: [{ on: true }] }, night).wall, `${type}: darker when off`);
    }
  }
});

test("Lights: room_type picks the room of the picture, the area's name otherwise", () => {
  const card = new cards["room-lights-card"]();
  card.attachShadow();
  card.setConfig({ area: "kitchen" });
  card.hass = makeHass();
  assert.match(card.shadowRoot.innerHTML, /class="ground g-tiles"/);
  card.setConfig({ area: "kitchen", room_type: "garage" });
  assert.match(card.shadowRoot.innerHTML, /class="ground g-concrete"/);
});

test("Room scene: the roller shutter down to its position, the radiator or split unit, still when idle (#137)", () => {
  const svg = (s) => rc.rcScene("room", "living", s, false).svg;
  assert.doesNotMatch(svg({}), /sc-shutter|sc-radiator|sc-split/);
  // Open: the box alone; half: slats over half the 34 px window; closed: all of it; the LED blinks while it moves.
  assert.match(svg({ shutter: { pos: 100 } }), /<g class="sc-shutter"><rect x="372" y="7" width="38" height="8"/);
  assert.match(svg({ shutter: { pos: 50 } }), /<g class="sc-shutter"><rect x="376" y="16" width="30" height="17"/);
  assert.match(svg({ shutter: { pos: 0 } }), /<g class="sc-shutter"><rect x="376" y="16" width="30" height="34"/);
  assert.match(svg({ shutter: { pos: 30, moving: true } }), /class="sc-blink" cx="406"/);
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
