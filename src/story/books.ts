/** The books of all rooms. */
import type { Book, PlaceId } from './book.ts';
import { CONSERVATORY } from './conservatory.ts';
import { HALL } from './hall.ts';
import { KITCHEN } from './kitchen.ts';
import { MODEL } from './model.ts';
import { NURSERY } from './nursery.ts';
import { RECEIVING } from './receiving.ts';
import { WINDING } from './winding.ts';

export const BOOKS: Record<PlaceId, Book> = { receiving: RECEIVING, hall: HALL, kitchen: KITCHEN, conservatory: CONSERVATORY, model: MODEL, nursery: NURSERY, winding: WINDING };
/** rooms that can be entered; the doors to the others stay shut */
export const BUILT: readonly PlaceId[] = ['receiving', 'hall', 'kitchen', 'conservatory', 'model', 'nursery', 'winding'];
