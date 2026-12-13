// Drawing fish: one painter, fourteen silhouettes. Pattern, fins, whiskers,
// crowns and glow make each species readable at thumbnail size.

export function drawFish(ctx, x, y, length, angle, species, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  const wiggle = opts.wiggle || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.shadow) { ctx.fillStyle = "rgba(6,40,52,0.55)"; paintBody(ctx, length, species, wiggle, true); ctx.restore(); return; }
  if (species.pattern === "glow" || species.pattern === "aurora") {
    ctx.shadowColor = species.body;
    ctx.shadowBlur = 26;
  }
  paintBody(ctx, length, species, wiggle, false);
  ctx.restore();
}

function bodyHeight(length, species) {
  if (species.pattern === "disc") return length * 0.72;
  if (species.pattern === "ribbon") return length * 0.2;
  if (species.pattern === "longjaw") return length * 0.3;
  return length * 0.42;
}

function paintBody(ctx, length, species, wiggle, silhouette) {
  const h = bodyHeight(length, species);
  const tailSwing = Math.sin(wiggle) * length * 0.08;
  const body = silhouette ? ctx.fillStyle : species.body;
  const belly = silhouette ? ctx.fillStyle : species.belly;
  const fin = silhouette ? ctx.fillStyle : species.fin;

  // Tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.38, 0);
  ctx.lineTo(-length * 0.62, -h * 0.62 + tailSwing);
  ctx.quadraticCurveTo(-length * 0.52, tailSwing * 0.4, -length * 0.62, h * 0.62 + tailSwing);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-length * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(length * 0.02, -h * 0.95, length * 0.22, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.28, -length * 0.18, -h * 0.42);
  ctx.fill();

  // Main body: pointed nose at +x, deep belly
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = silhouette ? body : grad;
  ctx.beginPath();
  ctx.moveTo(length * 0.5, 0);
  ctx.quadraticCurveTo(length * 0.28, -h * 0.58, -length * 0.1, -h * 0.5);
  ctx.quadraticCurveTo(-length * 0.42, -h * 0.34, -length * 0.42, 0);
  ctx.quadraticCurveTo(-length * 0.42, h * 0.34, -length * 0.1, h * 0.5);
  ctx.quadraticCurveTo(length * 0.28, h * 0.58, length * 0.5, 0);
  ctx.fill();

  if (!silhouette) paintPattern(ctx, length, h, species);

  // Pectoral fin
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(length * 0.12, h * 0.18);
  ctx.rotate(0.7 + Math.sin(wiggle * 1.3) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, length * 0.09, length * 0.05, length * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill curve
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = Math.max(1.5, length * 0.014);
  ctx.beginPath();
  ctx.arc(length * 0.2, 0, h * 0.42, -1.1, 1.1);
  ctx.stroke();

  if (!silhouette) {
    // Eye with a highlight — the fish is alive
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.14, length * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14202a";
    ctx.beginPath(); ctx.arc(length * 0.375, -h * 0.14, length * 0.032, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(length * 0.39, -h * 0.19, length * 0.013, 0, Math.PI * 2); ctx.fill();
    // Mouth
    ctx.strokeStyle = "rgba(20,20,20,0.55)";
    ctx.lineWidth = Math.max(1.5, length * 0.016);
    ctx.beginPath();
    ctx.arc(length * 0.47, h * 0.06, length * 0.045, 0.4, 2.4);
    ctx.stroke();
  }
}

function paintPattern(ctx, length, h, species) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(length * 0.5, 0);
  ctx.quadraticCurveTo(length * 0.28, -h * 0.58, -length * 0.1, -h * 0.5);
  ctx.quadraticCurveTo(-length * 0.42, -h * 0.34, -length * 0.42, 0);
  ctx.quadraticCurveTo(-length * 0.42, h * 0.34, -length * 0.1, h * 0.5);
  ctx.quadraticCurveTo(length * 0.28, h * 0.58, length * 0.5, 0);
  ctx.clip();
  const p = species.pattern;
  if (p === "stripes" || p === "stripe") {
    ctx.fillStyle = species.fin;
    const count = p === "stripes" ? 5 : 1;
    for (let i = 0; i < count; i++) {
      const x = length * (0.22 - i * 0.14);
      ctx.save(); ctx.translate(x, 0); ctx.rotate(0.25);
      ctx.fillRect(-length * 0.035, -h * 0.6, length * 0.07, h * 1.2);
      ctx.restore();
    }
  } else if (p === "speckle") {
    ctx.fillStyle = "rgba(60,40,60,0.55)";
    for (let i = 0; i < 26; i++) {
      const x = length * (0.42 - ((i * 37) % 80) / 100);
      const y = h * (((i * 53) % 70) / 100 - 0.35);
      ctx.beginPath(); ctx.arc(x, y, length * 0.018, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(232,106,146,0.65)";
    ctx.fillRect(-length * 0.45, -h * 0.1, length * 0.95, h * 0.2);
  } else if (p === "patches") {
    ctx.fillStyle = "#ffffff";
    [[0.18, -0.18, 0.16], [-0.12, 0.14, 0.2], [-0.3, -0.12, 0.13], [0.34, 0.12, 0.1]].forEach(([fx, fy, r]) => {
      ctx.beginPath(); ctx.ellipse(length * fx, h * fy, length * r, h * r * 1.5, 0.4, 0, Math.PI * 2); ctx.fill();
    });
  } else if (p === "plates") {
    ctx.fillStyle = "rgba(230,238,244,0.8)";
    for (let i = 0; i < 6; i++) {
      const x = length * (0.3 - i * 0.13);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.34); ctx.lineTo(x + length * 0.05, -h * 0.05); ctx.lineTo(x, h * 0.24); ctx.lineTo(x - length * 0.05, -h * 0.05);
      ctx.closePath(); ctx.fill();
    }
  } else if (p === "crescent") {
    ctx.fillStyle = "#fff7cf";
    ctx.beginPath(); ctx.arc(-length * 0.05, -h * 0.05, h * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(length * 0.03, -h * 0.14, h * 0.27, 0, Math.PI * 2); ctx.fill();
  } else if (p === "aurora") {
    const bands = ["#7b5ea7", "#4ecdc4", "#f7d154"];
    bands.forEach((color, i) => {
      ctx.strokeStyle = color; ctx.lineWidth = h * 0.16; ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(-length * 0.45, h * (-0.22 + i * 0.2));
      ctx.quadraticCurveTo(0, h * (-0.4 + i * 0.2), length * 0.48, h * (-0.18 + i * 0.18));
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  } else if (p === "disc") {
    ctx.fillStyle = "rgba(20,50,80,0.5)";
    ctx.beginPath(); ctx.ellipse(length * 0.3, -h * 0.05, length * 0.09, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Features that break the silhouette
  if (p === "whiskers") {
    ctx.strokeStyle = species.fin; ctx.lineWidth = Math.max(1.5, length * 0.014);
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(length * 0.48, h * 0.1 * s);
      ctx.quadraticCurveTo(length * 0.66, h * 0.3 * s, length * 0.6, h * 0.55 * s);
      ctx.stroke();
    });
  }
  if (p === "longjaw") {
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.moveTo(length * 0.42, -h * 0.1); ctx.lineTo(length * 0.72, h * 0.02); ctx.lineTo(length * 0.42, h * 0.14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 4; i++) {
      const x = length * (0.5 + i * 0.055);
      ctx.beginPath(); ctx.moveTo(x, h * 0.02); ctx.lineTo(x + length * 0.02, h * 0.13); ctx.lineTo(x + length * 0.04, h * 0.02); ctx.fill();
    }
  }
  if (p === "crown") {
    ctx.fillStyle = "#ffd23f";
    const cx = length * 0.3, cy = -h * 0.52, w = length * 0.2;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx - w / 2, cy - h * 0.28); ctx.lineTo(cx - w / 6, cy - h * 0.1);
    ctx.lineTo(cx, cy - h * 0.36); ctx.lineTo(cx + w / 6, cy - h * 0.1); ctx.lineTo(cx + w / 2, cy - h * 0.28);
    ctx.lineTo(cx + w / 2, cy); ctx.closePath(); ctx.fill();
  }
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d63a2f";
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2, -18, 4, 10);
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.arc(0, -19, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSplashRings(ctx, x, y, t, strength = 1) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.9 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${(1 - phase) * 0.75 * strength})`;
    ctx.lineWidth = 3 - phase * 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, 14 + phase * 64, (14 + phase * 64) * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDroplets(ctx, x, y, t, count = 14, power = 1) {
  ctx.save();
  ctx.fillStyle = "rgba(235,250,255,0.9)";
  for (let i = 0; i < count; i++) {
    const seed = i * 2.399;
    const phase = (t * 1.6 + (i % 5) / 5) % 1;
    const vx = Math.cos(seed) * 90 * power;
    const vy = -(120 + (i % 4) * 45) * power;
    const px = x + vx * phase;
    const py = y + vy * phase + 260 * phase * phase;
    if (py < y + 6) { ctx.beginPath(); ctx.arc(px, py, 3.2 - phase * 1.6, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
