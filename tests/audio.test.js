import test from "node:test";
import assert from "node:assert/strict";
import { AudioSystem } from "../js/audio.js";
import { DEFAULT_SETTINGS } from "../js/storage.js";

test("audio settings update without creating a context and honor mute", () => {
  const audio = new AudioSystem({ ...DEFAULT_SETTINGS });
  audio.updateSettings({ ...DEFAULT_SETTINGS, muted: true, musicVolume: 0.8 });
  assert.equal(audio.muted, true);
  assert.equal(audio.musicVolume, 0.8);
  assert.doesNotThrow(() => audio.playEffect("click"));
  assert.equal(audio.context, null);
});

test("audio system rejects unknown effects and invalid music intensity", () => {
  const audio = new AudioSystem({ ...DEFAULT_SETTINGS });
  assert.throws(() => audio.playEffect("unknown"), RangeError);
  assert.throws(() => audio.startMusic(1.1), RangeError);
});
