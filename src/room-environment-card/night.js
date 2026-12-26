// ── Noise: last night and the last 24 hours ──────────────────────────────────
// Read from the recorder's 5-minute statistics (kept ten days). The last night runs from `night_from` to `night_to`, with a
// limit of its own (`night_threshold`): what is quiet in the day wakes a sleeper. Pure functions here, the cards draw them.
import { RE_KINDS } from "./sensor-kinds.js";
import { reCustom, reOutdoorInfo, reScale } from "./appliance-sensors.js";

export const RE_NIGHT_ROOMS = ["bedroom", "kids", "nursery", "teen", "guest"];
export const RE_NIGHT_DEFAULTS = { night_from: "22:30", night_to: "07:00", night_threshold: 45 };
const RE_SLOT = 15 * 60000;
const RE_HOUR = 3600000;
// The last 5 minutes of the night are in the statistics a little after its end.
const RE_NIGHT_LAG = 10 * 60000;
// The header speaks of the night for the morning only, its section stays until the next night.
const RE_MORNING = 5 * RE_HOUR;
// From here above the night's limit, very noisy; from here under a limit, no longer the quietest shade.
const RE_NIGHT_LOUD = 10;

// "22:30", "22:30:00" (Home Assistant's time picker) or the minutes YAML makes of it, as minutes of the day.
export const reMinutes = (v, fallback) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(v ?? ""));
  const n = m ? Number(m[1]) * 60 + Number(m[2]) : typeof v === "number" ? v : Number.NaN;
  return n >= 0 && n < 1440 ? n : fallback;
};
const reAtMinutes = (day, minutes) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minutes / 60), minutes % 60).getTime();

// The last night that is over: { start, end }.
export const reNightSpan = (now, config) => {
  const from = reMinutes(config.night_from, 1350);
  const to = reMinutes(config.night_to, 420);
  const day = new Date(now);
  if (reAtMinutes(day, to) + RE_NIGHT_LAG > now) day.setDate(day.getDate() - 1);
  const end = reAtMinutes(day, to);
  if (from >= to) day.setDate(day.getDate() - 1);
  return { start: reAtMinutes(day, from), end };
};
export const reNightLimit = (config) => {
  const n = Number(config.night_threshold);
  return Number.isFinite(n) && n > 0 ? n : RE_NIGHT_DEFAULTS.night_threshold;
};
export const reIsMorning = (now, span) => now >= span.end && now < span.end + RE_MORNING;

// The rooms whose last night is shown: `show_night`, else the rooms people sleep in.
export const reShowsNight = (config, area) => (typeof config.show_night === "boolean" ? config.show_night : RE_NIGHT_ROOMS.includes(rcRoomType(config, area)));

// 0 quiet, 1 less so, 2 noisy, 3 very noisy.
export const reNoiseLevel = (v, warn, alert, soft) => (v >= alert ? 3 : v >= warn ? 2 : v >= warn - soft ? 1 : 0);

// The night by quarters of an hour: { avg, quiet (% of the time), slots: [level, height %], peaks: the loudest first }; null
// when the recorder has less than an hour of it.
export const reNight = (points, span, limit) => {
  const count = Math.ceil((span.end - span.start) / RE_SLOT);
  const slots = Array.from({ length: count }, () => null);
  let sum = 0;
  let n = 0;
  for (const p of points || []) {
    const i = Math.floor((p.t - span.start) / RE_SLOT);
    if (i < 0 || i >= count) continue;
    sum += p.mean;
    n++;
    slots[i] = Math.max(slots[i] ?? 0, p.max);
  }
  const read = slots.filter((v) => v != null);
  if (read.length < 4) return null;
  const peaks = [];
  slots.forEach((v, i) => {
    if (v == null || v < limit) return;
    const last = peaks.at(-1);
    if (last && last.next === i) {
      last.next++;
      last.max = Math.max(last.max, v);
    } else peaks.push({ t: span.start + i * RE_SLOT, i, next: i + 1, max: v });
  });
  const lo = Math.min(...read);
  const top = Math.max(limit + RE_NIGHT_LOUD, ...read);
  return {
    ...span,
    avg: sum / n,
    quiet: Math.round((100 * read.filter((v) => v < limit).length) / read.length),
    slots: slots.map((v) => (v == null ? null : [reNoiseLevel(v, limit, limit + RE_NIGHT_LOUD, 10), Math.round(12 + (88 * (v - lo)) / (top - lo || 1))])),
    peaks: peaks.map((p) => ({ t: p.t, minutes: (p.next - p.i) * 15, max: p.max, loud: p.max >= limit + RE_NIGHT_LOUD })).sort((a, b) => b.max - a.max || a.t - b.t),
  };
};

// The hours under the bars: both ends, and whole hours in between, [time, % from the left].
export const reNightMarks = ({ start, end }) => {
  const step = Math.max(1, Math.round((end - start) / RE_HOUR / 4)) * RE_HOUR;
  const first = new Date(start);
  first.setMinutes(0, 0, 0);
  const out = [start];
  for (let t = first.getTime() + step; t < end - step * 0.6; t += step) if (t > start + step * 0.6) out.push(t);
  return [...out, end].map((t) => [t, Math.round((1000 * (t - start)) / (end - start)) / 10]);
};

