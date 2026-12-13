// The fight: read the fish. Reel while it rests, ease off while it surges.
// Tension in the green zone tires the fish; red line or slack line loses it.

export function startFight(species, kg, lineLevel) {
  const bulk = 0.7 + kg / Math.max(1, species.kg[1]);
  return {
    species,
    kg,
    distance: 100,            // 100 = far out, 0 = at the pier
    tension: 42,              // 0 slack .. 100 snapping
    stamina: 100 * species.fight * bulk,
    maxStamina: 100 * species.fight * bulk,
    behaviour: "rest",        // rest | surge | shake
    behaviourTimer: 1.1,
    dangerTimer: 0,           // time spent in the red
    slackTimer: 0,            // time spent slack
    lineLevel,
    surgeCount: 0,
  };
}

export function tensionZone(tension) {
  if (tension < 14) return "slack";
  if (tension < 34) return "low";
  if (tension <= 76) return "green";
  if (tension <= 90) return "high";
  return "red";
}

// Advance the fight one tick. Returns "fighting" | "caught" | "escaped-red" | "escaped-slack".
export function stepFight(fight, reeling, dt, rng) {
  fight.behaviourTimer -= dt;
  if (fight.behaviourTimer <= 0) {
    const tired = fight.stamina < fight.maxStamina * 0.35;
    const roll = rng();
    if (roll < (tired ? 0.28 : 0.48)) {
      fight.behaviour = "surge";
      fight.behaviourTimer = 0.85 + rng() * 0.8;
      fight.surgeCount++;
    } else if (roll < 0.62) {
      fight.behaviour = "shake";
      fight.behaviourTimer = 0.55 + rng() * 0.4;
    } else {
      fight.behaviour = "rest";
      fight.behaviourTimer = 1.0 + rng() * 1.1;
    }
  }

  const strength = fight.species.fight;
  let tensionDelta = 0;
  if (reeling) tensionDelta += 34 + strength * 10;
  else tensionDelta -= 46;
  if (fight.behaviour === "surge") tensionDelta += 30 * strength;
  if (fight.behaviour === "shake") tensionDelta += (rng() - 0.35) * 55;
  if (fight.behaviour === "rest" && !reeling) tensionDelta -= 6;
  fight.tension = clamp(fight.tension + tensionDelta * dt, 0, 100);

  const zone = tensionZone(fight.tension);
  if (reeling) {
    const pull = fight.behaviour === "surge" ? 2.2 : fight.behaviour === "shake" ? 4.5 : 11;
    fight.distance -= pull * dt * (zone === "green" ? 1.25 : 0.8);
    if (zone === "green") fight.stamina -= 13 * dt;
    else if (zone === "low" || zone === "high") fight.stamina -= 6 * dt;
  } else {
    fight.distance += (fight.behaviour === "surge" ? 5.5 : 1.4) * dt;
    if (zone === "green") fight.stamina -= 3.5 * dt;
  }
  fight.distance = clamp(fight.distance, 0, 112);
  fight.stamina = Math.max(0, fight.stamina);

  const redLimit = 0.85 + fight.lineLevel * 0.45; // stronger line, longer grace
  if (zone === "red") fight.dangerTimer += dt; else fight.dangerTimer = Math.max(0, fight.dangerTimer - dt * 2);
  if (zone === "slack") fight.slackTimer += dt; else fight.slackTimer = Math.max(0, fight.slackTimer - dt * 2);

  if (fight.dangerTimer > redLimit) return "escaped-red";
  if (fight.slackTimer > 1.5) return "escaped-slack";
  if (fight.distance <= 0 || (fight.stamina <= 0 && fight.distance < 34)) return "caught";
  if (fight.distance >= 112) return "escaped-slack";
  return "fighting";
}

export function fightHint(fight, reeling) {
  if (fight.behaviour === "surge") return reeling ? "SURGE! Ease off!" : "It surges — hold your nerve…";
  if (fight.behaviour === "shake") return "Head-shakes! Keep steady tension!";
  if (fight.stamina < fight.maxStamina * 0.35) return "It's tiring — reel it in!";
  return reeling ? "Good — keep tension in the green" : "It rests — reel now!";
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
