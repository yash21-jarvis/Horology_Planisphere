import test from "node:test";
import assert from "node:assert/strict";
import { PuzzleBoard } from "../js/puzzle.js";
import { CountdownTimer } from "../js/timer.js";

test("paused puzzle boards freeze the level timer until resumed", () => {
  const board = Object.create(PuzzleBoard.prototype);
  board.completed = false;
  board.paused = true;
  board.orientationBlocked = false;
  board.timer = new CountdownTimer(10);
  board.layer = { querySelector: () => ({ textContent: "" }) };

  board.update(4);
  assert.equal(board.timer.remaining, 10);
  board.paused = false;
  board.orientationBlocked = true;
  board.update(4);
  assert.equal(board.timer.remaining, 10);
  board.orientationBlocked = false;
  board.update(4);
  assert.equal(board.timer.remaining, 6);
});
