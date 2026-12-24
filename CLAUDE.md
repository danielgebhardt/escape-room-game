# Nothing of Value (escape-room-game): notes for Claude

An original first-person puzzle adventure (Three.js, TypeScript, Vite), played in the browser and installable on a phone.
Room 1, the Receiving Room, is finished; the rest of the house is outlined in `SPOILERS-story.md`.

## Rules
- The owner plays it without knowing the plot or the solutions: keep both out of replies, PR text, commit messages and pictures.
- Original story, names, art and music only.
- Hints only when asked for (the butler's speaking tube), three a step, `src/story/hints.ts`. Nothing else in the game may give an answer away.
- When something hidden changes, the player must be able to see it. No two puzzles in the house may work the same way.
- Lines: plain American English, full sentences, short enough for a phone, clear about what they mean.
- No image or audio files: everything is modeled, drawn or synthesized in code.

## Commands
- `npm test` (puzzle rules, hints, saves), `npm run check` (types), `npm run build`, `npx vite --port 5199 --strictPort` (dev server).
- `npm run e2e`: `e2e/play.ts` plays the room in a real browser from the title to the end card. `--size=390x844 --touch`, `--shots=<dir>`, `--from=reception` / `--to=reception` for half of it, `--quick` without reloading.
- `npx tsx tools/see.ts <dir> "name=spot|{state}|code"`: pictures of any spot in any state (needs the dev server). `window.__nov` is the hook for all of these.
- Every push to `main` tests, builds and deploys to https://danielgebhardt.github.io/escape-room-game/ (`.github/workflows/pages.yml`).

## Code map
- `src/name.ts`: the game's name and save key (`nov.*`; the origin is shared with the owner's other games, so never touch other keys or caches).
- `src/puzzles/`: the rules of each puzzle, pure and tested. `src/story/`: state, repair of a kept game, hints, ledger entries, papers.
- `src/game/game.ts`: joins puzzles, room and screen. `spots.ts`: where the player can stand and what the camera sees there, upright and sideways. `view.ts`: the camera. `touch.ts`: invisible boxes that can be tapped or dragged (`first: true` = wins when half hidden). `things.ts`: what can be carried.
- `src/room/`: the models, a file per piece of furniture; positions in `plan.ts`. `src/gfx/`: materials, textures, shapes. `src/core/engine.ts`: renderer and picture effects, in quality tiers. `src/core/audio.ts`: all sound and music.
- `src/ui/`: buttons, captions, papers, ledger, menu, title. Text goes through `quotes()`, because the typeface draws straight quotes as closing ones.
- `src/main.ts`: loading, frame pacing (60 while something moves, 30 otherwise), quality that adapts.

## Adding to a game that people have saved
- A new field in `State` needs a default in `fresh()` and a line in `repair()`; `carried()` works out the pockets from what has happened, never by hand.
- A new step needs hints in order (`STEPS`), a line in `WALK` in `tests/story.test.ts`, and a stretch in `e2e/play.ts`.
