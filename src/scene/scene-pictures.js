// ---------------------------------------------------------------------------
// The pictures of the header, one for each kind of card: its subject in front, in full colour, from its real state
// ---------------------------------------------------------------------------
import { rcEsc } from "./../shared/helpers.js";
import { RC_OPEN_AIR } from "./room-types.js";
import { decorSvg } from "./scene-furniture.js";
import { cloudSvg, dotSvg, fadeSvg, glowSvg, glyphSvg, labelSvg, mixHex, muted, nextId, pairs, pathSvg, rectSvg, seq, shadowSvg, treeSvg } from "./scene-kit.js";

// The coffee machine, the lamp and the computer the plugs feed (Material Design Icons).
export const GLYPHS = {"coffee": "M18 6V4H20V2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H20V20H15.97C17.2 19.09 18 17.64 18 16V11H8V16C8 17.64 8.81 19.09 10.03 20H6V4H8V6C8 6.55 8.45 7 9 7H17C17.55 7 18 6.55 18 6M13 8C13.55 8 14 8.45 14 9S13.55 10 13 10 12 9.55 12 9 12.45 8 13 8Z", "lampdesk": "M10.85,2L9.18,4.5L10.32,5.25L7.14,10C7.1,10 7.05,10 7,10A2,2 0 0,0 5,12C5,12.94 5.66,13.75 6.58,13.95L10.62,20H7V22H17V20H13L8.53,13.28C8.83,12.92 9,12.47 9,12C9,11.7 8.93,11.4 8.8,11.13L12,6.37C11.78,8.05 12.75,9.89 14.45,11L18.89,4.37C17.2,3.24 15.12,3.04 13.65,3.87L10.85,2M18.33,7L16.67,9.5C17.35,9.95 18.29,9.77 18.75,9.08C19.21,8.39 19,7.46 18.33,7Z", "laptop": "M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z"};

// Its lamps, in the order they are given to the lights: pendant, floor lamp, table lamp, ceiling light, garland, lantern, bollard.
const ROOM_LAMPS = {"none": "pppp", "living": "fppt", "kitchen": "pppp", "dining": "pppp", "bedroom": "fppt", "kids": "pfpt", "bathroom": "cccc", "toilets": "cccc", "hallway": "pcpc", "entry": "pppp", "office": "pfpt", "laundry": "cccc", "loggia": "gltt", "garage": "cccc", "nursery": "pfpt", "teen": "pfpt", "guest": "fppt", "cinema": "pcpc", "gym": "cccc", "games": "pppp", "workshop": "cccc", "cellar": "pppp", "attic": "pfpt", "veranda": "pfpt", "terrace": "lbbb", "garden": "lbbb", "pool": "lbbb"};

// How far right the furniture of each room moves.
const FURNITURE_SHIFT = {"living": 0, "kitchen": 4, "dining": 14, "bedroom": 6, "kids": 2, "bathroom": 6, "toilets": 22, "hallway": 10, "entry": 4, "office": 4, "laundry": 8, "loggia": 0, "garage": 4, "nursery": 6, "teen": 4, "guest": 6, "cinema": 6, "gym": 2, "games": 4, "workshop": 4, "cellar": 4, "attic": 2, "veranda": 0, "terrace": 0, "garden": 0, "pool": 0};

// The bulbs of the loggia's string lights.
const STRING_BULBS = [[227, 18], [240, 24], [254, 26], [268, 22], [282, 23], [296, 25], [309, 20]];
const COMFORT_COLORS = {"ok": "#2e9e44", "warn": "#e8920c", "alert": "#e5383b", "cold": "#2f8fd6"};
const FLAKE = "M0 -5V5M-4.3 -2.5L4.3 2.5M-4.3 2.5L4.3 -2.5M-1.5 -4l1.5 1.5l1.5 -1.5M-1.5 4l1.5 -1.5l1.5 1.5";
export const plantSvg = (k, x, m = 0.42, z = 1) =>
  muted(k, `<g transform="translate(${x} 80) scale(${z})"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="#4aa564"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="#2f8048" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="#d0744a"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="#e08a5e"/><path d="M-5.6 -6H5.6" stroke="#a8532f" stroke-width=".8"/></g>`, m);
