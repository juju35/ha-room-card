// ── The overview's noise view (`view: noise`) ────────────────────────────────
// Every room with a noise sensor, one row each: the last 24 hours as a band of 24 hours, each coloured by its loudest
// moment, and the noise now. In the rooms people sleep in, the hours of the night have the night's limit.
import { RE_NIGHT_STYLES, reIsMorning, reNight, reNightLimit, reNightSpan, reNoiseHours, reNoiseItem, reNoiseLimits, reNoiseStats, reShowsNight } from "./night.js";
import { RoomEnvironmentOverviewCard } from "./overview-card.js";
import { RE_RANK } from "./sensor-kinds.js";

RoomEnvironmentOverviewCard.styles += RE_NIGHT_STYLES;

Object.assign(RoomEnvironmentOverviewCard.prototype, {
  // The rooms with a noise sensor, with their hours and their night's peaks once the recorder has answered.
  _noiseRooms() {
    const c = this._config;
    const now = Date.now();
    const span = reNightSpan(now, c);
    const limit = reNightLimit(c);
    const overrides = Object.fromEntries((c.rooms || []).map((x) => [x.area, x]));
    const rooms = (this._everyRoom || []).flatMap((x) => {
      const room = { name: x.name, thresholds: this._roomThresholds(overrides[x.id]) };
      const item = reNoiseItem(x.items, room);
      return item ? [{ ...x, item, room, sleeps: reShowsNight({}, this._hass.areas?.[x.id]) }] : [];
    });
    if (!rooms.length || !this._hass.callWS) return { rooms, at: 0 };
    // From the start of the last night, or of the 24 hours: by the hour, so that the question stays the same for a while
    const from = Math.floor(Math.min(span.start, now - 864e5) / 36e5) * 36e5;
    const stats = reNoiseStats(this._hass, rooms.map((x) => x.item.id), from, null, 300000);
    this._drawAfter(stats.wait);
    // Worked out once per answer, not at every state change of the house
    const read = rcMemo((this._memo ||= {}), "noise", [stats.points, c, rooms.map((x) => x.item.id).join()], () =>
      Object.fromEntries(
        rooms.map((x) => {
          const points = stats.points?.[x.item.id];
          return [x.id, { hours: reNoiseHours(points, stats.at || now, reNoiseLimits(x.item.unit, x.room), x.sleeps && { ...span, limit }), peaks: (x.sleeps && reNight(points, span, limit)?.peaks) || [] }];
        }),
      ),
    );
    return { rooms: rooms.map((x) => ({ ...x, ...read[x.id] })), at: stats.at, morning: reIsMorning(now, span) };
  },

  _drawNoise() {
    const c = this._config;
    const { rooms, at, morning } = this._noiseRooms();
    const flagged = (x) => RE_RANK[x.item.sev] >= RE_RANK.warn || (morning && x.peaks.length > 0);
    if (c.sort === "state") rooms.sort((a, b) => flagged(b) - flagged(a));
    if (!this._changed(["noise", at, morning, rooms.map((x) => [x.id, x.name, x.icon, x.item.id, x.item.value, x.item.sev, x.item.word, x.hours, x.peaks])])) return;
    const check = rooms.filter(flagged);
    if (this._hide(c.hide_when_clear && rooms.length > 0 && !check.length)) return;

    // The wall sensor: the loudest reading that needs a look, else the night's loudest peak, else the noisiest room now
    const loud = [...rooms].sort((a, b) => b.item.num - a.item.num)[0];
    const peak = morning && rooms.flatMap((x) => x.peaks).sort((a, b) => b.max - a.max)[0];
    const db = (v) => this._formatNumber(v, 0, loud?.item.unit || "dB");
    const now = loud && RE_RANK[loud.item.sev] >= RE_RANK.warn;
    this._noiseScene = !loud
      ? { tone: "ok", fx: "", top: "—", bottom: "" }
      : peak && !now
        ? { tone: "warn", fx: "", top: db(peak.max), bottom: this._t("night") }
        : { tone: loud.item.sev, fx: "", top: db(loud.item.num), bottom: loud.item.word };

    const words = this._words("noise");
    const illus = this._illustrated();
    // Coming from the climate view (the editor): another body
    if (!this.shadowRoot.querySelector(".nz")) this.shadowRoot.innerHTML = "";
    if (this._shellOnce(RoomEnvironmentOverviewCard.styles, '<div class="nz"></div>'))
      this.shadowRoot.querySelector(".nz")?.addEventListener("click", (ev) => {
        const row = ev.target.closest(".nz-r");
        if (row) rcMoreInfo(this, row.dataset.id);
      });
    const card = this.shadowRoot.querySelector("ha-card");
    const level = check.length ? (now ? loud.item.sev : "warn") : "ok";
    card.className = `lvl-${level}`;
    const status = !rooms.length ? this._t("no_noise") : check.length ? this._t(check.length > 1 ? "check_many" : "check_one", { n: check.length > 1 ? check.length : check[0].name }) : words[2];
    const badge = `<div class="badge"><ha-icon icon="mdi:volume-high"></ha-icon></div>`;
    const title = `<div class="title">${rcEsc(c.title || this._t("k_noise"))}</div>`;
    const pill = `<div class="pill" title="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></div>`;
    if (illus) this._updateBanner(card.querySelector(".banner"));
    rcMorph(card.querySelector(".head"), illus ? `${badge}<div class="titles"><div class="trow">${title}${pill}</div></div>` : `${badge}${title}${pill}`);
    this._fitPill();

    const start = rooms[0]?.hours?.start;
    const rows = rooms
      .map((x) => {
        const sev = flagged(x) || x.peaks.length ? (RE_RANK[x.item.sev] >= RE_RANK.warn ? x.item.sev : "warn") : "ok";
        const text = x.peaks.length ? this._tn("peak", x.peaks.length) : x.item.word;
        const cells = (x.hours?.cells || Array(24).fill(null)).map((q) => (q == null ? "<i></i>" : `<i class="q${q}"></i>`)).join("");
        return `<button class="nz-r s-${sev}" data-id="${rcEsc(x.item.id)}" title="${rcEsc(x.name)} — ${rcEsc(x.item.state)}">
          <span class="ic"><ha-icon icon="${rcEsc(x.icon)}"></ha-icon></span>
          <span class="nm"><span>${rcEsc(x.name)}</span><small>${rcEsc(text)}</small></span>
          <span class="nz-b" aria-hidden="true">${cells}</span><span class="db">${rcEsc(x.item.value)}</span></button>`;
      })
      .join("");
    const marks = start ? [0, 6, 12, 18].map((h) => `<span style="left:${(h * 100) / 24}%">${rcEsc(this._clock(start + h * 36e5))}</span>`).join("") : "";
    rcMorph(
      card.querySelector(".nz"),
      rooms.length
        ? `<div class="nz-h"><b>${rcEsc(this._t("last_24h"))}</b><span class="nz-l">${[[0, 2], [2, 3], [3, 4]].map(([q, b]) => `<span><i class="q${q}"></i>${rcEsc(words[b].toLowerCase())}</span>`).join("")}</span></div>${rows}<div class="nz-x"><span class="night-x">${marks}</span></div>`
        : `<div class="empty">${rcEsc(this._t("no_noise"))}</div>`,
    );
  },
});