// The 24 hours up to `now`, one level per hour (null: nothing recorded): the loudest moment of each, against the room's
// limits, the night's in a room people sleep in.
export const reNoiseHours = (points, now, { warn, alert }, night = null) => {
  const last = new Date(now);
  last.setMinutes(0, 0, 0);
  const start = last.getTime() - 23 * RE_HOUR;
  const cells = Array.from({ length: 24 }, () => null);
  for (const p of points || []) {
    const i = Math.floor((p.t - start) / RE_HOUR);
    if (i < 0 || i > 23) continue;
    const asleep = night && p.t >= night.start && p.t < night.end;
    const level = asleep ? reNoiseLevel(p.max, night.limit, night.limit + RE_NIGHT_LOUD, 10) : reNoiseLevel(p.max, warn, alert, 20);
    cells[i] = Math.max(cells[i] ?? 0, level);
  }
  return { start, cells };
};
export const reNoiseLimits = (unit, room) => {
  const { scale } = reScale("noise", unit, reCustom("noise", room));
  return { warn: scale[2] ?? RE_KINDS.noise.scale[2], alert: scale[3] ?? RE_KINDS.noise.scale[3] };
};
// The noise reading of a room whose sensor is not the street's (outdoor areas: information only).
export const reNoiseItem = (items, room) => (reOutdoorInfo("noise", room) ? undefined : items.find((i) => i.kind === "noise" && i.num != null));

// { sensor: [{ t, mean, max }] } between two instants. The answers stay for the next card asking the same thing: Home
// Assistant builds the cards again at every change of view, and a section coming in late would move the page.
const RE_NOISE_CACHE = new Map();
// The last answer up to now of the same sensors: the question moves on every hour, what it knew stays drawn meanwhile.
const RE_NOISE_LAST = new Map();
export const reNoiseStats = (hass, ids, start, end, ttl) => {
  const key = `${ids.join(",")}|${start}|${end ?? ""}`;
  const hit = RE_NOISE_CACHE.get(key);
  if (hit && Date.now() < hit.until) return hit;
  // Kept while the next answer is on its way
  const known = hit ?? (end ? null : RE_NOISE_LAST.get(ids.join(",")));
  const entry = { until: Date.now() + ttl, points: known?.points ?? null, at: known?.at ?? 0, wait: null };
  if (RE_NOISE_CACHE.size > 40) RE_NOISE_CACHE.delete(RE_NOISE_CACHE.keys().next().value);
  RE_NOISE_CACHE.set(key, entry);
  entry.wait = Promise.resolve(
    hass.callWS({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), ...(end ? { end_time: new Date(end).toISOString() } : {}), statistic_ids: ids, period: "5minute", types: ["mean", "max"] }),
  )
    .then((r) => {
      const read = (p) => ({ t: typeof p.start === "number" ? p.start : Date.parse(p.start), mean: p.mean ?? p.max, max: p.max ?? p.mean });
      entry.points = Object.fromEntries(ids.map((id) => [id, (r?.[id] || []).map(read).filter((p) => Number.isFinite(p.t) && Number.isFinite(p.max))]));
      entry.at = Date.now();
      if (!end) RE_NOISE_LAST.set(ids.join(","), entry);
    })
    .catch(() => {
      entry.until = Date.now() + 60000;
    })
    .finally(() => {
      entry.wait = null;
    });
  return entry;
};

export const RE_NIGHT_STYLES = `
    .q0 { --n: color-mix(in srgb, var(--rc-info) 28%, transparent); }
    .q1 { --n: color-mix(in srgb, var(--rc-info) 58%, transparent); }
    .q2 { --n: var(--rc-warn); }
    .q3 { --n: var(--rc-alert); }
    .ngt { margin-top: 6px; border-radius: 10px; background: var(--secondary-background-color, transparent); }
    .night-h { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 9px; width: 100%; min-height: 44px; padding: 6px 10px 6px 8px;
               cursor: pointer; border-radius: 10px; }
    .night-h:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
    .night-h .ic { --t: var(--rc-ok); flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
                   color: var(--t); background: color-mix(in srgb, var(--t) 16%, transparent); --mdc-icon-size: 16px; }
    .ngt.peaks .night-h .ic { --t: var(--rc-warn); }
    .night-h .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .night-h .name { font-size: 12px; font-weight: 500; color: var(--primary-text-color); }
    .night-h .state { font-size: 11px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
    .night-h .chev { flex: none; --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .night-b { padding: 4px 10px 8px; }
    .night-bars { display: flex; align-items: flex-end; gap: 2px; height: 38px; }
    .night-bars i { flex: 1; min-width: 0; border-radius: 2px 2px 1px 1px; background: var(--n, transparent); }
    .night-x { position: relative; height: 12px; margin-top: 4px; line-height: 12px; font-size: 10px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
    .night-x span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    .night-x span:first-child { transform: none; } .night-x span:last-child { transform: translateX(-100%); }
    .pk { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; align-items: center; gap: 0 10px; padding: 7px 0; font-size: 12px; font-variant-numeric: tabular-nums; }
    .pk + .pk { border-top: 1px solid var(--divider-color, rgba(127, 127, 127, .2)); }
    .night-x + .pk { margin-top: 4px; }
    .pk b { font-weight: 600; }
    .pk .bar { display: block; height: 4px; border-radius: 2px; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .pk .bar > span { display: block; height: 100%; border-radius: inherit; background: var(--n); }
    .pk small { display: block; margin-top: 3px; font-size: 11px; color: var(--secondary-text-color); }
    .pk .db { color: color-mix(in srgb, var(--n) 72%, var(--primary-text-color)); }
`;
