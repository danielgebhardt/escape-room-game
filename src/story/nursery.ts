/** The Nursery of Unfinished Things: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

/** `towerkey` opens the door to the Winding Room; keep its name */
export const NURSERY_ITEMS = ['towerkey'] as const;
export type NurseryItem = (typeof NURSERY_ITEMS)[number];
export interface NurseryState {
  /** you have been here */
  seen: boolean;
  /** the key to the Winding Room has been given to you: the room is solved */
  key: boolean;
  /** the door to the Winding Room is open */
  up: boolean;
}
export const freshNursery = (): NurseryState => ({ seen: false, key: false, up: false });
/** Makes sound whatever was stored. */
export function repairNursery(raw: unknown): NurseryState {
  const s = freshNursery(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<NurseryState>;
  s.seen = r.seen === true; s.key = r.key === true; s.up = r.up === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedNursery = (s: State): Partial<Record<NurseryItem, boolean>> => ({ towerkey: s.nursery.key && !s.nursery.up });

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const NURSERY: Book = { name: 'The Nursery of Unfinished Things', lots: LOTS, steps: STEPS, done: 'Nobody in here is finished. I find that a comfort.' };
