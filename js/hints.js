export class HintSequence {
  constructor(hints = []) {
    if (!Array.isArray(hints) || hints.some((hint) => typeof hint !== "string" || hint.length === 0)) {
      throw new TypeError("Hints must be an array of non-empty strings");
    }
    this.hints = [...hints];
    this.index = 0;
  }

  next() {
    if (this.hints.length === 0) return null;
    const hint = this.hints[this.index];
    this.index = (this.index + 1) % this.hints.length;
    return hint;
  }

  reset() {
    this.index = 0;
  }
}
