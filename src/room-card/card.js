// ── Card ─────────────────────────────────────────────────────────────────────
import { RM_CONTROLS, RM_ENV, RM_ORDER, RM_SECTIONS, rmRoute, rmTitle } from "./sections.js";
import { rmColor, rmIndicatorActive, rmIndicators } from "./indicators.js";
import { rmApplianceMatch, rmOpenGarages, rmSceneClimate, rmSceneOpening, rmSceneShutter } from "./controls.js";
import { RM_I18N } from "./i18n/rm-i18n.js";

// The `hide_status` name of an environment reading out of range, by its kind: too_cold / too_hot, too_dry / too_humid,
// high_co2, poor_air, noisy.
const RM_ENV_KEYS = {
  temperature: ["too_cold", "too_hot"],
  humidity: ["too_dry", "too_humid"],
  co2: ["high_co2", "high_co2"],
  pm25: ["poor_air", "poor_air"],
  pm10: ["poor_air", "poor_air"],
  voc: ["poor_air", "poor_air"],
  aqi: ["poor_air", "poor_air"],
  noise: ["noisy", "noisy"],
};
const rmEnvKey = (worst) => RM_ENV_KEYS[worst.kind]?.[worst.band > 2 ? 1 : 0] ?? "environment";

export class RoomCard extends RcCard {
  static tag = "room-card";
  static i18n = RM_I18N;
  static needsArea = true;
  static sources = ["entities", "include", "groups"];
  // Sensors offered: the readings (to the environment line) and the text sensors the Sensors section shows (#118).
  static includeDomains = ["light", "switch", "binary_sensor", "input_boolean", "sensor", "lock", "climate", "cover", "media_player", "select"];
  // A select only as an appliance's machine state (Appliances), the room card has no other section for it.
  static includeMatch = (hass, id) =>
    hass.states[id]?.attributes.device_class === "power" ||
    rmApplianceMatch(hass, id) > 0 ||
    (!id.startsWith("select.") &&
      (!id.startsWith("sensor.") ||
        !!customElements.get("room-environment-card")?.includeMatch?.(hass, id) ||
        !!customElements.get("room-sensors-card")?.includeMatch?.(hass, id)));
  static sceneTheme = "room";
  // The indicators' condition and colour rules, for the tests.
  static indicatorActive = rmIndicatorActive;
  static indicatorColor = rmColor;
  static defaults = { power: "all", columns: 2, layout: "compact", show_environment: true, auto_indicators: true, illustration_window: true, exclude: [] };

  // `embedded: true` (not a user option): the card inside another one, ha-house-card's room view, which shows the room's
  // picture, name and status itself. Only the readings and the sections are left: no header, frame nor "no entities".
  _illustrated() {
    return !this._config?.embedded && super._illustrated();
  }

  // The sections shown, in their order (`sections`, all of them by default).
  _sections() {
    const list = (this._config.sections || []).filter((k) => k in RM_SECTIONS);
    return list.length ? [...new Set(list)] : RM_ORDER;
  }

  // The section an `include` entity goes to; none for a power sensor counted in the room's draw (#176).
  _routeOf(id) {
    const h = this._hass || { states: {} };
    if (this._config.power !== "plugs" && id.startsWith("sensor.") && h.states[id]?.attributes.device_class === "power") return null;
    return rmRoute(h, id);
  }

