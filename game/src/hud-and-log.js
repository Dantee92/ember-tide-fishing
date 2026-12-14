// Interface that stays out of the water: a top bar for the day, a daily
// quest tracker, a bottom strip for meters and the mini-log, and panels
// for the catch card, badge log and 8-item pier shop.

import { SPECIES, rarityStars, rarityName } from "./fish-species.js";
import { BAITS, gearSummary } from "./shop-and-gear.js";
import { sweetZoneForRod } from "./casting.js";
import { roundRect, VIEW } from "./render-scene.js";
import { drawFish } from "./render-fish.js";
import { BADGES, streakLabel } from "./quests-and-badges.js";

const INK = "#fff7e6";
const PANEL = "rgba(13,42,52,0.94)";
const GOLD = "#ffd23f";

export function formatClock(secondsLeft) {
  const s = Math.max(0, Math.ceil(secondsLeft));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function drawTopHud(ctx, state) {
  ctx.fillStyle = "#0d2a34";
  ctx.fillRect(0, 0, VIEW.w, VIEW.hudH);
  ctx.fillStyle = "#e07b39";
  ctx.fillRect(0, VIEW.hudH - 4, VIEW.w, 4);
  ctx.textBaseline = "middle";

  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("EMBER TIDE", 18, 26);
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "italic 14px Georgia, serif";
  ctx.fillText("Dawn Pier · one day, one quota", 19, 50);

  hudStat(ctx, 330, "🪙 COINS", `${state.coins}`, GOLD);
  hudStat(ctx, 470, "🐟 CAUGHT", `${state.catchCount}`, INK);
  hudStat(ctx, 600, `☀ ${state.phase.toUpperCase()}`, formatClock(state.dayLeft), state.dayLeft < 30 ? "#ff8c6b" : INK);
  hudStat(ctx, 730, "STREAK", streakLabel(state.streak), "#ffb36b");

  // Quota progress: what the day must be worth
  ctx.textAlign = "left";
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText(`DAY QUOTA  ${Math.min(state.dayEarned, state.quota)} / ${state.quota} coins`, 880, 18);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  roundRect(ctx, 880, 30, 250, 16, 8); ctx.fill();
  const frac = Math.min(1, state.dayEarned / state.quota);
  ctx.fillStyle = frac >= 1 ? "#7ee08a" : "#ffb36b";
  if (frac > 0) { roundRect(ctx, 880, 30, Math.max(16, 250 * frac), 16, 8); ctx.fill(); }
  ctx.fillStyle = INK;
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText(frac >= 1 ? "Quota met! 🎉" : `${state.quota - state.dayEarned} to go`, 880, 53);

  ctx.textAlign = "right";
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "13px Georgia, serif";
  ctx.fillText(state.muted ? "🔇 M" : "🔊 M", 1264, 18);
  if (state.paused) {
    ctx.fillStyle = GOLD;
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText("⏸ PAUSED", 1264, 44);
  }
}

function hudStat(ctx, x, label, value, color) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fc3cf";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(label, x, 17);
  ctx.fillStyle = color;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText(value, x, 42);
}

// Three daily quests with live progress and coin rewards, top-right.
export function drawQuestTracker(ctx, state) {
  if (!state.quests || state.shopOpen || state.logOpen || state.mode === "caught" || state.mode === "dayEnd") return;
  const x = 906, y = 76, w = 358, h = 34 + state.quests.length * 30;
  ctx.fillStyle = "rgba(13,42,52,0.88)";
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,210,63,0.75)"; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`📜 DAY ${state.dayNumber} QUESTS`, x + 16, y + 19);
  ctx.textAlign = "right"; ctx.fillStyle = "#bfe3ea"; ctx.font = "13px Georgia, serif";
  ctx.fillText("rewards pay in coins", x + w - 14, y + 19);
  state.quests.forEach((quest, i) => {
    const qy = y + 46 + i * 30;
    const now = Math.min(quest.progress(state), quest.target);
    ctx.textAlign = "left";
    ctx.fillStyle = quest.done ? "#7ee08a" : INK;
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText(`${quest.done ? "✅" : quest.icon} ${quest.label}`, x + 16, qy);
    ctx.textAlign = "right";
    ctx.fillStyle = quest.done ? "#7ee08a" : GOLD;
    ctx.fillText(quest.done ? `+${quest.reward} 🪙` : `${now}/${quest.target} · +${quest.reward}🪙`, x + w - 14, qy);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(ctx, x + 16, qy + 10, w - 32, 5, 3); ctx.fill();
    ctx.fillStyle = quest.done ? "#7ee08a" : "#ffb36b";
    if (now > 0) { roundRect(ctx, x + 16, qy + 10, Math.max(8, (w - 32) * now / quest.target), 5, 3); ctx.fill(); }
  });
}

