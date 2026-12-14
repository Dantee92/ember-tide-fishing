// Deterministic screenshot staging: ?shot=cover|bite|catch|log&seed=1
// Each shot is a real game state, rendered by the game's own code, frozen
// at a fixed moment so the picture is the same every time. Cover shows the
// full loop at once: fisher, bent rod, leaping koi, streak, quest tracker.

import { speciesById } from "./fish-species.js";
import { fightPatternFor } from "./legendary-fight-patterns.js";

export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function logEntry(state, id, count, bestKg) {
  state.log[id] = { count, bestKg };
}

function recent(state, id, kg, coins) {
  state.recentCatches.push({ species: speciesById(id), kg, coins });
}

function frozenSparkles(state, cx, cy) {
  const colors = ["#ffd23f", "#ffffff", "#bfe8f2", "#ffb36b"];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const r = 46 + ((i * 37) % 86);
    state.particles.push({
      x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.62,
      vx: 0, vy: 0, life: 0.2, maxLife: 1.4, size: 2.5 + (i % 4),
      color: colors[i % colors.length], gravity: 0,
      shape: i % 3 === 0 ? "star" : "coin",
    });
  }
}

export function applyShot(state, name) {
  state.shotMode = true;
  state.time = 12.34;
  state.dayNumber = 1;
  state.lifetimeCatches = 14;
  state.lifetimeCoins = 860;
  state.upgrades = { lantern: true, reel: true, charm: true };
  state.banner = null;
  state.shopOpen = false;
  state.logOpen = false;

  if (name === "cover") {
    // Mid-reel at dawn: ember koi leaping on the line, tension in the green.
    state.mode = "reeling";
    state.dayProgress = 0.07;
    state.dayLeft = 167;
    state.coins = 342; state.dayEarned = 214; state.quota = 300;
    state.catchCount = 7; state.combo = 3; state.bestCombo = 3;
    state.streak = 5; state.bestStreak = 5; state.bestStreakToday = 5;
    state.questStats.catches = 7; state.questStats.perfectHooks = 1;
    state.questStats.rareCatches = 1;
    state.questStats.speciesToday = { perch: true, trout: true, koi: true, bass: true };
    state.quests[0].done = true; state.quests[2].done = true;
    frozenSparkles(state, 700, 470);
    state.floaters.push({ x: 512, y: 292, text: "🔥 STREAK 5 ×1.48", color: "#ffb36b", size: 27, life: 0.3, maxLife: 1.5 });
    state.baitIndex = 1; state.baitStock = [9, 4, 2];
    state.rodLevel = 1; state.lineLevel = 1;
    state.spotIndex = 1;
    const koi = speciesById("koi");
    state.fight = {
      species: koi, kg: 3.1, distance: 44, tension: 61,
      stamina: 46, maxStamina: 85, behaviour: "surge", behaviourTimer: 1,
      dangerTimer: 0, slackTimer: 0, lineLevel: 1, surgeCount: 2,
      pattern: fightPatternFor(koi), reelBonus: 1.3,
    };
    state.fightHint = "SURGE! Ease off!";
    state.held = false;
    recent(state, "perch", 0.7, 14);
    recent(state, "trout", 1.8, 38);
    recent(state, "bluegill", 0.5, 11);
    recent(state, "bass", 2.6, 74);
    logEntry(state, "perch", 2, 0.7);
    logEntry(state, "trout", 1, 1.8);
    logEntry(state, "bluegill", 2, 0.5);
    logEntry(state, "bass", 1, 2.6);
    logEntry(state, "minnow", 1, 0.2);
  } else if (name === "bite") {
    state.mode = "bite";
    state.dayProgress = 0.3;
    state.dayLeft = 126;
    state.coins = 128; state.dayEarned = 96; state.quota = 300;
    state.catchCount = 3; state.combo = 1; state.bestCombo = 2;
    state.streak = 3; state.bestStreakToday = 3;
    state.questStats.catches = 3; state.questStats.perfectHooks = 1;
    state.questStats.speciesToday = { minnow: true, perch: true, bluegill: true };
    state.baitIndex = 0; state.baitStock = [8, 0, 0];
    state.spotIndex = 1;
    state.bobber = { x: 762, y: 548, dip: 15 };
    state.lineTo = { x: 762, y: 540 };
    state.pendingSpecies = speciesById("koi");
    state.lineSag = 30;
    state.rodBend = 0.5;
    state.prompt = "BITE! Press SPACE / click to hook!";
    state.subPrompt = "Fast hook = perfect hook = combo bonus";
    recent(state, "minnow", 0.2, 5);
    recent(state, "perch", 0.8, 16);
    recent(state, "bluegill", 0.6, 12);
  } else if (name === "catch") {
    state.mode = "caught";
    state.dayProgress = 0.78;
    state.dayLeft = 41;
    state.coins = 418; state.dayEarned = 286; state.quota = 300;
    state.catchCount = 8; state.combo = 4; state.bestCombo = 4;
    state.streak = 6; state.bestStreak = 6; state.bestStreakToday = 6;
    state.questStats.catches = 8; state.questStats.perfectHooks = 3;
    state.questStats.rareCatches = 2; state.questStats.heavyCatches = 1;
    state.questStats.speciesToday = { trout: true, koi: true, bass: true, aurora: true };
    state.quests[0].done = true; state.quests[1].done = true;
    state.badges = { first: true, species5: true, streak5: true, legendary: true };
    frozenSparkles(state, 520, 330);
    state.floaters.push({ x: 438, y: 208, text: "+372 🪙", color: "#ffd23f", size: 42, life: 0.25, maxLife: 1.5 });
    state.baitIndex = 2; state.baitStock = [6, 3, 2];
    state.rodLevel = 1; state.lineLevel = 1;
    const aurora = speciesById("aurora");
    state.lastCatch = { species: aurora, kg: 6.42, coins: 372, perfect: true };
    state.heldFish = { species: aurora, kg: 6.42 };
    state.rodBend = 0.42;
    recent(state, "trout", 2.1, 44);
    recent(state, "koi", 3.1, 96);
    recent(state, "bass", 2.6, 74);
    recent(state, "aurora", 6.42, 372);
  } else if (name === "log") {
    state.mode = "aim";
    state.dayProgress = 0.9;
    state.dayLeft = 18;
    state.coins = 486; state.dayEarned = 342; state.quota = 300;
    state.catchCount = 12; state.combo = 2; state.bestCombo = 5;
    state.baitIndex = 1; state.baitStock = [7, 6, 3];
    state.rodLevel = 1; state.lineLevel = 1;
    state.shopOpen = true;
    state.logOpen = true;
    state.shopCursor = 5;
    state.shopMessage = "🏮 Storm Lantern is yours!";
    state.streak = 2; state.bestStreak = 5; state.bestStreakToday = 5;
    state.quotasMet = 1;
    state.badges = { first: true, species5: true, streak5: true, quota: true };
    logEntry(state, "minnow", 3, 0.28);
    logEntry(state, "perch", 2, 0.84);
    logEntry(state, "bluegill", 1, 0.62);
    logEntry(state, "trout", 2, 2.1);
    logEntry(state, "catfish", 1, 4.3);
    logEntry(state, "pike", 1, 3.8);
    logEntry(state, "koi", 1, 3.1);
    logEntry(state, "bass", 1, 2.6);
    recent(state, "pike", 3.8, 71);
    recent(state, "koi", 3.1, 96);
    recent(state, "catfish", 4.3, 52);
    recent(state, "trout", 2.1, 44);
  }
  return state;
}
