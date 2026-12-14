// The lake's fish catalogue: every species knows where it lives, when it
// feeds, how it looks, what it weighs and how hard it fights on the line.

export const SPOTS = [
  { id: "shallows", name: "Sunny Shallows", x: 470, note: "small fish, fast bites" },
  { id: "lilies", name: "Lily Shade", x: 700, note: "frogs, koi, cover" },
  { id: "channel", name: "Deep Channel", x: 930, note: "big, slow, strong" },
  { id: "reeds", name: "Reed Bed", x: 1140, note: "pike and perch hide" },
];

export const DAY_PHASES = ["Dawn", "Morning", "Noon", "Golden Hour", "Dusk"];

// rarity: 1 common .. 5 legendary. spots/times list where the weight is high.
export const SPECIES = [
  { id: "minnow", name: "Copper Minnow", rarity: 1, kg: [0.05, 0.3], coins: 4, fight: 0.25,
    body: "#d98a4b", belly: "#f6d7ae", fin: "#a85a28", pattern: "plain",
    spots: ["shallows", "lilies"], times: ["Dawn", "Morning", "Noon"] },
  { id: "perch", name: "Ember Perch", rarity: 1, kg: [0.2, 0.9], coins: 9, fight: 0.4,
    body: "#e07840", belly: "#ffe3b3", fin: "#8c3b1d", pattern: "stripes",
    spots: ["reeds", "shallows"], times: ["Morning", "Noon", "Golden Hour"] },
  { id: "bluegill", name: "Bluegill Sunfish", rarity: 1, kg: [0.15, 0.7], coins: 8, fight: 0.35,
    body: "#4b7fa5", belly: "#f2c14e", fin: "#2c4f6e", pattern: "disc",
    spots: ["lilies", "shallows"], times: ["Noon", "Morning"] },
  { id: "trout", name: "Rainbow Trout", rarity: 2, kg: [0.5, 2.4], coins: 22, fight: 0.65,
    body: "#7fae9c", belly: "#f4e9d8", fin: "#c96f8a", pattern: "speckle",
    spots: ["channel", "shallows"], times: ["Dawn", "Golden Hour"] },
  { id: "catfish", name: "Mudwhisker Catfish", rarity: 2, kg: [1.0, 5.5], coins: 30, fight: 0.8,
    body: "#5d6b73", belly: "#cfd6cf", fin: "#39444a", pattern: "whiskers",
    spots: ["channel", "reeds"], times: ["Dusk", "Dawn"] },
  { id: "pike", name: "Reed Pike", rarity: 3, kg: [1.2, 6.0], coins: 45, fight: 1.0,
    body: "#5f8f4e", belly: "#e8e4b8", fin: "#39572e", pattern: "longjaw",
    spots: ["reeds", "lilies"], times: ["Morning", "Dusk"] },
  { id: "koi", name: "Ember Koi", rarity: 3, kg: [0.8, 4.2], coins: 60, fight: 0.85,
    body: "#f2762e", belly: "#fff3e0", fin: "#c74e12", pattern: "patches",
    spots: ["lilies"], times: ["Dawn", "Golden Hour", "Dusk"] },
  { id: "bass", name: "Lantern Bass", rarity: 3, kg: [0.9, 4.8], coins: 52, fight: 0.95,
    body: "#3e7d6b", belly: "#e6f0c9", fin: "#245144", pattern: "stripe",
    spots: ["channel", "reeds"], times: ["Golden Hour", "Morning"] },
  { id: "eel", name: "Glass Eel", rarity: 3, kg: [0.4, 1.8], coins: 48, fight: 0.7,
    body: "#9fd8d2", belly: "#eafffa", fin: "#5fa8a0", pattern: "ribbon",
    spots: ["channel"], times: ["Dusk"] },
  { id: "sturgeon", name: "Old Sturgeon", rarity: 4, kg: [6, 18], coins: 120, fight: 1.35,
    body: "#6e7f8c", belly: "#d9dee2", fin: "#46545f", pattern: "plates",
    spots: ["channel"], times: ["Dawn", "Dusk"] },
  { id: "mooncarp", name: "Moon Carp", rarity: 4, kg: [2, 7], coins: 105, fight: 1.1,
    body: "#b8c7e8", belly: "#ffffff", fin: "#7d92c4", pattern: "crescent",
    spots: ["lilies", "channel"], times: ["Dusk", "Dawn"] },
  { id: "golden", name: "Golden Fry", rarity: 4, kg: [0.1, 0.4], coins: 150, fight: 0.5,
    body: "#ffd23f", belly: "#fff6c9", fin: "#e0a100", pattern: "glow",
    spots: ["shallows", "lilies"], times: ["Noon", "Golden Hour"] },
  { id: "aurora", name: "Aurora Salmon", rarity: 5, kg: [3, 9], coins: 240, fight: 1.5,
    body: "#e86a92", belly: "#ffe9f0", fin: "#7b5ea7", pattern: "aurora",
    spots: ["channel", "shallows"], times: ["Dawn"] },
  { id: "king", name: "King of the Reeds", rarity: 5, kg: [8, 22], coins: 320, fight: 1.7,
    body: "#2e6e5e", belly: "#f2d492", fin: "#c0392b", pattern: "crown",
    spots: ["reeds"], times: ["Golden Hour", "Dusk"] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function rarityStars(rarity) {
  return "★".repeat(rarity) + "☆".repeat(5 - rarity);
}

export function rarityName(rarity) {
  return ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"][rarity] || "Common";
}

// Weighted pick: spot and time of day matter, bait bends the odds.
export function pickSpecies(rng, spotId, phase, bait) {
  const weights = SPECIES.map((s) => {
    let w = Math.pow(0.42, s.rarity - 1) * 100;
    if (s.spots.includes(spotId)) w *= 4.2; else w *= 0.12;
    if (s.times.includes(phase)) w *= 2.4; else w *= 0.45;
    if (bait && bait.rarityBoost) w *= 1 + bait.rarityBoost * (s.rarity - 1);
    return w;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeightKg(rng, species) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rng(), 1.6); // big ones are rare
  return Math.round((lo + (hi - lo) * t) * 100) / 100;
}

// Combo (perfect hooks) and streak (consecutive catches) both pay.
export function coinValue(species, kg, combo, streakMult = 1) {
  const sizeBonus = 1 + (kg - species.kg[0]) / Math.max(0.01, species.kg[1] - species.kg[0]);
  return Math.max(1, Math.round(species.coins * sizeBonus * (1 + 0.15 * Math.min(combo, 6)) * streakMult));
}
