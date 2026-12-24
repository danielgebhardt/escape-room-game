/**
 * The Hall of Other Weather. Each window holds a weather; at most two can stand open, a third shuts the one that has been open longest.
 * What two weathers do together is the whole idea of the room.
 */
export const WEATHERS = ['rain', 'snow', 'noon', 'gale', 'tide', 'spring'] as const;
export type Weather = (typeof WEATHERS)[number];

/** Pulls a cord: shuts an open window, or opens a shut one. The newest is last. */
export function pull(open: readonly Weather[], w: Weather): Weather[] {
  return open.includes(w) ? open.filter((x) => x !== w) : [...open, w].slice(-2);
}
export const both = (open: readonly Weather[], a: Weather, b: Weather) => open.includes(a) && open.includes(b);
/** a name for a pair that does not mind the order */
export const pairOf = (open: readonly Weather[]): string | null => (open.length === 2 ? WEATHERS.filter((w) => open.includes(w)).join('+') : null);
export const PAIRS: readonly string[] = WEATHERS.flatMap((a, i) => WEATHERS.slice(i + 1).map((b) => `${a}+${b}`));

// ---- the toy balloon: heat lifts it, cold or nothing lets it sink, the gale pushes it north
/** where it can be: in its cradle, held up by the arch, held up by the gate, over the landing */
export const STOPS = ['cradle', 'arch', 'gate', 'landing'] as const;
export interface Balloon { at: 0 | 1 | 2 | 3; up: boolean }
/** What becomes of the balloon under these windows: first it rises or sinks, then the wind takes it as far as it can go. */
export function drift(b: Balloon, open: readonly Weather[]): Balloon {
  const up = open.includes('noon');
  let at = b.at;
  if (open.includes('gale') && (at > 0 || up)) {
    // the arch leaves room below, the gate leaves room above
    if (at === 0) at = 1;
    if (at === 1 && !up) at = 2;
    if (at === 2 && up) at = 3;
  }
  return { at, up };
}
/** it hangs its hook on whatever stands where it comes down */
export const hooks = (b: Balloon) => b.at === 3 && !b.up;

// ---- the little door in the skirting board: spring and rain make it grow, and swell; warmth without rain dries it
export const GROWN = 3;
export interface Door { size: number; wet: boolean }
export function season(d: Door, open: readonly Weather[]): Door {
  if (both(open, 'spring', 'rain') && d.size < GROWN) return { size: d.size + 1, wet: true };
  if (d.wet && open.includes('noon') && !open.includes('rain')) return { ...d, wet: false };
  return d;
}
