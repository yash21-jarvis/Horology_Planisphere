import test from "node:test";
import assert from "node:assert/strict";
import { CountdownTimer } from "../js/timer.js";

test("countdown timer displays ceiling seconds and expires without going negative", () => {
  const timer = new CountdownTimer(10.1);
  assert.equal(timer.displayTime, "00:11");
  timer.update(0.2);
  assert.equal(timer.displayTime, "00:10");
  timer.update(9);
  assert.equal(timer.displayTime, "00:01");
  assert.equal(timer.expired, false);
  timer.update(1);
  assert.equal(timer.displayTime, "00:00");
  assert.equal(timer.remaining, 0);
  assert.equal(timer.expired, true);
  timer.update(5);
  assert.equal(timer.remaining, 0);
});

test("countdown timer rejects invalid durations and deltas", () => {
  assert.throws(() => new CountdownTimer(0), RangeError);
  assert.throws(() => new CountdownTimer(Number.NaN), RangeError);
  const timer = new CountdownTimer(5);
  assert.throws(() => timer.update(-1), RangeError);
  assert.throws(() => timer.update(Number.POSITIVE_INFINITY), RangeError);
});
