// ── Illustrated header ───────────────────────────────────────────────────────
// The header of every card can be an animated picture (`illustration: false` keeps the classic header): the title
// and the status on the left, over the room's wall, a 230 × 80 scene (x 200 to 430) on the right, fading in after the text,
// and a 10 px floor strip edge to edge at the bottom. Two layers:
// - the card's own theme, always there and drawn from the card's real state: pendant lamps over a table (lights), door,
//   window, motion detector (sensors), wall sensor, window and plant (environment), electrical panel, plugs and what they
//   feed (plugs), a cutaway house (overview), the whole room at once (room);
// - the room type (`room_type`, guessed from the area's name or icon, `none` for the theme alone): the wall (colour,
//   wallpaper or tiles), the floor (tiles, deck, concrete or parquet) and, on the Room, Environment and Lights cards, the
//   room's furniture (on the Lights card with the lamps such a room has).
// Night (darker walls, the moon through the window) when Home Assistant's theme is dark (a light theme keeps the day after
// sunset), and `illustration_theme: day | night` forces one. The scenes hold no id (no gradient, no mask): several cards on
// a page cannot clash. Everything moving stops with prefers-reduced-motion.

// The wall of each room type: its colours from top to bottom by day, then by night, and what covers it (striped or plain
// wallpaper over a skirting board, tiles, bare).
const RC_WALLS = {
  none: ["#f8f1e7", "#ecdfcd", "#33303a", "#403b46", "stripes"],
  living: ["#f8f0e4", "#ebdcc6", "#2e303c", "#3b3e4e", "stripes"],
  bedroom: ["#eef0fa", "#d8dcf2", "#262b40", "#353c58", "plain"],
  kids: ["#fff5e2", "#fbe2bd", "#2e2c38", "#413d4c", "plain"],
  kitchen: ["#f1f8f9", "#dcebee", "#26323f", "#33424f", "bricks"],
  dining: ["#f7efe3", "#e9d9c0", "#2d2c32", "#3e3c42", "stripes"],
  bathroom: ["#e6f5f8", "#c4e3ea", "#1e3038", "#2b4650", "bricks"],
  toilets: ["#e8f4f1", "#cbe4dd", "#20312e", "#2f4742", "bricks"],
  hallway: ["#f6f1e8", "#e6dac6", "#2c2b30", "#3d3b42", "plain"],
  entry: ["#f5ede1", "#e6d3b8", "#2d2a2e", "#403b3f", "plain"],
  office: ["#edf1f7", "#d5deea", "#242b38", "#343e50", "stripes"],
  laundry: ["#eef4f8", "#d3e0ea", "#242c35", "#35404c", "bricks"],
  loggia: ["#f8f6f1", "#e4e0d8", "#3a4150", "#4b5363", "bare"],
  garage: ["#e9ebee", "#cdd2d8", "#24282f", "#343a44", "bare"],
};
const rcWall = ([a, b, c, d, cover], n) => {
  const skirting = `linear-gradient(${n ? "#4a4f5c, #4a4f5c" : "#fff, #fff"}) 0 calc(100% - 10px) / 100% 6px no-repeat`;
  const joint = n ? "rgba(255,255,255,.05)" : "rgba(70,110,130,.13)";
  const covers = {
    stripes: [skirting, `repeating-linear-gradient(90deg, rgba(255,255,255,${n ? 0.025 : 0.28}) 0 8px, transparent 8px 16px)`],
    plain: [skirting],
    bricks: [`repeating-linear-gradient(${joint} 0 1px, transparent 1px 8px)`, `conic-gradient(at 1px 8px, transparent 75%, ${joint} 0) 0 0 / 20px 16px`, `conic-gradient(at 1px 8px, transparent 75%, ${joint} 0) 10px 8px / 20px 16px`],
    bare: [],
  };
  return [...covers[cover], `linear-gradient(${n ? `${c}, ${d}` : `${a}, ${b}`})`].join(", ");
};
const RC_ROOM_TYPES = Object.keys(RC_WALLS).filter((t) => t !== "none");

// The room type from the area's name (any language the cards speak, French and English first), else its icon.
const RC_ROOM_NAMES = [
  [/\bl[oó]gg?i[ae]\b|loggja|lod[žz]|\blo[žđ]a\b|лод[жђ]|лођ|λ[οό]τζ/i, "loggia"],
  [/enfant|kids?\b|child|nursery|b[ée]b[ée]|playroom|jeux|kinder/i, "kids"],
  [/salle (de |d.)?(bains?|eau)|bath|douche|shower|bad\b|badezimmer|ba[ñn]o/i, "bathroom"],
  [/toilettes?|\bw\.?c\b|toilet|lavabo/i, "toilets"],
  [/salle [àa] manger|dining|esszimmer|comedor/i, "dining"],
  [/buanderie|cellier|laundry|utility|waschk/i, "laundry"],
  [/cuisine|kitchen|k[üu]che|cocina|cucina|keuken/i, "kitchen"],
  [/entr[ée]e|entrance|entry|foyer|vestibul|eingang/i, "entry"],
  [/couloir|hall|corridor|palier|landing|flur|pasillo/i, "hallway"],
  [/chambre|bedroom|schlafzimmer|dormitorio|camera da letto|slaapkamer/i, "bedroom"],
  [/salon|s[ée]jour|living|lounge|wohnzimmer|sala/i, "living"],
  [/bureau|office|study|b[üu]ro|despacho|ufficio/i, "office"],
  [/garage|atelier|workshop|carport/i, "garage"],
];
const RC_ROOM_ICON_TYPES = [
  [/balcony/, "loggia"],
  [/teddy|baby|toy|human-child/, "kids"],
  [/bed/, "bedroom"],
  [/sofa|television|tv/, "living"],
  [/silverware|stove|fridge|chef|pot-steam|kitchen/, "kitchen"],
  [/table-chair|table-furniture/, "dining"],
  [/shower|bathtub|bath/, "bathroom"],
  [/toilet/, "toilets"],
  [/washing-machine|tumble-dryer|hanger/, "laundry"],
  [/door/, "entry"],
  [/desk|laptop|monitor|briefcase/, "office"],
  [/garage|car\b|car-/, "garage"],
];
const rcGuessRoomType = (area) => {
  if (!area) return "none";
  const name = `${area.name || ""} ${area.area_id || ""}`;
  const byName = RC_ROOM_NAMES.find(([re]) => re.test(name));
  if (byName) return byName[1];
  const byIcon = area.icon && RC_ROOM_ICON_TYPES.find(([re]) => re.test(area.icon));
  return byIcon ? byIcon[1] : "none";
};
// `room_type` when set (`auto` or unset: guessed), `none` when the type is unknown.
const rcRoomType = (config, area) => {
  const t = config?.room_type;
  if (t === "none" || RC_ROOM_TYPES.includes(t)) return t;
  return rcGuessRoomType(area);
};
const rcFloorOf = (type) =>
  ["kitchen", "bathroom", "toilets", "entry", "laundry"].includes(type) ? "tiles" : ({ garage: "concrete", loggia: "deck" }[type] ?? "parquet");