  // The config of each embedded card: the room's area, `exclude`, the `include` entities of its kind, the tiles' layout.
  _kidConfigs() {
    const c = this._config;
    const lang = this._lang();
    // A section's title: `section_titles` (#115), else the section's own name in the card's language.
    const titleOf = (key) => (typeof c.section_titles?.[key] === "string" && c.section_titles[key].trim()) || rmTitle(key, lang);
    const inc = {};
    for (const e of c.include || []) {
      const id = typeof e === "string" ? e : e?.entity;
      const key = id && this._routeOf(id);
      if (key) (inc[key] ||= []).push(e);
    }
    const base = {
      ...(c.area ? { area: c.area } : {}),
      exclude: c.exclude || [],
      illustration: false,
      embedded: true,
      ...(c.animations === false ? { animations: false } : {}),
      ...(c.names ? { names: c.names } : {}),
      ...(c.language ? { language: c.language } : {}),
    };
    const tiles = { columns: c.columns, layout: c.layout };
    const out = {};
    for (const key of this._sections()) {
      const tag = RM_SECTIONS[key];
      if (RM_CONTROLS.includes(key)) {
        // A control section: its kind, the entities it shows (`custom_entities` for the custom one).
        if (key === "custom" && !c.custom_entities?.length) continue;
        out[key] = {
          type: `custom:${tag}`,
          ...base,
          kind: key,
          title: titleOf(key),
          ...(key === "locks" && c.confirm_unlock === true ? { confirm_unlock: true } : {}),
          include: inc[key] || [],
          ...(key === "custom" ? { entities: c.custom_entities } : {}),
          // A locked plug listed in the More section shows its state, no toggle (#170).
          ...(key === "custom" && rcLockedIds(c.locked).length ? { locked: rcLockedIds(c.locked) } : {}),
        };
        continue;
      }
      out[key] = {
        type: `custom:${tag}`,
        ...base,
        ...tiles,
        title: titleOf(key),
        include: inc[key] || [],
        // A tap on a light opens its dashboard (#178).
        ...(key === "lights" && c.light_navigation_path ? { light_navigation_path: c.light_navigation_path } : {}),
        ...(key === "sensors" && c.presence !== undefined ? { presence: c.presence } : {}),
        // Plugs that cannot be switched (#170): `locked` ones, or all of them with `read_only`.
        ...(key === "plugs" && rcLockedIds(c.locked).length ? { locked: rcLockedIds(c.locked) } : {}),
        ...(key === "plugs" && c.read_only === true ? { read_only: true } : {}),
        // Groups of plugs (#188).
        ...(key === "plugs" && rcList(c.groups).length ? { groups: c.groups } : {}),
        ...(key === "plugs" && c.show_members === false ? { show_members: false } : {}),
      };
    }
    if (c.show_environment !== false) {
      out.environment = {
        type: `custom:${RM_ENV}`,
        ...base,
        include: inc.environment || [],
        // The comfort limits of the readings, and so of the status (#208).
        ...(c.thresholds ? { thresholds: c.thresholds } : {}),
        zoom: false,
        show_history: false,
        show_night: false,
      };
    }
    return out;
  }

  // The embedded cards, built again when the config, the language, the registries or the section of an `include`
  // entity change (it depends on a switch's name and on a sensor's device class, which a sensor may only report once
  // loaded, #118). A section whose card cannot run (no area and nothing included for it) is left out.
  _ensureKids() {
    const h = this._hass;
    const routes = (this._config.include || []).map((e) => {
      const id = typeof e === "string" ? e : e?.entity;
      return id ? this._routeOf(id) : null;
    });
    const deps = [this._config, this._lang(), h.entities, h.devices, routes.join()];
    if (this._kids && this._kidDeps?.every((d, i) => d === deps[i])) return;
    this._kidDeps = deps;
    this._kidsGen = (this._kidsGen || 0) + 1;
    const folded = (this._folded ||= new Set(this._config.collapsed || []));
    this._kids = {};
    for (const [key, config] of Object.entries(this._kidConfigs())) {
      const tag = config.type.slice(7);
      if (!customElements.get(tag)) continue;
      const el = document.createElement(tag);
      try {
        el.setConfig(config);
      } catch {
        continue;
      }
      el.toggleAttribute?.("collapsed", folded.has(key));
      el.addEventListener("rc-fold", (ev) => {
        if (ev.detail.collapsed) folded.add(key);
        else folded.delete(key);
      });
      // Its own visibility is not the room card's: kept from reaching Lovelace.
      el.addEventListener("card-visibility-changed", (ev) => ev.stopPropagation());
      this._kids[key] = el;
    }
  }

  // What the room shows, for the editor's lists (include, exclude, names): what each embedded card finds, and the
  // power sensors counted in the room's draw (`meter`: not shown, so not renamed).
  _entries() {
    const shown = Object.values(this._kidConfigs()).flatMap(({ type, ...config }) => {
      const card = customElements.get(type.slice(7));
      return card ? rcProbe(card, this._hass, config)._entries() : [];
    });
    return this._config.power === "plugs" ? shown : [...shown, ...this._meters([]).map((entity) => ({ entity, meter: true }))];
  }

  // Left (another dashboard view, a conditional card hidden): the sections come back as configured.
  disconnectedCallback() {
    super.disconnectedCallback();
    this._folded = new Set(this._config?.collapsed || []);
    for (const [key, el] of Object.entries(this._kids || {})) el.toggleAttribute?.("collapsed", this._folded.has(key));
  }

