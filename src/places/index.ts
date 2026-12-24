/** The rooms of the house, each loaded when it is first entered. */
import type { House, Place } from '../game/place.ts';
import type { PlaceId } from '../story/book.ts';

export interface Opener { open(house: House, step: (k: number) => Promise<void>): Promise<Place> }
export const ROOMS: Record<PlaceId, () => Promise<Opener>> = {
  receiving: () => import('./receiving.ts'),
  hall: () => import('./hall/index.ts'),
  kitchen: () => import('./kitchen/index.ts'),
  conservatory: () => import('./conservatory/index.ts'),
  model: () => import('./model/index.ts'),
  nursery: () => import('./nursery/index.ts'),
  winding: () => import('./winding/index.ts'),
};
