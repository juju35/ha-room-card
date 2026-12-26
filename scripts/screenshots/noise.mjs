// Renders the last night's noise (Environment card and mini card) and the overview's noise view, with a mock home, and
// saves the README screenshots. The clock is fixed one morning, so that every run shows the same night.
// Captures: environment-night-restless, environment-night-calm, environment-night-mini, environment-overview-noise and their
// dark twins: environment-night-restless-dark, environment-night-calm-dark, environment-night-mini-dark, environment-overview-noise-dark.
// Usage: npm install && npm run build && node scripts/screenshots/noise.mjs
import { pair, shoot } from "./harness.mjs";

export const NOW = "2026-01-15T08:20:00";

// [area, name, noise now, how loud the day gets]
const ROOMS = [
  ["bedroom", "Bedroom", 34, 52],
  ["living_room", "Living room", 54, 88],
  ["kitchen", "Kitchen", 49, 90],
  ["office", "Office", 38, 74],
];
const st = (entity_id, state, device_class, unit, friendly_name) => ({ entity_id, state: String(state), last_changed: `${NOW}Z`, attributes: { device_class, unit_of_measurement: unit, friendly_name } });

export const mockHome = (rooms = ROOMS) => {
  const states = {};
  const entities = {};
  const add = (area, s) => {
    states[s.entity_id] = s;
    entities[s.entity_id] = { entity_id: s.entity_id, area_id: area };
  };
  for (const [area, name, noise] of rooms) add(area, st(`sensor.${area}_noise`, noise, "sound_pressure", "dB", `${name} Noise`));
  add("bedroom", st("sensor.bedroom_temperature", 19.2, "temperature", "°C", "Bedroom Temperature"));
  add("bedroom", st("sensor.bedroom_humidity", 52, "humidity", "%", "Bedroom Humidity"));
  add("bedroom", st("sensor.bedroom_co2", 820, "carbon_dioxide", "ppm", "Bedroom CO2"));
  const areas = Object.fromEntries(rooms.map(([area_id, name]) => [area_id, { area_id, name, icon: null }]));
  return { states, entities, devices: {}, areas, language: "en", locale: { language: "en", time_format: "24" } };
};

// The recorder's 5-minute statistics: quiet nights, livelier days, and the bedroom's three peaks (`restless`).
export const recorder = (restless = true) => `window.__ws = async (msg) => {
  if (msg.type !== "recorder/statistics_during_period") return {};
  await new Promise((r) => setTimeout(r, 30));
  const loud = ${JSON.stringify(Object.fromEntries(ROOMS.map(([a, , , max]) => [`sensor.${a}_noise`, max])))};
  const peaks = ${JSON.stringify(restless ? [["03:15", 58, 1], ["00:30", 52, 6], ["06:00", 49, 2]] : [])};
  const end = msg.end_time ? Date.parse(msg.end_time) : Date.now();
  return Object.fromEntries(msg.statistic_ids.map((id, k) => {
    const out = [];
    for (let t = Date.parse(msg.start_time), i = 0; t < end; t += 300000, i++) {
      const d = new Date(t);
      const h = d.getHours() + d.getMinutes() / 60;
      const wave = Math.abs(Math.sin(i * 1.7 + k) * Math.sin(i / 11 + k));
      const asleep = h >= 22.5 || h < 7;
      let max = asleep ? 30 + 5 * wave : 38 + ((loud[id] ?? 40) - 38) * wave;
      if (id === "sensor.bedroom_noise") for (const [at, db, n] of peaks) {
        const s = (h - Number(at.slice(0, 2)) - Number(at.slice(3)) / 60) * 12;
        if (s > -0.01 && s < n - 0.01) max = db;
      }
      const steady = { "sensor.bedroom_temperature": 19.2, "sensor.bedroom_humidity": 52, "sensor.bedroom_co2": 820 }[id];
      if (steady) out.push({ start: t, mean: steady * (1 + 0.06 * Math.sin(((h - 8.4) / 12) * Math.PI)) });
      else out.push({ start: t, mean: Math.min(max, asleep ? 31 + 2 * wave : max - 4), max });
    }
    return [id, out];
  }));
};`;

const card = { setup: () => ({ hass: mockHome(), config: { area: "bedroom" } }), now: NOW };
await shoot({ ...card, prefix: "environment-night", tag: "room-environment-card", shots: pair("restless"), ws: recorder() });
await shoot({ ...card, prefix: "environment-night", tag: "room-environment-card", shots: pair("calm"), ws: recorder(false) });
await shoot({ ...card, prefix: "environment-night", tag: "room-environment-mini-card", shots: pair("mini"), ws: recorder() });
await shoot({ prefix: "environment-overview", tag: "room-environment-overview-card", shots: pair("noise"), ws: recorder(), now: NOW, setup: () => ({ hass: mockHome(), config: { view: "noise" } }) });
