export class CountdownTimer {
  constructor(durationSeconds) {
    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      throw new RangeError("Timer duration must be a positive number of seconds");
    }
    this.duration = durationSeconds;
    this.remaining = durationSeconds;
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta < 0) {
      throw new RangeError("Timer delta must be a non-negative number");
    }
    this.remaining = Math.max(0, this.remaining - delta);
    return this.remaining;
  }

  get expired() {
    return this.remaining === 0;
  }

  get displayTime() {
    const totalSeconds = Math.ceil(this.remaining);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
}
