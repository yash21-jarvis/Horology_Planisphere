import { THEME } from "./theme.js";
import { pathVisits, traceLight } from "./optics.js";
import { getLevel } from "./levels.js";
import { CountdownTimer } from "./timer.js";
import { HintSequence } from "./hints.js";
import { starsForTimeRemaining } from "./results.js";

const WHEEL_LAYOUT = [
  { x: 265, y: 334, radius: 83 },
  { x: 480, y: 334, radius: 83 },
  { x: 695, y: 334, radius: 83 }
];
const MIRROR_LAYOUT = Object.freeze({ x: 270, y: 198, cell: 60 });

export class EscapementSequence {
  constructor(wheels, requiredOrder = wheels.map((_, index) => index)) {
    if (!Array.isArray(requiredOrder) || requiredOrder.length !== wheels.length ||
      requiredOrder.some((index) => !Number.isInteger(index) || index < 0 || index >= wheels.length) ||
      new Set(requiredOrder).size !== wheels.length) {
      throw new RangeError("The escapement sequence must list every wheel exactly once");
    }
    this.wheels = wheels;
    this.requiredOrder = [...requiredOrder];
    this.progress = 0;
    this.locked = wheels.map(() => false);
  }

  get complete() {
    return this.progress === this.requiredOrder.length;
  }

  get requiredWheel() {
    return this.complete ? null : this.requiredOrder[this.progress];
  }

  activate(wheelIndex) {
    if (this.complete) return "complete";
    if (wheelIndex !== this.requiredWheel) return "wrong-order";
    if (!this.wheels[wheelIndex].aligned) return "misaligned";
    this.locked[wheelIndex] = true;
    this.progress += 1;
    return this.complete ? "complete" : "advanced";
  }
}

export class StarWheel {
  constructor(target, orientation = 0) {
    if (!Number.isInteger(target) || target < 0 || target > 7) {
      throw new RangeError("A star wheel target must be an integer from 0 to 7");
    }
    this.target = target;
    this.orientation = this.normalize(orientation);
  }

  normalize(value) {
    return ((value % 8) + 8) % 8;
  }

  rotate(steps) {
    if (!Number.isInteger(steps)) throw new TypeError("Rotation steps must be an integer");
    this.orientation = this.normalize(this.orientation + steps);
    return this.orientation;
  }

  get aligned() {
    return this.orientation === this.target;
  }
}

export class PuzzleBoard {
  constructor(game, {
    onMenu = () => {},
    onRestart = () => {},
    onNext = () => {},
    onComplete = () => {},
    onSettings = () => {},
    onSound = () => {},
    onPause = () => {},
    onResume = () => {},
    sensitivity = 1,
    level = getLevel(1)
  } = {}) {
    this.game = game;
    this.canvas = game.canvas;
    this.layer = game.interfaceLayer;
    this.onMenu = onMenu;
    this.onRestart = onRestart;
    this.onNext = onNext;
    this.onComplete = onComplete;
    this.onSettings = onSettings;
    this.onSound = onSound;
    this.onPause = onPause;
    this.onResume = onResume;
    this.sensitivity = sensitivity;
    this.level = level;
    this.timer = new CountdownTimer(level.timeLimit);
    this.hints = new HintSequence(level.hints);
    this.wheels = level.wheelTargets.map((target, index) =>
      new StarWheel(target, level.initialOrientations[index])
    );
    this.sequence = new EscapementSequence(this.wheels, level.wheelSequence);
    this.selected = 0;
    this.selectedMirror = 0;
    this.stage = "wheels";
    this.mirrors = [];
    this.hazards = [];
    this.lightPath = [];
    this.lightResult = null;
    this.mirrorStatus = "";
    this.completed = false;
    this.paused = false;
    this.settingsOpen = false;
    this.orientationBlocked = false;
    this.handlePointer = this.handlePointer.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.canvas.addEventListener("pointerdown", this.handlePointer);
    this.layer.addEventListener("click", this.handleClick);
    window.addEventListener("keydown", this.handleKeyDown);
    this.renderHud();
  }

  destroy() {
    this.canvas.removeEventListener("pointerdown", this.handlePointer);
    this.layer.removeEventListener("click", this.handleClick);
    window.removeEventListener("keydown", this.handleKeyDown);
    this.layer.replaceChildren();
    this.layer.style.pointerEvents = "none";
  }

