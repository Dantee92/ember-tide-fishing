// Gear that changes the cast: three baits, three rods, three lines.
// Bait bends bite rate and rarity; rods widen the sweet zone; line buys grace.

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
  state.lineLevel++;
  return `Upgraded to ${LINES[state.lineLevel].name}!`;
}

export function gearSummary(state) {
  return `${RODS[state.rodLevel].name} · ${LINES[state.lineLevel].name}`;
}
