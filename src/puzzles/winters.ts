/** The conservatory's rules. One room in four winters: what is done in one is grown, healed over or frozen in the later ones, and nothing goes back except what you carry. Pure. */
export type Year = 0 | 1 | 2 | 3;
export const YEARS: readonly Year[] = [0, 1, 2, 3];

// ---------------------------------------------------------------- the beans and the pole
/** what the beans have made of themselves by a winter; `up` = something was there to climb when they looked for it */
export interface Vine { age: number; up: boolean }
/** `sown` = the winter they were sown in, `pole` = the one the pole was set in; -1 = not yet. A shoot looks for something to climb in its second winter, and only then. */
export function vine(sown: number, pole: number, y: Year): Vine | null { return sown < 0 || y < sown ? null : { age: y - sown, up: pole >= 0 && pole <= sown + 1 }; }
/** three winters make wood of it, and wood can be climbed */
export const climbable = (sown: number, pole: number, y: Year) => { const v = vine(sown, pole, y); return !!v && v.up && v.age >= 3; };

// ---------------------------------------------------------------- the Patient Lock
/** A bud: a thin one goes straight up and comes out fat; a fat one forks into a thin one on the left and a fat one on the right. One that slept under a cap does what the other kind would have done. */
export interface Bud { x: number; fat: boolean; from: number; capped: boolean }
/** how far a fork spreads: half as far each winter */
export const SPREAD = [4, 2, 1];
export type Caps = number[][];
export const forks = (b: Bud) => b.fat !== b.capped;
/** the tree in all four winters, `caps[y]` = the places whose buds were capped in that winter; caps where no bud is are left out */
export function grow(caps: Caps): Bud[][] {
  const mark = (l: Omit<Bud, 'capped'>[], y: number): Bud[] => l.map((b) => ({ ...b, capped: caps[y]?.includes(b.x) ?? false }));
  const out = [mark([{ x: 0, fat: false, from: 0 }], 0)];
  for (let y = 0; y < 3; y++) out.push(mark(out[y].flatMap((b) => (forks(b) ? [{ x: b.x - SPREAD[y], fat: false, from: b.x }, { x: b.x + SPREAD[y], fat: true, from: b.x }] : [{ x: b.x, fat: true, from: b.x }])), y + 1));
  return out;
}
/** what the lock wants to feel: a pear (from a fat bud) or a leaf (from a thin one) at these places, and nothing anywhere else */
export const WANTS: { x: number; fat: boolean }[] = [{ x: -6, fat: true }, { x: -3, fat: false }, { x: -1, fat: true }, { x: 4, fat: true }];
/** which of its plates are satisfied, and how many branches are in the way */
export function feel(caps: Caps): { right: boolean[]; stray: number } {
  const top = grow(caps)[3];
  return { right: WANTS.map((w) => top.some((b) => b.x === w.x && b.fat === w.fat)), stray: top.filter((b) => !WANTS.some((w) => w.x === b.x && w.fat === b.fat)).length };
}
export const unlocks = (caps: Caps) => { const f = feel(caps); return f.right.every(Boolean) && !f.stray; };

// ---------------------------------------------------------------- the ember in the earth
/** what was done with the ember in each winter: 1 = put into the bed, -1 = taken out of it */
export type Buried = number[];
export const warm = (b: Buried, y: Year): boolean => { for (let i = y; i >= 0; i--) if (b[i]) return b[i] > 0; return false; };
/** it is in your hand unless the last thing you did was to bury it */
export const inHand = (b: Buried) => !warm(b, 3);
/** Puts it in or takes it out. What was done with it in later winters is done with: there is only one ember. */
export function dig(b: Buried, y: Year): Buried {
  const was = warm(b, y), out = b.map((v, i) => (i < y ? v : 0)), before = y > 0 && warm(b, (y - 1) as Year);
  if (was === before) out[y] = was ? -1 : 1;
  return out;
}

// ---------------------------------------------------------------- the lily that takes four winters
export type Lily = 'mound' | 'cold' | 'shoot' | 'dry' | 'leaves' | 'bud' | 'great' | 'flower';
export interface Bedding { bulb: boolean; ember: Buried; wet: boolean; snow: boolean; bloom: boolean }
/** a warm first winter, a wet second one, a hard third one, and then a shock */
export function lily(b: Bedding, y: Year): Lily | null {
  if (!b.bulb) return null;
  if (y === 0) return 'mound';
  if (!warm(b.ember, 0)) return 'cold';
  if (y === 1) return 'shoot';
  if (!b.wet) return 'dry';
  if (!b.snow || warm(b.ember, 2)) return 'leaves';
  return y === 2 ? 'bud' : b.bloom ? 'flower' : 'great';
}