export const pictureSvg = (k, x, y, w = 26, h = 20, c = "#8fcb9f") =>
  muted(k, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff" stroke="#c99a68" stroke-width="1.7" rx="1"/><path d="M${x + 2} ${y + h - 2}l${w * 0.3} -${h * 0.42}l${w * 0.2} ${h * 0.2}l${w * 0.18} -${h * 0.18}l${w * 0.24} ${h * 0.4}Z" fill="${c}"/><circle cx="${x + w * 0.72}" cy="${y + h * 0.32}" r="${h * 0.11}" fill="#ffc933"/>`, 0.45);

// The furniture of each room type, on both sides of the subject.
export const roomFurniture = (k, r, quiet = 0) => {
  let o = decorSvg(k, r, r !== "none" ? FURNITURE_SHIFT[r] : -6, k(0.48, 0.53) + quiet, null);
  const m = k(0.48, 0.53) + quiet;
  const g = (q) => muted(k, q, m);
  if (["living", "office", "dining"].includes(r)) {
    o += plantSvg(k, 432, m);
  }
  if (["living", "bedroom", "hallway"].includes(r)) {
    o += pictureSvg(k, 400, 8, 26, 20, "#e8a07a");
  }
  if (r === "bedroom") {
    o += g(rectSvg(404, 42, 40, 38, "#b98250", 1) + pathSvg("M406 55h36M406 68h36", "none", "#8a5a34", 1) + [49, 62, 74].map((y) => dotSvg(424, y, 1.2, "#ffd257")).join("") + rectSvg(410, 33, 8, 9, "#4f86c6", 1));
  }
  if (r === "kids") {
    o += g(rectSvg(384, 50, 44, 30, "#ffd98a", 1) + seq(2).flatMap((j) => pairs(["#ff7a90", "#3fb8e8", "#6bb04f"]).map(([i, c]) => rectSvg(386 + i * 14, 53 + j * 13, 12, 11, c, 0.8))).join("") + dotSvg(398, 45, 5, "#e2574c") + pathSvg("M412 50l6 -9l6 9Z", "#7f77dd"));
  }
  if (r === "kitchen") {
    o += g(rectSvg(384, 10, 46, 70, "#eef2f5", 3, 'stroke="#b9c5d1" stroke-width="1"') + pathSvg("M384 34h46", "none", "#b9c5d1", 1.2) + pathSvg("M389 20v9M389 40v16", "none", "#8b98a8", 2) + rectSvg(404, 42, 9, 7, "#ffd166", 0.5) + rectSvg(415, 46, 8, 8, "#7fb0d8", 0.5));
  }
  if (r === "bathroom") {
    o += g(rectSvg(384, 50, 44, 30, "#ffffff", 1.5, 'stroke="#c3ccd6" stroke-width="1"') + pathSvg("M406 51v28", "none", "#c3ccd6", 1) + rectSvg(380, 46, 52, 5, "#eef2f5", 2) + pathSvg("M406 46v-7h7", "none", "#8b98a8", 2.2) + rectSvg(390, 10, 32, 26, "#d6ecf7", 13, 'stroke="#c99a68" stroke-width="1.6"'));
  }
  if (r === "toilets") {
    o += g(rectSvg(386, 16, 34, 3, "#c99a68", 1) + rectSvg(390, 6, 9, 10, "#f3f5f7", 4) + rectSvg(401, 6, 9, 10, "#f3f5f7", 4) + rectSvg(384, 52, 34, 12, "#ffffff", 5, 'stroke="#c3ccd6" stroke-width="1"') + rectSvg(397, 64, 8, 16, "#ffffff", 1, 'stroke="#c3ccd6" stroke-width="1"') + pathSvg("M401 52v-7h7", "none", "#8b98a8", 2.2));
  }
  if (r === "entry") {
    o += g(rectSvg(384, 52, 46, 28, "#b98250", 1) + pathSvg("M384 66h46M407 52v28", "none", "#8a5a34", 1) + rectSvg(390, 12, 30, 32, "#d6ecf7", 15, 'stroke="#c99a68" stroke-width="1.8"') + rectSvg(388, 45, 10, 7, "#e8705a", 1));
  }
  if (r === "laundry") {
    o += g(rectSvg(380, 18, 50, 3, "#c99a68", 1) + rectSvg(384, 7, 9, 11, "#3fb8e8", 1) + rectSvg(396, 5, 8, 13, "#ff8a5c", 1) + rectSvg(408, 9, 16, 9, "#ffffff", 1) + pathSvg("M388 58h36l-4 22h-28Z", "#d8b98a") + pathSvg("M390 58q6 -9 14 -4q8 -7 17 4Z", "#7fb0d8"));
  }
  if (r === "garage") {
    o += g(rectSvg(396, 34, 36, 46, "#c0473c", 2) + pathSvg("M396 44h36M396 54h36M396 64h36", "none", "#8f342b", 1.2) + [38, 48, 58, 69].map((y) => rectSvg(409, y, 10, 2, "#ffd257", 1)).join("") + pathSvg("M402 34v-14M412 34v-18M422 34v-12", "none", "#8b98a8", 2.4));
  }
  if (r === "nursery") {
    o += g(rectSvg(382, 50, 48, 30, "#ffffff", 2, 'stroke="#c3ccd6" stroke-width="1"') + pathSvg("M382 60h48M382 70h48", "none", "#c3ccd6", 1) + [55, 65, 75].map((y) => dotSvg(406, y, 1.4, "#ff9fb5")).join("") + pathSvg("M390 50q-2 -10 6 -10t6 10Z", "#ffe08a") + rectSvg(412, 42, 12, 8, "#8fb4f0", 1));
  }
  if (r === "teen") {
    o += g(rectSvg(380, 54, 52, 3.5, "#c99a68", 1) + pathSvg("M384 57v23M428 57v23", "none", "#8a5a34", 2.6) + rectSvg(388, 32, 32, 19, "#24303d", 1.5) + rectSvg(390, 34, 28, 15, "#7f77dd", 1) + pathSvg("M404 51v3", "none", "#24303d", 3) + rectSvg(400, 70, 18, 10, "#ff8a5c", 2));
  }
  if (r === "guest") {
    o += g(rectSvg(384, 4, 44, 76, "#c99a68", 1.5) + pathSvg("M406 6v72", "none", "#8a5a34", 1.2) + rectSvg(388, 9, 14, 64, "#d9b48a", 1) + rectSvg(410, 9, 14, 64, "#d9b48a", 1) + pathSvg("M403.5 40v7M408.500 40v7", "none", "#59636f", 1.8));
  }
  if (r === "cinema") {
    o += g(rectSvg(384, 34, 18, 46, "#24303d", 2) + dotSvg(393, 45, 4.5, "#59636f") + dotSvg(393, 64, 7, "#59636f") + dotSvg(393, 64, 3, "#8b98a8") + rectSvg(412, 10, 20, 28, "#c23d4a", 1, 'stroke="#c99a68" stroke-width="1.6"') + pathSvg("M418 18l9 6l-9 6Z", "#ffe9a8"));
  }
  if (r === "gym") {
    o += g(rectSvg(382, 56, 50, 3, "#59636f", 1) + rectSvg(382, 70, 50, 3, "#59636f", 1) + pathSvg("M385 54v26M429 54v26", "none", "#59636f", 2.4) + [[392, 52], [407, 52], [421, 52], [399, 66], [415, 66]].map(([x, y]) => pathSvg(`M${x - 4} ${y}h8`, "none", "#8b98a8", 1.8) + rectSvg(x - 6, y - 4, 3.4, 8, "#e2574c", 1) + rectSvg(x + 2.6, y - 4, 3.4, 8, "#e2574c", 1)).join(""));
  }
  if (r === "games") {
    o += g(pathSvg("M386 80V22q0 -8 8 -8h24q8 0 8 8v14l-6 12v32Z", "#4f86c6") + rectSvg(391, 22, 27, 20, "#24303d", 1.5) + dotSvg(399, 31, 3, "#ffc531") + pathSvg("M406 31h1M411 31h1", "none", "#ffffff", 2) + pathSvg("M388 52h30l4 -5h-32Z", "#ffc531") + dotSvg(397, 48, 1.8, "#e2574c") + dotSvg(409, 48, 1.8, "#6bb04f"));
  }
  if (r === "workshop") {
    o += g([22, 42, 62].map((y) => rectSvg(382, y, 50, 3, "#c99a68", 0.6)).join("") + pathSvg("M384 18v62M430 18v62", "none", "#8a5a34", 2.4) + [[388, 12, 12, "#4f86c6"], [403, 9, 9, "#f2b03d"], [415, 13, 12, "#8b98a8"], [388, 30, 16, "#e2574c"], [408, 32, 18, "#6bb04f"], [388, 51, 22, "#d8b98a"], [414, 49, 11, "#4f86c6"]].map(([x, y, w, c]) => rectSvg(x, y, w, (y < 22 ? 22 : y < 42 ? 42 : 62) - y, c, 1)).join(""));
  }
  if (r === "cellar") {
    o += g([20, 40, 60].map((y) => rectSvg(382, y, 50, 3, "#a57a4e", 0.6) + pairs(["#e2574c", "#f2b03d", "#6bb04f", "#b48cff"]).map(([i, c]) => rectSvg(385 + i * 12, y - 11, 8, 11, c, 1.6) + rectSvg(385 + i * 12, y - 13, 8, 2.6, "#f3e3c0", 0.6)).join("")).join("") + pathSvg("M384 8v72M430 8v72", "none", "#8a5a34", 2.4));
  }
  if (r === "attic") {
    o += g(rectSvg(386, 56, 40, 24, "#d9b27c", 1) + pathSvg("M406 56v9M392 73h9", "none", "#a57a4e", 1.8) + rectSvg(392, 38, 28, 18, "#e3c08d", 1) + pathSvg("M406 38v7", "none", "#a57a4e", 1.8));
  }
  if (r === "veranda") {
    o += plantSvg(k, 430, m, 1.7);
  }
  if (RC_OPEN_AIR.includes(r)) {
    o += plantSvg(k, 434, m, 1.2);
  }
  return o;
};
export const glowing = (i, inner) =>
  `<g class="sc-glow sc-g${i % 3}">${inner}</g>`;
export const stringLights = (l, i, k) => {
  const c = l.color;
  let o = "";
  if (l.on) {
    o += glowing(i, [...STRING_BULBS].map(([x, y]) => glowSvg(x, y + 1, 24, c, 0.95)).join(""));
  }
  return o + [...STRING_BULBS].map(([x, y]) => pathSvg(`M${x} ${y - 4}v2`, "none", "#59636f", 1.6) + dotSvg(x, y + 1, 4.4, l.on ? mixHex(c, "#ffffff", 0.4) : k("#efeae0", "#66708a"), `stroke="${l.on ? c : "#c99a4a"}" stroke-width=".9"`) + (l.on ? dotSvg(x - 1.2, y - 0.2, 1.3, "#ffffff") : "")).join("");
};
export const wallLantern = (x, y, l, i, k) => {
  const m = k("#2f3a47", "#aab4c4");
  const c = l.color;
  return (l.on ? glowing(i, glowSvg(x, y + 7, 58, c, 0.8)) : "") + pathSvg(`M${x - 8} ${y - 5}h8v4`, "none", m, 2) +
    pathSvg(`M${x - 7} ${y + 1}l7 -5l7 5Z`, m) + pathSvg(`M${x - 6} ${y + 1}h12l-2 15h-8Z`, l.on ? mixHex(c, "#ffffff", 0.45) : k("#efeae0", "#66708a"), m, 1.4) +
    rectSvg(x - 2, y + 5, 4, 7, l.on ? "#ffffff" : "#b9b4aa", 1.4);
};
// A bollard light, along a path or a pool.
export const bollardLamp = (x, l, i, k) => {
  const m = k("#39424e", "#8a93a3");
  const c = l.color;
  return (l.on ? glowing(i, glowSvg(x, 54, 34, c, k(0.95, 0.75)) + glowSvg(x, 81, 30, c, 0.7, 6)) : "") + rectSvg(x - 3, 56, 6, 25, m, 1) + rectSvg(x - 6, 79, 12, 2.4, m, 1) +
    rectSvg(x - 5, 46, 10, 11, l.on ? mixHex(c, "#ffffff", 0.45) : k("#efeae0", "#66708a"), 1.4, `stroke="${m}" stroke-width="1.2"`) + rectSvg(x - 1.4, 48, 2.8, 8, l.on ? "#ffffff" : "#b9b4aa", 1.2) +
    pathSvg(`M${x - 7} 46.500q7 -6 14 0Z`, m);
};
export const ceilingTube = (x, w, l, i, k) => {
  const c = l.color;
  const o = l.on ? glowing(i, glowSvg(x, 10, w * 1.35, c, k(0.95, 0.7), 62) + fadeSvg(`M${x - w * 0.43} 10H${x + w * 0.43}L${x + w * 0.87} 80H${x - w * 0.87}Z`, c, 0.5, 0.04)) : "";
  return o + rectSvg(x - w / 2, -20, w, 24, k("#39424e", "#8a93a3"), 1) + rectSvg(x - w * 0.45, 4, w * 0.9, 9, l.on ? mixHex(c, "#ffffff", 0.72) : k("#efeae0", "#66708a"), 4, `stroke="${k("#aab4c1", "#66718c")}" stroke-width="1"`);
};
export const lampshade = (cx, top, w1, w2, h, on, c, k) => {
  let i;
  const off = k("#ddd8cf", "#5b6170");
  const f = on ? c : off;
  const d = mixHex(f, "#5a3a10", on ? 0.34 : 0.24);
  const n = 7;
  const xa = (t, b_) => cx - (b_ ? w2 : w1) / 2 + (b_ ? w2 : w1) * t;
  let o = pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}L${cx + w2 / 2} ${top + h}H${cx - w2 / 2}Z`, f);
  if (on) {
    i = nextId();
    o += `<radialGradient id="${i}" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".5" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}L${cx + w2 / 2} ${top + h}H${cx - w2 / 2}Z`, `url(#${i})`);
  }
  o += pathSvg(seq(1, n).map((t) => `M${xa(t / n, 0)} ${top}L${xa(t / n, 1)} ${top + h}`).join(""), "none", d, 0.8, 'opacity=".45"');
  o += pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}`, "none", d, 2) + pathSvg(`M${cx - w2 / 2} ${top + h}H${cx + w2 / 2}`, "none", d, 2.4) +
    pathSvg(`M${cx - w2 / 2 + 1} ${top + h - 3}H${cx + w2 / 2 - 1}`, "none", mixHex(f, "#ffffff", 0.45), 1);
  if (h > 22) {
    o += pathSvg(`M${cx + w2 * 0.24} ${top + h + 1}v7`, "none", k("#8d98a6", "#aab4c4"), 0.9) + dotSvg((cx + w2 * 0.24), top + h + 9.4, 1.7, "#d9b45c");
  }
  return o;
};
export const lampOnFoot = (x, y, h, l, i, k, s_) => {
  const m = k("#39424e", "#8a93a3");
  const top = y - h;
  const c = l.color;
  const o = l.on ? glowing(i, glowSvg(x, top + 14 * s_, 50 * s_, c, k(0.85, 0.7)) + fadeSvg(`M${x - 13 * s_} ${top + 20 * s_}H${x + 13 * s_}L${x + 28 * s_} ${y}H${x - 28 * s_}Z`, c, 0.55, 0.06)) : "";
  return o + rectSvg(x - 1.3, top + 16 * s_, 2.6, h - 16 * s_, m) + rectSvg(x - 9 * s_, y - 2.6, 18 * s_, 2.8, m, 1.4) + lampshade(x, top, 17 * s_, 31 * s_, 19 * s_, l.on, c, k);
};
export const pendantLamp = (x, ln, l, i, k, s_) => {
  const c = l.color;
  const m = k("#39424e", "#8a93a3");
  const h = mixHex(m, "#ffffff", 0.3);
  let o = rectSvg(x - 0.9, -30, 1.8, ln + 30, m) + rectSvg(x - 5 * s_, -1, 10 * s_, 3.4, m, 1.2);
  if (l.on) {
    o += glowing(i, glowSvg(x, ln + 15 * s_, 52 * s_, c, k(0.85, 0.7)) + fadeSvg(`M${x - 17 * s_} ${ln + 16 * s_}H${x + 17 * s_}L${x + 30 * s_} 80H${x - 30 * s_}Z`, c, 0.6, 0.05));
  }
  o += rectSvg(x - 3.4 * s_, ln - 3 * s_, 6.8 * s_, 4.4 * s_, h, 1) + pathSvg(`M${x - 19 * s_} ${ln + 16 * s_}q0 ${-16 * s_} ${19 * s_} ${-16 * s_}t${19 * s_} ${16 * s_}Z`, m) +
    pathSvg(`M${x - 14.5 * s_} ${ln + 12 * s_}q2 ${-8 * s_} ${9 * s_} ${-9.6 * s_}`, "none", h, 1.7 * s_);
  o += `<ellipse cx="${x}" cy="${ln + 16 * s_}" rx="${19 * s_}" ry="${4.6 * s_}" fill="${mixHex(m, "#000000", 0.25)}"/><ellipse cx="${x}" cy="${ln + 16.2 * s_}" rx="${17 * s_}" ry="${3.7 * s_}" fill="${l.on ? c : k("#e3ded4", "#66708a")}"/>`;
  return o + (l.on ? dotSvg(x, ln + 17 * s_, 4 * s_, "#ffffff") : dotSvg(x, ln + 17 * s_, 3.4 * s_, k("#f6f8fa", "#7c879e"), 'stroke="#9aa5b3" stroke-width=".6"'));
};

