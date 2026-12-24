/** Things carried in the last room: names, lines and models. */
import * as THREE from 'three';
import { curioModel } from '../room/cabinet.ts';
import { slipCard } from '../places/winding/desk.ts';
import type { WindingItem } from '../story/winding.ts';
import type { Thing } from './thing.ts';

export const WINDING_THINGS: Record<WindingItem, Thing> = {
  slip: { name: 'Her signature', line: 'An O, a V and a knot, on a slip of gummed paper. The ink is still wet, which is more than I can say for the hand.', pose: [0, 0.2, 0, 0.8], model: () => { const g = new THREE.Group(), s = slipCard(); (s.material as THREE.Material).side = THREE.DoubleSide; g.add(s); return g; } },
  breath: { name: 'A held breath', line: 'The bottle from the scale downstairs, trying to float. The label used to say "Not mine yet." Now it says "Yours now."', pose: [0.05, 0.3, 0, 1], model: (m) => { const g = new THREE.Group(), b = curioModel(m, 'breath'); b.position.y = -0.065; g.add(b); return g; } },
};
