/** The schedule of clause nine: six lines that say what a thing did for somebody, and six empty places for its name. Right names dry in threes. */
import type { PlaceId } from '../story/book.ts';

export interface Line { room: PlaceId; text: string; lot: string; /** the entry's name in the ledger, for the last hint */ called: string }
export const SCHEDULE: readonly Line[] = [
  { room: 'receiving', text: 'It has kept a place in line for seven years, and has never once asked for whom.', lot: 'reception', called: 'The Receptionist' },
  { room: 'hall', text: 'It went where nobody could follow, on nothing but good weather, and came back with what was needed.', lot: 'h-balloon', called: 'A toy balloon' },
  { room: 'kitchen', text: 'It was a great deal of work for a whole kitchen, and it was meant for one guest only.', lot: 'k_soup', called: 'A bowl of soup' },
  { room: 'conservatory', text: 'It worked on a single present for seven years, and had it ready on the very night it was wanted.', lot: 'cv-lily', called: 'A four-winter lily' },
  { room: 'model', text: 'It looked after a lost thing for somebody, and wore it on a ribbon until they came for it.', lot: 'minch', called: 'Inch' },
  { room: 'nursery', text: 'It stood where somebody used to stand, and then it let somebody sleep who could not bear to be watched.', lot: 'n-cloth', called: 'Something under a sheet' },
];
export interface Filled { names: (string | null)[]; dry: boolean[] }
export const blank = (): Filled => ({ names: SCHEDULE.map(() => null), dry: SCHEDULE.map(() => false) });
export const right = (f: Filled, i: number) => f.names[i] === SCHEDULE[i].lot;
/** Writes a name (or takes it out again), and lets three right ones dry. Says how many dried. */
export function enter(f: Filled, i: number, lot: string | null): { f: Filled; dried: number } {
  if (f.dry[i]) return { f, dried: 0 };
  const names = f.names.map((n, k) => (k === i ? lot : n === lot && !f.dry[k] ? null : n)), n: Filled = { names, dry: [...f.dry] };
  const wet = SCHEDULE.map((_, k) => k).filter((k) => right(n, k) && !n.dry[k]);
  if (wet.length < Math.min(3, n.dry.filter((d) => !d).length)) return { f: n, dried: 0 };
  for (const k of wet) n.dry[k] = true;
  return { f: n, dried: wet.length };
}
export const complete = (f: Filled) => f.dry.every(Boolean);
