// ── Card ─────────────────────────────────────────────────────────────────────
import { RO_CLOSED_GUARD_MS, RO_HOLD_MS } from "./i18n-helpers.js";
import { RO_I18N } from "./i18n/ro-i18n.js";

export class RoomOverviewCard extends rcRoomsPanel(RcCard) {
  static tag = "room-overview-card";
  static sceneTheme = "overview";
  static i18n = RO_I18N;
  static defaults = {
    presence: true,
    zoom: true,
    all_off_button: true,
    plugs_off_button: false,
    sort: "name",
    group_by: "none",
    hide_quiet: false,
    individual_temperatures: false,
    show_environment: true,
    auto_indicators: true,
    power: "all",
    details: "cards",
    exclude_areas: [],
    exclude: [],
    rooms: [],
  };

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    // Escape closes the confirmation popup (as Cancel), wherever the focus is.
    this._onKey = (ev) => {
      if (ev.key !== "Escape" || (!this._confirm && !this._lightsArea)) return;
      ev.stopPropagation();
      this._closeConfirm();
    };
  }

  set hass(hass) {
    super.hass = hass;
    for (const el of this._details || []) el.hass = hass;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._confirm || this._lightsArea) this._closeConfirm();
    // A press cut short by the detach never gets its pointerup: end it, or the header stays frozen.
    if (this._pressing) this._released();
  }

  getCardSize() {
    const rows = Math.ceil((this._rooms?.length || 1) / 3);
    // A row of large tiles (`layout: tiles`) is about one and a half rows of compact ones.
    return 1 + (this._tiles() ? Math.ceil(rows * 1.5) : rows);
  }

  // ── Data ───────────────────────────────────────────────────────────────────
  _collect() {
    const h = this._hass;
    const c = this._config;
    const reg = h.entities || {};

    const power = rcPowerSensors(h);
    const sensorOf = (id) => rcDevicePower(h, power, reg[id]?.device_id);
    const plug = (id, st) => ({ id, st, sensor: sensorOf(id), watts: rcWattsOf(h, sensorOf(id)) });

    // `switch` groups of plugs (#188), [id, area]: their members count, not the group.
    const plugGroups = [];

    const overrides = Object.fromEntries((c.rooms || []).map((x) => [x.area, x]));
    const outdoor = (aid) => overrides[aid]?.outdoor ?? rcIsOutdoor(h.areas?.[aid]);

    const rooms = {};
    const room = (aid) => {
      if (!rooms[aid]) {
        rooms[aid] = { id: aid, outdoor: outdoor(aid), sensors: [], presence: [], lights: [], plugs: [], plugGroups: [] };
      }
      return rooms[aid];
    };

    // The room cards' own rules, so that a room counts what its unfolded details show. An entity listed in a room's
    // `include` counts in that room only.
    const included = rcRoomIncludes(h, c);
    this._included = included;
    // Power sensors (#142): every one of the room, for its power draw with `power: all`; they make no room by themselves.
    const powerByArea = {};
    const isPower = (st) => st?.attributes.device_class === "power";
    for (const [id, aid] of rcByArea(this, (id) => /^(binary_sensor|light|switch|sensor)\./.test(id))) {
      const st = h.states[id];
      if (!st || included.has(id)) continue;
      if (id.startsWith("sensor.")) {
        if (isPower(st)) (powerByArea[aid] ||= []).push(id);
        continue;
      }
      const dc = st.attributes.device_class;
      if (rcMatchSensor(h, id, { presence: c.presence, outdoor: outdoor(aid) })) {
        if (RC_OPENING_CLASSES.includes(dc)) room(aid).sensors.push({ id, st });
        else room(aid).presence.push({ id, st });
      } else if (rcMatchLight(h, id)) {
        room(aid).lights.push({ id, st });
      } else if (rcMatchPlug(h, id)) {
        room(aid).plugs.push(plug(id, st));
      } else if (rcMatchPlugGroup(h, id)) plugGroups.push([id, aid]);
    }
    // `rooms[].include`, sorted by domain whatever its device class: a binary sensor is an opening unless it is a
    // presence one, a switch a light when named as one and a plug otherwise; other domains are left out.
    for (const [id, { aid }] of included) {
      const st = h.states[id];
      const domain = id.split(".")[0];
      if (domain === "binary_sensor") {
        if (!RC_PRESENCE_CLASSES.includes(st.attributes.device_class)) room(aid).sensors.push({ id, st });
        else if (c.presence !== false) room(aid).presence.push({ id, st });
      } else if (domain === "light" || (domain === "switch" && rcMatchLight(h, id))) {
        room(aid).lights.push({ id, st });
      } else if (domain === "switch" && rcSwitchMembers(h, id)) {
        plugGroups.push([id, aid]);
      } else if (domain === "switch") {
        room(aid).plugs.push(plug(id, st));
      } else if (domain === "sensor" && isPower(st)) {
        (powerByArea[aid] ||= []).push(id);
      }
    }
    // A member already counted, in its own room, by another group or as a light (named like one), is not counted
    // again. The group's room keeps the group, for its details, even when it counts none of its plugs.
    if (plugGroups.length) {
      const seen = new Set([...Object.values(rooms).flatMap((x) => [...x.plugs, ...x.lights].map((e) => e.id)), ...(c.exclude || [])]);
      for (const [id, aid] of plugGroups) {
        room(aid).plugGroups.push(id);
        for (const m of rcSwitchMembers(h, id)) {
          if (seen.has(m) || !h.states[m]) continue;
          seen.add(m);
          room(aid).plugs.push(plug(m, h.states[m]));
        }
      }
    }
    // A room with nothing of the above (#168) still gets its tile when it is listed under `rooms:`, includes an entity
    // by hand, has covers or climate entities (shown as indicators) or ambient readings (shown under its state).
    const env = c.show_environment !== false ? this._readings() : {};
    for (const r of c.rooms || []) if (r?.area) room(r.area);
    for (const { aid } of included.values()) room(aid);
    for (const aid of this._controlAreas()) room(aid);
    for (const [aid, readings] of Object.entries(env)) if (readings.length) room(aid);
    const allPower = c.power !== "plugs";
    // The sensors a room lists by hand (`power`, `solar`, #197) count in that room only.
    const handled = new Set((c.rooms || []).flatMap((r) => [...rcList(r?.power), ...rcList(r?.solar)]));
    const split = (aid) => this._powerSplit((powerByArea[aid] || []).filter((id) => !handled.has(id)), overrides[aid]);
    // A room's power draw: its power sensors (each once, never below zero), or the plugs on with `power: plugs`. A
    // sensor whose upstream device (Energy dashboard, "Upstream device") is measured in the same room is already in
    // that one's figure: left out, so that a circuit and the appliances on it are not counted twice.
    // With `power: plugs`, a room's own `power` list still wins.
    const roomWatts = (aid, plugsOn, ids) => (allPower || Array.isArray(overrides[aid]?.power) ? this._areaPower(ids).watts : rcSumWatts(plugsOn));

    const exclude = new Set(c.exclude_areas || []);

    let list = Object.values(rooms)
      .filter((x) => !exclude.has(x.id) && h.areas?.[x.id])
      .map((x) => {
        const area = h.areas[x.id];
        const o = overrides[x.id] || {};
        const on = (e) => e.st.state === "on";
        const plugsOn = x.plugs.filter(on);
        const { use, solar } = split(x.id);
        return {
          ...x,
          name: o.name ?? area.name ?? x.id,
          icon: o.icon ?? rcRoomIcon(area),
          picture: rcRoomPicture(o, area),
          navigation_path: o.navigation_path,
          open: x.sensors.filter(on).length,
          // An opening sensor that cannot report is no all-clear: the room needs a look.
          unavail: x.sensors.filter((s) => rcUnavailable(s.st)).length,
          occupied: x.presence.some(on),
          lightsOn: x.lights.filter(on).length,
          plugsOn: plugsOn.length,
          plugsLit: plugsOn,
          power: [...new Set([...(powerByArea[x.id] || []), ...use, ...solar])],
          watts: roomWatts(x.id, plugsOn, use),
          solar: this._areaPower(solar).watts,
          floor: area.floor_id || null,
          readings: env[x.id] || [],
          indicators: this._indicatorsOf(x.id, o),
        };
      });

    const rank = (x) => (x.open ? 4 : x.unavail ? 3 : x.occupied ? 2 : x.lightsOn || x.plugsOn ? 1 : 0);
    rcSortRooms(list, c, rank, this._hass);
    // `group_by: floor` (#142): the rooms of each Home Assistant floor together, by the floors' level, the rooms with
    // no floor last; the order within a floor stays the sort's.
    if (c.group_by === "floor") {
      const order = this._floorOrder();
      list = list.map((x, i) => [x, i]).sort(([a, i], [b, j]) => (order[a.floor] ?? 1e9) - (order[b.floor] ?? 1e9) || i - j).map(([x]) => x);
    }
    this._total = list.length;
    this._allRooms = list; // the banner's house shows the rooms needing a look, shown or not
    this._anySensors = list.some((x) => x.sensors.length);
    if (rcCompact(this)) list = list.filter((x) => rank(x) > 0 || x.id === this._openArea);
    return list;
  }

  // The banner's cutaway house: its four rooms (bedroom, bathroom, living room, kitchen) stand for the home's rooms
  // needing a look most, each in the room of its own type when there is one, else in a free one.
  _sceneState() {
    const rank = (x) => (x.open || x.unavail ? 4 : x.occupied ? 2 : x.lightsOn ? 1 : 0);
    const rooms = [...(this._allRooms || [])].sort((a, b) => rank(b) - rank(a)).slice(0, 4);
    const kinds = [["bedroom", "kids"], ["bathroom", "toilets"], ["living", "dining", "office"], ["kitchen", "laundry"]];
    const slots = [null, null, null, null];
    const left = [];
    for (const x of rooms) {
      const type = rcGuessRoomType(this._hass.areas?.[x.id]);
      const i = kinds.findIndex((k, j) => !slots[j] && k.includes(type));
      if (i >= 0) slots[i] = x;
      else left.push(x);
    }
    for (const x of left) slots[slots.indexOf(null)] = x;
    return {
      slots: slots.map((x) => x && { warn: x.open > 0 || x.unavail > 0, presence: x.occupied, light: x.lightsOn > 0 }),
    };
  }

  // The floors' order (#142): by their level, then name; a floor with no level after those with one. With `sort: ha`,
  // Home Assistant's own order of the floors (reordered by hand, #157).
  _floorOrder() {
    if (this._config.sort === "ha") return rcRegistryOrder(this._hass.floors);
    const floors = Object.values(this._hass.floors || {});
    floors.sort((a, b) => (a.level ?? 1e6) - (b.level ?? 1e6) || String(a.name).localeCompare(String(b.name)));
    return Object.fromEntries(floors.map((f, i) => [f.floor_id, i]));
  }

  // The heading of a floor's rooms: its name, "Other rooms" for the rooms with no floor.
  _floorName(id) {
    return id ? (this._hass.floors?.[id]?.name ?? id) : this._t("other_rooms");
  }

  // The areas with a cover or a climate entity (#168), not hidden nor excluded: they make a room by themselves, shown
  // through its indicators. Found once per registry change.
  _controlAreas() {
    const h = this._hass;
    const c = this._config;
    // The registries give each entity's area (scanned again only when they change); whether it has a state is checked
    // on every update, so an entity whose state comes after the registry still makes its room.
    const found = rcMemo((this._memo ||= {}), "controlAreas", [c, h.entities, h.devices], () => {
      const excluded = new Set(c.exclude || []);
      const out = [];
      for (const [id, r] of Object.entries(h.entities || {})) {
        if (r.hidden || excluded.has(id) || !/^(cover|climate)\./.test(id)) continue;
        const aid = this._areaOf(id);
        if (aid) out.push([id, aid]);
      }
      return out;
    });
    return [...new Set(found.filter(([id]) => h.states[id]).map(([, aid]) => aid))];
  }

  // Each room's temperature and humidity (#142), the mean of its ambient sensors as the Environment overview finds
  // them (appliance sensors left out): { area: [reading] }.
  _readings() {
    const c = this._config;
    // The cards of the other folders are reached through their elements (each folder keeps its own scope).
    const Env = customElements.get("room-environment-overview-card");
    if (!Env) return {};
    const probe = (this._envProbe ||= rcProbe(Env, this._hass, {}));
    probe._hass = this._hass;
    const config = { zoom: false, rooms: c.rooms || [], exclude: c.exclude || [], exclude_areas: c.exclude_areas || [], language: c.language };
    if (JSON.stringify(config) !== probe._roKey) {
      probe._roKey = JSON.stringify(config);
      probe._config = { ...Env.defaults, ...config };
      probe._memo = {};
    }
    this._env = probe;
    return Object.fromEntries(probe._collect().map((x) => {
      const temperature = x.items.find((i) => i.kind === "temperature");
      const humidity = x.items.find((i) => i.kind === "humidity");
      const readings = [];
      if (temperature && c.individual_temperatures) {
        const entries = temperature.ids.map((entity) => ({ entity, name: probe._included.get(entity)?.entry.name || c.names?.[entity] }));
        readings.push(...probe._itemsOf(entries, { name: x.name }, true));
      } else if (temperature) readings.push(temperature);
      if (humidity) readings.push(humidity);
      return [x.id, readings];
    }));
  }

  // A room's indicators (#142), as on the Room card's header: a lock unlocked or jammed, heating, cooling, covers
  // open, playing, an appliance running (unless `auto_indicators: false`), then the room's own `indicators` (#195), with
  // the Room card's options. The entities of each kind are found once per registry change.
  _indicatorsOf(aid, own = {}) {
    const c = this._config;
    const h = this._hass;
    const Section = customElements.get("room-controls-section");
    const Room = customElements.get("room-card");
    const auto = c.auto_indicators !== false && !!Section;
    const indicators = rcList(own.indicators);
    if (!Room || (!auto && !indicators.length)) return [];
    const key = [h.entities, h.devices, c.exclude];
    if (!this._ctlKey || this._ctlKey.some((v, i) => v !== key[i])) {
      this._ctlKey = key;
      this._ctl = {};
    }
    const probes = !auto ? [] : (this._ctl[aid] ||= ["locks", "climate", "covers", "media", "appliances"].map((kind) => {
      const probe = rcProbe(Section, h, { area: aid, kind, exclude: c.exclude || [] });
      const entries = probe._entries();
      probe._entries = () => entries;
      return [kind, probe];
    }));
    const controls = {};
    for (const [kind, probe] of probes) {
      probe._hass = h;
      controls[kind] = probe._entries().length ? probe._collect() : [];
    }
    // The Room card's own indicators (rmIndicators), from one probe kept for every room (an element made once, not per
    // room and update), in the card's language.
    const room = (this._roomProbe ||= rcProbe(Room, h, {}));
    room._hass = h;
    room._config = { ...Room.defaults, auto_indicators: auto, indicators, ...(c.language ? { language: c.language } : {}) };
    return room._indicators({ controls });
  }

  // The room's entry under `rooms:`.
  _roomOf(aid) {
    return (this._config.rooms || []).find((r) => r?.area === aid);
  }

  // A reading of a tile: its icon and value, coloured when it needs a look.
  _readingHtml(i) {
    const cls = i.sev === "warn" || i.sev === "alert" ? ` s-${i.sev}` : i.cold ? " cold" : "";
    return `<span class="rd${cls}" title="${rcEsc(i.name)} — ${rcEsc(i.state)}"><ha-icon icon="${rcEsc(i.icon)}"></ha-icon>${this._env._chipValue(i)}</span>`;
  }

  _overviewStatus(open, closable, unavail = 0) {
    if (this._config.hide_quiet && !open && !closable && !unavail) return "";
    return this._openingStatus(open, closable, "all_quiet", unavail);
  }

  _roomState(x) {
    if (x.open || x.unavail) return { lvl: "warn", text: this._openingStatus(x.open, false, "all_quiet", x.unavail) };
    // Presence is an icon among the chips (#181), not the state line: it is only said in the tile's tooltip.
    // "All quiet" would contradict it: the line stays, empty, so that the tile keeps its height.
    const closable = x.sensors.length > 0;
    const text = x.occupied && !closable ? "" : this._overviewStatus(0, closable);
    return x.occupied ? { lvl: "info", text, hint: [text, this._t("presence")].filter(Boolean).join(" · ") } : { lvl: "ok", text };
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const c = this._config;
    const rooms = this._collect();
    this._rooms = rooms;
    if (this._lightsArea) this._syncLights();

    // The sensor count too: a door added to an idle room turns "All quiet" into "All closed" without any state change.
    const parts = rooms.map((x) => [
      x.id,
      x.name,
      x.icon,
      x.open,
      x.occupied,
      x.lightsOn,
      x.plugsOn,
      x.watts && Math.round(x.watts),
      x.solar && Math.round(x.solar),
      x.sensors.length,
      x.unavail,
      x.floor,
      x.readings.map((i) => [i.id, i.name, i.value, i.sev, i.cold]),
      x.indicators.map((i) => [i.cls, i.icon, i.text, i.style, i.label]),
    ]);
    if (!this._changed([this._openArea, this._zoomed, this._anySensors, parts])) return;

    const illus = this._illustrated();
    if (this._shellOnce(RoomOverviewCard.styles, `<div class="grid">${RC_PANEL}</div><div class="confirm" hidden></div>`)) {
      // Just after the popup closed, the second click of a double click on OK lands on what lies under it: the header,
      // a room tile, or a tile of the unfolded room's details (room-* cards acting on pointerup). Swallowed here, in
      // the capture phase, before it reaches any of them.
      const card = this.shadowRoot.querySelector("ha-card");
      for (const type of ["pointerdown", "pointerup", "click"]) {
        card.addEventListener(
          type,
          (ev) => {
            if (this._justClosed()) ev.stopPropagation();
          },
          true,
        );
      }
      const head = this.shadowRoot.querySelector(".head");
      head.addEventListener("click", (ev) => {
        if (rcZoomClick(this, ev)) return;
        const button = ev.target.closest(".chip.action");
        if (!button || this._justClosed()) return;
        ev.stopPropagation();
        this._headAction(button.dataset.kind === "plugs" ? "plugs" : "lights");
      });
      // No header rewrite while an action chip is pressed (a power reading changes its text): the chip under the
      // finger would be replaced and the click lost. The update is rendered once the click is through.
      head.addEventListener("pointerdown", (ev) => {
        if (ev.button === 0 && ev.target.closest(".chip.action")) this._pressing = true;
      });
      for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
        head.addEventListener(type, () => {
          if (this._pressing) setTimeout(() => this._released());
        });
      }
      const grid = this.shadowRoot.querySelector(".grid");
      grid.addEventListener("click", (ev) => {
        const tile = ev.target.closest(".room");
        if (this._heldChip) {
          // The click that ends a long press on the lights chip: the popup is open, the tile stays as it is.
          this._heldChip = false;
          return;
        }
        if (tile && !this._justClosed()) this._tap(tile.dataset.area);
      });
      // #147: a long press on a room's lights chip opens its lights' settings, at the top of the card.
      grid.addEventListener("pointerdown", (ev) => {
        const chipEl = ev.button === 0 && ev.target.closest(".room .chip.light");
        if (!chipEl) return;
        const area = chipEl.closest(".room").dataset.area;
        const at = { x: ev.clientX, y: ev.clientY };
        clearTimeout(this._holdTimer);
        this._holdTimer = setTimeout(() => {
          this._heldChip = true;
          this._openLights(area);
        }, RO_HOLD_MS);
        const cancel = (e) => {
          if (e.type === "pointermove" && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 8) return;
          clearTimeout(this._holdTimer);
          for (const t of ["pointerup", "pointercancel", "pointermove"]) grid.removeEventListener(t, cancel);
        };
        for (const t of ["pointerup", "pointercancel", "pointermove"]) grid.addEventListener(t, cancel);
      });
      grid.addEventListener("contextmenu", (ev) => {
        if (ev.target.closest(".room .chip.light")) ev.preventDefault();
      });
      const confirmBox = this.shadowRoot.querySelector(".confirm");
      // The lights popup: a switch per light, its sliders sent once released (input events only preview)
      confirmBox.addEventListener("change", (ev) => this._lightInput(ev.target));
      confirmBox.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const el = ev.target.closest("[data-action]");
        const action = el?.dataset.action;
        if (action === "lt-toggle") rcCall(this._hass, "light", "toggle", { entity_id: el.dataset.id });
        else if (action === "lt-color") rcCall(this._hass, "light", "turn_on", { entity_id: el.dataset.id, hs_color: el.dataset.hs.split(",").map(Number) });
        else if (action === "lt-more") rcMoreInfo(this, el.dataset.id);
        else if (action === "close") this._closeConfirm();
        if (action?.startsWith("lt-") || action === "close") return;
        if (action === "ok") {
          const ids = this._confirm.map((e) => e.id);
          this._closeConfirm();
          rcCall(this._hass, "homeassistant", "turn_off", { entity_id: ids });
        } else if (action === "cancel" || (action === "backdrop" && ev.target === el)) {
          this._closeConfirm();
        }
      });
    }

    const open = rooms.reduce((t, x) => t + x.open, 0);
    const unavail = rooms.reduce((t, x) => t + x.unavail, 0);
    const lights = rooms.reduce((t, x) => t + x.lightsOn, 0);
    const plugs = rooms.reduce((t, x) => t + x.plugsOn, 0);
    const allPower = c.power !== "plugs";
    const watts = allPower ? null : rcSumWatts(rooms.flatMap((x) => x.plugsLit));
    // `power: all` (#142): the rooms' power draw in a chip of its own; the plugs chip counts the plugs on.
    const roomsWatts = rooms.map((x) => x.watts).filter((w) => w != null);
    const total = allPower && roomsWatts.length ? roomsWatts.reduce((t, w) => t + w, 0) : null;
    // The solar production (#197) is no consumption: a chip of its own, never in the total.
    const solar = rooms.reduce((t, x) => t + (x.solar || 0), 0);
    const occupied = rooms.filter((x) => x.occupied).length;
    const level = open || unavail ? "warn" : "ok";
    const status = this._overviewStatus(open, this._anySensors, unavail);
    const headIcon = level === "warn" ? "mdi:home-alert-outline" : "mdi:home-outline";

    const chip = (cls, icon, label, text) =>
      `<span class="chip ${cls}" title="${rcEsc(label)}"><ha-icon icon="${icon}"></ha-icon>${text ? `<span>${rcEsc(text)}</span>` : ""}</span>`;
    // Header chip that turns everything of its kind off when tapped.
    const offChip = (cls, kind, icon, label, text, offIcon) =>
      `<button class="chip ${cls} action" data-kind="${kind}" title="${rcEsc(label)}"><ha-icon icon="${icon}"></ha-icon><span>${rcEsc(text)}</span><ha-icon class="off" icon="${offIcon}"></ha-icon></button>`;
    const plugText = watts != null ? rcWatts(watts, this._lang()) : String(plugs);
    // The turn-off chip counts only the plugs it turns off: the `locked` ones stay on (#170).
    const switchable = c.plugs_off_button ? this._switchablePlugs(rooms) : [];
    const switchWatts = watts != null ? rcSumWatts(switchable) : null;
    const switchText = switchWatts != null ? rcWatts(switchWatts, this._lang()) : String(switchable.length);

    // Presence comes last, here and on the tiles: it comes and goes the most, and the other chips stay where they are.
    // The header chips, in one group: on a narrow card it goes to its own line under the title.
    const headChips = [
      lights
        ? c.all_off_button !== false
          ? offChip("light", "lights", "mdi:lightbulb", this._t("turn_lights_off"), String(lights), "mdi:power")
          : chip("light", "mdi:lightbulb", this._t("lights_on"), String(lights))
        : "",
      plugs
        ? switchable.length
          ? offChip("plug", "plugs", "mdi:power-socket-fr", this._t("turn_plugs_off"), switchText, "mdi:power-plug-off")
          : chip("plug", "mdi:power-socket-fr", this._t("plugs_on"), plugText)
        : "",
      total != null && total >= 1 ? chip("power", "mdi:flash", this._t("power_draw"), rcWatts(total, this._lang())) : "",
      solar >= 1 ? chip("solar", "mdi:solar-power", this._t("solar_production"), rcWatts(solar, this._lang())) : "",
      occupied ? chip("info", "mdi:account", this._t("rooms_occupied"), String(occupied)) : "",
    ].join("");

    const card = this.shadowRoot.querySelector("ha-card");
    // `layout: tiles` (#146): larger room tiles, the size of Home Assistant's Tile card.
    card.className = `lvl-${level}${this._tiles() ? " layout-tiles" : ""}`;
    const pill = !status ? "" : `<div class="pill" title="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></div>`;
    const hchips = headChips ? `<div class="hchips">${headChips}</div>` : "";
    if (illus) this._updateBanner(card.querySelector(".banner"));
    // In place (see rcMorph): the header keeps its nodes, the pill is fitted again.
    rcMorph(card.querySelector(".head"), illus
      ? `
      <div class="badge"><ha-icon icon="${headIcon}"></ha-icon></div>
      <div class="titles"><div class="trow"><div class="title">${rcEsc(c.title || this._t("title"))}</div>${pill}</div>${hchips}</div>
      ${rcZoomButton(this)}`
      : `
      <div class="badge"><ha-icon icon="${headIcon}"></ha-icon></div>
      <div class="title">${rcEsc(c.title || this._t("title"))}</div>
      ${hchips}
      ${pill}
      ${rcZoomButton(this)}`,
    );
    this._fitPill();

    const grouped = c.group_by === "floor" && rooms.some((x) => x.floor);
    this._roomGrid(card.querySelector(".grid"), rooms, (x, n) => {
      const s = this._roomState(x);
      const hint = s.hint ?? s.text;
      // Chips only add what the state line does not already say. `power: all`: the room's power draw in place of the
      // plugs chip when it reports one (#142), then the indicators.
      const draw = (allPower || Array.isArray(this._roomOf(x.id)?.power)) && x.watts != null && x.watts >= 1;
      const chips = [
        x.lightsOn ? chip("light", "mdi:lightbulb", this._t("lights_on"), String(x.lightsOn)) : "",
        x.plugsOn && !draw
          ? chip("plug", "mdi:power-socket-fr", this._t("plugs_on"), !allPower && x.watts != null ? rcWatts(x.watts, this._lang()) : String(x.plugsOn))
          : "",
        ...x.indicators.map((i) => `<span class="chip ${rcEsc(i.cls)}"${i.style ? ` style="${rcEsc(i.style)}"` : ""} title="${rcEsc(i.label)}"><ha-icon icon="${rcEsc(i.icon)}"></ha-icon>${i.text ? `<span>${rcEsc(i.text)}</span>` : ""}</span>`),
        draw ? chip("power", "mdi:flash", this._t("power_draw"), rcWatts(x.watts, this._lang())) : "",
        x.solar >= 1 ? chip("solar", "mdi:solar-power", this._t("solar_production"), rcWatts(x.solar, this._lang())) : "",
        x.occupied ? chip("info", "mdi:account", this._t("presence")) : "",
      ].join("");
      const readings = x.readings.length ? `<span class="rds">${x.readings.map((i) => this._readingHtml(i)).join("")}</span>` : "";
      // A floor's heading before its first room (`group_by: floor`).
      const head = grouped && (n === 0 || rooms[n - 1].floor !== x.floor) ? `<div class="floor">${rcEsc(this._floorName(x.floor))}</div>` : "";
      return `${head}
      <button class="room lvl-${s.lvl}${x.id === this._openArea ? " sel" : ""}" data-area="${rcEsc(x.id)}"
              title="${rcEsc(hint ? x.name + " — " + hint : x.name)}">
        ${x.picture ? `<span class="ic photo" style="${rcEsc(`background-image:${rcCssUrl(x.picture)}`)}"></span>` : `<span class="ic"><ha-icon icon="${rcEsc(x.icon)}"></ha-icon></span>`}
        <span class="name">${rcEsc(x.name)}</span>
        ${s.text ? `<span class="state">${rcEsc(s.text)}</span>` : x.occupied && !c.hide_quiet ? '<span class="state">&nbsp;</span>' : ""}
        ${readings}
        <span class="chips">${chips}</span>
      </button>`;
    });
  }

  // The plugs on in `rooms` that the header may turn off: those not in `locked` (#170).
  _switchablePlugs(rooms) {
    const locked = new Set(rcLockedPlugs(this._hass, this._config.locked));
    return rooms.flatMap((x) => x.plugsLit.filter((e) => !locked.has(e.id)));
  }

  // What a header chip turns off: every light, or every plug, that is on in the rooms shown. Lights go off at once;
  // plugs only once the list is confirmed, since one of them may feed a fridge, a camera or the network.
  _headAction(kind) {
    // A plug listed in `locked` (#170) stays on: the router, a fridge, a camera.
    const locked = new Set(kind === "plugs" ? rcLockedPlugs(this._hass, this._config.locked) : []);
    const on = this._rooms.flatMap((x) =>
      x[kind].filter((e) => e.st.state === "on" && !locked.has(e.id)).map((e) => ({ ...e, room: x.name })),
    );
    if (!on.length) return;
    if (kind === "plugs") this._openConfirm(on);
    else rcCall(this._hass, "homeassistant", "turn_off", { entity_id: on.map((e) => e.id) });
  }

  // Plugs `ids` of room `x` turned off from the room details: listed and confirmed like the header's plugs chip.
  // The room is looked up again: `x` is the one seen when the details were built, its power long out of date.
  _confirmPlugs(ids, x) {
    x = this._rooms?.find((r) => r.id === x.id) ?? x;
    const plugs = ids
      .map((id) => {
        const known = x.plugs.find((e) => e.id === id);
        const st = known?.st ?? this._hass.states[id];
        return st ? { id, st, watts: known?.watts ?? null, room: x.name } : null;
      })
      .filter(Boolean);
    if (plugs.length) this._openConfirm(plugs);
  }

  // In-card confirmation at the top of the card (as in ha-system-monitor-card and ha-roborock-card), drawn once:
  // updates leave it, and the focus in it, alone. OK turns off the plugs listed, nothing else.
  _openConfirm(plugs) {
    this._confirm = plugs;
    const n = plugs.length;
    const items = plugs
      .map((e) => {
        const extra = [e.room, e.watts != null ? rcWatts(e.watts, this._lang()) : ""].filter(Boolean).join(" · ");
        return `<div class="modal-item"><span>${rcEsc(this._config.names?.[e.id] || e.st.attributes.friendly_name || e.id)}</span><span>${rcEsc(extra)}</span></div>`;
      })
      .join("");
    const box = this.shadowRoot.querySelector(".confirm");
    box.innerHTML = `
      <div class="backdrop" data-action="backdrop">
        <div class="modal" role="dialog" aria-modal="true" aria-label="${rcEsc(this._t("turn_plugs_off"))}">
          <h3>${rcEsc(this._t("turn_plugs_off"))}</h3>
          <div class="hint">${rcEsc(this._tn("confirm_plugs", n))}</div>
          <div class="modal-list">${items}</div>
          <div class="modal-actions">
            <button type="button" class="act cancel" data-action="cancel">${rcEsc(this._t("cancel"))}</button>
            <button type="button" class="act primary" data-action="ok">${rcEsc(this._t("turn_off"))}</button>
          </div>
        </div>
      </div>`;
    box.hidden = false;
    window.addEventListener("keydown", this._onKey);
    box.querySelector(".primary")?.focus({ preventScroll: true });
  }

  // #147: the lights of room `area`, each with its switch and what it supports — brightness, white tone (warm to
  // cold), colours —, in the popup at the top of the card. Drawn once; kept up to date by _syncLights.
  _openLights(area) {
    const x = this._rooms?.find((r) => r.id === area);
    if (!x?.lights.length) return;
    if (this._confirm) this._closeConfirm();
    this._lightsArea = area;
    const box = this.shadowRoot.querySelector(".confirm");
    const title = this._t("lights_of", { name: x.name });
    box.innerHTML = `
      <div class="backdrop" data-action="backdrop">
        <div class="modal lights" role="dialog" aria-modal="true" aria-label="${rcEsc(title)}">
          <h3><span>${rcEsc(title)}</span><button type="button" class="x" data-action="close" title="${rcEsc(this._t("close"))}" aria-label="${rcEsc(this._t("close"))}"><ha-icon icon="mdi:close"></ha-icon></button></h3>
          <div class="modal-list">${x.lights.map((e) => this._lightRow(e.id)).join("")}</div>
        </div>
      </div>`;
    box.hidden = false;
    window.addEventListener("keydown", this._onKey);
  }

  _lightRow(id) {
    const st = this._hass.states[id];
    if (!st) return "";
    const a = st.attributes;
    const on = st.state === "on";
    const modes = a.supported_color_modes || [];
    const dim = id.startsWith("light.") && modes.some((m) => m !== "onoff");
    const ct = modes.includes("color_temp");
    const color = modes.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m));
    const name = this._config.names?.[id] || a.friendly_name || id;
    const pct = on && a.brightness != null ? Math.round((a.brightness / 255) * 100) : 0;
    const kMin = Number(a.min_color_temp_kelvin) || 2000;
    const kMax = Number(a.max_color_temp_kelvin) || 6500;
    const k = Number(a.color_temp_kelvin) || Math.round((kMin + kMax) / 2);
    const swatch = ([h, sat]) => `<button type="button" class="sw" data-action="lt-color" data-id="${rcEsc(id)}" data-hs="${h},${sat}" style="background:hsl(${h} ${sat}% ${100 - sat / 2}%)" aria-label="${rcEsc(this._t("color"))} ${h}°"></button>`;
    return `<div class="lt${on ? " on" : ""}" data-id="${rcEsc(id)}">
      <div class="lt-top"><button type="button" class="lt-name" data-action="lt-more" data-id="${rcEsc(id)}"><ha-icon icon="mdi:lightbulb${on ? "" : "-outline"}"></ha-icon><span>${rcEsc(name)}</span></button>
        <button type="button" class="tog" role="switch" aria-checked="${on}" aria-label="${rcEsc(name)}" data-action="lt-toggle" data-id="${rcEsc(id)}"></button></div>
      ${dim ? `<label class="lt-sl br"><span>${rcEsc(this._t("brightness"))}</span><input type="range" min="1" max="100" value="${pct || 1}" data-k="br" data-id="${rcEsc(id)}"><b>${on ? `${pct} %` : ""}</b></label>` : ""}
      ${ct ? `<label class="lt-sl ct"><span>${rcEsc(this._t("white_tone"))}</span><input type="range" min="${kMin}" max="${kMax}" step="50" value="${k}" data-k="ct" data-id="${rcEsc(id)}"><b></b></label>` : ""}
      ${color ? `<div class="sws">${[[30, 60], [0, 0], [0, 75], [120, 65], [210, 75], [280, 65]].map(swatch).join("")}</div>` : ""}
    </div>`;
  }

  _lightInput(el) {
    const id = el?.dataset?.id;
    if (!id || !el.dataset.k) return;
    const v = Number(el.value);
    if (el.dataset.k === "br") rcCall(this._hass, "light", "turn_on", { entity_id: id, brightness_pct: v });
    else if (el.dataset.k === "ct") rcCall(this._hass, "light", "turn_on", { entity_id: id, color_temp_kelvin: v });
  }

  // The open lights popup follows the lights' states, but not a slider being dragged.
  _syncLights() {
    const box = this.shadowRoot?.querySelector(".confirm");
    for (const row of box?.querySelectorAll(".lt") || []) {
      const st = this._hass.states[row.dataset.id];
      if (!st) continue;
      const on = st.state === "on";
      row.classList.toggle("on", on);
      row.querySelector(".tog")?.setAttribute("aria-checked", String(on));
      row.querySelector(".lt-name ha-icon")?.setAttribute("icon", `mdi:lightbulb${on ? "" : "-outline"}`);
      const br = row.querySelector('input[data-k="br"]');
      const pct = on && st.attributes.brightness != null ? Math.round((st.attributes.brightness / 255) * 100) : 0;
      if (br && !br.matches(":active, :focus")) br.value = String(pct || 1);
      const out = row.querySelector(".lt-sl.br b");
      if (out) out.textContent = on ? `${pct} %` : "";
      const ct = row.querySelector('input[data-k="ct"]');
      if (ct && st.attributes.color_temp_kelvin && !ct.matches(":active, :focus")) ct.value = String(st.attributes.color_temp_kelvin);
    }
  }

  _closeConfirm() {
    this._lightsArea = null;
    this._confirm = null;
    this._closedAt = Date.now();
    window.removeEventListener("keydown", this._onKey);
    const box = this.shadowRoot?.querySelector(".confirm");
    if (box) {
      box.hidden = true;
      box.innerHTML = "";
    }
  }

  _justClosed() {
    return this._closedAt != null && Date.now() - this._closedAt < RO_CLOSED_GUARD_MS;
  }

  // rcRoomsPanel hooks: the tiles shown, the room details dropped on fold, and the confirmation closed by an outside
  // click (as Cancel) before the open room folds back.
  _shownRooms() {
    return this._rooms;
  }

  _clearPanel() {
    this._details = [];
  }

  _beforeFold() {
    if (this._confirm || this._lightsArea) this._closeConfirm();
  }

  // Details of the open room: its room-sensors, room-lights and room-switch cards (same bundle, always defined; a room
  // only exists with at least one entity, so at least one of them is shown).
  _fillPanel() {
    const x = this._rooms.find((r) => r.id === this._openArea);
    const panel = this.shadowRoot.querySelector(".panel");
    panel.hidden = false;
    this._panelHead();
    const temperatures = this._config.individual_temperatures
      ? x.readings.filter((i) => i.kind === "temperature").map(({ id, name }) => ({ entity: id, name }))
      : [];
    const key = JSON.stringify([x.id, x.sensors.length, x.presence.length, x.lights.length, x.plugs.length, x.plugGroups.length, temperatures]);
    if (this._panelArea === key) return;
    this._panelArea = key;
    panel.innerHTML = "";
    this._details = [];

    // Each details card gets the room's `include` items it shows, as the tiles count them.
    const has = (kind) => new Set(x[kind].map((e) => e.id));
    const inc = (...kinds) => {
      const ids = new Set(kinds.flatMap((k) => [...has(k)]));
      const list = rcIncludesOf(this._included || new Map(), x.id, (id) => ids.has(id) || (kinds.includes("plugs") && !!rcSwitchMembers(this._hass, id) && !rcMatchLight(this._hass, id)));
      return list.length ? { include: list } : {};
    };
    // `details: room` (#142): the room's Room card instead, every section of it, with every `include` item of the room
    // (a cover, a climate or a reading included from elsewhere too, #168: the Room card sorts them into its sections).
    // A room with no sensors, lights nor plugs (covers, climate or readings only, #168) gets its Room card too, which
    // shows them.
    const bare = !x.sensors.length && !x.presence.length && !x.lights.length && !x.plugs.length && !x.plugGroups.length;
    const all = rcIncludesOf(this._included || new Map(), x.id);
    // The Room card shows the room's own indicators (#195) and power sensors (#197) too.
    const o = this._roomOf(x.id) || {};
    const own = Object.fromEntries(["indicators", "power", "solar"].filter((k) => o[k] != null).map((k) => [k, o[k]]));
    const parts =
      (this._config.details === "room" || bare) && customElements.get("room-card")
        ? [["room-card", 1, { illustration: false, presence: this._config.presence, ...own, ...(all.length ? { include: all } : {}) }]]
        : [
            ["room-sensors-card", x.sensors.length + x.presence.length, { title: this._t("sensors"), presence: this._config.presence, outdoor: x.outdoor, ...inc("sensors", "presence") }],
            ["room-lights-card", x.lights.length, { title: this._t("lights"), ...inc("lights") }],
            ["room-switch-card", x.plugs.length + x.plugGroups.length, { title: this._t("plugs"), all_off_button: this._config.plugs_off_button === true, ...inc("plugs") }],
          ];
    if (temperatures.length) {
      parts.push(["room-environment-card", temperatures.length, { layout: "tiles", entities: temperatures, show_history: false }]);
    }
    for (const [tag, count, extra] of parts) {
      if (!count || !customElements.get(tag)) continue;
      const el = document.createElement(tag);
      el.setConfig({
        type: `custom:${tag}`,
        area: x.id,
        exclude: [...(this._config.exclude || []), ...rcIncludedElsewhere(this._included || new Map(), x.id)],
        illustration: false,
        ...(this._config.animations === false ? { animations: false } : {}),
        ...(this._config.names ? { names: this._config.names } : {}),
        ...(this._config.language ? { language: this._config.language } : {}),
        ...(rcLockedIds(this._config.locked).length && /^room-(switch-)?card$/.test(tag) ? { locked: rcLockedIds(this._config.locked) } : {}),
        ...extra,
      });
      // The Plugs card's all-off pill goes through the same confirmation as the header's plugs chip.
      if (tag === "room-switch-card") el._confirmOff = (ids) => this._confirmPlugs(ids, x);
      el.hass = this._hass;
      panel.appendChild(el);
      this._details.push(el);
    }
  }

  static styles = `${RC_ZOOM_STYLES}${RC_ROOM_GRID_STYLES}${RC_CHIP_STYLES}
      ha-card { container-type: inline-size; position: relative; }
      /* #142: the room's readings under its state, the power draw and the indicators among the chips, the floors' headings. */
      .room { grid-template-areas: "ic name" "ic state" "ic rds" "chips chips"; }
      .rds { grid-area: rds; display: flex; flex-wrap: wrap; gap: 0 8px; font-size: 11px; line-height: 1.3; color: var(--secondary-text-color); }
      .rd { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .rd ha-icon { --mdc-icon-size: 12px; }
      .rd small { font-size: 10px; }
      .rd.s-warn { color: var(--rc-warn); } .rd.s-alert { color: var(--rc-alert); } .rd.cold { color: var(--rc-info); }
      .chip.power { --k: var(--rc-plug); }
      .chip.solar { --k: var(--rc-light); }
      .chip.heat, .chip.unlock { --k: var(--rc-warn); }
      .chip.cool, .chip.cover { --k: var(--rc-info); }
      .chip.media { --k: var(--rc-media, #9c6ade); }
      .chip.run { --k: var(--rc-ok); }
      .chip.alert { --k: var(--rc-alert); }
      .chip.custom { --k: var(--ind, var(--rc-idle)); }
      /* #146: on the grey tiles, the warm colours' text (amber state, light and heating chips) darkened toward the text
         colour (lightened in a dark theme): readable, same hue; the icons keep their colour. */
      .room.lvl-warn .state, .rd.s-warn { color: color-mix(in srgb, var(--rc-warn) 62%, var(--primary-text-color, #212121)); }
      .room :is(.chip.light, .chip.solar, .chip.warn, .chip.heat, .chip.unlock) { color: color-mix(in srgb, var(--k) 62%, var(--primary-text-color, #212121)); }
      .room :is(.chip.light, .chip.solar, .chip.warn, .chip.heat, .chip.unlock) ha-icon { color: var(--k); }
      .rd.s-warn ha-icon { color: var(--rc-warn); }
      .floor { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; margin-top: 6px; font-size: 12px; font-weight: 500;
               color: var(--secondary-text-color); }
      .floor:first-child { margin-top: 0; }
      .floor::after { content: ""; flex: 1; border-top: 1px solid var(--divider-color, rgba(127,127,127,.25)); }
      ha-card.lvl-ok    { --c: var(--rc-ok); }
      ha-card.lvl-warn  { --c: var(--rc-warn); }

      .confirm[hidden] { display: none; }
      ha-card:has(> .confirm:not([hidden])) { min-height: 220px; }
      .backdrop { position: absolute; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: flex-start; justify-content: center;
                  padding-top: 12px; box-sizing: border-box; z-index: 9; border-radius: inherit; }
      .modal { background: var(--card-background-color, #1c1c1c); color: var(--primary-text-color); width: min(92%, 340px); max-height: calc(100% - 24px);
               box-sizing: border-box; border-radius: 14px; padding: 16px; box-shadow: 0 8px 30px rgba(0,0,0,.4);
               display: flex; flex-direction: column; gap: 10px; }
      .modal h3 { margin: 0; font-size: 16px; font-weight: 500; }
      .modal .hint { font-size: 13px; color: var(--secondary-text-color); }
      .modal-list { display: flex; flex-direction: column; gap: 4px; overflow: auto; min-height: 0; }
      .modal-item { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; }
      .modal-item span:first-child { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .modal-item span:last-child { flex: none; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 2px; }
      /* #147: the lights popup: a row per light, its switch, sliders and colours. */
      .modal.lights { gap: 4px; }
      .modal.lights h3 { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .modal.lights h3 span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .modal .x { all: unset; cursor: pointer; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--secondary-text-color); }
      .modal .x:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
      .lt { padding: 8px 0; border-top: 1px solid var(--divider-color, rgba(127,127,127,.2)); display: flex; flex-direction: column; gap: 6px; }
      .lt-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .lt-name { all: unset; cursor: pointer; display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 14px; font-weight: 500; }
      .lt-name span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .lt-name ha-icon { --mdc-icon-size: 18px; color: var(--rc-idle); flex: none; }
      .lt.on .lt-name ha-icon { color: var(--rc-light); }
      .tog { all: unset; cursor: pointer; flex: none; width: 34px; height: 20px; border-radius: 10px; position: relative;
             background: color-mix(in srgb, var(--rc-idle) 45%, transparent); transition: background .2s; }
      .tog::after { content: ""; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: left .2s; }
      .tog[aria-checked="true"] { background: var(--rc-light); }
      .tog[aria-checked="true"]::after { left: 16px; }
      .tog:focus-visible, .lt-name:focus-visible, .modal .x:focus-visible, .sw:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
      .lt-sl { display: grid; grid-template-columns: 74px minmax(0, 1fr) 40px; align-items: center; gap: 8px; font-size: 12px; color: var(--secondary-text-color); }
      .lt-sl b { font-weight: 500; text-align: right; font-variant-numeric: tabular-nums; }
      .lt-sl input { -webkit-appearance: none; appearance: none; width: 100%; height: 8px; margin: 0; border-radius: 4px; cursor: pointer;
                     background: linear-gradient(90deg, color-mix(in srgb, var(--rc-light) 18%, transparent), var(--rc-light)); }
      .lt-sl.ct input { background: linear-gradient(90deg, #ffa94d, #fff1dc, #a9d4ff); }
      .lt-sl input::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #fff;
                                           box-shadow: 0 0 0 1px rgba(0,0,0,.25), 0 1px 3px rgba(0,0,0,.3); }
      .lt-sl input::-moz-range-thumb { width: 18px; height: 18px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.25), 0 1px 3px rgba(0,0,0,.3); }
      .lt-sl input:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
      ha-card:has(> .confirm:not([hidden]) .modal.lights) { min-height: 340px; }
      .sws { display: flex; gap: 8px; padding-left: 82px; }
      .sw { all: unset; cursor: pointer; width: 22px; height: 22px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.18); }
      /* No filled button (ha-* charter): an outline on a see-through face (1 px less padding, same size); the
         confirmation's button with an accent outline. */
      .modal button.act { box-sizing: border-box; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); border-radius: 18px;
                          padding: 7px 13px; font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; background: transparent;
                          color: var(--primary-text-color); }
      .modal button.act:hover { background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, transparent); border-color: color-mix(in srgb, var(--primary-color, #03a9f4) 40%, transparent); }
      .modal button.primary { border-color: color-mix(in srgb, var(--primary-color, #03a9f4) 60%, transparent); color: color-mix(in srgb, var(--primary-color, #03a9f4) 40%, var(--primary-text-color, #212121)); }
      .modal button.act:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }

      .room { --t: var(--rc-idle); }
      .room.lvl-warn  { --t: var(--rc-warn); }
      .room.lvl-info  { --t: var(--rc-info); }
      .room.lvl-info .state { color: var(--secondary-text-color); }
      .chips { gap: 3px; margin-top: 4px; }

      /* layout: tiles (#146) — the room tiles at the size of Home Assistant's Tile card: 40 px badge, name 14 px, state,
         readings and chips 12 px. Two rooms per row up to 560 px (a phone, a narrow column), one up to 340 px (a small
         phone), whatever \`columns\` says: the name, the readings and the chips keep their room. */
      .layout-tiles .grid { gap: 8px; }
      .layout-tiles .room { grid-template-columns: 40px minmax(0, 1fr); column-gap: 10px; min-height: 56px; padding: 8px 10px 8px 8px; }
      .layout-tiles .room .ic { width: 40px; height: 40px; }
      .layout-tiles .room .ic ha-icon { --mdc-icon-size: 24px; }
      .layout-tiles .room .name { font-size: 14px; line-height: 1.25; }
      .layout-tiles .room .state { font-size: 12px; line-height: 1.25; }
      .layout-tiles .rds { font-size: 12px; line-height: 1.35; gap: 0 10px; }
      .layout-tiles .rd ha-icon { --mdc-icon-size: 14px; }
      .layout-tiles .rd small { font-size: 11px; }
      .layout-tiles .chips { gap: 4px; margin-top: 6px; }
      .layout-tiles .room .chip { height: 22px; padding: 0 7px; font-size: 12px; }
      .layout-tiles .room .chip ha-icon { --mdc-icon-size: 14px; }
      .layout-tiles .room .chip:not(:has(span)) { width: 22px; padding: 0; }
      @container (max-width: 560px) { .layout-tiles .grid.grid:not(.one) { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @container (max-width: 340px) { .layout-tiles .grid.grid.grid { grid-template-columns: minmax(0, 1fr); } }

      .panel > * + * { border-top: 1px solid var(--divider-color, rgba(127,127,127,.15)); }

      @media (prefers-reduced-motion: reduce) { .room .ic { animation: none; } }
    `;
}
