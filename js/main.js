const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
let pixelRatio = 1;

function resizeCanvas() {
  pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * pixelRatio);
  canvas.height = Math.round(window.innerHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function frame() {
  context.fillStyle = "#101A35";
  context.fillRect(0, 0, window.innerWidth, window.innerHeight);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(frame);