  // The room's power sensors (#176), as the overview counts them: the area's, the ones listed in `include`, and the
  // meters of the plugs shown (one included from another area, or a card without an area), hidden ones left out as in
  // the area. `exclude` leaves some out.
  _meters(plugs) {
    const c = this._config;
    const ids = new Set(plugs.map((i) => i.sensor).filter((id) => id && !this._hass.entities?.[id]?.hidden));
    for (const [id, area] of rcByArea(this, (e) => e.startsWith("sensor."))) if (area === c.area) ids.add(id);
    for (const e of c.include || []) ids.add(typeof e === "string" ? e : e?.entity);
    return [...ids].filter((id) => id?.startsWith("sensor.") && this._hass.states[id]?.attributes.device_class === "power" && !c.exclude?.includes(id));
  }

  // Every embedded card brought up to date (they draw themselves), and the room's state from what they found.
  _collect() {
    this._ensureKids();
    for (const el of Object.values(this._kids)) el.hass = this._hass;
    const items = (key) => this._kids[key]?._items || [];
    const lights = items("lights");
    const plugs = items("plugs");
    const sensors = items("sensors");
    const env = items("environment");
    const lit = lights.filter((i) => i.on);
    const plugsOn = plugs.filter((i) => i.on);
    const { use, solar } = this._powerSplit(this._meters(plugs), this._config);
    const power = this._config.power === "plugs" ? { watts: rcSumWatts(plugsOn) } : this._areaPower(use);
    const sun = this._areaPower(solar);
    const controls = Object.fromEntries(RM_CONTROLS.map((k) => [k, items(k)]));
    return {
      controls,
      lights,
      plugs,
      sensors,
      env,
      lit,
      plugsOn,
      watts: power.watts,
      // `power: all` (#176): the room's draw in a chip of its own from 1 W, in place of the plugs' one, as on the overview.
      draw: this._config.power !== "plugs" && power.watts != null && power.watts >= 1,
      meter: power.id,
      // The solar production (#197), out of the draw.
      solar: sun.watts >= 1 ? sun.watts : null,
      solarMeter: sun.id,
      sens: sensors.length ? this._kids.sensors._summary(sensors) : null,
      worst: env.length ? this._kids.environment._worst(env) : null,
    };
  }

  // The banner's state, its icon and status: a lock jammed first (#127), then an open door or window (a garage door
  // known by its cover alone too, #193), then a reading
  // needing a look, then someone there, then the lights on.
  _summary(x) {
    const { sens, worst, lit } = x;
    const envWarn = worst && (worst.sev === "warn" || worst.sev === "alert");
    const area = this._hass.areas?.[this._config.area];
    if (x.controls.locks?.some((i) => i.jammed)) return { level: "alert", key: "lock_jammed", icon: "mdi:lock-alert", status: this._t("st_lock_jammed") };
    const garages = rmOpenGarages(x.controls, x.sensors);
    if (garages) return { level: "warn", key: "open", icon: "mdi:home-alert-outline", status: this._tn("open", (sens?.open || 0) + garages) };
    if (sens?.level === "warn") return { level: "warn", key: "open", icon: "mdi:home-alert-outline", status: sens.status };
    if (envWarn) return { level: worst.sev, key: rmEnvKey(worst), icon: "mdi:home-alert-outline", status: this._kids.environment._status(x.env, worst) };
    // The room's badge: `icon` from the config (#132), else the area's, else a house.
    const icon = this._config.icon || area?.icon || "mdi:home-outline";
    if (sens?.occupied) return { level: "info", key: "occupied", icon, status: this._t("occupied") };
    if (lit.length) return { level: "on", key: "lights_on", icon, status: this._tn("lights_on", lit.length) };
    return { level: "ok", key: "quiet", icon, status: this._t("all_quiet") };
  }

  // The status pill, unless its kind is listed in `hide_status` (e.g. `[quiet]`: a quiet room's header stays bare).
  // An alert (a jammed lock, a reading at alert level) always shows.
  _statusShown(sum) {
    if (sum.level === "alert") return true;
    const hide = this._config.hide_status;
    return !(Array.isArray(hide) ? hide : hide ? [hide] : []).includes(sum.key);
  }

