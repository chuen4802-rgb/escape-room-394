# The Ninth Bell — Clockmaker's Vault

[![Competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![Rank](https://make.fun/badge/best-escape-room-game-20261221-1600/chuen4802-rgb/escape-room-394/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![Reward](https://make.fun/badge/best-escape-room-game-20261221-1600/chuen4802-rgb/escape-room-394/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape-room game in a single moonlit frame. Clockmaker E. Vane sealed
her vault at twenty to ten and vanished — and you are inside it. One room, one heavy door,
**three locks**: a brass key, a clockwork gear, and four symbol dials. Every answer is
hidden in plain sight in the room itself; nothing needs guessing, and nothing can soft-lock.

The whole room is hand-drawn SVG (moonlit window, gilt bookshelf, painting, grandfather
clock with a swinging pendulum, lamp-lit desk, symbol-woven rug, cat statue, dust motes),
with synthesized WebAudio bells, ticks and unlock chimes. Vanilla JS/CSS/SVG only —
no libraries, no fonts, no network requests; it runs offline in desktop Chrome.

## How to play

- **Mouse:** click anything that glows — bookshelf, desk, clock, rug, painting, window, door.
  Hovering names each hotspot. Found items collect in the inventory bar; click one to inspect it.
- **Keyboard:** `Esc` close panel · `N` notebook (clues you have found) · `H` hint ·
  `M` mute · `R` restart · number keys type on the keypad.
- A timer runs from the moment the door clicks shut. Hints are unlimited but lower your
  final grade (S/A/B/C) on the escape screen.

## The puzzle chain (spoiler-light)

1. **A clue in plain sight.** Four book spines on the shelf are edged in gold. Their titles,
   in order, are Roman numerals — and the desk drawer has a four-digit keypad.
2. **The dial.** The drawer holds a brass key and the clockmaker's note. The key opens the
   grandfather clock; the note tells you what time to set its hands to. Strike that hour
   and the clock gives up what it keeps.
3. **The door.** Fit what the clock gave you into Lock II, turn the brass key in Lock I,
   and set Lock III's four symbol dials to the order woven into the rug. Then walk into the dawn.

Wrong codes and wrong hours get feedback, never punishment — explore freely.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or simply open `game/index.html` in a desktop browser — it is plain static files with no
build step. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) packages `game/` and
`screenshots/` into `/output` with a `dossier.json`, per the make.fun kit.

Deterministic screenshot poses (real game states): `?shot=cover`, `?shot=play`,
`?shot=keypad`, `?shot=end` — see `shots.json`.

## Layout

- `game/index.html` — page shell: HUD, stage, inventory bar
- `game/style.css` — all styling, panels, keypad, clock face, animations
- `game/src/room.js` — the hand-built SVG room; locks/drawer/door react to state
- `game/src/main.js` — game state, puzzle chain, panels, hints, notebook, win/grade
- `game/src/audio.js` — synthesized WebAudio sound effects (no audio files)
- `main.ts` / `serve.ts` / `vendor/` — make.fun kit packaging and local server
- `screenshots/` — four real renders of the game running in Chrome

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
