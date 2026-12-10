const DIRECTION_VECTORS = Object.freeze([
  [1, 0], [1, 1], [0, 1], [-1, 1],
  [-1, 0], [-1, -1], [0, -1], [1, -1]
]);

function assertDirection(value, name) {
  if (!Number.isInteger(value) || value < 0 || value > 7) {
    throw new RangeError(`${name} must be an integer from 0 to 7`);
  }
}

export function reflectDirection(incomingDirection, mirrorOrientation) {
  assertDirection(incomingDirection, "Incoming direction");
  assertDirection(mirrorOrientation, "Mirror orientation");
  return ((2 * mirrorOrientation - incomingDirection) % 8 + 8) % 8;
}

export function pathVisits(path, targets) {
  if (!Array.isArray(path) || !Array.isArray(targets)) {
    throw new TypeError("A light path and target list must be arrays");
  }
  return targets.every((target) =>
    path.some((point) => point.x === target.x && point.y === target.y)
  );
}

export function traceLight({
  origin,
  direction,
  mirrors = [],
  hazards = [],
  width,
  height,
  maxSteps = width * height * 8
}) {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new RangeError("Light-grid dimensions must be positive integers");
  }
  if (!Number.isInteger(origin?.x) || !Number.isInteger(origin?.y) ||
    origin.x < 0 || origin.x >= width || origin.y < 0 || origin.y >= height) {
    throw new RangeError("The light origin must be inside the grid");
  }
  assertDirection(direction, "Initial direction");
  if (!Array.isArray(mirrors)) throw new TypeError("Mirrors must be an array");
  if (!Array.isArray(hazards)) throw new TypeError("Hazards must be an array");
  if (!Number.isInteger(maxSteps) || maxSteps < 1) {
    throw new RangeError("Maximum light steps must be a positive integer");
  }
  const occupiedCells = new Set();
  for (const mirror of mirrors) {
    if (!Number.isInteger(mirror.x) || !Number.isInteger(mirror.y) ||
      mirror.x < 0 || mirror.x >= width || mirror.y < 0 || mirror.y >= height) {
      throw new RangeError("Every mirror must be placed inside the grid");
    }
    assertDirection(mirror.orientation, "Mirror orientation");
    const key = `${mirror.x},${mirror.y}`;
    if (occupiedCells.has(key)) throw new RangeError("Only one optical object may occupy a grid cell");
    occupiedCells.add(key);
  }
  for (const hazard of hazards) {
    if (!Number.isInteger(hazard.x) || !Number.isInteger(hazard.y) ||
      hazard.x < 0 || hazard.x >= width || hazard.y < 0 || hazard.y >= height) {
      throw new RangeError("Every hazard must be placed inside the grid");
    }
    const key = `${hazard.x},${hazard.y}`;
    if (occupiedCells.has(key)) throw new RangeError("Only one optical object may occupy a grid cell");
    occupiedCells.add(key);
  }

  const path = [{ x: origin.x, y: origin.y, direction }];
  const visited = new Set();
  let x = origin.x;
  let y = origin.y;
  let heading = direction;

  for (let step = 0; step < maxSteps; step += 1) {
    const state = `${x},${y},${heading}`;
    if (visited.has(state)) return { path, direction: heading, reason: "loop" };
    visited.add(state);

    const [dx, dy] = DIRECTION_VECTORS[heading];
    const nextX = x + dx;
    const nextY = y + dy;
    if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) {
      return { path, direction: heading, reason: "boundary" };
    }

    x = nextX;
    y = nextY;
    if (hazards.some((hazard) => hazard.x === x && hazard.y === y)) {
      path.push({ x, y, direction: heading, hazard: true });
      return { path, direction: heading, reason: "hazard" };
    }
    const segment = { x, y, direction: heading };
    const mirror = mirrors.find((entry) => entry.x === x && entry.y === y);
    if (mirror) {
      heading = reflectDirection(heading, mirror.orientation);
      segment.direction = heading;
      segment.reflected = true;
    }
    path.push(segment);
  }

  return { path, direction: heading, reason: "limit" };
}