// Lights: the lamps such a room has, one for each light, in the lights' own colours.
export const lightsScene = (k, room, lamps) => {
  let t, x;
  const ks = ROOM_LAMPS[room];
  const n = lamps.length;
  let o = roomFurniture(k, room);
  const xs = [[334], [286, 372], [258, 322, 386], [238, 294, 350, 404]][n - 1];
  for (const [i, l] of pairs([...lamps])) {
    t = ks[i];
    x = xs[i];
    if (t === "g") {
      o += stringLights(l, i, k);
    } else {
      if (t === "l") {
        o += wallLantern(344, 18, l, i, k);
      } else if (t === "b") {
        o += bollardLamp([0, 288, 236, 424][i], l, i, k);
      } else {
        if (t === "c") {
          o += ceilingTube(x, n > 3 ? 46 : 60, l, i, k);
        } else {
          if (t === "f") {
            o += lampOnFoot(i === 0 ? x : n === 2 ? 394 : x, 80, i === 0 ? 66 : 58, l, i, k, 1.25);
          } else {
            if (t === "t") {
              if (room === "loggia") {
                x = i === 2 ? 388 : 422;
              }
              o += rectSvg(x - 19, 60, 38, 3.5, k.t2, 1.5) + rectSvg(x - 14, 63, 3, 17, k.t2) + rectSvg(x + 11, 63, 3, 17, k.t2) +
                lampOnFoot(x, 60, 36, l, i, k, n > 3 ? 1.05 : 1.15);
            } else {
              o += pendantLamp(x, i % 2 === 0 ? 6 : 1, l, i, k, n < 4 ? 1.35 : 1.15);
            }
          }
        }
      }
    }
  }
  return o;
};
export const motionBeam = (d) =>
  `<g class="sc-pir">${fadeSvg(d, "#1e9bf0", 0.6, 0.14)}</g>`;
export const sheenSvg = (x, y, w, h, rx = 0, a = 0.3, b = 0.16) => {
  const i = nextId();
  return `<linearGradient id="${i}"><stop offset="0" stop-color="#fff" stop-opacity="${a}"/><stop offset=".22" stop-color="#fff" stop-opacity="${a * 0.35}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${b}"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${i})"/>`;
};
export const waves = (cls, c, paths, w) =>
  `<g class="${cls}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round">${[...paths].map((p) => `<path d="${p}"/>`).join("")}</g>`;
export const splitUnit = (x, y, act, k) => {
  const on = ["heat", "cool"].includes(act);
  const c = act === "heat" ? "#ff8a4c" : "#3fa7e8";
  return `<g class="sc-split">${on ? glowing(0, glowSvg(x + 28, y + 16, 46, c, 0.5, 24)) : ""}${rectSvg(x, y, 56, 16, k("#f7f9fb", "#aeb9c6"), 4, 'stroke="#aab7c3" stroke-width=".9"')}${sheenSvg(x, y, 56, 16, 4, 0.3, 0.14)}${rectSvg(x + 4, y + 11.6, 48, 2, "#8b98a8", 1)}${dotSvg(x + 50, y + 5, 1.7, on ? c : "#8b98a8")}${on ? waves("sc-air", c, [10, 22, 34, 46].map((a) => `M${x + a} ${y + 20}q5 6 0 11t0 10`), 2.2) : ""}</g>`;
};

