import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS,
  loadProgress,
  loadSettings,
  PROGRESS_STORAGE_KEY,
  recordCompletion,
  saveProgress,
  saveSettings,
  SETTINGS_STORAGE_KEY
} from "../js/storage.js";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }
}

test("chapter results persist stars, best times, and ordered unlocks", () => {
  const storage = new MemoryStorage();
  const initial = loadProgress(storage);
  const first = recordCompletion(initial, { levelId: 1, elapsed: 90.5, stars: 2 });
  assert.equal(first.unlocked, 2);
  assert.equal(first.completed, 1);
  const improved = recordCompletion(first, { levelId: 1, elapsed: 75.2, stars: 3 });
  assert.equal(improved.unlocked, 2);
  assert.equal(improved.completed, 1);
  assert.equal(improved.levels[1].stars, 3);
  assert.equal(improved.levels[1].bestTimeSeconds, 75.2);

  const second = recordCompletion(improved, { levelId: 2, elapsed: 130, stars: 1 });
  assert.equal(second.unlocked, 3);
  saveProgress(second, storage);
  assert.deepEqual(loadProgress(storage), second);
  assert.ok(storage.getItem(PROGRESS_STORAGE_KEY));
});

test("progression rejects locked chapters, invalid results, and inconsistent saves", () => {
  const initial = loadProgress(new MemoryStorage());
  assert.throws(() => recordCompletion(initial, { levelId: 2, elapsed: 1, stars: 3 }), RangeError);
  assert.throws(() => recordCompletion(initial, { levelId: 1, elapsed: -1, stars: 3 }), RangeError);
  assert.throws(() => saveProgress({ unlocked: 5, completed: 0, levels: {} }, new MemoryStorage()), TypeError);
});

test("malformed JSON is reported and reset to a fresh progression", () => {
  const storage = new MemoryStorage();
  storage.setItem(PROGRESS_STORAGE_KEY, "{");
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = (...args) => warnings.push(args);
  try {
    assert.deepEqual(loadProgress(storage), { unlocked: 1, completed: 0, levels: {} });
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(warnings.length, 1);
});

test("settings defaults and preferences persist through browser storage", () => {
  const storage = new MemoryStorage();
  assert.deepEqual(loadSettings(storage), { ...DEFAULT_SETTINGS });
  const settings = {
    musicVolume: 0.5,
    effectsVolume: 0.2,
    muted: true,
    fullscreen: true,
    quality: "high",
    sensitivity: 1.5
  };
  saveSettings(settings, storage);
  assert.deepEqual(loadSettings(storage), settings);
  assert.ok(storage.getItem(SETTINGS_STORAGE_KEY));
});

test("invalid settings are rejected instead of silently applied", () => {
  const storage = new MemoryStorage();
  assert.throws(() => saveSettings({
    ...DEFAULT_SETTINGS,
    effectsVolume: 2
  }, storage), TypeError);
});
