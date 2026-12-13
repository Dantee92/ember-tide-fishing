// The lake at dawn: layered sky, sun path, pine shore, animated water,
// wooden pier and the fisher. Everything is drawn, nothing is loaded.

import { SPOTS, SPECIES } from "./fish-species.js";
import { drawFish, drawBobber, drawSplashRings, drawDroplets } from "./render-fish.js";

export const VIEW = { w: 1280, h: 720, hudH: 64, stripY: 628, waterY: 428 };
export const FISHER = { feetX: 238, feetY: 486, handX: 318, handY: 372 };

const SKY_STOPS = [
  { top: "#2e4a7a", mid: "#c65d7b", low: "#ffb36b", sun: "#ffd98a", waterA: "#2a7f8c", waterB: "#14424f" },
  { top: "#4a90c4", mid: "#a8d4e6", low: "#ffe3b3", sun: "#fff2c4", waterA: "#35a3a5", waterB: "#1a5a66" },
  { top: "#3d8fd1", mid: "#9fd8ef", low: "#e8f7ff", sun: "#ffffff", waterA: "#2fb3b0", waterB: "#17657a" },
  { top: "#5a6fb0", mid: "#e88ca0", low: "#ffcf87", sun: "#ffe0a3", waterA: "#2b8a94", waterB: "#173f57" },
  { top: "#2b2a5e", mid: "#8e4a7a", low: "#ff8c5a", sun: "#ffb36b", waterA: "#256b7d", waterB: "#102f42" },
];

function mixColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

export function skyPalette(dayProgress) {
  const scaled = Math.min(0.999, Math.max(0, dayProgress)) * (SKY_STOPS.length - 1);
  const i = Math.floor(scaled);
  const t = scaled - i;
  const a = SKY_STOPS[i], b = SKY_STOPS[i + 1];
  const out = {};
  for (const key of Object.keys(a)) out[key] = mixColor(a[key], b[key], t);
  return out;
}

export function rodTipFor(state) {
  const bend = state.rodBend || 0; // 0 relaxed .. 1 fully loaded
  return { x: 512 - bend * 95, y: 238 + bend * 105 };
}

export function drawScene(ctx, state) {
  const pal = skyPalette(state.dayProgress);
  drawSky(ctx, state, pal);
  drawShoreAndTrees(ctx, state);
  drawWater(ctx, state, pal);
  drawSpotMarkers(ctx, state);
  drawPier(ctx, state);
  drawFisherAndRod(ctx, state);
  drawLineAndBobber(ctx, state);
}

function drawSky(ctx, state, pal) {
  const grad = ctx.createLinearGradient(0, VIEW.hudH, 0, VIEW.waterY);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(1, pal.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.hudH, VIEW.w, VIEW.waterY - VIEW.hudH);

  // Sun travels an arc across the day
  const sunX = 300 + state.dayProgress * 790;
  const sunY = VIEW.waterY - 78 - Math.sin(state.dayProgress * Math.PI) * 185;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, "rgba(255,240,200,0.95)");
  glow.addColorStop(0.25, "rgba(255,210,140,0.55)");
  glow.addColorStop(1, "rgba(255,200,130,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 38, 0, Math.PI * 2); ctx.fill();
  state.sunX = sunX;

  // Clouds drift slowly
  ctx.fillStyle = "rgba(255,244,230,0.85)";
  const clouds = [[210, 140, 1], [560, 105, 0.75], [900, 155, 1.15], [1150, 100, 0.65]];
  for (const [cx, cy, s] of clouds) {
    const drift = ((state.time * 6 + cx) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 44 * s, cy + 6 * s, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift - 48 * s, cy + 8 * s, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds: simple double arcs, flapping
  ctx.strokeStyle = "rgba(30,40,60,0.8)";
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 5; i++) {
    const bx = 420 + i * 130 + Math.sin(state.time * 0.4 + i) * 24;
    const by = 150 + (i % 3) * 34 + Math.cos(state.time * 0.7 + i * 2) * 7;
    const flap = Math.sin(state.time * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  // Far mountains with snow caps
  ctx.fillStyle = "rgba(74,84,130,0.75)";
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(150, 268); ctx.lineTo(300, 368); ctx.lineTo(470, 238); ctx.lineTo(640, 378);
  ctx.lineTo(830, 258); ctx.lineTo(1010, 384); ctx.lineTo(1160, 292); ctx.lineTo(1280, 372);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,250,240,0.9)";
  [[470, 238], [830, 258], [150, 268]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.moveTo(px - 34, py + 34); ctx.lineTo(px, py); ctx.lineTo(px + 34, py + 34);
    ctx.lineTo(px + 12, py + 24); ctx.lineTo(px, py + 34); ctx.lineTo(px - 14, py + 23);
    ctx.closePath(); ctx.fill();
  });
}

function drawShoreAndTrees(ctx, state) {
  // Near shore ridge
  ctx.fillStyle = "#2c5a4a";
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(320, 392, 660, 414);
  ctx.quadraticCurveTo(980, 392, 1280, 418);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath(); ctx.fill();
  // Pine silhouettes, two rows
  for (let row = 0; row < 2; row++) {
    ctx.fillStyle = row === 0 ? "#234c3e" : "#173b30";
    for (let i = 0; i < 34; i++) {
      const x = 330 + i * 28 + ((i * 53 + row * 17) % 13);
      if (x > 1270) continue;
      const baseY = 424 - row * 10 - ((i * 29) % 8);
      const hgt = (row === 0 ? 44 : 62) + ((i * 37) % 26);
      ctx.beginPath();
      ctx.moveTo(x, baseY - hgt);
      ctx.lineTo(x + hgt * 0.3, baseY);
      ctx.lineTo(x - hgt * 0.3, baseY);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 2.5, baseY - 4, 5, 8);
    }
  }
}