// The garden seen through an opening, in its frame.
export const outdoorsView = (x, y, w, h, k) => {
  const i = nextId();
  const [sx, sy] = [x + w * 0.7, y + h * 0.25];
  const r = Math.max(3, Math.min(h * 0.1, 8));
  const g = y + h;
  let o = `<clipPath id="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${i})">` +
    rectSvg(x, y, w, h, k("#9fd6fa", "#182c50")) + fadeSvg(`M${x} ${y}h${w}v${h}h${-w}Z`, !k.n ? "#ffffff" : "#3b5a94", 0, k(0.55, 0.5));
  if (k.n) {
    o += [[0.14, 0.12, 0.9], [0.34, 0.3, 0.7], [0.5, 0.1, 0.8], [0.9, 0.4, 0.7], [0.22, 0.42, 0.5]].map(([a, b_, c]) => dotSvg(x + w * a, y + h * b_, 0.7, "#fff", `opacity="${c}"`)).join("");
  }
  o += dotSvg(sx, sy, r * 2.1, k("#ffe58a", "#dfe8ff"), `opacity="${k(0.42, 0.14)}"`) + dotSvg(sx, sy, r, k("#ffb91f", "#f4eed3")) +
    (k.n ? dotSvg(sx - r * 0.3, sy - r * 0.2, r * 0.22, "#d9cfa4") + dotSvg(sx + r * 0.3, sy + r * 0.25, r * 0.3, "#d9cfa4") : "");
  const z = Math.min(w, h) / 60;
  o += cloudSvg(x + w * 0.3, y + h * 0.26, Math.max(0.24, 0.42 * z), k);
  o += pathSvg(`M${x} ${y + h * 0.62}q${w * 0.25} ${-h * 0.13} ${w * 0.52} ${-h * 0.03}t${w * 0.48} ${-h * 0.03}V${g}H${x}Z`, k("#a4d58e", "#234a45")) +
    pathSvg(`M${x} ${y + h * 0.72}q${w * 0.35} ${-h * 0.1} ${w * 0.6} ${-h * 0.02}t${w * 0.4} 0V${g}H${x}Z`, k("#74bd55", "#27573f"));
  o += treeSvg(x + w * 0.16, y + h * 0.76, Math.max(0.4, 0.8 * z), k) + treeSvg(x + w * 0.88, y + h * 0.74, Math.max(0.34, 0.62 * z), k, 1);
  o += pathSvg(`M${x + w * 0.3} ${g}l${w * 0.14} ${-h * 0.27}h${w * 0.1}l${w * 0.2} ${h * 0.27}Z`, k("#ecdfc4", "#8b8272")) +
    pathSvg(`M${x + w * 0.37} ${g - h * 0.08}h${w * 0.27}M${x + w * 0.41} ${g - h * 0.16}h${w * 0.17}`, "none", k("#d3c19c", "#6f685b"), 0.8);
  if (h > 40) {
    o += [[0.08, "#ff6f91"], [0.17, "#ffd166"], [0.83, "#ff8a5c"], [0.93, "#b48cff"]].map(([a, c]) => pathSvg(`M${x + w * a} ${g - h * 0.03}v-3`, "none", k("#3f8f36", "#3d7a55"), 0.8) + dotSvg((x + w * a), (g - h * 0.03 - 4), 1.5, c)).join("");
  }
  return `${o}</g>`;
};

// A sectional door raised by its position over the drive; its LED: green closed, amber open, blue while it moves, grey
// when its position is unknown.
export const garageDoor = (x, y, w, h, g_, k) => {
  const up = g_.pos === null ? 0 : h * Math.max(0, Math.min(100, g_.pos)) / 100;
  const c = k("#e3e7ec", "#8b95a4");
  const e = mixHex(c, "#000000", 0.25);
  const i = nextId();
  const q = h / 4;
  const leaves = seq(4).map((j) => rectSvg(x, y + j * q, w, q, c) + rectSvg(x, y + j * q, w, 1, mixHex(c, "#ffffff", 0.6)) + rectSvg(x, y + j * q + q - 1, w, 1, e) + seq(3).map((n) => rectSvg(x + 3 + n * (w - 3) / 3, y + j * q + 3, (w - 3) / 3 - 3, q - 6.4, j === 0 ? k("#a9d3ee", "#5f7da0") : mixHex(c, "#000000", 0.06), 0.8, `stroke="${e}" stroke-width=".7"`)).join("")).join("");
  const leaf_ = up < h ? `<clipPath id="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${i})"><g class="sc-gdoor" transform="translate(0 ${-up})">${leaves}${rectSvg(x + w / 2 - 6, y + h - 5, 12, 2.4, "#5b6778", 1.2)}</g></g>` : "";
  const ld = g_.moving ? "#2f80ed" : g_.pos === null ? "#a9b4c0" : g_.pos > 0 ? "#ff9d1f" : "#2fb457";
  return `<g class="sc-garage">${rectSvg(x - 5, y - 8, w + 10, h + 8, k("#ffffff", "#7c879a"), 1.4, 'stroke="#aab4c1" stroke-width=".8"')}${outdoorsView(x, y, w, h, k)}${leaf_}<circle class="${g_.moving ? "sc-blink" : ""}" cx="${x + 4}" cy="${y - 4}" r="1.9" fill="${ld}"/></g>`;
};
export const doorFrame = (x, w, k, top = 5) => {
  const f = k("#ffffff", "#8d99ad");
  const g = mixHex(f, "#5b6778", 0.3);
  const l = mixHex(f, "#5b6778", 0.14);
  return rectSvg(x - 9, top - 3, w + 18, 5, f, 1) + rectSvg(x - 9, top + 1.2, w + 18, 1.2, g) + rectSvg(x - 7, top + 2, w + 14, 78 - top, g) +
    rectSvg(x - 6.2, top + 2, w + 12.4, 78 - top, f) + rectSvg(x - 3.6, top + 2, 1, 78 - top, l) + rectSvg(x + w + 2.6, top + 2, 1, 78 - top, l) +
    rectSvg(x - 1, top + 3, w + 2, 77 - top, mixHex(f, "#39424e", 0.45)) + rectSvg(x - 8, 78.6, w + 16, 2.4, mixHex(f, "#5b6778", 0.42), 0.6);
};
export const ledSvg = (x, y, on) =>
  `<circle class="${on ? "sc-blink" : ""}" cx="${x}" cy="${y}" r="1.7" fill="${on ? "#ff9d1f" : "#2fb457"}"/>`;
export const contactSvg = (x, y, on) =>
  rectSvg(x, y, 5, 12, "#ffffff", 1.2, 'stroke="#b9c5d1" stroke-width=".7"') + ledSvg(x + 2.5, y + 3.4, on);

// A roller shutter down to its position, the LED of its box blinking while it moves.
export const rollerShutter = (x, y, w, h, sh_, k) => {
  const down = h * (1 - Math.max(0, Math.min(100, sh_.pos)) / 100);
  const c = k("#cfd6de", "#66718c");
  let o = "";
  if (down > 0) {
    o += rectSvg(x, y, w, down, c) + pathSvg(seq(Math.max(0, Math.ceil((down - 4.5) / 3.5))).map((i) => `M${x} ${y + 3.5 + i * 3.5}h${w}`).join(""), "none", mixHex(c, "#000000", 0.22), 0.9) +
      rectSvg(x, y + down - 1.6, w, 2.4, mixHex(c, "#000000", 0.35), 1);
  }
  return `<g class="sc-shutter">${o}${rectSvg(x - 5, y - 10, w + 10, 9, k("#eef1f5", "#8a96a8"), 2.4, 'stroke="#aab4c1" stroke-width=".8"')}<circle class="${sh_.moving ? "sc-blink" : ""}" cx="${x + w}" cy="${y - 5.5}" r="1.8" fill="${sh_.moving ? "#2f80ed" : "#a9b4c0"}"/></g>`;
};
// The house seen from outside through an opening: lit when it is open.
export const indoorsView = (x, y, w, h, k, lit) => rectSvg(x, y, w, h, lit ? "#ffd97a" : k("#a9c9dd", "#41597c")) + (lit ? fadeSvg(`M${x} ${y}h${w}v${h}h${-w}Z`, "#fff6d8", 0.7, 0) : pathSvg(`M${x + 4} ${y + h * 0.55}l${w * 0.3} ${-h * 0.35}`, "none", "#ffffff", 1.6, 'opacity=".6"'));
export const casement = (x, y, w, h, k, op, swing, view = outdoorsView) => {
  const f = k("#ffffff", "#9aa6b8");
  const g = mixHex(f, "#5b6778", 0.35);
  let o = op ? glowSvg(x + w / 2, y + h / 2, w * 1.15, k("#fff2b8", "#9fb8ea"), k(0.9, 0.3)) : "";
  o += `<g class="sc-window">${rectSvg(x - 5, y - 5, w + 10, h + 10, g, 2)}${rectSvg(x - 4, y - 4, w + 8, h + 8, f, 2)}${view(x, y, w, h, k, op)}</g>`;
  if (swing) {
    o += pathSvg(`M${x} ${y}l-15 -5v${h + 10}l15 -5ZM${x + w} ${y}l15 -5v${h + 10}l-15 -5Z`, k("#d8effc", "#4b6a96"), f, 3.2);
  } else {
    o += rectSvg(x, y, w, h, k("#ffffff", "#a9c4ea"), 0, 'opacity=".22"') + rectSvg(x + w / 2 - 2, y, 4, h, f);
  }
  return o + rectSvg(x - 9, y + h + 4, w + 18, 3.6, f, 1);
};
export const breezeSvg = (x, y, k) =>
  waves("sc-breeze", k("#3aa0e6", "#8fc4f5"), [`M${x} ${y}q-7 -5 -13 0t-12 -1`, `M${x - 2} ${y + 10}q-7 -5 -13 0t-12 -1`], 2.2);
