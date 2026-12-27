/** The Hall of Other Weather: what is remembered, what can be carried, its hints and its ledger entries. */
import { drift, GROWN, PAIRS, WEATHERS, type Weather } from '../puzzles/weather.ts';
import { inHand, warm } from '../puzzles/winters.ts';
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const HALL_ITEMS = ['mold', 'moldwater', 'icekey', 'pull', 'greenkey', 'modelkey'] as const;
export type HallItem = (typeof HALL_ITEMS)[number];
export type Pane = 'tide' | 'spring';
export interface HallState {
  /** you have been here */
  seen: boolean;
  /** the letter from the firm has been read */
  letter: boolean;
  /** windows that stand open, the newest last */
  open: Weather[];
  /** pairs of weathers seen together */
  pairs: string[];
  /** the ember has been left in the bracket by the door */
  bracket: boolean;
  /** the kitchen key: 0 mold in the key case, 1 mold in your pocket, 2 full of rain, 3 a key of ice, 4 used */
  ice: number;
  /** the missing cord pull: 0 in the pot, 1 in your pocket, 2 on its cord */
  pull: number;
  balloon: { at: 0 | 1 | 2 | 3; up: boolean };
  /** the conservatory key: 0 on the landing, 1 on the balloon's hook, 2 in your pocket, 3 used */
  green: number;
  /** what hangs in the two empty frames, west and east */
  panes: [Pane | null, Pane | null];
  /** the little door */
  size: number;
  wet: boolean;
  /** the model room key: 0 out on the sea, 1 in your pocket, 2 used */
  model: number;
  /** the gate before the stairs has been unlocked */
  gate: boolean;
}
/** every weather has met every other */
export const allMet = (h: HallState) => h.pairs.length === PAIRS.length;
export const freshHall = (): HallState => ({ seen: false, letter: false, open: [], pairs: [], bracket: false, ice: 0, pull: 0, balloon: { at: 0, up: false }, green: 0, panes: [null, null], size: 0, wet: false, model: 0, gate: false });

