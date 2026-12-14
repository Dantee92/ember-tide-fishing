// Ember Tide — Dawn Pier v2. One day on the pier: pick a spot (deeper water
// unlocks as the log fills), charge the cast, read the bite, fight each
// species' own pattern on line tension, chain a catch streak, finish three
// daily quests and fill the quota before dusk — chiptune playing throughout.

import { SPOTS, DAY_PHASES, pickSpecies, rollWeightKg, coinValue } from "./fish-species.js";
import { chargePower, judgeCast, landingSpot, castArcPoint, biteDelaySeconds, nibbleCount, CAST_FLIGHT_SECONDS } from "./casting.js";
import { startFight, stepFight, fightHint } from "./reeling.js";
import { BAITS, shopItems, buyShopItem } from "./shop-and-gear.js";
import { drawScene, rodTipFor, FISHER } from "./render-scene.js";
import { drawFish } from "./render-fish.js";
import { drawTopHud, drawBottomStrip, drawQuestTracker, drawMessageBanner, drawCatchCard, drawLogPanel, drawShopPanel, drawDayEndPanel, shopItemRect } from "./hud-and-log.js";
import { questsForDay, freshQuestStats, streakMultiplier, newlyEarnedBadges, spotUnlocked, spotLockNote } from "./quests-and-badges.js";
import { burstParticles, coinSparkles, floatText, addShake, addHitStop, stepJuice, drawParticles, drawFloaters } from "./juice-and-particles.js";
import { isLegendaryFight } from "./legendary-fight-patterns.js";
import { LakeAudio } from "./audio.js";
import { applyShot, seededRng } from "./shots.js";

const DAY_SECONDS = 180;
const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const audio = new LakeAudio();
const params = new URLSearchParams(location.search);
const rng = params.has("seed") ? seededRng(Number(params.get("seed")) || 1) : Math.random;

const state = freshState();

function freshState() {
  return {
    mode: "aim", time: 0, shotMode: false,
    dayLeft: DAY_SECONDS, dayProgress: 0, phase: "Dawn",
    coins: 40, dayEarned: 0, quota: 300, catchCount: 0,
    combo: 0, bestCombo: 0, bestCatch: null,
    dayNumber: 1, streak: 0, bestStreak: 0, bestStreakToday: 0,
    lifetimeCatches: 0, lifetimeCoins: 0, quotasMet: 0,
    quests: questsForDay(1), questStats: freshQuestStats(), badges: {},
    upgrades: { lantern: false, reel: false, charm: false },
    particles: [], floaters: [], shake: 0, hitStop: 0,
    spotIndex: 1, baitIndex: 0, baitStock: [10, 0, 0],
    rodLevel: 0, lineLevel: 0,
    held: false, holdSeconds: 0, castPower: 0,
    castFrom: null, castTo: null, castTimer: 0, castQuality: 1,
    bobber: null, lineTo: null, lineSag: 46, rodBend: 0.08, rodTip: null, sunX: 300,
    waitTimer: 0, nibblesLeft: 0, nibbleTimer: 0, dipTimer: 0,
    pendingSpecies: null, pendingKg: 0, biteAge: 0,
    fight: null, fightHint: "", fightFish: null,
    lastCatch: null, heldFish: null, banner: null, bannerTimer: 0,
    modeTimer: 0, prompt: "", subPrompt: "",
    log: {}, recentCatches: [],
    shopOpen: false, logOpen: false, shopCursor: 0, shopMessage: "",
    paused: false, muted: false, reelClickTimer: 0, strainTimer: 0,
  };
}

function newDay(keepProgress) {
  const keep = keepProgress
    ? { coins: state.coins, rodLevel: state.rodLevel, lineLevel: state.lineLevel,
        baitStock: state.baitStock, baitIndex: state.baitIndex, log: state.log,
        bestCombo: state.bestCombo, quota: state.quota + 150,
        dayNumber: state.dayNumber + 1, upgrades: state.upgrades,
        lifetimeCatches: state.lifetimeCatches, lifetimeCoins: state.lifetimeCoins,
        quotasMet: state.quotasMet, badges: state.badges, bestStreak: state.bestStreak,
        muted: state.muted }
    : null;
  Object.assign(state, freshState());
  if (keep) Object.assign(state, keep);
  state.quests = questsForDay(state.dayNumber);
  showBanner(`🌅 Day ${state.dayNumber} on Dawn Pier`,
    `Quota ${state.quota} coins · 3 new quests 📜 · hold SPACE to cast`);
}

