import test from "node:test";
import assert from "node:assert/strict";
import { formatDuration, starsForTimeRemaining } from "../js/results.js";

test("chapter stars are awarded from exact remaining-time thresholds", () => {
  assert.equal(starsForTimeRemaining(50, 100), 3);
  assert.equal(starsForTimeRemaining(25, 100), 2);
  assert.equal(starsForTimeRemaining(24.99, 100), 1);
  assert.equal(starsForTimeRemaining(0, 100), 1);
});

test("result time formatting and validation handle edge cases", () => {
  assert.equal(formatDuration(65.9), "01:05");
  assert.equal(formatDuration(0), "00:00");
  assert.throws(() => formatDuration(-1), RangeError);
  assert.throws(() => starsForTimeRemaining(101, 100), RangeError);
  assert.throws(() => starsForTimeRemaining(0, 0), RangeError);
});
