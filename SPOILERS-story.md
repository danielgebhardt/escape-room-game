# SPOILERS. Daniel: don't read this file. It has the whole plot and every solution.

# Nothing of Value: the whole story and how the puzzles connect

## In one paragraph
You are an appraiser. A letter from Pettigrew & Sloane, Valuers, sends you to the house of the late Ottoline Vane, maker of
peculiar machines, on the last night of a seven-year wait: at dawn everything in the house "of value" goes to the firm, to be sold.
Room by room you open the house and write what you find into a ledger. The truth: there is no living appraiser. **You are Lot 1**,
the last thing Ottoline made. The house itself wrote the letter. Her contract with the firm has a clause nobody read: whatever the
appraiser enters as *of no value* stays with the house. She needed one honest appraiser with no family tie, who would
learn what each thing was truly worth, and would then sign their name to a page that says "nothing of value". The final puzzle is the ledger.

## People
- **You, the Appraiser.** Dry, precise, a little vain about penmanship. Never cold, never hungry, has never thought about why. Every
  earlier hint is played for a laugh: "I skipped dinner. I usually do." No reflection is ever shown or remarked on until the reveal.
- **Ottoline Vane.** Dead for seven years, really dead. No resurrection. Funny, impatient, sorry about some things. Present in labels, notes and what
  she built. Her last breath is in a bottle (see below) and is the only time we hear her.
- **Mr. Harrow, the late butler.** The voice in the speaking tube. Polite, exact, "late as in deceased; never late otherwise". He gives hints, only when asked. Truth: he is
  the house, talking through its pipes in the manner of the butler it was fond of. He is not allowed to tell you what you are, and says so ("I am not at liberty").
- **Mr. Sloane, senior partner.** Arrives as notes through the pneumatic tube from room 2 on. Cheerful, then not. Wants one thing: the Mainspring, which keeps every made thing in the house going (Harrow, the bird, you). It would fetch a
  fortune, and everything would stop. He comes to the door at dawn. No fight: he is beaten by his own paperwork.
- **The earlier you.** You have been wound up on this date six times before, and each year did an honest valuation, and each year Harrow let you run down and burned the ledger. You left yourself notes.
  They are in your own handwriting. Some help, some are jokes, one is wrong. (Room 1: the note in the coat pocket.)

## The rules of the world
- Ottoline's things have a square **arbor**, and one key winds them all: tag No. 1, because it is *your* key.
- Paintings in the house show it as it ought to be, not as it is.
- Things can weigh what they mean, not what they are.
- The house never lies, but it can decline to answer.
- Fair play: every rule can be seen working before it is needed. Nothing needs outside knowledge. Nothing hidden changes without something to see.

## The house (seven places; each one works in a different way)
1. **The Receiving Room** (built first). Classic closed room. Things: light, weight, shadow, a painting, a song, gears.
2. **The Hall of Other Weather** (hub). A long corridor, each window looks on to a different day. You carry weather between windows: open the snowy one and the
   puddle under the stormy one freezes. Every later wing opens off it; you come back to it changed each time. Sloane's first note arrives here.
3. **The Kitchen Below the Tide.** The sea comes in twice a night, on a tap you control. Height of water as the tool: things float, burners drown, the dumbwaiter is a diving bell.
   The recipe cards are a logic puzzle (each dish spoils if the one beside it...). Lesson: worth as use. A soup made for someone who never came.
4. **The Conservatory of Four Winters.** Four glass doors, one bed of earth, four years. Plant in one year and climb it in another. Lesson: worth as time.
5. **The Model Room.** A model of the house with a model of the model in it. What you put into the model turns up giant; what you take out is tiny. You once see your own huge
   hand come through the ceiling: it is brass. (Gloves until now. Easy to miss, and meant to be.) Lesson: worth as attention.
6. **The Nursery of Unfinished Things.** Prototypes. Six earlier ledgers, half burned, in your handwriting. A mirror turned to the wall. A stand the shape of a person with a tag, "Lot 1", and an arbor between
   the shoulder blades. The puzzle is to repair a small failed appraiser with what the other rooms taught. It can only say what things cost.
7. **The Winding Room.** Top of the house, dawn coming. The Mainspring is running down; Sloane is knocking. No new machine: the lock is the contract and the ledger. The player leafs back through every lot they appraised, sees the jokes
   they wrote early on, and re-enters them. The held breath is opened here: she says one sentence. The last line is Lot 1. Then "Nothing of value" and a signature. You do have a name; it is what the player signs.
   Sloane reads it, checks clause nine, puts his hat on. The house stays. Harrow asks if you will be wanting breakfast. You find that you might.

