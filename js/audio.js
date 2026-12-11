const EFFECT_FREQUENCIES = Object.freeze({
  click: 440,
  gear: 260,
  escapement: 520,
  mirror: 660,
  success: 880,
  timeout: 150
});

export class AudioSystem {
  constructor(settings) {
    this.context = null;
    this.musicVolume = settings.musicVolume;
    this.effectsVolume = settings.effectsVolume;
    this.muted = settings.muted;
    this.musicPaused = false;
    this.musicNodes = null;
    this.musicIntensity = 0.5;
  }

  updateSettings(settings) {
    this.musicVolume = settings.musicVolume;
    this.effectsVolume = settings.effectsVolume;
    this.muted = settings.muted;
    this.applyVolumes();
  }

  ensureContext() {
    if (!this.context) {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) throw new Error("Web Audio API is not available in this browser");
      this.context = new AudioContextConstructor();
      this.musicGain = this.context.createGain();
      this.effectsGain = this.context.createGain();
      this.musicGain.connect(this.context.destination);
      this.effectsGain.connect(this.context.destination);
      this.applyVolumes();
    }
    if (this.context.state === "suspended") {
      this.context.resume().catch((error) => console.error("Could not resume audio:", error));
    }
    return this.context;
  }

  applyVolumes() {
    if (!this.context) return;
    const now = this.context.currentTime;
    const musicLevel = this.muted || this.musicPaused ? 0 : this.musicVolume;
    const effectsLevel = this.muted ? 0 : this.effectsVolume;
    this.musicGain.gain.setTargetAtTime(musicLevel, now, 0.04);
    this.effectsGain.gain.setTargetAtTime(effectsLevel, now, 0.02);
  }

  startMusic(intensity = 0.5) {
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1) {
      throw new RangeError("Music intensity must be between zero and one");
    }
    const context = this.ensureContext();
    this.musicIntensity = intensity;
    if (!this.musicNodes) {
      const lowTone = context.createOscillator();
      const highTone = context.createOscillator();
      const lowGain = context.createGain();
      const highGain = context.createGain();
      lowTone.type = "sine";
      highTone.type = "triangle";
      lowTone.frequency.value = 110;
      highTone.frequency.value = 164.81 + intensity * 65;
      lowGain.gain.value = 0.24;
      highGain.gain.value = 0.035 + intensity * 0.04;
      lowTone.connect(lowGain);
      highTone.connect(highGain);
      lowGain.connect(this.musicGain);
      highGain.connect(this.musicGain);
      lowTone.start();
      highTone.start();
      this.musicNodes = { lowTone, highTone };
    } else {
      this.musicNodes.highTone.frequency.setTargetAtTime(
        164.81 + intensity * 65,
        context.currentTime,
        0.2
      );
    }
    this.musicPaused = false;
    this.applyVolumes();
  }

  pauseMusic() {
    this.musicPaused = true;
    this.applyVolumes();
  }

  resumeMusic() {
    this.musicPaused = false;
    this.ensureContext();
    this.applyVolumes();
  }

  stopMusic() {
    if (this.musicNodes) {
      this.musicNodes.lowTone.stop();
      this.musicNodes.highTone.stop();
      this.musicNodes.lowTone.disconnect();
      this.musicNodes.highTone.disconnect();
      this.musicNodes = null;
    }
    this.musicPaused = false;
    this.applyVolumes();
  }

  playEffect(name) {
    const frequency = EFFECT_FREQUENCIES[name];
    if (!frequency) throw new RangeError(`Unknown sound effect: ${name}`);
    if (this.muted || this.effectsVolume === 0) return;
    const context = this.ensureContext();
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const start = context.currentTime;
    oscillator.type = name === "timeout" ? "sawtooth" : "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.connect(envelope);
    envelope.connect(this.effectsGain);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(0.65, start + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
    oscillator.start(start);
    oscillator.stop(start + 0.24);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      envelope.disconnect();
    }, { once: true });
  }
}
