import { Game } from "./game.js";
import { ClockworkBackground } from "./background.js";
import { Menu } from "./menu.js";
import { PuzzleBoard } from "./puzzle.js";
import { getLevel } from "./levels.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#interface-layer")
);
const background = new ClockworkBackground(game.width, game.height);
let soundEnabled = true;
let currentLevel = 1;
const progress = { unlocked: 1 };
const menu = new Menu(game, {
  getStats: () => ({ completed: 0, bestTime: "—", progress: 0, sound: soundEnabled }),
  onAction(action, value) {
    if (action === "start") {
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
    this.board = new PuzzleBoard(game, {
      level: getLevel(levelId),
      onMenu: () => game.changeState("menu"),
      onRestart: () => game.changeState("playing", levelId)
    });
    this.levelId = levelId;
  },
  exit() {
    this.board.destroy();
  },
  update(delta) {
    background.update(delta);
    this.board.update(delta);
  },
  render(context) {
    background.render(context);
    this.board.render(context);
  }
});

game.start();
