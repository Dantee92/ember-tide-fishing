// Fight personalities: every species fights its own way, and every move
// is telegraphed half a second early so the player reads, not mashes.
// deep-diver drags for the bottom, surface-skipper leaps and shakes,
// bull-rush charges the pier, spinner twists the line in circles.

export const FIGHT_PATTERNS = {
  diver: {
    id: "diver", name: "Deep Diver", icon: "⬇️",
    telegraph: "⬇️ It dives deep — EASE OFF!",
    surgeTension: 1.45, surgeDistance: 11, leap: 0.15,
  },
  skipper: {
    id: "skipper", name: "Surface Skipper", icon: "🌊",
    telegraph: "🌊 It skips the surface — steady tension!",
    surgeTension: 0.85, surgeDistance: 3, leap: 1.5, shake: true,
  },
  rusher: {
    id: "rusher", name: "Bull Rush", icon: "💨",
    telegraph: "💨 BULL RUSH — reel or lose slack!",
    surgeTension: 1.15, surgeDistance: -13, leap: 0.7, rushesPier: true,
  },
  spinner: {
    id: "spinner", name: "Line Spinner", icon: "🌀",
    telegraph: "🌀 It spins — feather the reel!",
    surgeTension: 1.0, surgeDistance: 6, leap: 0.9, shake: true,
  },
  steady: {
    id: "steady", name: "Steady Puller", icon: "🎣",
    telegraph: "🎣 It surges — ease off!",
    surgeTension: 1.0, surgeDistance: 5.5, leap: 1.0,
  },
};

const PATTERN_BY_SPECIES = {
  minnow: "steady", perch: "steady", bluegill: "skipper",
  trout: "skipper", catfish: "diver", pike: "rusher",
  koi: "skipper", bass: "rusher", eel: "spinner",
  sturgeon: "diver", mooncarp: "diver", golden: "skipper",
  aurora: "skipper", king: "rusher",
};

export function fightPatternFor(species) {
  return FIGHT_PATTERNS[PATTERN_BY_SPECIES[species.id] || "steady"];
}

export function isLegendaryFight(species) {
  return species.rarity >= 5;
}
