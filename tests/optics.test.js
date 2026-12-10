import test from "node:test";
import assert from "node:assert/strict";
import { pathVisits, reflectDirection, traceLight } from "../js/optics.js";
import { getLevel } from "../js/levels.js";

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
  assert.throws(() => traceLight({
    origin: { x: 0, y: 0 },
    direction: 0,
    mirrors: [{ x: 1, y: 0, orientation: 0 }],
    hazards: [{ x: 1, y: 0 }],
    width: 3,
    height: 3
  }), RangeError);
});

test("mainspring hazards stop a light path at the obstruction", () => {
  const result = traceLight({
    origin: { x: 0, y: 1 },
    direction: 0,
    hazards: [{ x: 1, y: 1 }],
    width: 4,
    height: 3
  });
  assert.equal(result.reason, "hazard");
  assert.deepEqual(result.path.at(-1), { x: 1, y: 1, direction: 0, hazard: true });
});

test("the first chamber has a valid two-mirror route to its portal node", () => {
  const level = getLevel(1);
  const trace = (orientation) => traceLight({
    origin: level.lightOrigin,
    direction: level.lightDirection,
    mirrors: level.mirrors.map((mirror, index) => ({
      ...mirror,
      orientation: index === 1 ? orientation : mirror.orientation
    })),
    hazards: level.hazards,
    width: level.mirrorGrid.width,
    height: level.mirrorGrid.height
  });
  const blocked = trace(level.mirrors[1].orientation);
  const solved = trace(1);
  assert.equal(pathVisits(blocked.path, [...level.starNodes, level.portalNode]), false);
  assert.equal(pathVisits(solved.path, [...level.starNodes, level.portalNode]), true);
});

test("path visit evaluation handles empty targets and invalid inputs", () => {
  assert.equal(pathVisits([], []), true);
  assert.throws(() => pathVisits({}, []), TypeError);
});
