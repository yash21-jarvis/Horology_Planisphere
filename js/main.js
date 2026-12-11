import { Game } from "./game.js";
import { ClockworkBackground } from "./background.js";
import { Menu } from "./menu.js";
import { PuzzleBoard } from "./puzzle.js";
import { getLevel } from "./levels.js";
import { formatDuration } from "./results.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#interface-layer")
);
const background = new ClockworkBackground(game.width, game.height);
let soundEnabled = true;
let currentLevel = 1;
const progress = { unlocked: 1, completed: 0, levels: {} };

const menu = new Menu(game, {
  getStats: () => {
    const records = Object.values(progress.levels);
    const best = records.reduce((value, record) =>
      record.completed && record.bestTimeSeconds < value ? record.bestTimeSeconds : value,
    Number.POSITIVE_INFINITY);
    return {
      completed: progress.completed,
      bestTime: Number.isFinite(best) ? formatDuration(best) : "—",
      progress: Math.round(progress.completed / 5 * 100),
      sound: soundEnabled
    };
  },
  onAction(action, value) {
    if (action === "start") {
      currentLevel = progress.unlocked;
      game.changeState("levelIntro", currentLevel);
    } else if (action === "select-level") {
      currentLevel = value;
      game.changeState("levelIntro", currentLevel);
    } else if (action === "levels") {
      menu.showLevelSelect(progress);
    } else if (action === "sound") {
      soundEnabled = !soundEnabled;
      menu.showMain();
    } else if (action === "sound-setting") {
      soundEnabled = value;
    } else if (action === "quality") {
      background.setQuality(value);
    } else if (action === "fullscreen") {
      if (value) {
        document.documentElement.requestFullscreen().catch((error) => {
          console.error("Could not enter fullscreen mode:", error);
        });
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch((error) => {
          console.error("Could not exit fullscreen mode:", error);
        });
      }
    }
  }
});

game.addState("menu", {
  enter() {
    background.setBackground("clockwork");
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
    this.board = new PuzzleBoard(game, {
      level: getLevel(levelId),
      onMenu: () => game.changeState("menu"),
      onRestart: () => game.changeState("playing", levelId),
      onSettings: (onBack) => menu.showSettings(onBack),
      onNext: () => {
        currentLevel = Math.min(5, levelId + 1);
        game.changeState("levelIntro", currentLevel);
      },
      onComplete: (result) => {
        const previous = progress.levels[result.levelId];
        const previousBest = previous?.bestTimeSeconds ?? Number.POSITIVE_INFINITY;
        progress.levels[result.levelId] = {
          completed: true,
          stars: Math.max(previous?.stars ?? 0, result.stars),
          bestTimeSeconds: Math.min(previousBest, result.elapsed),
          bestTime: formatDuration(Math.min(previousBest, result.elapsed))
        };
        if (!previous?.completed) progress.completed += 1;
        progress.unlocked = Math.max(progress.unlocked, Math.min(5, result.levelId + 1));
      }
    });
    this.levelId = levelId;
  },
  exit() {
    this.board.destroy();
  },
  update(delta) {
    if (!this.board.paused) background.update(delta);
    this.board.update(delta);
  },
  render(context) {
    background.render(context);
    this.board.render(context);
  }
});

game.start();
