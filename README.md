# Ember Tide — Dawn Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dantee92/ember-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dantee92/ember-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Built by [@eagle-e-sports](https://make.fun/r/4bbk343w) — join make.fun free via my referral link: https://make.fun/r/4bbk343w

One day on Dawn Pier. The pier keeper wants a quota of coins before dusk, and
the lake is full of fish that feed at different spots and different hours.
Pick your water, charge the cast into the gold zone, read the bobber, hook
fast for a combo, then fight the fish on line tension: reel while it rests,
ease off while it surges. Spend the day's earnings in the pier shop on bait,
a better rod and stronger line, and fill the catch log with all 14 species.

## How to play

- A day lasts 3 minutes, dawn to dusk. Earn the coin quota before the light goes.
- Four spots matter: Sunny Shallows (fast small fish), Lily Shade (koi and
  sunfish), Deep Channel (big, slow, strong), Reed Bed (pike and perch).
- Time matters too: trout and aurora salmon feed at dawn, golden fry at noon,
  glass eels and catfish at dusk. The log hints where each missing species hides.
- Hold to charge the cast and release in the gold sweet zone for a perfect
  cast that draws bolder fish. Nibbles tease; strike only on the big dip and
  the red **!** — a fast hook is a perfect hook and builds your combo bonus.
- In the fight, keep line tension in the green zone. Red for too long snaps
  the line; slack for too long shakes the hook. Surges are telegraphed —
  read the fish instead of mashing.
- Between casts, open the shop: three baits bend bite rate and rarity, rod
  upgrades widen the cast sweet zone, line upgrades forgive surges.

## Controls

| Input | Action |
| --- | --- |
| Mouse move / ← → / A D | Choose fishing spot |
| Hold SPACE / mouse / touch, release | Charge and cast |
| SPACE / click / tap on the **!** | Hook the fish |
| Hold SPACE / mouse / touch | Reel in (release to ease tension) |
| 1 / 2 / 3 | Select bait (worm / glow lure / golden fly) |
| B | Open/close the pier shop |
| ↑ / ↓ or W / S, then ENTER (or 1–5, or click) | Choose and buy in the shop |
| L | Open/close the catch log |
| P | Pause |
| M | Mute / unmute sound |
| R | Restart the day (new day after dusk keeps gear, log and coins) |
| Touch buttons | Spot ◀ ▶, hold-to-cast/reel, Shop, Log |

## Features

- 14 original species from Copper Minnow to the King of the Reeds, each drawn
  with its own silhouette, pattern and colours, with rarity stars, weight and
  coin value on every catch card.
- Spot × time-of-day × bait weighted species table; the sky, sun and water
  shift from dawn through noon and golden hour to dusk as the day runs.
- Cast power meter with rod-dependent sweet zone, nibble teases, a timed hook
  window, perfect-hook combos, and a tension fight with surge/shake/rest
  fish behaviour, stamina and distance.
- Collection log with counts, best weights and hints for missing species;
  a shop with 3 baits, 3 rods and 3 lines; day quota with win/lose dusk
  states and a next-day quota that climbs.
- Synthesized WebAudio sound (cast whoosh, splashes, bite alarm, reel clicks,
  line strain, catch chimes) with a mute toggle. No files, no network.
- Deterministic screenshot staging: `game/index.html?shot=cover|bite|catch|log&seed=1`.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` in any desktop browser — it plays fully offline.

## Files

- `game/index.html`, `game/style.css` — page frame and touch bar
- `game/src/main.js` — game state machine, input, day loop
- `game/src/fish-species.js` — 14 species, spots, weighted picks
- `game/src/casting.js` — cast power, sweet zone, bite timing
- `game/src/reeling.js` — the tension fight
- `game/src/render-scene.js` — sky, shore, water, pier, fisher, rod and line
- `game/src/render-fish.js` — species painter, bobber, splashes
- `game/src/hud-and-log.js` — HUD, meters, catch card, log and shop panels
- `game/src/shop-and-gear.js` — baits, rods, lines, buying
- `game/src/audio.js` — synthesized sound
- `game/src/shots.js` — deterministic screenshot scenes
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 1-cover, 2-bite, 3-catch, 4-log (real renders of the game)

## License

MIT — see `LICENSE`.
