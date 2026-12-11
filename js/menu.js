const LEVEL_CARDS = [
  { id: 1, title: "The Forgotten Clock", difficulty: "Easy", mood: "A quiet blue pocketwatch." },
  { id: 2, title: "The Mirror Observatory", difficulty: "Medium", mood: "Golden mirrors under starlight." },
  { id: 3, title: "The Astral Labyrinth", difficulty: "Hard", mood: "A purple underground maze." },
  { id: 4, title: "The Broken Mainspring", difficulty: "Very Hard", mood: "A damaged clock tower." },
  { id: 5, title: "The Eternal Astral Gateway", difficulty: "Extreme", mood: "A vast golden portal chamber." }
];

const MENU_CSS = `
  .hp-screen { position:absolute; inset:0; display:grid; place-items:center; padding:24px; pointer-events:auto; }
  .hp-card { width:min(600px,100%); max-height:calc(100% - 32px); overflow:auto; padding:28px 42px; text-align:center; }
  .hp-kicker { color:var(--celestial-cyan); font:600 10px var(--font-display); letter-spacing:.3em; }
  .hp-title { margin:7px 0; color:var(--warm-cream); font:700 clamp(28px,5.5vw,48px)/1.08 var(--font-display); text-shadow:0 0 16px rgba(214,173,98,.3); }
  .hp-subtitle { margin:8px 0 20px; color:var(--antique-gold); font:600 clamp(13px,2.4vw,17px) var(--font-display); letter-spacing:.16em; }
  .hp-buttons { display:grid; gap:9px; max-width:370px; margin:0 auto; }
  .hp-buttons .clockwork-button { width:100%; }
  .hp-sound { position:absolute; top:max(20px,env(safe-area-inset-top)); right:max(22px,env(safe-area-inset-right)); }
  .hp-stats { display:flex; justify-content:center; flex-wrap:wrap; gap:12px 25px; margin-top:20px; color:var(--warm-cream); font-size:16px; }
  .hp-stats strong { color:var(--antique-gold); font-family:var(--font-display); }
  .hp-back { justify-self:start; margin-bottom:16px; }
  .hp-levels { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; text-align:left; }
  .hp-level { min-height:112px; padding:14px; color:var(--warm-cream); text-align:left; }
  .hp-level strong { display:block; margin:5px 0; color:var(--antique-gold); font:600 14px var(--font-display); }
  .hp-level small { display:block; color:var(--warm-cream); font-size:15px; }
  .hp-level:disabled { filter:grayscale(.55); opacity:.5; cursor:not-allowed; }
  .hp-level-lock { float:right; color:var(--mystic-violet); font:600 10px var(--font-display); letter-spacing:.12em; }
  .hp-copy { color:var(--warm-cream); font-size:18px; line-height:1.35; text-align:left; }
  .hp-copy h3 { margin:15px 0 3px; color:var(--antique-gold); font:600 15px var(--font-display); }
  .hp-setting { display:flex; justify-content:space-between; align-items:center; gap:20px; padding:12px 0; border-bottom:1px solid rgba(214,173,98,.28); color:var(--warm-cream); font-size:18px; text-align:left; }
  .hp-setting select { min-width:125px; color:var(--midnight-blue); background:var(--warm-cream); }
  .hp-setting input { accent-color:var(--antique-gold); }
  .hp-credit { color:var(--warm-cream); font-size:19px; line-height:1.5; }
  @media(max-width:560px) {
    .hp-card { padding:24px 20px; }
    .hp-levels { grid-template-columns:1fr; overflow:auto; }
    .hp-level { min-height:88px; }
    .hp-sound { top:12px; right:12px; }
  }
`;

export class Menu {
  constructor(game, { onAction = () => {}, getStats = () => ({}), getSettings = () => ({}) } = {}) {
    this.game = game;
    this.layer = game.interfaceLayer;
    this.onAction = onAction;
    this.getStats = getStats;
    this.getSettings = getSettings;
    this.screen = "main";
    this.settings = { ...getSettings() };
    this.handleClick = this.handleClick.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.layer.addEventListener("click", this.handleClick);
  }

  enter() {
    window.addEventListener("keydown", this.handleKeyDown);
    this.showMain();
  }

  exit() {
    window.removeEventListener("keydown", this.handleKeyDown);
    this.layer.replaceChildren();
    this.layer.style.pointerEvents = "none";
  }