export const radiator = (x, y, heat, k) => {
  const b = k("#ffffff", "#aeb8c6");
  let o = "";
  if (heat) {
    o += `<g class="sc-glow2">${glowSvg(x + 23, y + 9, 46, "#ff7a3a", 0.6, 30)}</g>${waves("sc-heat", "#ff8a4c", [8, 23, 38].map((a) => `M${x + a} ${y - 2}q-3 -4 0 -8`), 2.2)}`;
  }
  return `<g class="sc-radiator">${o}${pathSvg(`M${x + 4} ${y + 20}v3M${x + 42} ${y + 20}v3`, "none", k("#aab4c1", "#77818f"), 2.4)}` +
    seq(7).map((j) => rectSvg(x + j * 6.7, y, 5.7, 20, heat ? mixHex(b, "#ff9d6e", 0.28) : b, 2.6, `stroke="${heat ? "#ff9d6e" : k("#b9c5d1", "#77818f")}" stroke-width=".9"`)).join("") +
    "</g>";
};
export const wallPlug = (x, y, on, k) =>
  pathSvg(`M${x + 9} ${y + 17}V80`, "none", "#33413a", 2.4) + (on ? `<path class="sc-flow" d="M${x + 9} ${y + 17}V80" stroke="#ffc933" stroke-width="1.6" fill="none"/>` : "") +
    rectSvg(x, y, 18, 18, k("#ffffff", "#c4cdd8"), 4.4, `stroke="${on ? "#2fb457" : k("#aab4c1", "#7f8da3")}" stroke-width="${on ? 1.8 : 1}"`) +
    dotSvg(x + 9, y + 9, 6, k("#e6eaef", "#a9b4c2")) + dotSvg(x + 7, y + 9, 1.1, "#24384f") + dotSvg(x + 11, y + 9, 1.1, "#24384f") +
    `<circle class="${on ? "sc-blink" : ""}" cx="${x + 15}" cy="${y + 3}" r="1.7" fill="${on ? "#2fb457" : "#a9b4c0"}"/>`;
export const motionEye = (x, on, k) =>
  rectSvg(x - 9, -2, 18, 8, k("#ffffff", "#b9c4d4"), 3, 'stroke="#aab4c1" stroke-width="1"') + dotSvg(x, 4, 2.4, on ? "#1e9bf0" : "#9aa5b3");
export const personSvg = (x, k, c = "#1e88e5", h = 52, skin = "#f0b994", hair = "#5a3a28") => {
  hair = k(hair, mixHex(hair, "#d9a066", 0.35));
  const z = h / 64;
  const d = mixHex(c, "#000000", 0.2);
  const l = mixHex(c, "#ffffff", 0.22);
  const tr = k("#33475f", "#2a3b55");
  return shadowSvg(x, 12 * z, k) + `<g transform="translate(${x} 80) scale(${z})">` + pathSvg("M-6.4 -28h12.8l-.4 24h-5l-.7 -17h-.6l-.7 17h-5Z", tr) +
    pathSvg("M-6.2 -24.6h12.4", "none", mixHex(tr, "#000000", 0.25), 1) + rectSvg(-7.4, -4.6, 7, 4.6, "#6b4630", 1.8) +
    rectSvg(0.4, -4.6, 7, 4.6, "#6b4630", 1.8) + pathSvg("M-7.4 -.8h7M.4 -.8h7", "none", "#f3ede2", 1.1) + pathSvg("M-7 -47q-4.6 .4 -5.2 5.6l-1 12.6q0 2 1.7 2t1.9 -1.9l1.3 -9.6v11.6q0 1.4 1.4 1.4h12.6q1.4 0 1.4 -1.4v-11.6l1.3 9.6q.2 1.9 1.9 1.9t1.7 -2l-1 -12.6q-.6 -5.2 -5.2 -5.6Z", c) +
    pathSvg("M-6.4 -40v13M6.4 -40v13", "none", d, 1) + pathSvg("M-3.4 -47.4q3.4 4.4 6.8 0", "none", l, 1.6) + pathSvg("M0 -43v16", "none", d, 0.8) +
    rectSvg(2.4, -39, 3.6, 3.6, l, 0.6) + dotSvg(-11.6, -26.4, 2, skin) + dotSvg(11.6, -26.4, 2, skin) + rectSvg(-2.4, -51, 4.8, 5, mixHex(skin, "#7a4a28", 0.15)) +
    dotSvg(0, -57, 7.2, skin) + dotSvg(-7, -56.6, 1.5, skin) + dotSvg(7, -56.6, 1.5, skin) + pathSvg("M-7.7 -57q-1 -9.4 7.7 -9.4t7.7 9.4q-1.4 -4.8 -5 -5.2q-5.4 1.6 -10.4 5.2Z", hair) +
    dotSvg(-2.7, -56.4, 1, "#2b2118") + dotSvg(2.7, -56.4, 1, "#2b2118") + pathSvg("M-2.4 -53.4q2.4 2 4.8 0", "none", "#8a3d32", 1) +
    pathSvg("M-4.4 -59.2h2.8M1.6 -59.2h2.8", "none", hair, 0.8) + "</g>";
};

// Room: the lamp in the colour of the first light on, the window (or the door to the house outdoors, or the garage's door) with its contact
// behind its roller shutter, the heating or the cooling, a plug and its current, someone walking in on a presence.
export const roomScene = (k, room, s) => {
  let x, f, gl_, low;
  let o = roomFurniture(k, room);
  const rad = s.climate && !s.climate.cool;
  const gd = s.garage;
  // Outdoors, the wall is the house's: a door to it instead of a window.
  const houseWall = room === "loggia" || RC_OPEN_AIR.includes(room);
  if (s.motion) {
    o += motionBeam("M322 6H338L354 80H288Z");
  }
  if (s.climate?.cool) {
    o += splitUnit(288, 8, s.climate.action, k);
  }
  if (gd) {
    o += garageDoor(370, 20, 54, 60, gd, k);
  } else {
    if (houseWall) {
      if (!s.windowless) {
        x = 368;
        f = k("#ffffff", "#9aa6b8");
        gl_ = k("#d3ecfb", "#48658f");
        o += doorFrame(x, 40, k, 6) + (s.window ? glowSvg(388, 44, 70, "#ffd97a", k(0.9, 0.45)) + rectSvg(x, 11, 40, 69, "#ffd97a") + pathSvg(`M${x} 11L${x - 24} 6V86L${x} 80Z`, gl_, f, 3) : rectSvg(x, 11, 40, 69, f) + rectSvg(x + 6, 18, 28, 54, gl_, 1) + rectSvg(x + 33, 44, 3, 10, "#8d98a6", 1)) +
          contactSvg(x + 46, 14, s.window);
        if (s.shutter && s.shutter.pos !== null) {
          o += rollerShutter(x, 14, 40, 66, s.shutter, k);
        }
      }
    } else {
      if (!s.windowless) {
        low = s.shutter && s.shutter.pos !== null && s.shutter.pos < 100;
        o += casement(378, 14, 38, 34, k, s.window, s.window && !low);
        if (s.shutter && s.shutter.pos !== null) {
          o += rollerShutter(378, 14, 38, 34, s.shutter, k);
        }
        o += contactSvg(!(s.window && !low) ? 424 : 434, 38, s.window) + (s.window ? breezeSvg(358, s.climate?.cool ? 56 : 22, k) : "");
      }
    }
  }
  if (rad) {
    o += radiator(gd || houseWall ? 312 : 374, 57, s.climate.action === "heat", k);
  }
  o += wallPlug(344, 42, s.plug, k) + (RC_OPEN_AIR.includes(room) ? wallLantern(344, 16, s.lamp, 0, k) : pendantLamp(256, 4, s.lamp, 0, k, 1.25)) + motionEye(!(s.climate?.cool) ? 330 : 276, s.motion, k);
  if (s.motion) {
    o += personSvg(!(rad && (gd || houseWall)) ? 320 : 288, k, "#1e88e5", 56);
  }
  return o;
};
export const woodenDoor = (x, y, w, h, k, c = "#8f5d33") => {
  let ww;
  c = k(c, mixHex(c, "#000000", 0.2));
  const d = mixHex(c, "#000000", 0.32);
  const l = mixHex(c, "#ffffff", 0.24);
  const p = mixHex(c, "#000000", 0.1);
  let o = rectSvg(x, y, w, h, c) + pathSvg([[0.07, 0.8], [0.5, -1], [0.93, 0.8]].map(([a, b_]) => `M${x + w * a} ${y}q${b_} ${h * 0.3} 0 ${h * 0.5}t0 ${h * 0.5}`).join(""), "none", mixHex(c, "#000000", 0.13), 0.7);
  const [gx, gw] = [x + w * 0.18, w * 0.64];
  o += rectSvg(gx - 1.4, y + 4.6, gw + 2.8, 14.8, d, 1) + rectSvg(gx, y + 6, gw, 12, k("#bfe2f7", "#ffd86b"), 0.6) +
    pathSvg(`M${gx + gw / 3} ${y + 6}v12M${gx + gw * 2 / 3} ${y + 6}v12`, "none", c, 1.6) + pathSvg(`M${gx + 2} ${y + 15}l5 -7`, "none", "#ffffff", 1.1, 'opacity=".7"');
  for (const [yy, hh] of [[y + 23, 17], [y + 45, 17]]) {
    for (const xx of [x + w * 0.13, x + w * 0.54]) {
      ww = w * 0.33;
      o += rectSvg(xx, yy, ww, hh, p, 0.8) + pathSvg(`M${xx} ${yy + hh}V${yy}h${ww}`, "none", d, 1) + pathSvg(`M${xx + ww} ${yy}v${hh}h${-ww}`, "none", l, 0.9) +
        rectSvg((xx + 2.6), yy + 2.6, (ww - 5.2), hh - 5.2, mixHex(c, "#ffffff", 0.07), 0.6);
    }
  }
  o += rectSvg(x + w * 0.36, y + 41.2, w * 0.28, 2.6, "#d9b45c", 0.6) + rectSvg(x + 1.5, y + h - 5, w - 3, 4, "#d9b45c", 0.6, 'opacity=".85"') +
    [8, h / 2 - 3, h - 15].map((q) => rectSvg(x - 1.4, y + q, 2.8, 6, "#aab4c1", 0.6)).join("");
  return o + sheenSvg(x, y, w, h, 0, 0.14, 0.12);
};