export function drawBottomStrip(ctx, state) {
  ctx.fillStyle = "#0d2a34";
  ctx.fillRect(0, VIEW.stripY, VIEW.w, VIEW.h - VIEW.stripY);
  ctx.fillStyle = "#e07b39";
  ctx.fillRect(0, VIEW.stripY, VIEW.w, 4);
  ctx.textBaseline = "middle";

  // Bait selector
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fc3cf";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText("BAIT  [1] [2] [3]", 18, VIEW.stripY + 16);
  BAITS.forEach((bait, i) => {
    const x = 18 + i * 118;
    const active = state.baitIndex === i;
    ctx.fillStyle = active ? "#b3541e" : "rgba(255,255,255,0.1)";
    roundRect(ctx, x, VIEW.stripY + 28, 110, 40, 9); ctx.fill();
    if (active) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; roundRect(ctx, x, VIEW.stripY + 28, 110, 40, 9); ctx.stroke(); }
    ctx.fillStyle = INK;
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText(`${bait.icon} ×${state.baitStock[i]}`, x + 10, VIEW.stripY + 42);
    ctx.font = "11px Georgia, serif";
    ctx.fillStyle = "#ffe3b3";
    ctx.fillText(bait.name, x + 10, VIEW.stripY + 59);
  });
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(gearSummary(state), 18, VIEW.stripY + 82);

  // Centre: the meter that matters right now, plus the prompt
  drawCentreMeter(ctx, state);

  // Mini-log: the day's catch so far, counted
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fc3cf";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(`CATCH LOG — ${state.catchCount} fish · ${state.dayEarned} coins today  [L] log · [B] shop`, 872, VIEW.stripY + 16);
  const recent = state.recentCatches.slice(-4);
  if (recent.length === 0) {
    ctx.fillStyle = "#bfe3ea";
    ctx.font = "italic 14px Georgia, serif";
    ctx.fillText("Nothing yet — the lake is waiting…", 872, VIEW.stripY + 46);
  }
  recent.forEach((entry, i) => {
    const x = 872 + i * 98;
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    roundRect(ctx, x, VIEW.stripY + 28, 92, 52, 9); ctx.fill();
    drawFish(ctx, x + 46, VIEW.stripY + 44, 52, 0, entry.species, { wiggle: state.time * 4 + i });
    ctx.fillStyle = INK;
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`${entry.kg.toFixed(1)}kg · +${entry.coins}🪙`, x + 46, VIEW.stripY + 72);
    ctx.textAlign = "left";
  });
}