function showBanner(text, sub, seconds = 2.4) {
  state.banner = { text, sub };
  state.bannerTimer = seconds;
}

function phaseForProgress(p) {
  if (p < 0.18) return DAY_PHASES[0];
  if (p < 0.42) return DAY_PHASES[1];
  if (p < 0.62) return DAY_PHASES[2];
  if (p < 0.84) return DAY_PHASES[3];
  return DAY_PHASES[4];
}

function effectiveBait() {
  const base = state.baitStock[state.baitIndex] > 0
    ? BAITS[state.baitIndex]
    : { name: "Bare Hook", biteRate: 0.55, rarityBoost: 0 };
  if (!state.upgrades.charm) return base;
  return { ...base, rarityBoost: base.rarityBoost + 0.45 }; // lucky charm bends rarity
}

// Quest + badge bookkeeping after every catch; rewards pay on the spot.
function settleQuestsAndBadges() {
  for (const quest of state.quests) {
    if (!quest.done && quest.progress(state) >= quest.target) {
      quest.done = true;
      state.coins += quest.reward;
      state.dayEarned += quest.reward;
      floatText(state, 1085, 210, `📜 Quest +${quest.reward} 🪙`, "#7ee08a", 26);
      audio.questComplete();
    }
  }
  for (const badge of newlyEarnedBadges(state)) {
    floatText(state, 640, 250, `${badge.icon} Badge: ${badge.label}!`, "#ffd23f", 28);
    audio.badgeEarned();
  }
}

// ---------- the loop of a cast ----------

function pressAction() {
  audio.ensureStarted();
  if (state.mode === "dayEnd") { newDay(true); return; }
  if (state.shopOpen || state.logOpen || state.paused) return;
  if (state.mode === "aim") {
    if (!spotUnlocked(state, state.spotIndex)) {
      showBanner(`🔒 ${SPOTS[state.spotIndex].name}`, spotLockNote(state, state.spotIndex), 1.4);
      return;
    }
    state.mode = "charging";
    state.holdSeconds = 0;
    state.castPower = 0;
  } else if (state.mode === "waiting") {
    state.mode = "aim";
    state.bobber = null; state.lineTo = null;
    state.combo = 0; state.streak = 0;
    showBanner("Too eager! 🐟💨", "You yanked before the bite — the fish scattered", 1.6);
    audio.escapeSnap();
  } else if (state.mode === "bite") {
    hookFish();
  }
}

function releaseAction() {
  if (state.mode === "charging") launchCast();
}

function launchCast() {
  const spot = SPOTS[state.spotIndex];
  const judged = judgeCast(state.castPower, state.rodLevel);
  state.castQuality = judged.quality;
  if (state.baitStock[state.baitIndex] > 0) state.baitStock[state.baitIndex]--;
  const tip = rodTipFor(state);
  state.castFrom = { x: tip.x, y: tip.y };
  state.castTo = landingSpot(spot, judged.error, rng);
  state.castTimer = 0;
  state.mode = "casting";
  state.banner = null;
  showBanner(judged.grade, `${spot.name} · ${effectiveBait().name}`, 1.3);
  audio.castWhoosh();
}

function landBobber() {
  const spot = SPOTS[state.spotIndex];
  state.bobber = { x: state.castTo.x, y: state.castTo.y, dip: 0 };
  state.splashAt = { x: state.castTo.x, y: state.castTo.y + 6, power: 0.7 };
  state.mode = "waiting";
  const bait = effectiveBait();
  state.waitTimer = biteDelaySeconds(rng, bait, state.castQuality, spot.id, state.phase);
  if (state.upgrades.lantern && (state.phase === "Dusk" || state.phase === "Dawn")) {
    state.waitTimer *= 0.6; // storm lantern draws low-light fish
  }
  burstParticles(state, state.bobber.x, state.bobber.y + 4,
    { count: 16, power: 0.8, rng, colors: ["#ffffff", "#bfe8f2"] });
  state.nibblesLeft = nibbleCount(rng, bait);
  state.nibbleTimer = state.waitTimer * 0.45;
  state.pendingSpecies = pickSpecies(rng, spot.id, state.phase, bait);
  state.pendingKg = rollWeightKg(rng, state.pendingSpecies);
  audio.splash(false);
}

