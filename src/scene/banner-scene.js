// ---------------------------------------------------------------------------
// The picture of a card's header, for its room type and its state
// ---------------------------------------------------------------------------
import { countIds, floorSvg, rectSvg, scenePalette, wallSvg } from "./scene-kit.js";
import { environmentScene, houseScene, lightsScene, plugsScene, roomScene, sensorsScene } from "./scene-pictures.js";

// The wall and the floor of each room type (tiles in wet rooms, concrete in the garage, a deck outside, parquet otherwise);

// the sky and the lawn around the house of the overview.
const RC_PLACES = {
  none: ["warm", "parquet"],
  living: ["warm", "parquet"],
  kitchen: ["cool", "tiles"],
  dining: ["peach", "parquet"],
  bedroom: ["lilac", "parquet"],
  kids: ["peach", "parquet"],
  bathroom: ["aqua", "tiles"],
  toilets: ["mint", "tiles"],
  hallway: ["hall", "parquet"],
  entry: ["warm", "tiles"],
  office: ["ice", "parquet"],
  laundry: ["cool", "tiles"],
  loggia: ["deck", "deck"],
  garage: ["ice", "concrete"],
  nursery: ["mint", "parquet"],
  teen: ["ice", "parquet"],
  guest: ["warm", "parquet"],
  cinema: ["lilac", "parquet"],
  gym: ["aqua", "concrete"],
  games: ["peach", "parquet"],
  workshop: ["hall", "concrete"],
  cellar: ["stone", "concrete"],
  attic: ["attic", "parquet"],
  veranda: ["deck", "tiles"],
  terrace: ["deck", "deck"],
  garden: ["deck", "lawn"],
  pool: ["deck", "concrete"],
};
const RC_FLOORS = { parquet: "warm", tiles: "cool", concrete: "front", deck: "deck", lawn: "sky" };

// The lamps' colours come as "#rrggbb" or "rgb(…)": the scenes mix them as "#rrggbb".
const RC_LAMP_COLORS = ["#ffa94d", "#ffc53d", "#ffb35c", "#ffcf6b"];
const rcHexColor = (color, i) => {
  if (/^#[0-9a-f]{6}$/i.test(color || "")) return color;
  const rgb = String(color || "").match(/^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/);
  return rgb ? `#${rgb.slice(1, 4).map((v) => Math.min(255, Math.round(Number(v))).toString(16).padStart(2, "0")).join("")}` : RC_LAMP_COLORS[i];
};

// One lamp for each light; beyond four, the lit ones first.
const rcLamps = (list) => {
  const all = list?.length ? list : [{ on: false }];
  const shown = all.length > 4 ? [...all].sort((a, b) => Number(!!b.on) - Number(!!a.on)).slice(0, 4) : all;
  return shown.map((l, i) => ({ on: !!l.on, color: rcHexColor(l.color, i) }));
};
const RC_THEMES = {
  lights: (k, s, room) => lightsScene(k, room, rcLamps(s.lamps)),
  sensors: (k, s, room) => sensorsScene(k, room, s),
  environment: (k, s, room) => environmentScene(k, room, { ...s, top: s.top ?? "—", bottom: s.bottom ?? "" }),
  plugs: (k, s, room) => plugsScene(k, room, s),
  overview: (k, s) => houseScene(k, s.slots || []),
  room: (k, s, room) => roomScene(k, room, { ...s, lamp: rcLamps([s.lamp || {}])[0] }),
};

// A picture is drawn once for each state it is shown in: the cards are redrawn at every state change of the house.
const rcDrawn = new Map();
const rcOnce = (layer, key, draw) => {
  if (!rcDrawn.has(key)) {
    if (rcDrawn.size > 200) rcDrawn.clear();
    countIds(layer);
    // Half a hundredth of a pixel is enough.
    rcDrawn.set(key, draw().replace(/-?\d*\.\d{3,}/g, (v) => String(Number(Number(v).toFixed(2)))));
  }
  return rcDrawn.get(key);
};

// The whole picture for the card's theme, its room type and state `s`, by day or night `n`: the wall and the floor over
// the card's width (`walls`; dim when every light is off, warmed by the ones on), and the scene over them (`svg`).
export const rcScene = (theme, type, s, n) => {
  const room = type in RC_PLACES ? type : "none";
  const [place, floor] = theme === "overview" ? ["sky", "lawn"] : RC_PLACES[room];
  const ground = RC_FLOORS[floor];
  const k = scenePalette([...WALLS[place].slice(0, 2), ...WALLS[ground].slice(2)], n);
  const lit = theme === "lights" ? (s.lamps || []).find((l) => l.on) : null;
  const air = theme !== "lights" ? "" : lit ? rcHexColor(lit.color, 0) : "off";
  const walls = rcOnce("w", `${place} ${floor} ${n} ${air}`, () => {
    const wash = !air ? "" : air === "off" ? rectSvg(-1200, 0, 1656, 80, k("#5d6470", "#000000"), 0, `opacity="${k(0.16, 0.28)}"`) : rectSvg(-1200, 0, 1656, 80, air, 0, `opacity="${k(0.14, 0.1)}"`);
    return wallSvg(k, place) + wash + floorSvg(k, ground);
  });
  const svg = rcOnce("s", JSON.stringify([theme, room, n, s]), () => RC_THEMES[theme](k, s, room));
  return {
    floor,
    wall: k.wall,
    walls: `<svg class="rc-walls" width="100%" height="90" aria-hidden="true" focusable="false"><svg x="100%" overflow="visible"><g transform="translate(-456 0)">${walls}</g></svg></svg>`,
    svg: `<svg class="rc-scene" viewBox="200 -30 256 120" aria-hidden="true" focusable="false">${svg}</svg>`,
  };
};
