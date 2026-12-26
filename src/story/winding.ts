/** The Winding Room: what is remembered, what can be carried, its hints and its ledger entries. The end of the story. */
import { flat, folded, type Tucked } from '../puzzles/fold.ts';
import { blank, complete, SCHEDULE, type Filled } from '../puzzles/schedule.ts';
import { LATE, MARKS, NOTCHES, start, type Setting } from '../puzzles/signer.ts';
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const WINDING_ITEMS = ['slip', 'breath'] as const;
export type WindingItem = (typeof WINDING_ITEMS)[number];
export interface WindingState {
  /** you have been here */
  seen: boolean;
  /** Mr. Sloane's letter has been read */
  letter: boolean;
  tucked: Tucked;
  /** the clause has been found, and the page turned over */
  clause: boolean;
  names: (string | null)[];
  dry: boolean[];
  /** how the signing machine is set */
  set: Setting;
  /** how many of her three marks are on the slip */
  marks: number;
  /** her signature: in the machine, in your pocket, on the page */
  slip: 0 | 1 | 2;
  /** red wax has been poured */
  wax: boolean;
  /** the held breath: not here yet, in the basket, in your pocket, spent on the seal */
  breath: 0 | 1 | 2 | 3;
  /** the Mainspring is wound, and the key stays in it */
  wound: boolean;
  /** the blot has lifted, and the first line is filled in */
  first: boolean;
  /** your signature, as the path of a pen on a sheet 300 by 100 */
  sign: string;
  /** the page is signed: the end */
  done: boolean;
  /** and the end has been seen to its last card */
  shown: boolean;
  /** how long the game had taken when the page was signed, in seconds; the last card goes by this */
  ended: number;
}
export const freshWinding = (): WindingState => ({ seen: false, letter: false, tucked: flat(), clause: false, ...blank(), set: start(), marks: 0, slip: 0, wax: false, breath: 0, wound: false, first: false, sign: '', done: false, shown: false, ended: 0 });
const whole = (v: unknown, lo: number, hi: number, or: number) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : or);
/** Makes sound whatever was stored. */
export function repairWinding(raw: unknown): WindingState {
  const s = freshWinding(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<WindingState>;
  for (const k of ['seen', 'letter', 'clause', 'wax', 'wound', 'first', 'done'] as const) s[k] = r[k] === true;
  if (Array.isArray(r.tucked)) s.tucked = s.tucked.map((_, i) => r.tucked![i] === true);
  if (folded(s.tucked)) s.clause = true;
  if (Array.isArray(r.names)) s.names = SCHEDULE.map((_, i) => (typeof r.names![i] === 'string' ? r.names![i] : null));
  s.dry = SCHEDULE.map((l, i) => s.names[i] === l.lot && Array.isArray(r.dry) && r.dry[i] === true);
  const t = r.set; if (t && typeof t === 'object') s.set = { across: whole(t.across, 1, NOTCHES, s.set.across), up: whole(t.up, 1, NOTCHES, s.set.up), late: whole(t.late, 0, LATE.length - 1, s.set.late) };
  s.marks = whole(r.marks, 0, MARKS.length, 0); s.slip = whole(r.slip, 0, 2, 0) as 0 | 1 | 2; s.breath = whole(r.breath, 0, 3, 0) as 0 | 1 | 2 | 3;
  if (typeof r.sign === 'string' && /^[ML0-9 ]{0,9000}$/.test(r.sign)) s.sign = r.sign;
  // what comes later needs what comes before
  if (!s.sign) s.done = false;
  if (!s.clause) s.dry = s.dry.map(() => false);
  if (s.marks < MARKS.length) s.slip = 0;
  if (s.slip === 2 && !ready(s)) s.slip = 1;
  if (s.slip !== 2) { s.wax = false; s.breath = 0; } else if (!s.breath) s.breath = 1;
  if (!s.wax && s.breath === 3) s.breath = 2;
  if (s.breath !== 3) s.wound = false;
  if (!s.wound) s.first = false;
  if (!s.first) { s.done = false; s.sign = ''; }
  // games from before this was kept have seen it
  s.shown = s.done && r.shown !== false;
  if (s.done && typeof r.ended === 'number' && Number.isFinite(r.ended)) s.ended = Math.max(0, r.ended);
  return s;
}
/** the page is filled in, but for its last line */
export const ready = (w: Pick<WindingState, 'clause' | 'names' | 'dry'>) => w.clause && complete(w as Filled);
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedWinding = ({ winding: w }: State): Partial<Record<WindingItem, boolean>> => ({ slip: w.slip === 1, breath: w.breath === 2 });
/** How far the night has gone, 0 to 1. It goes by what you have done, never by a clock. */
export const dawn = (w: WindingState) => (w.done ? 1 : (0.08 + (w.clause ? 0.1 : 0) + 0.06 * w.dry.filter(Boolean).length / Math.max(1, w.dry.length) * 3 + 0.05 * w.marks + (w.slip === 2 ? 0.06 : 0) + (w.breath === 3 ? 0.08 : 0) + (w.wound ? 0.08 : 0) + (w.first ? 0.04 : 0)));

export const SLOANE = {
  title: 'Pettigrew & Sloane', sub: 'By pneumatic tube, from your own front step',
  body: [
    'Appraiser,',
    'I am at the front door. It will not open for me, which I will remember. It is very nearly dawn.',
    'I enclose our copy of the contract. You keep writing "Nothing of value." I find that you have been told about a clause nine. There is no clause nine. Our copy goes straight from eight to ten. Read it for yourself.',
    'Miss Vane insisted on writing this page out herself, by the way, and she sent it to us folded very small. She was a strange woman.',
    'Finish up, sign nothing, and bring down the big spring. The rest can go on the cart.',
    '-P. Sloane',
  ],
};
export const LAST = {
  title: 'Pettigrew & Sloane', sub: 'By pneumatic tube, slowly',
  body: [
    'Dear Appraiser,',
    'Your page has reached me under the door. I have read clause nine four times. It is in our contract, on our paper, and we signed it. I had thought she was only drawing a moth.',
    'It appears that the firm has no claim to anything in this house. That includes an umbrella, which I left by the front door seven years ago. Please keep it dry.',
    'I have put my hat back on. It is going to be a fine morning, I am told.',
    '-Respectfully, P. Sloane',
    '~P.S. The three who became bakers. Did they seem happy to you?',
  ],
};
/** the first line of the ledger, once it can be read */
export const LOT1 = { name: 'The Appraiser', note: 'One of one. Made by O. Vane, who could not be prouder.', worth: 'Nothing of value' };
/** what she says; the only time she is heard */
export const HER = 'There you are, dear. Sign it with your own name. You did not think I had left that out?';

const LOTS: Lot[] = [
  { id: 'w-spring', name: 'The Mainspring', say: 'A coil of blue steel, taller than I am when I kneel. It is moving very slowly, and every other thing in this house is moving because of it.', worth: 'Nothing of value', note: 'Mr. Sloane would like it on a cart.' },
  { id: 'w-clock', name: 'A great clock, from behind', say: 'The clock on the front of the tower, seen from inside. From here, the time runs backward. That must be pleasant.', worth: 'Nothing of value', note: 'Belongs to anyone who looks up.' },
  { id: 'w-contract', name: 'A page of a contract', say: 'One page of a contract, in Ottoline’s handwriting. There is a drawing in the margin, and it has been folded so often that the creases are soft.', worth: 'As agreed', note: 'It will not lie flat.' },
  { id: 'w-signer', name: 'A signing machine', say: 'Two metronomes and one pen. A brass plate says "For Correspondence." Someone who builds a machine to sign her letters is behind on her letters.', worth: 'Nothing of value', note: 'Has beautiful handwriting.' },
  { id: 'w-spoon', name: 'A spoon for sealing wax', say: 'A brass spoon over a small burner, with a stub of red wax in it. The wax is hard, and the burner is not lit.', worth: '8 pence', note: 'For letters that matter.' },
  { id: 'w-tube', name: 'Another basket for the mail', say: 'The tube comes all the way up here. I had hoped that Mr. Sloane was afraid of heights.', worth: '18 pounds, with the pipe', note: 'There is no getting away from the mail.' },
  { id: 'w-clocks', name: 'Seven small clocks', say: 'Seven clocks, and all of them stopped at ten past four. The labels run from "the first" to "the sixth," and the last one says "tonight."', worth: 'Nothing of value', note: 'They agree with each other, which is rare.' },
  { id: 'w-plan', name: 'A drawing on the wall', say: 'A plan of a machine the size of a person, with a square hole between the shoulders. Beside the hands it says "must be able to hold a pen."', worth: 'Nothing of value', note: 'The proportions are familiar.' },
  { id: 'w-view', name: 'The sea in the morning', say: 'The sea, a long way down. I came here in the dark, so I had not seen how much of it there is.', worth: 'Not included', note: 'It was here the whole time.' },
  { id: 'w-chair', name: 'A chair by the window', say: 'A plain chair with a shawl over the back. From here you would see the sun come up every day, if you were the kind of person who works all night.', worth: 'Nothing of value', note: 'She was.' },
  { id: 'w-cup', name: 'A cup of tea', say: 'A cup of tea, seven years cold. There is a second cup next to it, and that one was never used.', worth: 'Nothing of value', note: 'Two cups.' },
  { id: 'w-lectern', name: 'A stand for a ledger', say: 'A stand for a large book, built to my height exactly. My ledger fits the slope as if it had been measured.', worth: 'Nothing of value', note: 'Measured, I think.' },
  { id: 'w-hook', name: 'A hook with a number', say: 'A coat hook by the door, with "1" on it. I nearly hung up my coat without thinking about it.', worth: 'Nothing of value', note: 'Low on the left, the way I like it.' },
  { id: 'w-springs', name: 'A jar of small springs', say: 'A jar of springs, and the label says "Spares, for knees." I have decided not to ask.', worth: '2 shillings', note: 'My knees are fine.' },
];
const w = (s: State) => s.winding;
const STEPS: Step[] = [
  { id: 'w-letter', open: (s) => !w(s).letter, lines: [
    'There is mail. I am sorry about that. I did not like the way he knocked.',
    'Mr. Sloane has sent something up the tube. It is in the basket by the door.',
    'Tap the basket under the brass tube, and read the letter.'] },
  { id: 'w-fold', about: 'page', can: (s) => w(s).letter, open: (s) => !w(s).clause, lines: [
    'Madam wrote that page, and Madam never drew anything only because it was pretty. Look at the margin.',
    'Something in the margin has been pulled much too long. The page is full of creases, and any line of it can be tucked away. What is left should still read like a sentence.',
    'Tap a line to tuck it away. Keep only these: "Whatever the Appraiser," "enters in the ledger," "as being of no value," "shall remain," and "with the house."'] },
  { id: 'w-schedule', about: 'page', can: (s) => w(s).clause, open: (s) => !ready(w(s)), lines: [
    'She does not ask what the things are called. She asks what they did for somebody.',
    'There is one line for each place you have been, and the small picture in front of it says which. Look through your ledger for that room. When three names are right, the ink dries.',
    `Write in these, from top to bottom: ${SCHEDULE.map((l) => l.called).join(', ')}.`] },
  { id: 'w-marks', about: 'signer', open: (s) => w(s).marks < MARKS.length, lines: [
    'Madam did not have the patience to sign things, so she built something that did. Her signature is on the brass plate above it.',
    'One metronome moves the pen from side to side, and the other moves it up and down. Watch how often each one swings while the pen draws one line, and count how often the line touches the side and the top. The dial in the middle holds the second one back a little.',
    'For the O, set both to 1 and the dial to one quarter. For the V, set the left one to 1, the right one to 2, and the dial to nothing. For the knot, set the left one to 2, the right one to 3, and the dial to one eighth.'] },
  { id: 'w-slip', about: 'signer', open: (s) => w(s).slip === 0, lines: [
    'That is her hand. I would know it anywhere.',
    'The slip with her signature is still in the machine.',
    'Tap the slip of paper in the signing machine to take it.'] },
  { id: 'w-paste', about: 'page', can: (s) => w(s).slip === 1 && ready(w(s)), open: (s) => w(s).slip === 1, lines: [
    'A signature is not worth much without something to sign.',
    'There is a line on the page for "Countersigned, O. Vane."',
    'Pick the slip, then tap the page on the desk.'] },
  { id: 'w-wax', about: 'page', can: (s) => w(s).slip === 2, open: (s) => !w(s).wax, lines: [
    'She was old-fashioned about seals. Red, and warm.',
    'There is a stub of red wax in the spoon next to the page. It has to be melted, and you know a flame that never goes out.',
    'Pick the ember in its bottle, then tap the spoon with the wax. If you left the ember in the hall, it is on the bracket by the door you first came in through.'] },
  { id: 'w-breath', about: 'page', can: (s) => w(s).wax, open: (s) => w(s).breath < 2, lines: [
    'I have sent something up to you. I hope you do not mind. It has been downstairs long enough.',
    'Look in the basket under the tube.',
    'Tap the small bottle in the basket to take it.'] },
  { id: 'w-seal', about: 'page', can: (s) => w(s).breath === 1, open: (s) => w(s).breath === 2, lines: [
    'The page says how it is to be sealed.',
    '"Sealed with her breath." I am told that people usually mean something else by that. She did not.',
    'Pick the held breath, then tap the red wax on the page.'] },
  { id: 'w-wind', open: (s) => !w(s).wound, lines: [
    'It is nearly run down. I can feel it in the stairs.',
    'The shutter on the Mainspring has opened, and there is a square shaft behind it. You have had the key for that since the first room.',
    'Pick the winding key, then tap the square shaft in the middle of the Mainspring.'] },
  { id: 'w-first', open: (s) => !w(s).first, lines: [
    'There is one line in your ledger that you have never filled in.',
    'Your ledger is on the stand. The ink on its first line has begun to move.',
    'Tap the ledger on the stand. You will know what to write. I have every confidence in you.'] },
  { id: 'w-sign', open: (s) => !w(s).done, lines: [
    'All that is missing is a name.',
    'The ledger has to be signed, and nobody else can do it for you.',
    'Tap the ledger, and sign with your finger or the mouse. Any name will do, as long as it is yours.'] },
];
const MINDS: Record<string, string> = { desk: 'page', page: 'page', spoon: 'page', signer: 'signer', plate: 'signer' };
export const WINDING: Book = { name: 'The Winding Room', lots: LOTS, steps: STEPS, minds: (spot) => MINDS[spot], done: 'There is nothing left to hint at. That has never happened to me before. Good morning.', papers: [{ name: 'A third letter from the firm', read: (s) => s.winding.letter, text: SLOANE }, { name: 'One more letter', read: (s) => s.winding.done, text: LAST }] };