## Planted in room 1, paid off later
| Planted | Pays off |
|---|---|
| Contract's clause nine, in the letter's small print | The ending |
| "A held breath" weighs less than nothing. The label: "Not mine yet." | Her last breath, room 7 |
| The key's tag: "No. 1. Do not lose. Do not explain." | You are Lot 1 |
| The ledger's first line is blotted: "Lot 1: (ink blot)" | You are Lot 1 |
| Ticket No. 1; the Receptionist: "We have been holding your place." | You have been here before |
| Note in the coat, "in a hand a lot like mine"; the coat fits | The earlier you |
| Harrow: "Welcome ba-- Welcome." | The same |
| The painting shows the room from the wall and does not show you, though the figure at the window turns round | You do not reflect as a person |
| The ledger's "no value" jokes | The very words that save the house |
| Three appraisers were sent before; "they came out wanting to be bakers" | Sloane really did send people; the house was kind to them |
| Six tally marks scratched inside the coat rack | Six earlier years |

## Room 1, the Receiving Room: step by step
Aim: the inner door, which has a square hole where its handle should be. A sign: "Visitors are received by the Receptionist."
```
coat pocket -> small key -> curiosity cabinet -> scale (balance the sealed weight) -> the bottled ember (never goes out)
   ember -> desk lamp -> wire sculpture throws a moth's shadow on the pearl moth -> panel: sheet music
   ember -> hearth fire (now the painting can be seen) + candles
   painting: set clock, globe, bust and candles as painted -> the key in the painting is now in the room: WINDING KEY
WINDING KEY + sheet -> wind the bird; it answers each bell k with bell (k + n), n = how many notes it has sung, and hops along its perch as it does
   -> song right -> brass egg -> look closely, open it -> GEAR
WINDING KEY + GEAR -> wind the Receptionist -> gear train: all three drums must turn at one speed, one way -> the face comes together
   -> "Now serving 1" -> ticket No. 1 (taken from its dispenser at any time) -> drawer -> DOOR HANDLE -> inner door -> glimpse of room 2
```
- **Scale.** Six curiosities, one hook-weight sealed at 11. Pointer shows the difference up to 6 either way. Weights: see `src/puzzles/scale.ts`. One of them is negative. Exactly one set balances.
- **Moth.** Light is a point; the sculpture is the moth's outline pushed to random depths along the rays. One turn and one tilt are right. The shadow flaps its wings and flies off.
- **Painting.** Drawn from the real room with the right settings, then painted over. Whatever is right in the room loses its yellow varnish in the painting.
- **Bird.** Target 3 1 4 4 2 -> strike 3 5 2 1 3. Hitting the same bell over and over plays a rising scale: that is the clue.
- **Gears.** `src/puzzles/gears.ts`. Speed goes by teeth, direction by how many gears stand between. Three equal gears on the drums (one of them from the egg); idlers in between.
- **Red herrings are jokes, never dead ends**: umbrella stand, doormat, the front door, books.

## The Kitchen Below the Tide: step by step
Aim: the round green pane that the sea keeps (`tidepane`, for the hall). One idea: the height of the sea, 1 to 8 feet, starting at 3. The wheel sets it; the OUT and IN chains by the pans and by the glass case move it one foot.
```
5 feet or more -> a key on a cork floats up its glass tube -> the cook's cupboard -> seating note, place cards, lead fish
note + cards -> seat six guests among the six that sit already -> all content -> the dome opens -> SOUP LADLE
glass case (the same sea): the gravy boat sails from quay to quay as the sea goes in and out -> the bay -> BAY LEAF
seven pans hang like stairs; the sea rings the one it reaches -> ring the supper call with the sea -> larder -> BELL PEPPER
bell in the flooded cellar: ember lights its candle, lead fish sinks it -> the jar's wax melts, the jar floats up -> THYME
pot: float it over the range (4 feet), fold the bar down (3 or less), fill it (5 or more), add three herbs, ladle to the Kitchen Hand,
   light the range (1 foot: any more drowns it), wind the Hand with the winding key -> SOUP
soup -> the guest of honor's empty place (the chair is yours) -> the sea takes one last breath in and goes out for good -> grate -> TIDEPANE
```
- **Seating.** `src/puzzles/seating.ts`. Exactly one answer. A card that is unhappy says so, one at a time.
- **Gravy.** `src/puzzles/gravy.ts`. Every foot in or out moves the boat; the shortest way from "Home" is 13 pulls.
- **Pans.** `src/puzzles/pans.ts`. The call is on the larder door; the pan at the water line sounds, so the tune is a walk of the sea.
- **Planted:** the cook never skips the soup for the guest of honor, "who is not used to noise yet"; the place card has no name; you are never hungry, and you are not cold in the water.
