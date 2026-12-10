import { THEME } from "./theme.js";

const PARTICLE_COUNTS = Object.freeze({ low: 30, medium: 72, high: 140 });
const ATMOSPHERES = Object.freeze({
  clockwork: [THEME.royalNavy, THEME.portalPurple],
  observatory: [THEME.royalNavy, THEME.celestialCyan],
  labyrinth: [THEME.portalPurple, THEME.midnightBlue],
  "storm-tower": [THEME.midnightBlue, THEME.dangerRed],
  "astral-gateway": [THEME.portalPurple, THEME.antiqueGold]
});

export class ParticleField {
  constructor(width, height, quality = "medium") {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.setQuality(quality);
  }

  setQuality(quality) {
    const count = PARTICLE_COUNTS[quality];
    if (!count) throw new RangeError(`Unknown animation quality: ${quality}`);
    this.quality = quality;
    this.particles = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      radius: 0.8 + Math.random() * 1.8,
      speed: 5 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2
    }));
  }

  update(delta) {
    this.time += delta;
    for (const particle of this.particles) {
      particle.y -= particle.speed * delta;
      particle.phase += delta * 1.4;
      if (particle.y < -4) {
        particle.y = this.height + 4;
        particle.x = Math.random() * this.width;
      }
    }
  }

  resize(width, height) {
    const scaleX = width / this.width;
    const scaleY = height / this.height;
    this.width = width;
    this.height = height;
    for (const particle of this.particles) {
      particle.x *= scaleX;
      particle.y *= scaleY;
    }
  }

  render(ctx) {
    for (const particle of this.particles) {
      ctx.globalAlpha = 0.34 + (Math.sin(particle.phase) + 1) * 0.25;
      ctx.fillStyle = particle.radius > 1.8 ? THEME.antiqueGold : THEME.warmCream;
      ctx.shadowColor = THEME.antiqueGold;
      ctx.shadowBlur = particle.radius > 1.8 ? 9 : 4;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}

function gearPath(ctx, radius, teeth = 24) {
  ctx.beginPath();
  for (let i = 0; i < teeth * 4; i += 1) {
    const angle = (i / (teeth * 4)) * Math.PI * 2;
    const section = i % 4;
    const toothRadius = section === 1 || section === 2 ? radius : radius * 0.88;
    const x = Math.cos(angle) * toothRadius;
    const y = Math.sin(angle) * toothRadius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawGear(ctx, x, y, radius, rotation, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  gearPath(ctx, radius);
  ctx.fillStyle = THEME.royalNavy;
  ctx.fill();
  ctx.strokeStyle = THEME.brass;
  ctx.lineWidth = Math.max(3, radius * 0.065);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.7, 0, Math.PI * 2);
  ctx.strokeStyle = THEME.antiqueGold;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.strokeStyle = THEME.brass;
    ctx.lineWidth = Math.max(2, radius * 0.035);
    ctx.beginPath();
    ctx.moveTo(radius * 0.23, 0);
    ctx.lineTo(radius * 0.65, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = THEME.antiqueGold;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = THEME.midnightBlue;
  ctx.fill();
  ctx.restore();
}

export class ClockworkBackground {
  constructor(width, height, quality = "medium") {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.backgroundId = "clockwork";
    this.particles = new ParticleField(width, height, quality);
  }

  setBackground(backgroundId) {
    if (!Object.hasOwn(ATMOSPHERES, backgroundId)) {
      throw new RangeError(`Unknown background: ${backgroundId}`);
    }
    this.backgroundId = backgroundId;
  }

  setQuality(quality) {
    this.particles.setQuality(quality);
  }

  update(delta) {
    this.time += delta;
    this.particles.update(delta);
  }

  resize(width, height) {
    this.particles.resize(width, height);
    this.width = width;
    this.height = height;
  }

  render(ctx) {
    const { width, height } = this;
    const [middleColor, edgeColor] = ATMOSPHERES[this.backgroundId];
    const atmosphere = ctx.createLinearGradient(0, 0, width * 0.7, height);
    atmosphere.addColorStop(0, THEME.midnightBlue);
    atmosphere.addColorStop(0.52, middleColor);
    atmosphere.addColorStop(1, edgeColor);
    ctx.fillStyle = atmosphere;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.11;
    ctx.strokeStyle = THEME.antiqueGold;
    ctx.lineWidth = 1;
    for (let y = 12; y < height; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    drawGear(ctx, width * 0.18, height * 0.3, Math.min(width, height) * 0.25, this.time * 0.12, 0.62);
    drawGear(ctx, width * 0.83, height * 0.72, Math.min(width, height) * 0.34, -this.time * 0.085, 0.52);
    drawGear(ctx, width * 0.79, height * 0.13, Math.min(width, height) * 0.11, this.time * 0.16, 0.5);
    this.drawLevelAtmosphere(ctx);
    this.drawEngravings(ctx);
    this.drawConstellation(ctx);
    this.particles.render(ctx);
  }

  drawLevelAtmosphere(ctx) {
    if (this.backgroundId === "observatory") {
      this.drawPortal(ctx, this.width * 0.52, this.height * 0.49, this.height * 0.2, THEME.celestialCyan);
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = THEME.antiqueGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.width * 0.17, this.height * 0.67);
      ctx.lineTo(this.width * 0.42, this.height * 0.46);
      ctx.lineTo(this.width * 0.58, this.height * 0.4);
      ctx.stroke();
      ctx.restore();
    } else if (this.backgroundId === "labyrinth") {
      this.drawPortal(ctx, this.width * 0.5, this.height * 0.52, this.height * 0.24, THEME.mysticViolet);
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = THEME.celestialCyan;
      ctx.lineWidth = 2;
      for (let index = 0; index < 6; index += 1) {
        const inset = index * 36;
        ctx.strokeRect(inset, inset * 0.55, this.width - inset * 2, this.height - inset * 1.1);
      }
      ctx.restore();
    } else if (this.backgroundId === "storm-tower") {
      this.drawRain(ctx);
    } else if (this.backgroundId === "astral-gateway") {
      const pulse = Math.sin(this.time * 1.2) * 8;
      this.drawPortal(ctx, this.width * 0.5, this.height * 0.5, this.height * 0.32 + pulse, THEME.antiqueGold);
      this.drawPortal(ctx, this.width * 0.5, this.height * 0.5, this.height * 0.2 - pulse * 0.4, THEME.celestialCyan);
    }
  }

  drawPortal(ctx, x, y, radius, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.time * 0.08);
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.globalAlpha = 0.56;
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1 - ring * 0.2), radius * (1 - ring * 0.06), ring * 0.3, 0, Math.PI * 2);
      ctx.lineWidth = ring === 0 ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRain(ctx) {
    const count = this.particles.particles.length;
    ctx.save();
    ctx.strokeStyle = THEME.celestialCyan;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1;
    for (let index = 0; index < count; index += 1) {
      const x = (index * 97 + this.time * (90 + (index % 5) * 12)) % this.width;
      const y = (index * 71 + this.time * (180 + (index % 7) * 10)) % this.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 18);
      ctx.stroke();
    }
    const flash = Math.max(0, Math.sin(this.time * 1.7) - 0.94);
    if (flash > 0) {
      ctx.globalAlpha = flash * 8;
      ctx.strokeStyle = THEME.warmCream;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(this.width * 0.7, 0);
      ctx.lineTo(this.width * 0.64, this.height * 0.24);
      ctx.lineTo(this.width * 0.74, this.height * 0.38);
      ctx.lineTo(this.width * 0.68, this.height * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawEngravings(ctx) {
    const radius = Math.min(this.width, this.height) * 0.43;
    const cx = this.width / 2;
    const cy = this.height / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.012);
    ctx.strokeStyle = THEME.brass;
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = THEME.antiqueGold;
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2;
      const inner = radius - (i % 6 === 0 ? 20 : 9);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawConstellation(ctx) {
    const points = [
      [0.34, 0.35], [0.42, 0.28], [0.48, 0.38],
      [0.56, 0.31], [0.64, 0.43], [0.57, 0.52]
    ];
    ctx.save();
    ctx.strokeStyle = THEME.celestialCyan;
    ctx.globalAlpha = 0.38 + Math.sin(this.time * 0.8) * 0.08;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x * this.width, y * this.height);
      else ctx.lineTo(x * this.width, y * this.height);
    });
    ctx.stroke();
    points.forEach(([x, y], index) => {
      ctx.fillStyle = index % 2 ? THEME.celestialCyan : THEME.antiqueGold;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 13;
      ctx.beginPath();
      ctx.arc(x * this.width, y * this.height, index === 2 ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}
