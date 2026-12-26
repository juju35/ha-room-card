// ── Editor ───────────────────────────────────────────────────────────────────
import { RoomEnvironmentCard } from "./card.js";
import { RE_NIGHT_ROOMS } from "./night.js";
import { RE_I18N } from "./i18n/re-i18n.js";

// The last night: shown by itself in the rooms people sleep in, its hours and its limit.
export const RE_NIGHT_HELPERS = ["show_night", "night_threshold"];
export const reNightAuto = (hass, config) => RE_NIGHT_ROOMS.includes(rcRoomType(config, hass?.areas?.[config?.area]));
export const reNightTimes = () => ["night_from", "night_to"].map((name) => ({ name, selector: { time: { no_second: true } } }));
export const reNightLimitField = () => ({ name: "night_threshold", selector: { number: { min: 20, max: 80, mode: "box", unit_of_measurement: "dB" } } });
export const reNightFields = () => [...rcBooleans("show_night"), ...reNightTimes(), reNightLimitField()];

export const RoomEnvironmentCardEditor = rcEditor({
  card: RoomEnvironmentCard,
  helpers: ["title", "navigation_path", "layout", "only_alerts", "show_gauge", "show_history", ...RE_NIGHT_HELPERS, "include", "names", ...RC_ADVANCED_HELPERS],
  autos: { show_night: reNightAuto },
  schema: (lang, hass, config) => [
    ...rcAreaFields(true),
    rcLayoutField(RE_I18N, lang),
    ...rcBooleans("show_title", "only_alerts", "show_gauge", "show_history"),
    ...reNightFields(),
    ...rcIllustrationFields(RE_I18N, lang, true),
    ...rcIncludeField(RoomEnvironmentCard, hass, config),
    ...rcExcludeField(RoomEnvironmentCard, hass, config),
    ...rcRenameField(RoomEnvironmentCard, hass, config),
    ...rcAdvanced(RE_I18N, lang, "thresholds", "entities", "language"),
  ],
});

rcRegister(
  RoomEnvironmentCard,
  RoomEnvironmentCardEditor,
  "Room Environment Card",
  "Temperature, humidity, air quality, noise and light level of a room, coloured by comfort",
);