// The door of each room: the front door in the entrance, a steel one in the garage, the workshop and the cellar, a glazed one
// towards the garden, an inner door everywhere else.
const roomDoor = (room) =>
  room === "entry" ? "front" : ["garage", "workshop", "cellar"].includes(room) ? "steel" : room === "loggia" || room === "veranda" || RC_OPEN_AIR.includes(room) ? "glazed" : "inner";
const DOOR_COLORS = { front: ["#8f5d33", "#744a28"], inner: ["#fbfaf6", "#98a2b2"], steel: ["#8fa0b0", "#5d6b7b"], glazed: ["#ffffff", "#9aa6b8"] };

// The landing behind an inner door, its light on.
const landingView = (x, y, w, h, k) =>
  rectSvg(x, y, w, h, k("#ffe9b8", "#c9a765")) + fadeSvg(`M${x} ${y}h${w}v${h}h${-w}Z`, "#fff8e0", 0.75, 0) + rectSvg(x, y + h - 9, w, 9, k("#c99a68", "#7a5a40")) + rectSvg(x, y + h - 11.5, w, 2.6, k("#ffffff", "#d9cdb0")) +
  rectSvg(x + w * 0.4, y + 14, 14, 17, "#ffffff", 0.8, 'stroke="#c99a68" stroke-width="1.4"') + pathSvg(`M${x + w * 0.4 + 2} ${y + 29}l4 -7l3 4l2 -2l2 5Z`, "#7fb58e");

// A closed door, its handle at the right.
const closedDoor = (kind, x, y, w, h, k) => {
  if (kind === "front") {
    return woodenDoor(x, y, w, h, k) + dotSvg(x + w - 5, y + 34, 2.6, "#f0cf86");
  }
  const c = k(...DOOR_COLORS[kind]);
  const d = mixHex(c, "#39424e", 0.28);
  const handle = rectSvg(x + w - 7, y + 32, 3, 8, "#8d98a6", 1) + pathSvg(`M${x + w - 5.5} ${y + 35}h-7`, "none", "#6b7788", 2.2);
  let o = rectSvg(x, y, w, h, c);
  if (kind === "inner") {
    o += [[y + 6, 23], [y + 36, 25]].map(([yy, hh]) => rectSvg(x + 6, yy, w - 12, hh, mixHex(c, "#39424e", 0.05), 1, `stroke="${d}" stroke-width="1"`) + pathSvg(`M${x + 7.4} ${yy + hh - 1.4}H${x + w - 7.4}V${yy + 1.4}`, "none", "#ffffff", 0.9, 'opacity=".7"')).join("");
  } else if (kind === "steel") {
    o += rectSvg(x + 9, y + 7, w - 18, 14, k("#cfe6f3", "#ffd86b"), 1, `stroke="${d}" stroke-width="1.6"`) + pathSvg(`M${x + 12} ${y + 18}l5 -8`, "none", "#ffffff", 1.2, 'opacity=".7"') +
      pathSvg(seq(4).map((i) => `M${x + 9} ${y + h - 17 + i * 3.4}h${w - 18}`).join(""), "none", d, 1.4) + rectSvg(x + 1.5, y + h - 4.5, w - 3, 3.5, mixHex(c, "#000000", 0.3));
  } else {
    o += rectSvg(x + 5, y + 5, w - 10, h - 17, k("#b9d8ea", "#48658f"), 1, `stroke="${d}" stroke-width="1"`) + pathSvg(`M${x + 9} ${y + 32}l13 -20M${x + 14} ${y + 38}l13 -20`, "none", "#ffffff", 1.8, 'opacity=".55"') + pathSvg(`M${x + 5} ${y + h - 6}h${w - 10}`, "none", d, 1);
  }
  return o + sheenSvg(x, y, w, h, 0, 0.12, 0.08) + handle;
};

// The same door open towards us, hinged at x.
const openDoor = (kind, x, k) => {
  const c = k(...DOOR_COLORS[kind]);
  const d = kind === "front" ? k("#5b3a20", "#4a2f19") : mixHex(c, "#39424e", 0.35);
  let o = pathSvg(`M${x} 13l-20 -4V87L${x} 80Z`, c, kind === "front" ? null : d, 0.9);
  if (kind === "front") {
    o += pathSvg(`M${x - 3} 18l-14 -2.4v12l14 1.4Z`, k("#bfe2f7", "#ffd86b"), d, 1.2) + pathSvg(`M${x - 3} 34l-14 -.6v18l14 0ZM${x - 3} 58l-14 .8v19l14 -3Z`, k("#83552e", "#694324"), d, 1);
  } else if (kind === "inner") {
    o += pathSvg(`M${x - 3.5} 19l-13 -2.4v24l13 .4ZM${x - 3.5} 48l-13 .6v29l13 -3.4Z`, mixHex(c, "#39424e", 0.07), d, 0.9);
  } else if (kind === "steel") {
    o += pathSvg(`M${x - 4} 20l-12 -2v14l12 .8Z`, k("#cfe6f3", "#ffd86b"), d, 1.3) + pathSvg(seq(4).map((i) => `M${x - 4} ${64 + i * 3.2}l-12 ${1.6 + i * 0.4}`).join(""), "none", d, 1.3);
  } else {
    o += pathSvg(`M${x - 3.5} 18l-13 -2.4v59l13 -5Z`, k("#d3ecfb", "#48658f"), d, 0.9);
  }
  return o + dotSvg(x - 16.5, 48, 2.1, kind === "front" ? "#f0cf86" : "#6b7788");
};

// Sensors: a door, a window and a presence, of the same weight; each at rest or not, in its room.
// Outdoors, the door and the window are the house's, on its wall, and the presence is in front of it.
export const sensorsScene = (k, room, s) => {
  const out = room === "loggia" || RC_OPEN_AIR.includes(room);
  const x = out ? 342 : 231;
  let o = roomFurniture(k, room, 0.06);
  const kind = s.patio ? "glazed" : roomDoor(room);
  o += s.door ? glowSvg(x + 20, 46, 58, k("#fff2b8", "#9fb8ea"), k(0.9, 0.3)) : "";
  o += doorFrame(x, 38, k, 8);
  if (s.door) {
    o += (out ? indoorsView : kind === "inner" || (kind === "steel" && room === "cellar") ? landingView : outdoorsView)(x, 13, 38, 67, k, true) + openDoor(kind, x, k) + fadeSvg(`M${x} 80h38L${x + 12} 90H${x - 46}Z`, k("#fff3b5", "#a9c0f0"), k(1, 0.5), 0.4);
  } else {
    o += closedDoor(kind, x, 13, 38, 67, k);
  }
  o += contactSvg(out ? 390 : 281, out ? 62 : 14, s.door);
  o += out ? casement(405, 14, 34, 34, k, s.window, s.window, indoorsView) + contactSvg(446, 62, s.window) : casement(311, 18, 44, 38, k, s.window, s.window) + contactSvg(s.window ? 374 : 366, 14, s.window);
  o += s.window ? breezeSvg(out ? 432 : 300, out ? 62 : 28, k) : "";
  if (out) {
    return o + (s.motion ? motionBeam("M318 6H330L304 80H232Z") + personSvg(268, k, "#1e88e5", 56) : pathSvg("M318 7L234 79M330 7L302 79", "none", k.t2, 1.4, 'stroke-dasharray="3 5"')) + motionEye(324, !!s.motion, k);
  }
  if (s.motion) {
    o += motionBeam("M390 6H406L432 80H364Z") + motionEye(398, true, k) + personSvg(398, k, "#1e88e5", 56);
  } else {
    o += motionEye(398, false, k) + pathSvg("M390 7L366 79M406 7L430 79", "none", k.t2, 1.4, 'stroke-dasharray="3 5"');
  }
  return o;
};

