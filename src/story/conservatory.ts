/** The Conservatory of Four Winters: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const CONSERVATORY_ITEMS = [] as const;
export type ConservatoryItem = (typeof CONSERVATORY_ITEMS)[number];
export interface ConservatoryState {
  /** you have been here */
  seen: boolean;
}
export const freshConservatory = (): ConservatoryState => ({ seen: false });
/** Makes sound whatever was stored. */
export function repairConservatory(raw: unknown): ConservatoryState {
  const s = freshConservatory(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ConservatoryState>;
  s.seen = r.seen === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedConservatory = (_s: State): Partial<Record<ConservatoryItem, boolean>> => ({});

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const CONSERVATORY: Book = { name: 'The Conservatory of Four Winters', lots: LOTS, steps: STEPS, done: 'Everything in there has grown as far as it is going to tonight.' };
