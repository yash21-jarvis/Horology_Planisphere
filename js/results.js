export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new RangeError("A duration must be a non-negative number of seconds");
  }
  const total = Math.floor(seconds);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function starsForTimeRemaining(remaining, duration) {
  if (!Number.isFinite(remaining) || !Number.isFinite(duration) ||
    duration <= 0 || remaining < 0 || remaining > duration) {
    throw new RangeError("Remaining time must be between zero and the positive level duration");
  }
  const ratio = remaining / duration;
  return ratio >= 0.5 ? 3 : ratio >= 0.25 ? 2 : 1;
}
