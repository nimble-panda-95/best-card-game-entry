# Lantern Duel — Night Market Cards

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/nimble-panda-95/best-card-game-entry/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/nimble-panda-95/best-card-game-entry/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A complete, original card battler that runs offline in a desktop browser
from its own files. You are a lantern duelist challenging the five stall
keepers of a night market, from Momo the Dumpling Auntie to the Lantern
King himself.

## How it plays

- Turn-based duels: draw 5 cards, spend 3 Energy, chain combos.
- Four card families told apart by colour and shape: **Strike** (crimson
  blade), **Guard** (teal shield), **Trick** (violet swirl) and
  **Lantern** (gold lantern).
- The keeper's next move is always telegraphed in a parchment bubble, and
  their brain reacts to your Block, their health and Ember stacks — read
  it and counter it.
- Status play: Ember burns over time and can be flared for double, Oil
  Flask primes a Strike, Might / Weak / Exposed swing every hit, and
  Lantern powers light lasting effects.
- A run of five escalating duels with health carried between fights and a
  choice of reward cards after each win. Score, win and loss screens,
  synthesized WebAudio sound, keyboard (1–9, Enter, H, M) and mouse.

## Run it

Serve the `game/` folder with any static server and open `index.html`,
for example `npx serve game`. Add `?seed=N` for a reproducible market.

## Layout

- `game/js/engine.js` — pure duel rules (no DOM), returns event lists
- `game/js/cards.js` — card definitions and deck pools
- `game/js/enemies.js` — the five keepers and their intent brain
- `game/js/render.js` — scene and screen rendering
- `game/js/art.js` — all artwork as inline SVG (no image files)
- `game/js/sound.js` — synthesized sound effects
- `game/js/main.js` — screen flow, input, animation sequencing
- `main.ts` — hand-in program; writes `dossier.json` via the kit library

Entered in [make.fun's best card game competition](https://make.fun/c/best-card-game-20261218-0000).
MIT licensed.
