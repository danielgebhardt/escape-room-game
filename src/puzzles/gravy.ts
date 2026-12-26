/**
 * The gravy boat in its glass case. It floats, so the tide sets its height; and the tide pushes: one place to the right with every foot that
 * comes in, one place to the left with every foot that goes out. A quay under it holds it when the water leaves. Pure, nothing here draws.
 */
export const PLACES = 6;
export const LOW = 1;
export const HIGH = 8;
export interface Boat { x: number; h: number }
export type Quays = readonly (readonly [number, number])[];
export const START: Boat = { x: 0, h: 3 };
/** the bay: level with the start, on the far side */
export const HARBOR: Boat = { x: 5, h: 3 };
/** Quays: where the boat can come to rest, [place, foot]. A quay is also a roof for whatever is under it. */
export const QUAYS: Quays = [[0, 3], [2, 2], [3, 2], [2, 4], [3, 4], [5, 3]];

export const quay = (x: number, h: number, q: Quays = QUAYS) => q.some(([a, b]) => a === x && b === h);
/** Where the boat is once the water has gone from `from` to `from + d` (d is 1 or -1). */
export function sail(b: Boat, from: number, d: 1 | -1, quays: Quays = QUAYS): Boat {
  const to = from + d;
  if (d > 0) {
    // high and dry: the water has not come up to it yet
    if (b.h > to) return b;
    // held under a quay
    if (b.h < to && quay(b.x, b.h + 1, quays)) return b;
    return { x: Math.min(PLACES - 1, b.x + 1), h: to };
  }
  // high and dry, or still held under a quay
  if (b.h > from || b.h < to) return b;
  if (b.h === from && quay(b.x, b.h, quays)) return b;
  return { x: Math.max(0, b.x - 1), h: to };
}
/** The quay the boat has been left standing on by the water, as a number in `QUAYS`; -1 while it floats or is held under one. */
export const rests = (b: Boat, tide: number) => (b.h > tide ? QUAYS.findIndex(([x, h]) => x === b.x && h === b.h) : -1);
export const docked = (b: Boat) => b.x === HARBOR.x && b.h === HARBOR.h;
/** the quays with a flagpole: all but the one in the bay, which has its lighthouse */
export const FLAGS = QUAYS.map((_, i) => i).filter((i) => !docked({ x: QUAYS[i][0], h: QUAYS[i][1] }));
