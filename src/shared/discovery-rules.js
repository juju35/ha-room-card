import { rcLockedIds } from "./helpers.js";

// ── Discovery rules ──────────────────────────────────────────────────────────
// Smoke, carbon monoxide, gas and water leak detectors are left to ha-safety-card (safety-card, safety-overview-card).
export const RC_OPENING_CLASSES = ["door", "window", "opening", "garage_door"];
export const RC_PRESENCE_CLASSES = ["occupancy", "presence", "motion"];
// A switch driving a light belongs to the lights card, a switch that is a plug to the plugs card.
export const RC_LIGHT_NAME = /(^|\s)(lumi[eè]re|lampe|lamp|light|veilleuse|guirlande)(\s|$)/i;
export const RC_PLUG_NAME = /(^|\s)(prise|multiprise|plug|outlet|socket)(\s|$)/i;
export const RC_HOLD_MS = 500;
export const RC_MOVE_PX = 8;
// A held arrow key repeats some 30 times a second: one brightness step every RC_REPEAT_MS at most.
export const RC_REPEAT_MS = 150;

export const rcIsLightSwitch = (st) => RC_LIGHT_NAME.test(st.attributes.friendly_name || "");
export const rcIsPlug = (st) =>
  !rcIsLightSwitch(st) && (st.attributes.device_class === "outlet" || RC_PLUG_NAME.test(st.attributes.friendly_name || ""));

// What each room card shows, shared with the Overview so that both count the same entities.
// Detections that are not about people, which cameras report as motion: pets never count, vehicles only outdoors.
export const RC_PET = /(^|[\s_.-])(pets?|animals?|animaux|chiens?|chats?|dogs?|cats?)($|[\s_-])/i;
export const RC_VEHICLE = /(^|[\s_.-])(vehicles?|v[ée]hicules?|voitures?|cars?)($|[\s_-])/i;
// An outdoor room, from its name: garden, terrace, loggia, balcony, patio, yard, driveway, porch, gate, parking…
export const RC_OUTDOOR =
  /jardin|terrasse|\blogg?ia|balcon|patio|ext[ée]rieur|cour(\s|$)|all[ée]e|porche|portail|parking|garden|terrace|balcony|outdoor|outside|yard|driveway|porch|gate/i;
export const rcIsOutdoor = (area) => !!area && RC_OUTDOOR.test(`${area.name || ""} ${area.area_id || ""}`);

// Sensors card: door, window and opening sensors, plus presence and motion unless `presence` is false. Camera
// detections count, except pets, and vehicles outside an `outdoor` room.
export const rcMatchSensor = (hass, id, { presence = true, outdoor = false } = {}) => {
  if (!id.startsWith("binary_sensor.")) return false;
  const st = hass.states[id];
  const dc = st?.attributes.device_class;
  if (RC_OPENING_CLASSES.includes(dc)) return true;
  if (presence === false || !RC_PRESENCE_CLASSES.includes(dc)) return false;
  const name = `${id} ${st.attributes.friendly_name || ""}`;
  if (RC_PET.test(name)) return false;
  return outdoor || !RC_VEHICLE.test(name);
};
// Devices that are plugs by their model, whatever the name and device class of their switch (#189): the SONOFF
// BASIC-ZB1GSP has neither. Their settings are switches too, one of them named like a plug ("Outlet control protect"):
// only the switch driving the load counts.
export const RC_PLUG_MODELS = /\bBASIC-ZB1GSP\b/i;
export const RC_PLUG_SETTING = /_(network_indicator|network_led|outlet_control_protect|\w+_overload_enable)(_\d+)?$/i;
export const rcIsPlugModel = (hass, id) => {
  const dev = hass.devices?.[hass.entities?.[id]?.device_id];
  return !!dev && RC_PLUG_MODELS.test(`${dev.model_id || ""} ${dev.model || ""}`);
};
// Lights card: lights (groups excepted) and switches driving a light, configuration and diagnostic entities excepted.
export const rcMatchLight = (hass, id) => {
  const st = hass.states[id];
  if (!st || hass.entities?.[id]?.entity_category) return false;
  if (id.startsWith("light.")) return !Array.isArray(st.attributes.entity_id);
  return id.startsWith("switch.") && rcIsLightSwitch(st) && !(rcIsPlugModel(hass, id) && RC_PLUG_SETTING.test(id));
};
// The switches of a `switch` group (Home Assistant's Group helper, #188), those of a group inside it included, each
// once; null for a switch that is no group. Home Assistant drops the list while every member is unavailable: the last
// one seen is used then, or an empty one when there is none yet.
const RC_GROUP_MEMBERS = new Map();
export const rcSwitchMembers = (hass, id, seen = new Set()) => {
  const st = id?.startsWith("switch.") ? hass.states[id] : null;
  if (!st) return null;
  let list = st.attributes.entity_id;
  if (Array.isArray(list)) RC_GROUP_MEMBERS.set(id, list);
  else if (st.state === "unavailable" && hass.entities?.[id]?.platform === "group") list = RC_GROUP_MEMBERS.get(id) || [];
  else return null;
  seen.add(id);
  const out = [];
  for (const m of list) {
    if (typeof m !== "string" || !m.startsWith("switch.") || seen.has(m)) continue;
    const inner = rcSwitchMembers(hass, m, seen);
    seen.add(m);
    out.push(...(inner ?? [m]));
  }
  return out;
};
// A `switch` group of plugs: named like one, or whose members are all plugs. A group named like a light is one.
export const rcMatchPlugGroup = (hass, id) => {
  const members = rcSwitchMembers(hass, id)?.filter((m) => hass.states[m]);
  const st = hass.states[id];
  if (!members || (!members.length && st.state !== "unavailable") || hass.entities?.[id]?.entity_category || rcIsLightSwitch(st)) return false;
  return rcIsPlug(st) || (members.length > 0 && members.every((m) => rcMatchPlug(hass, m)));
};
// The plugs of a `locked` option (#170), a group listed there standing for its members.
export const rcLockedPlugs = (hass, v) => rcLockedIds(v).flatMap((id) => [id, ...(rcSwitchMembers(hass, id) || [])]);
// Plugs card: switches that are plugs, configuration and diagnostic entities excepted, groups too (rcMatchPlugGroup).
export const rcMatchPlug = (hass, id) => {
  const st = hass.states[id];
  if (!st || !id.startsWith("switch.") || hass.entities?.[id]?.entity_category) return false;
  if (rcSwitchMembers(hass, id)) return false;
  const known = rcIsPlugModel(hass, id);
  if (known && RC_PLUG_SETTING.test(id)) return false;
  return rcIsPlug(st) || (known && !rcIsLightSwitch(st));
};