  // The indicators after the lights, plugs and presence (#114): a lock unlocked or jammed (#127), heating, cooling,
  // covers open, playing, an appliance running (unless `auto_indicators: false`), then the `indicators` of the config
  // that are active.
  _indicators(x) {
    return rmIndicators(this, x);
  }

  // The plugs chip: their draw with `power: plugs`, else how many are on (the room's draw has its own chip).
  _plugsText(x) {
    return this._config.power === "plugs" && x.watts != null ? rcWatts(x.watts, this._lang()) : String(x.plugsOn.length);
  }

  // The header chips: someone there, the lights on, the plugs on or the room's power draw, the indicators.
  _chips(x) {
    const chip = (cls, icon, label, text, style = "") =>
      `<span class="chip ${cls}"${style ? ` style="${rcEsc(style)}"` : ""} title="${rcEsc(label)}"><ha-icon icon="${rcEsc(icon)}"></ha-icon>${text ? `<span>${rcEsc(text)}</span>` : ""}</span>`;
    return [
      x.sens?.occupied ? chip("info", "mdi:account", this._t("occupied"), "") : "",
      x.lit.length ? chip("light", "mdi:lightbulb", this._t("chip_lights"), String(x.lit.length)) : "",
      x.plugsOn.length && !x.draw
        ? chip("plug", "mdi:power-socket-fr", this._t("chip_plugs"), this._plugsText(x))
        : "",
      ...this._indicators(x).map((i) => chip(i.cls, i.icon, i.label, i.text, i.style)),
      x.draw ? chip("power", "mdi:flash", this._t("power_draw"), rcWatts(x.watts, this._lang())) : "",
      x.solar ? chip("solar", "mdi:solar-power", this._t("solar_production"), rcWatts(x.solar, this._lang())) : "",
    ].join("");
  }

  _sceneState() {
    const x = this._items;
    if (!x) return {};
    // The window (with its shutter), a garage door in its place (#193) or neither (#140).
    const opening = rmSceneOpening(this._hass, this._config, rcRoomType(this._config, this._hass.areas?.[this._config.area]), x.controls, x.sensors);
    return {
      lamp: x.lit[0] ? { on: true, color: x.lit[0].color } : { on: false },
      window: x.sensors.some((i) => !i.info && i.on),
      motion: !!x.sens?.occupied,
      plug: x.plugsOn.length > 0,
      ...opening,
      shutter: opening.windowless || opening.garage ? null : rmSceneShutter(this._hass, this._config, x.controls),
      climate: rmSceneClimate(x.controls),
    };
  }

  _sigOf(x, sum) {
    return [
      sum,
      x.lit.map((i) => [i.id, i.color]),
      x.plugsOn.length,
      x.watts == null ? null : Math.round(x.watts),
      x.draw,
      x.meter,
      x.solar && Math.round(x.solar),
      this._sceneState(),
      this._indicators(x),
      ...["lights", "plugs", "sensors", "environment", ...RM_CONTROLS].map((k) => this._kids[k]?._items?.length ?? -1),
    ];
  }

