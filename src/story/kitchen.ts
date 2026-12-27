/** The Kitchen Below the Tide: what is remembered, what can be carried, its hints and its ledger entries. */
import { docked, FLAGS, HARBOR, HIGH, LOW, PLACES, quay, rests, START, type Boat } from '../puzzles/gravy.ts';
import { CALL } from '../puzzles/pans.ts';
import { ANSWER, content, LOOSE, nobody, seat, type Seats } from '../puzzles/seating.ts';
import { onward, type Book, type Lot, type Step } from './book.ts';
import { emberAway, hung } from './hall.ts';
import type { State } from './state.ts';

/** `tidepane` hangs in the hall later; keep its name */
export const KITCHEN_ITEMS = ['cookkey', 'seatnote', 'placecards', 'leadfish', 'bayleaf', 'bellpepper', 'thyme', 'ladle', 'soup', 'tidepane'] as const;
export type KitchenItem = (typeof KITCHEN_ITEMS)[number];
export const HERBS = ['bayleaf', 'bellpepper', 'thyme'] as const;
export type Herb = (typeof HERBS)[number];
/** what the player last had to do with; the butler talks about that */
export const TOPICS = ['tide', 'table', 'bay', 'larder', 'cellar', 'range'] as const;
export type Topic = (typeof TOPICS)[number];