export const RC_ROOM_ICONS = [
  [/chambre|bedroom|nursery/i, "mdi:bed-outline"],
  [/s[ée]jour|salon|living|lounge/i, "mdi:sofa-outline"],
  [/cuisine|kitchen/i, "mdi:silverware-fork-knife"],
  [/salle (de )?bains?|bath|douche|shower/i, "mdi:shower-head"],
  [/toilettes?|wc|toilet/i, "mdi:toilet"],
  [/entr[ée]e|entrance|hall d.entr|entry/i, "mdi:door"],
  [/couloir|hall|corridor/i, "mdi:arrow-left-right"],
  [/bureau|office|study/i, "mdi:desk"],
  [/garage/i, "mdi:garage"],
  [/terrasse|jardin|balcon|garden|terrace|balcony|patio|ext[ée]rieur|outdoor/i, "mdi:flower-outline"],
  [/buanderie|cellier|laundry|utility/i, "mdi:washing-machine"],
  [/salle [àa] manger|dining/i, "mdi:table-chair"],
];

// The picture of a room (`picture`, #131): a URL or a /local/ path, or `area` for the picture Home Assistant keeps for
// the area; `picture_night` by night when set. Null when there is none.
export const rcRoomPicture = (o, area, night = false) => {
  const p = (night && o?.picture_night) || o?.picture;
  if (!p || typeof p !== "string") return null;
  return p === "area" ? area?.picture || null : p;
};
// A picture's URL for CSS `url()`, quoted, its quotes, backslashes and line breaks escaped.
export const rcCssUrl = (u) => `url("${String(u).replace(/["\\\n\r]/g, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)}")`;
// A `background-position` (`center 30%`, `left top`, `50% 20px`): words, numbers and units only, else none.
export const rcCssPosition = (v) => (typeof v === "string" && /^[a-z0-9.%\s-]{1,40}$/i.test(v.trim()) ? v.trim() : "");

// Icon of a room in the overviews: the area's own icon, or one picked from its name.
export const rcRoomIcon = (area) => {
  if (area.icon) return area.icon;
  const hit = RC_ROOM_ICONS.find(([re]) => re.test(area.name || area.area_id || ""));
  return hit ? hit[1] : "mdi:home-outline";
};

// `fn(hass)` computed once per entity registry: HA replaces hass.entities only when the registry changes,
// whereas a new hass (and hass.states) comes with every state change of the whole instance.
export const rcPerRegistry = (fn) => {
  const cache = new WeakMap();
  const none = {};
  return (hass) => {
    const reg = hass.entities || none;
    if (!cache.has(reg)) cache.set(reg, fn(hass));
    return cache.get(reg);
  };
};

