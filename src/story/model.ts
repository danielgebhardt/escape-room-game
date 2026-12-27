/** The Model Room: what is remembered, what can be carried, its hints and its ledger entries. */
import { HOME, LAMPED, NOOKS, plan, WAYS, type Inch, type Nook } from '../puzzles/inch.ts';
import { aim, content, FIGURES, STARS, type Figure, type Stand } from '../puzzles/watchers.ts';
import { onward, type Book, type Lot, type Step } from './book.ts';
import type { State } from './state.ts';

/** `stairkey` opens the gate at the end of the hall later; keep its name */
export const MODEL_ITEMS = ['cupkey', 'thimble', 'admiral', 'baker', 'clerk', 'tinydancer', 'dancer', 'empress', 'dolllamp1', 'dolllamp2', 'inchcheese', 'tinykey', 'stairkey'] as const;
export type ModelItem = (typeof MODEL_ITEMS)[number];
/** where a thing is besides an hour of the ring: `AWAY` = where it was found, `HAND` = carried, `LAMP` = over the lamp */
export const AWAY = -3, HAND = -1, LAMP = -2;
export interface ModelState {
  /** you have been here */
  seen: boolean;
  /** the stair key has been taken, at its right size: the room is solved */
  key: boolean;
  /** the model has been wound and stands open, and so does the roof */
  wound: boolean;
  /** the wardrobe has been pushed aside */
  moved: boolean;
  /** the great key: 0 on its hooks, 1 in your pocket at its right size, 2 used on the cupboard */
  cup: number;
  /** the three figures have been taken out of the cupboard */
  box: boolean;
  /** where each figure is: an hour of the ring, in your hand, or still where it was */
  at: Record<Figure, number>;
  /** the dancer is still a size too small */
  small: boolean;
  /** the thimble: an hour of the ring, in your hand, or over the lamp */
  thimble: number;
  /** all five were content, and the box with the eye has opened */
  eye: boolean;
  /** what lay in it has been taken */
  tin: boolean;
  /** the two doll's lamps: a room of the model, or null while carried */
  lamps: [Nook | null, Nook | null];
  /** the cheese lies on the dish */
  cheese: boolean;
  inch: Inch;
  /** she has come to dinner, and stays */
  dined: boolean;
  /** the stair key: 0 round her neck, 1 in your hand and tiny, 2 set down in the model, so that it lies here at its right size */
  tiny: number;
  /** the hour it lies at then */
  lie: number;
  /** the note from the firm: 0 not sent, 1 waiting in the tube, 2 read */
  mail: number;
}
export const EMPRESS0 = 2, THIMBLE0 = 8;
export const freshModel = (): ModelState => ({
  seen: false, key: false, wound: false, moved: false, cup: 0, box: false, at: { admiral: AWAY, baker: AWAY, clerk: AWAY, dancer: AWAY, empress: EMPRESS0 }, small: true, thimble: THIMBLE0,
  eye: false, tin: false, lamps: [null, null], cheese: false, inch: { ...HOME }, dined: false, tiny: 0, lie: STARS[0], mail: 0,
});
/** the figures that stand on the ring at their full size, and so can see and be seen */
export const standing = (m: ModelState): Stand => Object.fromEntries(FIGURES.filter((f) => m.at[f] >= 0 && !(f === 'dancer' && m.small)).map((f) => [f, m.at[f]]));
export const dark = (m: ModelState) => m.thimble === LAMP;
export const lit = (m: ModelState) => (r: Nook) => (r === 'attic' ? !dark(m) : m.lamps.includes(r));
/** what stands on a star */
export function on(m: ModelState, hour: number): Figure | 'thimble' | 'key' | null {
  return FIGURES.find((f) => m.at[f] === hour) ?? (m.thimble === hour ? 'thimble' : m.tiny === 2 && !m.key && m.lie === hour ? 'key' : null);
}
export const free = (m: ModelState) => STARS.filter((h) => !on(m, h));

