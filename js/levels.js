export const LEVELS = Object.freeze([
  Object.freeze({
    id: 1,
    title: "The Forgotten Clock",
    difficulty: "Easy",
    mood: "A quiet blue pocketwatch.",
    timeLimit: 240,
    backgroundId: "clockwork",
    wheelTargets: Object.freeze([2, 5, 0]),
    wheelSequence: Object.freeze([0, 1, 2]),
    initialOrientations: Object.freeze([0, 0, 0]),
    mirrorGrid: Object.freeze({ width: 7, height: 5 }),
    mirrors: Object.freeze([
      Object.freeze({ x: 2, y: 2, orientation: 1 }),
      Object.freeze({ x: 2, y: 4, orientation: 0 })
    ]),
    hazards: Object.freeze([
      Object.freeze({ x: 3, y: 2 }),
      Object.freeze({ x: 4, y: 3 })
    ]),
    starNodes: Object.freeze([
      Object.freeze({ x: 1, y: 2 }),
      Object.freeze({ x: 2, y: 3 }),
      Object.freeze({ x: 4, y: 4 })
    ]),
    portalNode: Object.freeze({ x: 5, y: 4 }),
    lightOrigin: Object.freeze({ x: 0, y: 2 }),
    lightDirection: 0
  })
]);

export function getLevel(id) {
  const level = LEVELS.find((entry) => entry.id === id);
  if (!level) throw new RangeError(`Unknown level: ${id}`);
  return level;
}
