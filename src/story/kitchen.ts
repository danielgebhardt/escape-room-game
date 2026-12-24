/** The Kitchen Below the Tide: what is remembered, what can be carried, its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const KITCHEN_ITEMS = [] as const;
export type KitchenItem = (typeof KITCHEN_ITEMS)[number];
export interface KitchenState {
  /** you have been here */
  seen: boolean;
}
export const freshKitchen = (): KitchenState => ({ seen: false });
/** Makes sound whatever was stored. */
export function repairKitchen(raw: unknown): KitchenState {
  const s = freshKitchen(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<KitchenState>;
  s.seen = r.seen === true;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedKitchen = (_s: State): Partial<Record<KitchenItem, boolean>> => ({});

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const KITCHEN: Book = { name: 'The Kitchen Below the Tide', lots: LOTS, steps: STEPS, done: 'The kitchen has nothing more to ask of you. It would like you to stay for supper.' };
