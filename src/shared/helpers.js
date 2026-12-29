// ── Helpers ──────────────────────────────────────────────────────────────────
import { RC_I18N } from "./i18n/rc-i18n.js";

export const rcLang = (i18n, hass, config) => {
  // The full tag when the card has it (sr-Latn), else its base language (fr-FR → fr, pt-BR → pt), else English.
  const l = config?.language || hass?.locale?.language || hass?.language || "en";
  const base = l.split("-")[0];
  return i18n[l] ? l : i18n[base] ? base : "en";
};

export const rcT = (i18n, lang, key, vars = {}) => {
  const s = i18n[lang]?.[key] ?? RC_I18N[lang]?.[key] ?? i18n.en[key] ?? RC_I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
};

// Plural key for `n` items: `<base>_one`, `<base>_few` or `<base>_many` (the "other" form), from the CLDR category of
// `n` in `lang` (Serbian 1 / 2-4 / 5+, 21 / 22…). `_few` is optional: without it, `_many` is used. A `_one` text without
// {n} ("Turn this plug off?") only means exactly one.
export const rcPluralKey = (i18n, lang, base, n) => {
  let cat;
  try {
    cat = new Intl.PluralRules(lang).select(n);
  } catch {
    cat = n === 1 ? "one" : "other";
  }
  const text = (k) => i18n[lang]?.[k] ?? RC_I18N[lang]?.[k];
  if (cat === "one" && (n === 1 || text(`${base}_one`)?.includes("{n}"))) return `${base}_one`;
  if (cat === "few" && text(`${base}_few`) != null) return `${base}_few`;
  return `${base}_many`;
};

export const rcEsc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

// The whole width of an element's text in its own font, an ellipsised one included.
export const textWidth = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
};

export const rcEscRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A power in the card's language (*1,2 kW* in French), from `lang` (defaults to the browser's).
export const rcWatts = (w, lang) => {
  const kw = w >= 1000;
  const digits = kw && w < 10000 ? 1 : 0;
  let text;
  try {
    text = new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(kw ? w / 1000 : w);
  } catch {
    text = (kw ? w / 1000 : w).toFixed(digits);
  }
  return `${text} ${kw ? "kW" : "W"}`;
};

// Strips a prefix, a suffix and the area name from an entity name, then capitalises it.
export const rcCleanName = (name, areaName, prefix, suffix) => {
  let n = (name || "").replace(prefix, "").replace(suffix, "").trim();
  if (areaName && n.toLowerCase() !== areaName.toLowerCase()) {
    n = n.replace(new RegExp(`(^${rcEscRe(areaName)}\\s+|\\s+${rcEscRe(areaName)}$)`, "i"), "");
  }
  return n.charAt(0).toUpperCase() + n.slice(1);
};

export const rcMoreInfo = (node, entityId) => {
  const ev = new Event("hass-more-info", { bubbles: true, composed: true });
  ev.detail = { entityId };
  node.dispatchEvent(ev);
};

// Opens `path` through Home Assistant's own `navigate` action (#121): the frontend then pushes the page and keeps the
// history the way its native cards do, so the back arrow of a subview, even in another dashboard, returns here.
export const rcNavigate = (node, path) => {
  const config = { tap_action: { action: "navigate", navigation_path: path } };
  node.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config, action: "tap" } }));
};

// Wires a card header to its `navigation_path`: click, and Enter on the header itself. `opts`: the listeners'
// options (the card's abort signal, so that the next redraw can wire the same node again).
export const rcBindNav = (head, path, opts) => {
  head.addEventListener("click", () => rcNavigate(head, path), opts);
  head.addEventListener(
    "keydown",
    (ev) => {
      if (ev.key === "Enter" && ev.target === head) rcNavigate(head, path);
    },
    opts,
  );
};

// A section of the Room card folds and unfolds from its header (a tap, Enter or Space), not from its buttons (the
// "turn everything off" pill): the `collapsed` attribute hides everything under the header (RC_BASE_STYLES), and
// `rc-fold` tells the Room card, which keeps the state.
export const rcFold = (card, head) => {
  const collapsed = !card.hasAttribute("collapsed");
  card.toggleAttribute("collapsed", collapsed);
  head?.setAttribute?.("aria-expanded", String(!collapsed));
  card.dispatchEvent(new CustomEvent("rc-fold", { detail: { collapsed } }));
};
export const rcBindFold = (card, head, opts) => {
  if (!head) return;
  head.addEventListener(
    "click",
    (ev) => {
      if (!ev.target.closest?.("button")) rcFold(card, head);
    },
    opts,
  );
  head.addEventListener(
    "keydown",
    (ev) => {
      if ((ev.key === "Enter" || ev.key === " ") && ev.target === head) {
        ev.preventDefault();
        rcFold(card, head);
      }
    },
    opts,
  );
};

// A list option also given as a single item: `groups: {…}`, `entities: switch.a`.
export const rcList = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

// The entity IDs of a `locked` option (#170): a list of IDs or `{entity}` items, or a single ID; anything else, none.
export const rcLockedIds = (v) =>
  rcList(v).map((e) => (typeof e === "string" ? e : e?.entity)).filter((id) => typeof id === "string" && id);

// `fold`: the card folds on its header, which stays with its buttons. `true` folded, `false` unfolded, `auto` unfolded when
// something in it is `awake` as it is first drawn; then as it was left. Its tiles go.
export const rcFoldTaps = (card) =>
  card.addEventListener?.(
    "click",
    (ev) => {
      const button = ev.composedPath?.()[0]?.closest?.(".rc-chev");
      if (!button || button.getRootNode() !== card.shadowRoot) return;
      ev.stopPropagation();
      card._folded = !card._folded;
      card.toggleAttribute("folded", card._folded);
      button.setAttribute("aria-expanded", String(!card._folded));
    },
    true,
  );
// The arrows of the mini cards (mdi:arrow-expand, mdi:arrow-collapse), and the chevron a page can ask for instead.
const RC_FOLD_OUT = "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z";
const RC_FOLD_IN = "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z";
// `label`: the title, escaped.
export const rcFoldOf = (card, many, awake, label) => {
  const { fold } = card._config;
  const folds = many && fold != null;
  if (folds) card._folded ??= fold === "auto" ? !awake : fold !== false;
  card.toggleAttribute?.("folded", !!folds && card._folded);
  return folds ? `<button class="rc-chev" data-k="fold" aria-expanded="${!card._folded}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="out" d="${RC_FOLD_OUT}"/><path class="in" d="${RC_FOLD_IN}"/></svg><svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>` : "";
};
