/** The Model Room: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const MODEL_ITEMS = [] as const;
export type ModelItem = (typeof MODEL_ITEMS)[number];
export interface ModelState {
  /** you have been here */
  seen: boolean;
}
export const freshModel = (): ModelState => ({ seen: false });
/** Makes sound whatever was stored. */
export function repairModel(raw: unknown): ModelState {
  const s = freshModel(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ModelState>;
  s.seen = r.seen === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedModel = (_s: State): Partial<Record<ModelItem, boolean>> => ({});

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const MODEL: Book = { name: 'The Model Room', lots: LOTS, steps: STEPS, done: 'You have seen the whole house now, in one sense.' };