function drawCentreMeter(ctx, state) {
  const x = 392, w = 452;
  ctx.textAlign = "center";
  if (state.mode === "charging" || state.mode === "aim") {
    ctx.fillStyle = "#8fc3cf";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText(state.mode === "charging" ? "CAST POWER — release in the gold zone!" : "HOLD SPACE / MOUSE to charge your cast", x + w / 2, VIEW.stripY + 16);
    const zone = sweetZoneForRod(state.rodLevel);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    roundRect(ctx, x, VIEW.stripY + 28, w, 24, 12); ctx.fill();
    ctx.fillStyle = "rgba(126,224,138,0.75)";
    ctx.fillRect(x + (w * zone.lo) / 100, VIEW.stripY + 28, (w * (zone.hi - zone.lo)) / 100, 24);
    ctx.fillStyle = GOLD;
    ctx.fillRect(x + (w * zone.center) / 100 - 3, VIEW.stripY + 24, 6, 32);
    if (state.mode === "charging") {
      ctx.fillStyle = "#ff8c5a";
      roundRect(ctx, x, VIEW.stripY + 28, Math.max(10, (w * state.castPower) / 100), 24, 12); ctx.fill();
    }
    ctx.fillStyle = "#bfe3ea";
    ctx.font = "13px Georgia, serif";
    ctx.fillText("←/→ choose spot · spots & times change the fish", x + w / 2, VIEW.stripY + 70);
  } else if (state.mode === "reeling" && state.fight) {
    const t = state.fight.tension;
    ctx.fillStyle = t > 90 ? "#ff6b57" : "#8fc3cf";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText(`LINE TENSION — ${state.fightHint || ""}`, x + w / 2, VIEW.stripY + 16);
    // Zone bar: slack | low | green | high | red
    const zones = [[0, 14, "#5b7d8c"], [14, 34, "#e8c15a"], [34, 76, "#4caf6d"], [76, 90, "#e07b39"], [90, 100, "#d63a2f"]];
    zones.forEach(([lo, hi, color]) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + (w * lo) / 100, VIEW.stripY + 28, (w * (hi - lo)) / 100, 24);
    });
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
    roundRect(ctx, x, VIEW.stripY + 28, w, 24, 6); ctx.stroke();
    const nx = x + (w * t) / 100;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(nx - 9, VIEW.stripY + 22); ctx.lineTo(nx + 9, VIEW.stripY + 22); ctx.lineTo(nx, VIEW.stripY + 38);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 2.5, VIEW.stripY + 36, 5, 20);
    ctx.fillStyle = "#bfe3ea";
    ctx.font = "13px Georgia, serif";
    const dist = Math.max(0, Math.round(state.fight.distance));
    ctx.fillText(`Fish ${dist} m out · stamina ${Math.max(0, Math.round((state.fight.stamina / state.fight.maxStamina) * 100))}% · HOLD to reel, RELEASE on surges`, x + w / 2, VIEW.stripY + 72);
  } else {
    ctx.fillStyle = INK;
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText(state.prompt || "", x + w / 2, VIEW.stripY + 38);
    ctx.fillStyle = "#bfe3ea";
    ctx.font = "13px Georgia, serif";
    ctx.fillText(state.subPrompt || "", x + w / 2, VIEW.stripY + 66);
  }
}

export function drawMessageBanner(ctx, state) {
  if (!state.banner) return;
  const { text, sub } = state.banner;
  ctx.font = "bold 40px Georgia, serif";
  const w = Math.max(ctx.measureText(text).width, 340) + 64;
  const x = (VIEW.w - w) / 2, y = 96;
  ctx.fillStyle = "rgba(13,42,52,0.88)";
  roundRect(ctx, x, y, w, sub ? 92 : 66, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundRect(ctx, x, y, w, sub ? 92 : 66, 16); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD;
  ctx.fillText(text, VIEW.w / 2, y + 34);
  if (sub) {
    ctx.fillStyle = INK;
    ctx.font = "17px Georgia, serif";
    ctx.fillText(sub, VIEW.w / 2, y + 68);
  }
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const x = 852, y = 108, w = 392, h = 330;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const rarityColor = ["", "#bfe3ea", "#7ee08a", "#6bc5ff", "#c99aff", "#ffd23f"][c.species.rarity];
  ctx.strokeStyle = rarityColor; ctx.lineWidth = 5; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.fillStyle = rarityColor;
  ctx.font = "bold 22px Georgia, serif";
  const headline = c.species.rarity >= 5 ? "🌟 LEGENDARY CATCH! 🌟"
    : c.perfect ? "PERFECT HOOK! 🎯" : "CAUGHT! 🎉";
  ctx.fillText(headline, x + w / 2, y + 34);
  // The fish, big, in a sunburst
  ctx.save();
  ctx.translate(x + w / 2, y + 128);
  ctx.fillStyle = "rgba(255,210,63,0.16)";
  for (let i = 0; i < 12; i++) {
    ctx.save(); ctx.rotate((i / 12) * Math.PI * 2 + state.time * 0.25);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -13); ctx.lineTo(150, 13); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  drawFish(ctx, x + w / 2, y + 128, 250, -0.08, c.species, { wiggle: state.time * 7 });
  ctx.fillStyle = INK;
  ctx.font = "bold 31px Georgia, serif";
  ctx.fillText(c.species.name, x + w / 2, y + 212);
  ctx.fillStyle = GOLD;
  ctx.font = "24px Georgia, serif";
  ctx.fillText(`${rarityStars(c.species.rarity)}  ${rarityName(c.species.rarity)}`, x + w / 2, y + 244);
  ctx.fillStyle = INK;
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(`${c.kg.toFixed(2)} kg   ·   +${c.coins} 🪙 coins`, x + w / 2, y + 278);
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`Catch #${state.catchCount} counted · quota ${Math.min(state.dayEarned, state.quota)}/${state.quota}`, x + w / 2, y + 300);
  ctx.fillStyle = "#ffb36b";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText(state.streak >= 2 ? `🔥 Streak ${state.streak} — coins ×${(1 + 0.12 * Math.min(state.streak - 1, 8)).toFixed(2)}` : "Keep catching to build a streak 🔥", x + w / 2, y + 322);
}

