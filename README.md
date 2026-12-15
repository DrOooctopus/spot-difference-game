# Mirrorharbor — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DrOooctopus/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DrOooctopus/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two harbor pictures hang side by side in Mirrorharbor, and one of them is lying. Every level deals a fresh procedurally painted pair, from Harbor Dawn to the Festival Finale, with differences hidden by design: a lamp changes colour, a cat flips its tail, a boat slips sideways, a window goes dark. Find them all before the clock runs out.

## Play it

Open `game/index.html` in a desktop browser. It plays offline from its own files, with no network request and no build step. Or serve it:

```sh
node serve.ts
# then open http://localhost:8080
```

How a hunt works:

1. Click or tap a difference in either picture. A green ring marks the spot on both panels at once, particles burst, and the counter of how many remain drops.
2. Streaks pay: consecutive finds score 100, 125, 150 and upward. A wrong click breaks the streak and costs 5 seconds.
3. Six levels raise the count from 5 differences to 10 and pack the scene denser, so later harbors hide their lies among far more props.
4. Three hints per level pulse a dashed ring around a hiding spot for 40 points. The magnifier (M) zooms fine detail under the mouse.
5. Keyboard play is first class: arrow keys move the ring, Tab switches picture, Enter marks, H hints, P pauses, R restarts, N advances. Sound is synthesised with WebAudio, and unlocked levels plus best score persist in the browser.

## Layout

- `game/` — the playable game as static files: `index.html` plus ES modules under `game/src/`, where `scenes.js` holds the six harbor recipes and difference generator, `render.js` paints every prop with canvas shapes, `audio.js` synthesises all sound, and `main.js` runs the hunt, timer, streaks, hints, magnifier and keyboard ring
- `screenshots/` — real renders of the game: a mid-hunt pair with rings and counter, the opening harbor, a hint pulse on Observatory Night, and the completed Festival Finale
- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output and writes `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

Hand in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
