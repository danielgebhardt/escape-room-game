# Nothing of Value (escape-room-game): notes for Claude

An original first-person puzzle adventure (Three.js, TypeScript, Vite), played in the browser and installable on a phone.
The Receiving Room, the Hall of Other Weather (the hub), the kitchen, the Conservatory, the Model Room, the nursery and the Winding Room are finished; the house is outlined in `SPOILERS-story.md`, and what each room must do and how to build one is in `SPOILERS-rooms.md`.

## Rules
- The owner has finished the game (2026-12-26), so replies to them may name plot and solutions. Their family plays it without knowing either: keep both out of PR text, commit messages and anything else that is public.
- Original story, names, art and music only.
- Hints only when asked for (the butler's speaking tube), three a step, `src/story/hints.ts`. Nothing else in the game may give an answer away.
- When something hidden changes, the player must be able to see it. No two puzzles in the house may work the same way.
- Lines: plain American English, full sentences, short enough for a phone, clear about what they mean.
- No image or audio files: everything is modeled, drawn or synthesized in code.

## Commands
- `npm test` (puzzle rules, hints, saves), `npm run check` (types), `npm run build`, `npx vite --port 5199 --strictPort` (dev server).
- `npm run e2e`: `e2e/play.ts` plays the room in a real browser from the title to the door of the hall. `e2e/hall.ts` plays the hall (`--from=wings` / `--to=wings` for half). `e2e/kitchen.ts` plays the kitchen (`--from=soup` / `--to=soup`). All stand on `e2e/kit.ts` (taps, drags, clock, reloads); a new room gets a file like `hall.ts`, starting from a stored game. `--size=390x844 --touch`, `--shots=<dir>`, `--from=reception` / `--to=reception` for half of it, `--quick` without reloading.
- `npx tsx e2e/conservatory.ts` plays the conservatory (`--from=lock` / `--to=lock` for half), with the same options.
- `npx tsx e2e/model.ts` plays the Model Room (`--from=audience|inch` / `--to=audience|inch` for a third), with the same options.
- `npx tsx e2e/nursery.ts` plays the nursery (`--from=marbles` / `--to=marbles` for half), with the same options.
- `npx tsx e2e/winding.ts` plays the last room (`--from=page` / `--to=page`). `npx tsx e2e/house.ts --quick` plays the whole house in one game: each part starts from the save the one before it left (`--start=<part>` goes on from there; about ten minutes in all).
- `npx tsx e2e/monkey.ts --room=hall --seed=1 --taps=400` pokes about in a room at random: nothing may throw or hang. `--state=` starts it from any point.
- `npx tsx e2e/scale.ts --part=sets|orders|taps`: the scale of the first room, every set and order of things on it, and that a tap never takes off the wrong one.
- `npx tsx e2e/roam.ts`: going about the hall without ever stepping back.
- `npx tsx e2e/lost.ts` (`--with=<kept game> --rooms=hall,kitchen`, `--rooms=again`) takes the graphics card away, as Android does in the background: the room must look as it did. Do a few rooms at a time.
- Every `e2e/*.ts` plays what is in `dist/`: run `npm run build` first, also after a pull, or it checks the old game.
- `npx tsx tools/see.ts <dir> "name=room:spot|{state}|code"`: pictures of any spot in any state (needs the dev server). `window.__nov` is the hook for all of these.
- `npx tsx e2e/keeping.ts --touch --size=390x844`: Start over, the Back button, leaving in the middle of something, papers in the ledger, bringing back the game before. `tests/keeping.test.ts` has the rules behind it.
- `npx tsx e2e/again.ts [--part=twice,tide,…] [--touch --size=375x553]`: a game open in two windows, a full storage, a page closed in the middle of a step, something solved before anybody looks, a second finger, and the sheets that show small things at reading size. A new way to lose something gets a part here.
- `npx tsx e2e/devices.ts [--touch --size=375x553]`: what differs between devices (sound after the first tap, words for a finger or a mouse, trackpad, an iPhone's picture, a game closed in the first moments of a room) and that no button lies over small things or other buttons on a short screen. Run it at 375x553 (an iPhone in Safari) and 320x568 after moving any button.
- `npx tsx e2e/touch.ts --touch --part=touch|slip`: the ring under a finger, a tap made while walking, the edges of close views; the slip in the hall.
- `check.yml` runs the tests, a build, half of the first room by touch, `devices.ts` and `again.ts` at 375x553 on every pull request.
- Every push to `main` tests, builds and deploys to https://danielgebhardt.github.io/escape-room-game/ (`.github/workflows/pages.yml`).

## Code map
- `src/name.ts`: the game's name and save key (`nov.*`; the origin is shared with the owner's other games, so never touch other keys or caches).
- `src/puzzles/`: the rules of each puzzle, pure and tested.
- `src/story/`: `state.ts` (what a game remembers, repair of a kept one, what is carried), one file per room (its own state, items, hints, ledger entries), joined in `books.ts`, where `BUILT` lists the rooms that can be entered.
- `src/game/place.ts`: `Place`, what every room has in common (walking, looking, carrying, hints, saving). `view.ts`: the camera. `spots.ts`: how a spot is framed on any screen. `touch.ts`: invisible boxes that can be tapped or dragged (`first: true` = wins when half hidden). `things.ts` and `src/things/<room>.ts`: what can be carried.
- `view.round` (a room's open floor): from any spot you can turn all the way round, and what can be tapped from the open floor (`area`) can be tapped from there too (`Touch.floor`, `leads`; `to` on an area = where it leads). `still: true` on a spot turns that off. The hall has its own floor; every other room calls `roomy()`, where spots with a `yaw` under 14 are close work and stay steady. So a tap must never take "not at the hub" to mean "at my own spot".
- `last` on a `Step`: the third hint worked out from how things stand (where the ember is, where the mouse is). A third hint must work from wherever the player has got to.
- `ui.closer(text, open)` in a room's `chrome()`: the button for a sheet that shows something small at reading size (`contract`, `seating` in `src/ui/forms.ts`). The sheet changes the same state as the room.
- `Drag.cancel`: what happens when a second finger comes down or the browser takes the touch away. It must put things back.
- Hints follow the player: `about` and `can` on a `Step`, and `minds` on a `Book` (the part of the room a spot belongs to), kept as `State.mind`.
- Whatever has been read can be read again: `papers` on a `Book`, listed in the ledger. A rule the player needs goes there too.
- Keys: `keyShape` and `keyModel` have the ring at +y, so a key in a lock facing +z needs `rotation.x = +π/2`.
- `src/places/<room>/`: the other rooms, loaded when entered (`house.travel(id)`); one room is on the graphics card at a time (`gfx/discard.ts`). The first room is older: `src/places/receiving.ts` opens `src/game/game.ts` (`Game`) and `src/room/`.
- `src/places/conservatory/`: one room in several states. `winters.ts` = light, sky, sound and age of each; `aging.ts` = rust, dust, moss and snow as numbers that every material reads, so a change of state costs nothing; `scene.ts` `dress` shows a state, `peep` draws the pictures in the doors, `reflect` the reflections; `play.ts` = what can be done.
- `src/places/model/`: one room in two sizes. `build.ts` `twin` = a thing that stands in the room and, a twelfth as big, in the model; `probe.ts` takes the pictures of the room that are its reflections and what is seen above the open roof (nothing in them may be blinding, since they show each other); `house.ts` = the model itself.
- `src/places/nursery/`: `plan.ts` (where everything stands), `toys.ts` (toys put together from three pieces), `her.ts`, `case.ts`, `drum.ts`, `furniture.ts`. One lamp (`LAMPS` in `index.ts`) goes along to whatever is looked at; `GLASS_LAYER` is what only the mirror shows. One clock runs by itself while nobody looks (`nursery.clock`), so checks that compare saves leave it out.
- `src/places/winding/`: the last room. `ink.ts` = everything written or drawn in ink, `sky.ts` = the light outside, which goes by what has been done (`dawn` in `src/story/winding.ts`). `src/puzzles/schedule.ts` names one ledger entry of every room: if one is renamed there, change `called`.
- `src/room/`: the first room's models, a file per piece of furniture; positions in `plan.ts`. `src/gfx/`: materials, textures, shapes. `src/core/engine.ts`: renderer and picture effects, in quality tiers. `src/core/audio.ts`: all sound and music.
- `src/game/touch.ts` is for a finger first: beside the finger (`REACH`) a small thing wins over one at least `MUCH` times bigger that lies under it. `kin` + `shape` = things of one kind close together: the one really seen under the finger is meant. A tap made on the way to a spot is done on arrival (`ahead`, `Place.follow`). In a close view another thing can be tapped only where it is really seen (`near`, `shows`); `clear: true` on a `Hot` = a window, an opening or a row of thin things, whose whole box counts. `Drag.edge` = held at the edge of the screen, the eye turns. Check a new spot with taps scattered by about 9 px, never only in the middle of a thing. `Spot.low` = another `fit` for a phone held sideways.
- `src/core/back.ts`: the phone's Back button does what Step back does, and opens the menu in the middle of a room.
- Shared by all rooms in `place.ts`: `turnKey` (a key goes into its lock and turns), `depart` (no more taps once a journey to another room has begun).
- `src/gfx/discard.ts`: `discard` takes a thing off the graphics card with its materials, `release` leaves materials that others share.
- `src/ui/`: buttons, captions, papers, ledger, menu, title; `forms.ts` = sheets to fill in. Any new sheet opens through `ui.veil()`, which ignores the click of the tap that opened it. Text goes through `quotes()`, because the typeface draws straight quotes as closing ones.
- `src/core/lost.ts`: what was painted on the graphics card (`matgen.ts`, reflections, pictures of things) is gone once the browser takes the card back, so the page then loads itself again and goes on with the game.
- `src/core/device.ts`: how fine the picture starts, noticing that the page ran out of memory (`nov.alive.v1`), asking the browser to keep the save, and `forHand` (lines are written with "Tap"; mouse players read "Click").
- Short screens held upright (up to 760 px, an iPhone in Safari): the way back stands at the top left, under the almanac if that is there; `pose` leaves room for the buttons in pixels.
- A scene that opens a room must come again if the game was closed before it was over: keep what it has given only once it is there (`arrive` in the hall and in `game.ts`).
- `next` on a `Book`: where the butler sends somebody who asks in a finished room.
- `src/main.ts`: loading, frame pacing (60 while something moves, 30 otherwise), quality that adapts.

## Adding to a game that people have saved
- `nov.before.v1` is the game that Start over or a new game set aside, `nov.damaged.v1` a save that couldn't be read. Both can be brought back; never write over a save without `setAside`.
- `write` returns `stale` and writes nothing when the kept game is not the one this window last read or wrote: another window has gone on with it (`ui.behind`). So read again right before a kept game is begun, and never in between. While nothing can be kept (`ui.keeps`), the title goes on with the game in memory. `setAside`, `bringBack` and `damaged` say whether there was room: nothing may be replaced when there wasn't.
- What a step changes is kept in one go at its start, and the animation follows: whatever comes of it (a pan's note, a sale, a bloom) must be in the same `keep`, or happen again in `arrive`. `thaw` (state.ts) is the one rule for the key of ice, in play and in repair.
- A new field in `State` needs a default in `fresh()` and a line in `repair()`; `carried()` works out the pockets from what has happened, never by hand.
- A new step needs hints in order (`STEPS`), a line in `WALK` in `tests/story.test.ts`, and a stretch in `e2e/play.ts`.