export function drawLogPanel(ctx, state) {
  const x = 596, y = 84, w = 648, h = 528;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#e07b39"; ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("📖 Catch Log — what the day was worth", x + 24, y + 34);
  ctx.fillStyle = INK;
  ctx.font = "16px Georgia, serif";
  const found = SPECIES.filter((s) => state.log[s.id] && state.log[s.id].count > 0).length;
  ctx.fillText(`${state.catchCount} fish · ${state.dayEarned} coins earned today · ${found}/${SPECIES.length} species found · best combo ×${state.bestCombo}`, x + 24, y + 64);

  SPECIES.forEach((species, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = x + 18 + col * 318, cy = y + 82 + row * 52;
    const entry = state.log[species.id];
    ctx.fillStyle = entry && entry.count ? "rgba(255,210,63,0.13)" : "rgba(255,255,255,0.05)";
    roundRect(ctx, cx, cy, 306, 47, 10); ctx.fill();
    if (entry && entry.count) {
      drawFish(ctx, cx + 48, cy + 27, 64, 0, species, { wiggle: state.time * 3 + i });
      ctx.fillStyle = INK;
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillText(species.name, cx + 96, cy + 18);
      ctx.fillStyle = "#ffe3b3";
      ctx.font = "13px Georgia, serif";
      ctx.fillText(`${rarityStars(species.rarity)}  ×${entry.count}  best ${entry.bestKg.toFixed(2)}kg`, cx + 96, cy + 39);
    } else {
      drawFish(ctx, cx + 48, cy + 27, 64, 0, species, { shadow: true, alpha: 0.75 });
      ctx.fillStyle = "#8fc3cf";
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillText("? ? ?", cx + 96, cy + 18);
      ctx.font = "italic 12.5px Georgia, serif";
      ctx.fillText(`try ${species.spots.join(" / ")} · ${species.times[0]}`, cx + 96, cy + 39);
    }
  });
  // Badge shelf: collection milestones, lit when earned
  ctx.fillStyle = GOLD; ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("🏅 BADGES", x + 24, y + h - 52);
  BADGES.forEach((badge, i) => {
    const bx = x + 110 + i * 66;
    const earned = state.badges && state.badges[badge.id];
    ctx.globalAlpha = earned ? 1 : 0.32;
    ctx.fillStyle = earned ? "rgba(255,210,63,0.22)" : "rgba(255,255,255,0.06)";
    roundRect(ctx, bx, y + h - 68, 60, 34, 9); ctx.fill();
    ctx.textAlign = "center"; ctx.font = "16px Georgia, serif";
    ctx.fillText(badge.icon, bx + 30, y + h - 57);
    ctx.fillStyle = earned ? "#ffe3b3" : "#8fc3cf";
    ctx.font = "bold 8.5px Georgia, serif";
    ctx.fillText(badge.label.toUpperCase(), bx + 30, y + h - 42);
    ctx.textAlign = "left"; ctx.globalAlpha = 1;
  });
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Press L or tap Log to close", x + 24, y + h - 16);
}

