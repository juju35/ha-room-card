// Renders the overview card with a mock home and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/overview.mjs
import { pair, shoot } from "./harness.mjs";

// Mock home: [area, names, [entity_id, names, domain/class, state, extra]].
const ROOMS = [
  ["living_room", { en: "Living room", fr: "Séjour" }, [
    ["binary_sensor.patio_door", { en: "Patio Door Contact", fr: "Capteur Porte Fenêtre Porte" }, "door", "on"],
    ["binary_sensor.living_room_window", { en: "Window Contact", fr: "Capteur Fenêtre Porte" }, "window", "off"],
    ["light.living_room", { en: "Ceiling", fr: "Plafonnier" }, "light", "on", { brightness: 150, rgb_color: [255, 170, 80] }],
    ["light.reading", { en: "Reading Light", fr: "Liseuse" }, "light", "off"],
    ["switch.tv_plug", { en: "TV Plug", fr: "Prise Télé" }, "outlet", "on", { watts: 86 }],
    ["climate.living_room", { en: "Heat pump", fr: "Pompe à chaleur" }, "climate", "heat", { hvac_action: "heating", current_temperature: 20.6, temperature: 21 }],
  ]],
  ["kitchen", { en: "Kitchen", fr: "Cuisine" }, [
    ["binary_sensor.kitchen_window", { en: "Window Contact", fr: "Capteur Fenêtre Porte" }, "window", "on"],
    ["light.kitchen", { en: "Kitchen", fr: "Cuisine" }, "light", "on", { brightness: 255 }],
    ["switch.coffee_plug", { en: "Coffee Machine Plug", fr: "Prise Machine à café" }, "outlet", "on", { watts: 1240 }],
    ["sensor.fridge_power", { en: "Fridge Power", fr: "Puissance Frigo" }, "power", "92"],
  ]],
  ["bedroom_1", { en: "Bedroom 1", fr: "Chambre 1" }, [
    ["binary_sensor.bedroom_1_window", { en: "Window Contact", fr: "Capteur Fenêtre Porte" }, "window", "off"],
    ["light.bedroom_1", { en: "Bedroom 1", fr: "Chambre 1" }, "light", "off"],
  ]],
  ["bedroom_2", { en: "Bedroom 2", fr: "Chambre 2" }, [
    ["binary_sensor.bedroom_2_window", { en: "Window Contact", fr: "Capteur Fenêtre Porte" }, "window", "off"],
    ["binary_sensor.bedroom_2_presence", { en: "Presence Occupancy", fr: "Capteur Présence Occupation" }, "occupancy", "on"],
    ["light.bedroom_2", { en: "Bedroom 2", fr: "Chambre 2" }, "light", "on", { brightness: 60, rgb_color: [140, 110, 255] }],
    ["cover.bedroom_2", { en: "Shutter", fr: "Volet" }, "shutter", "open", { current_position: 60 }],
  ]],
  ["bathroom", { en: "Bathroom", fr: "Salle de bain" }, [
    ["binary_sensor.bathroom_presence", { en: "Presence Occupancy", fr: "Capteur Présence Occupation" }, "occupancy", "off"],
    ["light.bathroom", { en: "Bathroom", fr: "Salle de bain" }, "light", "off"],
  ]],
  ["entrance", { en: "Entrance", fr: "Entrée" }, [
    ["binary_sensor.front_door", { en: "Front Door Contact", fr: "Capteur Porte Entrée Porte" }, "door", "off"],
    ["light.entrance", { en: "Entrance", fr: "Entrée" }, "light", "off"],
  ]],
];

// Each room's floor, temperature (°C) and humidity (%) (#142).
const FLOORS = { ground: { en: "Ground floor", fr: "Rez-de-chaussée", level: 0 }, first: { en: "First floor", fr: "Étage", level: 1 } };
const CLIMATE = {
  living_room: ["ground", 20.6, 46],
  kitchen: ["ground", 22.1, 52],
  entrance: ["ground", 18.4, 50],
  bedroom_1: ["first", 19.2, 55],
  bedroom_2: ["first", 19.8, 51],
  bathroom: ["first", 23.5, 72],
};

