import test from "node:test";
import assert from "node:assert/strict";
import { HintSequence } from "../js/hints.js";

test("hint sequence advances, wraps, and resets", () => {
  const hints = new HintSequence(["align the wheels", "turn the mirror"]);
  assert.equal(hints.next(), "align the wheels");
  assert.equal(hints.next(), "turn the mirror");
  assert.equal(hints.next(), "align the wheels");
  hints.reset();
  assert.equal(hints.next(), "align the wheels");
});

test("hint sequence handles empty and invalid hint lists", () => {
  assert.equal(new HintSequence().next(), null);
  assert.throws(() => new HintSequence([""]), TypeError);
  assert.throws(() => new HintSequence("text"), TypeError);
});