const step = (v: unknown, most: number) => (Number.isInteger(v) ? Math.max(0, Math.min(most, v as number)) : 0);
/** Makes sound whatever was stored. */
export function repairHall(raw: unknown): HallState {
  const s = freshHall(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<HallState>;
  s.seen = r.seen === true; s.letter = r.letter === true; s.bracket = r.bracket === true;
  s.ice = step(r.ice, 4); s.pull = step(r.pull, 2); s.green = step(r.green, 3); s.size = step(r.size, GROWN); s.wet = r.wet === true && s.size > 0; s.model = step(r.model, 2);
  if (Array.isArray(r.pairs)) s.pairs = PAIRS.filter((p) => r.pairs!.includes(p));
  if (Array.isArray(r.panes)) { const p = r.panes.map((x) => (x === 'tide' || x === 'spring' ? x : null)); s.panes = [p[0] ?? null, p[1] === p[0] ? null : (p[1] ?? null)]; }
  if (Array.isArray(r.open)) s.open = [...new Set(r.open)].filter((w) => WEATHERS.includes(w) && (w !== 'gale' || s.pull === 2) && ((w !== 'tide' && w !== 'spring') || s.panes.includes(w))).slice(-2);
  if (r.balloon && typeof r.balloon === 'object') s.balloon = { at: step(r.balloon.at, 3) as 0 | 1 | 2 | 3, up: s.open.includes('noon') };
  s.balloon = drift(s.balloon, s.open);
  if (s.green === 1 && s.balloon.at === 0) s.green = 2;
  if (s.model === 2 && s.size < GROWN) s.size = GROWN;
  s.gate = r.gate === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedHall = ({ hall: h }: State): Partial<Record<HallItem, boolean>> => ({ mold: h.ice === 1, moldwater: h.ice === 2, icekey: h.ice === 3, pull: h.pull === 1, greenkey: h.green === 2, modelkey: h.model === 1 });
/** whether a pane that was won in another room already hangs here */
export const hung = (s: State, p: Pane) => s.hall.panes.includes(p);

/** Where the ember is when it isn't in your pocket, and how to get it back; null if you carry it. */
export function emberAway(s: State): string | null {
  const c = s.conservatory;
  if (s.hall.bracket) return 'The ember is in the iron bracket by the entrance of the hall. Tap it there to take it back.';
  if (inHand(c.ember) || c.bloom) return null;
  // the lily wants it out again after one winter
  return `The ember is in the round bed of the conservatory. In ${warm(c.ember, 0) || warm(c.ember, 1) ? 'Second Winter' : warm(c.ember, 2) ? 'Last Winter' : 'This Winter'}, tap the glow in the earth to dig it up.`;
}

const LOTS: Lot[] = [
  { id: 'h-cords', name: 'Six cords', say: 'Six cords on a rail, each with a little enamel sign. Their lines run along the ceiling and down to the windows.', worth: '3 pounds', note: 'Pull their weight.' },
  { id: 'h-case', name: 'A key case', say: 'A case with five hooks and five labels. Only one hook has anything on it, and that is not a key.', worth: '5 pounds', note: 'Arranged by absence.' },
  { id: 'h-bracket', name: 'An iron bracket', say: 'An iron bracket with a brass ring on it, about as wide as a small bottle. The sign asks visitors to leave open flames here.', worth: '9 pence', note: 'Politely worded.' },
  { id: 'h-umbrellas', name: 'Three more umbrellas', say: 'These three are wet. Nobody came in after me, so I would like to know who has been using them.', worth: '6 shillings', note: 'Damp, and not saying why.' },
  { id: 'h-glass', name: 'A barometer', say: 'A barometer with fifteen marks around the edge. Each mark shows two kinds of weather side by side.', worth: '40 pounds', note: 'Keeps a list. So do I.' },
  { id: 'h-post', name: 'A pneumatic tube', say: 'A brass tube for mail, with a basket under it. The label says "It finds you." I would call that a threat.', worth: '18 pounds', note: 'The firm has this address.' },
  { id: 'h-rain', name: 'A rainy evening', say: 'Rain over a small gray town with its lamps lit. An hour ago there was only sea on this side of the house.', worth: 'Not included', note: 'Somebody down there is still up.' },
  { id: 'h-snow', name: 'A snowy evening', say: 'Snow on fir trees, at the blue end of the evening. There are no footprints in it anywhere.', worth: 'Nothing of value', note: 'I would have liked to be the first.' },
  { id: 'h-noon', name: 'A summer noon', say: 'High noon over a wheat field. On the other side of this wall it is the middle of the night.', worth: '100 pounds, in winter', note: 'It looks warm. I take its word for it.' },
  { id: 'h-gale', name: 'An autumn gale', say: 'An autumn gale with most of a forest going past in it. The glass is humming.', worth: '15 pounds', note: 'Leaves included.' },
  { id: 'h-frame', name: 'An empty window', say: 'A window with nothing behind it, not even dark. There is a round brass fitting in the middle, about as big as a saucer.', worth: '4 pounds, without weather', note: 'Two of these. Both out for cleaning.' },
  { id: 'h-kitchen', name: 'The kitchen door', say: 'A low oak door with frost around the lock. The sign says "Mind the tide," which I did not expect of a kitchen.', worth: 'One door', note: 'Smells of salt.' },
  { id: 'h-green', name: 'The conservatory door', say: 'A door of iron and glass, with something green pressed against the other side. It looks as if it wants to come in.', worth: 'One door', note: 'Watered regularly by nobody.' },
  { id: 'h-little', name: 'A very small door', say: 'A perfect door with panels and a knob. It is about as high as my hand is long.', worth: 'One door, to scale', note: 'Has room to grow.' },
  { id: 'h-balloon', name: 'A toy balloon', say: 'A toy balloon in a brass cradle, on a long line. It says "UP" on all four sides, so that it does not forget.', worth: '12 pounds', note: 'Ambitious.' },
  { id: 'h-pot', name: 'A china pot', say: 'A china pot with a blue rim. It is empty, and somebody has put it down very exactly.', worth: '2 shillings', note: 'I did not ask what it was for.' },
  { id: 'h-sampler', name: 'A sampler', say: 'A verse in cross-stitch: "Where Sun and Rain agree to meet, there is a Trifle at thy feet." She was nine.', worth: 'Nothing of value', note: 'The stitches are uneven. I looked for quite a while.' },
  { id: 'h-arch', name: 'A low arch', say: '"Mind your head." I fit under it with an inch to spare. Anything floating along the ceiling would not.', worth: 'Holds up the house', note: 'Several dents, all at the front.' },
  { id: 'h-gate', name: 'An iron gate', say: 'An iron gate across the stairs, taller than I am. There is a good gap above it, if you happen to be a bird.', worth: '20 pounds', note: 'By appointment.' },
  { id: 'h-shoes', name: 'Six pairs of overshoes', say: 'Six pairs of overshoes in a row, each pair more worn than the next. They are all my size.', worth: 'Nothing of value', note: 'Narrow foot, high arch. Like mine.' },
  { id: 'h-blankets', name: 'A pile of blankets', say: 'Folded blankets, for anybody who finds the hall cold. I had not noticed that it was.', worth: '3 shillings', note: 'Never unfolded.' },
  { id: 'h-picture', name: '"The House from Outside"', say: 'A painting of this house on its hill. There is a different color in every window, and one small light at the very top.', worth: '35 pounds', note: 'The top light has been painted over six times.' },
  { id: 'h-ice', name: 'The sea, frozen', say: 'The sea has stopped where it was. I am standing on it in indoor shoes, and my feet have no complaints.', worth: 'Not mine to sell', note: 'Holds one appraiser.' },
  { id: 'h-boat', name: 'A rowboat', say: 'A rowboat, frozen in at an angle. Somebody went out for the evening and did not check with the house.', worth: '8 pounds, thawed', note: 'One oar. Goes in circles.' },
];
/** the kitchen's side of the hall waits while you are busy with the balloon's */
const cold = ({ hall: h }: State) => h.ice > 0 || h.pull === 0 || h.green === 3;
const air = ({ hall: h }: State, at: number) => h.green === 0 && h.pull === 2 && h.balloon.at === at;
const wings = (s: State) => s.hall.ice === 4 && s.hall.green === 3;
const hanging = ({ hall: h }: State) => h.panes.filter(Boolean).length;
const STEPS: Step[] = [
  { id: 'h-cords', open: ({ hall: h }) => !h.open.length && !h.pairs.length && !h.ice && !h.pull, lines: [
    'This hall was Madam’s answer to the question of what to wear. Every window has a weather of its own.',
    'The cords by the entrance open the windows. The house allows two at a time. If you open a third, the oldest one shuts.',
    'Walk up to the cords and pull a few. Try two weathers at once, and watch what the hall does.'] },
  { id: 'h-mold', open: (s) => cold(s) && s.hall.ice === 0, lines: [
    'The cook lost the kitchen key so often that Madam stopped replacing it. She found another way.',
    'The key case hangs by the entrance. The kitchen’s hook does not hold a key, but it does hold something.',
    'Take the flat brass mold from the first hook of the key case.'] },
  { id: 'h-fill', open: (s) => s.hall.ice === 1, lines: [
    'A mold is only half of a key. The other half is whatever you pour into it.',
    'You have a window full of water, sir or madam, and it costs nothing.',
    'Open the rain window. Then pick the mold and tap the rain window with it.'] },
  { id: 'h-flame', open: (s) => s.hall.ice === 2 && !emberAway(s), lines: [
    'Water in the shape of a key needs to be a good deal colder.',
    'You will want the snow. But there is something warm among your things, and ice will not set beside it.',
    'Leave the bottled ember in the iron bracket by the entrance. Pick the ember, then tap the bracket.'] },
  { id: 'h-freeze', open: (s) => s.hall.ice === 2, lines: [
    'Now that nothing warm is with you, the rest is patience and a cold windowsill.',
    'The snow window will freeze it. Mind the window across from it, which is always in the middle of summer.',
    'Shut the noon window and open the snow window. Then pick the full mold and tap the snow window with it.'] },
  { id: 'h-lock', open: (s) => s.hall.ice === 3, lines: [
    'That is the kitchen key, for as long as it lasts.',
    'Keep it away from the noon window and from the ember, and use it soon.',
    'Pick the key of ice, then tap the lock of the low oak door.'] },
  { id: 'h-bow', open: (s) => s.hall.pull === 0, lines: [
    'One of the cords has nothing to hold on to. Madam always knew where to find the spare, given the right weather.',
    'There is a verse in cross-stitch across from the kitchen, and a china pot under it. The pot is empty most of the time, but not always.',
    'Open the rain window and the noon window together. A rainbow comes down in the china pot. Take what is in it.'] },
  { id: 'h-pull', open: (s) => s.hall.pull === 1, lines: [
    'There is a leaf on that. I believe it belongs to the autumn.',
    'One of the six cords ends in loose threads.',
    'Pick the brass cord pull, then tap the second cord from the left.'] },
  { id: 'h-lift', open: (s) => air(s, 0), lines: [
    'The conservatory key was sent up by air. The case says so. You will find it behind the gate, on the landing.',
    'The balloon goes where the hall’s weather sends it. Heat lifts it, and the gale pushes it away from the entrance.',
    'Open the noon window, so that the balloon rises. Then open the gale window as well.'] },
  { id: 'h-arch', open: (s) => air(s, 1), lines: [
    'It has bumped its head. There is a sign about that.',
    'It has to be low to get under the arch. Without the heat it sinks, and the gale keeps pushing.',
    'Keep the gale window open and shut the noon window.'] },
  { id: 'h-over', open: (s) => air(s, 2), lines: [
    'The arch wants it low, and the gate wants it high. The hall was not designed for balloons.',
    'The gate has a gap above it. The balloon needs to rise again while the wind is still blowing.',
    'Keep the gale window open and open the noon window again.'] },
  { id: 'h-hook', open: (s) => air(s, 3), lines: [
    'It is over the landing now, and there is a hook under its basket.',
    'The key hangs right below it. The balloon only has to come down.',
    'Shut the noon window. The balloon sinks, and its hook takes the key.'] },
  { id: 'h-reel', open: (s) => s.hall.green === 1, lines: [
    'It has the key. Now you would like it back on this side of the gate.',
    'The balloon is on a line, and the line runs to a reel.',
    'Tap the crank under the brass cradle in the middle of the hall. It winds the balloon home.'] },
  { id: 'h-greenlock', open: (s) => s.hall.green === 2, lines: [
    'A green key, and a green door.',
    'The conservatory is the door of iron and glass, across from the kitchen.',
    'Pick the green key, then tap the lock of the conservatory door.'] },
  { id: 'h-kitchen', open: (s) => wings(s) && !s.kitchen.pane, lines: [
    'The kitchen is open. It has not had a visitor in some time, and I believe it has something for you.',
    'There is weather missing from two of these windows. One of them is in the kitchen, at the very bottom.',
    'Go through the low oak door and ask me again in there.'] },
  { id: 'h-garden', open: (s) => wings(s) && !s.conservatory.pane, lines: [
    'The conservatory is open. Do wipe your feet, whichever year it is.',
    'One of the two missing weathers grew in there.',
    'Go through the green door and ask me again in there.'] },
  { id: 'h-panes', open: (s) => wings(s) && hanging(s) < 2, lines: [
    'Those panes you are carrying have been away from their windows for years.',
    'The two empty windows are past the arch. Each has a round fitting the size of a pane.',
    'Pick a round pane, then tap one of the empty windows. It does not matter which goes where.'] },
  { id: 'h-grow', open: (s) => wings(s) && s.hall.size < GROWN, lines: [
    'The last door is made of wood, and the wood has not quite finished being a tree.',
    'Give it what a tree would like. One good shower does something, but it does not do everything.',
    'Open the rain and the spring window together, three times. Shut one and open it again to make the door grow another size.'] },
  { id: 'h-sea', open: (s) => wings(s) && s.hall.model === 0, lines: [
    'The key to the Model Room was dropped. Out of a window. I do not wish to talk about it.',
    'Look at the lamp far out on the water. You could walk there, if the water were more dependable.',
    'Open the tide and the snow window together. The sea freezes. Tap the sea window to climb out, and take the key from the post with the lamp.'] },
  { id: 'h-dry', open: (s) => wings(s) && s.hall.wet, lines: [
    'The door has had a great deal of rain, and wood swells.',
    'It is stuck in its frame until it is dry. You know where the summer is.',
    'Shut the rain window and open the noon window. The door dries out.'] },
  { id: 'h-model', open: (s) => wings(s) && s.hall.model === 1, lines: [
    'A door, a key, and both of them the right size at last.',
    'The Model Room is past the arch, on the left.',
    'Pick the steel key, then tap the lock of the Model Room door.'] },
  { id: 'h-upstairs', open: (s) => wings(s) && !s.model.key, lines: [
    'The Model Room is open. Take care where you put your hands in there.',
    'There is a gate at the end of this hall, and its key is in the Model Room, in one size or another.',
    'Go into the Model Room and ask me again in there.'] },
  { id: 'h-gate', open: (s) => wings(s) && !s.hall.gate, lines: [
    'You have an appointment upstairs, I believe. I have just written it down.',
    'The gate at the end of the hall has a brass lock.',
    'Pick the stair key, then tap the lock of the iron gate.'] },
];
export const HALL: Book = { name: 'The Hall of Other Weather', lots: LOTS, steps: STEPS, done: 'The hall has nothing left to hide. It will go on having weather, however.', next: (s) => (s.winding.done ? null : s.nursery.up ? `${s.hall.bracket && !s.winding.wax ? 'Take your ember from the bracket by the first door, because you will want it. Then go' : 'Go'} up to the nursery, and on through the blue door. Ask me again at the top.` : 'The iron gate is open, and the stairs behind it lead up to the nursery. Ask me again up there.'), papers: [{ name: 'A letter from the firm', read: (s) => s.hall.letter, get text() { return POSTED; } }, { name: 'A slip from the barometer', read: (s) => s.said.includes('h-slip'), get text() { return INTRODUCED; }, hand: true }] };

/** What you say the first time two weathers meet. */
export const MET: Record<string, string> = {
  'rain+snow': 'Rain and snow together. The puddle under the rain window has frozen hard.',
  'rain+noon': 'Sun and rain at the same time. There is a rainbow indoors, and it comes down by the wall.',
  'rain+gale': 'Now it rains sideways. That explains the umbrellas.',
  'rain+tide': 'Rain on the sea. One of them must be getting wetter, but I cannot tell which.',
  'rain+spring': 'Warm spring rain. The whole hall smells of wet leaves.',
  'snow+noon': 'Snow in bright sunshine. It melts before it is halfway across the hall.',
  'snow+gale': 'A blizzard with leaves in it. I have turned up my collar, out of politeness.',
  'snow+tide': 'It has gone very quiet out there. The waves have stopped where they were.',
  'snow+spring': 'Snow on the blossoms. Somewhere, a gardener is using strong language.',
  'noon+gale': 'A hot wind from one side to the other. Everything light in here would like to leave.',
  'noon+tide': 'Noon in one window and moonlight in another. I have stopped trying to guess the time.',
  'noon+spring': 'A fine spring noon. I believe this is what people mean when they say weather.',
  'gale+tide': 'The wind has found the waves. There is salt on the glass, and it is on our side.',
  'gale+spring': 'The wind has picked up all of the blossoms. It looks like a wedding that nobody came to.',
  'tide+spring': 'This must be what they call a spring tide. I apologize. There is nobody here to stop me.',
};
export const INTRODUCED = {
  title: 'All fifteen', sub: 'Found under the barometer',
  body: [
    'I hung these windows one at a time, and it never crossed my mind that they had not been introduced. Rain had only heard of Snow. Noon did not believe in either of them.',
    'Now every one of them has met all of the others. That took patience, and nobody asked you to do it. Thank you.',
    'This slip is the whole of the prize, and it opens nothing at all. I only wanted you to know that somebody noticed.',
    '-O. V.',
  ],
};
export const POSTED = {
  title: 'Pettigrew & Sloane', sub: 'By pneumatic tube, in some haste',
  body: [
    'My dear Appraiser,',
    'You are past the Receptionist! None of the others managed that before midnight. The whole office is delighted, by which I mean me.',
    'Do look into every room, and do write everything down. We are especially fond of machines, and of anything that still runs. If you should notice what it runs on, a line by return tube would be most welcome.',
    'I hope the house is treating you well. Has anybody offered you dinner?',
    '-Warmly, P. Sloane',
    '~The firm is not responsible for weather, inside or out.',
  ],
};
