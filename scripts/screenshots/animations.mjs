// Records the animated states into screenshots/*.gif (needs ffmpeg).
// Usage: npm install && npm run build && node scripts/screenshots/animations.mjs
// CSS animations are paused and stepped frame by frame — each one by a fraction of its own cycle, so every GIF
// loops cleanly whatever the machine's speed; the brightness drag is driven step by step with real pointer events.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cardClip, iconsFor, launch, mountCard, openPage, root } from "./harness.mjs";

const FPS = 20;
const WIDTH = 460;

const frameName = (i) => `f${String(i).padStart(3, "0")}.png`;

// Every decoded frame (RGBA) and its timing, as ffmpeg's per-frame MD5 list: equal lists, same animation.
const decodedFrames = (file) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-"], { encoding: "utf8" })
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .join("\n");

// A deterministic GIF: frames stepped in paused animations (never the clock), the palette computed from those frames
// only, ordered (Bayer) dithering, bit-exact muxing. The file in place is only replaced when its decoded frames differ:
// GIF bytes can still vary with the ffmpeg build, and an unchanged animation must not show up as a change to commit.
const encode = (dir, out) => {
  const gif = join(dir, "out.gif");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "f%03d.png"),
    "-vf", `scale=${WIDTH + 32}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
    "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", "0", gif,
  ]);
  const target = `${root}${out}`;
  const same = existsSync(target) && decodedFrames(target) === decodedFrames(gif);
  if (!same) copyFileSync(gif, target);
  console.log(`${out}${same ? " (unchanged)" : ""}`);
};

// Steps every CSS animation of the page to `frac` of its own cycle: a GIF of one cycle loops seamlessly even when
// the card mixes periods (the 1.5 s blink and the 1.6 s badge pulse drift apart in real time).
// Collected from the document and every shadow root: a root's getAnimations() includes the animations of ::before /
// ::after, which Element.getAnimations() leaves out (they kept running during the capture).
const step = (page, frac) =>
  page.evaluate((f) => {
    const anims = new Set();
    const walk = (root) => {
      for (const a of root.getAnimations()) anims.add(a);
      for (const el of root.querySelectorAll("*")) if (el.shadowRoot) walk(el.shadowRoot);
    };
    walk(document);
    for (const a of anims) {
      a.pause();
      const d = a.effect.getComputedTiming().duration;
      a.currentTime = (3 + f) * d;
    }
  }, frac);

// One cycle of the card's CSS animations, stepped frame by frame.
const recordCycle = async (page, dir, seconds) => {
  const clip = await cardClip(page, WIDTH);
  const frames = Math.round(FPS * seconds);
  for (let i = 0; i < frames; i++) {
    await step(page, i / frames);
    await page.screenshot({ path: join(dir, frameName(i)), clip, animations: "allow" });
  }
};

// ── Mock data ────────────────────────────────────────────────────────────────
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const area = { living_room: { area_id: "living_room", name: "Living room" } };
const hassOf = (states, entities) => ({ states, entities, devices: {}, areas: area, language: "en", locale: { language: "en" } });
// Every entity of `states` in the living room.
const inLivingRoom = (states) => hassOf(states, Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, area_id: "living_room" }])));

// Sensors card: two doors and a window, some of them on.
const sensorsHass = (on) => {
  const defs = [
    ["binary_sensor.kitchen_door", "Kitchen Patio Door Contact", "door"],
    ["binary_sensor.living_room_door", "Living Room Patio Door Contact", "door"],
    ["binary_sensor.living_room_window", "Living Room Window Contact", "window"],
  ];
  const states = {};
  const entities = {};
  for (const [entity_id, friendly_name, device_class] of defs) {
    const [isOn, min] = on[entity_id] ?? [false, 180];
    states[entity_id] = { entity_id, state: isOn ? "on" : "off", last_changed: ago(min), attributes: { device_class, friendly_name } };
    entities[entity_id] = { entity_id, area_id: "living_room" };
  }
  return hassOf(states, entities);
};

// Lights card: one dimmable light on, one off.
const lightsHass = (pct) => {
  const states = {
    "light.living_room": {
      entity_id: "light.living_room",
      state: "on",
      attributes: { friendly_name: "Living Room", icon: "mdi:ceiling-light", supported_color_modes: ["color_temp", "xy"], brightness: Math.round((pct / 100) * 255) },
    },
    "light.night_light": {
      entity_id: "light.night_light",
      state: "off",
      attributes: { friendly_name: "Living Room Night Light", icon: "mdi:lightbulb-night", supported_color_modes: ["hs"] },
    },
  };
  return inLivingRoom(states);
};

// Room mini card (#137): the room's heating and roller shutter in its banner — a radiator heating with the shutter half
// open, or a heat pump cooling while the shutter closes.
const roomHass = (mode) => {
  const states = {
    "climate.living_room": {
      entity_id: "climate.living_room",
      state: mode,
      attributes: {
        friendly_name: mode === "cool" ? "Living Room Heat Pump" : "Living Room Radiator",
        hvac_action: mode === "cool" ? "cooling" : "heating",
        hvac_modes: mode === "cool" ? ["off", "heat", "cool"] : ["off", "heat"],
        current_temperature: mode === "cool" ? 25.5 : 19.6,
        temperature: mode === "cool" ? 23 : 20,
      },
    },
    "cover.living_room": {
      entity_id: "cover.living_room",
      state: mode === "cool" ? "closing" : "open",
      attributes: { friendly_name: "Living Room Shutter", device_class: "shutter", current_position: mode === "cool" ? 60 : 50, supported_features: 15 },
    },
  };
  return inLivingRoom(states);
};

// Room mini card (#193): a garage and its door, closed until the recording opens it.
const garageHass = {
  states: { "cover.garage_door": { entity_id: "cover.garage_door", state: "closed", attributes: { friendly_name: "Garage Door", device_class: "garage", current_position: 0, supported_features: 15 } } },
  entities: { "cover.garage_door": { entity_id: "cover.garage_door", area_id: "garage" } },
  devices: {},
  areas: { garage: { area_id: "garage", name: "Garage", icon: "mdi:garage" } },
  language: "en",
  locale: { language: "en" },
};

// ── The GIFs ─────────────────────────────────────────────────────────────────
const browser = await launch();

// Every GIF is recorded in both themes with the same setup: <name>.gif light, <name>-dark.gif dark.
for (const theme of ["light", "dark"]) {
  const dark = theme === "dark";
  const suffix = dark ? "-dark" : "";

  // Open sensors: their icons blink (rc-blink, one 1.5 s cycle).
  {
    const page = await openPage(browser, { theme, width: WIDTH, icons: iconsFor([]), label: `sensors-blink${suffix}` });
    await mountCard(page, {
      tag: "room-sensors-card",
      hass: sensorsHass({ "binary_sensor.kitchen_door": [true, 12], "binary_sensor.living_room_window": [true, 5] }),
      config: { area: "living_room" },
      dark,
    });
    await page.waitForTimeout(300);
    const dir = mkdtempSync(join(tmpdir(), "rc-frames-"));
    await recordCycle(page, dir, 1.5);
    encode(dir, `screenshots/sensors-blink${suffix}.gif`);
    rmSync(dir, { recursive: true });
    await page.close();
  }

  // Drag to dim: a real pointer drag across the dimmable light, the brightness bar following the finger.
  {
    const page = await openPage(browser, {
      theme,
      width: WIDTH,
      icons: iconsFor(["mdi:ceiling-light", "mdi:lightbulb-night"]),
      label: `lights-dim${suffix}`,
    });
    await mountCard(page, { tag: "room-lights-card", hass: lightsHass(30), config: { area: "living_room" }, dark });
    await page.waitForTimeout(300);
    const dir = mkdtempSync(join(tmpdir(), "rc-frames-"));
    const clip = await cardClip(page, WIDTH);
    const box = await page.locator("room-lights-card .tile").first().boundingBox();
    const y = box.y + box.height / 2;
    const at = (pct) => box.x + (box.width * pct) / 100;
    let frame = 0;
    // Transitions finished before each shot (the bar's width eases in .4 s): a frame never depends on the timing.
    const grab = () => page.screenshot({ path: join(dir, frameName(frame++)), clip, animations: "disabled" });
    await page.mouse.move(at(30), y);
    await grab();
    await page.mouse.down();
    // The first move clears the hold timer (more than 8 px sideways), then the bar follows each step.
    for (let pct = 34; pct <= 86; pct += 4) {
      await page.mouse.move(at(pct), y);
      await grab();
    }
    await page.mouse.up();
    // Hold the final level for a beat before the GIF loops.
    for (let i = 0; i < 6; i++) await grab();
    encode(dir, `screenshots/lights-dim${suffix}.gif`);
    rmSync(dir, { recursive: true });
    await page.close();
  }

  // The Room card's banner (#137): heat rising from the radiator, or the heat pump's cool air while the shutter's LED
  // blinks as it closes (one 2.8 s cycle of the heat, every other animation stepped by its own cycle).
  for (const mode of ["heat", "cool"]) {
    const name = mode === "cool" ? "room-cooling" : "room-heating";
    const page = await openPage(browser, { theme, width: WIDTH, icons: iconsFor(["mdi:sofa"]), label: `${name}${suffix}` });
    await mountCard(page, { tag: "room-mini-card", hass: roomHass(mode), config: { area: "living_room", room_type: "living" }, dark });
    await page.waitForTimeout(300);
    const dir = mkdtempSync(join(tmpdir(), "rc-frames-"));
    await recordCycle(page, dir, 2.8);
    encode(dir, `screenshots/${name}${suffix}.gif`);
    rmSync(dir, { recursive: true });
    await page.close();
  }

  // The garage door (#193) opening step by step, closed then open for a beat.
  {
    const page = await openPage(browser, { theme, width: WIDTH, icons: iconsFor(["mdi:garage"]), label: `room-garage${suffix}` });
    await mountCard(page, { tag: "room-mini-card", hass: garageHass, config: { area: "garage" }, dark });
    await page.waitForTimeout(300);
    const dir = mkdtempSync(join(tmpdir(), "rc-frames-"));
    const clip = await cardClip(page, WIDTH);
    const steps = [...Array(8).fill(0), ...Array.from({ length: 19 }, (_, i) => 5 + i * 5), ...Array(10).fill(100)];
    for (const [i, pos] of steps.entries()) {
      await page.evaluate((current_position) => {
        const el = document.querySelector("room-mini-card");
        const door = el._hass.states["cover.garage_door"];
        const state = current_position === 0 ? "closed" : current_position === 100 ? "open" : "opening";
        el.hass = { ...el._hass, states: { ...el._hass.states, "cover.garage_door": { ...door, state, attributes: { ...door.attributes, current_position } } } };
      }, pos);
      await page.screenshot({ path: join(dir, frameName(i)), clip, animations: "disabled" });
    }
    encode(dir, `screenshots/room-garage${suffix}.gif`);
    rmSync(dir, { recursive: true });
    await page.close();
  }
}

await browser.close();
