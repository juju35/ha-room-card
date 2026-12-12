// ── i18n ─────────────────────────────────────────────────────────────────────

// After the confirmation popup closes, clicks are ignored for this long: the second click of a double click on OK
// would otherwise land on what lies under the button (the lights chip, a room tile).
export const RO_CLOSED_GUARD_MS = 400;
// A long press on a room's lights chip (#147), as Home Assistant's hold: half a second.
export const RO_HOLD_MS = 500;