  renderHud() {
    this.layer.style.pointerEvents = "auto";
    const litNodes = this.countLitNodes();
    this.layer.innerHTML = `<style>
      .pb-hud { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:space-between; padding:max(20px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left)); pointer-events:none; }
      .pb-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; }
      .pb-top .clockwork-button { pointer-events:auto; }
      .pb-label { padding:11px 16px; color:var(--warm-cream); border:1px solid var(--antique-gold); background:rgba(16,26,53,.86); font:600 13px var(--font-display); letter-spacing:.12em; }
      .pb-label strong { display:block; margin-top:4px; color:var(--antique-gold); font-size:17px; }
      .pb-target { text-align:center; }
      .pb-timer { min-width:90px; text-align:center; }
      .pb-hint { position:absolute; top:94px; left:50%; width:min(440px,calc(100% - 32px)); margin:0; padding:10px 16px; color:var(--warm-cream); border:1px solid var(--celestial-cyan); background:rgba(16,26,53,.92); text-align:center; font-size:17px; transform:translateX(-50%); }
      .pb-controls { display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:9px; pointer-events:auto; }
      .pb-controls .clockwork-button { min-width:142px; }
      .pb-status { min-width:180px; color:var(--warm-cream); text-align:center; font:600 13px var(--font-display); letter-spacing:.08em; }
      .pb-step { display:inline-block; min-width:22px; margin:0 3px; padding:3px; color:var(--warm-cream); border:1px solid var(--brass); }
      .pb-step[aria-current="step"] { color:var(--midnight-blue); border-color:var(--celestial-cyan); background:var(--celestial-cyan); }
      .pb-step[data-done="true"] { color:var(--antique-gold); border-color:var(--antique-gold); }
      .pb-complete { position:absolute; inset:0; display:grid; place-items:center; padding:24px; background:rgba(16,26,53,.72); pointer-events:auto; }
      .pb-complete-card { max-width:440px; padding:26px 36px; text-align:center; }
      .pb-complete-card h2 { color:var(--antique-gold); font:700 30px var(--font-display); }
      .pb-complete-card p { color:var(--warm-cream); font-size:18px; }
      .pb-orientation { position:absolute; inset:0; z-index:2; display:grid; place-items:center; padding:24px; background:rgba(16,26,53,.94); text-align:center; pointer-events:auto; }
      .pb-orientation-card { max-width:420px; padding:26px 34px; }
      .pb-orientation-card h2 { color:var(--antique-gold); font:700 26px var(--font-display); }
      .pb-orientation-card p { color:var(--warm-cream); font-size:19px; }
      @media(max-width:600px) {
        .pb-hud { padding:12px; }
        .pb-top { flex-wrap:wrap; gap:6px; }
        .pb-label { padding:8px 10px; font-size:10px; }
        .pb-label strong { font-size:13px; }
        .pb-controls { gap:6px; }
        .pb-controls .clockwork-button { min-width:calc(50% - 6px); padding:10px 12px; font-size:11px; }
        .pb-status { min-width:100%; order:-1; }
      }
    </style>
    <div class="pb-hud" aria-label="Puzzle controls">
      <div class="pb-top">
        <div class="pb-label">CHAPTER ${String(this.level.id).padStart(2, "0")}<strong>${this.level.title.toUpperCase()}</strong></div>
        ${this.stage === "wheels"
          ? '<div class="pb-label pb-target">CONSTELLATION SEQUENCE<strong class="pb-sequence"></strong></div>'
          : `<div class="pb-label pb-target">PORTAL RECEIVER<strong>STAR NODES · <span class="pb-node-count">${litNodes}/${this.level.starNodes.length}</span></strong></div>`}
        <div class="pb-label pb-timer">TIME REMAINING<strong class="pb-time">${this.timer.displayTime}</strong></div>
        <button class="clockwork-button" data-puzzle-action="pause">PAUSE</button>
        <button class="clockwork-button" data-puzzle-action="menu">MAIN MENU</button>
      </div>
      <p class="pb-hint" aria-live="polite" hidden></p>
      <div class="pb-controls">
        ${this.stage === "wheels"
          ? '<button class="clockwork-button" data-puzzle-action="previous">PREVIOUS WHEEL</button>'
          : '<button class="clockwork-button" data-puzzle-action="previous">PREVIOUS MIRROR</button>'}
        <button class="clockwork-button" data-puzzle-action="rotate-left">ROTATE LEFT</button>
        <span class="pb-status" aria-live="polite"></span>
        <button class="clockwork-button" data-puzzle-action="rotate-right">ROTATE RIGHT</button>
        ${this.stage === "wheels"
          ? '<button class="clockwork-button" data-puzzle-action="select-next">NEXT WHEEL</button><button class="clockwork-button" data-puzzle-action="escapement">OPERATE ESCAPEMENT</button>'
          : '<button class="clockwork-button" data-puzzle-action="select-next">NEXT MIRROR</button>'}
        <button class="clockwork-button" data-puzzle-action="hint">HINT</button>
      </div>
    </div>`;
    if (this.stage === "wheels") this.updateStatus();
    else this.updateMirrorStatus();
    this.handleResize();
  }