const SOLAR_ROOMS = [
  { area: "living_room", solar: "sensor.roof_production", indicators: [{ entity: "media_player.tv", icon: "mdi:television-ambient-light", color: "green" }] },
];

const mockHass = (lang) => {
  const states = {}, entities = {}, devices = {}, areas = {}, floors = {};
  for (const [floor_id, f] of Object.entries(FLOORS)) floors[floor_id] = { floor_id, name: f[lang], level: f.level };
  for (const [area_id, names, items] of ROOMS) {
    const [floor_id, temp, hum] = CLIMATE[area_id];
    areas[area_id] = { area_id, name: names[lang], icon: null, floor_id };
    for (const [kind, value, unit] of [["temperature", temp, "°C"], ["humidity", hum, "%"]]) {
      const id = `sensor.${area_id}_${kind}`;
      const dev = `dev_${area_id}_climate_sensor`;
      devices[dev] = { id: dev, area_id };
      entities[id] = { entity_id: id, device_id: dev, area_id: null, platform: "mock" };
      states[id] = { entity_id: id, state: String(value), attributes: { device_class: kind, unit_of_measurement: unit, state_class: "measurement", friendly_name: kind } };
    }
    for (const [entity_id, n, kind, state, extra = {}] of items) {
      const dev = `dev_${entity_id.split(".")[1]}`;
      devices[dev] = { id: dev, area_id };
      entities[entity_id] = { entity_id, device_id: dev, area_id: null, platform: "mock" };
      const attributes = { friendly_name: n[lang] };
      if (kind === "light") Object.assign(attributes, { supported_color_modes: ["color_temp", "xy"], brightness: state === "on" ? extra.brightness : null, rgb_color: state === "on" ? extra.rgb_color : null });
      else if (kind === "climate") Object.assign(attributes, extra);
      else if (kind === "power") Object.assign(attributes, { device_class: "power", unit_of_measurement: "W" });
      else Object.assign(attributes, { device_class: kind, ...(kind === "shutter" ? extra : {}) });
      states[entity_id] = { entity_id, state, last_changed: new Date(Date.now() - 9 * 60000).toISOString(), attributes };
      if (kind === "outlet") {
        const p = `sensor.${entity_id.split(".")[1]}_power`;
        entities[p] = { entity_id: p, device_id: dev, area_id: null, platform: "mock" };
        states[p] = { entity_id: p, state: String(state === "on" ? extra.watts : 0), attributes: { device_class: "power", unit_of_measurement: "W" } };
      }
    }
  }
  states["sensor.roof_production"] = { entity_id: "sensor.roof_production", state: "1850", attributes: { device_class: "power", unit_of_measurement: "W", friendly_name: "Roof production" } };
  states["media_player.tv"] = { entity_id: "media_player.tv", state: "on", attributes: { friendly_name: "TV" } };
  return { states, entities, devices, areas, floors, language: lang, locale: { language: lang }, config: { unit_system: { temperature: "°C" } } };
};

await shoot({
  prefix: "overview",
  tag: "room-overview-card",
  // "all": every room (detail button pressed); "active": the default view; "details": a room unfolded.
  // "floors" (overview-floors): every room grouped by floor, with readings, power and indicators (#142).
  // "lights" (overview-lights): a long press on a room's lights chip, its lights' settings (#147).
  // "tiles" (overview-tiles): layout: tiles at a phone's width, two rooms per row (#146).
  shots: [...pair("all", { zoom: true }), ...pair("active"), ...pair("details", { open: "living_room" }), ...pair("floors", { zoom: true, group: true }), ...pair("lights", { hold: "living_room" }), ...pair("tiles", { zoom: true, group: true, tiles: true, width: 380 })],
  setup: (s, lang) => ({
    hass: mockHass(lang),
    config: { plugs_off_button: true, ...(s.group ? { group_by: "floor" } : {}),
      // The floors: a room's own indicator (#195), the solar production picked by hand (#197).
      ...(s.group && !s.tiles ? { rooms: SOLAR_ROOMS } : {}), ...(s.tiles ? { layout: "tiles" } : {}) },
    open: s.zoom ? ".zoom" : s.hold ? `hold:.room[data-area="${s.hold}"] .chip.light` : s.open && `.room[data-area="${s.open}"]`,
    wait: s.hold ? 600 : 0,
  }),
});