function drawWater(ctx, state, pal) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.stripY);
  grad.addColorStop(0, pal.waterA);
  grad.addColorStop(1, pal.waterB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.stripY - VIEW.waterY);

  // Sun glitter column
  const sunX = state.sunX || 700;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, VIEW.waterY, VIEW.w, VIEW.stripY - VIEW.waterY); ctx.clip();
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 8 + i * 4.4;
    const spread = 26 + i * 2.6;
    const wob = Math.sin(state.time * 2.4 + i * 1.9) * spread * 0.55;
    ctx.strokeStyle = `rgba(255,226,160,${0.5 - i * 0.008})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sunX + wob - spread * 0.5, y);
    ctx.lineTo(sunX + wob + spread * 0.5, y);
    ctx.stroke();
  }
  // Ambient ripple strokes
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + Math.sin(state.time * 0.8 + i) * 22) % 1280;
    const y = VIEW.waterY + 16 + ((i * 61) % 175);
    const len = 26 + ((i * 41) % 52);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.restore();

  // Spot habitat dressing
  ctx.fillStyle = "rgba(246,215,150,0.35)"; // shallows sand
  ctx.beginPath(); ctx.ellipse(470, 585, 150, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(6,34,52,0.5)"; // deep channel
  ctx.beginPath(); ctx.ellipse(930, 565, 140, 48, 0, 0, Math.PI * 2); ctx.fill();
  drawLilyPads(ctx, state);
  drawReeds(ctx, state);

  // Underwater fish shadows drifting at each spot
  const shadowSpecies = [SPECIES[0], SPECIES[6], SPECIES[9], SPECIES[5]];
  SPOTS.forEach((spot, i) => {
    const swimX = spot.x + Math.sin(state.time * 0.35 + i * 2.1) * 62;
    const swimY = 545 + (i % 2) * 34 + Math.cos(state.time * 0.6 + i) * 7;
    const dir = Math.cos(state.time * 0.35 + i * 2.1) > 0 ? 1 : -1;
    drawFish(ctx, swimX, swimY, 86 - i * 6, 0, shadowSpecies[i],
      { shadow: true, flip: dir < 0, alpha: 0.5, wiggle: state.time * 5 + i });
  });
}

function drawLilyPads(ctx, state) {
  const pads = [[640, 512, 34], [712, 540, 44], [770, 508, 28], [668, 578, 38], [758, 584, 30]];
  for (const [x, y, r] of pads) {
    const bob = Math.sin(state.time * 1.4 + x) * 2.2;
    ctx.fillStyle = "#2e7d4f";
    ctx.beginPath();
    ctx.moveTo(x, y + bob);
    ctx.ellipse(x, y + bob, r, r * 0.34, 0, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3fa065";
    ctx.beginPath(); ctx.ellipse(x - r * 0.25, y + bob - 2, r * 0.55, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  }
  // One pink lotus
  ctx.fillStyle = "#f28bb4";
  const lx = 712, ly = 528 + Math.sin(state.time * 1.4 + 712) * 2.2;
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(i * 0.42);
    ctx.beginPath(); ctx.ellipse(0, -11, 6, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.arc(lx, ly - 4, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawReeds(ctx, state) {
  for (let i = 0; i < 26; i++) {
    const x = 1052 + i * 8.6 + ((i * 31) % 7);
    const hgt = 78 + ((i * 47) % 58);
    const sway = Math.sin(state.time * 1.1 + i * 0.7) * 5;
    ctx.strokeStyle = i % 3 ? "#2e6e46" : "#3f8f5a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 612);
    ctx.quadraticCurveTo(x + sway * 0.4, 612 - hgt * 0.6, x + sway, 612 - hgt);
    ctx.stroke();
    if (i % 4 === 0) { // cattail head
      ctx.fillStyle = "#7a4a21";
      ctx.beginPath(); ctx.ellipse(x + sway, 606 - hgt, 5, 15, sway * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawSpotMarkers(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const selected = i === state.spotIndex && (state.mode === "aim" || state.mode === "charging");
    if (selected) {
      const pulse = 1 + Math.sin(state.time * 4) * 0.08;
      ctx.strokeStyle = "rgba(255,210,63,0.95)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(spot.x, 532, 86 * pulse, 25 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(spot.x, 532, 58 * pulse, 16 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
      // Aim arrow bouncing above the spot
      const ay = 462 + Math.sin(state.time * 4) * 7;
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.moveTo(spot.x - 14, ay); ctx.lineTo(spot.x + 14, ay); ctx.lineTo(spot.x, ay + 20);
      ctx.closePath(); ctx.fill();
    }
    // Label pill, interface sitting on the water's edge
    ctx.font = "bold 15px Georgia, serif";
    const label = spot.name;
    const w = ctx.measureText(label).width + 22;
    const lx = Math.min(1264 - w, Math.max(356, spot.x - w / 2));
    ctx.fillStyle = selected ? "rgba(179,84,30,0.95)" : "rgba(13,42,52,0.78)";
    roundRect(ctx, lx, 596, w, 26, 13); ctx.fill();
    ctx.fillStyle = "#fff7e6";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, lx + w / 2, 610);
  });
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPier(ctx, state) {
  // Posts going into the water
  ctx.fillStyle = "#5d3d22";
  [36, 150, 268, 338].forEach((x) => ctx.fillRect(x, 486, 20, 130));
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  [46, 160, 278, 348].forEach((x) => {
    ctx.beginPath(); ctx.ellipse(x, 618, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  });
  // Deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? "#8a5a33" : "#9c6a3d";
    ctx.fillRect(i * 42 - 6, 472, 40, 17);
  }
  ctx.fillStyle = "#6e4525";
  ctx.fillRect(0, 489, 372, 8);
  // Tackle box, bucket and lantern on the deck
  ctx.fillStyle = "#c0392b"; roundRect(ctx, 52, 436, 62, 36, 5); ctx.fill();
  ctx.fillStyle = "#922b21"; ctx.fillRect(52, 450, 62, 5);
  ctx.strokeStyle = "#5d3d22"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(83, 436, 17, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#7d8a94";
  ctx.beginPath(); ctx.moveTo(138, 440); ctx.lineTo(176, 440); ctx.lineTo(170, 472); ctx.lineTo(144, 472); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#bfe8f2";
  ctx.beginPath(); ctx.ellipse(157, 441, 19, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  const flicker = 0.75 + Math.sin(state.time * 9) * 0.12;
  ctx.fillStyle = `rgba(255,196,86,${flicker})`;
  roundRect(ctx, 318, 430, 26, 34, 6); ctx.fill();
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 3; roundRect(ctx, 318, 430, 26, 34, 6); ctx.stroke();
  ctx.beginPath(); ctx.arc(331, 430, 9, Math.PI, Math.PI * 2); ctx.stroke();
}

function drawFisherAndRod(ctx, state) {
  const { feetX, feetY, handX, handY } = FISHER;
  const lean = (state.rodBend || 0) * 10 - 2;
  const hipX = feetX + lean * 0.4, hipY = feetY - 78;
  const shoulderX = feetX + 14 + lean, shoulderY = feetY - 148;
  const headX = shoulderX + 4, headY = shoulderY - 34;

  // Legs and boots
  ctx.strokeStyle = "#33566b"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hipX - 4, hipY); ctx.lineTo(feetX - 22, feetY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 8, hipY); ctx.lineTo(feetX + 30, feetY - 8); ctx.stroke();
  ctx.fillStyle = "#4a2f1a";
  roundRect(ctx, feetX - 40, feetY - 14, 34, 14, 5); ctx.fill();
  roundRect(ctx, feetX + 16, feetY - 14, 36, 14, 5); ctx.fill();

  // Jacket torso with a warm vest
  ctx.fillStyle = "#1d6a7a";
  ctx.beginPath();
  ctx.moveTo(hipX - 24, hipY + 8);
  ctx.quadraticCurveTo(shoulderX - 30, shoulderY + 26, shoulderX - 20, shoulderY - 8);
  ctx.quadraticCurveTo(shoulderX + 16, shoulderY - 18, shoulderX + 26, shoulderY + 4);
  ctx.quadraticCurveTo(shoulderX + 30, hipY - 12, hipX + 24, hipY + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e07b39";
  ctx.beginPath();
  ctx.moveTo(shoulderX - 6, shoulderY - 10);
  ctx.quadraticCurveTo(shoulderX + 24, shoulderY - 6, shoulderX + 27, shoulderY + 16);
  ctx.quadraticCurveTo(shoulderX + 28, hipY - 8, hipX + 22, hipY + 6);
  ctx.lineTo(hipX - 2, hipY + 6);
  ctx.quadraticCurveTo(shoulderX + 2, shoulderY + 30, shoulderX - 6, shoulderY - 10);
  ctx.fill();
  // Belt pouches
  ctx.fillStyle = "#7a4a21";
  roundRect(ctx, hipX - 26, hipY - 2, 20, 16, 4); ctx.fill();
  roundRect(ctx, hipX + 4, hipY - 2, 20, 16, 4); ctx.fill();

  // Head, hair, straw hat
  ctx.fillStyle = "#e8a87c";
  ctx.beginPath(); ctx.arc(headX, headY, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a2c17";
  ctx.beginPath(); ctx.arc(headX - 6, headY - 4, 19, Math.PI * 0.75, Math.PI * 1.65); ctx.fill();
  ctx.fillStyle = "#14202a";
  ctx.beginPath(); ctx.arc(headX + 11, headY - 2, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8c4a2a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(headX + 9, headY + 7, 7, 0.15, 1.5); ctx.stroke();
  ctx.fillStyle = "#e8c15a";
  ctx.beginPath(); ctx.ellipse(headX, headY - 15, 40, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX - 2, headY - 24, 21, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b3541e";
  ctx.fillRect(headX - 23, headY - 19, 42, 6);

  // Arms reaching to the rod grip
  ctx.strokeStyle = "#1d6a7a"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(shoulderX + 8, shoulderY + 8); ctx.lineTo(handX - 26, handY + 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shoulderX + 16, shoulderY + 16); ctx.lineTo(handX + 6, handY - 2); ctx.stroke();
  ctx.fillStyle = "#e8a87c";
  ctx.beginPath(); ctx.arc(handX - 26, handY + 16, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(handX + 6, handY - 2, 9, 0, Math.PI * 2); ctx.fill();

  // Rod: cork handle, reel, tapered blank bending under load
  const tip = rodTipFor(state);
  ctx.strokeStyle = "#c99a5b"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(handX - 44, handY + 26); ctx.lineTo(handX + 16, handY - 8); ctx.stroke();
  ctx.fillStyle = "#39444a";
  ctx.beginPath(); ctx.arc(handX - 12, handY + 26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c8d4da";
  ctx.beginPath(); ctx.arc(handX - 12, handY + 26, 7, 0, Math.PI * 2); ctx.fill();
  const bend = state.rodBend || 0;
  const ctrlX = handX + 150, ctrlY = handY - 118 + bend * 62;
  for (let i = 0; i < 14; i++) {
    const t0 = i / 14, t1 = (i + 1) / 14;
    const p0 = quadPoint(handX + 14, handY - 10, ctrlX, ctrlY, tip.x, tip.y, t0);
    const p1 = quadPoint(handX + 14, handY - 10, ctrlX, ctrlY, tip.x, tip.y, t1);
    ctx.strokeStyle = i % 4 === 3 ? "#e8a04c" : "#5d3d22";
    ctx.lineWidth = 6.5 - i * 0.36;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
  }
  state.rodTip = tip;
}

function quadPoint(x0, y0, cx, cy, x1, y1, t) {
  const u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 };
}

function drawLineAndBobber(ctx, state) {
  const tip = state.rodTip || rodTipFor(state);
  const target = state.lineTo;
  if (target) {
    const sag = state.lineSag !== undefined ? state.lineSag : 46;
    ctx.strokeStyle = state.tension > 82 ? "rgba(255,90,70,0.95)" : "rgba(255,252,240,0.92)";
    ctx.lineWidth = state.mode === "reeling" ? 2.6 : 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
    ctx.stroke();
  }
  if (state.bobber) {
    const b = state.bobber;
    if (state.mode === "bite" || state.mode === "waiting") drawSplashRings(ctx, b.x, b.y + 8, state.time, state.mode === "bite" ? 1.5 : 0.6);
    drawBobber(ctx, b.x, b.y, b.dip || 0);
  }
  if (state.splashAt) {
    drawSplashRings(ctx, state.splashAt.x, state.splashAt.y, state.time, 1.4);
    drawDroplets(ctx, state.splashAt.x, state.splashAt.y, state.time, 16, state.splashAt.power || 1);
  }
}
