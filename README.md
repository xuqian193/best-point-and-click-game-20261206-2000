[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/xuqian193/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/xuqian193/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Light That Forgot the Sea

A complete, original point and click game for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). It runs in a desktop browser from static files with no network requests, played with keyboard and mouse.

Open it over HTTP — `node serve.ts` serves it on http://localhost:8080. Opening `index.html` straight from disk (double-clicking it) does not work: browsers block ES module imports on `file://` URLs, so the game never loads.

A storm is coming. The lighthouse is dark, and a ship is out there in it. Mara, a 19-year-old post-runner, has one night to relight the lamp before the ship hits the rocks — and the old keeper who lit it for forty years has forgotten how.

## How to play

- **Click a glowing circle** to walk there and use it. **Click an item** in your satchel, then a hotspot, to use the item there.
- **Talk to Elias** — he remembers what you do. Warm him with tea and he trusts you; lie to him and he will catch you out, and only an apology opens his sea-chest.
- **The chain:** show Elias the sealed letter to open the tower → make tea on the cottage stove and give it to him → collect rainwater in the bucket and a soft rag → clean the great lens (rainwater only, never seawater) → open the sea-chest with his brass key → oil the lamp and trim the wick → oil the jammed gear and wind the clockwork → turn the beam dial to the ship's bearing, north-east, as the logbook says.
- **The photograph** of his wife Ada changes the ending. The cat does not move. The cat has never moved.
- **M** mute · **H** help · **Tab** cycle hotspots · **Enter/Space** use the highlighted hotspot · **1/2/3** answer a dialogue choice · **Esc** close the choices · **R** restart on the win screen.

## The game

- Three painted scenes: the cliff path, the keeper's cottage, and the lamp room — gouache storybook art drawn in canvas, one warm amber beam on a dark teal storm.
- An NPC with memory: Elias's dialogue, his trust, and the ending line change with what Mara did — the tea, the lie, the apology, the photograph.
- Story-driven puzzles: every step is a reason the game already told you, in dialogue or the logbook. No brute-force combining.
- The HUD always names the next useful goal. Walking and using answer at once: click a hotspot and Mara walks there and uses it.
- Synthesized WebAudio sound: rain, kettle, gears, the beam. No audio files.

## Files

- `game/` — the playable game (static files only; `index.html` + `src/*.js`). All art is procedural canvas drawing and all sound is synthesized with WebAudio — no image or audio assets, no network requests.
- `game/src/config.js` — tuning, palette, layout bands, the ship's bearing.
- `game/src/world.js` — the three scenes and their hotspots.
- `game/src/sim.js` — game state, click-to-walk, the walk-then-use state machine, the objective line.
- `game/src/puzzles.js` — the story puzzle chain, one function per hotspot kind.
- `game/src/dialogue.js` — every line Elias and Mara say, and the memory flags that change them.
- `game/src/inventory.js` — the satchel.
- `game/src/cursor.js` — what the pointer says about the hotspot under it.
- `game/src/render.js` — all drawing: the three painted scenes, Mara and Elias, hotspots, dialogue, inventory.
- `game/src/shots.js` — screenshot staging through the real sim functions.
- `game/src/audio.js` — synthesized sound effects and the rain bed.
- `game/src/input.js` — edge-triggered mouse and keyboard input (a fast click is never dropped).
- `game/src/random.js` — seeded RNG for deterministic staged frames.
- `game/src/main.js` — the game loop, hover tracking, screens.
- `game/src/controls.js` — click and keyboard routing, pure over game state so it can be tested in node.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `game/tests/game.test.mjs` — 31 tests: the whole puzzle chain, the NPC-memory rules, the walk-then-use machine, the seawater trap, the keyboard and click routing.
- `tools/shoot.mjs` — takes the four staged screenshots over CDP. `tools/playtest.mjs` — plays the whole game with real mouse clicks in headless Chrome.

## Screenshots

1. `1-lamp-room.jpg` — the cover: the lamp room, Mara at the great lens, Elias's line, six hotspots, five honest inventory items.
2. `2-cliff.jpg` — the cliff at night: tower, Elias, the ship at sea, the cottage.
3. `3-cottage.jpg` — the cottage: stove, sea-chest, photograph, the cat on the logbook.
4. `4-dawn.jpg` — dawn: the beam is back, the ship turns away from the rocks.

All four are real renders of the game's own code, staged through `game/src/shots.js` with the real sim functions at seed 1. No screenshot is edited, composited, or borrowed.

## Build

```sh
node --test game/tests/game.test.mjs   # 31 tests
node serve.ts                          # play at http://localhost:8080
node tools/shoot.mjs 9345         # screenshots (Chrome on CDP port 9345)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier, byte-identical on re-run
```

MIT licensed. Built for the make.fun best point and click game bounty.
