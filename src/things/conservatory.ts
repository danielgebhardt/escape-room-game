/** Things carried that come from this room: names, lines and models. */
import type { ConservatoryItem } from '../story/conservatory.ts';
import { pane } from './pane.ts';
import type { Thing } from './thing.ts';

export const CONSERVATORY_THINGS: Record<ConservatoryItem, Thing> = {
  springpane: pane('A pale green pane', 'A round pane of glass that smells of April. Something in it is about to happen.', 0xb4d490, 0x2c4a14),
};
