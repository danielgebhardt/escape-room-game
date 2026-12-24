/** Keys, all cut on one pattern: a ring, a stem, a bit. */
import * as THREE from 'three';
import { box, cyl, Kit, torus, type P2 } from '../gfx/geo.ts';

/** `teeth`: [height on the stem, width] of each tooth, from the foot up; about 0.1 high. */
export function keyShape(metal: THREE.Material, teeth: P2[], o: { ring?: number; bow?: 1 | 3 } = {}): THREE.Group {
  const k = new Kit(), R = o.ring ?? 0.013;
  if (o.bow === 3) for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 3; k.add(metal, torus(R * 0.62, 0.0024, 28, 8), { at: [Math.cos(a) * R * 0.75, 0.036 + Math.sin(a) * R * 0.75, 0] }); }
  else k.add(metal, torus(R, 0.0028, 40, 10), { at: [0, 0.036, 0], scale: [1.15, 1, 1] });
  k.add(metal, cyl(0.0029, 0.07, 16), { at: [0, -0.012, 0] });
  k.add(metal, cyl(0.0048, 0.004, 18), { at: [0, 0.019, 0] }); k.add(metal, cyl(0.0042, 0.003, 18), { at: [0, 0.013, 0] });
  for (const [y, w] of teeth) k.add(metal, box(w, 0.0052, 0.003, 0.0005), { at: [w / 2, -0.044 + y, 0] });
  return k.build();
}