// The power of a device: its own power sensor, else the one of the device it belongs to — an outlet of a multi-outlet
// plug is a child device of the plug since Home Assistant 2026.12 (Matter, ZHA, HomeKit, UniFi), the plug's power
// sensor staying on the parent.
export const rcDevicePower = (hass, power, device) => power[device] ?? power[hass.devices?.[device]?.parent_device_id];

// Total power of plugs ({ watts, sensor }), each power sensor counted once: the outlets of a plug that only measures
// as a whole share its sensor (null when none reports power).
export const rcSumWatts = (items) => {
  const seen = new Set();
  let total = null;
  for (const i of items) {
    if (i.watts == null || (i.sensor && seen.has(i.sensor))) continue;
    if (i.sensor) seen.add(i.sensor);
    total = (total ?? 0) + i.watts;
  }
  return total;
};

// The sensor entities of each device, in registry order.
export const rcDeviceSensors = rcPerRegistry((hass) => {
  const out = {};
  for (const [id, r] of Object.entries(hass.entities || {})) {
    if (r.device_id && id.startsWith("sensor.")) (out[r.device_id] ||= []).push(id);
  }
  return out;
});

// Power sensor (device class power, W or kW) of each device; only the device's own sensors are read.
// Settled per registry like rcDeviceSensors (a device_class next to never changes), except for the devices with a
// sensor that has no state yet (an integration still loading after a restart): those are looked at again on every
// call until all their sensors report, so their power sensor is not missed until the next registry change.
export const rcPowerCache = rcPerRegistry((hass) => ({ found: {}, pending: new Set(Object.keys(rcDeviceSensors(hass))) }));
export const rcPowerSensors = (hass) => {
  const cache = rcPowerCache(hass);
  if (!cache.pending.size) return cache.found;
  const sensors = rcDeviceSensors(hass);
  for (const device of cache.pending) {
    const ids = sensors[device] || [];
    const id = ids.find((s) => hass.states[s]?.attributes.device_class === "power");
    if (id) cache.found[device] = id;
    if (id || ids.every((s) => hass.states[s])) cache.pending.delete(device);
  }
  return cache.found;
};

// Whether power sensor `id` is already counted by an upstream sensor among `here` (`upstream`: { sensor: its
// upstream device's sensor }, as the Energy dashboard nests them; a loop stops the walk).
export const rcPowerCovered = (id, here, upstream) => {
  const seen = new Set([id]);
  for (let up = upstream[id]; up && !seen.has(up); up = upstream[up]) {
    if (here.has(up)) return true;
    seen.add(up);
  }
  return false;
};

export const rcWattsOf = (hass, sensorId) => {
  const st = sensorId && hass.states[sensorId];
  const v = st ? Number.parseFloat(st.state) : Number.NaN;
  if (!Number.isFinite(v)) return null;
  return st.attributes.unit_of_measurement === "kW" ? v * 1000 : v;
};

// What a power sensor measures (#197), from the integration behind it and its words: "none" for a figure that is no
// live power (a solar forecast, the installed or peak power of the panels), "solar" for a production, "use" otherwise.
// A solar system's other figures (its load, the grid, the battery, a solar router feeding a water heater) stay a use.
export const RC_FORECAST_PLATFORMS = ["forecast_solar", "solcast_solar", "open_meteo_solar_forecast"];
export const RC_NO_POWER = /forecast|pr[ée]vision|vorhersage|prognos|previs|install(ed|[ée]e?s?)( |$)|cr[êe]te|kwc|kwp/i;
export const RC_SOLAR = /solar|solaire|photovolta|(^| )pv\d*( |$)|(^| )production( |$)/i;
export const RC_SOLAR_RATING = /peak|nominal|rated|estimat/i;
export const RC_NOT_SOLAR =
  /(^| )(load|grid|battery|batterie|consumption|consumed|charg\w*|import\w*|export\w*|r[ée]seau|conso\w*|maison|house|home|routeur|router|divert\w*|verbrauch|netz)( |$)/i;
export const rcPowerKind = (hass, id) => {
  if (RC_FORECAST_PLATFORMS.includes(hass.entities?.[id]?.platform)) return "none";
  const name = `${id.split(".")[1]} ${hass.states[id]?.attributes.friendly_name || ""}`.replace(/[^\p{L}\p{M}\d]+/gu, " ");
  if (RC_NO_POWER.test(name)) return "none";
  if (!RC_SOLAR.test(name) || RC_NOT_SOLAR.test(name)) return "use";
  return RC_SOLAR_RATING.test(name) ? "none" : "solar";
};
