/** The Conservatory of Four Winters: what is remembered, what can be carried, its hints and its ledger entries. */
import { climbable, grow, inHand, lily, unlocks, warm, type Buried, type Caps, type Lily, type Year } from '../puzzles/winters.ts';
import { onward, type Book, type Lot, type Step } from './book.ts';
import { emberAway, hung } from './hall.ts';
import type { State } from './state.ts';

/** `springpane` hangs in the hall later; keep its name */
export const CONSERVATORY_ITEMS = ['beans', 'pole', 'can', 'fullcan', 'budcaps', 'bulb', 'putty', 'springpane'] as const;
export type ConservatoryItem = (typeof CONSERVATORY_ITEMS)[number];
export interface ConservatoryState {
  /** you have been here */
  seen: boolean;
  /** the pane has been taken: the room is solved */
  pane: boolean;
  /** the winter you are in: 0 is seven years ago, 3 is tonight */
  year: Year;
  /** the winter clock has been wound, and the doors are awake */
  wound: boolean;
  /** the packet of beans has been taken; `sown` = the winter they were sown in, or -1 */
  beans: boolean;
  sown: number;
  /** the pole: -2 lies where it fell, -1 in your hand, else the winter it was set in the bed */
  pole: number;
  /** the birdcage has been opened: the almanac is yours */
  cage: boolean;
  can: boolean;
  /** there is water in the can */
  water: boolean;
  /** the winter the stone acorn was filled in, or -1: in time for the hard one */
  acorn: number;
  /** the tin of bud caps has been taken */
  caps: boolean;
  /** the places on the tree whose buds were capped, winter by winter */
  tree: Caps;
  lock: boolean;
  /** the bulb: 0 behind the lock, 1 in your pocket, 2 in the earth */
  bulb: 0 | 1 | 2;
  ember: Buried;
  /** the bed was watered in the second winter */
  wet: boolean;
  putty: boolean;
  /** the winter the end of the rain pipe was stopped up in, or -1 */
  plug: number;
  /** the chain from the weathercock hangs on the pole */
  chain: boolean;
  bloom: boolean;
}
export const freshConservatory = (): ConservatoryState => ({
  seen: false, pane: false, year: 3, wound: false, beans: false, sown: -1, pole: -2, cage: false, can: false, water: false, acorn: -1, caps: false, tree: [[], [], []], lock: false, bulb: 0,
  ember: [0, 0, 0, 0], wet: false, putty: false, plug: -1, chain: false, bloom: false,
});
export const lilyIn = (c: ConservatoryState, y: Year): Lily | null => lily({ bulb: c.bulb === 2, ember: c.ember, wet: c.wet, snow: c.plug >= 0, bloom: c.bloom }, y);
/** Makes sound whatever was stored. */
export function repairConservatory(raw: unknown): ConservatoryState {
  const s = freshConservatory(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ConservatoryState>;
  for (const k of ['seen', 'pane', 'wound', 'beans', 'cage', 'can', 'water', 'caps', 'lock', 'wet', 'putty', 'chain', 'bloom'] as const) s[k] = r[k] === true;
  const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : or);
  s.year = s.wound ? (whole(r.year, 0, 3, 3) as Year) : 3;
  s.sown = s.beans ? whole(r.sown, -1, 3, -1) : -1; s.pole = whole(r.pole, -2, 3, -2); s.bulb = whole(r.bulb, 0, 2, 0) as 0 | 1 | 2; s.acorn = whole(r.acorn, -1, 1, -1); s.plug = whole(r.plug, -1, 1, -1);
  if (Array.isArray(r.tree)) for (let y = 0; y < 3; y++) { const l = r.tree[y]; if (Array.isArray(l)) s.tree[y] = grow(s.tree)[y].map((b) => b.x).filter((x) => l.includes(x)); }
  if (Array.isArray(r.ember)) { let on = false; for (let y = 0; y < 4; y++) { const v = r.ember[y]; if ((v === 1 && !on) || (v === -1 && on)) { s.ember[y] = v; on = v > 0; } } }
  // what comes later needs what comes before
  if (s.bloom || s.pane) { s.bloom = s.chain = s.putty = s.wet = s.can = true; s.plug = Math.max(0, s.plug); s.bulb = 2; if (!warm(s.ember, 0) || warm(s.ember, 2)) s.ember = [1, -1, 0, 0]; }
  if (s.bulb) s.lock = true;
  if (s.lock) { s.caps = true; if (!unlocks(s.tree)) s.tree = [[0], [-4, 4], [4]]; }
  if (s.caps) s.acorn = Math.max(0, s.acorn);
  if (s.acorn >= 0 || s.water) s.can = true;
  if (s.chain) { s.cage = true; s.plug = Math.max(0, s.plug); }
  if (s.cage && !climbable(s.sown, s.pole, 3)) { s.beans = true; s.sown = 0; s.pole = 1; }
  if (s.plug >= 0) s.putty = true;
  if (s.can || s.beans || s.putty || s.pole > -2 || s.cage) s.wound = true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export function carriedConservatory(s: State): Partial<Record<ConservatoryItem | 'ember', boolean>> {
  const c = s.conservatory;
  return {
    springpane: c.pane && !hung(s, 'spring'), beans: c.beans && c.sown < 0, pole: c.pole === -1, can: c.can && !c.water && !c.bloom, fullcan: c.can && c.water && !c.bloom, budcaps: c.caps && !c.lock, bulb: c.bulb === 1, putty: c.putty && c.plug < 0,
    // the ember may lie in the bed, and then it is nowhere else
    ...(inHand(c.ember) || c.bloom ? {} : { ember: false }),
  };
}

const C = (f: (c: ConservatoryState, s: State) => boolean) => (s: State) => f(s.conservatory, s);
/** The first open step is the one the butler talks about. */
const STEPS: Step[] = [
  { id: 'cv-wind', open: C((c) => !c.wound), lines: [
    'Four doors, and none of them awake. This room runs on clockwork, like the rest of us.',
    'There is a brass dial on the stone rim of the bed, with a square shaft in the middle.',
    'Pick the winding key, then tap the brass dial on the rim of the bed.'] },
  { id: 'cv-sow', about: 'vine', can: C((c) => c.wound), open: C((c) => c.sown < 0), lines: [
    'Something is hanging in the top of the roof, and there is no ladder in the house. Madam never bought what she could grow.',
    'In the first winter there is a packet of beans on the potting bench. Read what it says. Beans take their time.',
    'Go through the door marked First Winter, take the beans from the bench, and sow them in the round bed there.'] },
  { id: 'cv-pole', about: 'vine', can: C((c) => c.wound), open: C((c) => c.pole === -2 && !c.cage), lines: [
    'Look in on the beans a winter later. They are looking for something.',
    'They want something tall to climb. In the last winter, a long iron bar has come down from the roof.',
    'Go to Last Winter and pick up the iron bar from the floor at the left. What you carry may go back with you.'] },
  { id: 'cv-stake', about: 'vine', can: C((c) => c.wound), open: C((c) => !climbable(c.sown, c.pole, 3)), lines: [
    'A bean decides early what to do with its life.',
    'The shoot is only looking for a hold in the winter after it was sown. A pole that arrives later is only a pole. And it takes three winters to turn a stem into wood.',
    'The beans must be sown in First Winter, and the iron bar must stand in the bed in First or Second Winter. Tap the bed with the bar.'] },
  { id: 'cv-climb', about: 'vine', can: C((c) => c.wound), open: C((c) => !c.cage), lines: [
    'Seven years of growing. It would be rude not to use it.',
    'Tonight the stem is as thick as a ladder. It goes all the way up.',
    'In This Winter, tap the vine to climb it, and then tap the birdcage.'] },
  { id: 'cv-can', about: 'tree', can: C((c) => c.wound), open: C((c) => !c.can), lines: [
    'There are two clay pots by the faucet. Compare them in the last winter. Only one of them had been left with water in it.',
    'The last winter was a hard one, and water that freezes needs more room than it had. The stone acorn has a small hole in the top. To fill it, you will want something to carry water in.',
    'In First Winter, take the watering can that stands under the lion.'] },
  { id: 'cv-acorn', about: 'tree', can: C((c) => c.wound), open: C((c) => c.acorn < 0), lines: [
    'The note on the bench says not to water the acorn. Madam never forbade a thing that did nothing.',
    'Something rattles in the stone acorn, and nobody has a hammer. The hard winter could do it, if there were water in the acorn by then.',
    'In First Winter, fill the can at the lion’s mouth. Then pour it into the stone acorn, in First or Second Winter.'] },
  { id: 'cv-caps', about: 'tree', can: C((c) => c.wound), open: C((c) => !c.caps), lines: [
    'The hard winter has been through here. I would look at the acorn again.',
    'It split. In the last winter it is still frozen shut around what is inside. Tonight it has thawed.',
    'In This Winter, take the small tin that lies in the broken acorn.'] },
  { id: 'cv-lock', about: 'tree', can: C((c) => c.wound), open: C((c) => !c.lock), lines: [
    'Watch the tree on the wall through all four winters before you touch it. It has two kinds of buds, and each kind has a habit.',
    'A thin bud grows straight up and turns into a fat one. A fat bud forks, thin to the left and fat to the right. A bud that sleeps under a cap does what the other kind would do. The plates at the top show where a pear or a leaf must arrive. Start there and work down to the first winter.',
    'In First Winter, cap the only bud. In Second Winter, cap both buds. In Last Winter, cap only the bud farthest to the right. Take off every other cap, and then look at the lock in This Winter.'] },
  { id: 'cv-bulb', about: 'tree', open: C((c) => c.bulb === 0), lines: [
    'The Patient Lock has opened. I never thought I would see that. In a manner of speaking.',
    'There is something in the round cupboard above the tree.',
    'Tap the bulb behind the open lock to take it.'] },
  { id: 'cv-plant', about: 'lily', can: C((c) => c.bulb === 1), open: C((c) => c.bulb < 2), lines: [
    'The lily has a tag. Madam wrote very exact tags.',
    'It takes four winters, so it has to begin in the first one.',
    'In First Winter, tap the round bed with the bulb.'] },
  { id: 'cv-warm', about: 'lily', open: C((c) => c.bulb < 2 || !warm(c.ember, 0)), lines: [
    'The tag asks for a warm bed first. The lamps do what they can, but the earth in there is cold.',
    'You carry something that has never gone out. It would not mind being buried for a while.',
    'In First Winter, tap the round bed with the bottled ember. You will get it back.'],
    last: (s) => { const away = warm(s.conservatory.ember, 0) ? null : emberAway(s); return away && `${away} Then go to First Winter, and tap the round bed with it. You will get it back.`; } },
  { id: 'cv-wet', about: 'lily', can: C((c) => c.can), open: C((c) => !c.wet), lines: [
    'After the warm bed, a wet one. See how the lily is doing in its second winter.',
    'Water does not stay in a bed with a fire under it. The ember has done its work after one winter.',
    'In Second Winter, tap the glow in the earth to dig up the ember. Then tap the bed with the full watering can.'] },
  { id: 'cv-hard', about: 'lily', open: C((c) => c.plug < 0 || warm(c.ember, 2)), lines: [
    'After the wet bed, a hard one. In the last winter it snowed on everything except the lily.',
    'The roof above the bed is whole. You have seen what freezing water does to a thing that cannot get rid of it. All the water from that roof leaves by one pipe, next to the lion.',
    'Take the putty from the bench in First Winter. Stop up the end of the rain pipe with it, in First or Second Winter. And make sure that the ember is not left in the bed.'] },
  { id: 'cv-chain', about: 'lily', can: C((c) => climbable(c.sown, c.pole, 3)), open: C((c) => !c.chain), lines: [
    'Last of all, a shock. There is a good deal of that about tonight, above the roof.',
    'The weathercock on the roof draws the lightning, and there is an iron pole standing in the bed. Something ought to join them.',
    'In This Winter, climb the vine. A chain hangs from the weathercock through the broken glass. Tap it to hook it onto the pole.'] },
  { id: 'cv-bloom', about: 'lily', open: C((c) => !c.bloom), lines: [
    'Everything is ready. I would stand back a little.',
    'It should happen tonight, and it should happen in the bed.',
    'Go to This Winter and look at the round bed.'] },
  { id: 'cv-pane', about: 'lily', open: C((c) => !c.pane), lines: [
    'Oh. Oh, look at that. I beg your pardon. You were asking?',
    'The flower is holding something out to you.',
    'Tap the pane of green glass in the heart of the flower.'] },
];
const LOTS: Lot[] = [
  { id: 'cv-doors', name: 'Four glass doors', say: 'Four glass doors in a room that stands by itself in a garden. The plates over them say "First Winter," "Second Winter," "Last Winter" and "This Winter."', worth: '40 pounds each, or 40 pounds', note: 'It may be one door.' },
  { id: 'cv-clock', name: 'A winter clock', say: 'A brass dial with four marks instead of twelve, and a square shaft in the middle. It runs once around in seven years.', worth: '95 pounds', note: 'Slow, but not wrong.' },
  { id: 'cv-bed', name: 'A round bed of earth', say: 'One round bed of earth in the middle of the room. Everything else in here was put there. This was left open.', worth: 'Nothing of value', note: 'Earth. Good earth, I am told.' },
  { id: 'cv-label', name: 'A plant label', say: 'An old wooden label: "Lily. Four winters. Planted by me." It is my handwriting, and I have never planted anything.', worth: 'Nothing of value', note: 'Mine. I would like to know when.' },
  { id: 'cv-cup', name: 'A cup of tea', say: 'A cup of tea, half full and still warm. She has only just put it down.', worth: 'Nothing of value', note: 'Still warm. I left it where it was.' },
  { id: 'cv-note', name: 'A note on the bench', say: 'A note in green ink: "Back in a minute. Do not water the acorn. O."', worth: 'Nothing of value', note: 'It has been longer than a minute.' },
  { id: 'cv-bench', name: 'A potting bench', say: 'A potting bench. It has been used every day and wiped down every evening, until one evening.', worth: '3 pounds', note: 'Earth in every drawer.' },
  { id: 'cv-gloves', name: 'A pair of small gloves', say: 'Gardening gloves on a nail, brand new, with "For later" on the tag. They would fit me. They would fit over the ones I have on.', worth: '1 shilling', note: 'Never worn. Bought for somebody.' },
  { id: 'cv-lock', name: 'The Patient Lock', say: 'A small round iron door, shut, with a tree growing up to it. The plate says "The Patient Lock. It cannot be picked, only grown. Allow three winters."', worth: '200 pounds', note: 'Burglars hate gardening.' },
  { id: 'cv-lion', name: 'A lion with a faucet in it', say: 'A lead lion with a faucet in his mouth, above a stone basin. He looks as if he had meant to say something first.', worth: '16 pounds', note: 'Housebroken.' },
  { id: 'cv-acorn', name: 'A stone acorn', say: 'An acorn of solid stone, as big as a head. It is not quite solid: there is a small hole in the top, and something rattles inside.', worth: 'To be decided', note: 'A hard nut.' },
  { id: 'cv-pots', name: 'Two clay pots', say: 'Two clay pots, a twin pair. One was left standing the right way up and is full of water. The other was turned over to dry.', worth: '4 pence', note: 'Twins, but only for a while.' },
  { id: 'cv-pipe', name: 'A rain pipe', say: 'A copper pipe comes down from the gutter at the very top of the roof and ends above the basin. It is the only way out for all that water.', worth: '2 pounds, as copper', note: 'Carries the roof’s opinions down to the basin.' },
  { id: 'cv-stove', name: 'Four lit lamps', say: 'Four globes of milk glass, all of them lit. Somebody meant to come straight back.', worth: '20 pounds', note: 'Lit for company.' },
  { id: 'cv-cage', name: 'A birdcage', say: 'An empty birdcage hangs in the very top of the roof. Something in it glints. It is far out of reach.', worth: '7 pounds', note: 'Never held a bird. Held a book.' },
  { id: 'cv-almanac', name: 'A brass almanac', say: 'A brass almanac with four pages. The room is on all of them.', worth: 'Four winters', note: 'Turns pages. Turns everything.' },
  { id: 'cv-pole', name: 'An iron glazing bar', say: 'A long iron bar. The snow on the roof has pushed it out of its place, and nobody has put it back.', worth: '9 pence, as iron', note: 'Longer than the room it came from.' },
  { id: 'cv-statue', name: 'A stone lady', say: 'A lady in stone. She has her back to the room and her hands around something. The base says "Patience."', worth: '65 pounds', note: 'Turns around if you wait. I have seen it. I had help.' },
  { id: 'cv-snail', name: 'A snail', say: 'A snail on the outside of a windowpane, on its way up. It gives the impression of being late.', worth: 'Nothing of value', note: 'Has somewhere to be.' },
  { id: 'cv-garden', name: 'A garden in the dark', say: 'A garden, a wall, and no other houses. I came in here from a hallway, indoors.', worth: 'Not included', note: 'I did not ask.' },
  { id: 'cv-beans', name: 'A packet of ladder beans', say: 'The packet says: "Ladder Beans. A shoot in one winter, a stem in two, a ladder in three. They will climb anything, provided it is there when they look."', worth: 'Two pence', note: 'Cheaper than a ladder.' },
  { id: 'cv-lily', name: 'A four-winter lily', say: 'A lily as wide as a cartwheel, seven years in the making. I have been standing here for some time.', worth: 'Nothing of value', note: 'I looked for a number. There is no number.' },
];
const MINDS: Record<string, string> = { dome: 'vine', lock: 'tree', niche: 'tree', lion: 'tree', acorn: 'tree', spout: 'lily', lily: 'lily', heart: 'lily' };
export const CONSERVATORY: Book = { name: 'The Conservatory of Four Winters', lots: LOTS, steps: STEPS, minds: (spot, s) => (spot === 'bed' ? (s.conservatory.bulb ? 'lily' : 'vine') : MINDS[spot]), done: 'Everything in here has grown as far as it is going to tonight.', next: onward };
