import test from "node:test";
import assert from "node:assert/strict";
import { getLevel, LEVELS } from "../js/levels.js";
import { pathVisits, traceLight } from "../js/optics.js";

test("the first level is immutable and contains the clockwork puzzle data", () => {
  const level = getLevel(1);
  assert.equal(LEVELS.length, 5);
  assert.equal(level.title, "The Forgotten Clock");
  assert.equal(level.timeLimit, 240);
  assert.deepEqual(level.wheelTargets, [2, 5, 0]);
  assert.deepEqual(level.wheelSequence, [0, 1, 2]);
  assert.equal(level.hints.length, 4);
  assert.equal(level.mirrors.length, 2);
  assert.equal(level.hazards.length, 2);
  assert.equal(level.starNodes.length, 3);
  assert.ok(Object.isFrozen(level));
  assert.ok(Object.isFrozen(level.wheelTargets));
  assert.throws(() => level.wheelTargets.push(4), TypeError);
});

test("unknown levels produce an explicit error", () => {
  assert.throws(() => getLevel(0), RangeError);
  assert.throws(() => getLevel(6), RangeError);
});

test("the Mirror Observatory has a solvable reflected route and a distinct sequence", () => {
  const level = getLevel(2);
  assert.deepEqual(level.wheelSequence, [1, 0, 2]);
  const trace = (orientations) => traceLight({
    origin: level.lightOrigin,
    direction: level.lightDirection,
    mirrors: level.mirrors.map((mirror, index) => ({ ...mirror, orientation: orientations[index] })),
    hazards: level.hazards,
    width: level.mirrorGrid.width,
    height: level.mirrorGrid.height
  });
  assert.equal(trace([0, 2]).reason, "hazard");
  assert.equal(pathVisits(trace([1, 1]).path, [...level.starNodes, level.portalNode]), true);
});

test("the Astral Labyrinth routes north before turning east to its portal", () => {
  const level = getLevel(3);
  const trace = (orientations) => traceLight({
    origin: level.lightOrigin,
    direction: level.lightDirection,
    mirrors: level.mirrors.map((mirror, index) => ({ ...mirror, orientation: orientations[index] })),
    hazards: level.hazards,
    width: level.mirrorGrid.width,
    height: level.mirrorGrid.height
  });
  assert.equal(pathVisits(trace([2, 5]).path, [...level.starNodes, level.portalNode]), false);
  assert.equal(pathVisits(trace([3, 3]).path, [...level.starNodes, level.portalNode]), true);
});

test("the Broken Mainspring is completable without touching its red coils", () => {
  const level = getLevel(4);
  const trace = (orientations) => traceLight({
    origin: level.lightOrigin,
    direction: level.lightDirection,
    mirrors: level.mirrors.map((mirror, index) => ({ ...mirror, orientation: orientations[index] })),
    hazards: level.hazards,
    width: level.mirrorGrid.width,
    height: level.mirrorGrid.height
  });
  assert.equal(trace([0, 2]).reason, "hazard");
  assert.equal(pathVisits(trace([1, 1]).path, [...level.starNodes, level.portalNode]), true);
});

test("the Eternal Astral Gateway requires four star nodes before its portal opens", () => {
  const level = getLevel(5);
  const trace = (orientations) => traceLight({
    origin: level.lightOrigin,
    direction: level.lightDirection,
    mirrors: level.mirrors.map((mirror, index) => ({ ...mirror, orientation: orientations[index] })),
    hazards: level.hazards,
    width: level.mirrorGrid.width,
    height: level.mirrorGrid.height
  });
  assert.equal(level.starNodes.length, 4);
  assert.equal(pathVisits(trace([3, 0]).path, [...level.starNodes, level.portalNode]), false);
  assert.equal(pathVisits(trace([1, 1]).path, [...level.starNodes, level.portalNode]), true);
});
