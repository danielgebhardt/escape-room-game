/** Every ledger entry of the house by its id. */
import { PLACES, type Lot } from './book.ts';
import { BOOKS } from './books.ts';

const ALL = new Map<string, Lot>(PLACES.flatMap((p) => BOOKS[p].lots.map((l) => [l.id, l] as const)));
export const lot = (id: string): Lot => { const l = ALL.get(id); if (!l) throw new Error(`no ledger entry "${id}"`); return l; };
export const known = (id: string) => ALL.has(id);