function startBite() {
  state.mode = "bite";
  state.biteAge = 0;
  if (state.bobber) state.bobber.dip = 15;
  state.splashAt = state.bobber ? { x: state.bobber.x, y: state.bobber.y + 8, power: 1 } : null;
  if (state.bobber) burstParticles(state, state.bobber.x, state.bobber.y + 4,
    { count: 20, power: 1, rng, colors: ["#ffffff", "#ffd23f"] });
  audio.biteAlarm();
}

function hookFish() {
  const perfect = state.biteAge <= 0.35;
  if (perfect) {
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
  } else {
    state.combo = Math.max(0, state.combo - 1);
  }
  state.hookPerfect = perfect;
  if (perfect) state.questStats.perfectHooks++;
  state.fight = startFight(state.pendingSpecies, state.pendingKg, state.lineLevel,
    state.upgrades.reel ? 1.3 : 1); // brass reel hauls 30% faster
  addHitStop(state, perfect ? 0.09 : 0.05); // the hook lands with a freeze-frame
  addShake(state, perfect ? 5 : 3);
  state.mode = "reeling";
  state.bobber = null;
  state.banner = null;
  showBanner(perfect ? "PERFECT HOOK! 🎯" : "Hooked! 🎣",
    `${state.pendingSpecies.name} · ${state.fight.pattern.icon} ${state.fight.pattern.name} — watch its telegraphs`, 1.6);
  audio.hookSet();
}

function landCatch() {
  const species = state.fight.species;
  const kg = state.fight.kg;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.bestStreakToday = Math.max(state.bestStreakToday, state.streak);
  let coins = coinValue(species, kg, state.combo, streakMultiplier(state.streak));
  if (state.upgrades.charm) coins = Math.round(coins * 1.1);
  state.coins += coins;
  state.dayEarned += coins;
  state.lifetimeCoins += coins;
  state.catchCount++;
  state.lifetimeCatches++;
  state.questStats.catches++;
  if (species.rarity >= 3) state.questStats.rareCatches++;
  if (kg > 3) state.questStats.heavyCatches++;
  state.questStats.speciesToday[species.id] = true;
  state.questStats.spotsToday[SPOTS[state.spotIndex].id] = true;
  const legendary = isLegendaryFight(species);
  addShake(state, legendary ? 14 : species.rarity >= 4 ? 9 : 5);
  addHitStop(state, legendary ? 0.16 : 0.07);
  coinSparkles(state, 520, 330, rng);
  burstParticles(state, 520, 330, { count: legendary ? 44 : 22, power: 1.2, rng,
    shape: legendary ? "star" : "drop",
    colors: legendary ? ["#ffd23f", "#ff8c5a", "#ffffff"] : ["#ffffff", "#bfe8f2", "#ffd23f"] });
  floatText(state, 520, 250, `+${coins} 🪙`, "#ffd23f", legendary ? 42 : 32);
  if (state.streak >= 2) {
    floatText(state, 520, 292, `🔥 STREAK ${state.streak} ×${streakMultiplier(state.streak).toFixed(2)}`, "#ffb36b", 24);
    audio.streakUp(state.streak);
  }
  if (legendary) audio.legendaryFanfare();
  settleQuestsAndBadges();
  // Spot unlock celebration the moment deeper water opens
  SPOTS.forEach((spot, i) => {
    if (spotUnlocked(state, i) && state.lifetimeCatches === [0, 0, 2, 5][i] && i >= 2) {
      floatText(state, spot.x, 470, `🗺️ ${spot.name} OPEN!`, "#7ee08a", 26);
      audio.spotUnlocked();
    }
  });
  state.lastCatch = { species, kg, coins, perfect: !!state.hookPerfect };
  state.heldFish = { species, kg };
  if (!state.bestCatch || coins > state.bestCatch.coins) state.bestCatch = state.lastCatch;
  const entry = state.log[species.id] || { count: 0, bestKg: 0 };
  entry.count++;
  entry.bestKg = Math.max(entry.bestKg, kg);
  state.log[species.id] = entry;
  state.recentCatches.push({ species, kg, coins });
  state.fight = null;
  state.mode = "caught";
  state.modeTimer = 3.0;
  state.banner = null;
  audio.catchChime(species.rarity);
  audio.coinClink();
  audio.splash(true);
}

