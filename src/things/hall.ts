/** Things carried that come from this room: names, lines and models. */
import * as THREE from 'three';
import { ball, box, cyl, Kit, torus, type P2 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import type { HallItem } from '../story/hall.ts';
import { keyShape } from './keys.ts';
import type { Thing } from './thing.ts';

const KITCHEN: P2[] = [[0, 0.015], [0.0075, 0.015], [0.0165, 0.009]];
let ice: THREE.MeshPhysicalMaterial | null = null, dark: THREE.MeshPhysicalMaterial | null = null;
export const iceMat = () => (ice ??= new THREE.MeshPhysicalMaterial({ color: 0xcfe6f2, roughness: 0.12, transmission: 0, transparent: true, opacity: 0.78, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x16303c, emissiveIntensity: 0.6, envMapIntensity: 2, name: 'ice' }));
const water = () => (dark ??= new THREE.MeshPhysicalMaterial({ color: 0x31505c, roughness: 0.03, metalness: 0, clearcoat: 1, envMapIntensity: 2.4, name: 'poured' }));
/** the flat brass mold with the hollow of a key in it */
export function moldModel(m: Mats, full: 'empty' | 'water' | 'ice'): THREE.Group {
  const k = new Kit(), g = new THREE.Group();
  k.add(m.oldbrass, box(0.068, 0.118, 0.014, 0.003), { at: [0, -0.001, -0.004] });
  for (const s of [-1, 1]) { k.add(m.brass, box(0.004, 0.118, 0.006, 0.001), { at: [s * 0.032, -0.001, 0.005] }); k.add(m.brass, box(0.068, 0.004, 0.006, 0.001), { at: [0, -0.001 + s * 0.057, 0.005] }); }
  for (const y of [-0.03, 0.03]) k.add(m.brass, cyl(0.0035, 0.014, 12), { at: [-0.0365, y, 0] });
  g.add(k.build());
  // the hollow is drawn as the shape that lies in it, flat against the metal
  const key = keyShape(full === 'empty' ? m.black : full === 'water' ? water() : iceMat(), KITCHEN);
  key.scale.set(1.12, 1.12, full === 'empty' ? 0.05 : 0.25); key.position.z = 0.0034; g.add(key);
  return g;
}
export function pullModel(m: Mats): THREE.Group {
  const k = new Kit();
  k.lathe(m.brass, [[0, -0.045], [0.009, -0.043], [0.0125, -0.03], [0.012, -0.005], [0.0075, 0.012], [0.005, 0.02], [0.006, 0.026], [0, 0.028]], [0, 0, 0], { seg: 36 });
  k.add(m.brass, torus(0.0062, 0.0014, 24, 8), { at: [0, 0.033, 0] });
  // a leaf in enamel on the front of it
  k.add(m.plain(0xb8652a, 0.3), ball(1, 16), { at: [0, -0.02, 0.0118], rot: [0, 0, -0.5], scale: [0.0048, 0.0095, 0.0016] });
  k.add(m.plain(0x5a2a10, 0.4), cyl(0.0006, 0.022, 6), { at: [0.001, -0.021, 0.0134], rot: [0, 0, -0.5] });
  return k.build();
}
const tag = (m: Mats, color: number) => { const k = new Kit(); k.add(m.plain(color, 0.35), box(0.02, 0.028, 0.0016, 0.0006), { at: [0.028, 0.012, 0.001], rot: [0, 0, 0.5] }); k.add(m.oldbrass, torus(0.007, 0.0008, 20, 6), { at: [0.018, 0.028, 0.001] }); return k.build(); };

export const HALL_THINGS: Record<HallItem, Thing> = {
  mold: { name: 'A key mold', line: 'A flat brass mold with the hollow of a key in it. Somebody planned to lose the key and was right.', pose: [-0.3, 0.4, 0.15, 0.85], model: (m) => moldModel(m, 'empty') },
  moldwater: { name: 'A mold full of rain', line: 'Rainwater in the shape of a key. It is the right shape, but it is not very firm about it.', pose: [-0.45, 0.35, 0.12, 0.85], model: (m) => moldModel(m, 'water') },
  icekey: { name: 'A key of ice', line: 'A key made of ice. It does not bother my fingers at all. I should keep it away from anything warm.', pose: [0, 0.35, -0.6, 1.05], model: () => keyShape(iceMat(), KITCHEN) },
  pull: { name: 'A brass cord pull', line: 'The sort of thing that hangs at the end of a cord. There is an autumn leaf on it, in enamel.', pose: [0.15, 0.3, 0.3, 1.25], model: pullModel },
  greenkey: { name: 'A green key', line: 'A copper key gone green, with three rings like a clover. The tag says "Conservatory. Wipe your feet."', pose: [0, 0.35, -0.6, 1.05], model: (m) => { const g = new THREE.Group(); g.add(keyShape(verdigris(), [[0, 0.011], [0.0095, 0.011]], { bow: 3, ring: 0.015 }), tag(m, 0x4c6b3a)); return g; } },
  modelkey: { name: 'The Model Room key', line: 'A plain steel key, wet with salt water. The tag says "Model Room. Yes, really."', pose: [0, 0.35, -0.6, 1.05], model: (m) => { const g = new THREE.Group(); g.add(keyShape(m.steel, [[0, 0.007], [0.006, 0.014], [0.012, 0.007], [0.018, 0.012]]), tag(m, 0x2c5a6a)); return g; } },
};
let green: THREE.MeshStandardMaterial | null = null;
export const verdigris = () => (green ??= new THREE.MeshStandardMaterial({ color: 0x5f9a86, roughness: 0.55, metalness: 0.35, name: 'verdigris' }));