  showMain() {
    const stats = this.getStats();
    this.screen = "main";
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${MENU_CSS}</style>
      <button class="clockwork-button hp-sound" data-action="sound">${stats.sound ? "SOUND: ON" : "SOUND: OFF"}</button>
      <section class="hp-screen screen-arrive" aria-label="Main menu">
        <div class="hp-card parchment-panel">
          <div class="hp-kicker">A forgotten kingdom awaits</div>
          <h1 class="hp-title celestial-glow">HOROLOGY<br>PLANISPHERE</h1>
          <p class="hp-subtitle">THE ENCHANTED CELESTIAL CLOCK</p>
          <nav class="hp-buttons" aria-label="Main menu actions">
            <button class="clockwork-button" data-action="start">START ADVENTURE</button>
            <button class="clockwork-button" data-action="levels">LEVEL SELECT</button>
            <button class="clockwork-button" data-action="howto">HOW TO PLAY</button>
            <button class="clockwork-button" data-action="settings">SETTINGS</button>
            <button class="clockwork-button" data-action="credits">CREDITS</button>
          </nav>
          <div class="hp-stats">
            <span>RESTORED <strong>${stats.completed || 0}/5</strong></span>
            <span>BEST TIME <strong>${stats.bestTime || "—"}</strong></span>
            <span>PROGRESS <strong>${stats.progress || 0}%</strong></span>
          </div>
        </div>
      </section>`;
  }

  showLevelSelect(progress = { unlocked: 1 }) {
    this.screen = "levels";
    const cards = LEVEL_CARDS.map((level) => {
      const state = progress.levels?.[level.id] || progress[level.id] || {};
      const unlocked = level.id <= progress.unlocked;
      const stars = state.stars || 0;
      return `<button class="clockwork-button hp-level" data-level="${level.id}" ${unlocked ? "" : "disabled"}>
        <span class="hp-level-lock">${unlocked ? "" : "LOCKED"}</span>
        <span>LEVEL ${String(level.id).padStart(2, "0")} · ${level.difficulty}</span>
        <strong>${level.title}</strong>
        <small>${level.mood}</small>
        <small>BEST ${state.bestTime || "—"} · ${"★".repeat(stars)}${"☆".repeat(3 - stars)}</small>
      </button>`;
    }).join("");
    this.renderPanel("Select a chapter", "LEVEL SELECT", `
      <div class="hp-levels">${cards}</div>`,
    "BACK");
  }

  showHowToPlay() {
    this.screen = "howto";
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${MENU_CSS}</style>
      <section class="hp-screen screen-arrive">
        <div class="hp-card parchment-panel">
          <button class="clockwork-button hp-back" data-action="back">BACK</button>
          <div class="hp-kicker">The clockkeeper's primer</div>
          <h2 class="hp-title">HOW TO PLAY</h2>
          <div class="hp-copy">
            <h3>Restore the celestial clock</h3>
            <p>Rotate the brass star wheels until their constellations align. Operate the escapement to release the mechanism, then guide celestial light through the mirror array to each star node and awaken the portal.</p>
            <h3>Controls</h3>
            <p>A / Left and D / Right rotate the selected wheel. W / Up and S / Down select a mechanism. Space activates the escapement. E switches a mirror by exactly 45 degrees. H shows a hint. Escape pauses or resumes the chapter.</p>
            <h3>Careful clockkeeping</h3>
            <p>Follow the constellation sequence, mind each mirror's eight exact orientations, use hints wisely, and avoid slipping mainspring coils. Complete the level before its energy or time runs out.</p>
          </div>
          <button class="clockwork-button" data-action="back">RETURN</button>
        </div>
      </section>`;
  }