// Environment: the wall sensor and the reading that matters in its comfort colour, what it means in the air around it
// (flakes, warm air, drops, dust), a plant that wilts in the heat.
export const environmentScene = (k, room, s) => {
  const c = s.tone in COMFORT_COLORS ? COMFORT_COLORS[s.tone] : COMFORT_COLORS.ok;
  let o = roomFurniture(k, room, 0.1);
  const top = rcEsc(s.top);
  const bottom = rcEsc(s.bottom);
  const hum = bottom.slice(-1) === "%";
  if (s.fx === "air") {
    o += `<g class="sc-haze" fill="${k("#9a8a5a", "#c9b98a")}" opacity=".3">` + [[226, 24, 24], [240, 52, 21], [222, 66, 19], [412, 60, 26], [430, 30, 21], [404, 74, 18]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.37}"/>`).join("") +
      `</g><g fill="${k("#8a7a4a", "#d9c99a")}">` + seq(18).map((i) => `<circle class="sc-pp sc-p${i % 4}" cx="${208 + i * 37 % 240}" cy="${8 + i * 23 % 66}" r="${1.2 + i % 3 * 0.5}" opacity=".7"/>`).join("") +
      "</g>";
  }
  if (s.fx === "hot") {
    o += `<g class="sc-beam">${glowSvg(418, 14, 96, "#ffb03a", k(0.75, 0.5), 70)}</g>${waves("sc-heat", c, [230, 242, 398, 410].map((x) => `M${x} 40q5 -8 0 -14t0 -14`), 2.6)}`;
  }
  o += glowSvg(320, 36, 130, c, 0.34, 75) + rectSvg(258, 7, 128, 64, "#000000", 11, 'opacity=".14"') + rectSvg(256, 4, 128, 64, k("#ffffff", "#222b3a"), 11, `stroke="${c}" stroke-width="3.6"`) +
    sheenSvg(256, 4, 128, 64, 11, k(0, 0.08), 0.05) + pathSvg("M270 44h100", "none", k("#e3e8ee", "#38445a"), 1);
  o += `<circle class="${s.tone === "ok" ? "" : "sc-blink"}" cx="374" cy="13" r="2.4" fill="${c}"/>${labelSvg(320, bottom ? 38 : 45, top, top.length < 6 ? 28 : top.length < 8 ? 23 : 18, !k.n ? mixHex(c, "#000000", 0.2) : mixHex(c, "#ffffff", 0.5))}`;
  if (hum) {
    o += pathSvg("M282 47q5 6 0 9.6q-5 -3.6 0 -9.6Z", "#1e9bf0");
  }
  if (bottom) {
    o += labelSvg(hum ? 309 : 304, 57, bottom, 12.5, k("#3f4b5b", "#c3ccda"), undefined, 500);
  }
  const n = s.tone === "ok" ? 4 : s.tone === "warn" ? 3 : s.tone === "alert" ? 1 : 2;
  o += seq(4).map((i) => rectSvg(340 + i * 8, 57 - (4 + i * 3.4), 5.4, 4 + i * 3.4, i < n ? c : k("#d5dbe2", "#465064"), 1)).join("");
  if (s.fx === "cold") {
    o += [[234, 20, 1.5], [404, 54, 1.6], [226, 54, 1.1], [430, 66, 1], [246, 40, 0.8]].map(([x, y, z]) => `<path transform="translate(${x} ${y}) scale(${z})" d="${FLAKE}" fill="none" stroke="#3f97d8" stroke-width="1.5" stroke-linecap="round"/>`).join("") +
      '<g fill="#ffffff" stroke="#8fc4ea" stroke-width=".5">' + seq(14).map((i) => `<circle class="sc-snow" cx="${i % 2 ? 212 + i * 17 % 40 : 396 + i * 13 % 52}" cy="${8 + i * 11 % 64}" r="1.7"/>`).join("") +
      "</g>";
  }
  if (s.fx === "humid") {
    o += [[230, 12, 1.3], [244, 30, 1], [224, 44, 1], [402, 44, 1.2], [418, 60, 1], [434, 48, 0.9]].map(([x, y, z]) => pathSvg(`M${x} ${y}q${4.6 * z} ${6 * z} 0 ${9 * z}q${-4.6 * z} ${-3 * z} 0 ${-9 * z}Z`, "#2f9bff")).join("") +
      waves("sc-breeze", k("#5fb0dc", "#8fc0e0"), ["M212 66q7 -5 14 0t14 0", "M396 74q7 -5 14 0t14 0t14 0"], 2.4);
  }
  const pl = s.fx === "hot" ? pathSvg("M0 -10Q-9 -14 -13 -6Q-6 -6 0 -10M0 -10Q9 -14 13 -5Q6 -6 0 -10M0 -10Q-4 -20 -9 -15Q-5 -12 0 -10M0 -10Q3 -22 9 -17Q5 -13 0 -10", k("#a9ad4a", "#7d7a3a")) : pathSvg("M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10", k("#7fbf8f", "#2f7a4e"));
  return `${o}<g transform="translate(416 80)"><g class="sc-leaf">${pl}</g>${pathSvg("M-7 -11H7L5 0H-5Z", k("#d98f6e", "#8a4a2c"))}${rectSvg(-8, -13, 16, 3.2, k("#e3a384", "#9b5635"), 1)}</g>`;
};
export const screwSvg = (x, y, r = 1.5) =>
  dotSvg(x, y, r, "#dfe5eb", 'stroke="#7a8594" stroke-width=".5"') + pathSvg(`M${x - r * 0.6} ${y - r * 0.6}l${r * 1.2} ${r * 1.2}`, "none", "#5b6778", 0.5);

// Plugs: three wall plugs in their room, the current running to the ones on, what they feed; the first one red on an
// overload.
export const plugsScene = (k, room, s) => {
  let on, bad, c;
  let o = room === "none" ? decorSvg(k, "none", -14, k(0.6, 0.66), [318, 42, 120, 44]) : roomFurniture(k, room, 0.12);
  const hi = s.high;
  for (const [i, [x, ic]] of pairs([[274, "coffee"], [332, "lampdesk"], [390, "laptop"]])) {
    on = s.on?.[i];
    bad = hi && i === 0;
    c = bad ? "#e5383b" : "#1e9bf0";
    o += (on || bad ? glowing(i, glowSvg(x, 42, 46, c, 0.5)) : "") + pathSvg(`M${x} 66V80`, "none", "#33413a", 2.8) +
      (on ? `<path class="sc-flow" d="M${x} 66V80" stroke="${bad ? "#ff6b5e" : "#ffc933"}" stroke-width="1.8" fill="none"/>` : "");
    o += rectSvg(x - 24, 18, 48, 48, k("#ffffff", "#c3ccd8"), 11, `stroke="${on || bad ? c : "#aab4c1"}" stroke-width="${on || bad ? 3 : 1.3}"`) +
      sheenSvg(x - 24, 18, 48, 48, 11, 0.4, 0.12) + screwSvg(x - 20.5, 42, 1.3) + screwSvg(x + 20.5, 42, 1.3) + dotSvg(x, 42, 17, k("#e6eaef", "#a4afbf"), 'stroke="#aab4c1" stroke-width="1"');
    if (on) {
      o += dotSvg(x, 42, 13, c) + glyphSvg(ic, x - 9, 33, 18, "#ffffff");
    } else {
      o += dotSvg(x - 6, 42, 2.6, "#39424e") + dotSvg(x + 6, 42, 2.6, "#39424e") + dotSvg(x, 34, 2, "#8d98a6");
    }
  }
  if (hi) {
    o += '<g class="sc-blink">' + pathSvg("M303 4l11 19h-22Z", "#e5383b", "#ffffff", 2) + pathSvg("M303 10.5v6", "none", "#ffffff", 2.4) +
      dotSvg(303, 19.8, 1.4, "#ffffff") + "</g>";
  }
  return o;
};