  updateStatus() {
    const status = this.layer.querySelector(".pb-status");
    if (status) {
      const wheel = this.wheels[this.selected];
      const required = this.sequence.requiredWheel;
      status.textContent = this.sequence.complete
        ? "THE CONSTELLATION SEQUENCE IS COMPLETE"
        : this.sequence.locked[this.selected]
          ? `WHEEL ${this.selected + 1} SEALED`
          : this.selected === required
            ? `WHEEL ${this.selected + 1} · ${wheel.orientation}/7 · TARGET ${wheel.target}`
            : `SEQUENCE REQUIRES WHEEL ${required + 1}`;
    }
    const sequence = this.layer.querySelector(".pb-sequence");
    if (sequence) {
      sequence.innerHTML = this.sequence.requiredOrder.map((wheelIndex, index) => {
        const current = index === this.sequence.progress;
        const done = index < this.sequence.progress;
        return `<span class="pb-step" ${current ? 'aria-current="step"' : ""} data-done="${done}">${this.wheels[wheelIndex].target}</span>`;
      }).join("");
    }
    if (this.sequence.complete && this.stage === "wheels" && !this.completed) this.startMirrorStage();
  }

  startMirrorStage() {
    this.stage = "mirrors";
    this.mirrors = this.level.mirrors.map((mirror) => ({ ...mirror }));
    this.hazards = this.level.hazards.map((hazard) => ({ ...hazard }));
    this.renderHud();
    this.updateMirrorPath();
  }

  updateMirrorStatus() {
    const status = this.layer.querySelector(".pb-status");
    if (status) {
      const mirror = this.mirrors[this.selectedMirror];
      status.textContent = this.completed
        ? "THE PORTAL RECEIVES THE CELESTIAL LIGHT"
        : `MIRROR ${this.selectedMirror + 1} · ${mirror.orientation * 45}° · ${this.countLitNodes()}/${this.level.starNodes.length} NODES · ${this.mirrorStatus}`;
    }
  }

  countLitNodes() {
    return this.level.starNodes.filter((node) => pathVisits(this.lightPath, [node])).length;
  }

  showHint() {
    const hint = this.hints.next();
    const hintPanel = this.layer.querySelector(".pb-hint");
    if (hintPanel && hint) {
      hintPanel.textContent = hint;
      hintPanel.hidden = false;
    }
  }

  updateMirrorPath() {
    this.lightResult = traceLight({
      origin: this.level.lightOrigin,
      direction: this.level.lightDirection,
      mirrors: this.mirrors,
      hazards: this.hazards,
      width: this.level.mirrorGrid.width,
      height: this.level.mirrorGrid.height
    });
    this.lightPath = this.lightResult.path;
    const nodeCount = this.layer.querySelector(".pb-node-count");
    if (nodeCount) nodeCount.textContent = `${this.countLitNodes()}/${this.level.starNodes.length}`;
    const allNodesLit = pathVisits(this.lightPath, this.level.starNodes);
    const portalReached = pathVisits(this.lightPath, [this.level.portalNode]);
    this.mirrorStatus = allNodesLit && portalReached
      ? "PORTAL OPEN"
      : this.lightResult.reason === "loop"
        ? "LIGHT TRAPPED IN A LOOP"
        : this.lightResult.reason === "hazard"
          ? "MAINSPRING COIL BLOCKS THE BEAM"
        : "LIGHT ALL NODES AND OPEN THE PORTAL";
    this.updateMirrorStatus();
    if (allNodesLit && portalReached && !this.completed) this.complete();
  }

