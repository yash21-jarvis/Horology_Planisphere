export class Game {
  constructor(canvas, interfaceLayer, { width = 960, height = 640, maxDelta = 0.05 } = {}) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.interfaceLayer = interfaceLayer;
    this.width = width;
    this.height = height;
    this.maxDelta = maxDelta;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.states = new Map();
    this.currentState = null;
    this.stateName = "";
    this.running = false;
    this.lastTime = 0;
    this.frame = this.frame.bind(this);
    this.resize = this.resize.bind(this);
    window.addEventListener("resize", this.resize);
    this.resize();
  }

  addState(name, state) {
    if (this.states.has(name)) throw new Error(`State already registered: ${name}`);
    this.states.set(name, state);
    return this;
  }

  changeState(name, payload) {
    const next = this.states.get(name);
    if (!next) throw new Error(`Unknown game state: ${name}`);
    this.currentState?.exit?.();
    this.currentState = next;
    this.stateName = name;
    next.enter?.(payload);
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    this.canvas.width = Math.round(viewportWidth * ratio);
    this.canvas.height = Math.round(viewportHeight * ratio);
    this.scale = Math.min(viewportWidth / this.width, viewportHeight / this.height);
    this.offsetX = (viewportWidth - this.width * this.scale) / 2;
    this.offsetY = (viewportHeight - this.height * this.scale) / 2;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.context.fillStyle = "#101A35";
    this.context.fillRect(0, 0, viewportWidth, viewportHeight);
    this.context.setTransform(
      ratio * this.scale, 0, 0, ratio * this.scale,
      ratio * this.offsetX, ratio * this.offsetY
    );
    this.currentState?.resize?.(this.width, this.height);
  }

  start(initialState = "menu") {
    if (this.running) return;
    this.running = true;
    this.changeState(initialState);
    this.lastTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
  }

  frame(timestamp) {
    if (!this.running) return;
    const delta = Math.min(this.maxDelta, Math.max(0, (timestamp - this.lastTime) / 1000));
    this.lastTime = timestamp;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    this.context.fillStyle = "#101A35";
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.context.setTransform(
      ratio * this.scale, 0, 0, ratio * this.scale,
      ratio * this.offsetX, ratio * this.offsetY
    );
    this.currentState?.update?.(delta);
    this.currentState?.render?.(this.context, delta);
    requestAnimationFrame(this.frame);
  }
}
