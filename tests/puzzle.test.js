import test from "node:test";
import assert from "node:assert/strict";
import { EscapementSequence, StarWheel } from "../js/puzzle.js";

test("star wheel rotations wrap in both directions and detect the target orientation", () => {
  const wheel = new StarWheel(2);
  assert.equal(wheel.aligned, false);
  assert.equal(wheel.rotate(-1), 7);
  assert.equal(wheel.rotate(3), 2);
  assert.equal(wheel.aligned, true);
  assert.equal(wheel.rotate(8), 2);
  assert.equal(wheel.aligned, true);
});

test("star wheel rejects invalid targets and fractional rotations", () => {
  assert.throws(() => new StarWheel(8), RangeError);
  const wheel = new StarWheel(0);
  assert.throws(() => wheel.rotate(0.5), TypeError);
});

test("escapement advances only when the required wheel is aligned", () => {
  const wheels = [new StarWheel(1), new StarWheel(3), new StarWheel(6)];
  const sequence = new EscapementSequence(wheels, [2, 0, 1]);
  assert.equal(sequence.activate(0), "wrong-order");
  assert.equal(sequence.activate(2), "misaligned");
  wheels[2].rotate(6);
  assert.equal(sequence.activate(2), "advanced");
  assert.equal(sequence.locked[2], true);
  assert.equal(sequence.requiredWheel, 0);
  wheels[0].rotate(1);
  assert.equal(sequence.activate(0), "advanced");
  wheels[1].rotate(3);
  assert.equal(sequence.activate(1), "complete");
  assert.equal(sequence.complete, true);
  assert.equal(sequence.activate(1), "complete");
});

test("escapement sequence must list every wheel exactly once", () => {
  const wheels = [new StarWheel(0), new StarWheel(1)];
  assert.throws(() => new EscapementSequence(wheels, [0, 0]), RangeError);
});