// Night picture: forced by illustration_theme, else Home Assistant's dark mode alone (a light theme keeps the day
// picture after sunset).
const rcIsNight = (hass, config) => {
  const theme = config?.illustration_theme;
  if (theme === "night") return true;
  if (theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

// ── Drawing helpers ──────────────────────────────────────────────────────────
// `k(day, dark)`: the colour of the day or of the night picture.
const rcShade = (night) => (day, dark) => (night ? dark : day);
// The bulbs of the loggia's string lights.
const RC_STRING = [[227, 18], [240, 24], [254, 26], [268, 22], [282, 23], [296, 25], [309, 20]];
// The furniture of each room type, at the left of the scene (x 218 to 330); `none`: a console table, a picture and a plant.
const RC_FURNITURE = {
  living: (k) => `<g transform="translate(226 81) scale(0.94)"><ellipse cx="35" cy="0" rx="38" ry="2" fill="#000" opacity=".16"/><path d="M8 -4v4M62 -4v4" stroke="${k("#7a5438", "#3c2b20")}" stroke-width="2.6" stroke-linecap="round"/><path d="M8 -28Q8 -33 13 -33H57Q62 -33 62 -28V-10H8Z" fill="${k("#6da0cb", "#4d7094")}"/><path d="M35 -32V-15" stroke="${k("#3f709c", "#2a4058")}" stroke-width="1"/><rect x="8" y="-17" width="54" height="10" rx="2.5" fill="${k("#7fb0d8", "#5a7fa8")}"/><path d="M35 -17v10M10 -7.5H60" stroke="${k("#3f709c", "#2a4058")}" stroke-width="1"/><path d="M0 -18Q0 -23 5 -23Q10 -23 10 -18V-4H2Q0 -4 0 -6ZM60 -18Q60 -23 65 -23Q70 -23 70 -18V-6Q70 -4 68 -4H60Z" fill="${k("#6da0cb", "#4d7094")}" stroke="${k("#3f709c", "#2a4058")}" stroke-width=".7"/><rect x="13" y="-28" width="13" height="12" rx="2.5" fill="#ffd166" transform="rotate(-8 19 -22)" opacity="${k("1", "0.75")}"/></g><rect x="234" y="12" width="26" height="20" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M236 30l8 -9l5 5l4 -4l6 8Z" fill="#8fcb9f"/><g transform="translate(306 80)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${k("#2f8048", "#235e3b")}" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="${k("#d0744a", "#8a4a2c")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#e08a5e", "#9b5635")}"/></g><rect x="264" y="18" width="18" height="14" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><circle cx="273" cy="25" r="4" fill="#ff8a5c"/>`,
  bedroom: (k) => `<rect x="222" y="38" width="8" height="42" fill="${k("#a87447", "#5b4130")}" rx="2"/><rect x="226" y="60" width="92" height="14" fill="${k("#8fa8e8", "#4a5a94")}" rx="3"/><rect x="228" y="54" width="28" height="10" fill="#fff" rx="4"/><path d="M254 56h60q5 0 5 6v8h-65Z" fill="${k("#5f7fd8", "#38488a")}"/><path d="M254 63q30 5 65 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><rect x="226" y="73" width="92" height="3" fill="${k("#a87447", "#5b4130")}" rx="1"/><path d="M230 76v4M315 76v4" stroke="${k("#8a5a34", "#3d2b1f")}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="236" y="12" width="34" height="22" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><circle cx="253" cy="23" r="6" fill="#c9b8ff"/>`,
  kids: (k) => `<path d="M218 6Q262 18 330 6" stroke="${k("#c9a27a", "#7a6a58")}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M226 10h9l-4.5 8Z" fill="#ff7a90"/><path d="M241 12h9l-4.5 8Z" fill="#ffc531"/><path d="M256 13h9l-4.5 8Z" fill="#3fb8e8"/><path d="M271 13h9l-4.5 8Z" fill="#6bb04f"/><path d="M286 12h9l-4.5 8Z" fill="#ff7a90"/><path d="M301 11h9l-4.5 8Z" fill="#ffc531"/><path d="M316 9h9l-4.5 8Z" fill="#3fb8e8"/><rect x="224" y="30" width="4" height="50" fill="${k("#e8705a", "#8f4538")}" rx="1"/><rect x="286" y="30" width="4" height="50" fill="${k("#e8705a", "#8f4538")}" rx="1"/><rect x="226" y="42" width="62" height="6" fill="${k("#e8705a", "#8f4538")}" rx="1"/><rect x="228" y="37" width="58" height="6" fill="#ffd98a" rx="2"/><rect x="230" y="34" width="14" height="6" fill="#fff" rx="2.5"/><rect x="226" y="68" width="62" height="6" fill="${k("#e8705a", "#8f4538")}" rx="1"/><rect x="228" y="63" width="58" height="6" fill="#9fdcf5" rx="2"/><rect x="230" y="60" width="14" height="6" fill="#fff" rx="2.5"/><path d="M280 32V80M272 32V80M272 42h8M272 52h8M272 62h8M272 72h8" stroke="${k("#b9503d", "#6b3027")}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="298" y="68" width="12" height="12" fill="#3fb8e8" rx="1.5"/><text x="304" y="77.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">A</text><rect x="310" y="68" width="12" height="12" fill="#ffc531" rx="1.5"/><text x="316" y="77.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">B</text><circle cx="304" cy="62" r="6" fill="#ff7a5c"/>`,
  kitchen: (k) => `<rect x="226" y="6" width="20" height="22" fill="${k("#a6cad4", "#4b6a7d")}" rx="1"/><rect x="228" y="8" width="16" height="18" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><circle cx="242" cy="23" r=".9" fill="#fff"/><rect x="248" y="6" width="20" height="22" fill="${k("#a6cad4", "#4b6a7d")}" rx="1"/><rect x="250" y="8" width="16" height="18" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><circle cx="264" cy="23" r=".9" fill="#fff"/><rect x="270" y="6" width="20" height="22" fill="${k("#a6cad4", "#4b6a7d")}" rx="1"/><rect x="272" y="8" width="16" height="18" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><circle cx="286" cy="23" r=".9" fill="#fff"/><rect x="222" y="55" width="104" height="25" fill="${k("#a6cad4", "#4b6a7d")}"/><rect x="219" y="52" width="110" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><rect x="226" y="59" width="22" height="20" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><path d="M233 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="251" y="59" width="22" height="20" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><path d="M258 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="276" y="59" width="22" height="20" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><path d="M283 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="301" y="59" width="22" height="20" fill="${k("#8fb8c4", "#3f5a6b")}" rx="1"/><path d="M308 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="277" y="59" width="22" height="20" fill="#2c3642" rx="1.5"/><rect x="280" y="65" width="16" height="10" fill="#ff9d4a" rx="1"/><rect x="279" y="49.5" width="18" height="2.5" fill="#20262e" rx="1"/><rect x="282" y="42" width="12" height="8" fill="#e2503c" rx="1.5"/><rect x="281" y="40.5" width="14" height="2.2" fill="#c23d2b" rx="1"/><path d="M286 38q-2 -3 0 -5M291 38q-2 -3 0 -5" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M236 52V44q0 -4 5 -4t5 4" stroke="#8b98a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  dining: (k) => `<rect x="230" y="12" width="30" height="22" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M232 32l9 -10l6 6l4 -4l7 8Z" fill="#e8a07a"/><ellipse cx="276" cy="58" rx="42" ry="3" fill="${k("#c99a68", "#7a5a40")}"/><rect x="234" y="58" width="84" height="2.6" fill="${k("#a57a4e", "#5b4130")}" rx="1"/><path d="M276 60v18M262 79h28" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M224 42V79M224 60h13V79" stroke="${k("#8a6038", "#6b4d35")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M328 42V79M328 60h-13V79" stroke="${k("#8a6038", "#6b4d35")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M268 56h16q-1 -6 -8 -6t-8 6Z" fill="#fff"/><circle cx="273" cy="50" r="3" fill="#e2574c"/><circle cx="279" cy="49.5" r="3" fill="#f2b03d"/><path d="M296 49h9v5q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#4f86c6"/><path d="M305 50.5q3.5 0 0 4" stroke="#4f86c6" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bathroom: (k) => `<path d="M224 54h76v10q0 13 -12 13h-52q-12 0 -12 -13Z" fill="${k("#fff", "#aeb8c6")}" stroke="#c3ccd6"/><rect x="220" y="51" width="84" height="5" fill="${k("#fff", "#c4cdd8")}" rx="2.5" stroke="#c3ccd6" stroke-width=".8"/><path d="M232 77v3M292 77v3" stroke="#8b98a8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M232 51V26q0 -5 6 -5h6" stroke="#8b98a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M240 21h10l2 5h-14Z" fill="#8b98a8"/><path d="M241 29v14M245 30v15M249 29v14" stroke="#7cc4ee" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3"/><circle cx="258" cy="49" r="6" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/><circle cx="268" cy="47" r="7" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/><circle cx="279" cy="49" r="6" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/><circle cx="288" cy="50" r="4" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/><rect x="268" y="12" width="28" height="22" fill="${k("#cfeafb", "#3c5678")}" rx="10" stroke="#fff" stroke-width="1.6"/>`,
  toilets: (k) => `<rect x="240" y="28" width="28" height="24" fill="${k("#fff", "#c4cdd8")}" rx="3" stroke="#b9c5d1"/><rect x="250" y="25" width="8" height="3" fill="#8b98a8" rx="1"/><path d="M234 54h40q1 14 -12 18l2 8h-20l2 -8q-13 -4 -12 -18Z" fill="${k("#fff", "#c4cdd8")}" stroke="#b9c5d1"/><rect x="232" y="51" width="44" height="4.5" fill="${k("#eef2f5", "#aeb8c6")}" rx="2.2" stroke="#b9c5d1" stroke-width=".8"/><rect x="290" y="48" width="5" height="5" fill="#8b98a8" rx="1"/><circle cx="298" cy="54" r="7" fill="#fff" stroke="#c3ccd6"/><circle cx="298" cy="54" r="2.2" fill="#c99a68"/><rect x="296" y="58" width="9" height="12" fill="#fff" stroke="#c3ccd6" stroke-width=".7"/><rect x="222" y="10" width="46" height="3" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><rect x="228" y="3" width="8" height="7" fill="#6bb04f" rx="1"/><rect x="240" y="2" width="7" height="8" fill="#ff8a5c" rx="1"/><rect x="310" y="60" width="10" height="20" fill="${k("#dfe5ea", "#8b98a8")}" rx="3"/><path d="M315 60V44" stroke="#a57a4e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  hallway: (k) => `<rect x="228" y="14" width="20" height="24" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M230 36l6 -9l4 4l3 -3l4 8Z" fill="#e2574c"/><circle cx="242" cy="21" r="2.2" fill="#ffd166"/><rect x="254" y="10" width="20" height="24" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M256 32l6 -9l4 4l3 -3l4 8Z" fill="#4f86c6"/><circle cx="268" cy="17" r="2.2" fill="#ffd166"/><rect x="280" y="16" width="20" height="24" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M282 38l6 -9l4 4l3 -3l4 8Z" fill="#6bb04f"/><circle cx="294" cy="23" r="2.2" fill="#ffd166"/><rect x="236" y="56" width="66" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><path d="M242 60v20M296 60v20" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M262 56q-5 -8 0 -13h6q5 5 0 13Z" fill="#4fb3a4"/><path d="M265 43q-4 -8 -8 -9M265 43v-12M265 43q4 -8 8 -9" stroke="#4aa564" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="278" y="51" width="14" height="5" fill="#8f6bd0" rx="1"/><ellipse cx="270" cy="79.5" rx="44" ry="1.5" fill="#e8705a"/>`,
  entry: (k) => `<rect x="224" y="10" width="42" height="70" fill="${k("#fff", "#a5b0bd")}" rx="1"/><rect x="228" y="14" width="34" height="66" fill="${k("#357d75", "#224d45")}"/><rect x="236" y="19" width="18" height="14" fill="${k("#bfe2f7", "#ffd86b")}" rx="0.6" stroke="${k("#fff", "#a5b0bd")}" stroke-width="1.6"/><path d="M245 19V33M236 26H254" stroke="${k("#fff", "#a5b0bd")}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="233" y="40" width="10" height="30" fill="#000" rx="1" opacity=".14"/><rect x="247" y="40" width="10" height="30" fill="#000" rx="1" opacity=".14"/><circle cx="257" cy="50" r="1.9" fill="#ffd257"/><rect x="274" y="18" width="42" height="4" fill="${k("#a87447", "#6b4d35")}" rx="1"/><path d="M278 23q4 -3 8 0l3 24h-14Z" fill="#d9574a"/><path d="M292 23q4 -3 8 0l3 24h-14Z" fill="#f2b03d"/><path d="M304 23q4 -3 8 0l3 24h-14Z" fill="#4f86c6"/><rect x="276" y="66" width="40" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><path d="M280 70v10M312 70v10" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M284 80v-4h5l5 2.5q1 1 1 1.5Z" fill="#fff" stroke="#b9c5d1" stroke-width=".6"/><path d="M298 80v-4h5l5 2.5q1 1 1 1.5Z" fill="#fff" stroke="#b9c5d1" stroke-width=".6"/><rect x="228" y="79" width="34" height="2" fill="${k("#7a6a55", "#4a4034")}" rx="1"/>`,
  office: (k) => `<rect x="224" y="56" width="100" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><path d="M230 60v20M318 60v20" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="292" y="60" width="24" height="18" fill="${k("#f3f5f7", "#59667a")}" rx="1"/><path d="M300 66h8M300 72h8" stroke="#8b98a8" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="246" y="28" width="46" height="25" fill="#1c2330" rx="2"/><rect x="248" y="30" width="42" height="20.5" fill="#4365b4" rx="1"/><path d="M252 36h14M252 40h24M252 44h10" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><rect x="265" y="53" width="8" height="3" fill="#59636f"/><rect x="224" y="12" width="42" height="3" fill="${k("#a87447", "#6b4d35")}" rx="1"/><rect x="228" y="2" width="5" height="10" fill="#e2574c" rx="0.6"/><rect x="234" y="4" width="5" height="8" fill="#4f86c6" rx="0.6"/><rect x="240" y="1" width="5" height="11" fill="#f2b03d" rx="0.6"/><rect x="246" y="3" width="5" height="9" fill="#6bb04f" rx="0.6"/><path d="M232 48h9v5q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#ef7a5a"/><path d="M241 49.5q3.5 0 0 4" stroke="#ef7a5a" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="236" y="64" width="20" height="3" fill="#24303d" rx="1.5"/><path d="M246 67v10M238 79h16" stroke="#24303d" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  laundry: (k) => `<rect x="224" y="40" width="31" height="40" fill="${k("#edf1f5", "#95a0af")}" rx="2.5" stroke="#b3bfca"/><rect x="227" y="43" width="11" height="4" fill="#24303d" rx="1"/><circle cx="249" cy="45" r="1.7" fill="#8b98a8"/><circle cx="239.5" cy="63" r="10.5" fill="${k("#eef2f6", "#c4cdd8")}" stroke="#9fabb7" stroke-width="1.4"/><circle cx="239.5" cy="63" r="7.5" fill="#24405f"/><path d="M232 64q4 -3 7.5 0t7.5 0a7.5 7.5 0 0 1 -15 0Z" fill="#58c1ff"/><rect x="258" y="40" width="31" height="40" fill="${k("#edf1f5", "#95a0af")}" rx="2.5" stroke="#b3bfca"/><rect x="261" y="43" width="11" height="4" fill="#24303d" rx="1"/><circle cx="283" cy="45" r="1.7" fill="#8b98a8"/><circle cx="273.5" cy="63" r="10.5" fill="${k("#eef2f6", "#c4cdd8")}" stroke="#9fabb7" stroke-width="1.4"/><circle cx="273.5" cy="63" r="7.5" fill="#24405f"/><path d="M266 64q4 -3 7.5 0t7.5 0a7.5 7.5 0 0 1 -15 0Z" fill="#ffb36b"/><rect x="222" y="22" width="70" height="3" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><rect x="228" y="10" width="9" height="12" fill="#3fb8e8" rx="2"/><rect x="230.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/><rect x="240" y="10" width="9" height="12" fill="#ff7a90" rx="2"/><rect x="242.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/><rect x="252" y="10" width="9" height="12" fill="#ffc531" rx="2"/><rect x="254.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/><rect x="268" y="14" width="20" height="8" fill="#8fd0b0" rx="2"/><path d="M296 62h28l-3 18h-22Z" fill="${k("#c99a68", "#7a5a40")}"/><path d="M298 68h24M299 74h22" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M298 62q2 -8 9 -5q4 -5 9 0q6 -1 6 5Z" fill="#fff"/>`,
  // Outside, between its white pillars: a wooden ceiling and its string lights, a railing over the hills, an armchair, a
  // table, a rug and a plant; then the house's wall, which holds the window (its wall is the sky, see rcScene)
  loggia: (k, night) => {
    const plaster = k("#fbfaf7", "#525b6c");
    const shade = k("#d3d1cd", "#363d4b");
    const rail = k("#425974", "#7b8fa8");
    const wood = k("#a87a4c", "#6b5039");
    const sofa = k("#9d49bf", "#69408a");
    const seat = k("#b562d6", "#7e4fa0");
    const stars = night ? `<g fill="#fff" opacity=".8"><circle cx="262" cy="30" r=".7"/><circle cx="292" cy="36" r=".8"/><circle cx="238" cy="33" r=".6"/><circle cx="306" cy="31" r=".7"/></g>` : "";
    const cloud = `<g transform="translate(270 35) scale(.55)" fill="${k("#fff", "#485c7e")}"><circle cx="-14" cy="0" r="7"/><circle cx="-4" cy="-6" r="9.5"/><circle cx="9" cy="-3" r="8"/><rect x="-21" y="-1" width="39" height="8" rx="4"/></g>`;
    const bulbs = RC_STRING
      .map(([x, y]) => `${night ? `<circle cx="${x}" cy="${y}" r="7" fill="#ffd257" opacity=".2"/><circle cx="${x}" cy="${y}" r="4.2" fill="#ffd257" opacity=".3"/>` : ""}<circle cx="${x}" cy="${y}" r="2.2" fill="${k("#ffe9a8", "#fff6d0")}" stroke="${k("#c99a4a", "none")}" stroke-width=".5"/>`)
      .join("");
    const plant = `<g transform="translate(232 80) scale(.95)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M-7 -11H7L5 0H-5Z" fill="${k("#e0762f", "#a5562a")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#ef8f4c", "#b9683a")}"/></g>`;
    const armchair = `<g transform="translate(244 0)"><path d="M8 72L5 79M42 72L45 79" stroke="${wood}" stroke-width="3.4" stroke-linecap="round"/><rect y="43" width="48" height="31" rx="9" fill="${sofa}"/><rect x="6" y="60" width="41" height="11" rx="5" fill="${seat}" stroke="${k("#d9a0ee", "#b98ad0")}"/><rect y="54" width="10" height="20" rx="4" fill="${sofa}" stroke="${k("#8a3aad", "#55327a")}" stroke-width=".6"/><g transform="rotate(-10 23 54)"><rect x="15" y="47" width="17" height="14" rx="3.5" fill="${k("#12a594", "#0f8577")}"/><path d="M19 54l4.5 -4l4.5 4l-4.5 4Z" fill="none" stroke="#fff" opacity=".7"/></g></g>`;
    const table = `<path d="M309 65V77M302 77.5H316" stroke="${rail}" stroke-width="2.6" stroke-linecap="round"/><rect x="296" y="62" width="26" height="4" rx="1.8" fill="${wood}"/><rect x="304" y="56" width="7" height="6" rx="1" fill="#fff"/><path d="M311 57.5q3 0 0 3" fill="none" stroke="#fff" stroke-width="1.1"/>`;
    return `${stars}${cloud}<path d="M200 74Q222 60 262 64T330 60V80H200Z" fill="${k("#b9dba9", "#24485a")}"/><path d="M200 78Q240 69 280 71T330 68V80H200Z" fill="${k("#98cc7c", "#23503f")}"/><path d="M220 52H316M220 76H316" stroke="${rail}" stroke-width="2.6"/><path d="${Array.from({ length: 8 }, (_, i) => `M${230 + i * 11} 52V76`).join("")}" stroke="${rail}" stroke-width="1.3"/>
      <path d="M220 8L227 17V80H220Z" fill="${shade}"/><rect x="220" y="7" width="98" height="10" fill="${k("#a67e55", "#654c37")}"/><path d="M220 12H318" stroke="${k("#7d5a39", "#443224")}" stroke-width=".8"/>
      <rect x="315" y="0" width="115" height="80" fill="${k("#f3f0ea", "#434b5b")}"/><path d="M315 8V80" stroke="${shade}" stroke-width="1.6"/><rect x="208" y="0" width="222" height="8" fill="${plaster}"/><path d="M208 8H430" stroke="${shade}"/><rect x="209" y="6" width="12" height="74" fill="${plaster}"/><rect x="207" y="75" width="16" height="5" rx=".8" fill="${k("#c9c9cb", "#6d7689")}"/>
      <path d="M223 15Q252 36 270 19Q296 32 314 16" stroke="${k("#644937", "#8a6a50")}" fill="none"/>${bulbs}<rect x="240" y="77" width="84" height="3" rx="1.5" fill="${k("#e0762f", "#a5562a")}"/><path d="M243 78.5H321" stroke="#ffddb7" stroke-width=".8" stroke-dasharray="3 3"/>${plant}${armchair}${table}`;
  },
  garage: (k, night) => `<rect x="222" y="14" width="78" height="3" fill="${k("#8b98a8", "#59667a")}" rx="1"/><rect x="226" y="4" width="11" height="10" fill="#e2574c" rx="1"/><rect x="240" y="4" width="11" height="10" fill="#f2b03d" rx="1"/><rect x="254" y="4" width="11" height="10" fill="#4f86c6" rx="1"/><path d="M272 14V6M280 14V4M288 14V7" stroke="#59636f" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="270" y="2" width="5" height="5" fill="#59636f" rx="1"/><g transform="translate(218 80) scale(0.92)"><ellipse cx="52" cy="0" rx="54" ry="2.4" fill="#000" opacity=".28"/>${night ? `<path d="M101 -17L142 -14V-1L103 -12Z" fill="#ffe9a8"/>` : ""}<path d="M14 -37.5H53" fill="none" stroke="${k("#5a6673", "#8b98a8")}" stroke-width="1.5" stroke-linecap="round"/><path d="M18 -37.5v2M49 -37.5v2" stroke="${k("#5a6673", "#8b98a8")}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 -8Q0 -9 .6 -13L2 -21Q2.5 -24 5 -26L10.5 -33.5Q12 -35.8 15.5 -36H50Q55 -36 59 -33L72.5 -23.5Q90 -22 97.5 -18.5Q102.5 -16 103 -11.5L103.2 -8Q103.2 -5.5 100.5 -5.5H4.5Q2 -5.5 2 -8Z" fill="${k("#3079b7", "#2b6299")}"/><path d="M8.5 -24L13.5 -31.8Q14.3 -33 16 -33H28.5V-23.5H9.5Q8 -23.5 8.5 -24ZM30.8 -33H46.5V-23.5H30.8ZM48.8 -33H50.5Q54 -33 56.5 -31.2L66.5 -24Q66.8 -23.5 66 -23.5H48.8Z" fill="${k("#bad8ee", "#ecc985")}"/><path d="M15 -33h5l-4 9.5h-5.5ZM37 -33h4.5l-4 9.5H33ZM53 -32.7l3.5 1.6l-3 7.6h-4Z" fill="#fff" opacity=".35"/><path d="M4 -20.5Q50 -22.5 97 -17" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M29.6 -23.5V-8M47.7 -23.5V-7.5M66 -23Q68 -16 66 -7.5" stroke="#08233f" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><rect x="33" y="-19.3" width="5" height="1.5" fill="${k("#dfe9f2", "#b9c7d6")}" rx="0.7"/><rect x="51" y="-19.3" width="5" height="1.5" fill="${k("#dfe9f2", "#b9c7d6")}" rx="0.7"/><path d="M63 -25.5q4.5 -1.5 5 1.5q0 1.5 -1.5 1.5h-3.5Z" fill="${k("#164f86", "#173e69")}"/><path d="M3 -10H101.5Q103.2 -9 103.2 -7.5Q103 -4.5 100 -4.5H5Q2 -4.5 2 -7.5Z" fill="#2a323c"/><path d="M9 -5a11 11 0 0 1 22 0ZM73 -5a11 11 0 0 1 22 0Z" fill="#12171d"/><path d="M94.5 -19.5q5.5 1.8 7.3 5.2l-7.8 -1.3q-2 -2.5 .5 -3.9Z" fill="${k("#fffbe6", "#fff2b8")}"/><path d="M2 -21l4.5 .3q.8 2.7 -1.3 4l-4 .2Z" fill="#e5383b"/><circle cx="20" cy="-8.5" r="8.5" fill="#1b2027"/><circle cx="20" cy="-8.5" r="5.7" fill="${k("#d3dae1", "#a3aebb")}"/><circle cx="20" cy="-8.5" r="4.6" fill="#4b5560"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(0 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(72 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(144 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(216 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(288 20 -8.5)"/><circle cx="20" cy="-8.5" r="1.5" fill="#59636f"/><circle cx="84" cy="-8.5" r="8.5" fill="#1b2027"/><circle cx="84" cy="-8.5" r="5.7" fill="${k("#d3dae1", "#a3aebb")}"/><circle cx="84" cy="-8.5" r="4.6" fill="#4b5560"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(0 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(72 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(144 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(216 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(288 84 -8.5)"/><circle cx="84" cy="-8.5" r="1.5" fill="#59636f"/></g><path d="M322 80V52M328 80V56" stroke="#8b98a8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M316 52h12l-2 -8h-8Z" fill="#8b98a8"/>`,
  none: (k) => `<rect x="236" y="16" width="34" height="26" fill="${k("#fff", "#8b95a6")}" rx="1" stroke="#c99a68" stroke-width="1.6"/><path d="M238 40l9 -12l7 7l5 -5l9 10Z" fill="#8fcb9f"/><circle cx="261" cy="24" r="3" fill="#ffc933"/><rect x="240" y="58" width="60" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><path d="M246 62v18M294 62v18" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M264 58q-5 -8 0 -12h6q5 4 0 12Z" fill="#e8705a"/><g transform="translate(314 80)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${k("#2f8048", "#235e3b")}" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="${k("#d0744a", "#8a4a2c")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#e08a5e", "#9b5635")}"/></g>`,
};
const rcFurniture = (type, night) => (RC_FURNITURE[type] || RC_FURNITURE.none)(rcShade(night), night);
// Someone standing, feet at (x, 80).
const rcPerson = (x) => `<g transform="translate(${x} 80)"><ellipse cx="0" cy="0" rx="9" ry="1.5" fill="#000" opacity=".18"/><path d="M-2.5 -13V-2M2.5 -13V-2" stroke="#33476b" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.5 -.8h-2.5M2.5 -.8h2.5" stroke="#24384f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5.5 -27q0 -3 3 -3h5q3 0 3 3l1 14h-13Z" fill="#2f8fd8"/><path d="M-6 -26l-2 9M6 -26l3 8" stroke="#2f8fd8" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-35" r="4.6" fill="#f0c09a"/><path d="M-4.9 -34.5a4.9 4.9 0 0 1 9.8 -1q-4 .3 -6 -1.3q-1.5 2 -3.8 2.3Z" fill="#5b3a26"/></g>`;
// What a window shows: the sky, the sun or the moon, a cloud, a lawn (30 × 34).
const rcView = (night) => {
  const k = rcShade(night);
  return `<rect x="376" y="16" width="30" height="34" fill="${k("#b7dff8", "#1f3255")}"/>${night ? `<circle cx="397" cy="25.52" r="9.6" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="397" cy="25.52" r="3.2" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="395" cy="24.02" r="0.77"/><circle cx="399.2" cy="26.92" r="0.96"/><circle cx="396.4" cy="28.92" r="0.48"/></g>` : `<circle cx="397.6" cy="26.2" r="10.8" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="397.6" cy="26.2" r="3.6" fill="#ffb400"/>`}<g transform="translate(385 30.28) scale(0.32)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M376 43.88q9 -6.12 18 -1.7t15 0V50H376Z" fill="${k("#8ccb6d", "#1f4a3a")}"/>`;
};
// A window, its glass's top-left at (x, y); `open`: its right sash swung out; `view`: another view, `width` × `height`.
const rcWindow = (x, y, width, height, night, { open = false, view } = {}) => {
  const k = rcShade(night);
  const frame = k("#fff", "#8b95a6");
  return `<rect class="sc-window" x="${x - 2.5}" y="${y - 2.5}" width="${width + 5}" height="${height + 5}" rx="1.5" fill="${frame}"/>
    <svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${view ? `${x} ${y} ${width} ${height}` : "376 16 30 34"}" preserveAspectRatio="none">${view || rcView(night)}</svg>
    <path d="M${x + width / 2} ${y}v${height}M${x} ${y + height / 2}h${width}" stroke="${frame}" stroke-width="1.7"/><rect x="${x - 4.5}" y="${y + height + 2}" width="${width + 9}" height="2.4" rx="1" fill="${k("#e6e9ee", "#717b8c")}"/>${
      open ? `<path d="M${x + width} ${y}l11 -5v${height + 10}l-11 -5Z" fill="${k("#dff2fd", "#4d6a92")}" fill-opacity=".8" stroke="${frame}" stroke-width="2" stroke-linejoin="round"/>` : ""
    }`;
};
// A door or window contact, its LED amber and blinking when open.
const rcContact = (x, y, open) =>
  `<rect x="${x}" y="${y}" width="4" height="11" rx="1" fill="#fff" stroke="#b9c5d1" stroke-width=".7"/><circle class="${open ? "sc-blink" : ""}" cx="${x + 2}" cy="${y + 3}" r="1.1" fill="${open ? "#ff9d1f" : "#2fb457"}"/>`;
// The breeze through an open window whose glass starts at x.
const rcBreeze = (x, night) =>
  `<g class="sc-breeze" fill="none" stroke="${night ? "#a9d5ff" : "#5fb4ea"}" stroke-width="1.8" stroke-linecap="round"><path d="M${x - 4} 24q-8 -5 -15 0t-13 -1"/><path d="M${x - 2} 34q-8 -5 -15 0t-13 -1"/></g>`;
// The motion detector in the top right corner, its beam and someone walking in at x when it detects.
const rcMotion = (on, x) =>
  `${on ? `<path class="sc-pir" d="M421 12L366 80H428Z" fill="#4aa8ff"/>${rcPerson(x)}` : ""}<path d="M414 2h13v7q0 5 -6.5 5t-6.5 -5Z" fill="#fff" stroke="#b9c5d1"/><circle cx="420.5" cy="9" r="2.3" fill="${on ? "#2f8fff" : "#a9b4c0"}"/>`;
// A pendant lamp hanging from the ceiling, its shade's top at (x, y), lit (`on`) in colour `c`; `i` staggers its glow.
const rcLamp = (x, y, on, c, i, k = rcShade(false)) => {
  const lit = on
    ? `<path d="M${x - 10} ${y + 9}h20L${x + 26} 80h-52Z" fill="${c}" opacity=".24"/><ellipse class="sc-glow sc-g${i}" cx="${x}" cy="${y + 11}" rx="26" ry="24" fill="${c}" opacity=".24"/>`
    : "";
  return `<path d="M${x} 0V${y}" stroke="#5a6674" stroke-width="1.2"/>${lit}<path d="M${x - 11} ${y + 9}q0 -10 11 -10t11 10Z" fill="${k("#2c3642", "#4a586b")}"/><path d="M${x - 8} ${y + 7}q1 -6 7 -7" fill="#fff" opacity=".18"/><circle cx="${x}" cy="${y + 10.5}" r="3.6" fill="${on ? c : "#cfd5db"}"/>${on ? `<circle cx="${x}" cy="${y + 10}" r="1.6" fill="#fff"/>` : ""}`;
};
// A wall plug, 17 px, top-left at (x, y); `led`: its light's colour, `blink` while it carries current.
const rcPlug = (x, y, k, led, blink) =>
  `<rect x="${x}" y="${y}" width="17" height="17" rx="4" fill="${k("#fff", "#c4cdd8")}" stroke="${k("#c3ccd6", "#7f8da3")}"/><circle cx="${x + 8.5}" cy="${y + 8.5}" r="5.5" fill="${k("#edf1f5", "#a9b4c2")}"/><circle cx="${x + 6.5}" cy="${y + 8.5}" r="1" fill="#24384f"/><circle cx="${x + 10.5}" cy="${y + 8.5}" r="1" fill="#24384f"/><circle class="${blink ? "sc-blink" : ""}" cx="${x + 14.2}" cy="${y + 2.8}" r="1.6" fill="${led}"/>`;

// ── Card themes ──────────────────────────────────────────────────────────────
// Lights: one to three lamps lit in the lights' own colours, the wall darker when all are off. A room type gives its
// furniture and the lamps such a room has; the dining room and the unknown one, pendant lamps over a dining table.
const RC_LAMP_POS = [[[346, 25]], [[322, 18], [372, 25]], [[302, 18], [346, 25], [390, 16]]];
const RC_LAMP_COLORS = ["#ffc933", "#ffab4a", "#ffdf8a"];
const rcGlow = (x, y, rx, ry, c, i) => `<ellipse class="sc-glow sc-g${i}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".24"/>`;
// A lamp with a fabric shade on a foot standing at (x, y), `h` high: a table lamp or a floor lamp.
const rcShadeLamp = (h) => (x, y, on, c, i, k) => {
  const top = y - h;
  const w = h > 30 ? 9 : 7;
  const sh = h > 30 ? 13 : 9;
  return `${on ? rcGlow(x, top + sh, w * 2.6, w * 2.4, c, i) : ""}<path d="M${x} ${top + sh}V${y - 1}M${x - w + 3} ${y - 1}h${2 * w - 6}" stroke="${k("#7a6552", "#a08c78")}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${x - w} ${top + sh}L${x - w + 3.5} ${top}h${2 * w - 7}L${x + w} ${top + sh}Z" fill="${on ? c : k("#d5dae0", "#7d8898")}" stroke="${k("#8a7a68", "#4a4038")}" stroke-width=".6"/>${on ? `<path d="M${x - w + 4} ${top + sh - 1.5}L${x - w + 5.5} ${top + 1.5}h${2 * w - 11}L${x + w - 4} ${top + sh - 1.5}Z" fill="#fff" opacity=".5"/>` : ""}`;
};
// A straight light, `w` wide, centred on x: under a cupboard or over a mirror; `hung`: a tube hanging from the ceiling.
const rcTube = (w, hung) => (x, y, on, c, i, k) => {
  const l = x - w / 2;
  const r = x + w / 2;
  return `${hung ? `<path d="M${l + 5} 0V${y}M${r - 5} 0V${y}" stroke="${k("#7b8794", "#8b98a8")}" stroke-width="1"/><rect x="${l - 1}" y="${y - 2}" width="${w + 2}" height="3" rx="1" fill="${k("#8b98a8", "#59667a")}"/>` : ""}${on ? `<path d="M${l} ${y + 3}H${r}L${r + 9} ${y + 27}H${l - 9}Z" fill="${c}" opacity=".26"/>${rcGlow(x, y + 3, w * 0.75, 13, c, i)}` : ""}<rect x="${l}" y="${y}" width="${w}" height="3.4" rx="1.7" fill="${on ? c : k("#eef1f4", "#8b98a8")}" stroke="${k("#8b98a8", "#4b5665")}" stroke-width=".6"/>${on ? `<path d="M${l + 2} ${y + 1.7}H${r - 2}" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>` : ""}`;
};
// A wall light: a glass globe on its bracket.
const rcSconce = (x, y, on, c, i, k) =>
  `${on ? rcGlow(x, y, 17, 19, c, i) : ""}<path d="M${x - 2.5} ${y + 11}h5M${x} ${y + 11}V${y + 4}" stroke="${k("#6b5a48", "#a08c78")}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="${on ? c : k("#eef1f4", "#8b98a8")}" stroke="${k("#8b98a8", "#4b5665")}" stroke-width=".7"/>${on ? `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>` : ""}`;
// A child's night light on the wall: a crescent moon.
const rcMoonLight = (x, y, on, c, i, k) =>
  `${on ? rcGlow(x, y, 18, 17, c, i) : ""}<path d="M${x + 2} ${y - 9}a9 9 0 1 0 7 13a8 8 0 0 1 -7 -13Z" fill="${on ? c : k("#d5dae0", "#7d8898")}" stroke="${k("#b98f3a", "#4b5665")}" stroke-width=".7"/>${on ? `<path d="M${x - 3} ${y - 4}a6 6 0 0 0 1 8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : ""}`;
// The loggia's string lights, around (x, y): every bulb of the furniture's, lit in the light's colour.
const rcString = (x, y, on, c, i, k) =>
  `${on ? `${rcGlow(x, y + 3, 52, 17, c, i)}<g fill="${c}" opacity=".3">${RC_STRING.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5"/>`).join("")}</g>` : ""}${RC_STRING.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="${on ? c : k("#d5dae0", "#7d8898")}" stroke="${k("#8b98a8", "#4b5665")}" stroke-width=".5"/>${on ? `<circle cx="${a}" cy="${b}" r="1.1" fill="#fff"/>` : ""}`).join("")}`;
const RC_LAMPS = { string: rcString, pendant: rcLamp, floor: rcShadeLamp(48), table: rcShadeLamp(20), strip: rcTube(30), tube: rcTube(38, true), sconce: rcSconce, moon: rcMoonLight };
// A low piece of furniture, its top at y, `n` doors.
const rcCabinet = (k, x, y, w, n) => {
  const door = (w - 4) / n;
  return `<rect x="${x}" y="${y}" width="${w}" height="${78 - y}" fill="${k("#b98a5c", "#654a36")}" rx="1"/>${Array.from({ length: n }, (_, i) => `<rect x="${x + 2.5 + i * door}" y="${y + 4}" width="${door - 1}" height="${72 - y}" fill="${k("#cf9f6e", "#7a5a40")}" rx=".8"/><circle cx="${x + 2 + i * door + (i % 2 ? 3 : door - 3)}" cy="${y + 12}" r=".9" fill="#ffd98a"/>`).join("")}<rect x="${x - 1.5}" y="${y}" width="${w + 3}" height="3" fill="${k("#8a6038", "#4a3526")}" rx="1"/><path d="M${x + 4} 78v2M${x + w - 4} 78v2" stroke="${k("#8a6038", "#4a3526")}" stroke-width="2.4"/>`;
};
const rcMirror = (k, x, y, w, h, rx) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${k("#cfeafb", "#3c5678")}" stroke="${k("#fff", "#8b95a6")}" stroke-width="1.8"/><path d="M${x + w * 0.3} ${y + h * 0.62}L${x + w * 0.62} ${y + h * 0.3}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
// Each room of the Lights card: how far right its furniture (RC_FURNITURE) moves, what stands beside it, and its lamps
// in the order they are given to the lights: [kind, x, y].
const RC_LIGHT_ROOMS = {
  living: {
    dx: 40,
    extra: (k) => `${rcCabinet(k, 372, 62, 50, 2)}<rect x="373" y="36" width="33" height="21" fill="#1c2633" rx="1.5"/><path d="M376 39h27v15h-27Z" fill="${k("#33445a", "#263246")}"/><path d="M378 52L390 40" stroke="#fff" stroke-width="1.5" opacity=".18"/><path d="M389.5 57v4M383 61h13" stroke="#1c2633" stroke-width="2" stroke-linecap="round"/>`,
    lamps: [["pendant", 348, 14], ["floor", 256, 79], ["table", 414, 62]],
  },
  bedroom: {
    dx: 46,
    extra: (k) => `${rcCabinet(k, 246, 60, 19, 1)}<rect x="386" y="20" width="36" height="58" fill="${k("#b98a5c", "#654a36")}" rx="1"/><rect x="388" y="23" width="15.5" height="52" fill="${k("#cf9f6e", "#7a5a40")}" rx=".8"/><rect x="404.5" y="23" width="15.5" height="52" fill="${k("#cf9f6e", "#7a5a40")}" rx=".8"/><path d="M401 46v7M407 46v7" stroke="#ffd98a" stroke-width="1.4" stroke-linecap="round"/><path d="M390 78v2M418 78v2" stroke="${k("#8a6038", "#4a3526")}" stroke-width="2.4"/>`,
    lamps: [["pendant", 348, 14], ["table", 255, 60], ["floor", 376, 79]],
  },
  kids: {
    dx: 36,
    extra: (k) => `${rcCabinet(k, 378, 60, 42, 2)}<circle cx="388" cy="52" r="5" fill="${k("#c98f5a", "#8a6038")}"/><circle cx="384.5" cy="47.5" r="1.9" fill="${k("#c98f5a", "#8a6038")}"/><circle cx="391.5" cy="47.5" r="1.9" fill="${k("#c98f5a", "#8a6038")}"/><path d="M386 51.500v.1M390 51.500v.1" stroke="#2c2018" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="388" cy="58" rx="5.5" ry="3" fill="${k("#b57b48", "#75502f")}"/>`,
    lamps: [["pendant", 386, 14], ["table", 410, 60], ["moon", 346, 38]],
  },
  kitchen: {
    dx: 14,
    extra: (k) => `<rect x="354" y="54" width="68" height="3.5" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><rect x="360" y="57.5" width="56" height="22" fill="${k("#8fb8c4", "#3f5a6b")}"/><path d="M372 66h9M370 80l2 -14h8l2 14M371 74h10M397 66h9M395 80l2 -14h8l2 14M396 74h10" stroke="${k("#7a5438", "#c0a184")}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M399 53.500q-6 0 -7 -5h14q-1 5 -7 5Z" fill="#fff"/><circle cx="396" cy="46.5" r="2.8" fill="#e2574c"/><circle cx="401.5" cy="46.5" r="2.8" fill="#f2b03d"/>`,
    lamps: [["pendant", 382, 16], ["strip", 272, 28.5], ["pendant", 330, 12]],
  },
  bathroom: {
    dx: 26,
    extra: (k) => `${rcMirror(k, 366, 20, 32, 25, 3)}${rcCabinet(k, 354, 58, 58, 3)}<path d="M368 58q1 -6 -2 -7h34q-3 1 -2 7Z" fill="${k("#fff", "#c4cdd8")}" stroke="#b9c5d1" stroke-width=".7"/><path d="M383 51v-4h5" stroke="#8b98a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="404" y="50" width="5" height="8" fill="#ff8fa3" rx="1"/>`,
    lamps: [["strip", 382, 13], ["pendant", 342, 10], ["sconce", 409, 34]],
  },
  toilets: {
    dx: 36,
    extra: (k) => `${rcMirror(k, 380, 20, 26, 25, 12)}<path d="M376 54h34q-1 10 -11 10h-12q-10 0 -11 -10Z" fill="${k("#fff", "#c4cdd8")}" stroke="#b9c5d1" stroke-width=".8"/><path d="M393 64v16" stroke="${k("#dfe5ea", "#a5b0bd")}" stroke-width="6"/><path d="M393 54v-5h5" stroke="#8b98a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    lamps: [["pendant", 346, 14], ["strip", 393, 13], ["sconce", 370, 34]],
  },
  hallway: {
    dx: 28,
    extra: (k) => `<rect x="380" y="12" width="40" height="68" fill="${k("#fff", "#8b95a6")}" rx="1"/><rect x="384" y="16" width="32" height="64" fill="${k("#d9b48a", "#6b4d35")}"/><rect x="388" y="21" width="24" height="22" fill="#000" rx="1" opacity=".1"/><rect x="388" y="49" width="24" height="25" fill="#000" rx="1" opacity=".1"/><circle cx="388" cy="47" r="1.8" fill="#ffd166"/>`,
    lamps: [["pendant", 348, 14], ["table", 275, 56], ["sconce", 369, 34]],
  },
  entry: {
    dx: 26,
    extra: (k) => `${rcMirror(k, 384, 16, 26, 26, 13)}${rcCabinet(k, 368, 58, 52, 2)}<path d="M396 57.500h9l-1.5 -3h-6Z" fill="#4fb3a4"/>`,
    lamps: [["pendant", 356, 12], ["table", 377, 58], ["sconce", 415, 40]],
  },
  office: {
    dx: 34,
    extra: (k) => `<rect x="378" y="42" width="42" height="38" fill="${k("#a87447", "#5b4130")}" rx="1"/><rect x="381" y="45" width="36" height="14" fill="${k("#8a5a34", "#3d2b1f")}"/><rect x="381" y="62" width="36" height="15" fill="${k("#8a5a34", "#3d2b1f")}"/>${[["#e2574c", 382, 48], ["#f2b03d", 387, 50], ["#4f86c6", 392, 47], ["#6bb04f", 397, 49], ["#8f6bd0", 384, 66], ["#4fb3a4", 389, 64], ["#ef7a5a", 394, 67]].map(([c, x, y]) => `<rect x="${x}" y="${y}" width="4.2" height="${(y < 60 ? 59 : 77) - y}" fill="${c}"/>`).join("")}<rect x="403" y="69" width="12" height="8" fill="#ffd98a" rx="1"/>`,
    lamps: [["pendant", 352, 14], ["table", 345, 56], ["table", 408, 42]],
  },
  laundry: {
    dx: 26,
    extra: (k) => `<path d="M364 56h50q6 0 8 3h-58Z" fill="${k("#7fb0d8", "#5a7fa8")}"/><path d="M364 59h58" stroke="${k("#3f709c", "#2a4058")}" stroke-width="1.2"/><path d="M374 80L408 59M408 80L374 59" stroke="#8b98a8" stroke-width="2.2" stroke-linecap="round"/><path d="M376 55.500q1 -8 10 -8h9l3 8Z" fill="#e2574c"/><path d="M381 47q5 -4 11 0" stroke="#24303d" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    lamps: [["pendant", 368, 16], ["strip", 284, 25.5], ["pendant", 402, 10]],
  },
  loggia: {
    dx: 0,
    extra: (k) => `${rcCabinet(k, 342, 60, 26, 2)}<rect x="378" y="16" width="42" height="64" fill="${k("#fff", "#8b95a6")}" rx="1"/><rect x="382" y="20" width="34" height="58" fill="${k("#bfe3f7", "#3c5678")}"/><path d="M399 20V78" stroke="${k("#fff", "#8b95a6")}" stroke-width="2.4"/><path d="M386 38l8 -10M386 46l8 -10" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/><path d="M396 48v7" stroke="#5d6b7c" stroke-width="1.6" stroke-linecap="round"/>`,
    lamps: [["string", 268, 22], ["sconce", 332, 32], ["table", 355, 60]],
  },
  garage: {
    dx: 14,
    extra: (k) => `<rect x="367" y="20" width="53" height="26" fill="${k("#d3b48c", "#6b5a44")}" rx="1"/><path d="M372 42V30l-3 -4M372 30l3 -4M384 42V26M390 26v7h8v-7M394 33v9" stroke="${k("#59636f", "#c4cdd8")}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="410" cy="34" r="5" fill="none" stroke="#e2574c" stroke-width="2.4"/><rect x="348" y="56" width="74" height="4" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><path d="M354 60v20M416 60v20M354 72h62" stroke="${k("#8a6038", "#5b4130")}" stroke-width="3" fill="none"/><rect x="386" y="48" width="20" height="8" fill="#e2574c" rx="1"/><path d="M392 48v-2.500h8V48" stroke="#24303d" stroke-width="1.6" fill="none"/><rect x="364" y="64" width="16" height="8" fill="#4f86c6" rx="1"/>`,
    lamps: [["tube", 389, 10], ["tube", 340, 8], ["table", 357, 56]],
  },
};
const rcSceneLights = (s, night, type) => {
  const k = rcShade(night);
  const list = s.lamps?.length ? s.lamps.slice(0, 3) : [{ on: false }];
  const room = RC_LIGHT_ROOMS[type];
  const places = room ? room.lamps : RC_LAMP_POS[list.length - 1].map((p) => ["pendant", ...p]);
  const lamps = list
    .map((l, i) => {
      const [kind, x, y] = places[i];
      return RC_LAMPS[kind](x, y, l.on, l.color || RC_LAMP_COLORS[i], i, k);
    })
    .join("");
  // `false`: the garage's car keeps its headlights off and the loggia its string lights, the lamps alone tell what is on.
  if (room) return `<g transform="translate(${room.dx} 0)">${RC_FURNITURE[type](k, false)}</g>${room.extra(k)}${lamps}`;
  return `<rect x="232" y="18" width="30" height="24" fill="${k("#fff", "#6b7688")}" rx="1" stroke="#c99a68" stroke-width="2"/><path d="M234 40l9 -11l6 6l5 -5l6 10Z" fill="#8fcb9f"/><circle cx="253" cy="25" r="2.5" fill="#ffc933"/>${lamps}<ellipse cx="346" cy="62" rx="54" ry="3.5" fill="${k("#c99a68", "#7a5a40")}"/><rect x="292" y="62" width="108" height="2.5" fill="${k("#a57a4e", "#5b4130")}" rx="1"/><path d="M346 64v14M330 79h32" stroke="${k("#a57a4e", "#5b4130")}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M272 48V79M272 64h15V79" stroke="${k("#5a6f8c", "#8b95a6")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M420 48V79M420 64h-15V79" stroke="${k("#5a6f8c", "#8b95a6")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M340 60V51q-4 -2 -3 -6h12q1 4 -3 6v9Z" fill="#fff" opacity=".9"/><path d="M343 45q-3 -6 -7 -7M343 45V35M343 45q3 -6 7 -7" stroke="#4aa564" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
};

// Sensors: the door and its contact, the window and its contact, the motion detector (its beam and someone walking
// in when it detects).
const rcSceneSensors = (s, night) => {
  const k = rcShade(night);
  const slab = `<rect x="229.5" y="17.5" width="33" height="62.5" fill="${k("#a56536", "#6b442a")}"/><rect x="233" y="22" width="11" height="22" fill="#000" rx="1" opacity=".13"/><path d="M244 22v22h-11" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/><rect x="248" y="22" width="11" height="22" fill="#000" rx="1" opacity=".13"/><path d="M259 22v22h-11" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/><rect x="233" y="49" width="11" height="25" fill="#000" rx="1" opacity=".13"/><path d="M244 49v25h-11" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/><rect x="248" y="49" width="11" height="25" fill="#000" rx="1" opacity=".13"/><path d="M259 49v25h-11" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/><circle cx="259.5" cy="47" r="1.8" fill="#ffd166"/>`;
  return `<rect x="226" y="14" width="40" height="66" fill="${k("#fff", "#8b95a6")}" rx="1"/><rect x="229.5" y="17.5" width="33" height="62.5" fill="${k("#fff4d6", "#ffd98a")}"/>${s.door ? `<g transform="translate(229.5 0) scale(0.42 1) translate(-229.5 0)">${slab}</g>` : slab}${rcContact(268, 22, s.door)}
    ${rcWindow(316, 16, 34, 36, night, { open: s.window })}${s.window ? rcBreeze(316, night) : ""}${rcContact(363, 24, s.window)}<g transform="translate(294 80) scale(0.95)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${k("#2f8048", "#235e3b")}" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="${k("#d0744a", "#8a4a2c")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#e08a5e", "#9b5635")}"/></g>${rcMotion(s.motion, 390)}`;
};

// Environment: the room's furniture, the window (sun or moon; snow when cold, mist and drops when humid, a strong sun
// and its beam when hot), the wall sensor showing the reading that matters in its comfort colour, a haze and floating
// particles when the air is stale, a plant that wilts in the heat.
const RC_ENV_COLORS = {
  ok: ["#2fae54", "#1d7f3b", "#7fe39c"],
  warn: ["#e8920c", "#a86200", "#ffcf7a"],
  alert: ["#e5383b", "#b4232a", "#ffb0a8"],
  cold: ["#3f97d8", "#1f6fae", "#a9d8ff"],
};
const RC_FLAKE = "M0 -5V5M-4.3 -2.5L4.3 2.5M-4.3 2.5L4.3 -2.5M-1.5 -4l1.5 1.5l1.5 -1.5M-1.5 4l1.5 -1.5l1.5 1.5";
const RC_DROP = "M0 -4q4.5 5.5 0 8q-4.5 -2.5 0 -8";
const rcSceneEnv = (s, night, type) => {
  const k = rcShade(night);
  const [c, day, dark] = RC_ENV_COLORS[s.tone] || RC_ENV_COLORS.ok;
  const { fx } = s;
  const hot = fx === "hot";
  const snow = Array.from({ length: 12 }, (_, i) => `<circle class="sc-snow" cx="${390 + ((i * 13) % 31)}" cy="${16 + ((i * 9) % 30)}" r="1.2"/>`).join("");
  const drops = [[393, 20], [401, 28], [410, 18], [417, 30], [396, 38], [408, 42]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.75)" d="${RC_DROP}"/>`).join("");
  const plain = `<svg x="388" y="14" width="34" height="36" viewBox="376 16 30 34" preserveAspectRatio="none">${rcView(night)}</svg>`;
  const views = {
    hot: `<rect x="388" y="14" width="34" height="36" fill="${k("#ffd69d", "#472b3f")}"/>${night ? `<circle cx="410" cy="24" r="15" fill="${k("#ff8a1f", "#dfe8ff")}" opacity="${k("0.28", "0.14")}"/><circle cx="410" cy="24" r="5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="408" cy="22.5" r="1.2"/><circle cx="412.2" cy="25.4" r="1.5"/><circle cx="409.4" cy="27.4" r="0.75"/></g>` : `<ellipse cx="406" cy="28" rx="26" ry="26" fill="${k("#ff8a1f", "#dfe8ff")}" opacity="${k("0.28", "0.14")}"/><circle cx="406" cy="28" r="8" fill="#ff9d1f"/>`}<path d="M388 44q10 -5 34 -2V50H388Z" fill="${k("#c9b25a", "#4a4a2e")}"/>`,
    cold: `<rect x="388" y="14" width="34" height="36" fill="${k("#d0e2f1", "#1f3255")}"/><g fill="#fff"><path d="M388 44q9 -6 17 -2t17 -2V50H388Z"/>${snow}</g>`,
    humid: `${plain}<rect x="388" y="14" width="34" height="36" fill="#fff" opacity="${k(".42", ".2")}"/><g fill="#2f9bff">${drops}</g>`,
  };
  const top = rcEsc(s.top ?? "—");
  const size = top.length > 6 ? 11 : top.length > 5 ? 13.5 : 16.5;
  const drop = String(s.bottom || "").endsWith("%");
  const sensor = `<rect x="318" y="10" width="58" height="46" rx="7" fill="${k("#fff", "#1d2a3b")}" stroke="${c}" stroke-width="2.3"/><text x="347" y="31" text-anchor="middle" font-size="${size}" font-weight="700" font-family="Roboto, Arial, sans-serif" fill="${k(day, dark)}">${top}</text>${
    drop ? `<path transform="translate(329 43)" d="${RC_DROP}" fill="#2f9bff"/>` : ""
  }${s.bottom ? `<text x="${drop ? 344 : 347}" y="46.5" text-anchor="middle" font-size="8.5" font-weight="600" font-family="Roboto, Arial, sans-serif" fill="${k("#4a5a70", "#cfd8e3")}">${rcEsc(s.bottom)}</text>` : ""}${
    s.tone === "ok" ? `<path d="M359 46v-2M363 46v-4M367 46v-6" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>` : `<circle class="sc-blink" cx="368" cy="${drop || !s.bottom ? 44 : 17}" r="2" fill="${c}"/>`
  }`;
  const haze = [[250, 24, 24], [276, 34, 21], [300, 22, 19], [300, 52, 16], [400, 62, 21], [384, 56, 15]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.37}"/>`).join("");
  const dust = Array.from({ length: 16 }, (_, i) => `<circle class="sc-pp sc-p${i % 4}" cx="${236 + ((i * 37) % 188)}" cy="${8 + ((i * 23) % 60)}" r="${1.2 + (i % 3) * 0.5}" opacity=".6"/>`).join("");
  const effects = {
    hot: `<path class="sc-beam" d="M388 20L330 80H420L422 50Z" fill="#ffb84d" opacity="${k(".26", "0")}"/>`,
    cold: `<g fill="none" stroke="#5fb4ea" stroke-width="1.2" stroke-linecap="round">${[[302, 18, 1.2], [286, 30, 0.8], [382, 64, 0.8]].map(([x, y, z]) => `<path transform="translate(${x} ${y}) scale(${z})" d="${RC_FLAKE}"/>`).join("")}</g>`,
    humid: `<g class="sc-breeze" fill="none" stroke="${k("#8fc4e0", "#7fa8c4")}" stroke-width="2.2" stroke-linecap="round" opacity=".7"><path d="M274 56q8 -5 16 0t16 0M278 63q8 -5 16 0t12 0"/><path d="M364 63q8 -5 16 0t16 0M368 70q8 -5 16 0t12 0"/></g>`,
    air: `<g class="sc-haze" fill="${k("#9a8a5a", "#c9b98a")}" opacity=".24">${haze}</g><g fill="${k("#8a7a4a", "#d9c99a")}">${dust}</g>`,
  };
  const plant = `<g transform="translate(400 80) scale(.9)"><g class="sc-leaf">${hot ? `<path d="M0 -10Q-9 -14 -13 -6Q-6 -6 0 -10M0 -10Q9 -14 13 -5Q6 -6 0 -10M0 -10Q-4 -20 -9 -15Q-5 -12 0 -10M0 -10Q3 -22 9 -17Q5 -13 0 -10" fill="${k("#a9ad4a", "#7d7a3a")}"/>` : `<path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${k("#4aa564", "#2f7a4e")}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${k("#2f8048", "#235e3b")}" stroke-width=".8" fill="none"/>`}</g><path d="M-7 -11H7L5 0H-5Z" fill="${k("#d0744a", "#8a4a2c")}"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="${k("#e08a5e", "#9b5635")}"/></g>`;
  return `${type === "none" ? `<g transform="translate(228 81) scale(0.98)"><ellipse cx="35" cy="0" rx="38" ry="2" fill="#000" opacity=".16"/><path d="M8 -4v4M62 -4v4" stroke="${k("#7a5438", "#3c2b20")}" stroke-width="2.6" stroke-linecap="round"/><path d="M8 -28Q8 -33 13 -33H57Q62 -33 62 -28V-10H8Z" fill="${k("#69b394", "#447862")}"/><path d="M35 -32V-15" stroke="${k("#3b7f64", "#26493a")}" stroke-width="1"/><rect x="8" y="-17" width="54" height="10" rx="2.5" fill="${k("#7cc4a4", "#4f8a72")}"/><path d="M35 -17v10M10 -7.5H60" stroke="${k("#3b7f64", "#26493a")}" stroke-width="1"/><path d="M0 -18Q0 -23 5 -23Q10 -23 10 -18V-4H2Q0 -4 0 -6ZM60 -18Q60 -23 65 -23Q70 -23 70 -18V-6Q70 -4 68 -4H60Z" fill="${k("#69b394", "#447862")}" stroke="${k("#3b7f64", "#26493a")}" stroke-width=".7"/><rect x="13" y="-28" width="13" height="12" rx="2.5" fill="#ffd166" transform="rotate(-8 19 -22)" opacity="${k("1", "0.75")}"/></g>` : rcFurniture(type, night)}${rcWindow(388, 14, 34, 36, night, { view: views[fx] || plain })}${fx === "hot" || fx === "air" ? effects[fx] : ""}${sensor}${plant}${fx === "cold" || fx === "humid" ? effects[fx] : ""}`;
};

// Plugs: the electrical panel (its gauge filling with the plugs on, red with a bolt on an overload), a shelf with a
// screen, a lamp and a coffee maker, each working when its plug below is on, the current running up its cord.
const rcScenePlugs = (s, night) => {
  const k = rcShade(night);
  const total = s.total || 0;
  const hi = !!s.high;
  const breakers = Array.from({ length: 12 }, (_, i) => {
    const x = 232 + (i % 4) * 8;
    const y = 14.5 + Math.floor(i / 4) * 12.5;
    const on = i < total * 3 + (total ? 2 : 0);
    return `<rect x="${x}" y="${y}" width="6.5" height="10" rx=".8" fill="#fff" stroke="#b9c5d1" stroke-width=".5"/><rect x="${x + 2}" y="${on ? y + 1.5 : y + 6}" width="2.5" height="3.5" rx=".5" fill="${on ? (hi ? "#e5383b" : "#1c9bea") : "#8b98a8"}"/>`;
  }).join("");
  const gauge = hi ? 34 : [3, 12, 22, 34][Math.min(3, total)];
  const panel = `<rect x="226" y="8" width="42" height="58" fill="${k("#fff", "#aeb8c6")}" rx="3" stroke="${hi ? "#e5383b" : "#b9c5d1"}" stroke-width="${hi ? 2.2 : 1}"/><rect x="230" y="12" width="34" height="40" fill="${k("#e9eef3", "#7f8da3")}" rx="1.5"/>${breakers}<rect x="230" y="55" width="34" height="6" fill="#dbe3ea" rx="2"/><rect x="230" y="55" width="${gauge}" height="6" rx="2" fill="${hi ? "#e5383b" : "#2fb457"}"/>${
    hi ? `<path class="sc-blink" transform="translate(247 34) scale(1.9)" d="M1.5 -7l-6 8h4l-1.5 6l6.5 -8.5h-4.2Z" fill="#ffd257" stroke="#e5383b" stroke-width=".6"/>` : ""
  }`;
  const plugs = [284, 336, 388]
    .map((x, i) => {
      const on = !!s.on?.[i];
      const c = hi && i === 0 ? "#e5383b" : "#2fb457";
      return `<path d="M${x + 8.5} 56V46" stroke="#33413a" stroke-width="2.2"/>${on ? `<path class="sc-flow" d="M${x + 8.5} 56V46" stroke="${hi && i === 0 ? "#e5383b" : "#ffc933"}" stroke-width="1.4"/>` : ""}${rcPlug(x, 54, k, on ? c : "#a9b4c0", on)}`;
    })
    .join("");
  const [screen, lamp, coffee] = [0, 1, 2].map((i) => !!s.on?.[i]);
  return `${panel}${plugs}<rect x="276" y="46" width="150" height="3" fill="${k("#c99a68", "#7a5a40")}" rx="1"/><rect x="278" y="20" width="36" height="22" fill="#1c2633" rx="1.5"/><rect x="280" y="22" width="32" height="17" rx=".5" fill="${screen ? "#3f6fd8" : "#1b222b"}"/>${screen ? `<path d="M280 39l9 -8l7 5l6 -6l10 9Z" fill="#7fd0a0"/>` : ""}<path d="M296 42v3M288 45.5h16" stroke="#1c2633" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${lamp ? `<ellipse class="sc-glow" cx="346" cy="26" rx="24" ry="24" fill="#ffc933" opacity=".24"/>` : ""}<path d="M338 28L342 16H351L355 28Z" fill="${lamp ? "#ffd257" : k("#dfe5ea", "#8b98a8")}"/><path d="M346.5 28V44M340 45h13" stroke="#7b8794" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="388" y="18" width="22" height="27" fill="#39424e" rx="2"/><rect x="391" y="30" width="16" height="12" fill="#cfeafb" rx="1"/><rect x="391" y="35" width="16" height="7" fill="#5b3a26" rx="1"/><rect x="391" y="21" width="10" height="4" fill="#6b7786" rx="1"/><circle cx="405" cy="23" r="1.3" fill="${coffee ? "#2fb457" : "#8b98a8"}"/>${coffee ? `<g class="sc-heat" fill="none" stroke="${k("#8b98a8", "#e6ecf2")}" stroke-width="1.3" stroke-linecap="round"><path d="M396 16q-2 -3 0 -6"/><path d="M402 16q-2 -3 0 -6"/></g>` : ""}
    ${hi ? `<g transform="translate(318 68) scale(0.85)"><path d="M0 -8l9 15h-18Z" fill="#e5383b" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 -2.5v4.5M0 4.7v.1" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` : ""}`;
};

// Overview: a cutaway house in its garden (bedroom, bathroom, an attic room, living room, kitchen), four of its rooms showing
// the state of the home's room they stand for: someone there (presence), a warm glow (light on), amber and an alert badge
// (open or unavailable).
const RC_HOUSE_SLOTS = [
  [287, 36, 32, 20],
  [322, 36, 28, 20],
  [287, 59, 55, 21],
  [345, 59, 40, 21],
];
const rcSlotLight = ([x, y, w, h], st, night) => {
  const k = rcShade(night);
  if (!st) return "";
  return `${st.light ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${k("#ffeec4", "#6b5630")}"/><ellipse class="sc-glow2" cx="${x + w / 2}" cy="${y + h / 2 - 2}" rx="${w / 2}" ry="${h / 2}" fill="#ffc933" opacity="${k(".3", ".36")}"/>` : ""}${
    st.warn ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ff9d1f" opacity=".24"/>` : st.presence ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4aa8ff" opacity=".18"/>` : ""
  }`;
};
const rcSlotState = ([x, y, w, h], st) => {
  if (!st) return "";
  const px = x + Math.round(w * 0.68);
  const who = st.presence ? `<circle class="sc-ping" cx="${px}" cy="${y + h - 9}" r="6" fill="none" stroke="#2f8fff" stroke-width="1"/><g transform="translate(${px} ${y + h}) scale(.42) translate(0 -80)">${rcPerson(0)}</g>` : "";
  const badge = st.warn
    ? `<g class="sc-blink" transform="translate(${x + w - 2} ${y + 3})"><circle r="4.2" fill="#ff9d1f" stroke="#fff" stroke-width="1.2"/><path d="M0 -2v2.2M0 1.9v.1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>`
    : "";
  return who + badge;
};
const rcSceneHouse = (s, night) => {
  const k = rcShade(night);
  const slots = s.slots || [];
  const stars = night
    ? `<g fill="#fff" opacity=".8">${[[212, 8], [246, 38], [276, 10], [300, 6], [388, 22], [424, 30], [404, 6]].map(([x, y]) => `<circle class="sc-tw" cx="${x}" cy="${y}" r=".7"/>`).join("")}</g>`
    : "";
  return `${stars}${night ? `<circle cx="232" cy="17" r="19.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="232" cy="17" r="6.5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="230" cy="15.5" r="1.56"/><circle cx="234.2" cy="18.4" r="1.95"/><circle cx="231.4" cy="20.4" r="0.97"/></g>` : `<circle cx="232" cy="17" r="22.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="232" cy="17" r="7.5" fill="#ffb400"/>`}<g class="sc-cloud"><g transform="translate(262 22) scale(0.6)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g></g><g class="sc-cloud"><g transform="translate(410 14) scale(0.5)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g></g>
    <path d="M0 74Q70 62 140 68T268 56T372 58T430 52V90H0Z" fill="${k("#b2daa4", "#214250")}"/><path d="M0 82Q110 74 200 76T330 70T430 73V90H0Z" fill="${k("#85c366", "#1e4536")}"/><g transform="translate(258 80)"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#0b2239" opacity=".2"/><path d="M-1.8 0L-1.2 -17H1.2L1.8 0Z" fill="${k("#6e4027", "#4a3020")}"/><g fill="${k("#8cbf34", "#305b3d")}"><circle cx="-8" cy="-22" r="8"/><circle cx="8" cy="-21" r="8.5"/><circle cx="-4" cy="-31" r="9"/><circle cx="6" cy="-32" r="8"/><circle cx="0" cy="-24" r="9"/></g><path d="M0 -14V-28M0 -20L-5 -25M0 -22L5 -27" stroke="${k("#6e4027", "#4a3020")}" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${k("#d3ea7a", "#5c8f60")}" stroke-width="1.2" stroke-linecap="round" opacity=".8"><path d="M-10 -34a7 7 0 0 1 5 -4.5M3 -38a6 6 0 0 1 6 0M-14 -25a6 6 0 0 1 2 -3"/></g></g><rect x="368" y="8" width="9" height="16" fill="${k("#c96f4b", "#6b4a45")}"/><rect x="366" y="6" width="13" height="3" fill="${k("#a8563a", "#4d3532")}"/><path d="M276 32L336 5L396 32V35H276Z" fill="${k("#d9643f", "#7c4030")}"/><path d="M292 26H380M306 19.5H366M320 13H352" stroke="#4a1a08" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/><rect x="284" y="34" width="104" height="46" fill="${k("#fff", "#6b768a")}"/><rect x="287" y="36" width="32" height="20" fill="${k("#dfe6fb", "#3a3f63")}"/><rect x="322" y="36" width="28" height="20" fill="${k("#d4eef5", "#35566b")}"/><rect x="353" y="36" width="32" height="20" fill="${k("#e4f2d8", "#4a5a48")}"/><rect x="287" y="59" width="55" height="21" fill="${k("#f4efe4", "#33394e")}"/><rect x="345" y="59" width="40" height="21" fill="${k("#f4efe4", "#33394e")}"/>${RC_HOUSE_SLOTS.map((slot, i) => rcSlotLight(slot, slots[i], night)).join("")}
    <rect x="291" y="48" width="22" height="8" fill="#7f95e0" rx="1.5"/><rect x="291" y="45" width="6" height="5" fill="#fff" rx="1"/><rect x="325" y="49" width="17" height="7" fill="#fff" rx="3"/><path d="M340 49v-6h-3" stroke="#8b98a8" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="357" y="44" width="12" height="12" fill="#a87447" rx="0.5"/><path d="M357 50h12" stroke="#7a5030" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="377" cy="51" r="4" fill="#ff8a5c"/><path d="M371 56h12v-2h-12Z" fill="#8b98a8"/><g transform="translate(290 80) scale(0.42)"><ellipse cx="35" cy="0" rx="38" ry="2" fill="#000" opacity=".16"/><path d="M8 -4v4M62 -4v4" stroke="${k("#7a5438", "#3c2b20")}" stroke-width="2.6" stroke-linecap="round"/><path d="M8 -28Q8 -33 13 -33H57Q62 -33 62 -28V-10H8Z" fill="${k("#6da0cb", "#4d7094")}"/><path d="M35 -32V-15" stroke="${k("#3f709c", "#2a4058")}" stroke-width="1"/><rect x="8" y="-17" width="54" height="10" rx="2.5" fill="${k("#7fb0d8", "#5a7fa8")}"/><path d="M35 -17v10M10 -7.5H60" stroke="${k("#3f709c", "#2a4058")}" stroke-width="1"/><path d="M0 -18Q0 -23 5 -23Q10 -23 10 -18V-4H2Q0 -4 0 -6ZM60 -18Q60 -23 65 -23Q70 -23 70 -18V-6Q70 -4 68 -4H60Z" fill="${k("#6da0cb", "#4d7094")}" stroke="${k("#3f709c", "#2a4058")}" stroke-width=".7"/><rect x="13" y="-28" width="13" height="12" rx="2.5" fill="#ffd166" transform="rotate(-8 19 -22)" opacity="${k("1", "0.75")}"/></g><rect x="325" y="66" width="14" height="8" fill="#1c2633" rx="1"/><path d="M332 74v3M327 78h10" stroke="#1c2633" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M316 59v4" stroke="#5a6674" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M312.5 65q0 -3 3.5 -3t3.5 3Z" fill="#2c3642"/><rect x="347" y="70" width="24" height="10" fill="${k("#fff", "#c4cdd8")}" rx="0.5"/><rect x="346" y="69" width="26" height="1.8" fill="#a87447"/><rect x="354" y="64" width="8" height="5" fill="#e2503c" rx="1"/><rect x="374" y="62" width="9" height="18" fill="${k("#e6ecf1", "#aeb8c6")}" rx="1"/><path d="M374 69h9" stroke="#9fabb7" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M358 59v2" stroke="#5a6674" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M354.5 63q0 -3 3.5 -3t3.5 3Z" fill="#2c3642"/>${RC_HOUSE_SLOTS.map((slot, i) => rcSlotState(slot, slots[i])).join("")}
    <g transform="translate(402 80)" fill="${k("#73b22f", "#2b5539")}"><circle cx="-6" cy="-3.5" r="4.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="6.5" cy="-4" r="5"/><rect x="-10.5" y="-4" width="22" height="4" rx="2"/></g><path d="M412 81v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="412" cy="76.4" r="1.5" fill="#ff6f91" opacity="${k("1", "0.6")}"/><circle cx="412" cy="76.4" r=".55" fill="#fff3b0"/><path d="M419 81v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="419" cy="76.4" r="1.5" fill="#ffd166" opacity="${k("1", "0.6")}"/><circle cx="419" cy="76.4" r=".55" fill="#fff3b0"/>`;
};

// The room's roller shutter over the window (#137): its box above the frame, its slats down to `pos` (0 closed – 100
// open), the box's LED blinking blue while it moves. Nothing without a shutter (`pos` null).
const rcShutter = (pos, moving, night) => {
  if (pos == null) return "";
  const k = rcShade(night);
  const [x, y, w, h] = [376, 16, 30, 34];
  const down = Math.round(h * (1 - Math.max(0, Math.min(100, pos)) / 100) * 10) / 10;
  const lines = [];
  for (let yy = y + 3.5; yy < y + down - 1; yy += 3.5) lines.push(`M${x} ${yy}h${w}`);
  const slats =
    down > 0
      ? `<rect x="${x}" y="${y}" width="${w}" height="${down}" fill="${k("#d9dee4", "#5a6478")}"/>${
          lines.length ? `<path d="${lines.join("")}" stroke="${k("#a9b4c0", "#3d475a")}" stroke-width=".9"/>` : ""
        }<rect x="${x}" y="${Math.max(y, y + down - 1.2)}" width="${w}" height="2" fill="${k("#8b98a8", "#7b8797")}"/>`
      : "";
  return `<g class="sc-shutter">${slats}<rect x="${x - 4}" y="${y - 9}" width="${w + 8}" height="8" rx="2" fill="${k("#fff", "#7b8797")}" stroke="#b9c5d1" stroke-width=".8"/><circle class="${moving ? "sc-blink" : ""}" cx="${x + w}" cy="${y - 5}" r="1.7" fill="${moving ? "#2f80ed" : "#a9b4c0"}"/></g>`;
};
// The room's heating or cooling (#137): an air conditioner or a heat pump (a climate that can cool, dry or only fan)
// is a split unit high on the wall, blowing warm air while it heats and cool air while it cools; any other climate a
// column radiator under the window, glowing and its heat rising while it heats. Still when idle; nothing without a
// climate (`c` null).
const RC_HEAT = "#ff8a4c";
const RC_COOL = "#3fa7e8";
const rcRadiator = (heat, night) => {
  const k = rcShade(night);
  const cols = [0, 1, 2, 3, 4, 5]
    .map((i) => `<rect x="${Math.round((372 + i * 6.6) * 10) / 10}" y="57" width="5.6" height="20" rx="2.5" fill="${heat ? k("#fff1ea", "#c9a79a") : k("#fff", "#aeb8c6")}" stroke="${heat ? "#ff9d6e" : k("#cbd3db", "#77818f")}" stroke-width=".9"/>`)
    .join("");
  const waves = heat
    ? `<ellipse class="sc-glow2" cx="392" cy="66" rx="34" ry="20" fill="${RC_HEAT}" opacity=".2"/><g class="sc-heat" fill="none" stroke="${RC_HEAT}" stroke-width="1.9" stroke-linecap="round">${[378, 391, 404].map((x) => `<path d="M${x} 56q-3 -3 0 -7"/>`).join("")}</g>`
    : "";
  return `<g class="sc-radiator">${waves}<path d="M375 77v3M408 77v3" stroke="${k("#cbd3db", "#77818f")}" stroke-width="2"/>${cols}</g>`;
};
const rcSplit = (act, night) => {
  const k = rcShade(night);
  const on = act === "heat" || act === "cool";
  const c = act === "heat" ? RC_HEAT : RC_COOL;
  const air = on
    ? `<g class="sc-air" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round">${[290, 301, 312, 323].map((x) => `<path d="M${x} 21q5 6 0 11t0 10"/>`).join("")}</g>`
    : "";
  return `<g class="sc-split"><rect x="280" y="3" width="52" height="15" rx="4" fill="${k("#eff3f6", "#aeb9c6")}" stroke="#aab7c3" stroke-width=".9"/><rect x="284" y="14" width="44" height="2" rx="1" fill="#8b98a8"/><circle cx="326" cy="8" r="1.6" fill="${on ? c : "#8b98a8"}"/>${air}</g>`;
};
const rcClimate = (c, night) => (!c ? "" : c.cool ? rcSplit(c.action, night) : rcRadiator(c.action === "heat", night));

// The garage's door in place of the window (#193): a sectional door from the floor, raised by `pos` (0 closed – 100 open)
// over the drive and the sky outside. The LED on its lintel: green closed, amber open, blinking blue while it moves, grey
// when its position is unknown (`pos` null: drawn closed).
const RC_DOOR = [368, 24, 48, 56];
const rcDrive = (night) => {
  const k = rcShade(night);
  const sky = night
    ? `<g fill="#fff" opacity=".85"><circle cx="377" cy="31" r=".7"/><circle cx="389" cy="36" r=".6"/><circle cx="397" cy="29" r=".7"/></g><circle cx="407" cy="34" r="3.6" fill="#f1ecd2"/>`
    : `<circle cx="407" cy="34" r="7.5" fill="#ffdf70" opacity=".35"/><circle cx="407" cy="34" r="4" fill="#ffb400"/><path d="M379 38a3 3 0 0 1 .6 -5.9a4.2 4.2 0 0 1 8 -.6a3.3 3.3 0 0 1 1.4 6.5Z" fill="#fff"/>`;
  const trees = [[374, 5], [412.5, 6]]
    .map(([x, r]) => `<rect x="${x - 1}" y="56" width="2" height="9" fill="${k("#8a6038", "#4a3826")}"/><circle cx="${x}" cy="53" r="${r}" fill="${k("#5fae58", "#245a3e")}"/>`)
    .join("");
  return `<rect x="368" y="24" width="48" height="56" fill="${k("#b7dff8", "#1f3255")}"/>${sky}<path d="M368 62q12 -7 24 -2t24 -1V80H368Z" fill="${k("#98cc7c", "#23503f")}"/>${trees}<path d="M388 61h8L411 80H373Z" fill="${k("#c9cdd2", "#4a5462")}"/><path d="M392 63V80" stroke="${k("#fff", "#7b8797")}" stroke-dasharray="3 3"/>`;
};
const rcGarageDoor = ({ pos, moving }, night) => {
  const k = rcShade(night);
  const [x, y, w, h] = RC_DOOR;
  const up = Math.round((h * Math.max(0, Math.min(100, pos ?? 0))) / 10) / 10;
  const panels = [0, 1, 2, 3]
    .map((i) => {
      const top = y + i * 14;
      const glass = i === 1 ? k("#bfe2f7", "#3c5678") : k("#eef1f4", "#7d899a");
      return `<rect x="${x}" y="${top}" width="${w}" height="14" fill="${k("#fbfcfd", "#8b97a8")}" stroke="${k("#a9b4c0", "#4c5768")}" stroke-width=".8"/><path d="M${x + 3} ${top + 3}h18v8h-18ZM${x + 27} ${top + 3}h18v8h-18Z" fill="${glass}" stroke="${k("#b4bfca", "#566173")}" stroke-width=".7"/>`;
    })
    .join("");
  const leaf = up < h ? `<g class="sc-gdoor" transform="translate(0 ${-up})">${panels}<path d="M${x} 79.2h${w}M388 75.5h8" stroke="#59636f" stroke-width="1.7"/></g>` : "";
  const led = moving ? "#2f80ed" : pos == null ? "#a9b4c0" : pos > 0 ? "#ff9d1f" : "#2fb457";
  return `<g class="sc-garage"><rect x="${x - 3.5}" y="${y - 5}" width="${w + 7}" height="${h + 5}" rx="1" fill="${k("#fff", "#717c8e")}" stroke="${k("#b9c5d1", "#4c5768")}" stroke-width=".7"/><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${RC_DOOR.join(" ")}">${rcDrive(night)}${leaf}</svg><circle class="${moving ? "sc-blink" : ""}" cx="${x + 4}" cy="${y - 2.5}" r="1.7" fill="${led}"/></g>`;
};

// Room (the Room card): the whole room at once with its furniture — a pendant lamp lit in the colour of the first light on,
// the window and its contact (open with any opening) behind its roller shutter, a wall plug whose cord carries current
// when a plug is on, the heating or cooling, and the motion detector with someone walking in on a presence. A room with
// no window (`windowless`, #140) leaves out the window, its contact, its breeze and its shutter, the rest unchanged.
// A garage door (`garage`, #193) takes the window's place; a radiator then hangs on the wall over the car.
const rcSceneRoom = (s, night, type) => {
  const k = rcShade(night);
  const plug = `<path d="M338.5 65V80" stroke="#33413a" stroke-width="2.2"/>${s.plug ? '<path class="sc-flow" d="M338.5 65V80" stroke="#ffc933" stroke-width="1.4"/>' : ""}${rcPlug(330, 48, k, s.plug ? "#2fb457" : "#a9b4c0", s.plug)}`;
  const lamp = rcLamp(s.garage ? 343 : 348, 15, !!s.lamp?.on, s.lamp?.color || RC_LAMP_COLORS[0], 0);
  // A sash cannot swing out behind a lowered shutter: the contact and the breeze tell the window is open.
  const lowered = s.shutter && s.shutter.pos != null && s.shutter.pos < 100;
  const glazed = () =>
    `${rcWindow(376, 16, 30, 34, night, { open: s.window && !lowered })}${rcShutter(s.shutter?.pos, !!s.shutter?.moving, night)}${rcContact(367, 24, s.window)}${s.window ? rcBreeze(372, night) : ""}`;
  const pane = s.garage ? rcGarageDoor(s.garage, night) : s.windowless ? "" : glazed();
  const radiator = s.climate && !s.climate.cool;
  const heating = rcClimate(s.climate, night);
  return `${rcFurniture(type, night)}${pane}${s.garage && radiator ? `<g transform="translate(70 -13) scale(.62)">${heating}</g>` : heating}${plug}${lamp}${rcMotion(s.motion, radiator && !s.garage ? 360 : 388)}`;
};

const RC_THEMES = { lights: rcSceneLights, sensors: rcSceneSensors, environment: rcSceneEnv, plugs: rcScenePlugs, overview: rcSceneHouse, room: rcSceneRoom };
// The wall behind the lamps of an unknown room, lit and with every light off (the room darker; a known room's own wall
// takes a shade), the one behind the plugs, the sky of the house.
const RC_LIGHTS_WALL = ["#f6f3ee", "#e7e0d6", "#2b2a36", "#383543", "plain"];
const RC_DIM_WALL = ["#e2ddd4", "#cdc5b9", "#1c1b22", "#26242d", "plain"];
const rcDimmed = (wall, n) => {
  const shade = `rgba(12,14,24,${n ? 0.34 : 0.13})`;
  return `linear-gradient(${shade}, ${shade}), ${wall}`;
};
const RC_PLUGS_WALL = ["#f2f5f8", "#dfe6ed", "#26323f", "#323f4e", "stripes"];
const RC_SKY = ["#e3f2fd", "#9fd0f5", "#14233f", "#294468", "bare"];

// The whole picture: { wall, floor, svg } for the card's theme, its room type and state `s`, by day or night `n`.
const rcScene = (theme, type, s, n) => {
  const room = theme === "overview" ? "none" : type;
  const svg = `<svg class="rc-scene" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">${RC_THEMES[theme](s, n, room)}</svg>`;
  const lit = (s.lamps || []).some((l) => l.on);
  const plain = { lights: lit ? RC_LIGHTS_WALL : RC_DIM_WALL, plugs: RC_PLUGS_WALL }[theme];
  // The loggia is outside: the sky behind the scenes that draw it whole, the house's wall behind the others.
  const outside = room === "loggia" && ["environment", "room", "lights"].includes(theme);
  const own = theme === "overview" || outside ? RC_SKY : room === "none" ? plain : null;
  const wall = rcWall(own || RC_WALLS[room] || RC_WALLS.none, n);
  return {
    wall: theme === "lights" && room !== "none" && !lit ? rcDimmed(wall, n) : wall,
    floor: theme === "overview" ? "lawn" : rcFloorOf(room),
    svg,
  };
};


// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".rc-scene")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// ── Styles ───────────────────────────────────────────────────────────────────
// The banner sits edge to edge at the top of the card (over the card's 12 px padding), 90 px high on the full and the
// mini cards. The scene is 230 × 80 at the right (75 % of it up to 340 px, none under 300 px), over the 10 px floor.
const RC_BANNER_STYLES = `
  .banner { position: relative; height: 90px; margin: -12px -12px 0; overflow: hidden; color: #1d2733;
            --rc-sub: #4a5a6c; --rc-scene-w: min(200px, 54%); }
  .banner.night { color: #fff; --rc-sub: rgba(255,255,255,.78); }
  .banner:not(:has(~ :not([hidden]))) { margin-bottom: -12px; }
  /* --rc-scene-w is the width the text leaves the scene, which fades in after it; --k its scale. */
  .rc-scene { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--k, 1)); height: calc(80px * var(--k, 1)); overflow: hidden;
              -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
  /* A photo of the room (picture, #131) in place of the scene: the whole banner, a scrim under the title at the left. */
  .rc-photo { position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat; }
  .rc-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,12,18,.66) 0, rgba(8,12,18,.42) 45%, rgba(8,12,18,.1) 85%); }
  .banner.photo .head { bottom: 0; padding-right: 40px; }
  .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; }
  .g-parquet { background: linear-gradient(#b98a5c, #b98a5c) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #dcb077 0 40px, #c79a5f 40px 41px); }
  .night .g-parquet { background: linear-gradient(#6b5335, #6b5335) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #5b4630 0 40px, #4a3825 40px 41px); }
  .g-tiles { background: linear-gradient(#a3afb9, #a3afb9) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #aeb9c2 0 1px, #cbd3da 1px 20px); }
  .night .g-tiles { background: linear-gradient(#5a6574, #5a6574) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #333d4a 0 1px, #434e5c 1px 20px); }
  .g-concrete { background: linear-gradient(#8b939c, #8b939c) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #8b939c 0 1px, #a6adb5 1px 108px); }
  .night .g-concrete { background: linear-gradient(#4a525d, #4a525d) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #242a32 0 1px, #363d47 1px 108px); }
  .g-deck { background: linear-gradient(#c79a6c 0 4px, #8a6340 4px 5px, #b4865a 5px); }
  .night .g-deck { background: linear-gradient(#6b513b 0 4px, #3d2d20 4px 5px, #5a4331 5px); }
  .g-lawn { background: repeating-linear-gradient(90deg, #6fbf4b 0 22px, #5fb03e 22px 44px); }
  .night .g-lawn { background: repeating-linear-gradient(90deg, #2a5f3d 0 22px, #245433 22px 44px); }
  /* The text: the round icon (its colour is the card's status), the title and the status, on the wall at the left. */
  .banner .head { position: absolute; z-index: 1; left: 0; top: 0; right: 0; bottom: 10px; box-sizing: border-box;
                  padding: 6px calc(var(--rc-scene-w) + 4px) 6px 12px; display: flex; align-items: center; gap: 10px; min-width: 0; }
  .banner .badge { position: relative; width: 40px; height: 40px; background: rgba(255,255,255,.62);
                   box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 24%, transparent); }
  .banner.night .badge { background: rgba(255,255,255,.12); color: color-mix(in srgb, var(--c) 78%, #fff);
                         box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .banner .title { flex: none; min-width: 0; color: inherit; font-size: 16px; font-weight: 500; line-height: 1.25; }
  :host([hide-title]) .banner .title { display: none; }
  :host([hide-title]) .banner .trow:not(:has(> .pill, > .st)) { display: none; }
  .sub { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 6px; min-width: 0; font-size: 13px; line-height: 18px; color: var(--rc-sub); }
  /* The status pill right after the title (8 px), centred on it, in the badge's colour on a frosted tint, while the
     whole title and the pill's whole label fit on that row; otherwise (measured by the card, see _fitPill) it goes on a
     line of its own under the subtitle (data-wrap, the subtitle kept to one line), and when even then the header would
     run into the floor strip, it keeps its dot alone (data-dot); under 200 px only its dot shows (its text stays in its
     title). */
  .banner .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .banner .trow > .title { flex: 0 1 auto; min-width: 0; }
  .banner .trow > .pill, .banner .trow > .st { all: unset; flex: none; min-width: 0; max-width: none; box-sizing: border-box; position: relative;
                               display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 12px;
                               font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; overflow: hidden;
                               background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .trow > .pill, .banner.night .trow > .st { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .trow > .pill .pt, .banner .trow > .st .pt { position: static; width: auto; height: auto; clip-path: none; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .banner .trow > .pill:not(.action)::before, .banner .trow > .st:not(.action)::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
  .banner .trow > .pill.action ha-icon, .banner .trow > .st.action ha-icon { --mdc-icon-size: 12px; flex: none; margin-left: -2px; color: var(--c); }
  .banner .trow > .pill.action, .banner .trow > .st.action { cursor: pointer; }
  .banner .trow > .pill.action:hover, .banner .trow > .st.action:hover { background: color-mix(in srgb, var(--c) 28%, rgba(255,255,255,.85)); }
  .banner.night .trow > .pill.action:hover, .banner.night .trow > .st.action:hover { background: color-mix(in srgb, var(--c) 40%, rgba(8,18,38,.6)); }
  .banner .trow > .pill.action:focus-visible, .banner .trow > .st.action:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .banner[data-wrap] .trow { display: contents; }
  .banner[data-wrap] .trow > .title { max-width: 100%; }
  .banner[data-wrap] .trow > .pill, .banner[data-wrap] .trow > .st { order: 9; align-self: flex-start; max-width: 100%; margin-top: 1px; }
  .banner[data-wrap] .titles > .sub, .banner[data-wrap] .hchips { flex-wrap: nowrap; overflow: hidden; }
  /* The overviews' header also holds a row or two of counters: a narrower scene leaves them room. */
  .banner:has(.hchips) { --rc-scene-w: min(200px, 40%); }
  .banner[data-dot] .trow > .pill, .banner[data-dot] .trow > .st { padding: 0 4px; background: none; }
  .banner[data-dot] .trow > .pill .pt, .banner[data-dot] .trow > .st .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @container (max-width: 200px) {
    .banner .trow > .pill, .banner .trow > .st { padding: 0 4px; background: none; }
    .banner .trow > .pill .pt, .banner .trow > .st .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
  /* The detail / expand / collapse button: 24 px, round, frosted, 5 px from the banner's top right corner; the scene
     steps aside to leave it room. */
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                  background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner .zoom ha-icon { --mdc-icon-size: 16px; }
  .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner .zoom:hover { color: #33506b; background: rgba(255,255,255,.75); }
  .banner.night .zoom:hover { color: #fff; background: rgba(255,255,255,.22); }
  .banner:has(.zoom) .rc-scene { right: 26px; --sf2: 14px; }
  .banner:has(.zoom) .head { padding-right: calc(var(--rc-scene-w) + 34px); }
  .banner .head.head { flex-wrap: nowrap; gap: 10px; }
  .banner .head::after { content: none; }
  .banner .hchips { order: 0; flex: none; display: flex; flex-wrap: wrap; gap: 4px; padding-left: 0; margin-top: 2px; }
  /* Chips on the wall (the overviews' counters): a light glass behind them. */
  .banner .chip { background: rgba(255,255,255,.6); }
  .banner.night .chip { background: rgba(10,20,40,.45); }
  @container (max-width: 340px) { .banner { --k: .75; } }
  /* A narrow card: no room for the scene beside the text, the wall and the floor stay. */
  @container (max-width: 300px) { .rc-scene { display: none; } .banner, .banner:has(.hchips) { --rc-scene-w: 30px; } .banner:has(.zoom) .head { padding-right: 34px; } }
  ha-card > .banner + .grid, ha-card > .banner + .rs { margin-top: 10px; }
  .rc-scene .sc-blink { animation: sc-blink 1.2s steps(2) infinite; }
  .rc-scene .sc-flow { stroke-dasharray: 3 4; animation: sc-flow 1s linear infinite; }
  .rc-scene .sc-glow { transform-box: fill-box; transform-origin: center; animation: sc-glow 3s ease-in-out infinite; }
  .rc-scene .sc-g1 { animation-delay: -1s; } .rc-scene .sc-g2 { animation-delay: -2s; }
  .rc-scene .sc-glow2 { animation: sc-glow2 4s ease-in-out infinite; }
  .rc-scene .sc-breeze path, .rc-scene .sc-haze { animation: sc-wave 3s ease-in-out infinite; }
  .rc-scene .sc-pir { opacity: .18; animation: sc-pir 2s ease-in-out infinite; }
  .rc-scene .sc-snow { animation: sc-snow 2.4s linear infinite; }
  .rc-scene .sc-pp { animation: sc-float 6s ease-in-out infinite; }
  .rc-scene .sc-p1 { animation-delay: -1.5s; } .rc-scene .sc-p2 { animation-delay: -3s; } .rc-scene .sc-p3 { animation-delay: -4.5s; }
  .rc-scene .sc-beam { animation: sc-blink-soft 5s ease-in-out infinite; }
  .rc-scene .sc-leaf { transform-box: fill-box; transform-origin: 50% 100%; animation: sc-sway 4s ease-in-out infinite; }
  .rc-scene .sc-ping { transform-box: fill-box; transform-origin: center; animation: sc-ping 2s ease-out infinite; }
  .rc-scene .sc-cloud { animation: sc-drift 4s ease-in-out infinite alternate; }
  .rc-scene .sc-tw:nth-child(3n) { animation: sc-blink-soft 3.2s ease-in-out infinite; }
  /* The heat and the air stay seen when nothing moves (a still capture, reduced motion), then come and go — each
     wave starts mid-cycle (negative delays), never shown still before its first cycle. */
  .rc-scene .sc-heat path { opacity: .7; animation: sc-rise 2.8s ease-in-out infinite; }
  .rc-scene .sc-heat path:nth-child(2) { animation-delay: -.9s; } .rc-scene .sc-heat path:nth-child(3) { animation-delay: -1.8s; }
  .rc-scene .sc-air path { opacity: .7; animation: sc-blow 2.2s ease-in-out infinite; }
  .rc-scene .sc-air path:nth-child(2) { animation-delay: -.5s; } .rc-scene .sc-air path:nth-child(3) { animation-delay: -1s; }
  @keyframes sc-blink { 50% { opacity: .2; } }
  @keyframes sc-blink-soft { 50% { opacity: .08; } }
  @keyframes sc-flow { to { stroke-dashoffset: -14; } }
  @keyframes sc-glow { 50% { transform: scale(1.08); opacity: .36; } }
  @keyframes sc-glow2 { 50% { opacity: .2; } }
  @keyframes sc-wave { 50% { transform: translateX(-6px); } }
  @keyframes sc-pir { 0%, 100% { opacity: .1; } 50% { opacity: .24; } }
  @keyframes sc-snow { from { transform: translateY(-4px); } to { transform: translateY(4px); } }
  @keyframes sc-float { 50% { transform: translate(-6px, -4px); } }
  @keyframes sc-sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes sc-ping { from { transform: scale(1); opacity: .9; } to { transform: scale(2.6); opacity: 0; } }
  @keyframes sc-drift { to { transform: translateX(4px); } }
  @keyframes sc-rise { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateY(-14px); } }
  @keyframes sc-blow { 0% { opacity: 0; transform: translateY(-3px); } 35% { opacity: .9; } 100% { opacity: 0; transform: translateY(8px); } }
  @media (prefers-reduced-motion: reduce) { .rc-scene * { animation: none !important; } }
`;
