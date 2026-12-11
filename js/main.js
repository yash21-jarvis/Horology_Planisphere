import { Game } from "./game.js";
import { ClockworkBackground } from "./background.js";
import { Menu } from "./menu.js";
import { PuzzleBoard } from "./puzzle.js";
import { getLevel } from "./levels.js";
import { formatDuration } from "./results.js";
import { AudioSystem } from "./audio.js";
import { loadProgress, loadSettings, recordCompletion, saveProgress, saveSettings } from "./storage.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#interface-layer")
);
const settings = loadSettings();
const audio = new AudioSystem(settings);
const background = new ClockworkBackground(game.width, game.height, settings.quality);
let currentLevel = 1;
let progress = loadProgress();

const menu = new Menu(game, {
  getSettings: () => settings,
  getStats: () => {
    const records = Object.values(progress.levels);
    const best = records.reduce((value, record) =>
      record.completed && record.bestTimeSeconds < value ? record.bestTimeSeconds : value,
    Number.POSITIVE_INFINITY);
    return {
      completed: progress.completed,
      bestTime: Number.isFinite(best) ? formatDuration(best) : "—",
      progress: Math.round(progress.completed / 5 * 100),
      sound: !settings.muted
    };
  },
  onAction(action, value) {
    if (action === "start") {
      audio.playEffect("click");
      currentLevel = progress.unlocked;
      game.changeState("levelIntro", currentLevel);
    } else if (action === "select-level") {
      currentLevel = value;
      game.changeState("levelIntro", currentLevel);
    } else if (action === "levels") {
      menu.showLevelSelect(progress);
    } else if (action === "sound") {
      settings.muted = !settings.muted;
      saveSettings(settings);
      audio.updateSettings(settings);
      menu.showMain();
    } else if (action === "setting") {
      settings[value.name] = value.value;
      saveSettings(settings);
      audio.updateSettings(settings);
      if (value.name === "quality") background.setQuality(value.value);
      if (value.name === "sensitivity" && game.stateName === "playing") {
        game.currentState.board.sensitivity = value.value;
      }
      if (value.name === "fullscreen") {
        const change = value.value
          ? document.documentElement.requestFullscreen()
          : document.fullscreenElement ? document.exitFullscreen() : Promise.resolve();
        change.catch((error) => {
          settings.fullscreen = Boolean(document.fullscreenElement);
          saveSettings(settings);
          console.error("Could not change fullscreen mode:", error);
        });
      }
    }
  }
});

game.addState("menu", {
  enter() {
    background.setBackground("clockwork");
    audio.stopMusic();
    menu.enter();
  },
  exit() {
    menu.exit();
  },
  update(delta) {
    background.update(delta);
  },
  render(context) {
    background.render(context);
  }
});

game.addState("levelIntro", {
  enter(levelId) {
    background.setBackground(getLevel(levelId).backgroundId);
    menu.showIntro(levelId, () => game.changeState("playing", levelId), () => game.changeState("menu"));
  },
  update(delta) {
    background.update(delta);
  },
  render(context) {
    background.render(context);
  }
});

game.addState("playing", {
  enter(levelId) {
    background.setBackground(getLevel(levelId).backgroundId);
    audio.startMusic((levelId - 1) / 4);
    this.board = new PuzzleBoard(game, {
      level: getLevel(levelId),
      onMenu: () => game.changeState("menu"),
      onRestart: () => game.changeState("playing", levelId),
      onSettings: (onBack) => menu.showSettings(onBack),
      onSound: (effect) => audio.playEffect(effect),
      onPause: () => audio.pauseMusic(),
      onResume: () => audio.resumeMusic(),
      sensitivity: settings.sensitivity,
      onNext: () => {
        currentLevel = Math.min(5, levelId + 1);
        game.changeState("levelIntro", currentLevel);
      },
      onComplete: (result) => {
        const updatedProgress = recordCompletion(progress, result);
        saveProgress(updatedProgress);
        progress = updatedProgress;
      }
    });
    this.levelId = levelId;
  },
  exit() {
    this.board.destroy();
  },
  resize() {
    this.board.handleResize();
  },
  update(delta) {
    if (!this.board.paused && !this.board.orientationBlocked) background.update(delta);
    this.board.update(delta);
  },
  render(context) {
    background.render(context);
    this.board.render(context);
  }
});

game.start();
