/** The painting shows the console table by the window as it ought to stand. These are the four things on it, and when each is as painted. */
export interface Table {
  /** minutes past twelve, 0..719 */
  clock: number;
  /** degrees */
  globe: number;
  bust: number;
  candles: boolean[];
}
export const START: Table = { clock: 7 * 60 + 25, globe: 205, bust: 180, candles: [false, false, false, false, false] };
export const PAINTED: Table = { clock: 4 * 60 + 10, globe: 20, bust: 45, candles: [true, false, true, true, false] };

export const turnOff = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);
export const THINGS = ['clock', 'globe', 'bust', 'candles'] as const;
export type Thing = (typeof THINGS)[number];
export function asPainted(t: Table): Record<Thing, boolean> {
  return {
    clock: t.clock === PAINTED.clock,
    // the painter stood across the room, so from the table the same view is some twenty degrees off: both ways of matching it count
    globe: turnOff(t.globe, PAINTED.globe - 10) <= 24,
    bust: turnOff(t.bust, PAINTED.bust) <= 5,
    candles: t.candles.every((c, i) => c === PAINTED.candles[i]),
  };
}
export const allPainted = (t: Table) => Object.values(asPainted(t)).every(Boolean);
