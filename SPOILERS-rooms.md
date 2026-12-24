# SPOILERS. Daniel: don't read this file. What each room must do, for whoever builds it.

Read first: `CLAUDE.md`, `SPOILERS-story.md` (the whole plot, the people, the rules of the world), this file. Then play or read room 1 (`src/story/receiving.ts` has all its hints in order,
which is the quickest way to see its puzzles). Room 1 is the standard for looks, wit and polish.

## How the rooms hang together
```
Receiving Room -> HALL (hub) -> KITCHEN       -> gives `tidepane`   \
                            \-> CONSERVATORY  -> gives `springpane`  > both go into empty window frames of the HALL -> MODEL ROOM -> gives `stairkey` -> (later: Nursery, Winding Room)
```
The hall's windows are panes of glass that hold a weather each: rain, snow, a hot noon, a gale. Two frames are empty. The kitchen and the conservatory can be done in either order.
You arrive in a wing through its door from the hall and can always go back (`house.travel('hall')`); from the hall you can come back to a wing any time, finished or not. Nothing you need may be lost by leaving.
Carried from room 1 all night: the **ember** in a bottle (lights and warms things, never goes out) and the **winding key No. 1** (fits every square arbor in the house). The hall has a wall bracket where the ember may have been
left, so a wing that needs it must say plainly that a flame is missing. No other hall item is ever needed in a wing. A wing may use both, or neither.

## What every room keeps to
- **Length**: 20 to 40 minutes for a careful player who reads everything; four to six puzzles that build on each other around ONE idea of its own, which it teaches by letting you see it work before you need it.
- **Never the same puzzle twice in the house.** Used in room 1: weights on a scale, a shadow that must match, setting a scene as painted, a song with shifting bells, a gear train. Used in the hall: mixing two weathers, casting a key in ice,
  steering a balloon by heat and wind, a rainbow. Also no plain number codes, no sliding tiles, no pipe turning, no lights-out, no towers of Hanoi, no hunting for pixels, no mazes.
- **Daniel's taste**: a pattern to work out beats the obvious; nothing repetitive; never told the answer. When something hidden changes, there must be something to see. Trying things out must be quick and never punished (a wrong try costs seconds, and says something about why).
- **Always fair**: every rule can be found inside the room. Solutions are unique, or every solution that follows the rules is accepted; prove it with a test in `tests/` that tries all of them. Nobody can get stuck, whatever the order.
- **Hints**: three lines a step (nudge, push, plain answer) in the voice of Mr. Harrow, the late butler; only on request.
- **Text**: the appraiser is dry, exact and vain about penmanship. Plain American English, full sentences, short (two lines on a phone, about 130 characters), clear about what it refers to. A joke must never hide what is meant. No British idioms, no clipped fragments.
- **15 to 25 things to appraise** (`lots`), some with "Nothing of value" as their worth where the thing matters to somebody: that phrase saves the house at the end. Never explain that.
- **Plant, don't tell**: you are Lot 1, made by Ottoline, and do not know it. Each room may have one or two small, funny signs of it (never hungry, never cold, gloves on, things sized for you). No reflection of the player is ever shown or mentioned.
- **Look**: photographic, warm lamp light against something cold, brass, wood, stone, glass; every machine really moves. Everything modeled and drawn in code. Budget: about as many triangles and draw calls as room 1 (`renderer.info`), it must run on a phone.
- **Both shapes of screen**: 1280x760, 390x844, 844x390. What matters must not lie under the buttons (`fit` of a spot).
- **Saves**: every step is saved at once and comes back exactly (`repair` makes anything sound). Games are already being played, so nothing shipped may be renamed.

