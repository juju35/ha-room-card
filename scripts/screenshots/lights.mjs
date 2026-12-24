// Renders the lights card with a mock living room and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/lights.mjs
import { pair, shoot, shootTiles } from "./harness.mjs";

// Two ceiling lights, a lamp on a smart plug and a night light.
const LIGHTS = [
  ["light.kitchen", { en: "Kitchen", fr: "Cuisine" }, ["color_temp", "xy"], "mdi:ceiling-light"],
  ["light.living_room", { en: "Living Room", fr: "Salon" }, ["color_temp", "xy"], "mdi:ceiling-light"],
  ["switch.sofa_lamp", { en: "Sofa Lamp", fr: "Lumière Canapé" }, null, "mdi:floor-lamp"],
  ["light.night_light", { en: "Living Room Night Light", fr: "Séjour Veilleuse" }, ["hs"], "mdi:lightbulb-night"],
];
const EVENING = { "light.kitchen": [102, [255, 141, 26]], "switch.sofa_lamp": [], "light.night_light": [64, [120, 90, 255]] };

const SCENES = [
  ["scene.living_room_relax", "Living room Relax", "mdi:sofa", { entity: { area_id: "living_room" } }],
  ["scene.living_room_movie_night", "Living room Movie night", "mdi:movie-open", { entity: { area_id: "living_room" } }],
  ["scene.living_room_bright", "Living room Bright", undefined, { entity: { platform: "hue" }, attributes: { group_name: "Living room", brightness: 100, is_dynamic: false } }],
  ["scene.living_room_savanna_sunset", "Living room Savanna sunset", undefined, { entity: { platform: "hue" }, attributes: { group_name: "Living room", brightness: 70, is_dynamic: true, speed: 60 } }],
];

const icons = ["mdi:lamp", "mdi:sofa", "mdi:movie-open", "mdi:palette-outline", "mdi:ceiling-light", "mdi:floor-lamp", "mdi:lightbulb-night"];
const shots = [...pair("on", { on: EVENING }), ...pair("off", { on: {} })];
const setup = (s, lang) => {
  const states = {};
  const entities = {};
  for (const [entity_id, names, modes, icon] of LIGHTS) {
    const [brightness, rgb] = s.on[entity_id] ?? [];
    const lit = entity_id in s.on;
    const attributes = { friendly_name: names[lang], icon };
    if (modes) Object.assign(attributes, { supported_color_modes: modes, brightness: lit ? brightness : null, rgb_color: lit ? rgb : null });
    states[entity_id] = { entity_id, state: lit ? "on" : "off", attributes };
    entities[entity_id] = { entity_id, area_id: "living_room" };
  }
  const areas = { living_room: { area_id: "living_room", name: lang === "fr" ? "Séjour" : "Living room" } };
  // The scenes shots only: two scenes of the area and two Philips Hue scenes with no area, matched by their Hue room
  // (one of them dynamic). The other shots have no scene, so their captures stay as they are.
  if (s.scenes) {
    for (const [entity_id, name, icon, extra] of SCENES) {
      states[entity_id] = { entity_id, state: "2026-11-13T19:30:00+00:00", attributes: { friendly_name: name, icon, ...extra.attributes } };
      entities[entity_id] = { entity_id, ...extra.entity };
    }
  }
  return { hass: { states, entities, devices: {}, areas, language: lang, locale: { language: lang } }, config: { area: "living_room" } };
};

// Three lights on, for the pictures of the other room types.
const roomHass = ({ name }) => {
  const states = {};
  const entities = {};
  for (const [id, label, icon, brightness, rgb_color] of [
    ["light.ceiling", "Ceiling", "mdi:ceiling-light", 204, [255, 190, 90]],
    ["light.lamp", "Lamp", "mdi:lamp", 128, [255, 150, 60]],
    ["light.mood", "Mood", "mdi:lightbulb-night", 64, [120, 90, 255]],
  ]) {
    states[id] = { entity_id: id, state: "on", attributes: { friendly_name: label, icon, supported_color_modes: ["xy"], brightness, rgb_color } };
    entities[id] = { entity_id: id, area_id: "room" };
  }
  return { states, entities, devices: {}, areas: { room: { area_id: "room", name } }, language: "en", locale: { language: "en" } };
};

await shoot({ prefix: "lights", tag: "room-lights-card", icons, shots, setup });
// The picture of other room types, their furniture and lamps: lights-bedroom, lights-kitchen, lights-bathroom,
// lights-garage, lights-nursery, lights-teen, lights-guest, lights-cinema, lights-gym, lights-games, lights-workshop,
// lights-cellar, lights-attic, lights-veranda, lights-terrace, lights-garden, lights-pool and lights-neutral.
await shoot({
  prefix: "lights",
  tag: "room-lights-card",
  icons,
  shots: [
    ...pair("bedroom", { on: EVENING, room: "bedroom", name: "Bedroom" }),
    ...pair("kitchen", { on: EVENING, room: "kitchen", name: "Kitchen" }),
    ...pair("bathroom", { on: EVENING, room: "bathroom", name: "Bathroom" }),
    ...pair("garage", { on: EVENING, room: "garage", name: "Garage" }),
    ...pair("nursery", { on: EVENING, room: "nursery", name: "Baby's room" }),
    ...pair("teen", { on: EVENING, room: "teen", name: "Teenager's room" }),
    ...pair("guest", { on: EVENING, room: "guest", name: "Guest room" }),
    ...pair("cinema", { on: EVENING, room: "cinema", name: "Home cinema" }),
    ...pair("gym", { on: EVENING, room: "gym", name: "Gym" }),
    ...pair("games", { on: EVENING, room: "games", name: "Games room" }),
    ...pair("workshop", { on: EVENING, room: "workshop", name: "Workshop" }),
    ...pair("cellar", { on: EVENING, room: "cellar", name: "Cellar" }),
    ...pair("attic", { on: EVENING, room: "attic", name: "Attic" }),
    ...pair("veranda", { on: EVENING, room: "veranda", name: "Conservatory" }),
    ...pair("terrace", { on: EVENING, room: "terrace", name: "Terrace" }),
    ...pair("garden", { on: EVENING, room: "garden", name: "Garden" }),
    ...pair("pool", { on: EVENING, room: "pool", name: "Pool" }),
    ...pair("neutral", { on: EVENING, room: "none", name: "Room" }),
  ],
  setup: (s) => ({ hass: roomHass(s), config: { area: "room", room_type: s.room } }),
});
// The tiles layout at a phone's width: one large tile per light, two columns.
await shootTiles({ prefix: "lights", tag: "room-lights-card", icons, setup }, { on: EVENING });
// The Scenes section unfolded (its title clicked).
await shoot({
  prefix: "lights",
  tag: "room-lights-card",
  icons,
  shots: pair("scenes", { on: EVENING, scenes: true }),
  setup: (s, lang) => ({ ...setup(s, lang), open: ".section-title" }),
});
// The mini card, and the same card zoomed in (its zoom button clicked).
await shoot({
  prefix: "lights-mini",
  tag: "room-lights-mini-card",
  icons,
  shots: [...shots, ...pair("zoom", { on: EVENING, zoom: true })],
  setup: (s, lang) => ({ ...setup(s, lang), open: s.zoom && ".zoom" }),
});
