import { formatDuration } from "./results.js";

export const PROGRESS_STORAGE_KEY = "horology-planisphere.progress.v1";
export const SETTINGS_STORAGE_KEY = "horology-planisphere.settings.v1";
export const DEFAULT_SETTINGS = Object.freeze({
  musicVolume: 0.3,
  effectsVolume: 0.65,
  muted: false,
  fullscreen: false,
  quality: "medium",
  sensitivity: 1
});

export function createProgress() {
  return { unlocked: 1, completed: 0, levels: {} };
}

function validateProgress(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
    !Number.isInteger(value.unlocked) || value.unlocked < 1 || value.unlocked > 5 ||
    !value.levels || typeof value.levels !== "object" || Array.isArray(value.levels)) {
    throw new TypeError("Saved progression data has an invalid shape");
  }

  const levels = {};
  for (const [idText, record] of Object.entries(value.levels)) {
    const id = Number(idText);
    if (!Number.isInteger(id) || id < 1 || id > 5 ||
      !record || typeof record !== "object" || record.completed !== true ||
      !Number.isInteger(record.stars) || record.stars < 1 || record.stars > 3 ||
      !Number.isFinite(record.bestTimeSeconds) || record.bestTimeSeconds < 0) {
      throw new TypeError(`Saved result for level ${idText} is invalid`);
    }
    levels[id] = {
      completed: true,
      stars: record.stars,
      bestTimeSeconds: record.bestTimeSeconds,
      bestTime: formatDuration(record.bestTimeSeconds)
    };
  }

  let unlocked = 1;
  while (unlocked < 5 && levels[unlocked]?.completed) unlocked += 1;
  if (value.unlocked !== unlocked) {
    throw new TypeError("Saved unlock state does not match completed chapter records");
  }
  return { unlocked, completed: Object.keys(levels).length, levels };
}

export function loadProgress(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== "function") {
    throw new TypeError("A browser-compatible storage object is required");
  }
  const serialized = storage.getItem(PROGRESS_STORAGE_KEY);
  if (serialized === null) return createProgress();
  try {
    return validateProgress(JSON.parse(serialized));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.warn("Saved progression could not be parsed; starting a new adventure.", error);
    return createProgress();
  }
}

export function saveProgress(progress, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== "function") {
    throw new TypeError("A browser-compatible storage object is required");
  }
  const validated = validateProgress(progress);
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(validated));
}

export function recordCompletion(progress, result) {
  const current = validateProgress(progress);
  if (!result || !Number.isInteger(result.levelId) || result.levelId < 1 || result.levelId > 5 ||
    !Number.isFinite(result.elapsed) || result.elapsed < 0 ||
    !Number.isInteger(result.stars) || result.stars < 1 || result.stars > 3) {
    throw new RangeError("Level completion result is invalid");
  }
  if (result.levelId > current.unlocked) {
    throw new RangeError(`Level ${result.levelId} is still locked`);
  }

  const previous = current.levels[result.levelId];
  const bestTimeSeconds = Math.min(previous?.bestTimeSeconds ?? Number.POSITIVE_INFINITY, result.elapsed);
  const levels = {
    ...current.levels,
    [result.levelId]: {
      completed: true,
      stars: Math.max(previous?.stars ?? 0, result.stars),
      bestTimeSeconds,
      bestTime: formatDuration(bestTimeSeconds)
    }
  };
  return {
    unlocked: Math.max(current.unlocked, Math.min(5, result.levelId + 1)),
    completed: Object.keys(levels).length,
    levels
  };
}

function validateSettings(value) {
  const validQuality = ["low", "medium", "high"].includes(value?.quality);
  if (!value || typeof value !== "object" || Array.isArray(value) ||
    !Number.isFinite(value.musicVolume) || value.musicVolume < 0 || value.musicVolume > 1 ||
    !Number.isFinite(value.effectsVolume) || value.effectsVolume < 0 || value.effectsVolume > 1 ||
    typeof value.muted !== "boolean" || typeof value.fullscreen !== "boolean" ||
    !validQuality || !Number.isFinite(value.sensitivity) || value.sensitivity < 0.5 || value.sensitivity > 2) {
    throw new TypeError("Saved settings have an invalid shape");
  }
  return {
    musicVolume: value.musicVolume,
    effectsVolume: value.effectsVolume,
    muted: value.muted,
    fullscreen: value.fullscreen,
    quality: value.quality,
    sensitivity: value.sensitivity
  };
}

export function loadSettings(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== "function") {
    throw new TypeError("A browser-compatible storage object is required");
  }
  const serialized = storage.getItem(SETTINGS_STORAGE_KEY);
  if (serialized === null) return { ...DEFAULT_SETTINGS };
  try {
    return validateSettings(JSON.parse(serialized));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.warn("Saved settings could not be parsed; using defaults.", error);
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== "function") {
    throw new TypeError("A browser-compatible storage object is required");
  }
  storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(validateSettings(settings)));
}
