import test from "node:test";
import assert from "node:assert/strict";
import { StarWheel } from "../js/puzzle.js";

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
