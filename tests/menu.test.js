import test from "node:test";
import assert from "node:assert/strict";
import { Menu } from "../js/menu.js";

class FakeLayer {
  constructor() {
    this.listeners = new Map();
    this.elements = new Map();
    this.html = "";
    this.style = {};
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  set innerHTML(value) {
    this.html = value;
    this.elements.clear();
  }

  get innerHTML() {
    return this.html;
  }

  querySelector(selector) {
    if (!this.elements.has(selector)) {
      this.elements.set(selector, {
        listeners: new Map(),
        addEventListener(type, listener) {
          this.listeners.set(type, listener);
        }
      });
    }
    return this.elements.get(selector);
  }

  querySelectorAll() {
    return [];
  }
}

test("main menu offers every destination and level select locks unopened chapters", () => {
  const layer = new FakeLayer();
  const menu = new Menu({ interfaceLayer: layer });
  menu.showMain();
  for (const action of ["start", "levels", "howto", "settings", "credits"]) {
    assert.match(layer.innerHTML, new RegExp(`data-action="${action}"`));
  }

  menu.showLevelSelect({ unlocked: 1 });
  assert.match(layer.innerHTML, /The Forgotten Clock/);
  assert.match(layer.innerHTML, /The Eternal Astral Gateway/);
  assert.match(layer.innerHTML, /data-level="1"[^>]*>/);
  assert.match(layer.innerHTML, /data-level="2"[^>]*disabled/);
});

test("selecting a level and entering its intro invoke the supplied actions", () => {
  const layer = new FakeLayer();
  const actions = [];
  const menu = new Menu({ interfaceLayer: layer }, {
    onAction: (...action) => actions.push(action)
  });
  const levelButton = { disabled: false, dataset: { level: "1" } };
  menu.handleClick({
    target: {
      closest(selector) {
        return selector === "[data-level]" ? levelButton : null;
      }
    }
  });
  assert.deepEqual(actions, [["select-level", 1]]);

  let began = false;
  menu.showIntro(1, () => { began = true; });
  layer.querySelector('[data-action="begin"]').listeners.get("click")();
  assert.equal(began, true);
});

test("level cards show unlocked state, saved time, and earned stars", () => {
  const layer = new FakeLayer();
  const menu = new Menu({ interfaceLayer: layer });
  menu.showLevelSelect({
    unlocked: 2,
    levels: { 2: { stars: 2, bestTime: "01:25" } }
  });
  assert.match(layer.innerHTML, /data-level="2"[^>]*>/);
  assert.doesNotMatch(layer.innerHTML, /data-level="2"[^>]*disabled/);
  assert.match(layer.innerHTML, /BEST 01:25 · ★★☆/);
  assert.match(layer.innerHTML, /data-level="3"[^>]*disabled/);
});

test("settings can return to an active pause screen", () => {
  const layer = new FakeLayer();
  const menu = new Menu({ interfaceLayer: layer });
  let returned = false;
  menu.showSettings(() => { returned = true; });
  menu.showPanel("back");
  assert.equal(returned, true);
});