  showSettings(onBack = () => this.showMain()) {
    this.screen = "settings";
    this.settingsBack = onBack;
    this.settings = { ...this.getSettings() };
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${MENU_CSS}</style>
      <section class="hp-screen screen-arrive">
        <div class="hp-card parchment-panel">
          <button class="clockwork-button hp-back" data-action="back">BACK</button>
          <div class="hp-kicker">Tune the observatory</div>
          <h2 class="hp-title">SETTINGS</h2>
          <label class="hp-setting">Music volume <input type="range" min="0" max="1" step="0.05" data-setting="musicVolume" value="${this.settings.musicVolume}"></label>
          <label class="hp-setting">Effects volume <input type="range" min="0" max="1" step="0.05" data-setting="effectsVolume" value="${this.settings.effectsVolume}"></label>
          <label class="hp-setting">Mute all audio <input type="checkbox" data-setting="muted" ${this.settings.muted ? "checked" : ""}></label>
          <label class="hp-setting">Animation quality
            <select data-setting="quality">
              <option value="low" ${this.settings.quality === "low" ? "selected" : ""}>Low</option>
              <option value="medium" ${this.settings.quality === "medium" ? "selected" : ""}>Medium</option>
              <option value="high" ${this.settings.quality === "high" ? "selected" : ""}>High</option>
            </select>
          </label>
          <label class="hp-setting">Fullscreen <input type="checkbox" data-setting="fullscreen" ${this.settings.fullscreen ? "checked" : ""}></label>
          <label class="hp-setting">Control sensitivity <input type="range" min="0.5" max="2" step="0.1" data-setting="sensitivity" value="${this.settings.sensitivity}"></label>
          <button class="clockwork-button" data-action="back">RETURN</button>
        </div>
      </section>`;
    this.layer.querySelectorAll("[data-setting]").forEach((input) => {
      const eventName = input.type === "range" ? "input" : "change";
      input.addEventListener(eventName, () => {
        const value = input.type === "checkbox" ? input.checked :
          input.type === "range" ? Number(input.value) : input.value;
        this.settings[input.dataset.setting] = value;
        this.onAction("setting", { name: input.dataset.setting, value });
      });
    });
  }

  showCredits() {
    this.screen = "credits";
    this.renderPanel("Crafted with brass, starlight, and patience", "CREDITS", `
      <p class="hp-credit">A small independent fantasy puzzle adventure.<br>Illustrations and sound are procedurally drawn and synthesized in code.<br>Built with HTML Canvas, CSS, JavaScript, and the Web Audio API.</p>`,
    "RETURN");
  }

  showIntro(levelId, onBegin, onBack = () => this.showMain()) {
    this.screen = "intro";
    const level = LEVEL_CARDS.find((entry) => entry.id === levelId);
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${MENU_CSS}</style>
      <section class="hp-screen screen-arrive">
        <div class="hp-card parchment-panel">
          <div class="hp-kicker">Chapter ${level.id} · ${level.difficulty}</div>
          <h2 class="hp-title">${level.title}</h2>
          <p class="hp-copy">${level.mood} Restore the celestial clock and open the sky portal.</p>
          <div class="hp-buttons">
            <button class="clockwork-button" data-action="begin">ENTER THE CLOCK</button>
            <button class="clockwork-button" data-action="back">RETURN TO MENU</button>
          </div>
        </div>
      </section>`;
    this.layer.querySelector('[data-action="begin"]').addEventListener("click", onBegin);
    this.layer.querySelector('[data-action="back"]').addEventListener("click", onBack);
  }

  showPanel(action) {
    if (action === "howto") return this.showHowToPlay();
    if (action === "settings") return this.showSettings();
    if (action === "credits") return this.showCredits();
    if (action === "back") {
      if (this.screen === "settings" && this.settingsBack) {
        const onBack = this.settingsBack;
        this.settingsBack = null;
        return onBack();
      }
      return this.showMain();
    }
    if (action === "levels") return this.onAction("levels");
    if (action === "start") return this.onAction("start");
    if (action === "sound") return this.onAction("sound");
    if (action === "begin") return this.onAction("begin");
  }

  renderPanel(kicker, title, content, backLabel) {
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${MENU_CSS}</style>
      <section class="hp-screen screen-arrive">
        <div class="hp-card parchment-panel">
          <button class="clockwork-button hp-back" data-action="back">${backLabel}</button>
          <div class="hp-kicker">${kicker}</div>
          <h2 class="hp-title">${title}</h2>
          ${content}
        </div>
      </section>`;
    this.layer.querySelector('[data-action="back"]').addEventListener("click", () => this.showMain());
  }

  handleClick(event) {
    const levelButton = event.target.closest("[data-level]");
    if (levelButton && !levelButton.disabled) {
      this.onAction("select-level", Number(levelButton.dataset.level));
      return;
    }
    const button = event.target.closest("[data-action]");
    if (button) this.showPanel(button.dataset.action);
  }

  handleKeyDown(event) {
    if (event.code === "Escape" && this.screen !== "main") this.showMain();
    if (this.screen === "levels" && /^Digit[1-5]$/.test(event.code)) {
      const id = Number(event.code.slice(-1));
      const button = this.layer.querySelector(`[data-level="${id}"]`);
      if (button && !button.disabled) this.onAction("select-level", id);
    }
    if (this.screen === "main" && event.code === "Enter") this.onAction("start");
  }
}
