import type { House, Place } from '../../game/place.ts';
import { Conservatory } from './play.ts';
import { buildRoom } from './scene.ts';

/** Opens the Conservatory of Four Winters. */
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> {
  const room = await buildRoom(house, step);
  await step(0.88);
  return new Conservatory(house, room);
}
