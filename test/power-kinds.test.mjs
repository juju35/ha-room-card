// The overview's own indicators (#195), and the solar production told apart from the consumption (#197).
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { load } from "./load.mjs";

const rc = load();
const { cards } = rc;
const Overview = cards["room-overview-card"];

const add = (hass, id, area, state, attributes = {}, reg = {}) => {
  if (area) hass.entities[id] = { area_id: area, ...reg };
  hass.states[id] = { entity_id: id, state, attributes, last_changed: "2026-01-01T00:00:00Z" };
};
const watt = (name, unit = "W") => ({ device_class: "power", unit_of_measurement: unit, friendly_name: name });
const kitchen = (hass, config = {}) => {
  const card = new Overview();
  card._config = { ...Overview.defaults, zoom: false, ...config };
  card._hass = hass;
  card._render = () => {};
  return { card, room: card._collect().find((x) => x.id === "kitchen") };
};

test("power sensors: a use, a solar production, or a figure that is no live power", () => {
  const hass = makeHass();
  const kind = (id, name, reg) => {
    add(hass, id, "kitchen", "1", watt(name), reg);
    return rc.rcPowerKind(hass, id);
  };
  for (const [id, name] of [["sensor.a1", "Production solaire"], ["sensor.pv1_power", "PV1 power"], ["sensor.a2", "Onduleur photovoltaïque Puissance"], ["sensor.envoy_current_power_production", "Envoy Current power production"]])
    assert.equal(kind(id, name), "solar", name);
  for (const [id, name] of [["sensor.b1", "Fridge Power"], ["sensor.b2", "Solar inverter load power"], ["sensor.b3", "Routeur solaire Puissance"], ["sensor.b4", "Solar battery power"], ["sensor.b5", "Peak power today"]])
    assert.equal(kind(id, name), "use", name);
  for (const [id, name] of [["sensor.c1", "Prévision solaire maintenant"], ["sensor.c2", "Puissance installée"], ["sensor.c3", "Puissance crête"], ["sensor.c4", "Solar peak power"]])
    assert.equal(kind(id, name), "none", name);
  assert.equal(kind("sensor.power_production_now", "Estimated power now", { platform: "forecast_solar" }), "none");
});

test("the overview keeps the solar production and its forecasts out of the room's draw", () => {
  const hass = makeHass();
  add(hass, "sensor.solar_production", "kitchen", "2.3", watt("Production solaire", "kW"));
  add(hass, "sensor.solar_forecast", "kitchen", "2500", watt("Prévision solaire"));
  add(hass, "sensor.oven_power", "kitchen", "300", watt("Oven"));
  assert.deepEqual([kitchen(hass).room.watts, kitchen(hass).room.solar], [312, 2300]);
});

test("rooms[].power and rooms[].solar pick the sensors by hand, from any room", () => {
  const hass = makeHass();
  add(hass, "sensor.roof", null, "800", watt("Roof"));
  add(hass, "sensor.oven_power", "kitchen", "300", watt("Oven"));
  const { room } = kitchen(hass, { rooms: [{ area: "kitchen", power: ["sensor.oven_power"], solar: "sensor.roof" }] });
  assert.deepEqual([room.watts, room.solar], [300, 800], "the coffee plug is not in the list");
  add(hass, "sensor.solar_production", "kitchen", "2000", watt("Production solaire"));
  assert.equal(kitchen(hass, { rooms: [{ area: "kitchen", solar: false }] }).room.solar, null);
  assert.equal(kitchen(hass, { rooms: [{ area: "kitchen", solar: false }] }).room.watts, 312, "nor a consumption");
});

test("the Energy dashboard's solar power wins over the sensors found by their name", async () => {
  const hass = makeHass();
  add(hass, "sensor.roof", "kitchen", "800", watt("Roof"));
  add(hass, "sensor.pv1", "kitchen", "400", watt("PV1"));
  add(hass, "sensor.pv2", "kitchen", "400", watt("PV2"));
  hass.callWS = async () => ({ device_consumption: [], energy_sources: [{ type: "solar", stat_energy_from: "sensor.x", stat_rate: "sensor.roof" }] });
  const { card } = kitchen(hass);
  await new Promise((r) => setTimeout(r, 0));
  const room = card._collect().find((x) => x.id === "kitchen");
  assert.deepEqual([room.watts, room.solar], [12, 800]);
});

test("rooms[].indicators: the Room card's own indicators on a tile of the overview (#195)", () => {
  const hass = makeHass();
  add(hass, "media_player.avr", null, "on", { friendly_name: "AVR" });
  const rooms = [{ area: "kitchen", indicators: [{ entity: "media_player.avr", icon: "mdi:television-ambient-light", color: "green" }] }];
  const own = (config) => kitchen(hass, { rooms, ...config }).room.indicators.filter((i) => i.cls === "custom");
  assert.deepEqual([...own()].map((i) => [i.id, i.icon, i.style]), [["media_player.avr", "mdi:television-ambient-light", "--ind:var(--rc-ok)"]]);
  assert.equal(own({ auto_indicators: false }).length, 1, "kept without the automatic ones");
  hass.states["media_player.avr"].state = "off";
  assert.equal(own().length, 0);
});