function loseFish(reason) {
  const name = state.fight ? state.fight.species.name : "The fish";
  state.fight = null;
  state.combo = 0;
  state.streak = 0;
  addShake(state, 6);
  state.mode = "escaped";
  state.modeTimer = 1.7;
  state.lineTo = null;
  state.splashAt = state.fightFish ? { x: state.fightFish.x, y: 532, power: 1.3 } : null;
  const text = reason === "escaped-red" ? "LINE SNAPPED! 💥" : "It shook the hook… 🐟💨";
  const sub = reason === "escaped-red"
    ? `${name} was too much — ease off in the red, or buy stronger line`
    : `${name} slipped away — keep some tension on the line`;
  showBanner(text, sub, 1.7);
  audio.escapeSnap();
}

function endDay() {
  if (state.dayEarned >= state.quota) state.quotasMet++;
  settleQuestsAndBadges();
  state.mode = "dayEnd";
  state.shopOpen = false;
  state.logOpen = false;
  state.banner = null;
  audio.dayEndFanfare(state.dayEarned >= state.quota);
}

// ---------- update ----------

function update(dt) {
  if (state.paused) return;
  if (state.hitStop > 0) { state.hitStop -= dt; return; } // freeze-frame juice
  state.time += dt;
  stepJuice(state, dt);
  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) state.banner = null;
  }
  if (state.splashAt && state.mode !== "reeling" && state.mode !== "bite") {
    state.splashTimer = (state.splashTimer || 0) + dt;
    if (state.splashTimer > 1.1) { state.splashAt = null; state.splashTimer = 0; }
  }

  const clockRunning = state.mode !== "dayEnd" && !state.shopOpen && !state.logOpen;
  if (clockRunning) {
    state.dayLeft -= dt;
    state.dayProgress = Math.min(1, 1 - state.dayLeft / DAY_SECONDS);
    state.phase = phaseForProgress(state.dayProgress);
    if (state.dayLeft <= 0) { endDay(); return; }
  }

  switch (state.mode) {
    case "aim":
      state.rodBend = 0.08 + Math.sin(state.time * 1.6) * 0.02;
      state.lineTo = null; state.bobber = null;
      state.prompt = "";
      break;
    case "charging":
      state.holdSeconds += dt;
      state.castPower = chargePower(state.holdSeconds, state.rodLevel);
      state.rodBend = 0.15 + (state.castPower / 100) * 0.55;
      break;
    case "casting": {
      state.castTimer += dt;
      const t = Math.min(1, state.castTimer / CAST_FLIGHT_SECONDS);
      const point = castArcPoint(state.castFrom, state.castTo, t);
      state.bobber = { x: point.x, y: point.y, dip: 0 };
      state.lineTo = point;
      state.lineSag = 12;
      state.rodBend = 0.55 - t * 0.35;
      if (t >= 1) landBobber();
      break;
    }
    case "waiting": {
      state.rodBend = 0.16;
      state.lineTo = state.bobber ? { x: state.bobber.x, y: state.bobber.y - 8 } : null;
      state.lineSag = 42;
      if (state.bobber) {
        const bob = Math.sin(state.time * 2.6) * 2.4;
        state.bobber.dip = state.dipTimer > 0 ? 8 : bob;
      }
      if (state.dipTimer > 0) state.dipTimer -= dt;
      state.waitTimer -= dt;
      if (state.nibblesLeft > 0) {
        state.nibbleTimer -= dt;
        if (state.nibbleTimer <= 0) {
          state.nibblesLeft--;
          state.dipTimer = 0.32;
          state.nibbleTimer = Math.max(0.5, state.waitTimer * 0.5);
          audio.nibblePlip();
        }
      }
      state.prompt = "Watch the bobber…";
      state.subPrompt = "Nibbles tease — strike only on the big dip and the !";
      if (state.waitTimer <= 0) startBite();
      break;
    }
    case "bite": {
      state.biteAge += dt;
      state.rodBend = 0.5 + Math.sin(state.time * 26) * 0.06;
      if (state.bobber) {
        state.bobber.dip = 15 + Math.sin(state.time * 18) * 3;
        state.lineTo = { x: state.bobber.x, y: state.bobber.y - 4 };
      }
      state.lineSag = 18;
      state.prompt = "BITE! Press SPACE / click to hook!";
      state.subPrompt = "Fast hook = perfect hook = combo bonus";
      if (state.biteAge > 0.95) {
        state.mode = "aim";
        state.bobber = null; state.lineTo = null; state.splashAt = null;
        state.combo = 0; state.streak = 0;
        showBanner("It got away… 🐟", "Strike faster on the next bite", 1.6);
        audio.escapeSnap();
      }
      break;
    }
    case "reeling": {
      const result = stepFight(state.fight, state.held, dt, rng);
      state.fightHint = fightHint(state.fight, state.held);
      state.rodBend = 0.3 + (state.fight.tension / 100) * 0.68;
      state.lineSag = Math.max(2, 40 - state.fight.tension * 0.42);
      if (state.held) {
        state.reelClickTimer -= dt;
        if (state.reelClickTimer <= 0) { audio.reelClick(); state.reelClickTimer = 0.11; }
      }
      if (state.fight.tension > 88) {
        state.strainTimer -= dt;
        if (state.strainTimer <= 0) { audio.lineStrain(); state.strainTimer = 0.3; }
      }
      if (result === "caught") landCatch();
      else if (result !== "fighting") loseFish(result);
      break;
    }
    case "caught":
      state.rodBend = 0.4;
      state.lineTo = { x: 468, y: 322 };
      state.lineSag = 8;
      state.modeTimer -= dt;
      if (state.modeTimer <= 0) { state.mode = "aim"; state.heldFish = null; state.lineTo = null; }
      break;
    case "escaped":
      state.rodBend = 0.1;
      state.modeTimer -= dt;
      if (state.modeTimer <= 0) state.mode = "aim";
      break;
    default:
      break;
  }
  prepareFightFish();
}

