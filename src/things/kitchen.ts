/** Things carried that come from this room: names, lines and models. */
import type { KitchenItem } from '../story/kitchen.ts';
import { pane } from './pane.ts';
import type { Thing } from './thing.ts';

export const KITCHEN_THINGS: Record<KitchenItem, Thing> = {
  tidepane: pane('A sea-green pane', 'A round pane of glass, cold as a fish. There is a tide in it. If I tip it, the tide goes the other way.', 0x5fa39a, 0x0c3a3c),
};