  complete() {
    this.completed = true;
    this.onSound("success");
    const elapsed = this.timer.duration - this.timer.remaining;
    const stars = starsForTimeRemaining(this.timer.remaining, this.timer.duration);
    this.onComplete({ levelId: this.level.id, elapsed, stars });
    const isFinal = this.level.id === 5;
    const modal = document.createElement("section");
    modal.className = "pb-complete screen-arrive";
    modal.innerHTML = `<div class="pb-complete-card parchment-panel">
      <div class="hp-kicker">The observatory answers</div>
      <h2>${isFinal ? "THE ETERNAL GATEWAY IS RESTORED" : "CHAPTER RESTORED"}</h2>
      <p>Celestial light reaches every star node. Your performance: ${"★".repeat(stars)}${"☆".repeat(3 - stars)}</p>
      <p>TIME ${this.timer.displayTime} · BEST POSSIBLE ${stars} STARS</p>
      <div class="hp-buttons">
        ${isFinal
          ? '<button class="clockwork-button" data-puzzle-action="restart">PLAY AGAIN</button>'
          : '<button class="clockwork-button" data-puzzle-action="next-chapter">NEXT CHAPTER</button>'}
        <button class="clockwork-button" data-puzzle-action="restart">REPLAY CHAPTER</button>
        <button class="clockwork-button" data-puzzle-action="menu">RETURN TO MENU</button>
      </div>
    </div>`;
    this.layer.querySelector(".pb-hud").append(modal);
  }

  update(delta) {
    if (this.completed || this.paused || this.orientationBlocked) return;
    this.timer.update(delta);
    const timeLabel = this.layer.querySelector(".pb-time");
    if (timeLabel) timeLabel.textContent = this.timer.displayTime;
    if (this.timer.expired) this.finishOnTimeout();
  }

  finishOnTimeout() {
    if (this.completed) return;
    this.completed = true;
    this.onSound("timeout");
    const modal = document.createElement("section");
    modal.className = "pb-complete screen-arrive";
    modal.innerHTML = `<div class="pb-complete-card parchment-panel">
      <div class="hp-kicker">The clock runs silent</div>
      <h2>TIME HAS RUN OUT</h2>
      <p>Wind the mechanism and try this chapter again.</p>
      <div class="hp-buttons">
        <button class="clockwork-button" data-puzzle-action="restart">RESTART CHAPTER</button>
        <button class="clockwork-button" data-puzzle-action="menu">RETURN TO MENU</button>
      </div>
    </div>`;
    this.layer.querySelector(".pb-hud").append(modal);
  }

  rotate(steps) {
    if (this.completed) return;
    const adjustedSteps = Math.sign(steps) * Math.max(1, Math.round(Math.abs(steps) * this.sensitivity));
    if (this.stage === "mirrors") {
      const mirror = this.mirrors[this.selectedMirror];
      mirror.orientation = ((mirror.orientation + adjustedSteps) % 8 + 8) % 8;
      this.onSound("mirror");
      this.updateMirrorPath();
      return;
    }
    if (this.sequence.locked[this.selected]) return;
    this.wheels[this.selected].rotate(adjustedSteps);
    this.onSound("gear");
    this.updateStatus();
  }

  activateEscapement() {
    if (this.completed) return;
    const result = this.sequence.activate(this.selected);
    if (result === "wrong-order") {
      const status = this.layer.querySelector(".pb-status");
      if (status) status.textContent = `THE ESCAPEMENT REQUIRES WHEEL ${this.sequence.requiredWheel + 1}`;
      return;
    }
    if (result === "misaligned") {
      const status = this.layer.querySelector(".pb-status");
      if (status) status.textContent = `ALIGN WHEEL ${this.selected + 1} BEFORE ACTIVATING`;
      return;
    }
    this.onSound("escapement");
    if (!this.sequence.complete) this.select(this.sequence.requiredWheel);
    else this.updateStatus();
  }

  select(index) {
    if (this.stage === "mirrors") {
      this.selectedMirror = ((index % this.mirrors.length) + this.mirrors.length) % this.mirrors.length;
      this.updateMirrorStatus();
      return;
    }
    this.selected = ((index % this.wheels.length) + this.wheels.length) % this.wheels.length;
    this.updateStatus();
  }

  selectRelative(steps) {
    const current = this.stage === "mirrors" ? this.selectedMirror : this.selected;
    this.select(current + steps);
  }

