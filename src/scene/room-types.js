// ── Room types and night ─────────────────────────────────────────────────────
// The room type (`room_type`, guessed from the area's name or icon, `none` for a plain room) gives the header its wall, its
// floor and its furniture. Night when Home Assistant's theme is dark, `illustration_theme: day | night` forces one.
export const RC_ROOM_TYPES = ["living", "bedroom", "kids", "kitchen", "dining", "bathroom", "toilets", "hallway", "entry", "office", "laundry", "loggia", "garage", "nursery", "teen", "guest", "cinema", "gym", "games", "workshop", "cellar", "attic", "veranda", "terrace", "garden", "pool"];
// Those in the open air: no ceiling to hang a lamp from, the door to the house in the window's place.
export const RC_OPEN_AIR = ["terrace", "garden", "pool"];

// The room type from the area's name (any language the cards speak, French and English first), else its icon.
export const RC_ROOM_NAMES = [
  [/\bl[oó]gg?i[ae]\b|loggja|lod[žz]|\blo[žđ]a\b|лод[жђ]|лођ|λ[οό]τζ/i, "loggia"],
  [/nursery|\bbaby|b[ée]b[ée]|neonat|cameretta/i, "nursery"],
  [/enfant|kids?\b|child|playroom|jeux|kinder/i, "kids"],
  [/salle (de |d.)?(bains?|eau)|bath|douche|shower|bad\b|badezimmer|ba[ñn]o/i, "bathroom"],
  [/toilettes?|\bw\.?c\b|toilet|lavabo/i, "toilets"],
  [/\bado(s|lescente?s?)?\b|\bteen|jugendzimmer/i, "teen"],
  [/\bamis?\b|invit[ée]|\bguest|g[äa]stezimmer|hu[ée]sped|ospiti|logeer/i, "guest"],
  [/(sala (de |da )?|home ?)cin[eé]|home ?theat|heimkino/i, "cinema"],
  [/salle de (sport|gym|muscu)|sala (de )?(fitness|gimnasio)|fitness|\bgym\b|palestra|gimnasio/i, "gym"],
  [/billard|billiard|game ?room|games room|sala (de |da )?(juegos|jogos|giochi)/i, "games"],
  [/salle [àa] manger|dining|esszimmer|comedor/i, "dining"],
  [/buanderie|cellier|laundry|utility|waschk/i, "laundry"],
  [/cuisine|kitchen|k[üu]che|cocina|cucina|keuken/i, "kitchen"],
  [/entr[ée]e|entrance|entry|foyer|vestibul|eingang/i, "entry"],
  [/couloir|hall|corridor|palier|landing|flur|pasillo/i, "hallway"],
  [/chambre|bedroom|schlafzimmer|dormitorio|camera da letto|slaapkamer/i, "bedroom"],
  [/salon|s[ée]jour|living|lounge|wohnzimmer|sala/i, "living"],
  [/bureau|office|study|b[üu]ro|despacho|ufficio/i, "office"],
  [/garage|carport/i, "garage"],
  [/atelier|workshop|werkstatt|\btaller\b|officina|werkplaats/i, "workshop"],
  [/cin[ée]ma/i, "cinema"],
  [/\bcaves?\b|cellar|basement|sous-?sol|keller|cantina|bodega|s[óo]tano/i, "cellar"],
  [/grenier|combles|attic|\bloft\b|dachboden|desv[áa]n|\b[áa]tico\b|soffitta|zolder/i, "attic"],
  [/v[ée]randa|conservatory|sun ?room|winter ?g[aä]rten|winter ?garden|jardin d.hiver|jard[ií]n de invierno|serre\b/i, "veranda"],
  [/balc[oó]n|balk[oó]n|\bvaranda|\baltan|erk[ée]ly|балкон|μπαλκ[οό]ν/i, "loggia"],
  [/piscine|\bpool|swimming|schwimmbad|piscina|zwembad/i, "pool"],
  [/terras|terraza|terraz|\bpatio\b/i, "terrace"],
  [/jard[ií][nm]|garden|\bgarten|giardin|\btuin\b|back ?yard|\byard\b|potager/i, "garden"],
];
export const RC_ROOM_ICON_TYPES = [
  [/balcony/, "loggia"],
  [/baby|cradle/, "nursery"],
  [/teddy|toy|human-child/, "kids"],
  [/theater|projector/, "cinema"],
  [/dumbbell|weight-lifter/, "gym"],
  [/billiards|bullseye/, "games"],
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
  [/hammer|toolbox|saw-blade/, "workshop"],
  [/barrel|bottle-wine/, "cellar"],
  [/home-roof/, "attic"],
  [/mdi:pool/, "pool"],
  [/umbrella-beach|grill|table-picnic/, "terrace"],
  [/tree|flower|grass|sprout|shovel/, "garden"],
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
