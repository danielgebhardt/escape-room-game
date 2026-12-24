/** The Hall of Other Weather: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const HALL_ITEMS = [] as const;
export type HallItem = (typeof HALL_ITEMS)[number];
export interface HallState {
  /** you have been here */
  seen: boolean;
}
export const freshHall = (): HallState => ({ seen: false });
/** Makes sound whatever was stored. */
export function repairHall(raw: unknown): HallState {
  const s = freshHall(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<HallState>;
  s.seen = r.seen === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedHall = (_s: State): Partial<Record<HallItem, boolean>> => ({});

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const HALL: Book = { name: 'The Hall of Other Weather', lots: LOTS, steps: STEPS, done: 'The hall has shown you what it has. Try the doors.' };
