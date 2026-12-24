// ── Room types and night ─────────────────────────────────────────────────────
// The room type (`room_type`, guessed from the area's name or icon, `none` for a plain room) gives the header its wall, its
// floor and its furniture. Night when Home Assistant's theme is dark, `illustration_theme: day | night` forces one.
export const RC_ROOM_TYPES = ["living", "bedroom", "kids", "kitchen", "dining", "bathroom", "toilets", "hallway", "entry", "office", "laundry", "loggia", "garage"];

// The room type from the area's name (any language the cards speak, French and English first), else its icon.
export const RC_ROOM_NAMES = [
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
export const RC_ROOM_ICON_TYPES = [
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
export const rcGuessRoomType = (area) => {
  if (!area) return "none";
  const name = `${area.name || ""} ${area.area_id || ""}`;
  const byName = RC_ROOM_NAMES.find(([re]) => re.test(name));
  if (byName) return byName[1];
  const byIcon = area.icon && RC_ROOM_ICON_TYPES.find(([re]) => re.test(area.icon));
  return byIcon ? byIcon[1] : "none";
};
// `room_type` when set (`auto` or unset: guessed), `none` when the type is unknown.
export const rcRoomType = (config, area) => {
  const t = config?.room_type;
  if (t === "none" || RC_ROOM_TYPES.includes(t)) return t;
  return rcGuessRoomType(area);
};
// Night picture: forced by illustration_theme, else Home Assistant's dark mode alone (a light theme keeps the day
// picture after sunset).
export const rcIsNight = (hass, config) => {
  const theme = config?.illustration_theme;
  if (theme === "night") return true;
  if (theme === "day") return false;
  return !!hass?.themes?.darkMode;
};
