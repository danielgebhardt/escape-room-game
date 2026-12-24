/** Things carried that come from this room: names, lines and models. */
import type { NurseryItem } from '../story/nursery.ts';
import { keyShape } from './keys.ts';
import type { Thing } from './thing.ts';

export const NURSERY_THINGS: Record<NurseryItem, Thing> = {
  towerkey: { name: 'The Winding Room key', line: 'A thin key of blue steel. The teeth are cut like a little row of roofs.', pose: [0, 0.35, -0.6, 1], model: (m) => keyShape(m.steel, [[0, 0.012], [0.0065, 0.007], [0.013, 0.012], [0.0195, 0.007]], { bow: 3 }) },
};
