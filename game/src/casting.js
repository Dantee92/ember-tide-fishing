// Casting: hold to charge, release into the sweet zone. Where the bobber
// lands decides how quickly fish notice it and how bold they are.

export const CAST_FLIGHT_SECONDS = 0.85;

export function sweetZoneForRod(rodLevel) {
  const width = 20 + rodLevel * 7; // better rods forgive more
  return { lo: 62 - width / 2, hi: 62 + width / 2, center: 62 };
}

export function chargePower(heldSeconds, rodLevel) {
  const speed = 88 - rodLevel * 6; // better rods charge slower, easier to time
  const raw = (heldSeconds * speed) % 200;
  return raw <= 100 ? raw : 200 - raw; // ping-pong so holding forever is not best
}

export function judgeCast(power, rodLevel) {
  const zone = sweetZoneForRod(rodLevel);
  const error = power - zone.center;
  const abs = Math.abs(error);
  if (abs <= (zone.hi - zone.lo) / 4) return { grade: "PERFECT CAST!", error, quality: 1.5 };
  if (power >= zone.lo && power <= zone.hi) return { grade: "Sweet cast", error, quality: 1.15 };
  if (abs <= 30) return { grade: error < 0 ? "Short cast" : "Long cast", error, quality: 0.8 };
  return { grade: error < 0 ? "Barely a plop…" : "Way overshot!", error, quality: 0.5 };
}

export function landingSpot(spot, error, rng) {
  const offset = error * 3.1 + (rng() - 0.5) * 18;
  return {
    x: Math.max(400, Math.min(1240, spot.x + offset)),
    y: 522 + (rng() - 0.5) * 26 + Math.abs(error) * 0.25,
  };
}

export function castArcPoint(from, to, t) {
  const peak = 190 + Math.abs(to.x - from.x) * 0.16;
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * peak,
  };
}

// Seconds until a real bite: bait, cast quality, spot and time all matter.
export function biteDelaySeconds(rng, bait, quality, spotId, phase) {
  let base = 2.6 + rng() * 4.2;
  base /= (bait ? bait.biteRate : 1) * quality;
  if (spotId === "shallows") base *= 0.72;
  if (spotId === "channel") base *= 1.3;
  if (phase === "Dawn" || phase === "Golden Hour") base *= 0.8;
  if (phase === "Noon") base *= 1.18;
  return Math.max(0.9, base);
}

export function nibbleCount(rng, bait) {
  const luck = bait ? bait.biteRate : 1;
  return Math.max(0, Math.round(rng() * 3 - (luck - 1)));
}
