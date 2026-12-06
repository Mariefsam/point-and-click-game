# The Last Light — a point and click game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Mariefsam/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Mariefsam/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![license: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Node 22](https://img.shields.io/badge/Node-22-brightgreen)](https://nodejs.org)

Mara the lighthouse keeper. The great lamp is dead. The ship *Alder* is coming
in blind through the storm, and the rocks are waiting.

**Every repair burns oil. The ship is coming.**

## How to play

Click a glowing hotspot — Mara walks there and uses it at once. Keys 1–6 work
too.

- **Prime the great lamp** (30 oil) — the wick catches, the captain sees a flicker.
- **Wind the lens** with the brass key (20 oil) — the beam focuses.
- **Signal the ship** (10 oil) — the flare climbs, the Alder turns away.
- **Top up at the oil drum** (+40 oil) — but the ship comes 2 lengths closer.
- **Open the storeroom drawer** — a spare tin hides there (+25 oil, no time lost).

Captain Elias on the radio remembers everything you fix, and his lines change
with each repair. Finish all three repairs before the ship reaches the rocks.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the make.fun bounty "Make the best point and click game"
(`best-point-and-click-game-20261206-2000`).