function prepareFightFish() {
  if (state.mode === "reeling" && state.fight) {
    const f = state.fight;
    const x = 410 + f.distance * 7.1;
    const leap = f.pattern ? f.pattern.leap : 1;
    const surgeLeap = f.behaviour === "surge" ? Math.abs(Math.sin(state.time * 5.2)) * 74 * leap : 0;
    const telegraphDip = f.behaviour === "telegraph" ? 16 : 0; // fish sinks, about to move
    const shake = f.behaviour === "shake" ? Math.sin(state.time * 22) * 9 : 0;
    const y = 532 - surgeLeap + telegraphDip - Math.abs(Math.sin(state.time * 3.1)) * 16;
    const length = 120 + Math.min(150, f.kg * 22) + f.species.rarity * 9;
    state.fightFish = { x: x + shake, y, length, angle: -0.5 + Math.sin(state.time * 5.2) * 0.34 };
    state.lineTo = { x: state.fightFish.x - length * 0.42, y: y - 6 };
    state.splashAt = { x: state.fightFish.x, y: 540, power: f.behaviour === "surge" ? 1.35 : 0.8 };
    state.tension = f.tension;
  } else {
    state.fightFish = null;
    state.tension = 0;
    if (state.mode !== "bite" && state.mode !== "waiting" && state.mode !== "casting" && state.mode !== "caught") {
      if (state.mode === "aim" || state.mode === "charging" || state.mode === "escaped") state.splashAt = state.splashAt;
    }
  }
}

// ---------- render ----------

