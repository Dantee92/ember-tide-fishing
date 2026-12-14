// Daily quests, catch streaks, collection badges and spot unlocks:
// the long game that makes one 3-minute day worth replaying tomorrow.

// Three quests are dealt each day from this pool, rotating by day number
// so consecutive days ask for different fishing.
export const QUEST_POOL = [
  { id: "catch5", icon: "🐟", label: "Catch 5 fish", target: 5, reward: 60,
    progress: (s) => s.questStats.catches },
  { id: "perfect2", icon: "🎯", label: "Land 2 perfect hooks", target: 2, reward: 55,
    progress: (s) => s.questStats.perfectHooks },
  { id: "rare1", icon: "⭐", label: "Catch a Rare-or-better fish", target: 1, reward: 80,
    progress: (s) => s.questStats.rareCatches },
  { id: "species3", icon: "📖", label: "Log 3 different species", target: 3, reward: 70,
    progress: (s) => Object.keys(s.questStats.speciesToday).length },
  { id: "streak4", icon: "🔥", label: "Reach a ×4 catch streak", target: 4, reward: 75,
    progress: (s) => s.bestStreakToday },
  { id: "spots3", icon: "🗺️", label: "Catch fish at 3 spots", target: 3, reward: 65,
    progress: (s) => Object.keys(s.questStats.spotsToday).length },
  { id: "heavy3", icon: "⚖️", label: "Land a fish over 3 kg", target: 1, reward: 70,
    progress: (s) => s.questStats.heavyCatches },
  { id: "coins250", icon: "🪙", label: "Earn 250 coins today", target: 250, reward: 50,
    progress: (s) => s.dayEarned },
];

export function questsForDay(dayNumber) {
  const start = ((dayNumber - 1) * 3) % QUEST_POOL.length;
  return [0, 1, 2].map((i) => {
    const quest = QUEST_POOL[(start + i) % QUEST_POOL.length];
    return { ...quest, done: false, claimed: false };
  });
}

export function freshQuestStats() {
  return {
    catches: 0, perfectHooks: 0, rareCatches: 0, heavyCatches: 0,
    speciesToday: {}, spotsToday: {},
  };
}

// Consecutive catches without an escape multiply every coin payout.
export function streakMultiplier(streak) {
  return 1 + 0.12 * Math.min(Math.max(streak - 1, 0), 8);
}

export function streakLabel(streak) {
  if (streak < 2) return "—";
  return `×${streakMultiplier(streak).toFixed(2).replace(/0$/, "")} 🔥${streak}`;
}

// Collection milestones: permanent badges shown in the catch log.
export const BADGES = [
  { id: "first", icon: "🎣", label: "First Catch", test: (s) => totalLogged(s) >= 1 },
  { id: "species5", icon: "🐠", label: "5 Species", test: (s) => speciesFound(s) >= 5 },
  { id: "species10", icon: "🦈", label: "10 Species", test: (s) => speciesFound(s) >= 10 },
  { id: "species14", icon: "👑", label: "Full Log 14/14", test: (s) => speciesFound(s) >= 14 },
  { id: "streak5", icon: "🔥", label: "Streak ×5", test: (s) => s.bestStreak >= 5 },
  { id: "legendary", icon: "🌟", label: "Legendary!", test: (s) => !!(s.log.aurora || s.log.king) },
  { id: "quota", icon: "🌅", label: "Quota Met", test: (s) => s.quotasMet >= 1 },
  { id: "rich", icon: "💰", label: "1,000 Coins", test: (s) => s.lifetimeCoins >= 1000 },
];

export function speciesFound(state) {
  return Object.values(state.log).filter((e) => e && e.count > 0).length;
}

function totalLogged(state) {
  return Object.values(state.log).reduce((sum, e) => sum + (e ? e.count : 0), 0);
}

// Returns badges newly earned since the last check (for the banner).
export function newlyEarnedBadges(state) {
  const fresh = [];
  for (const badge of BADGES) {
    if (!state.badges[badge.id] && badge.test(state)) {
      state.badges[badge.id] = true;
      fresh.push(badge);
    }
  }
  return fresh;
}

// Deeper water opens as the log fills: proof of progress, not a paywall.
// Shallows + Lily Shade start open; Channel at 2 lifetime catches,
// Reed Bed at 5. A returning fisher keeps every spot they opened.
export const SPOT_UNLOCK_CATCHES = [0, 0, 2, 5];

export function spotUnlocked(state, spotIndex) {
  return state.lifetimeCatches >= SPOT_UNLOCK_CATCHES[spotIndex];
}

export function spotLockNote(state, spotIndex) {
  const need = SPOT_UNLOCK_CATCHES[spotIndex] - state.lifetimeCatches;
  return need > 0 ? `🔒 catch ${need} more fish to open this water` : "";
}
