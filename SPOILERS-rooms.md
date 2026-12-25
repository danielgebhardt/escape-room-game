# SPOILERS. Daniel: don't read this file. What each room must do, for whoever builds it.

Read first: `CLAUDE.md`, `SPOILERS-story.md` (the whole plot, the people, the rules of the world), this file. Then play or read room 1 (`src/story/receiving.ts` has all its hints in order,
which is the quickest way to see its puzzles). Room 1 is the standard for looks, wit and polish.

## How the rooms hang together
```
Receiving Room -> HALL (hub) -> KITCHEN       -> gives `tidepane`   \
                            \-> CONSERVATORY  -> gives `springpane`  > both go into empty window frames of the HALL -> MODEL ROOM -> gives `stairkey`
                            \-> the gate (stairkey) -> NURSERY -> gives `towerkey` -> WINDING ROOM -> the end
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

**As built** (`src/places/conservatory/`, rules in `src/puzzles/winters.ts`). One room in four winters, 0 to 3 (3 is tonight). Winding key on the dial on the rim of the bed wakes the four doors.
- Beans (bench, winter 0) sown in 0, iron bar (floor, winter 2) stood in the bed in 0 or 1: a ladder tonight, and up in the roof the almanac, which turns the winters from wherever you stand.
- Water in the stone acorn in 0 or 1: the frost of winter 2 splits it (the two clay pots show it), and tonight a tin of caps lies in it.
- The Patient Lock: a tree whose thin buds turn fat and whose fat buds fork, thin left and fat right; a capped bud does what the other kind would do. Only one set of caps fits the plates: 0 the only bud, 1 both, 2 the one farthest right. Behind it, the bulb.
- The lily wants warm, wet, hard, a shock: planted in 0 with the ember, ember out and bed watered in 1, the rain pipe stopped with putty in 0 or 1 so that the roof breaks and snow covers the bed in 2, and tonight the chain hooked from the weathercock to the bar. In the flower: `springpane`.
- What was done in a winter can be undone in that same winter, so nothing can go wrong for good.

## The Model Room (`model`)
A round attic room with an exact model of the house on a table, opened like a doll's house, and in its Model Room a model of the model. **What you put into the model turns up giant, what you take out of it is tiny**; what you move in it moves in the house. Ideas: a thimble that becomes a bath, a key too big for its lock that has to be sent down a size (or up),
a giant spool to climb, a tiny lamp that lights a whole room, the light of a model window falling into the real one, two sizes of the same clock that must agree, a mouse who has moved in. The model shows the Receiving Room, the Hall, the Kitchen and the Conservatory; draw them as small stage sets of their own, since those rooms are built at the same time.
Once, and only once, you reach into the model and see your own huge hand come down through the ceiling behind you. Under the glove, at the wrist, there is a gleam of brass. Nobody remarks on it. Easy to miss, and meant to be.
Lesson of the room: worth as attention. Ending: the little stair of the model is unlocked, and so is the big one: **`stairkey`**, which is found tiny and has to be brought to its right size. A note by Mr. Sloane arrives by pneumatic tube somewhere on the way: still cheerful, less so than the one in the hall, asking whether you have come across "a sort of spring".

## The Nursery of Unfinished Things (`nursery`)
At the top of the stair, under the roof: a long low nursery with one round window and rain on the slates (at the hall end of the night it is about four in the morning). Nobody was ever a child here. It is where Ottoline put what did not work, and she could not throw any of it away: rows of prototypes on shelves,
toys with one thing wrong with them, sketches, a cradle with a clock in it. You come in from the hall by the stairs, and leave by a narrow blue door at the far end, "Winding Room": in the key case downstairs its label says "she has it."
**She** is the small appraiser: a brass and walnut figure the size of a child of six, in a coat like yours, with a notebook, sitting very upright. Attempt number six. She can say only what things **cost**. She has the blue key round her neck and will not hand it over: she has priced it, and nobody has met the price.
The idea of the room: **she prices everything you show her, by a rule, and you work out the rule.** Trying is quick and free: hold up a thing (blocks, animals, wheels, parts from the toy shelf) and she says pence, always truthfully. Teach it with easy cases, then use it. Four to five puzzles, for example:
- **What things cost.** Her prices follow from what a thing is made of and how it is made (metal, wood, wheels, how many holes...), with one twist that takes a few tries to notice (two alike side by side are cheaper, say). Build a toy out of heads, bodies and bases that costs exactly what a locked shop drawer asks. Unique, or every right one accepted; prove it.
- **The zoetrope.** A slotted drum with picture cards out of order. Put them in order so that what moves in it moves properly; turn it by hand and look through. Once it runs smoothly, the figure steps out of the drum, or shows how something in the room is worked. The pictures must tell you the order without a caption.
- **Six ledgers.** Half burned, on a low shelf, one for each earlier year, all in your handwriting. Six short notes about one thing in this room; five are true and one is wrong, and only one reading holds together. (Planted in room 1: some of your own notes help, some are jokes, one is wrong.)
- **Mending her.** With what you learned she can be given what she lacks. She has to hear, or be shown, that some things cost little and are worth much: use as worth (kitchen), time (conservatory), attention (model). No quiz: something you do with her.
- **Then she looks at you, and prices you**, by the same rule the player has learned: so a player who paid attention can work out from the price what you are made of, before anybody says it. Nobody explains. Let it be quiet, and a little funny. After that she tries again, stops, and says she would have to write "Nothing of value." She gives you the key: `nursery.key`, item **`towerkey`**.
Also there: a mirror turned to the wall (it may be turned round only after her price: it shows the room, and a coat, and brass above the collar. This is the ONE time in the house a reflection is shown; do it well, from behind or in the dark if a face would spoil it), and a wooden stand the shape of a grown person,
with a square hole for a shaft between the shoulder blades and a tag, "Lot 1." It is empty, and the dust on it is one year old. A letter from Mr. Sloane arrives by tube: he is on his way, and no longer cheerful. Mr. Harrow, asked for a hint, stays kind and says less than he knows.
Lesson of the room: what a thing costs is not what it is worth. Not used here because the Winding Room has them: folding paper, drawing machines and pendulums, filling names into a list, sealing wax, signing.
The blue door: `towerkey` on it sets `nursery.up`, then `house.travel('winding')` if that is in `BUILT`, and otherwise `ui.ending` with "still being built", as the hall does it.

**As built** (`src/places/nursery/`; rules in `src/puzzles/pricing.ts`, `cabinet.ts`, `zoetrope.ts`, `watched.ts`). The winding key on the post between her shoulders wakes her (`wound`).
- Three toys of three pieces each on her counter, and what a customer pays under each. Swap pieces along a row; she counts aloud, piece by piece. Wood 2, tin 5, brass 9, a piece like the one above it is free, a penny for each thing that turns. One arrangement of 216 is right (`sold`); her chest opens on three empty hollows (an eye, a spoon, a leaf), and Mr. Sloane writes.
- Three marbles, in any order, also before that. Attention (`heed`, blue): the picture drum, eight cards that make one smooth moment; any starting card and either direction will do. Use (`use`, red): eighteen toys behind little doors that open for the right price; the six burned ledgers point at one (the ninth), all six together cannot be true, and the third year is the one that is wrong. Time (`time`, green): the clock in the cradle stands still while it is on the screen; the dust sheet from the person's stand gives it some privacy.
- All three in her chest: she counts you (brass, and a great many things that turn: 87 pence). Then her open hand gives the key, and the till says 0. After that the mirror can be turned round.
- The last room asks about the dust sheet (`n-cloth`).

## The Winding Room (`winding`)
The end. Top of the house, windows all round, dawn coming with each step you take (never by the clock on your wall). In the middle the Mainspring, running down. Below, Mr. Sloane is knocking.
1. **The fold.** The firm's copy of the contract comes up the tube, and has no clause nine. Ottoline drew it up, and drew it so that it can be folded: some lines tuck away and the rest read on as one sentence, while her drawing in the margin closes up. There is clause nine, with its schedule.
2. **The schedule.** Six lines that say what a thing did for somebody, without naming it, and six empty places. Write in the right entries out of your own ledger; every third right one dries. Seven: the last place is blotted.
3. **The signing machine.** Ottoline has to countersign, and is dead. Her machine signs for her: two pendulums at right angles move one pen. Set the bobs (how many beats) and how far apart they are let go, and it draws her O, her V and the knot under them, as they are on every label in the house.
4. **The seal.** Wax (the ember melts it) and a breath: the held breath from room 1 has come up by the tube, and its label has changed. She says one sentence.
5. **The Mainspring** is wound with key No. 1, and the key has to stay in it.
6. **Lot 1.** The blot on the first line lifts. You write what it is worth, and sign, with your finger. Mr. Sloane reads clause nine and puts his hat on. Breakfast.
