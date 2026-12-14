# Ember Tide — Dawn Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dantee92/ember-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dantee92/ember-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Built by [@eagle-e-sports](https://make.fun/r/4bbk343w) — join make.fun free via my referral link: https://make.fun/r/4bbk343w

One day on Dawn Pier — now with daily quests, catch streaks and legendary
fish that fight their own way. The pier keeper wants a quota of coins before
dusk, and the lake is full of fish that feed at different spots and different
hours. Pick your water, charge the cast into the gold zone, read the bobber,
hook fast for a combo, then fight the fish on line tension: reel while it
rests, ease off when it telegraphs a surge. Chain catches into a streak that
multiplies every payout, finish the day's three quests, spend earnings in the
pier shop, and fill the catch log — badges and all — with all 14 species.

## How to play

- A day lasts 3 minutes, dawn to dusk. Earn the coin quota before the light
  goes; the next day's quota climbs and three new quests are dealt.
- Four spots matter: Sunny Shallows (fast small fish), Lily Shade (koi and
  sunfish), Deep Channel (big, slow, strong — opens after 2 lifetime
  catches), Reed Bed (pike and perch — opens after 5). Locked water shows
  a 🔒 and how many more fish open it.
- Time matters too: trout and aurora salmon feed at dawn, golden fry at noon,
  glass eels and catfish at dusk. The log hints where each missing species hides.
- Hold to charge the cast and release in the gold sweet zone for a perfect
  cast that draws bolder fish. Nibbles tease; strike only on the big dip and
  the red **!** — a fast hook is a perfect hook and builds your combo bonus.
- Every species fights with a personality, telegraphed half a second early:
  deep-divers (sturgeon, catfish) drag for the bottom, surface-skippers
  (aurora salmon, koi) leap and shake, bull-rushers (King of the Reeds,
  pike) charge the pier and punish slack, spinners (glass eel) twist the
  line. Keep tension in the green zone; red snaps, slack shakes the hook.
- Consecutive catches build a 🔥 streak: each catch pays up to ×1.96 coins.
  An escape, a missed bite or an eager yank resets it.
- Three daily quests (catch counts, perfect hooks, rare fish, species,
  streaks, spots, heavy fish, earnings) pay coin rewards the moment they
  complete. Eight collection badges live on the log's badge shelf.
- Between casts, open the shop: three baits bend bite rate and rarity, rod
  upgrades widen the cast sweet zone, line upgrades forgive surges, and
  three one-time upgrades show on the pier — a Storm Lantern that draws
  dawn/dusk bites 40% faster, a Brass Reel that hauls 30% faster, and a
  Lucky Charm on your hat for rarer fish and +10% coins.

## Controls

| Input | Action |
| --- | --- |
| Mouse move / ← → / A D | Choose fishing spot |
| Hold SPACE / mouse / touch, release | Charge and cast |
| SPACE / click / tap on the **!** | Hook the fish |
| Hold SPACE / mouse / touch | Reel in (release to ease tension) |
| 1 / 2 / 3 | Select bait (worm / glow lure / golden fly) |
| B | Open/close the pier shop |
| ↑ / ↓ or W / S, then ENTER (or 1–8, or click) | Choose and buy in the shop |
| L | Open/close the catch log and badge shelf |
| P | Pause |
| M | Mute / unmute sound and music |
| R | Restart the day (new day after dusk keeps gear, log, badges and coins) |
| Touch buttons | Spot ◀ ▶, hold-to-cast/reel, Shop, Log |

## Features

- 14 original species from Copper Minnow to the King of the Reeds, each drawn
  with its own silhouette, pattern and colours, with rarity stars, weight and
  coin value on a rarity-flaired catch card; legendary catches get a fanfare,
  star burst and screenshake.
- Spot × time-of-day × bait weighted species table; parallax sky with sun
  arc, crescent moon, stars, two mountain ridges, a lighthouse with a
  sweeping beam, fireflies at dusk, rolling wave crests and sun glitter.
- Cast power meter with rod-dependent sweet zone, nibble teases, a timed hook
  window, perfect-hook combos, catch-streak multiplier, and a tension fight
  with telegraphed species-specific surge patterns, stamina and distance.
- Daily quests with live progress tracker, spot unlocks tied to lifetime
  catches, collection badges, and a shop with 3 baits, 3 rods, 3 lines and
  3 visible one-time upgrades; day quota with win/lose dusk states.
- Juice everywhere: hit-stop on the hook, screenshake on big catches,
  floating coin/streak/quest text, splash particles, ripple rings where the
  bobber lands, and a rod that bends under load.
- Synthesized WebAudio chiptune loop (square melody, triangle bass, noise
  hats) plus cast whoosh, plips, bite ding, reel clicks, line strain, catch
  jingles, quest chimes and a legendary fanfare. Mute with M. No files, no
  network.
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
- `game/src/reeling.js` — the tension fight with telegraphed surges
- `game/src/legendary-fight-patterns.js` — deep-diver / skipper / bull-rush / spinner
- `game/src/quests-and-badges.js` — daily quests, streaks, badges, spot unlocks
- `game/src/juice-and-particles.js` — particles, floating text, shake, hit-stop
- `game/src/render-scene.js` — parallax sky, lighthouse, water, pier, fisher, rod
- `game/src/render-fish.js` — species painter, bobber, splashes
- `game/src/hud-and-log.js` — HUD, quest tracker, meters, catch card, log, shop
- `game/src/shop-and-gear.js` — baits, rods, lines, one-time upgrades, buying
- `game/src/audio.js` — synthesized chiptune loop and sound effects
- `game/src/shots.js` — deterministic screenshot scenes
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 1-cover, 2-bite, 3-catch, 4-log (real renders of the game)

## License

MIT — see `LICENSE`.