// Overview: a cutaway house, four of its rooms showing the state of the home's room they stand for: someone there, a light
// on, something open or unavailable.
export const houseScene = (k, slots) => {
  let x, y, w, h, f, lit, op, bg, g, q, F_, wx;
  let o = pathSvg("M196 80q60 -26 130 -14t130 -8V80Z", k("#b9dcae", "#21402f"));
  const wall = k("#fbf3e6", "#8b93a3");
  const rf = k("#d9603c", "#8f4430");
  o += rectSvg(372, -4, 14, 20, mixHex(rf, "#000000", 0.15)) + rectSvg(370, -5, 18, 4, mixHex(rf, "#ffffff", 0.15)) +
    pathSvg("M212 27L316 -8L420 27Z", rf) + pathSvg(seq(3).map((j) => `M${232 + j * 20} ${21 - j * 6.6}H${400 - j * 20}`).join(""), "none", mixHex(rf, "#000000", 0.24), 1.1) +
    pathSvg(seq(11).map((j) => `M${240 + j * 14} 20.6v6`).join(""), "none", mixHex(rf, "#000000", 0.2), 0.9) + rectSvg(212, 26, 208, 3, mixHex(rf, "#000000", 0.32), 1) +
    rectSvg(221, 28, 190, 52, wall);
  const at = { bed: slots[0], bath: slots[1], living: slots[2], kitchen: slots[3] };
  for (const [i, n] of pairs(["bath", "bed", "office", "living", "kitchen", "garage"])) {
    x = 224 + i % 3 * 61.5;
    y = 29 + Math.floor(i / 3) * 26;
    [w, h] = [59, 24];
    f = (at[n] ?? null);
    lit = f?.light;
    op = f?.warn;
    bg = lit ? "#ffd769" : k("#93a6bd", "#1d2a40");
    g = y + h;
    o += rectSvg(x, y, w, h, bg, 1.5);
    if (lit) {
      o += glowSvg(x + 30, y + 3, 28, "#fff", 0.8, 14) + rectSvg(x + 29.5, y, 1.2, 3.5, "#39424e") + pathSvg(`M${x + 24} ${y + 7.5}q0 -4.5 6 -4.5t6 4.5Z`, "#39424e");
    }
    q = (c) => mixHex(c, bg, lit ? 0.12 : k(0.38, 0.62));
    o += ({ bath: pathSvg(seq(4).map((v) => `M${x} ${y + 4 + v * 5}h${w}`).join(""), "none", q("#d6ecf7"), 0.6), bed: pathSvg(seq(8).map((v) => `M${x + 4 + v * 7} ${y}v${h}`).join(""), "none", q("#c9b8ff"), 1.4, 'opacity=".5"'), living: pathSvg(seq(10).map((v) => `M${x + 3 + v * 6} ${y}v${h}`).join(""), "none", q("#f3dcb8"), 1.6, 'opacity=".5"') }[n] ?? "") +
      rectSvg(x, g - 1.6, w, 1.6, q("#b98250"));
    F_ = { bath: pathSvg(`M${x + 4} ${g - 9}h24q0 8 -6 8h-12q-6 0 -6 -8Z`, q("#ffffff")) + seq(4).map((v) => dotSvg(x + 9 + v * 4, g - 10 - v % 2, 2.2, q("#eaf6fd"))).join("") + pathSvg(`M${x + 26} ${g - 9}v-7h-4`, "none", q("#8b98a8"), 1.4) + rectSvg(x + 32, g - 9, 6, 8, q("#c99a68"), 0.6) + dotSvg(x + 35, g - 15, 3, q("#d6ecf7")), bed: rectSvg(x + 3, g - 14, 2.4, 13, q("#a87447")) + rectSvg(x + 5, g - 7, 26, 4.4, q("#ffffff"), 1.2) + rectSvg(x + 12, g - 8.4, 19, 5.4, q("#5f7fd8"), 1.6) + rectSvg(x + 6, g - 10, 7, 3.6, q("#ffffff"), 1.5) + rectSvg(x + 30, g - 8, 2, 7, q("#a87447")) + rectSvg(x + 12, g - 21, 8, 6, q("#e8a07a"), 0.4), office: rectSvg(x + 4, g - 9, 29, 1.8, q("#c99a68")) + rectSvg(x + 6, g - 7.4, 1.6, 6, q("#a57a4e")) + rectSvg(x + 30, g - 7.4, 1.6, 6, q("#a57a4e")) + rectSvg(x + 12, g - 18, 13, 7.6, q("#24303d"), 0.8) + rectSvg(x + 13, g - 17, 11, 5.6, q("#4f86c6"), 0.4) + rectSvg(x + 17, g - 10.4, 3, 1.4, q("#59636f")) + pairs(["#e5484d", "#2f80ed", "#43a047"]).map(([v, c]) => rectSvg(x + 5 + v * 2.2, g - 22, 1.7, 4.4, q(c))).join("") + rectSvg(x + 4, g - 17.6, 9, 0.9, q("#a87447")), living: rectSvg(x + 6, g - 12, 24, 8, q("#6da0cb"), 2.4) + rectSvg(x + 8, g - 8, 10, 3.6, q("#8fbce0"), 1) + rectSvg(x + 18.4, g - 8, 10, 3.6, q("#8fbce0"), 1) + rectSvg(x + 3, g - 9, 5, 8, q("#5a8fbd"), 1.8) + rectSvg(x + 28, g - 9, 5, 8, q("#5a8fbd"), 1.8) + rectSvg(x + 9, g - 11, 4.4, 4, q("#ffd166"), 0.8) + rectSvg(x + 8, g - 21, 8, 6, q("#8fcb9f"), 0.4), kitchen: rectSvg(x + 3, g - 10, 22, 8.6, q("#8fb8c4"), 0.6) + pathSvg(`M${x + 10} ${g - 9}v7M${x + 17} ${g - 9}v7`, "none", q("#5f8a98"), 0.7) + rectSvg(x + 2, g - 11.4, 24, 1.8, q("#c99a68")) + rectSvg(x + 18, g - 14, 6, 2.6, q("#e2574c"), 0.6) + rectSvg(x + 3, g - 22, 7, 6, q("#a6cad4"), 0.4) + rectSvg(x + 11, g - 22, 7, 6, q("#a6cad4"), 0.4) + pathSvg(`M${x + 7} ${g - 11.4}v-3q0 -1.4 2.4 -1.4`, "none", q("#8b98a8"), 1), garage: pathSvg(`M${x + 3} ${g - 3}v-4q1 -3 6 -3l5 -5h12l5 5q6 0 6 3v4Z`, q("#3f77a8")) + pathSvg(`M${x + 10.4} ${g - 10}l3.6 -3.6h5v3.6ZM${x + 20.4} ${g - 10}v-3.6h4.6l3.6 3.6Z`, q("#cfe9fb")) + dotSvg(x + 11, g - 3, 3, q("#24303d")) + dotSvg(x + 29, g - 3, 3, q("#24303d")) + dotSvg(x + 11, g - 3, 1.1, q("#dfe5eb")) + dotSvg(x + 29, g - 3, 1.1, q("#dfe5eb")) + rectSvg(x + 4, g - 21, 14, 0.9, q("#8b98a8")) + pairs(["#e2574c", "#f2b03d", "#4f86c6"]).map(([v, c]) => rectSvg(x + 5 + v * 4, g - 24, 2.8, 3, q(c))).join("") }[n];
    o += F_;
    wx = x + 41;
    if (op) {
      o += outdoorsView(wx - 1, y + 5, 13, 12, k) + pathSvg(`M${wx - 1} ${y + 5}l-5 -2v16l5 -2ZM${wx + 12} ${y + 5}l5 -2v16l-5 -2Z`, "#e8f6ff", "#fff", 1) +
        rectSvg(x - 0.5, y - 0.5, w + 1, h + 1, "none", 2, 'stroke="#ff8f00" stroke-width="2.4"') + `<g class="sc-blink" transform="translate(${x + w - 3} ${y + 3})"><circle r="4.6" fill="#ff8f00" stroke="#ffffff" stroke-width="1.2"/><path d="M0 -2.200v2.400M0 2v.1" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></g>`;
    } else {
      o += rectSvg(wx - 1, y + 5, 13, 12, k("#c4d3e2", "#31435f"), 1) + rectSvg(wx + 5, y + 5, 1.2, 12, bg);
    }
    if (f?.presence) {
      o += dotSvg(x + 29, g - 9, 8, "none", 'class="sc-ping" stroke="#2f8fff" stroke-width="1.2"') + `<g transform="translate(${x + 29} ${g - 17})">` +
        dotSvg(0, 4, 3.3, "#f0b994") + pathSvg("M-5 17v-6q0 -3 5 -3t5 3v6Z", "#1e88e5") + "</g>";
    }
  }
  return o;
};
