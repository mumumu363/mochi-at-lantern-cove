# mochi-at-lantern-cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mumumu363/mochi-at-lantern-cove/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mumumu363/mochi-at-lantern-cove/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Mochi at Lantern Cove** — an original, complete fishing game in plain HTML5/JavaScript (no build step, no network). Mochi, a round white mochi with a leaf sprout, spends one day fishing a bright dawn cove: three spots (Lantern Pier, Tide Rocks, Reed Shallows) with different fish, four times of day that change what bites, and nine species from Silver Sardine to the great Lantern Tuna. The whole cove is a side-view cutaway — sky, pier and lanterns above, teal water, seaweed and the fish below — so the line, the fish on its end, the counted catch and today's log are always on screen together.

## How a cast works

- **Choose**: keys 1-3 (or click a card) pick the spot; W/S set how deep the bait hangs. Spot, time of day and depth decide which species is likely to bite.
- **Cast**: hold SPACE (or the mouse) to charge the throw, release to cast. A better rod throws farther.
- **Read the bite**: small taps are a fish tasting the bait — striking then scares it off. The big dip and the red "!" are the real bite; strike inside the window.
- **Fight**: hold to reel the fish in and tire it, but line tension climbs; when the fish gathers and surges, ease off or the line snaps. Better line holds more tension, a better lure coaxes rarer fish.
- **Count the day**: every catch lands in today's log with size, weight and coin value; coins buy gear in the cove shop (B). Twelve casts make a day, morning to lantern dusk, ending in a summary of what the day was worth. Gear and coins carry into the next day.

## Play

- SPACE / mouse hold: charge cast, strike, reel · 1-3: spot (and buy in the shop)
- W/S or arrows: bait depth · A/D: change spot · B: shop · ESC: leave shop

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
