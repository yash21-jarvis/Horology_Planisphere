import test from "node:test";
import assert from "node:assert/strict";
import { ParticleField } from "../js/background.js";

test("particle quality scales dust count and particles wrap around the playfield", () => {
  const field = new ParticleField(100, 100, "low");
  assert.equal(field.particles.length, 30);
  const lowCount = field.particles.length;
  field.setQuality("high");
  assert.equal(field.particles.length, 140);
  assert.ok(field.particles.length > lowCount);

  const particle = field.particles[0];
  particle.y = -10;
  field.update(0.1);
  assert.ok(particle.y >= 0);
  assert.ok(particle.y <= field.height + 4);
});
