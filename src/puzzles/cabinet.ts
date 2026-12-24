/** Eighteen toys that did not work, in a case of three shelves. One of them holds something. Six notes were written about it, and one of the six is wrong. Each little door opens for the right price. */
import { price, reckon, type Part, type Stuff, type Toy } from './pricing.ts';

export const COLS = 6;
const W: Stuff = 'wood', T: Stuff = 'tin', B: Stuff = 'brass';
const toy = (a: Stuff, x: number, b: Stuff, y: number, c: Stuff, z: number): Toy => [{ of: a, turns: x }, { of: b, turns: y }, { of: c, turns: z }];
export const SHELF: readonly Toy[] = [
  toy(W, 0, B, 1, W, 2), toy(B, 1, T, 0, T, 2), toy(T, 1, W, 0, T, 0), toy(T, 0, T, 0, B, 0), toy(B, 0, B, 1, T, 3), toy(T, 1, W, 0, B, 3),
  toy(T, 1, T, 1, W, 2), toy(B, 1, B, 0, W, 3), toy(B, 0, W, 0, W, 2), toy(B, 1, W, 0, B, 2), toy(W, 0, W, 1, W, 3), toy(T, 0, W, 1, W, 0),
  toy(W, 1, T, 0, W, 0), toy(T, 0, W, 1, W, 2), toy(T, 1, W, 0, W, 2), toy(B, 1, B, 0, T, 0), toy(W, 1, B, 0, T, 0), toy(W, 0, W, 1, B, 2),
];
/** the color of each one's waistcoat; it costs nothing */
export const PAINT: readonly number[] = [2, 1, 2, 0, 2, 1, 0, 2, 1, 0, 2, 1, 2, 0, 1, 2, 2, 1];
const turns = (t: readonly Part[]) => t.reduce((a, p) => a + p.turns, 0);
const cost = (i: number) => price(SHELF[i]);
/** what the six notes claim, first year to last */
export const NOTES: readonly ((i: number) => boolean)[] = [
  (i) => i % COLS !== 0 && i % COLS !== COLS - 1,
  (i) => !SHELF[i].some((p) => p.of === 'tin'),
  (i) => turns(SHELF[i]) === 3,
  (i) => cost(i) > 12,
  (i) => i % COLS < COLS - 1 && cost(i) < cost(i + 1),
  (i) => reckon(SHELF[i]).some((r) => r.stuff === 0),
];
export const HOLDS = 8;
/** the highest price a little door can be set to */
export const MOST = 39;
