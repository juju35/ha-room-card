// ── Editor ───────────────────────────────────────────────────────────────────
// The sections to show and to fold, picked from the list (labels in the card's language).
import { RM_ORDER, rmTitle } from "./sections.js";
import { RoomCard } from "./card.js";
import { RM_I18N } from "./i18n/rm-i18n.js";

export const rmSectionsField = (name, lang) => ({
  name,
  selector: { select: { multiple: true, mode: "list", options: RM_ORDER.map((value) => ({ value, label: rmTitle(value, lang) })) } },
});

// The statuses `hide_status` can keep out of the header, in the order the card picks them (an alert, such as a jammed
// lock, always shows).
export const RM_STATUS_KEYS = ["quiet", "lights_on", "occupied", "open", "too_cold", "too_hot", "too_dry", "too_humid", "high_co2", "poor_air", "noisy"];
export const rmStatusField = (lang) => ({
  name: "hide_status",
  selector: { select: { multiple: true, mode: "list", options: RM_STATUS_KEYS.map((value) => ({ value, label: rcT(RM_I18N, lang, `hs_${value}`) })) } },
});

export const rmSchema = (card, booleans) => (lang, hass, config) => [
  ...rcAreaFields(true),
  { name: "icon", selector: { icon: {} } },
  rcLayoutField(RM_I18N, lang),
  ...rcBooleans("show_title", "show_environment", "auto_indicators", "confirm_unlock", ...booleans),
  rmSectionsField("sections", lang),
  rmSectionsField("collapsed", lang),
  rmStatusField(lang),
  {
    name: "power",
    selector: { select: { mode: "dropdown", options: ["all", "plugs"].map((value) => ({ value, label: rcT(RM_I18N, lang, `ed_power_${value}`) })) } },
  },
  ...rcIllustrationFields(RM_I18N, lang, true),
  { name: "illustration_window", selector: { boolean: {} } },
  {
    name: "illustration_opening",
    selector: { select: { mode: "dropdown", options: ["auto", "window", "garage_door", "none"].map((value) => ({ value, label: rcT(RM_I18N, lang, `io_${value}`) })) } },
  },
  { name: "picture", selector: { text: {} } },
  ...rcLightNavField(config),
  ...rcIncludeField(card, hass, config),
  ...rcExcludeField(card, hass, config),
  ...rcRenameField(card, hass, config),
  ...rcAdvanced(RM_I18N, lang, "thresholds", "language"),
];
export const RM_HELPERS = ["icon", "picture", "title", "navigation_path", "light_navigation_path", "layout", "columns", "show_environment", "auto_indicators", "confirm_unlock", "sections", "collapsed", "hide_status", "illustration_window", "illustration_opening", "include", "names", "thresholds", "language"];

rcRegister(
  RoomCard,
  rcEditor({ card: RoomCard, helpers: RM_HELPERS, schema: rmSchema(RoomCard, []) }),
  "Room Card",
  "A whole room in one card: lights, plugs, door, window and presence sensors, environment readings",
);
