/** The books of all rooms. */
import type { Book, PlaceId } from './book.ts';
import { CONSERVATORY } from './conservatory.ts';
import { HALL } from './hall.ts';
import { KITCHEN } from './kitchen.ts';
import { MODEL } from './model.ts';
import { RECEIVING } from './receiving.ts';

export const BOOKS: Record<PlaceId, Book> = { receiving: RECEIVING, hall: HALL, kitchen: KITCHEN, conservatory: CONSERVATORY, model: MODEL };
/** rooms that can be entered; the doors to the others stay shut */
export const BUILT: readonly PlaceId[] = ['receiving', 'hall', 'conservatory'];