export interface KitchenState {
  /** you have been here */
  seen: boolean;
  /** how high the sea stands, in feet: 1 to 8; 0 once supper is over */
  tide: number;
  /** the key on its cork has been taken out of the tube */
  cork: boolean;
  cupboard: boolean;
  /** the cook's note about the seating */
  paper: boolean;
  cards: 'shelf' | 'held' | 'laid';
  seats: Seats;
  ladle: 'dome' | 'held' | 'hand';
  boat: Boat;
  /** the gravy boat has made it to the bay */
  docked: boolean;
  /** quays (numbers in `QUAYS`) that the boat has stood on: a flag is up on each */
  flags: number[];
  leaf: boolean;
  /** the last notes the larder has heard */
  rang: number[];
  called: boolean;
  pepper: boolean;
  /** the candle in the diving bell */
  candle: boolean;
  lead: 'shelf' | 'held' | 'hung';
  /** the wax in the cellar has let go of the jar */
  melted: boolean;
  thyme: boolean;
  /** the pot stands on the range */
  pot: boolean;
  /** the iron bar holds it down */
  bar: boolean;
  full: boolean;
  fire: boolean;
  into: Herb[];
  /** the Hand has made the soup */
  cooked: boolean;
  soup: boolean;
  served: boolean;
  /** the pane has been taken: the room is solved */
  pane: boolean;
  mind: Topic | null;
}
export const freshKitchen = (): KitchenState => ({
  seen: false, tide: 3, cork: false, cupboard: false, paper: false, cards: 'shelf', seats: nobody(), ladle: 'dome', boat: { ...START }, docked: false, flags: [0], leaf: false, rang: [], called: false, pepper: false,
  candle: false, lead: 'shelf', melted: false, thyme: false, pot: false, bar: false, full: false, fire: false, into: [], cooked: false, soup: false, served: false, pane: false, mind: null,
});
/** whether everybody sits where they should; the dome over the ladle opens then */
export const seated = (k: KitchenState) => k.cards === 'laid' && content(k.seats);
/** the fire box stands above the first foot, and under the second */
export const DROWNS = 2;
/** and how high it has to stand to run into the pot under its bar */
export const FILLS = 5;
const int = (v: unknown, a: number, b: number, or: number) => (typeof v === 'number' && Number.isInteger(v) && v >= a && v <= b ? v : or);
const one = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
/** Makes sound whatever was stored: what comes later needs what comes before. */
export function repairKitchen(raw: unknown): KitchenState {
  const s = freshKitchen(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<KitchenState>;
  for (const k of ['seen', 'cork', 'cupboard', 'paper', 'docked', 'leaf', 'called', 'pepper', 'candle', 'melted', 'thyme', 'pot', 'bar', 'full', 'fire', 'cooked', 'soup', 'served', 'pane'] as const) s[k] = r[k] === true;
  s.cards = one(r.cards, ['shelf', 'held', 'laid'], 'shelf'); s.ladle = one(r.ladle, ['dome', 'held', 'hand'], 'dome'); s.lead = one(r.lead, ['shelf', 'held', 'hung'], 'shelf');
  s.mind = TOPICS.includes(r.mind as Topic) ? (r.mind as Topic) : null;
  if (r.seats && typeof r.seats === 'object') for (const g of LOOSE) s.seats = seat(s.seats, g, int(r.seats[g], -1, 11, -1));
  if (Array.isArray(r.rang)) s.rang = r.rang.filter((x) => int(x, 0, 2, -1) >= 0).slice(-CALL.length);
  if (Array.isArray(r.into)) s.into = HERBS.filter((h) => r.into!.includes(h));
  // from the end back to the start
  if (s.pane) s.served = true;
  if (s.served) s.soup = true;
  if (s.soup) s.cooked = true;
  if (s.cooked) { s.into = [...HERBS]; s.ladle = 'hand'; s.full = true; }
  if (s.into.includes('bayleaf')) s.leaf = true;
  if (s.into.includes('bellpepper')) s.pepper = true;
  if (s.into.includes('thyme')) s.thyme = true;
  if (s.into.length) s.full = true;
  if (s.full) s.pot = true;
  if (s.leaf) s.docked = true;
  if (s.pepper) s.called = true;
  if (s.thyme) s.melted = true;
  if (s.melted) { s.candle = true; if (s.lead === 'shelf') s.lead = 'hung'; }
  if (s.ladle !== 'dome') { s.cards = 'laid'; s.seats = { ...ANSWER }; }
  if (s.cards !== 'shelf' || s.lead !== 'shelf' || s.paper) s.cupboard = true;
  if (s.cupboard) s.cork = true;
  if (s.cards !== 'laid') s.seats = nobody();
  if (!s.pot) s.bar = false;
  // the sea was over the rim, but the pot had not been seen to fill yet
  if (s.bar && int(r.tide, LOW, HIGH, s.tide) >= FILLS) s.full = true;
  s.tide = s.served ? 0 : int(r.tide, LOW, HIGH, s.tide);
  if (s.tide >= DROWNS) s.fire = false;
  const b = r.boat;
  s.boat = { x: int(b?.x, 0, PLACES - 1, 0), h: int(b?.h, LOW, HIGH, 0) };
  // it floats, or lies on a quay, or is held under one
  if (docked(s.boat) && s.boat.h === s.tide) s.docked = true;
  if (s.docked) s.boat = { ...HARBOR };
  else if (docked(s.boat) || !(s.boat.h === s.tide || (s.boat.h > s.tide && quay(s.boat.x, s.boat.h)) || (s.boat.h && s.boat.h < s.tide && quay(s.boat.x, s.boat.h + 1)))) s.boat = s.tide < START.h ? { ...START } : { x: 0, h: s.tide };
  const on = [0, rests(s.boat, s.tide), ...(Array.isArray(r.flags) ? r.flags : [])]; s.flags = FLAGS.filter((i) => s.docked || on.includes(i));
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. All but the pane stays in the kitchen when you leave it. */
export function carriedKitchen(s: State): Partial<Record<KitchenItem, boolean>> {
  const k = s.kitchen, tidepane = k.pane && !hung(s, 'tide');
  if (s.at !== 'kitchen') return { tidepane };
  const h = (i: Herb, got: boolean) => got && !k.into.includes(i);
  return {
    cookkey: k.cork && !k.cupboard, seatnote: k.paper && !k.served, placecards: k.cards === 'held', leadfish: k.lead === 'held', ladle: k.ladle === 'held',
    bayleaf: h('bayleaf', k.leaf), bellpepper: h('bellpepper', k.pepper), thyme: h('thyme', k.thyme), soup: k.soup && !k.served, tidepane,
  };
}

/** a step, what it is about, whether it is behind you, and whether it can be taken yet */
interface Task { id: string; about: Topic; done: (k: KitchenState) => boolean; can?: (k: KitchenState) => boolean; lines: [string, string, string] }
const TASKS: Task[] = [
  { id: 'k_cork', about: 'tide', done: (k) => k.cork, lines: [
    'Mrs. Cobb kept her key where she could always get at it. She did not say that anybody else could.',
    'There is a cork on the key in the glass tube, and the sea comes in at the foot of the tube.',
    'Turn the big brass wheel to five feet or more. The cork carries the key up to the mouth of the glass tube by the window. Tap it there.'] },
  { id: 'k_cupboard', about: 'tide', done: (k) => k.cupboard, lines: [
    'A cook\'s key opens whatever a cook does not want opened.',
    'Behind you as you face the range, there is a cupboard with a brass lock.',
    'Pick the key on its cork, then tap the lock of the cook\'s cupboard.'] },
  { id: 'k_shelf', about: 'tide', done: (k) => k.paper && k.cards !== 'shelf' && k.lead !== 'shelf', lines: [
    'I would not leave that cupboard with my hands empty.',
    'There are three things in the cupboard: a note, a pack of cards and a lead fish. You will want all of them.',
    'Tap the note, the pack of cards and the lead fish in the cook\'s cupboard to take them.'] },
  { id: 'k_cards', about: 'table', done: (k) => k.cards === 'laid', can: (k) => k.cards !== 'shelf', lines: [
    'Six guests have a place at the table. Six more are in your pocket.',
    'Those tin cards are place cards. They belong on the long table.',
    'Pick the pack of cards, then tap the long table.'] },
  { id: 'k_seats', about: 'table', done: (k) => seated(k) || k.ladle !== 'dome', can: (k) => k.cards === 'laid', lines: [
    'Mrs. Cobb had her reasons. She wrote them down, all six of them.',
    'Start with the guests who have few places to choose from. The Colonel must be on the far side, away from the Admiral. Madame Trill can hardly sit anywhere.',
    'The far side, from the left: the Widow Ash, Madame Trill, the Colonel, Miss Thimble, Old Pell, Dr. Mumble. The near side: Professor Umber, Mr. Latch, the Admiral, Mr. Grubb, the guest of honor, the Bishop.'] },
  { id: 'k_ladle', about: 'table', done: (k) => k.ladle !== 'dome', can: (k) => seated(k), lines: [
    'The table is satisfied. It has something to show you.',
    'The silver dome in the middle of the table has opened.',
    'Tap the ladle under the silver dome to take it.'] },
  { id: 'k_boat', about: 'bay', done: (k) => k.docked, lines: [
    'The gravy boat goes up and down with the water. Watch what else it does.',
    'Water coming in pushes the boat one place to the right. Water going out pulls it one place to the left. A quay holds it when the water leaves, and then the next tide pushes it on from there. The bay is no higher than the start, so it has to be reached from below.',
    'Pull the cord marked "Home," and bring the water to two feet. Then pull the chains like this: in, in, out, in, out, in, out, out, out, in, out, in, in.'] },
  { id: 'k_leaf', about: 'bay', done: (k) => k.leaf, can: (k) => k.docked, lines: [
    'The gravy has been passed. I had given up hope.',
    'The boat has brought something with it into the bay.',
    'Tap the gravy boat in the bay, at the right of the glass case, to take the leaf.'] },
  { id: 'k_call', about: 'larder', done: (k) => k.called, lines: [
    'The larder opens for the supper call and for nothing else. The call is on its door.',
    'A pan rings when the water passes its rim, on the way in and on the way out. If the call has the same pan twice in a row, the water has turned back in between.',
    'Bring the water to five feet. Then go to four, to three, back to four, to five, and then down to four, to three and to two.'] },
  { id: 'k_pepper', about: 'larder', done: (k) => k.pepper, can: (k) => k.called, lines: [
    'The larder is open. It does not stand open often.',
    'There is something on the shelf in the larder.',
    'Tap the bell pepper in the larder to take it.'] },
  { id: 'k_candle', about: 'cellar', done: (k) => k.candle, lines: [
    'The dumbwaiter goes down to the cellar, and the cellar is always under water. Something in it is not.',
    'The dumbwaiter is a glass bell, open at the bottom. The air in it stays in it, so a candle would go on burning down there.',
    'Let the water down to five feet or less, so that the bell floats in front of you. Pick the bottled ember, then tap the candle in the bell.'] },
  { id: 'k_sink', about: 'cellar', done: (k) => k.melted, can: (k) => k.lead !== 'shelf', lines: [
    'A bell full of air would rather float. You will have to talk it out of that.',
    'There is a hook under the bell, and the cook kept something heavy in her cupboard.',
    'Pick the lead fish, then tap the bell. It sinks to the cellar, and the candle in it melts the wax that holds the jar.'] },
  { id: 'k_thyme', about: 'cellar', done: (k) => k.thyme, can: (k) => k.melted, lines: [
    'A jar with a cork in it does not stay in a cellar for long. Not in this one.',
    'The jar has floated up the shaft, as high as the water is.',
    'Let the water down to five feet or less, then tap the jar in the shaft of the dumbwaiter.'] },
  { id: 'k_pot', about: 'range', done: (k) => k.pot, lines: [
    'Nobody has ever lifted that pot. Mrs. Cobb never tried to.',
    'The pot floats. When it does, it runs along its rail like a boat on a rope. It has to float higher than the top of the range.',
    'Set the water to four feet or more, and push the pot to the right along its rail until it hangs over the range. Then let the water down.'] },
  { id: 'k_fill', about: 'range', done: (k) => k.full, can: (k) => k.pot, lines: [
    'The recipe wants the pot filled with the sea. You have a good deal of that.',
    'The pot floats up again before any water gets in. The iron bar at the back of the range holds it down.',
    'With the pot on the range, tap the iron bar so that it folds over the pot. Then set the water to five feet or more, and the sea runs in.'] },
  { id: 'k_herbs', about: 'range', done: (k) => k.into.length === HERBS.length, can: (k) => k.full && HERBS.every((h) => k.into.includes(h) || { bayleaf: k.leaf, bellpepper: k.pepper, thyme: k.thyme }[h]), lines: [
    'You have everything that Mrs. Cobb asks for. The pot does not have it yet.',
    'The bay leaf, the bell pepper and the thyme all go into the pot.',
    'Pick the bay leaf, the bell pepper and the thyme one after the other, and tap the pot on the range each time.'] },
  { id: 'k_give', about: 'range', done: (k) => k.ladle === 'hand', can: (k) => k.ladle !== 'dome' && k.full, lines: [
    'The Hand is a good cook, but he is only a hand.',
    'The Hand beside the range is holding nothing. He used to hold a ladle.',
    'Pick the ladle, then tap the brass Hand beside the range.'] },
  { id: 'k_fire', about: 'range', done: (k) => k.fire || k.cooked, can: (k) => k.full && k.into.length === HERBS.length, lines: [
    'Cold soup is a matter of taste, and it was never Mrs. Cobb\'s.',
    'The fire box of the range must be above the water. One foot is low enough, and you are carrying a flame.',
    'Set the water to one foot. Pick the bottled ember, then tap the fire box of the range.'] },
  { id: 'k_wind', about: 'range', done: (k) => k.cooked, can: (k) => k.fire && k.ladle === 'hand' && k.into.length === HERBS.length, lines: [
    'All that is missing now is a cook.',
    'The Hand has a square shaft on his shoulder, like everything that Madam made.',
    'Pick the winding key, then tap the square shaft on the shoulder of the Hand.'] },
  { id: 'k_bowl', about: 'range', done: (k) => k.soup, can: (k) => k.cooked, lines: [
    'He has filled a bowl. He is waiting for somebody to take it.',
    'The bowl of soup is on the shelf beside the range.',
    'Tap the bowl of soup to take it.'] },
  { id: 'k_serve', about: 'range', done: (k) => k.served, can: (k) => k.soup, lines: [
    'Serve it at the right place, she wrote, or do not serve it. It was made for one guest.',
    'It is soup for the last guest, and eleven of the twelve are not that. One card has no name on it.',
    'Pick the soup, then tap the place of the guest of honor at the long table.'] },
  { id: 'k_pane', about: 'range', done: (k) => k.pane, can: (k) => k.served, lines: [
    'The floor is dry. I had forgotten that it was green.',
    'There is a drain in the floor between the table and the wheel. The sea has left something in it.',
    'Tap the drain in the floor, and then the round pane of glass that lies in it.'] },
];
/** The task the butler talks about: what the player was last busy with, or else the first thing that can be done. */
export function task(k: KitchenState): string | null {
  const now = (t: Topic) => { const x = TASKS.find((q) => q.about === t && !q.done(k)); return x && (x.can?.(k) ?? true) ? x : null; };
  const own = k.mind && now(k.mind);
  return (own || TOPICS.map(now).find(Boolean))?.id ?? null;
}
export const STEPS: Step[] = TASKS.map((t) => ({ id: t.id, open: (s) => task(s.kitchen) === t.id, lines: t.lines,
  // both of these want the flame, and it may be somewhere else in the house
  last: t.id === 'k_candle' || t.id === 'k_fire' ? (s) => { const away = emberAway(s); return away && `${away} Then ${t.lines[2][0].toLowerCase()}${t.lines[2].slice(1)}`; } : undefined }));

export const SEATNOTE = {
  title: 'Who Sits Where, and Why', sub: 'Mrs. Cobb, cook. Please do not improve on this.',
  body: [
    'The cards that are on the table stay where they are. For the other six:',
    'Madame Trill breaks glass when she sings. Do not put her next to anybody who wears spectacles. That means the Admiral, the Bishop, Miss Thimble and Mr. Latch. Across the table is far enough.',
    'Mr. Grubb wanders off if nobody stops him. He needs a neighbor on each side.',
    'The Bishop says a long grace, and Mr. Grubb does not wait. They must not sit next to each other or across from each other.',
    'The Colonel and the Admiral tell the same story. Put them on different sides of the table.',
    'Professor Umber has locked herself out again. Seat her next to Mr. Latch, or straight across from him.',
    'The guest of honor is not used to noise yet. Put the table between the guest of honor and Madame Trill.',
    '~Madam says not to trouble about soup for the guest of honor. I have never once not troubled about a soup.',
  ],
};
export const RECIPE = {
  title: 'Soup for the Last Guest', sub: 'from the kitchen of Mrs. Cobb',
  body: [
    'Take the big copper pot. Put it on the range, and fill it with the sea. The sea is already salted.',
    'Add a bay leaf. It comes from the bay, if the gravy boat ever gets there.',
    'Add a bell pepper. The larder has one, and it opens when it hears the supper call.',
    'Add plenty of thyme. I keep mine in the cellar, corked and sealed with wax, because it is the last place where anybody would look for something dry.',
    'Light the range. A range that is under water is only furniture.',
    'Let the Hand do the stirring. He needs his ladle, and he needs winding.',
    'Serve it at the right place, or do not serve it.',
    '~The last guest has never come down yet. That is no reason to let the soup get cold.',
  ],
};
/** what is said about each guest */
export const GUESTBOOK: Record<string, { name: string; short: string; line: string; mind: string }> = {
  widow: { name: 'The Widow Ash', short: 'Widow Ash', line: 'The Widow Ash. The card has a black border. She must have brought her own.', mind: '' },
  thimble: { name: 'Miss Thimble', short: 'Miss Thimble', line: 'Miss Thimble. There is a small pair of spectacles painted under her name.', mind: '' },
  pell: { name: 'Old Pell', short: 'Old Pell', line: 'Old Pell. The card says "Fish, please" in pencil.', mind: '' },
  mumble: { name: 'Dr. Mumble', short: 'Dr. Mumble', line: 'Dr. Mumble. Somebody has added "speak up" to the card.', mind: '' },
  latch: { name: 'Mr. Latch, locksmith', short: 'Mr. Latch', line: 'Mr. Latch, the locksmith. There is a small pair of spectacles painted under his name.', mind: '' },
  admiral: { name: 'The Admiral', short: 'The Admiral', line: 'The Admiral. There is a small pair of spectacles painted under his name. He is retired from the sea, but the sea has not retired from him.', mind: '' },
  honor: { name: 'The Guest of Honor (if finished)', short: 'Guest of Honor', line: '"The Guest of Honor (if finished)." I take that to mean finished with other business.', mind: 'The card of the guest of honor has fallen over.' },
  bishop: { name: 'The Bishop of Elsewhere', short: 'The Bishop', line: 'The Bishop of Elsewhere. There is a small pair of spectacles painted under his name.', mind: 'The card of the Bishop has fallen over.' },
  trill: { name: 'Madame Trill', short: 'Mme. Trill', line: 'Madame Trill, who sings. The corners of the card are cracked.', mind: 'The card of Madame Trill has fallen over.' },
  grubb: { name: 'Mr. Grubb', short: 'Mr. Grubb', line: 'Mr. Grubb. There are tooth marks in the tin.', mind: 'The card of Mr. Grubb has fallen over.' },
  umber: { name: 'Professor Umber', short: 'Prof. Umber', line: 'Professor Umber. There is a keyhole drawn beside her name, and no key.', mind: 'The card of Professor Umber has fallen over.' },
  colonel: { name: 'The Colonel', short: 'The Colonel', line: 'The Colonel. The card is as stiff as he must have been.', mind: 'The card of the Colonel has fallen over.' },
};

const LOTS: Lot[] = [
  { id: 'k_sea', name: 'Part of the sea', say: 'The kitchen is under three feet of sea water. I seem to be waterproof. I have made a note to be surprised by that later.', worth: 'Not sold by the gallon', note: 'Comes with the house. Also goes.' },
  { id: 'k_wheel', name: 'A tide, with a wheel', say: 'A brass wheel, as big as a ship\'s, marked in feet. It tells the sea how high to stand. It stops at one foot and will not go on to zero.', worth: '300 pounds', note: 'The sea does as it is told. Up to a point.' },
  { id: 'k_window', name: 'A view of the sea, from below', say: 'It is the same sea that I saw from upstairs, only from the other side. It looks less lonely from here.', worth: 'Not included', note: 'Better company on this side.' },
  { id: 'k_tube', name: 'A glass tube with a key in it', say: 'A tall glass tube, open at the top, with holes at the foot. A key on a cork floats in it, too far down for my arm.', worth: '6 shillings', note: 'My arm, or the tube, is the wrong length.' },
  { id: 'k_cupboard', name: 'The cook\'s cupboard', say: 'The cupboard of the late Mrs. Cobb. A tin sign says "Ask first." There is nobody left to ask, so I am asking the cupboard.', worth: '3 pounds', note: 'I asked first.' },
  { id: 'k_writing', name: 'Writing inside a cupboard door', say: 'Somebody has written inside the door: "Do not skip the soup." The handwriting is a lot like mine.', worth: 'Nothing of value', note: 'Good advice from nobody I can name.' },
  { id: 'k_table', name: 'A table laid for twelve', say: 'The table is laid for twelve, with the good plates. Six of the place cards are missing. Nobody has ever eaten here.', worth: '40 pounds', note: 'Laid seven years ago. Still waiting.' },
  { id: 'k_honor', name: 'A place card without a name', say: '', worth: 'Nothing of value', note: '"If finished." Never used.' },
  { id: 'k_stools', name: 'Twelve stools', say: 'Twelve stools, bolted to the floor. Wood floats. I think somebody learned that in the middle of a dinner.', worth: '2 pounds', note: 'Will not be moved.' },
  { id: 'k_dome', name: 'A silver dome', say: 'A silver dome in the middle of the table, shut tight. Twelve thin wires run from it to the twelve places.', worth: '18 pounds', note: 'Particular about company.' },
  { id: 'k_case', name: 'The Gravy Navigation', say: 'A glass case with a sea of its own, which is really the same sea. A gravy boat sails in it, from quay to quay. A sign says "Please pass the gravy."', worth: '120 pounds', note: 'It would be quicker to ask.' },
  { id: 'k_light', name: 'A lighthouse that grinds pepper', say: 'A pepper mill, dressed up as a lighthouse. It marks the bay, at the right end of the case.', worth: '9 shillings', note: 'Visible from three plates away.' },
  { id: 'k_pans', name: 'Seven copper pans', say: 'Seven copper pans on chains, each a foot higher than the last. There are three sizes. The water has left a line on every one of them.', worth: '7 pounds', note: 'A pound each, and in tune.' },
  { id: 'k_larder', name: 'A larder with an ear', say: 'An iron door without a handle. It has a brass ear, a row of small round holes, and an enamel sign: "The Supper Call."', worth: '35 pounds', note: 'A good listener.' },
  { id: 'k_bell', name: 'A dumbwaiter for deep water', say: 'A dumbwaiter made of glass and brass, open at the bottom like a diving bell. It keeps its air, and so it floats. There is a candle in it.', worth: '90 pounds', note: 'For serving a cellar that drowned.' },
  { id: 'k_cellar', name: 'A cellar, out of reach', say: 'The shaft goes down to a cellar that has never been dry. There is a jar down there, held to its shelf with a great lump of wax.', worth: 'By the bottle', note: 'Wet, except for one jar.' },
  { id: 'k_lead', name: 'A lead fish', say: 'A fish made of lead, with a ring in its back. It is the only fish I know of that cannot swim.', worth: '1 shilling', note: 'A shilling, by weight.' },
  { id: 'k_range', name: 'An iron range', say: 'An iron range, built into the chimney. The fire box is just above the first foot of water, so the cook was a brave woman.', worth: '28 pounds', note: 'Prefers low tide.' },
  { id: 'k_pot', name: 'The big copper pot', say: 'A copper pot that would feed a ship. It hangs on a chain from a rail that runs over to the range. I tried to lift it. We do not need to discuss that.', worth: '11 pounds', note: 'Not lifted by me.' },
  { id: 'k_hand', name: 'The Hand', say: 'A brass arm on the wall, with a white cuff. A sign says "The Hand. Under-cook. Do not shake." His fingers are curled, the way a cook holds a ladle.', worth: 'His weight in soup', note: 'Out of work. Good references.' },
  { id: 'k_recipe', name: 'A recipe', say: '', worth: 'Nothing of value', note: 'Somebody thought hard about a guest who never came.' },
  { id: 'k_icebox', name: 'An ice box', say: 'Seven winters of cold, neatly kept. There is one egg inside, and the label on it says "Not yet."', worth: '5 pounds', note: 'I shut the door quietly.' },
  { id: 'k_dish', name: 'A cat\'s dish', say: 'A cat\'s dish. It has been everywhere in here that the water has. It says "TUESDAY" on the side. I cannot tell whether that is the day or the cat.', worth: 'Nothing of value', note: 'Licked clean. Recently, I think.' },
  { id: 'k_apron', name: 'An apron on a nail', say: 'The cook\'s apron, folded over a nail. One pocket holds a spoon. The other holds a second spoon, in case.', worth: 'Nothing of value', note: 'Two spoons. She was ready.' },
  { id: 'k_lamps', name: 'Three ship\'s lamps', say: 'Three ship\'s lamps, sealed against the wet. They came on when I came in, and nobody has explained that.', worth: '4 pounds', note: 'They seem to know me.' },
  { id: 'k_soup', name: 'A bowl of soup', say: '', worth: 'Nothing of value', note: 'It was for somebody. That was the whole of it.' },
];
export const KITCHEN: Book = { name: 'The Kitchen Below the Tide', lots: LOTS, steps: STEPS, done: 'The kitchen has nothing more to ask of you. It would like you to stay for supper.', next: onward, papers: [{ name: 'The cook’s note about the seats', read: (s) => s.kitchen.paper, text: SEATNOTE, hand: true }, { name: 'The recipe', read: (s) => s.lots.includes('k_recipe'), text: RECIPE }] };
