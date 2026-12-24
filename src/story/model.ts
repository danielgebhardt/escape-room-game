/** The Model Room: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

/** `stairkey` opens the gate at the end of the hall later; keep its name */
export const MODEL_ITEMS = ['stairkey'] as const;
export type ModelItem = (typeof MODEL_ITEMS)[number];
export interface ModelState {
  /** you have been here */
  seen: boolean;
  /** the stair key has been taken, at its right size: the room is solved */
  key: boolean;
}
export const freshModel = (): ModelState => ({ seen: false, key: false });
/** Makes sound whatever was stored. */
export function repairModel(raw: unknown): ModelState {
  const s = freshModel(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ModelState>;
  s.seen = r.seen === true; s.key = r.key === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedModel = (s: State): Partial<Record<ModelItem, boolean>> => ({ stairkey: s.model.key });

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const MODEL: Book = { name: 'The Model Room', lots: LOTS, steps: STEPS, done: 'You have seen the whole house now, in one sense.' };