  handleClick(event) {
    const button = event.target.closest("[data-puzzle-action]");
    if (!button) return;
    const action = button.dataset.puzzleAction;
    if (action === "menu") this.onMenu();
    else if (action === "restart") this.onRestart();
    else if (action === "next-chapter") this.onNext();
    else if (action === "pause") this.pause();
    else if (action === "resume") this.resume();
    else if (action === "settings") this.openSettings();
    else if (action === "previous") this.selectRelative(-1);
    else if (action === "select-next") this.selectRelative(1);
    else if (action === "rotate-left") this.rotate(-1);
    else if (action === "rotate-right") this.rotate(1);
    else if (action === "escapement") this.activateEscapement();
    else if (action === "hint") this.showHint();
  }

  handlePointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - this.game.offsetX) / this.game.scale;
    const y = (event.clientY - rect.top - this.game.offsetY) / this.game.scale;
    if (this.stage === "mirrors") {
      const column = Math.floor((x - MIRROR_LAYOUT.x) / MIRROR_LAYOUT.cell);
      const row = Math.floor((y - MIRROR_LAYOUT.y) / MIRROR_LAYOUT.cell);
      const index = this.mirrors.findIndex((mirror) => mirror.x === column && mirror.y === row);
      if (index >= 0) this.select(index);
      return;
    }
    const index = WHEEL_LAYOUT.findIndex((wheel) =>
      Math.hypot(x - wheel.x, y - wheel.y) <= wheel.radius + 22
    );
    if (index >= 0) this.select(index);
  }

  handleKeyDown(event) {
    if (this.orientationBlocked) return;
    if (event.code === "Escape") {
      if (this.settingsOpen) this.showPause();
      else if (this.paused) this.resume();
      else this.pause();
      return;
    }
    if (this.paused) return;
    if (event.code === "KeyA" || event.code === "ArrowLeft") this.rotate(-1);
    else if (event.code === "KeyD" || event.code === "ArrowRight") this.rotate(1);
    else if (event.code === "KeyW" || event.code === "ArrowUp") this.selectRelative(-1);
    else if (event.code === "KeyS" || event.code === "ArrowDown") this.selectRelative(1);
    else if (event.code === "Space") this.activateEscapement();
    else if (event.code === "KeyE" && this.stage === "mirrors") this.rotate(1);
    else if (event.code === "KeyH") this.showHint();
    else return;
    event.preventDefault();
  }

  pause() {
    if (this.completed || this.paused) return;
    this.paused = true;
    this.onPause();
    this.showPause();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.settingsOpen = false;
    this.onResume();
    this.renderHud();
  }

  openSettings() {
    this.settingsOpen = true;
    this.onSettings(() => this.showPause());
  }

  showPause() {
    this.paused = true;
    this.settingsOpen = false;
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>
      .pb-pause { position:absolute; inset:0; display:grid; place-items:center; padding:24px; background:rgba(16,26,53,.78); pointer-events:auto; }
      .pb-pause-card { width:min(440px,100%); padding:28px 36px; text-align:center; }
      .pb-pause-card h2 { color:var(--antique-gold); font:700 32px var(--font-display); }
      .pb-pause-actions { display:grid; gap:10px; }
      .pb-pause-actions .clockwork-button { width:100%; }
    </style>
    <section class="pb-pause screen-arrive" aria-label="Paused">
      <div class="pb-pause-card parchment-panel">
        <div class="hp-kicker">The clock stands still</div>
        <h2>PAUSED</h2>
        <div class="pb-pause-actions">
          <button class="clockwork-button" data-puzzle-action="resume">RESUME</button>
          <button class="clockwork-button" data-puzzle-action="restart">RESTART CHAPTER</button>
          <button class="clockwork-button" data-puzzle-action="settings">SETTINGS</button>
          <button class="clockwork-button" data-puzzle-action="menu">MAIN MENU</button>
        </div>
      </div>
    </section>`;
  }

  handleResize() {
    const shouldBlock = window.innerWidth <= 700 && window.innerHeight > window.innerWidth;
    this.orientationBlocked = shouldBlock;
    const existing = this.layer.querySelector(".pb-orientation");
    if (shouldBlock && !existing) {
      const prompt = document.createElement("section");
      prompt.className = "pb-orientation screen-arrive";
      prompt.innerHTML = `<div class="pb-orientation-card parchment-panel">
        <div class="hp-kicker">A wider sky awaits</div>
        <h2>ROTATE YOUR DEVICE</h2>
        <p>This clockwork chamber is designed for landscape play. Turn your device to continue; your timer is paused.</p>
      </div>`;
      this.layer.append(prompt);
    } else if (!shouldBlock && existing) {
      existing.remove();
    }
  }

  render(context) {
    if (this.stage === "mirrors") {
      this.drawMirrorBoard(context);
      return;
    }
    for (let index = 0; index < WHEEL_LAYOUT.length; index += 1) {
      this.drawWheel(context, WHEEL_LAYOUT[index], this.wheels[index], index === this.selected, index);
    }
    context.textAlign = "center";
    context.fillStyle = THEME.warmCream;
    context.font = "600 20px Cinzel, Georgia, serif";
    context.fillText("TURN EACH STAR WHEEL TO ITS CELESTIAL MARK", this.game.width / 2, 205);
    context.fillStyle = THEME.antiqueGold;
    context.font = "500 15px Cormorant Garamond, Georgia, serif";
    context.fillText("Select a wheel, then rotate it one eighth-turn at a time.", this.game.width / 2, 232);
  }

  drawMirrorBoard(context) {
    const { width, height } = this.level.mirrorGrid;
    const { x, y, cell } = MIRROR_LAYOUT;
    const center = (point) => ({
      x: x + (point.x + 0.5) * cell,
      y: y + (point.y + 0.5) * cell
    });
    context.textAlign = "center";
    context.fillStyle = THEME.warmCream;
    context.font = "600 19px Cinzel, Georgia, serif";
    context.fillText("GUIDE THE CELESTIAL BEAM TO THE PORTAL", this.game.width / 2, 154);
    context.fillStyle = THEME.antiqueGold;
    context.font = "500 15px Cormorant Garamond, Georgia, serif";
    context.fillText("Select a mirror and rotate it 45° with E, A/D, or the controls.", this.game.width / 2, 177);

    context.save();
    context.strokeStyle = THEME.brass;
    context.globalAlpha = 0.44;
    context.lineWidth = 1;
    for (let column = 0; column <= width; column += 1) {
      const gridX = x + column * cell;
      context.beginPath();
      context.moveTo(gridX, y);
      context.lineTo(gridX, y + height * cell);
      context.stroke();
    }
    for (let row = 0; row <= height; row += 1) {
      const gridY = y + row * cell;
      context.beginPath();
      context.moveTo(x, gridY);
      context.lineTo(x + width * cell, gridY);
      context.stroke();
    }
    context.restore();

    for (const hazard of this.hazards) {
      this.drawMainspring(context, center(hazard));
    }

    if (this.lightPath.length > 1) {
      context.save();
      context.beginPath();
      const first = center(this.lightPath[0]);
      context.moveTo(first.x, first.y);
      for (const point of this.lightPath.slice(1)) {
        const next = center(point);
        context.lineTo(next.x, next.y);
      }
      context.strokeStyle = THEME.celestialCyan;
      context.lineWidth = 4;
      context.shadowColor = THEME.celestialCyan;
      context.shadowBlur = 16;
      context.stroke();
      context.restore();
    }

    const emitter = center(this.level.lightOrigin);
    const receiver = center(this.level.portalNode);
    this.drawOpticNode(context, emitter, THEME.antiqueGold);
    this.drawOpticNode(context, receiver, this.completed ? THEME.celestialCyan : THEME.mysticViolet);
    this.level.starNodes.forEach((node, index) => {
      const lit = pathVisits(this.lightPath, [node]);
      this.drawStarNode(context, center(node), index + 1, lit);
    });
    for (let index = 0; index < this.mirrors.length; index += 1) {
      this.drawMirror(context, center(this.mirrors[index]), this.mirrors[index], index === this.selectedMirror);
    }
    context.fillStyle = THEME.warmCream;
    context.font = "600 13px Cinzel, Georgia, serif";
    context.fillText("LIGHT SOURCE", emitter.x, emitter.y - 27);
    context.fillText("STAR NODE 06", receiver.x, receiver.y + 30);
  }

  drawStarNode(context, point, number, lit) {
    context.save();
    context.translate(point.x, point.y);
    context.beginPath();
    for (let index = 0; index < 10; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 5;
      const radius = index % 2 === 0 ? 13 : 6;
      const nodeX = Math.cos(angle) * radius;
      const nodeY = Math.sin(angle) * radius;
      if (index === 0) context.moveTo(nodeX, nodeY);
      else context.lineTo(nodeX, nodeY);
    }
    context.closePath();
    context.fillStyle = lit ? THEME.celestialCyan : THEME.royalNavy;
    context.strokeStyle = lit ? THEME.celestialCyan : THEME.antiqueGold;
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = lit ? 18 : 6;
    context.lineWidth = 2;
    context.fill();
    context.stroke();
    context.restore();
    context.fillStyle = THEME.warmCream;
    context.font = "600 12px Cinzel, Georgia, serif";
    context.textAlign = "center";
    context.fillText(String(number), point.x, point.y + 4);
  }

  drawOpticNode(context, point, color) {
    context.save();
    context.beginPath();
    context.arc(point.x, point.y, 13, 0, Math.PI * 2);
    context.fillStyle = THEME.royalNavy;
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.shadowColor = color;
    context.shadowBlur = 16;
    context.stroke();
    context.restore();
  }

  drawMainspring(context, point) {
    context.save();
    context.translate(point.x, point.y);
    context.strokeStyle = THEME.dangerRed;
    context.lineWidth = 3;
    context.shadowColor = THEME.dangerRed;
    context.shadowBlur = 10;
    context.beginPath();
    context.arc(0, 0, 15, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    for (let turn = 0; turn < 3; turn += 1) {
      const start = turn * Math.PI * 2 / 3;
      context.moveTo(Math.cos(start) * 3, Math.sin(start) * 3);
      context.lineTo(Math.cos(start + Math.PI / 3) * 12, Math.sin(start + Math.PI / 3) * 12);
    }
    context.stroke();
    context.restore();
  }

  drawMirror(context, point, mirror, selected) {
    const angle = mirror.orientation * Math.PI / 4;
    context.save();
    context.translate(point.x, point.y);
    context.rotate(angle);
    context.strokeStyle = selected ? THEME.celestialCyan : THEME.antiqueGold;
    context.lineWidth = selected ? 7 : 5;
    context.lineCap = "round";
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = selected ? 18 : 8;
    context.beginPath();
    context.moveTo(-20, 0);
    context.lineTo(20, 0);
    context.stroke();
    context.restore();
  }

  drawWheel(context, layout, wheel, selected, index) {
    const { x, y, radius } = layout;
    context.save();
    context.translate(x, y);
    context.strokeStyle = selected ? THEME.celestialCyan : THEME.brass;
    context.lineWidth = selected ? 4 : 3;
    context.shadowColor = selected ? THEME.celestialCyan : THEME.antiqueGold;
    context.shadowBlur = selected ? 18 : 8;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = THEME.antiqueGold;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, radius * 0.73, 0, Math.PI * 2);
    context.stroke();
    for (let point = 0; point < 8; point += 1) {
      const angle = (point / 8) * Math.PI * 2 - Math.PI / 2;
      const outer = radius - 5;
      const inner = radius - (point === wheel.target ? 21 : 14);
      context.strokeStyle = point === wheel.target ? THEME.celestialCyan : THEME.brass;
      context.lineWidth = point === wheel.target ? 4 : 2;
      context.beginPath();
      context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      context.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      context.stroke();
      context.fillStyle = point === wheel.target ? THEME.celestialCyan : THEME.warmCream;
      context.beginPath();
      context.arc(Math.cos(angle) * (radius - 31), Math.sin(angle) * (radius - 31), point === wheel.target ? 4 : 2, 0, Math.PI * 2);
      context.fill();
    }
    const angle = (wheel.orientation / 8) * Math.PI * 2 - Math.PI / 2;
    context.rotate(angle);
    context.strokeStyle = THEME.antiqueGold;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -radius * 0.62);
    context.stroke();
    context.fillStyle = wheel.aligned ? THEME.celestialCyan : THEME.antiqueGold;
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 15;
    context.beginPath();
    context.arc(0, -radius * 0.62, 8, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.rotate(-angle);
    context.fillStyle = THEME.warmCream;
    context.font = "600 15px Cinzel, Georgia, serif";
    context.textAlign = "center";
    context.fillText(`WHEEL ${index + 1}`, 0, radius + 28);
    context.restore();
  }
}
