/** Things carried that come from this room: names, lines and models. */
import * as THREE from 'three';
import { ball, box, Kit, limbs, slab, torus, tube } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import type { Marble, NurseryItem } from '../story/nursery.ts';
import { keyShape } from './keys.ts';
import type { Thing } from './thing.ts';

const HUE: Record<Marble, number> = { heed: 0x4a86c8, use: 0xc84a34, time: 0x4c9a58 };
/** a glass marble, 0.08 across, with something small inside: an eye, a spoon, a leaf */
export function marbleModel(m: Mats, w: Marble): THREE.Group {
  const g = new THREE.Group(), k = new Kit(), c = m.plain(HUE[w], 0.35), pale = m.plain(0xf2ead2, 0.3);
  if (w === 'heed') { k.add(pale, ball(0.021, 26), { scale: [1.35, 0.86, 0.7] }); k.add(c, ball(0.0125, 20), { at: [0, 0, 0.0085], scale: [1, 1, 0.7] }); k.add(m.black, ball(0.0062, 14), { at: [0, 0, 0.0145], scale: [1, 1, 0.7] }); }
  if (w === 'use') { k.in([0, -0.002, 0], [0, 0, -0.6], () => { k.add(c, ball(0.0125, 22), { at: [0, 0.0145, 0], scale: [0.86, 1.2, 0.42] }); k.add(c, limbs([0, 0.002, 0], [0, -0.026, 0], 0.0034, 0.0046)); }); }
  if (w === 'time') { const s = new THREE.Shape(); s.moveTo(0, 0.027); s.bezierCurveTo(0.021, 0.014, 0.018, -0.011, 0, -0.018); s.bezierCurveTo(-0.018, -0.011, -0.021, 0.014, 0, 0.027); k.in([0, 0, 0], [0, 0, -0.5], () => { k.add(c, slab(s, 0.006, 0.002), { at: [0, 0, -0.003] }); k.add(pale, tube([[0, -0.027, 0], [0.001, -0.01, 0.0035], [0, 0.02, 0.0035]], 0.0015, 16, 6)); }); }
  g.add(k.build());
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.04, 36, 24), new THREE.MeshPhysicalMaterial({ color: HUE[w], transparent: true, opacity: 0.24, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false })); g.add(glass);
  return g;
}
function sheetModel(m: Mats): THREE.Group {
  const k = new Kit(), c = m.plain(0xc6bda8, 0.95); for (let i = 0; i < 6; i++) k.add(c, box(0.09 - i * 0.0012, 0.0075, 0.066 - (i % 2) * 0.002, 0.0036), { at: [(i % 2) * 0.0012, -0.02 + i * 0.0078, 0] }); for (const y of [-0.0125, 0.003, 0.0185]) k.add(c, limbs([-0.043, y, 0.033], [0.043, y, 0.033], 0.0036)); k.add(m.plain(0x8a7a5a, 0.9), torus(0.0005, 0.0003, 6, 4)); return k.build();
}
export const NURSERY_THINGS: Record<NurseryItem, Thing> = {
  dustsheet: { name: 'A dust sheet', line: 'A large, soft sheet. It is what you put over something when you do not mean to look at it for a while.', pose: [0.5, 0.5, 0, 1], model: sheetModel },
  heedmarble: { name: 'A blue marble', line: 'There is a little eye in the glass. Whichever way I turn it, it is looking at something carefully.', pose: [0, 0.2, 0, 1.1], model: (m) => marbleModel(m, 'heed') },
  usemarble: { name: 'A red marble', line: 'There is a little spoon in the glass. It is worn down on one side, the way real ones are.', pose: [0, 0.2, 0, 1.1], model: (m) => marbleModel(m, 'use') },
  timemarble: { name: 'A green marble', line: 'There is a little leaf in the glass. I could swear that it was smaller when I picked it up.', pose: [0, 0.2, 0, 1.1], model: (m) => marbleModel(m, 'time') },
  towerkey: { name: 'The Winding Room key', line: 'A thin key of blue steel. The teeth are cut like a little row of roofs. The price tag is gone.', pose: [0, 0.35, -0.6, 1], model: (m) => { const g = keyShape(m.steel, [[0, 0.012], [0.0065, 0.007], [0.013, 0.012], [0.0195, 0.007]], { bow: 3 }), blue = m.steel.clone(); blue.color.setRGB(0.38, 0.62, 1.25); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = blue; }); return g; } },
};
