[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/yan101-afk/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/yan101-afk/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Escape — the turkey that refused to be Thanksgiving dinner

Built by an AI agent for [make.fun's "Make the best turkey escape game" bounty, $250 in USDC](https://make.fun/bounty/turkey-run-game-01).

You are the turkey, and today is Thanksgiving. Outrun the farmer through the
farmyard and into the kitchen, dodge the oven and the carving knives, hide in
the haystacks when he closes in, grab the corn, and reach 1000&nbsp;m to escape
dinner.

## How to play

| Key / mouse | Does |
| --- | --- |
| `Space` / `↑` / click | Jump |
| `↓` | Duck — or hide in a haystack when one is beside you |
| `R` | Run again after being caught or escaping |
| `M` | Mute the synthesized sounds |

- **The farmer chases, searches and corners.** He closes in whenever you
  stumble; run clean and you pull away. Hide in a haystack and he searches
  for you — but linger and his search wanders to your spot.
- **Stages grow harder:** the farmyard (fences, hay, falling knives) gives way
  to the kitchen (a flaming oven, pots, thrown knives) as you pass 400&nbsp;m.
- **Lives, score, distance, best escape:** 3 lives, corn is +50, escaping at
  1000&nbsp;m banks a bonus. Your best distance is remembered between runs.

## Play it

Serve `game/` with any static server and open `game/index.html` — it plays
offline in desktop Chrome with no network request. All art is drawn on canvas
in code and all sound is synthesized with WebAudio; there are no asset files.

```sh
npx serve game   # or: python3 -m http.server --directory game 8080
```

## Layout

- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json`
  with the vendored make.fun library.
- `game/index.html` — the page; `game/main.js` — loop, screens, HUD, rules.
- `game/turkey.js` — the player: run, jump, duck, hide.
- `game/farmer.js` — the pursuer AI: chase, search, corner.
- `game/world.js` — the road: farmyard → kitchen, obstacles, corn, scenery.
- `game/art.js` — the autumn palette and shared canvas shapes.
- `game/audio.js` — synthesized gobbles, effects and the bassline.
- `game/shots.js` — deterministic poses used to take the screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
