import test from "node:test";
import assert from "node:assert/strict";
import { getLevel, LEVELS } from "../js/levels.js";

test("the first level is immutable and contains the clockwork puzzle data", () => {
  const level = getLevel(1);
  assert.equal(LEVELS.length, 1);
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
  assert.throws(() => getLevel(2), RangeError);
});
