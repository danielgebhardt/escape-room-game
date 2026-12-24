/** The Kitchen Below the Tide: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import { hung } from './hall.ts';
import type { State } from './state.ts';

/** `tidepane` hangs in the hall later; keep its name */
export const KITCHEN_ITEMS = ['tidepane'] as const;
export type KitchenItem = (typeof KITCHEN_ITEMS)[number];
export interface KitchenState {
  /** you have been here */
  seen: boolean;
  /** the pane has been taken: the room is solved */
  pane: boolean;
}
export const freshKitchen = (): KitchenState => ({ seen: false, pane: false });
/** Makes sound whatever was stored. */
export function repairKitchen(raw: unknown): KitchenState {
  const s = freshKitchen(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<KitchenState>;
  s.seen = r.seen === true; s.pane = r.pane === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedKitchen = (s: State): Partial<Record<KitchenItem, boolean>> => ({ tidepane: s.kitchen.pane && !hung(s, 'tide') });

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const KITCHEN: Book = { name: 'The Kitchen Below the Tide', lots: LOTS, steps: STEPS, done: 'The kitchen has nothing more to ask of you. It would like you to stay for supper.' };
