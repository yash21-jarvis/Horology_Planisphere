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
    hints: Object.freeze([
      "Rotate Wheel 1 right twice until its pointer reaches the cyan mark.",
      "Press Space to operate the escapement after aligning each wheel.",
      "In the mirror chamber, select the second mirror and turn it once to 45°.",
      "Keep the beam clear of red mainspring coils and light every star node."
    ]),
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
  }),
  Object.freeze({
    id: 2,
    title: "The Mirror Observatory",
    difficulty: "Medium",
    mood: "Golden mirrors under starlight.",
    timeLimit: 210,
    backgroundId: "observatory",
    wheelTargets: Object.freeze([1, 4, 6]),
    wheelSequence: Object.freeze([1, 0, 2]),
    initialOrientations: Object.freeze([0, 0, 0]),
    hints: Object.freeze([
      "The sequence begins with Wheel 2, not Wheel 1.",
      "The first mirror must turn from 0° to 45°.",
      "The lower mirror turns back from 90° to 45° to guide the beam east.",
      "Avoid the coil on the upper route, then light every star node."
    ]),
    mirrorGrid: Object.freeze({ width: 7, height: 5 }),
    mirrors: Object.freeze([
      Object.freeze({ x: 2, y: 2, orientation: 0 }),
      Object.freeze({ x: 2, y: 4, orientation: 2 })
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
  }),
  Object.freeze({
    id: 3,
    title: "The Astral Labyrinth",
    difficulty: "Hard",
    mood: "A purple underground maze.",
    timeLimit: 180,
    backgroundId: "labyrinth",
    wheelTargets: Object.freeze([5, 1, 3]),
    wheelSequence: Object.freeze([2, 0, 1]),
    initialOrientations: Object.freeze([0, 0, 0]),
    hints: Object.freeze([
      "The sequence begins at Wheel 3; follow the highlighted step.",
      "The beam turns north at the first mirror.",
      "The upper mirror sends the beam east toward the portal.",
      "Trace the beam past all three star nodes without entering a coil."
    ]),
    mirrorGrid: Object.freeze({ width: 7, height: 5 }),
    mirrors: Object.freeze([
      Object.freeze({ x: 2, y: 2, orientation: 2 }),
      Object.freeze({ x: 2, y: 0, orientation: 5 })
    ]),
    hazards: Object.freeze([
      Object.freeze({ x: 3, y: 2 }),
      Object.freeze({ x: 4, y: 3 })
    ]),
    starNodes: Object.freeze([
      Object.freeze({ x: 1, y: 2 }),
      Object.freeze({ x: 2, y: 1 }),
      Object.freeze({ x: 4, y: 0 })
    ]),
    portalNode: Object.freeze({ x: 5, y: 0 }),
    lightOrigin: Object.freeze({ x: 0, y: 2 }),
    lightDirection: 0
  }),
  Object.freeze({
    id: 4,
    title: "The Broken Mainspring",
    difficulty: "Very Hard",
    mood: "A damaged clock tower.",
    timeLimit: 150,
    backgroundId: "storm-tower",
    wheelTargets: Object.freeze([6, 3, 1]),
    wheelSequence: Object.freeze([2, 0, 1]),
    initialOrientations: Object.freeze([0, 0, 0]),
    hints: Object.freeze([
      "The damaged clock insists on Wheel 3 first.",
      "Turn both mirrors to 45° to send light south, then east.",
      "A red spring coil blocks the unturned first mirror's route.",
      "The beam must cross all three stars before the timer expires."
    ]),
    mirrorGrid: Object.freeze({ width: 7, height: 5 }),
    mirrors: Object.freeze([
      Object.freeze({ x: 3, y: 2, orientation: 0 }),
      Object.freeze({ x: 3, y: 4, orientation: 2 })
    ]),
    hazards: Object.freeze([
      Object.freeze({ x: 4, y: 2 }),
      Object.freeze({ x: 4, y: 3 })
    ]),
    starNodes: Object.freeze([
      Object.freeze({ x: 1, y: 2 }),
      Object.freeze({ x: 3, y: 3 }),
      Object.freeze({ x: 4, y: 4 })
    ]),
    portalNode: Object.freeze({ x: 5, y: 4 }),
    lightOrigin: Object.freeze({ x: 0, y: 2 }),
    lightDirection: 0
  }),
  Object.freeze({
    id: 5,
    title: "The Eternal Astral Gateway",
    difficulty: "Extreme",
    mood: "A vast golden portal chamber.",
    timeLimit: 120,
    backgroundId: "astral-gateway",
    wheelTargets: Object.freeze([7, 2, 4]),
    wheelSequence: Object.freeze([1, 2, 0]),
    initialOrientations: Object.freeze([0, 0, 0]),
    hints: Object.freeze([
      "The final sequence begins with Wheel 2 and ends at Wheel 1.",
      "Turn the first mirror to 45° to send the beam down the chamber.",
      "The lower mirror must also be set to 45° to turn the beam east.",
      "Light the four astral stars and send the beam through the gateway."
    ]),
    mirrorGrid: Object.freeze({ width: 7, height: 5 }),
    mirrors: Object.freeze([
      Object.freeze({ x: 2, y: 2, orientation: 3 }),
      Object.freeze({ x: 2, y: 4, orientation: 0 })
    ]),
    hazards: Object.freeze([
      Object.freeze({ x: 3, y: 2 }),
      Object.freeze({ x: 4, y: 3 })
    ]),
    starNodes: Object.freeze([
      Object.freeze({ x: 1, y: 2 }),
      Object.freeze({ x: 2, y: 3 }),
      Object.freeze({ x: 3, y: 4 }),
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
