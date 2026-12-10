import test from "node:test";
import assert from "node:assert/strict";
import { reflectDirection, traceLight } from "../js/optics.js";

test("45-degree mirror orientations reflect cardinal and diagonal light exactly", () => {
  assert.equal(reflectDirection(0, 1), 2);
  assert.equal(reflectDirection(0, 0), 0);
  assert.equal(reflectDirection(6, 1), 4);
  assert.equal(reflectDirection(3, 5), 7);
});

test("light tracing records reflected segments and stops at the grid boundary", () => {
  const result = traceLight({
    origin: { x: 0, y: 2 },
    direction: 0,
    mirrors: [{ x: 2, y: 2, orientation: 1 }],
    width: 5,
    height: 5
  });
  assert.equal(result.reason, "boundary");
  assert.deepEqual(result.path[2], { x: 2, y: 2, direction: 2, reflected: true });
  assert.equal(result.path.at(-1).y, 4);
});

test("light tracing detects mirror loops and rejects invalid geometry", () => {
  const loop = traceLight({
    origin: { x: 1, y: 1 },
    direction: 0,
    mirrors: [
      { x: 2, y: 1, orientation: 1 },
      { x: 2, y: 2, orientation: 3 },
      { x: 1, y: 2, orientation: 5 },
      { x: 1, y: 1, orientation: 3 }
    ],
    width: 3,
    height: 3
  });
  assert.equal(loop.reason, "loop");
  assert.throws(() => reflectDirection(8, 0), RangeError);
  assert.throws(() => traceLight({
    origin: { x: -1, y: 0 },
    direction: 0,
    width: 3,
    height: 3
  }), RangeError);
});
