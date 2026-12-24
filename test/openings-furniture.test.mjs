import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const { rcScene } = load();
const closed = { door: false, window: false, motion: false };
// The pieces of furniture placed in a scene: nested pictures, with their box.
const pieces = (svg) => [...svg.matchAll(/<svg x="([\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" viewBox/g)].map((m) => m.slice(1).map(Number));

test("no furniture runs behind the door or the window of the Sensors card", () => {
  for (const room of ["living", "bedroom", "kids", "kitchen", "bathroom", "office", "garage"]) {
    const placed = pieces(rcScene("sensors", room, closed, false).svg);
    assert.ok(placed.length, room);
    for (const [x, y, w] of placed) {
      assert.ok(x >= 281, `${room}: behind the door`);
      assert.ok(x > 364 || x + w < 302 || y >= 40, `${room}: behind the window`);
    }
  }
});

test("no furniture runs behind the window of the Room card", () => {
  for (const room of ["living", "teen", "workshop", "hallway", "cinema", "garage"]) {
    const placed = pieces(rcScene("room", room, { lamp: { on: false } }, false).svg);
    assert.ok(placed.length, room);
    for (const [x, , w] of placed) assert.ok(x + w <= 369, room);
  }
});
