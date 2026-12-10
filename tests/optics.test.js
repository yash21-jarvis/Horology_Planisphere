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

test("the first chamber has a valid two-mirror route to its portal node", () => {
  const trace = (secondMirrorOrientation) => traceLight({
    origin: { x: 0, y: 2 },
    direction: 0,
    mirrors: [
      { x: 2, y: 2, orientation: 1 },
      { x: 2, y: 4, orientation: secondMirrorOrientation }
    ],
    width: 7,
    height: 5
  });
  const blocked = trace(0);
  const solved = trace(1);
  assert.equal(blocked.path.some((cell) => cell.x === 5 && cell.y === 4), false);
  assert.equal(solved.path.some((cell) => cell.x === 5 && cell.y === 4), true);
});