## How to build one
| What | Where |
|---|---|
| State, items, hints, ledger entries | `src/story/<room>.ts` (a stub is there) |
| Rules of the puzzles, pure, with tests | `src/puzzles/<name>.ts`, `tests/<room>.test.ts` |
| Things you carry out of it or in it (name, line, model) | `src/things/<room>.ts` |
| The room itself | `src/places/<room>/` (a stub with four walls is there): a class on top of `Place` (`src/game/place.ts`), spots, models, lights |
| Its way through, played in a browser | `e2e/<room>.ts`, like `e2e/play.ts` (take what you need from there; start from a stored state so it takes about a minute) |
Shared, please only add to them, never change what is there: `src/gfx/*` (materials, shapes, sculpting, flames, dust, storm, `light.ts`), `src/core/audio.ts` (`sfx`, `loop`), `src/ui/ui.ts`.
`npx tsx tools/see.ts <dir> "name=kitchen:spot|{\"kitchen\":{...}}|js"` takes pictures of any spot in any state. Look at every spot, in all three shapes, and again after every puzzle.
A room is entered once its id is in `BUILT` (`src/story/books.ts`); add it when the room is finished. Work on a branch and merge main often: the other rooms are being built at the same time.

## The Kitchen Below the Tide (`kitchen`)
A great stone kitchen under the house. A small round window looks out **under** the sea. A brass tap on the wall, big as a ship's wheel and marked in feet, lets the sea in and out: the **height of the water** is the tool, and you set it.
The appraiser does not mind the wet ("I seem to be waterproof. I have made a note to be surprised by this later."). Things that float rise with it and stay where it leaves them if something catches them; the range drowns; the dumbwaiter is a diving bell that keeps its air;
an ice box, a row of copper pans that ring at different water levels, cork, lead, a cat's dish. Notes from the late cook. One puzzle of plain reasoning: recipe or place cards for a supper that was laid for twelve and never eaten (each guest, dish or seat ruled by what stands beside it).
Lesson of the room: worth as use. The last thing made here is a soup, for someone who never came. Ending: the soup is served, the water goes out all the way for the first time in seven years, and what lay at the very bottom is a round pane of sea-green glass: **`tidepane`**. "There is a tide in it."
Bring in: the ember to light the range; the winding key if a machine wants it (a brass kitchen hand would be nice).

## The Conservatory of Four Winters (`conservatory`)
An iron and glass garden room, eight-sided. In the middle one round bed of earth. Four glass doors, all leading to **this same room, in another year**: seven years ago, the year after, last winter, tonight (name them as you like, make them easy to tell apart at a glance: light, state of the ironwork, what has grown).
What is planted, carved, buried, broken, wound or watered in one year is grown, healed over, rusted or run down in the later ones. Nothing goes backwards, except what you carry. Build it as one room with four dressings, not four rooms. Ideas: a graft that takes two years, a tree to climb only where a stake was set, a snail, a clock flower, a statue
that a vine slowly turns, a pane that ice will crack in a later winter unless something is done in an earlier one, handwriting of your own on a plant label, older than it should be. Ottoline is only ever just gone: her cup is warm in the first year. Never show her.
Lesson of the room: worth as time. Ending: something that needed all four years flowers, and in its heart is a round pane of pale green glass: **`springpane`**. "It smells of April."

## The Model Room (`model`)
A round attic room with an exact model of the house on a table, opened like a doll's house, and in its Model Room a model of the model. **What you put into the model turns up giant, what you take out of it is tiny**; what you move in it moves in the house. Ideas: a thimble that becomes a bath, a key too big for its lock that has to be sent down a size (or up),
a giant spool to climb, a tiny lamp that lights a whole room, the light of a model window falling into the real one, two sizes of the same clock that must agree, a mouse who has moved in. The model shows the Receiving Room, the Hall, the Kitchen and the Conservatory; draw them as small stage sets of their own, since those rooms are built at the same time.
Once, and only once, you reach into the model and see your own huge hand come down through the ceiling behind you. Under the glove, at the wrist, there is a gleam of brass. Nobody remarks on it. Easy to miss, and meant to be.
Lesson of the room: worth as attention. Ending: the little stair of the model is unlocked, and so is the big one: **`stairkey`**, which is found tiny and has to be brought to its right size. A note by Mr. Sloane arrives by pneumatic tube somewhere on the way: still cheerful, less so than the one in the hall, asking whether you have come across "a sort of spring".