function render() {
  prepareFightFish();
  const shakeOffset = state.shotMode ? { x: 0, y: 0 }
    : { x: Math.sin(state.time * 91) * state.shake, y: Math.cos(state.time * 113) * state.shake * 0.7 };
  ctx.save();
  ctx.translate(shakeOffset.x, shakeOffset.y);
  drawScene(ctx, state);
  if (state.mode === "reeling" && state.fight && state.fightFish) {
    const ff = state.fightFish;
    drawFish(ctx, ff.x, ff.y, ff.length, ff.angle, state.fight.species,
      { flip: true, wiggle: state.time * 13 });
    if (state.fight.behaviour === "surge" || state.fight.behaviour === "telegraph") {
      const warning = state.fight.behaviour === "telegraph";
      ctx.fillStyle = warning ? "#ffd23f" : "#ff6b57";
      ctx.font = "bold 25px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(13,42,52,0.85)";
      const label = warning ? `${state.fight.pattern.icon} ${state.fight.pattern.name.toUpperCase()}!`
        : `${state.fight.pattern.icon} SURGE!`;
      ctx.strokeText(label, ff.x, ff.y - ff.length * 0.42);
      ctx.fillText(label, ff.x, ff.y - ff.length * 0.42);
    }
  }
  if (state.mode === "bite" && state.bobber) {
    const bx = state.bobber.x, by = state.bobber.y - 86 + Math.sin(state.time * 10) * 5;
    ctx.fillStyle = "#d63a2f";
    ctx.beginPath(); ctx.arc(bx, by, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("!", bx, by + 2);
    // The fish shadow lunging under the bobber
    if (state.pendingSpecies) {
      drawFish(ctx, bx - 40, state.bobber.y + 42, 130, -0.25, state.pendingSpecies,
        { shadow: true, alpha: 0.65, wiggle: state.time * 9 });
    }
  }
  if (state.mode === "caught" && state.heldFish) {
    drawFish(ctx, 520, 330, 215, -0.32, state.heldFish.species, { wiggle: state.time * 8 });
  }
  if (state.mode === "aim" && !state.shopOpen && !state.logOpen) {
    const spot = SPOTS[state.spotIndex];
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(13,42,52,0.82)";
    const label = spotUnlocked(state, state.spotIndex)
      ? `${spot.name} — ${spot.note} · ${state.phase} fishing`
      : `${spot.name} — ${spotLockNote(state, state.spotIndex)}`;
    ctx.font = "bold 17px Georgia, serif";
    const w = ctx.measureText(label).width + 36;
    ctx.beginPath();
    ctx.roundRect((1280 - w) / 2, 92, w, 36, 18);
    ctx.fill();
    ctx.fillStyle = "#fff7e6";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 640, 111);
  }
  drawParticles(ctx, state);
  ctx.restore();
  drawTopHud(ctx, state);
  drawQuestTracker(ctx, state);
  drawBottomStrip(ctx, state);
  drawFloaters(ctx, state);
  if (state.mode === "caught") drawCatchCard(ctx, state);
  else drawMessageBanner(ctx, state);
  if (state.shopOpen) drawShopPanel(ctx, state, shopItems(state));
  if (state.logOpen) drawLogPanel(ctx, state);
  if (state.mode === "dayEnd") drawDayEndPanel(ctx, state);
}

// ---------- input ----------

function chooseSpot(index) {
  const next = Math.max(0, Math.min(SPOTS.length - 1, index));
  state.spotIndex = next;
  if (!spotUnlocked(state, next) && state.mode === "aim") {
    showBanner(`🔒 ${SPOTS[next].name}`, spotLockNote(state, next), 1.4);
  }
}

function toggleShop() {
  state.shopOpen = !state.shopOpen;
  if (state.shopOpen) { state.shopMessage = ""; audio.shopBell(); }
}
function toggleLog() { state.logOpen = !state.logOpen; }

