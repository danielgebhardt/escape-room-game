/** The Nursery of Unfinished Things: what is remembered, what can be carried, its hints and its ledger entries. */
import { HOLDS, MOST, SHELF } from '../puzzles/cabinet.ts';
import { sold, START_COUNTER, type Counter } from '../puzzles/pricing.ts';
import { START_CLOCK } from '../puzzles/watched.ts';
import { CARDS, smoothRun, START_STRIP, type Strip } from '../puzzles/zoetrope.ts';
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

/** `towerkey` opens the door to the Winding Room; keep its name */
export const NURSERY_ITEMS = ['dustsheet', 'heedmarble', 'usemarble', 'timemarble', 'towerkey'] as const;
export type NurseryItem = (typeof NURSERY_ITEMS)[number];
export const MARBLES = ['heed', 'use', 'time'] as const;
export type Marble = (typeof MARBLES)[number];
/** the three things in this room that hold a marble */
export type Near = 'drum' | 'case' | 'cradle' | '';
export interface NurseryState {
  /** you have been here */
  seen: boolean;
  /** the second letter from the firm: 0 not here yet, 1 in the basket, 2 read */
  letter: number;
  /** she has been wound up */
  wound: boolean;
  /** which piece of the three toys stands where */
  counter: Counter;
  /** all three toys had the right price, and she has unbuttoned her coat */
  sold: boolean;
  /** the order of the eight pictures in the drum */
  strip: Strip;
  /** the prices set on the eighteen little doors, and the doors that are open */
  tags: number[];
  opened: number[];
  /** the dust sheet: 0 on the stand, 1 in your pocket, 2 on the cradle */
  cloth: number;
  /** what the clock in the cradle says, in minutes past midnight */
  clock: number;
  /** each marble: 0 hidden, 1 in your pocket, 2 in her chest */
  marbles: Record<Marble, number>;
  /** she has told you what you cost */
  priced: boolean;
  /** the key to the Winding Room has been given to you: the room is solved */
  key: boolean;
  /** the mirror has been turned round */
  mirror: boolean;
  /** the door to the Winding Room is open */
  up: boolean;
  /** which of the three puzzles you looked at last, so that the butler talks about that one */
  near: Near;
}
export const freshNursery = (): NurseryState => ({
  seen: false, letter: 0, wound: false, counter: START_COUNTER.map((r) => [...r]), sold: false, strip: [...START_STRIP], tags: SHELF.map(() => 0), opened: [], cloth: 0, clock: START_CLOCK,
  marbles: { heed: 0, use: 0, time: 0 }, priced: false, key: false, mirror: false, up: false, near: '',
});
const step = (v: unknown, most: number) => (Number.isInteger(v) ? Math.max(0, Math.min(most, v as number)) : 0);
/** whether a list has every number below n once */
const whole = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && Array.from({ length: n }, (_, i) => i).every((i) => v.includes(i));
/** Makes sound whatever was stored. */
export function repairNursery(raw: unknown): NurseryState {
  const s = freshNursery(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<NurseryState>;
  for (const k of ['seen', 'wound', 'sold', 'priced', 'key', 'mirror', 'up'] as const) s[k] = r[k] === true;
  s.letter = step(r.letter, 2); s.cloth = step(r.cloth, 2);
  if (Array.isArray(r.counter) && r.counter.length === 3 && r.counter.every((x) => whole(x, 3))) s.counter = r.counter.map((x) => [...x]);
  if (whole(r.strip, CARDS.length)) s.strip = [...r.strip];
  if (Array.isArray(r.tags)) s.tags = s.tags.map((_, i) => step(r.tags![i], MOST));
  if (Array.isArray(r.opened)) s.opened = [...new Set(r.opened)].filter((i) => Number.isInteger(i) && !!SHELF[i]);
  if (typeof r.clock === 'number' && Number.isFinite(r.clock)) s.clock = Math.max(0, r.clock) % 720;
  if (r.marbles && typeof r.marbles === 'object') for (const m of MARBLES) s.marbles[m] = step(r.marbles[m], 2);
  if (r.near === 'drum' || r.near === 'case' || r.near === 'cradle') s.near = r.near;
  // what comes later needs what comes before
  if (sold(s.counter) && s.wound) s.sold = true;
  if (s.sold && !sold(s.counter)) s.counter = SOLD.map((x) => [...x]);
  if (s.opened.includes(HOLDS) && !s.marbles.use) s.marbles.use = 1;
  if (s.marbles.use && !s.opened.includes(HOLDS)) s.opened.push(HOLDS);
  if (s.marbles.heed && !smoothRun(s.strip)) s.strip = CARDS.map((_, i) => i);
  if (s.marbles.time) s.cloth = 2; else if (s.cloth === 2) s.marbles.time = 1;
  if (s.sold && !s.letter) s.letter = 1;
  if (!s.sold) for (const m of MARBLES) s.marbles[m] = Math.min(1, s.marbles[m]);
  if (s.priced && !allSet(s)) s.priced = false;
  if (allSet(s)) s.priced = true;
  if (s.mirror && !s.key) s.mirror = false;
  return s;
}
/** the arrangement that pleases all three customers */
export const SOLD: Counter = [[2, 0, 1], [0, 2, 1], [1, 2, 0]];
export const allSet = (n: NurseryState) => MARBLES.every((m) => n.marbles[m] === 2);
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedNursery = ({ nursery: n }: State): Partial<Record<NurseryItem, boolean>> => ({ dustsheet: n.cloth === 1, heedmarble: n.marbles.heed === 1, usemarble: n.marbles.use === 1, timemarble: n.marbles.time === 1, towerkey: n.key && !n.up });

const LOTS: Lot[] = [
  { id: 'n-she', name: 'A small appraiser', say: 'A figure of brass and walnut, as tall as a child of six. Her coat is cut exactly like mine.', worth: 'She would know', note: 'Sits up very straight. So do I.' },
  { id: 'n-toys', name: 'Three toys for sale', say: 'Three toys, each made of three pieces. The plate on every stand says what one customer is willing to pay.', worth: 'Prices on request', note: 'Also without a request.' },
  { id: 'n-key', name: 'A key with a price tag', say: 'A blue key hangs around her neck. The tag says: "For sale. The price is one thing that costs nothing."', worth: 'See tag', note: 'I have read the tag twice.' },
  { id: 'n-case', name: 'Eighteen toys that did not work', say: 'Eighteen toys, each behind its own little glass door. The sign says: "None of these is finished. Please do not tell them."', worth: 'Nothing of value', note: 'I counted them. Nobody else was going to.' },
  { id: 'n-ledgers', name: 'Six burned ledgers', say: 'Six ledgers, half burned, one for each of six years. Somebody has been practicing my handwriting.', worth: 'Nothing of value', note: 'It gets neater every year.' },
  { id: 'n-stove', name: 'An iron stove', say: 'A small iron stove. There is lined paper in the ashes, and it looks as if somebody tried to pull some of it out again.', worth: '2 pounds', note: 'Fed on stationery.' },
  { id: 'n-drum', name: 'A picture drum', say: 'A drum with slots in its side, and a rack with eight pictures. When the drum turns, the pictures ought to move.', worth: '7 pounds', note: 'Eight ideas about one moment.' },
  { id: 'n-cradle', name: 'A cradle with a clock in it', say: 'Somebody has put a clock to bed. It is not ticking. The pillow is embroidered: "Please do not watch."', worth: '11 pounds', note: 'Sleeps well. Keeps poor time.' },
  { id: 'n-cloth', name: 'Something under a sheet', say: 'Somebody is standing under that sheet. I said good evening, and nobody answered.', worth: '1 shilling', note: 'For the sheet. I cannot speak for the rest.' },
  { id: 'n-stand', name: 'A stand for a person', say: 'A wooden stand as tall as I am, with a square hole between the shoulders. The tag says "Lot 1." There is nothing on it.', worth: 'I have left this blank', note: 'The dust on it is one year old.' },
  { id: 'n-mirror', name: 'A mirror, facing the wall', say: 'A tall mirror, turned to face the wall. I suppose that it did something.', worth: '9 pounds', note: 'Still being punished.' },
  { id: 'n-glass', name: 'What is in the mirror', say: '', worth: 'I would rather not say', note: 'The coat fits.' },
  { id: 'n-window', name: 'A round window', say: 'A round window with rain on it. It is too late to go to bed, and too early to admit it.', worth: '6 pounds', note: 'I am not tired. I never am.' },
  { id: 'n-door', name: 'A narrow blue door', say: 'A narrow blue door. The plate says "Winding Room." The light under it is not quite steady.', worth: 'One door', note: 'Warm to the touch.' },
  { id: 'n-horse', name: 'A rocking horse', say: 'A rocking horse that rocks from side to side. The label says: "He prefers it."', worth: '4 pounds', note: 'Not interested in getting anywhere.' },
  { id: 'n-sketches', name: 'Six drawings of a hand', say: 'Six drawings of the same hand, with notes. "Too heavy." "Too clever." "Too sad." There is no note on the sixth.', worth: 'Nothing of value', note: 'It is a good hand.' },
  { id: 'n-moon', name: 'A paper moon', say: 'A paper moon on a string, with a patch on it. The patch has been mended, too.', worth: '1 penny', note: 'Most of that is patch.' },
  { id: 'n-kite', name: 'A kite made of lead', say: 'A kite made of sheet lead. The label says: "Flew once. Straight down."', worth: '3 shillings, by weight', note: 'A brave attempt.' },
  { id: 'n-mail', name: 'Another pneumatic tube', say: 'The firm’s mail finds me up here as well. I had hoped that the stairs would tire it out.', worth: '18 pounds', note: 'Same as the last one.' },
  { id: 'n-worn', name: 'A toy that was played with', say: 'It is worn smooth on both sides, where two hands would go. Somebody played with this one for years, and their hands were my size.', worth: 'Nothing of value', note: 'She says 13 pence.' },
];
/** the puzzle with a marble that the butler talks about: the one you looked at last, or else the first one that is left */
const left = ({ nursery: n }: State): Near => { const l = ([['drum', 'heed'], ['case', 'use'], ['cradle', 'time']] as const).filter(([, m]) => !n.marbles[m]).map(([k]) => k); return n.near && l.includes(n.near as 'drum') ? n.near : (l[0] ?? ''); };
const after = ({ nursery: n }: State) => n.wound && n.sold;
/** while the toys on the counter are not sold, he still helps with whatever else you have begun */
const begun = (s: State, at: Near) => left(s) === at && (after(s) || (s.nursery.wound && s.nursery.near === at));
const STEPS: Step[] = [
  { id: 'n-wind', open: ({ nursery: n }) => !n.wound, lines: [
    'She has been sitting there since the last time somebody wound her up. She does not complain. At the moment, she cannot.',
    'Look at her from behind. There is a small square post between her shoulders, and you carry something that fits every one of those.',
    'Go to the counter and tap her, and you will walk around behind her. Then pick the winding key and tap the square post in her back.'] },
  { id: 'n-drum', open: (s) => begun(s, 'drum'), lines: [
    'It is a very short story about two people and a windmill. All eight pictures are there, and only their order is wrong.',
    'The red sail goes on by a quarter turn from each picture to the next. Two pictures share each position of the sail, so look at the hands as well.',
    'Arms down, a small hand held out, the tall one reaches, hands meet, hands go up, hands down again, hat off, small hand alone. Keep the sail turning one way.'] },
  { id: 'n-case', open: (s) => begun(s, 'case'), lines: [
    'Six people have written about that case, and all six had your handwriting. I would believe most of them. The ledgers are on the bench by the stove.',
    'One of the six notes is wrong. Look for the toy that fits the other five. Its door opens for the price she would ask, and you have watched her count, piece by piece.',
    'It is the third toy on the middle shelf. Set the rollers under it to 13 and tap its door. The note about three turning things is the wrong one.'] },
  { id: 'n-sheet', open: (s) => begun(s, 'cradle') && s.nursery.cloth === 0, lines: [
    'That clock has never once run while anybody was looking at it. Madam tried for most of a year.',
    'It would like to be left alone and to have company, both at the same time. A blanket often helps with that.',
    'Take the dust sheet from the tall shape in the corner, to the left of the round window. Then spread it over the cradle.'] },
  { id: 'n-cover', open: (s) => begun(s, 'cradle'), lines: [
    'A dust sheet is for things that nobody means to look at for a while.',
    'There is something in this room that asks you, in embroidery, not to watch it.',
    'Pick the dust sheet, tap the cradle with it, and wait a moment.'] },
  { id: 'n-toys', open: ({ nursery: n }) => !n.sold, lines: [
    'She can tell you what anything costs. Watch her numbers while she counts, sir or madam. She begins at the head.',
    'Some pieces cost her nothing at all. Compare each piece with the one above it. And each thing on them that turns adds one penny, whatever it is made of. All of those are painted red.',
    'For 16: brass head, wooden body, tin foot. For 14: wooden head, brass body, brass foot. For 11: tin head, tin body, wooden foot.'] },
  { id: 'n-marbles', open: ({ nursery: n }) => !n.priced, lines: [
    'There is a little door in her chest, with three empty places behind it. Madam never got the rest of her to stay in.',
    'There is a picture above each of the three places, and there is one in each of your marbles.',
    'Tap the little door in her chest. Then put each marble under its own picture: the eye, the spoon and the leaf.'] },
  { id: 'n-hand', open: ({ nursery: n }) => !n.key, lines: [
    'She has told you what you cost. There is still the matter of the key, and what is written on its tag.',
    'She never charges for a thing that touches its own kind. I have always thought that was the best thing about her.',
    'Her hand is lying open on the counter. Take it.'] },
  { id: 'n-door', open: ({ nursery: n }) => !n.up, lines: [
    'She has made up her mind. I did not think that she would, and I am very glad.',
    'The door at the end of this room is the same blue as the key.',
    'Pick the Winding Room key, then tap the narrow blue door.'] },
];
export const NURSERY: Book = { name: 'The Nursery of Unfinished Things', lots: LOTS, steps: STEPS, done: 'Nobody in here is finished. I find that a comfort.', next: (s) => (s.winding.done ? null : 'The blue door is open, and the stairs behind it lead up to the last room. Ask me again up there.'), papers: [{ name: 'The six ledgers', read: (s) => s.lots.includes('n-ledgers'), get text() { return LEDGERS; } }, { name: 'A second letter from the firm', read: (s) => s.nursery.letter === 2, get text() { return POSTED2; } }] };

export const LEDGERS = {
  title: 'Six ledgers', sub: 'What is left of them, first year to last',
  body: [
    'First year. "There is a marble inside one of the eighteen toys. That toy is not at either end of its shelf. I would write more, but I am too busy being impressed."',
    'Second year. "There is no tin in it anywhere. I am glad. Tin smells of hands."',
    'Third year. "Exactly three things on it turn. I counted them twice."',
    'Fourth year. "She would ask more than 12 pence for it."',
    'Fifth year. "It costs less than the toy to the right of it, which must be hard on both of them."',
    'Sixth year. "One of its three pieces would cost her nothing. P.S. I have tried all six of us together, and it cannot be done. One of us is wrong, and I am sure that it is not me."',
  ],
};
export const POSTED2 = {
  title: 'Pettigrew & Sloane', sub: 'By pneumatic tube',
  body: [
    'Appraiser,',
    'I have your silence here in front of me. It is very thorough.',
    'Let me be plain. Somewhere in that house is a mainspring. It is the only thing in the place that I ever wanted. The rest is furniture.',
    'I am leaving the office now, and I will be at the front door at dawn with the papers. Have the ledger ready, with a price beside every single thing.',
    '-P. Sloane',
    '~There is no need to offer me breakfast.',
  ],
};
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const inWords = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
/** how she says a price */
export const pence = (n: number) => { const w = inWords(n); return `"${w[0].toUpperCase()}${w.slice(1)} ${n === 1 ? 'penny' : 'pence'},"`; };
/** what you come to: brass, and a penny for each thing in you that turns */
export const YOU = { stuff: 9, turns: 78 };
