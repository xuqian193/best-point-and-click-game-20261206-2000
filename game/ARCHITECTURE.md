# Architecture — The Light That Forgot the Sea

A one-night point-and-click game: Mara, a post-runner, must relight the lighthouse
before a ship hits the rocks. Three scenes (cliff, cottage, lamp room), one keeper
who remembers, one puzzle chain.

## Main loop

`main.js` owns the loop: `input → sim.update → render`. Each frame it takes
clicks/keys from `input.js`, steps the simulation in `sim.js` (walking, rain,
dialogue expiry, the win beat), then paints everything in `render.js` from canvas
gradients and shapes — no image files, no network. `audio.js` plays one-shot SFX;
`cursor.js` picks the verb label for the hovered hotspot.

## Walk-then-use state machine

A click never acts at a distance. `sim.clickHotspot` checks range: close enough, it
uses the hotspot at once; too far, it stores it in `game.pendingUse`, walks Mara to
stand beside it (`hotspot.x ± 90`, never under its ring), then uses it on arrival.
`sim.useHotspot` routes by kind to one `puzzles.js` function; an armed item routes
through `sim.useItemOn`, which answers with the story reason when wrong.

## Memory system (`dialogue.js` flags; world flags in `sim.js`)

- `teaGiven` — Elias trusts Mara, gives the brass key.
- `lied` / `apologised` — the key stays locked until Mara owns the lie.
- `photoRead` — the ending line changes. `lensBroken` — the seawater scare.
- `chestOpened` — oil, knife, winding key taken. `kettleTaken` — kettle gone.
- `lensClean` / `lampOiled` / `gearOiled` / `beamLit` — the lamp chain.
- World flags: `doorOpen`, `bucketMoved`, `clockworkWound`, `dialBearing`
  (`town` / `north-east` / `open-sea`), `won`, `winAt`. Elias's greeting and
  hints read these flags, so the NPC remembers.

## Puzzle chain (one sentence)

Letter opens the tower → kettle, stove and cup make tea → tea earns the brass key
→ key opens the sea-chest (oil, knife, winding key) → moved bucket's rainwater plus
the rag cleans the lens → oil and knife ready the lamp → oil frees the gear, winding
key winds the clockwork → dial to north-east (the logbook's bearing) lights the beam.

## Screenshot staging: the honesty rule

Every staged state must be reachable through normal play: inventory, flags, objective
and dialogue in a shot must agree, and every staged line must already exist in
`dialogue.js` — staging invents no lines, no items, no flags. `shots.js` stages with
the game's own functions, primes one real `update` tick so the rain exists and the
ship's lamp blinks, and `checkFrame` judges each frame by its screen (the win screen
is judged on its panel, time and memory line, not on dialogue or position).
