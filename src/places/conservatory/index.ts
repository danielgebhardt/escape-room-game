/** Not built yet: four bare walls to start from. */
import * as THREE from 'three';
import { Place, type House } from '../../game/place.ts';
import type { Bounds, Spot } from '../../game/spots.ts';
import { box, piece } from '../../gfx/geo.ts';
import { roomLight } from '../../gfx/light.ts';
import type { PlaceId } from '../../story/book.ts';
import type { State } from '../../story/state.ts';

const SPOTS: Record<string, Spot> = { hub: { id: 'hub', at: [0, 1.58, 1.4], to: [0, 1.4, -2], fit: [3.6, 2.6], free: true } };
const BOUNDS: Bounds = { min: [-2.8, 0.4, -2.8], max: [2.8, 3, 2.8], mid: [0, 0] };

class Conservatory extends Place {
  constructor(house: House, private light: ReturnType<typeof roomLight>) { super(house, 'conservatory', SPOTS, BOUNDS); }
  set(s: State) { super.set(s); this.light.reflect([this.hand.at]); }
  protected arrive(_from: PlaceId | 'new' | null) { this.s.conservatory.seen = true; }
  protected live(_dt: number) { return false; }
  protected dispose() { this.light.dispose(); }
}
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> {
  const { e, m } = house;
  e.scene.add(piece(m.floor, box(6, 0.1, 6), { at: [0, -0.05, 0] }), piece(m.plaster, box(6, 0.1, 6), { at: [0, 3.25, 0] }));
  for (let i = 0; i < 4; i++) e.scene.add(piece(m.plaster, box(6, 3.2, 0.1), { at: [Math.sin((i * Math.PI) / 2) * 3, 1.6, Math.cos((i * Math.PI) / 2) * 3], rot: [0, (i * Math.PI) / 2, 0] }));
  const l = new THREE.PointLight(0xffd0a0, 30, 12, 1.8); l.position.set(0, 2.6, 0); e.scene.add(l);
  await step(0.8);
  return new Conservatory(house, roomLight(e, [0, 1.6, 0]));
}
