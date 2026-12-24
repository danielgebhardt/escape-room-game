/** Things carried that come from this room: names, lines and models. */
import type { ModelItem } from '../story/model.ts';
import { keyShape } from './keys.ts';
import type { Thing } from './thing.ts';

export const MODEL_THINGS: Record<ModelItem, Thing> = {
  stairkey: { name: 'The stair key', line: 'An iron key with a tag: "Up." It has been smaller than this, and it has not forgotten.', pose: [0, 0.35, -0.6, 1], model: (m) => keyShape(m.iron, [[0, 0.013], [0.0075, 0.008], [0.015, 0.013]]) },
};
