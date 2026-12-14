// Game feel: splash bursts, coin sparkles, floating score text,
// screenshake and hit-stop. Feedback lands in three channels at once —
// the eye sees particles, the frame kicks, the score floats up.

const MAX_PARTICLES = 260;

export function burstParticles(state, x, y, opts = {}) {
  const count = opts.count || 22;
  const colors = opts.colors || ["#ffffff", "#bfe8f2", "#ffd23f"];
  const power = opts.power || 1;
  const rng = opts.rng || Math.random;
  for (let i = 0; i < count; i++) {
    if (state.particles.length >= MAX_PARTICLES) state.particles.shift();
    const angle = rng() * Math.PI * 2;
    const speed = (40 + rng() * 190) * power;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120 * power,
      life: 0, maxLife: 0.55 + rng() * 0.75,
      size: 2 + rng() * 4.5,
      color: colors[i % colors.length],
      gravity: opts.gravity ?? 420,
      shape: opts.shape || "drop",
    });
  }
}

export function coinSparkles(state, x, y, rng) {
  burstParticles(state, x, y, {
    count: 26, power: 0.9, rng, shape: "coin",
    colors: ["#ffd23f", "#ffb36b", "#fff3c9"], gravity: 300,
  });
}

export function floatText(state, x, y, text, color = "#ffd23f", size = 30) {
  state.floaters.push({ x, y, text, color, size, life: 0, maxLife: 1.5 });
  if (state.floaters.length > 8) state.floaters.shift();
}

export function addShake(state, amount) {
  state.shake = Math.min(16, Math.max(state.shake || 0, amount));
}

export function addHitStop(state, seconds) {
  state.hitStop = Math.max(state.hitStop || 0, seconds);
}

// Advance particles/floaters/shake; returns the frame's shake offset.
export function stepJuice(state, dt) {
  for (const p of state.particles) {
    p.life += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.life < p.maxLife);
  for (const f of state.floaters) {
    f.life += dt;
    f.y -= 46 * dt;
  }
  state.floaters = state.floaters.filter((f) => f.life < f.maxLife);
  state.shake = Math.max(0, (state.shake || 0) - dt * 42);
  const s = state.shake;
  return s > 0.2
    ? { x: Math.sin(state.time * 91) * s, y: Math.cos(state.time * 113) * s * 0.7 }
    : { x: 0, y: 0 };
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const fade = 1 - p.life / p.maxLife;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.fillStyle = p.color;
    if (p.shape === "coin") {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(160,100,10,0.8)"; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (p.shape === "star") {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 6);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? p.size * 0.45 : p.size * 1.5;
        const a = (i / 8) * Math.PI * 2;
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.6, p.size, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFloaters(ctx, state) {
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const f of state.floaters) {
    const t = f.life / f.maxLife;
    const pop = 1 + Math.max(0, 0.35 - f.life) * 1.4; // ease-out-back pop-in
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.font = `bold ${Math.round(f.size * pop)}px Georgia, serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(13,42,52,0.9)";
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// Expanding ripple rings where the bobber lands or a fish breaks surface.
export function drawRippleRings(ctx, x, y, time, strength = 1) {
  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.9 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${(1 - phase) * 0.55 * strength})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + phase * 74 * strength, (12 + phase * 74 * strength) * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
