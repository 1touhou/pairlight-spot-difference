# Pairlight Atelier

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/1touhou/pairlight-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/1touhou/pairlight-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game about two pictures painted as twins. Each scene
hangs twice in the atelier — the original and its twin — and somewhere
between the pair, a handful of details have quietly changed: a lighthouse
stripe, a market sign, a cat that wandered off. Ring them all before the
lamp burns down.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static file server). No network, no build step, no assets — every scene is
drawn on canvas and every sound is synthesized with WebAudio.

- **Click either picture** to ring a difference; gold rings appear on both
  panels and the big counter counts down what remains.
- **Five scenes** of rising difficulty: Harbor Dawn (7 differences),
  Night Market (8), The Greenhouse (8), Alpine Cabin (9) and the
  Clockwork Library (10).
- **Combo scoring** for quick successive finds, a time bonus for finishing
  early, and a 5-second penalty plus screen shake for a miss.
- **Hint lamp (H)** pulses a ring around one hiding place, for a points fee.
- **Pace settings** (Cozy / Standard / Expert) trade time against hint cost
  and click tolerance.
- **Daily seed puzzle**: one scene dealt by the calendar date, sometimes
  with the twin on the left.
- **Keyboard play**: arrow keys or WASD move the crosshair, Tab switches
  panel, Enter marks, H hints, R restarts, M mutes.

A demo board can be dealt with a query string, e.g.
`game/index.html?scene=2&found=3&hint=1` — a frozen mid-hunt state with the
first differences already ringed. The screenshots were taken that way.

## Layout

- `game/index.html` — page shell and styles
- `game/src/scenes.js` — scene catalogue: differences as data
- `game/src/art.js` — the five canvas scene painters
- `game/src/state.js` — rules: timer, score, combo, hints, flow
- `game/src/render.js` — board, HUD counter, gold markers, overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio synthesized cues
- `game/src/main.js` — boot, frame loop, demo query params
- `main.ts` — hand-in: copies `game/` and `screenshots/` to the output
  directory (`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes
  `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
