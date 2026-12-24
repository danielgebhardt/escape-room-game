/** The Conservatory of Four Winters: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import { hung } from './hall.ts';
import type { State } from './state.ts';

/** `springpane` hangs in the hall later; keep its name */
export const CONSERVATORY_ITEMS = ['springpane'] as const;
export type ConservatoryItem = (typeof CONSERVATORY_ITEMS)[number];
export interface ConservatoryState {
  /** you have been here */
  seen: boolean;
  /** the pane has been taken: the room is solved */
  pane: boolean;
}
export const freshConservatory = (): ConservatoryState => ({ seen: false, pane: false });
/** Makes sound whatever was stored. */
export function repairConservatory(raw: unknown): ConservatoryState {
  const s = freshConservatory(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ConservatoryState>;
  s.seen = r.seen === true; s.pane = r.pane === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedConservatory = (s: State): Partial<Record<ConservatoryItem, boolean>> => ({ springpane: s.conservatory.pane && !hung(s, 'spring') });

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const CONSERVATORY: Book = { name: 'The Conservatory of Four Winters', lots: LOTS, steps: STEPS, done: 'Everything in there has grown as far as it is going to tonight.' };
