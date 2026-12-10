import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/game.js";

function createGame() {
  const calls = [];
  const context = {
    setTransform(...args) { calls.push(["transform", ...args]); },
    fillRect(...args) { calls.push(["fill", ...args]); }
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext() { return context; }
  };
  globalThis.window = {
    innerWidth: 480,
    innerHeight: 640,
    devicePixelRatio: 1,
    addEventListener() {}
  };
  globalThis.requestAnimationFrame = () => {};
  return { game: new Game(canvas, {}), calls };
}

test("canvas scales to a fixed logical size and centres the playfield", () => {
  const { game } = createGame();
  assert.equal(game.scale, 0.5);
  assert.equal(game.offsetX, 0);
  assert.equal(game.offsetY, 160);
});

test("state transitions run exit and enter hooks; frame delta is capped", () => {
  const { game } = createGame();
  const transitions = [];
  let delta = 0;
  game.addState("menu", { enter() { transitions.push("menu enter"); }, exit() { transitions.push("menu exit"); } });
  game.addState("playing", {
    enter(data) { transitions.push(`playing ${data.level}`); },
    update(value) { delta = value; }
  });
  game.changeState("menu");
  game.changeState("playing", { level: 2 });
  assert.deepEqual(transitions, ["menu enter", "menu exit", "playing 2"]);

  game.running = true;
  game.lastTime = 0;
  game.frame(1000);
  assert.equal(delta, 0.05);
  game.stop();
});
