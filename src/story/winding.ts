/** The Winding Room: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

/** nothing is carried out of the last room */
export const WINDING_ITEMS = [] as const;
export type WindingItem = (typeof WINDING_ITEMS)[number];
export interface WindingState {
  /** you have been here */
  seen: boolean;
  /** the page is signed: the end */
  done: boolean;
}
export const freshWinding = (): WindingState => ({ seen: false, done: false });
/** Makes sound whatever was stored. */
export function repairWinding(raw: unknown): WindingState {
  const s = freshWinding(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<WindingState>;
  s.seen = r.seen === true; s.done = r.done === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedWinding = (_s: State): Partial<Record<WindingItem, boolean>> => ({  });

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const WINDING: Book = { name: 'The Winding Room', lots: LOTS, steps: STEPS, done: 'There is nothing left for me to hint at. That has never happened before.' };
