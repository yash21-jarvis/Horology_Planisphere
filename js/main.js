import { Game } from "./game.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#interface-layer")
);

game.addState("menu", {
  render(context) {
    context.fillStyle = "#101A35";
    context.fillRect(0, 0, game.width, game.height);
  }
});

game.start();
