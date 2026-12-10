import { Game } from "./game.js";
import { ClockworkBackground } from "./background.js";
import { THEME } from "./theme.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#interface-layer")
);
const background = new ClockworkBackground(game.width, game.height);

game.addState("menu", {
  update(delta) {
    background.update(delta);
  },
  render(context) {
    background.render(context);
    context.textAlign = "center";
    context.fillStyle = THEME.warmCream;
    context.font = "600 38px Cinzel, Georgia, serif";
    context.fillText("HOROLOGY PLANISPHERE", game.width / 2, game.height / 2);
    context.font = "500 18px Cormorant Garamond, Georgia, serif";
    context.fillStyle = THEME.antiqueGold;
    context.fillText("THE ENCHANTED CELESTIAL CLOCK", game.width / 2, game.height / 2 + 38);
  }
});

game.start();