export function drawShopPanel(ctx, state, items) {
  const x = 36, y = 84, w = 520, h = 528;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#e07b39"; ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("🛒 Pier Shop", x + 24, y + 34);
  ctx.fillStyle = INK;
  ctx.font = "16px Georgia, serif";
  ctx.fillText(`You have ${state.coins} 🪙 · gear changes the cast`, x + 24, y + 64);

  items.forEach((item, i) => {
    const cy = y + 82 + i * 50;
    const selected = state.shopCursor === i;
    const afford = !item.owned && state.coins >= item.price;
    ctx.fillStyle = selected ? "rgba(255,210,63,0.2)" : "rgba(255,255,255,0.06)";
    roundRect(ctx, x + 18, cy, w - 36, 46, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; roundRect(ctx, x + 18, cy, w - 36, 46, 10); ctx.stroke(); }
    ctx.fillStyle = INK;
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(`${i + 1}. ${item.title}`, x + 36, cy + 16);
    ctx.fillStyle = "#bfe3ea";
    ctx.font = "13px Georgia, serif";
    ctx.fillText(item.detail, x + 36, cy + 34);
    ctx.textAlign = "right";
    ctx.fillStyle = item.owned ? "#7ee08a" : afford ? GOLD : "#ff8c6b";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(item.owned ? "OWNED" : `${item.price} 🪙`, x + w - 36, cy + 24);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = "#bfe3ea";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("↑/↓ choose · ENTER buy · 1–8 quick-buy · B close", x + 24, y + h - 16);
  if (state.shopMessage) {
    ctx.fillStyle = "#7ee08a";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(state.shopMessage, x + 24, y + h - 38);
  }
}

export function drawDayEndPanel(ctx, state) {
  const won = state.dayEarned >= state.quota;
  ctx.fillStyle = "rgba(8,26,34,0.62)";
  ctx.fillRect(0, VIEW.hudH, VIEW.w, VIEW.stripY - VIEW.hudH);
  const x = 340, y = 150, w = 600, h = 380;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = won ? "#7ee08a" : "#ff8c6b"; ctx.lineWidth = 4; roundRect(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = won ? "#7ee08a" : "#ffb36b";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(won ? "🌅 QUOTA MET!" : "🌇 Dusk falls…", VIEW.w / 2, y + 58);
  ctx.fillStyle = INK;
  ctx.font = "21px Georgia, serif";
  ctx.fillText(won ? "The pier keeper pays up with a grin." : "Short of quota — the lake keeps its secrets.", VIEW.w / 2, y + 104);
  const found = SPECIES.filter((s) => state.log[s.id] && state.log[s.id].count > 0).length;
  const lines = [
    `🐟 ${state.catchCount} fish caught`,
    `🪙 ${state.dayEarned} / ${state.quota} quota coins`,
    `📖 ${found}/${SPECIES.length} species in the log`,
    `🔥 Best streak ×${state.bestStreakToday} · best combo ×${state.bestCombo}`,
    `📜 Quests done ${state.quests.filter((q) => q.done).length}/3 · badges ${Object.keys(state.badges).length}/${BADGES.length}`,
    state.bestCatch ? `🏆 Best: ${state.bestCatch.species.name} ${state.bestCatch.kg.toFixed(2)}kg` : "🏆 Best: —",
  ];
  ctx.font = "bold 23px Georgia, serif";
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, y + 148 + i * 34));
  ctx.fillStyle = GOLD;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Press R or tap to fish another day", VIEW.w / 2, y + h - 34);
}

// Shop row geometry, shared with the click handler in main.js.
export function shopItemRect(index) {
  return { x: 54, y: 84 + 82 + index * 50, w: 520 - 36, h: 46 };
}