const step = (v: unknown, most: number) => (Number.isInteger(v) ? Math.max(0, Math.min(most, v as number)) : 0);
/** Makes sound whatever was stored. */
export function repairModel(raw: unknown): ModelState {
  const s = freshModel(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ModelState>;
  for (const k of ['seen', 'key', 'wound', 'moved', 'box', 'small', 'eye', 'tin', 'cheese', 'dined'] as const) s[k] = r[k] === undefined ? s[k] : r[k] === true;
  s.cup = step(r.cup, 2); s.tiny = step(r.tiny, 2); s.mail = step(r.mail, 2);
  // what comes later needs what comes before
  if (s.key) s.dined = true;
  if (!s.dined) s.tiny = 0;
  if (s.dined) s.cheese = true;
  if (s.cheese) s.tin = true;
  if (s.tin) s.eye = true;
  if (s.eye) s.box = true;
  if (s.box) s.cup = 2;
  if (s.cup === 2) s.moved = true;
  if (s.moved || s.cup) s.wound = true;
  const taken = new Set<number>(), place = (v: unknown, or: number) => { const h = STARS.includes(v as number) && !taken.has(v as number) ? (v as number) : or; if (h >= 0) taken.add(h); return h; };
  const at = (r.at && typeof r.at === 'object' ? r.at : {}) as Partial<Record<Figure, unknown>>;
  if (!s.wound) { s.small = true; s.at.empress = place(EMPRESS0, HAND); s.thimble = place(THIMBLE0, HAND); } else {
    for (const f of ['admiral', 'baker', 'clerk'] as const) s.at[f] = s.box ? place(at[f], HAND) : AWAY;
    s.at.empress = place(at.empress, at.empress === undefined ? place(EMPRESS0, HAND) : HAND);
    s.at.dancer = at.dancer === HAND ? HAND : place(at.dancer, s.small ? AWAY : HAND);
    s.thimble = r.thimble === LAMP ? LAMP : place(r.thimble, r.thimble === undefined ? place(THIMBLE0, HAND) : HAND);
  }
  // once they are content they stay where they are
  if (s.eye && !content(standing(s))) { s.small = false; Object.assign(s.at, ANSWER); if (s.thimble >= 0 && Object.values(ANSWER).includes(s.thimble)) s.thimble = HAND; }
  s.lie = STARS.includes(r.lie as number) ? (r.lie as number) : STARS[0];
  if (s.tiny === 2 && (FIGURES.some((f) => s.at[f] === s.lie) || s.thimble === s.lie)) s.lie = STARS.find((h) => !FIGURES.some((f) => s.at[f] === h) && s.thimble !== h) ?? s.lie;
  if (s.tin && Array.isArray(r.lamps)) { const l = r.lamps.map((x) => (LAMPED.includes(x as Nook) ? (x as Nook) : null)); s.lamps = [l[0] ?? null, l[1] === l[0] ? null : (l[1] ?? null)]; }
  const i = r.inch as Partial<Inch> | undefined;
  if (i && NOOKS.includes(i.at as Nook) && i.at !== 'attic' && WAYS[i.at as Nook].includes(i.from as Nook)) s.inch = { at: i.at as Nook, from: i.from as Nook };
  if (s.dined) s.inch = { at: 'attic', from: 'hall' };
  return s;
}
/** one way in which all five are content */
export const ANSWER: Record<Figure, number> = { admiral: 8, baker: 3, clerk: 5, dancer: 7, empress: 9 };
void aim;
/** What of this room's things is in your pockets, going by what has happened. They stay here when you leave; only the stair key goes with you. */
export function carriedModel(s: State): Partial<Record<ModelItem, boolean>> {
  const m = s.model, here = s.at === 'model';
  if (!here) return { stairkey: m.key };
  return {
    cupkey: m.cup === 1, thimble: m.thimble === HAND, admiral: m.at.admiral === HAND, baker: m.at.baker === HAND, clerk: m.at.clerk === HAND, empress: m.at.empress === HAND,
    dancer: m.at.dancer === HAND && !m.small, tinydancer: m.at.dancer === HAND && m.small, dolllamp1: m.tin && !m.lamps[0], dolllamp2: m.tin && !m.lamps[1], inchcheese: m.tin && !m.cheese,
    tinykey: m.tiny === 1 && !m.key, stairkey: m.key,
  };
}

const LOTS: Lot[] = [
  { id: 'mhouse', name: 'A model of the house', say: 'A model of the house I am standing in, down to the doorknobs. There is a square shaft in its base, and the front is shut.', worth: 'One house, less eleven twelfths', note: 'Exact. I looked for a mistake and found myself out of time.' },
  { id: 'mplan', name: 'A plan of the house', say: '"Scale: one inch to the foot." Somebody has added in pencil: "See also: Inch, who is not to scale."', worth: '3 pounds', note: 'Twelve to one, in my favor.' },
  { id: 'mroof', name: 'A roof that opens', say: 'It is raining outside the window. It is not raining through the roof. I am going to look at the furniture now.', worth: 'Not included', note: 'There is a room up there. It looks familiar.' },
  { id: 'mmodel', name: 'A model of the model', say: 'In the Model Room of the model there is a model of the model. It is about as big as a tooth. I did not look inside, in case it went on.', worth: 'A twelfth of the above', note: 'Went on.' },
  { id: 'mwardrobe', name: 'A wardrobe', say: 'An oak wardrobe that weighs more than a horse. The boards in front of it are scraped, so somebody used to move it.', worth: '18 pounds', note: 'Not to be moved by one person of ordinary size.' },
  { id: 'mgloves', name: 'Six pairs of gray gloves', say: 'The wardrobe is empty except for six pairs of gray gloves. They are my size, and all of them are worn through at the wrist.', worth: 'Nothing of value', note: 'I am wearing the seventh.' },
  { id: 'mkeybig', name: 'A key as tall as a child', say: 'An iron key more than three feet long, hung on two hooks. I cannot lift it, and I do not want to meet the door.', worth: '1 pound, as iron', note: 'Belongs to somebody bigger.' },
  { id: 'mbucket', name: 'A brass bucket', say: 'A brass bucket, covered all over in small round dents. It has no handle, which makes it a poor bucket.', worth: '5 shillings', note: 'Too well made for a bucket.' },
  { id: 'mempress', name: 'A wooden empress', say: 'A painted wooden lady nearly as tall as I am. There are lamps behind her eyes, and she is looking past me.', worth: '40 pounds', note: 'Wants something. Does not say what.' },
  { id: 'maudience', name: 'The Audience', say: 'Five painted people with lamps behind their eyes. Each of them can only look one way. They remind me of families I have worked for.', worth: 'Nothing of value', note: 'Unless somebody is looking at them.' },
  { id: 'mshelf', name: 'A shelf of toys', say: 'A shelf of toys, a good two feet above my reach. Whoever put them there did not want them played with, or was very tall.', worth: '6 shillings', note: 'I can see them. That is all I can do to them.' },
  { id: 'mhole', name: 'A hole in the wall', say: 'A low round hole in the paneling, as high as my waist. The edge has been gnawed. I am trying to think of a small explanation.', worth: 'Nothing of value', note: 'Something comes and goes.' },
  { id: 'mdish', name: 'A dish for Inch', say: 'A dish on the floor with a name painted on it: INCH. I measured the dish. It is two feet across.', worth: '2 shillings', note: 'Clean. Licked, in fact.' },
  { id: 'minch', name: 'Inch', say: 'There is a mouse living in the model. That is not a toy mouse. That is a mouse, and she has something on a ribbon round her neck.', worth: 'Not for sale', note: 'Pays no rent. Nobody has asked.' },
  { id: 'mbench', name: 'A workbench', say: 'Tweezers, a watchmaker\'s glass, a paintbrush with one hair. She made the whole house here, and then she made the house the bench is in.', worth: '22 pounds', note: 'Everything put back where it belongs.' },
  { id: 'mstool', name: 'A stool', say: 'A stool at the workbench, set exactly to my height. I tried to lower it, to be fair to other people. It would not go.', worth: '4 shillings', note: 'Fits. Things here do.' },
  { id: 'mbox', name: 'A box with an eye', say: 'A brass box with a closed eye for a lid. The label says "Opens when it is looked at properly." I looked at it properly. It did not open.', worth: '35 pounds', note: 'It has high standards.' },
  { id: 'mlamp', name: 'A tall lamp', say: 'The lamp has no valve and no wick, and the flame is well above my reach. Putting it out would take a very large snuffer.', worth: '9 pounds', note: 'Burns day and night. Mostly night.' },
  { id: 'mwindow', name: 'A round window', say: 'A round window, the storm, and the moon. The model has the same window. Its storm is smaller, but it is trying just as hard.', worth: 'Not included', note: 'Two storms for the price of one.' },
  { id: 'mreceiving', name: 'The Receiving Room, small', say: 'The Receiving Room, no bigger than a hat box. The little coat rail has six scratches on it. I needed the glass to see them.', worth: '8 pounds', note: 'Still six.' },
  { id: 'mhall', name: 'The hall, small', say: 'The hall, with a different day in every window. At the far end there is a little gate with a little stair behind it. The keyhole is no bigger than the dot on an i.', worth: '9 pounds', note: 'Weather included.' },
  { id: 'mkitchen', name: 'The kitchen, small', say: 'The kitchen, with seven copper pans I could wear as thimbles. The sea in the window is a painted one. I tapped on it to make sure.', worth: '8 pounds', note: 'Crumbs on the floor. Fresh ones.' },
  { id: 'mconservatory', name: 'The conservatory, small', say: 'The conservatory, all glass and wire. The leaves are cut from paper, and somebody has painted a caterpillar bite into one of them.', worth: '11 pounds', note: 'For one bite. She must have been pleased with it.' },
];
const ROOM: Record<Nook, string> = { kitchen: 'the kitchen', receiving: 'the Receiving Room', hall: 'the hall', conservatory: 'the conservatory', attic: 'the attic' };
/** what to do with the lamps from here on, whatever has been tried with them before */
function way(m: ModelState): string | null {
  const l = plan(m.inch, m.lamps); if (!l) return null;
  return [`She is in ${ROOM[m.inch.at]} now, so do this in order, and let her run each time.`, ...l.map((q) => (q.from && q.to ? `Move the lamp from ${ROOM[q.from]} to ${ROOM[q.to]}.` : q.to ? `Put a lamp in ${ROOM[q.to]}.` : `Take the lamp out of ${ROOM[q.from!]}.`))].join(' ');
}
const STEPS: Step[] = [
  { id: 'mwind', open: (s) => !s.model.wound, lines: [
    'Madam built the model as she built everything else. It wants winding.',
    'There is a square shaft in the base of the model, at the front.',
    'Walk over to the model. Pick the winding key, then tap the square shaft in its base.'] },
  { id: 'mmove', open: (s) => !s.model.moved, lines: [
    'You have looked at the wardrobe, and it is too heavy for you. It is not too heavy for everybody.',
    'The model is exact. That includes the wardrobe in its attic, which weighs about as much as a matchbox.',
    'Tap the attic of the model to lean over it, then tap the little wardrobe there.'] },
  { id: 'mkeydown', open: (s) => s.model.cup === 0, lines: [
    'There is a cupboard behind the wardrobe, and it is locked. You have seen a key in this room.',
    'The key on the wall is twelve times too big. In the model it is twelve times smaller than that.',
    'Lean over the attic of the model, and take the key from its hooks there.'] },
  { id: 'mcupboard', open: (s) => s.model.cup === 1, lines: [
    'You are holding a key of a sensible size at last.',
    'The cupboard where the wardrobe used to stand has a keyhole of a sensible size.',
    'Pick the iron key, then tap the cupboard in the wall.'] },
  { id: 'mfigures', open: (s) => !s.model.box, lines: [
    'The cupboard is open, and it is not empty.',
    'There are three painted figures in the cupboard.',
    'Tap the figures in the cupboard to take them.'] },
  { id: 'mdancer', open: (s) => !s.model.eye && s.model.at.dancer === AWAY, lines: [
    'The Audience has five members. You have met four of them.',
    'The fifth is on the high shelf, among the toys. You cannot reach that shelf. You have a second shelf, however.',
    'Lean over the attic of the model, and take the dancer from the little shelf on its wall.'] },
  { id: 'mgrow', open: (s) => !s.model.eye && s.model.small, lines: [
    'The dancer has come down in the world. What you take out of the model is small. What you put into it is not.',
    'Set her down in the attic of the model, and then look for her in this room.',
    'Pick the tiny dancer and tap a free star on the floor of the little attic. Step back, and take her from the same star in this room. She is now the size of the others.'] },
  { id: 'maudience', open: (s) => !s.model.eye, lines: [
    'Each of the five can only look one way, however you place them. Set one down on a few stars, and watch where the light of the eyes goes.',
    'The stars stand on a ring of twelve hours. The admiral always looks one hour on, as a clock goes. The baker looks two hours on and the clerk three. The empress looks two hours back, and the dancer four. Everybody must be looked at by one other, and by no more than one.',
    'The table with the model is at twelve o\'clock. Put the baker at three, the clerk at five, the dancer at seven, the admiral at eight and the empress at nine. If the brass bucket is in the way, take the thimble off its star.'] },
  { id: 'mtin', open: (s) => !s.model.tin, lines: [
    'They have all turned to look at the same thing. I would do likewise.',
    'The box with the eye, on the workbench, has been looked at properly at last.',
    'Tap the open box on the workbench to take what is in it.'] },
  { id: 'mcheese', open: (s) => !s.model.cheese, lines: [
    'The tin is addressed to somebody. She has a dish with her name on it.',
    'The big dish by the hole in the wall is Inch\'s. The cheese is a crumb beside it. You know what to do about things that are too small.',
    'Lean over the attic of the model, pick the cheese, and tap the little dish there.'] },
  { id: 'mdark', open: (s) => !s.model.dined && !dark(s.model), lines: [
    'Inch does not care for light. This room is full of it.',
    'The tall lamp would need a very large snuffer. In the model, it would need a very small one. That bucket has always looked to me like something else.',
    'Lean over the attic of the model and take the bucket, which is a thimble. Then pick the thimble, and tap the little lamp there.'] },
  { id: 'minch', open: (s) => !s.model.dined, lines: [
    'Put a doll\'s lamp into the room she is in, and see where she goes. She has her habits.',
    'She leaves a room that is lit and never enters one. She never turns straight back. If she still has a choice, she takes the way that leads toward the kitchen. The attic is her last choice, so leave her no other.',
    'Take both lamps out. When she is in the kitchen, put a lamp there. Put the other one in the room she runs to, and she will go to the hall. Move the lamp from the kitchen to the room on the far side of the hall. Then put the other lamp in the hall.'],
    last: (s) => way(s.model) },
  { id: 'mtake', open: (s) => !s.model.key && s.model.tiny === 0, lines: [
    'She is at dinner, and she will not mind you. Look at what she has round her neck.',
    'There are two of her at the moment, one in the model and one in this room. It is the same key on both. Only the size is different.',
    'Step back from the model, walk over to Inch, and tap the key on her ribbon.'] },
  { id: 'msmall', open: (s) => !s.model.key, lines: [
    'That key would fit a gate for beetles. You have made small things bigger before.',
    'Whatever is set down in the attic of the model stands in this room, twelve times as large.',
    'Pick the tiny key and tap a free star in the attic of the model. Step back, and take the key from the same star in this room.'] },
];
export const MODEL: Book = { name: 'The Model Room', lots: LOTS, steps: STEPS, done: 'There is nothing more that you have to do in here, in either size.', next: (s) => (s.hall.gate ? onward(s) : 'You have the stair key now. It opens the gate at the end of the hall. Do take care on your way down, for all our sakes.'), papers: [{ name: 'The sheet from the cupboard', read: (s) => s.model.box, get text() { return AUDIENCE; } }, { name: 'The label on the tin', read: (s) => s.model.tin, get text() { return TIN; } }, { name: 'A letter from the firm', read: (s) => s.model.mail === 2, get text() { return MAIL; } }] };

/** what lies in the cupboard with the figures */
export const AUDIENCE = {
  title: 'The Audience', sub: 'Five figures, for the attic floor',
  body: [
    'Each of them can only look one way. I tried to teach them to turn their heads, and they took it badly.',
    'Each of them wants to be looked at by one of the others. Not by two. They are shy.',
    'They have to be of a size, and it has to be a proper size. Nobody up there notices a thing as small as this one in your hand.',
    'When all five of them are content, they will have some attention left over. It is the most valuable thing in the house, and I never found out how to put it in a box. I did find out how to open one with it.',
    '-O. V.',
  ],
};
export const TIN = { title: 'For Inch', sub: 'One piece of cheese', body: ['She only eats from her own dish, in the attic, and only in the dark.', 'She does not come when she is called. She goes where the light is not. The two doll\'s lamps are for that.', '~Do not lend her anything. She wears it.'] };
export const MAIL = {
  title: 'Pettigrew & Sloane', sub: 'Valuers of the Unusual',
  body: [
    'Dear Appraiser,',
    'It is getting late, and we have had no list from you yet. I am sure there is a good reason. I am sure that you will tell me what it is.',
    'You need not trouble yourself with furniture. If you should come across a sort of spring, however, please stop what you are doing and send word. It would be wound very tight. You might feel it before you see it.',
    'It has no value to anybody. We only want it for the sake of completeness.',
    '-P. Sloane, senior partner',
    '~If you have already found it, do not touch it, and do not let it touch you.',
  ],
};