function buyAt(index) {
  const items = shopItems(state);
  const receipt = buyShopItem(state, items[index]);
  state.shopMessage = receipt || "Not enough coins for that yet";
  if (receipt) { audio.coinClink(); floatText(state, 300, 150, receipt, "#7ee08a", 22); }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) event.preventDefault();
  if (event.repeat) return;
  audio.ensureStarted();
  if (key === "m") { state.muted = audio.toggleMute(); return; }
  if (key === "p") { state.paused = !state.paused; return; }
  if (key === "r") { newDay(state.mode === "dayEnd"); return; }
  if (key === "b") { toggleShop(); return; }
  if (key === "l") { toggleLog(); return; }
  if (state.shopOpen) {
    if (key === "arrowup" || key === "w") state.shopCursor = Math.max(0, state.shopCursor - 1);
    else if (key === "arrowdown" || key === "s") state.shopCursor = Math.min(7, state.shopCursor + 1);
    else if (key === "enter") buyAt(state.shopCursor);
    else if (["1", "2", "3", "4", "5", "6", "7", "8"].includes(key)) buyAt(Number(key) - 1);
    return;
  }
  if (key === "arrowleft" || key === "a") chooseSpot(state.spotIndex - 1);
  else if (key === "arrowright" || key === "d") chooseSpot(state.spotIndex + 1);
  else if (["1", "2", "3"].includes(key)) state.baitIndex = Number(key) - 1;
  else if (key === " ") { state.held = true; pressAction(); }
});

window.addEventListener("keyup", (event) => {
  if (event.key === " ") { state.held = false; releaseAction(); }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener("pointermove", (event) => {
  if (state.mode !== "aim" || state.shopOpen || state.logOpen) return;
  const p = canvasPoint(event);
  let best = 0, bestDist = Infinity;
  SPOTS.forEach((spot, i) => {
    const d = Math.abs(spot.x - p.x);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  chooseSpot(best);
});

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  if (state.shopOpen) {
    const items = shopItems(state);
    items.forEach((item, i) => {
      const r = shopItemRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { state.shopCursor = i; buyAt(i); }
    });
    return;
  }
  state.held = true;
  pressAction();
});
window.addEventListener("pointerup", () => { state.held = false; releaseAction(); });

function bindHoldButton(id, onDown, onUp) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); onDown(); });
  if (onUp) el.addEventListener("pointerup", (e) => { e.preventDefault(); onUp(); });
}
bindHoldButton("btn-left", () => chooseSpot(state.spotIndex - 1));
bindHoldButton("btn-right", () => chooseSpot(state.spotIndex + 1));
bindHoldButton("btn-cast", () => { state.held = true; pressAction(); }, () => { state.held = false; releaseAction(); });
bindHoldButton("btn-shop", toggleShop);
bindHoldButton("btn-log", toggleLog);

// ---------- boot ----------

const shotName = params.get("shot");
if (shotName) {
  applyShot(state, shotName);
  state.phase = phaseForProgress(state.dayProgress);
  if (shotName === "cover") state.phase = "Dawn";
  if (shotName === "log") state.phase = "Dusk";
  prepareFightFish();
} else {
  showBanner("🌅 Ember Tide — Dawn Pier", `Quota ${state.quota} coins · 3 daily quests 📜 · hold SPACE to cast`, 3.2);
}

let lastStamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!state.shotMode) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets a headless driver step time and read the lake's state.
window.__game = {
  state,
  step(seconds) {
    const steps = Math.ceil(seconds * 60);
    for (let i = 0; i < steps; i++) update(1 / 60);
    render();
    return state.mode;
  },
  press() { state.held = true; pressAction(); },
  release() { state.held = false; releaseAction(); },
  chooseSpot, toggleShop, toggleLog, buyAt, newDay,
  summary() {
    return {
      mode: state.mode, coins: state.coins, dayEarned: state.dayEarned,
      catchCount: state.catchCount, combo: state.combo, phase: state.phase,
      spot: SPOTS[state.spotIndex].id, shopOpen: state.shopOpen, logOpen: state.logOpen,
      streak: state.streak, questsDone: state.quests.filter((q) => q.done).length,
      upgrades: { ...state.upgrades }, dayNumber: state.dayNumber,
      tension: state.fight ? Math.round(state.fight.tension) : null,
      distance: state.fight ? Math.round(state.fight.distance) : null,
      dayLeft: Math.round(state.dayLeft),
    };
  },
};