  getCardSize() {
    if (this.hidden || !this._kids) return 1;
    return 2 + Object.values(this._kids).reduce((t, el) => t + (el._items?.length ? el.getCardSize() : 0), 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  // The card is drawn once (banner, readings, sections) and kept: the embedded cards draw themselves inside it, the
  // banner and the sections' visibility follow the room.
  _draw(x) {
    const c = this._config;
    const root = this.shadowRoot;
    if (this._view !== "full") {
      root.innerHTML = "";
      this._view = "full";
    }
    if (this._shellOnce(this.constructor.styles, '<div class="env"></div><div class="secs"></div><div class="empty" hidden></div>')) {
      this._placed = null;
      this._sig = null;
      const head = root.querySelector(".head");
      if (head && c.navigation_path) {
        head.classList.add("nav");
        head.setAttribute("role", "link");
        head.tabIndex = 0;
        rcBindNav(head, c.navigation_path);
      }
    }
    this._place();
    const sum = this._summary(x);
    if (!this._changed(["full", this._sigOf(x, sum)])) return;
    const card = root.querySelector("ha-card");
    if (!card) return;
    card.className = `lvl-${sum.level}`;
    // No header to draw; the level stays, the control sections take their colour from it.
    if (c.embedded) return;
    const title = rcEsc(c.title || this._areaName() || this._t("title"));
    const pill = this._statusShown(sum) ? `<div class="pill" title="${rcEsc(sum.status)}"><span class="pt">${rcEsc(sum.status)}</span></div>` : "";
    const chips = this._chips(x);
    const hchips = chips ? `<div class="hchips">${chips}</div>` : "";
    if (this._illustrated()) {
      this._updateBanner(card.querySelector(".banner"));
      rcMorph(
        card.querySelector(".head"),
        `<div class="badge" title="${rcEsc(sum.status)}"><ha-icon icon="${rcEsc(sum.icon)}"></ha-icon></div><div class="titles"><div class="trow"><div class="title">${title}</div>${pill}</div>${hchips}</div>`,
      );
    } else {
      rcMorph(card.querySelector(".head"), `<div class="badge" title="${rcEsc(sum.status)}"><ha-icon icon="${rcEsc(sum.icon)}"></ha-icon></div><div class="title">${title}</div>${hchips}${pill}`);
    }
    this._fitPill();
  }

  // The embedded cards in their places (again only when they were rebuilt), each shown only when it found something.
  _place() {
    const root = this.shadowRoot;
    const env = root.querySelector(".env");
    const secs = root.querySelector(".secs");
    if (!env || !secs) return;
    if (this._placed !== this._kidsGen) {
      this._placed = this._kidsGen;
      env.replaceChildren(...(this._kids.environment ? [this._kids.environment] : []));
      secs.replaceChildren(
        ...this._sections()
          .filter((k) => this._kids[k])
          .map((k) => {
            const wrap = document.createElement("div");
            wrap.className = "sec";
            wrap.dataset.sec = k;
            wrap.appendChild(this._kids[k]);
            return wrap;
          }),
      );
    }
    const has = (el) => !!el?._items?.length;
    env.hidden = !has(this._kids.environment);
    let any = !env.hidden;
    for (const wrap of secs.children) {
      wrap.hidden = !has(this._kids[wrap.dataset.sec]);
      any ||= !wrap.hidden;
    }
    const empty = root.querySelector(".empty");
    if (empty) {
      empty.hidden = any || !!this._config.embedded;
      if (!any && empty.textContent !== this._t("no_entities")) empty.textContent = this._t("no_entities");
    }
  }

  static styles = `${RC_CHIP_STYLES}
    .chip.heat, .chip.unlock { --k: var(--rc-warn); }
    .chip.cool, .chip.cover { --k: var(--rc-info); }
    .chip.power { --k: var(--rc-plug); }
    .chip.solar { --k: var(--rc-light); }
    .chip.media { --k: var(--rc-media, #9c6ade); }
    .chip.run { --k: var(--rc-ok); }
    .chip.alert { --k: var(--rc-alert); }
    .chip.custom { --k: var(--ind, var(--rc-idle)); }
    ha-card { position: relative; }
    ha-card.lvl-ok   { --c: var(--rc-ok); }
    ha-card.lvl-on   { --c: var(--rc-light); }
    ha-card.lvl-info { --c: var(--rc-info); }
    ha-card.lvl-warn { --c: var(--rc-warn); }
    ha-card.lvl-alert { --c: var(--rc-alert); }
    /* The embedded cards: no frame nor background of their own, flush with the room card's edges, a hairline between
       the sections. */
    .env, .secs { margin: 0 -12px; --ha-card-background: transparent; --card-background-color: transparent;
                  --ha-card-box-shadow: none; --ha-card-border-width: 0; --ha-card-border-radius: 0; }
    .env { margin-top: 2px; margin-bottom: -6px; }
    .env > *, .sec > * { display: block; }
    .env[hidden], .sec[hidden] { display: none; }
    .sec + .sec:not([hidden]), .sec:not([hidden]) ~ .sec:not([hidden]) { border-top: 1px solid var(--divider-color, rgba(127,127,127,.15)); }
    .secs { margin-bottom: -12px; }
    .empty { padding: 12px 0 0; text-align: center; font-size: 13px; color: var(--secondary-text-color); }
    .empty[hidden] { display: none; }
    :host([embedded]) ha-card { padding-top: 0; background: none; border: 0; border-radius: 0; box-shadow: none;
                                -webkit-backdrop-filter: none; backdrop-filter: none; }
    :host([embedded]) ha-card > .head { display: none; }
  `;
}
