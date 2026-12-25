/** Things carried that come from this room: names, lines and models. */
import * as THREE from 'three';
import { bayLeaf } from '../places/kitchen/gravy.ts';
import { bowlModel, ladleModel, pepperModel } from '../places/kitchen/north.ts';
import { cardPack, noteModel } from '../places/kitchen/south.ts';
import { corkKey, jarModel, leadFish } from '../places/kitchen/west.ts';
import type { KitchenItem } from '../story/kitchen.ts';
import { pane } from './pane.ts';
import type { Thing } from './thing.ts';

const inside = (o: THREE.Object3D, x: number, y: number, z = 0) => { const g = new THREE.Group(); o.position.set(x, y, z); g.add(o); return g; };
export const KITCHEN_THINGS: Record<KitchenItem, Thing> = {
  cookkey: { name: 'A key on a cork', line: 'A small brass key, tied to a cork. Somebody lost it in the water once, and only once.', pose: [0.15, 0.5, -0.5, 1.25], model: (m) => inside(corkKey(m), 0, 0.002) },
  seatnote: { name: 'A note about the seating', line: '', pose: [0, 0.2, 0.06, 0.95], model: noteModel },
  placecards: { name: 'Six place cards', line: 'Six place cards made of tin, tied up with string. The six on the table are the ones that never moved.', pose: [-0.2, 0.45, 0.08, 1.15], model: cardPack },
  leadfish: { name: 'A lead fish', line: 'A fish made of lead. There is a ring in its back, as if somebody walked it.', pose: [0.05, 0.45, 0.12, 1], model: leadFish },
  bayleaf: { name: 'A bay leaf', line: 'A bay leaf, fresh from the bay. It smells of soup already.', pose: [-0.65, 0.3, 0.55, 1.05], model: bayLeaf },
  bellpepper: { name: 'A bell pepper', line: 'A red pepper with a clapper. It rings when I tip it, and it is a little sharp.', pose: [0.25, 0.4, 0.15, 1.05], model: pepperModel },
  thyme: { name: 'A jar of thyme', line: 'A jar, packed full of thyme. It is dry, and it has all been saved.', pose: [0.2, 0.35, 0.12, 1.05], model: jarModel },
  ladle: { name: 'A silver ladle', line: 'A long silver ladle. The handle is worn to the shape of a hand, and the hand was brass.', pose: [0.15, 0.55, -0.55, 1], model: ladleModel },
  soup: { name: 'A bowl of soup', line: 'It smells of the sea, and of somebody going to a lot of trouble. I am not hungry. I cannot remember when I last was.', pose: [0.55, 0.3, 0, 1], model: (m) => inside(bowlModel(m, true), 0, -0.015) },
  tidepane: pane('A sea-green pane', 'A round pane of glass, cold as a fish. There is a tide in it. If I tip it, the tide goes the other way.', 0x5fa39a, 0x0c3a3c),
};
