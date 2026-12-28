// Evaluates the bundled card source (test/source.mjs) and the cards in a sandbox with minimal DOM stand-ins, the way scripts/build.mjs
// concatenates them, and returns the names the tests need. No dependency, no browser.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { sources } from "./source.mjs";

const root = new URL("../src/", import.meta.url);
const read = (name) => (sources[`${name}.js`] ?? readFileSync(new URL(`${name}.js`, root), "utf8"));

// Shadow root / element stand-in: enough for the cards' render and event wiring.
export const fakeNode = () => ({
  innerHTML: "",
  hidden: false,
  style: {},
  children: [],
  className: "",
  classList: { add() {}, remove() {}, toggle() {} },
  setAttribute() {},
  querySelector() {
    return null;
  },
  querySelectorAll() {
    return [];
  },
  // The last listener of each type, for the tests to call (the editors' value-changed).
  addEventListener(type, fn) {
    this.listeners ||= {};
    this.listeners[type] = fn;
  },
  appendChild(el) {
    this.children.push(el);
  },
});

export const load = () => {
  const registry = new Map();
  class HTMLElement {
    constructor() {
      this.style = {};
      this.isConnected = true;
    }
    attachShadow() {
      this.shadowRoot = fakeNode();
      return this.shadowRoot;
    }
    dispatchEvent() {}
    addEventListener() {}
    removeEventListener() {}
    // Attributes the cards set on themselves (hide-title, embedded, collapsed).
    toggleAttribute(name, on) {
      this.attrs ||= new Set();
      if (on) this.attrs.add(name);
      else this.attrs.delete(name);
    }
    hasAttribute(name) {
      return !!this.attrs?.has(name);
    }
  }
  const sandbox = {
    HTMLElement,
    Event: class {
      constructor(type, init = {}) {
        this.type = type;
        this.bubbles = !!init.bubbles;
        this.composed = !!init.composed;
      }
    },
    CustomEvent: class {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
        this.bubbles = !!init.bubbles;
        this.composed = !!init.composed;
      }
    },
    console: { info() {} },
    customElements: { get: (t) => registry.get(t), define: (t, c) => registry.set(t, c) },
    document: {
      createElement: (t) => (registry.has(t) ? new (registry.get(t))() : fakeNode()),
      addEventListener() {},
      removeEventListener() {},
    },
    history: { pushState() {} },
    // Looked up at each call, so a test's mock timers (t.mock.timers) apply.
    setTimeout: (...a) => globalThis.setTimeout(...a),
    clearTimeout: (id) => globalThis.clearTimeout(id),
  };
  // window-level listeners (Escape on the confirmation popup), fired by hand with window.fire(type, ev).
  const winListeners = {};
  sandbox.addEventListener = (type, fn) => (winListeners[type] ||= new Set()).add(fn);
  sandbox.removeEventListener = (type, fn) => winListeners[type]?.delete(fn);
  sandbox.fire = (type, ev) => {
    for (const fn of winListeners[type] || []) fn(ev);
  };
  // Interval timers (the sensors card's minute clock) are kept, not run: fired by hand with window.tick().
  const intervals = new Map();
  let nextInterval = 0;
  sandbox.setInterval = (fn) => {
    intervals.set(++nextInterval, fn);
    return nextInterval;
  };
  sandbox.clearInterval = (id) => intervals.delete(id);
  sandbox.tick = () => {
    for (const fn of intervals.values()) fn();
  };
  sandbox.intervals = intervals;
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  const cards = ["room-sensors-card", "room-lights-card", "room-switch-card", "room-environment-card", "room-card", "room-overview-card"];
  const code = [read("shared"), read("scene"), ...cards.map((c) => `{\n${read(c)}}\n`)].join("\n");
  return vm.runInContext(
    `${code}
    ({ RcCard, RC_I18N, rcLang, rcGuessRoomType, rcRoomType, rcIsNight, rcScene, RC_ROOM_TYPES, rcWatts, rcCleanName, rcIsPlug, rcIsLightSwitch, rcMatchSensor, rcIsOutdoor, rcMatchLight, rcMatchPlug, rcEsc, rcMemo,
       rcPowerSensors, rcPowerKind, rcDevicePower, rcSumWatts, rcLockedIds, rcSwitchMembers, rcCall, rcNavigate, rcBindNav, rcInDialog, RC_HOLD_MS, RC_BASE_STYLES, RC_ROOM_GRID_STYLES, customElements, window, cards: Object.fromEntries(${JSON.stringify([...cards, "room-environment-mini-card", "room-sensors-mini-card", "room-lights-mini-card", "room-switch-mini-card", "room-mini-card"])}.map((t) => [t, customElements.get(t)])) })`,
    ctx,
  );
};
