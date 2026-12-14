// Gear that changes the cast: three baits, three rods, three lines, plus
// three one-time pier upgrades with visible effects — a storm lantern
// that draws dusk fish, a brass reel that hauls faster, a lucky charm
// that bends rarity and pays +10% coins.

export const BAITS = [
  { id: "worm", name: "Garden Worm", icon: "🪱", price: 6, pack: 5,
    biteRate: 1.0, rarityBoost: 0, blurb: "Honest bait. Fish trust it." },
  { id: "glow", name: "Glow Lure", icon: "✨", price: 22, pack: 5,
    biteRate: 1.45, rarityBoost: 0.35, blurb: "Shines in deep and dusk water." },
  { id: "goldfly", name: "Golden Fly", icon: "🪰", price: 55, pack: 4,
    biteRate: 1.2, rarityBoost: 0.9, blurb: "Rare fish cannot resist it." },
];

export const RODS = [
  { level: 0, name: "Bamboo Rod", price: 0, blurb: "Grandpa's. Narrow sweet zone." },
  { level: 1, name: "Willow Rod", price: 90, blurb: "Wider sweet zone, calmer charge." },
  { level: 2, name: "Emberwood Rod", price: 240, blurb: "Huge sweet zone. Casts like a song." },
];

export const LINES = [
  { level: 0, name: "Twine Line", price: 0, blurb: "Snaps if you bully it." },
  { level: 1, name: "Braided Line", price: 80, blurb: "Longer grace in the red zone." },
  { level: 2, name: "Silksteel Line", price: 220, blurb: "Forgives almost any surge." },
];

export const UPGRADES = [
  { id: "lantern", icon: "🏮", name: "Storm Lantern", price: 120,
    blurb: "Glows on the pier — dusk bites come 40% faster." },
  { id: "reel", icon: "⚙️", name: "Brass Reel", price: 150,
    blurb: "Golden reel on your rod — haul fish 30% faster." },
  { id: "charm", icon: "🍀", name: "Lucky Charm", price: 180,
    blurb: "Hangs from your hat — rarer fish, +10% coins." },
];

export function shopItems(state) {
  const items = [];
  BAITS.forEach((bait, i) => items.push({
    key: `bait-${bait.id}`, kind: "bait", index: i,
    title: `${bait.icon} ${bait.name} ×${bait.pack}`,
    detail: `${bait.blurb}  (have ${state.baitStock[i]})`,
    price: bait.price, owned: false,
  }));
  const nextRod = RODS[state.rodLevel + 1];
  items.push(nextRod
    ? { key: "rod", kind: "rod", title: `🎣 ${nextRod.name}`, detail: nextRod.blurb, price: nextRod.price, owned: false }
    : { key: "rod", kind: "rod", title: `🎣 ${RODS[state.rodLevel].name}`, detail: "Best rod on the lake. Owned.", price: 0, owned: true });
  const nextLine = LINES[state.lineLevel + 1];
  items.push(nextLine
    ? { key: "line", kind: "line", title: `🧵 ${nextLine.name}`, detail: nextLine.blurb, price: nextLine.price, owned: false }
    : { key: "line", kind: "line", title: `🧵 ${LINES[state.lineLevel].name}`, detail: "Best line on the lake. Owned.", price: 0, owned: true });
  UPGRADES.forEach((up) => items.push({
    key: `upgrade-${up.id}`, kind: "upgrade", upgradeId: up.id,
    title: `${up.icon} ${up.name}`, detail: up.blurb,
    price: up.price, owned: !!state.upgrades[up.id],
  }));
  return items;
}

// Returns a receipt line, or null when the purchase cannot happen.
export function buyShopItem(state, item) {
  if (!item || item.owned || state.coins < item.price) return null;
  state.coins -= item.price;
  if (item.kind === "bait") {
    state.baitStock[item.index] += BAITS[item.index].pack;
    return `Bought ${BAITS[item.index].name} ×${BAITS[item.index].pack}`;
  }
  if (item.kind === "rod") {
    state.rodLevel++;
    return `Upgraded to ${RODS[state.rodLevel].name}!`;
  }
  if (item.kind === "line") {
    state.lineLevel++;
    return `Upgraded to ${LINES[state.lineLevel].name}!`;
  }
  state.upgrades[item.upgradeId] = true;
  const up = UPGRADES.find((u) => u.id === item.upgradeId);
  return `${up.icon} ${up.name} is yours!`;
}

export function gearSummary(state) {
  const icons = UPGRADES.filter((u) => state.upgrades[u.id]).map((u) => u.icon).join(" ");
  return `${RODS[state.rodLevel].name} · ${LINES[state.lineLevel].name}${icons ? " · " + icons : ""}`;
}
