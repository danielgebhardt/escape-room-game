/** Things carried that come from this room: names, lines and models. The big ones are built as large as they stand in the room; in the hand they are a twelfth of that. */
import * as THREE from 'three';
import { ball, box, cyl, Kit, limbs, torus, type P2 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { carve, sculpt, slabbox, sph, type Sdf } from '../gfx/sculpt.ts';
import type { Figure } from '../puzzles/watchers.ts';
import type { ModelItem } from '../story/model.ts';
import { buildWatcher } from './audience.ts';
import { keyShape } from './keys.ts';
import type { Thing } from './thing.ts';

const TWELFTH = 1 / 12;
const small = (g: THREE.Object3D, s = TWELFTH, y = 0) => { g.scale.multiplyScalar(s); g.position.y = y; const o = new THREE.Group(); o.add(g); return o; };
/** the thimble as a bucket: open at the top, a foot high */
export function buildThimble(m: Mats): THREE.Group {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const px = i * 64 + (j % 2 ? 48 : 16), py = j * 64 + 32, g = x.createRadialGradient(px, py, 0, px, py, 24); g.addColorStop(0, '#000'); g.addColorStop(0.6, '#444'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 24, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 4);
  const dent = new THREE.MeshStandardMaterial({ color: 0xc89a4c, metalness: 1, roughness: 0.32, bumpMap: t, bumpScale: 5, side: THREE.DoubleSide });
  const g = new THREE.CylinderGeometry(0.158, 0.128, 0.235, 56, 1, true).translate(0, 0.148, 0), k = new Kit();
  k.lathe(m.brass, [[0, 0.004], [0.09, 0.004], [0.115, 0.012], [0.129, 0.032]], [0, 0, 0], { seg: 56 }); k.lathe(m.brass, [[0.158, 0.262], [0.168, 0.266], [0.17, 0.29], [0.164, 0.3], [0.153, 0.298], [0.15, 0.262]], [0, 0, 0], { seg: 56 });
  k.add(m.brass, torus(0.16, 0.005, 56, 6), { at: [0, 0.253, 0], rot: [Math.PI / 2, 0, 0], cast: false }); k.lathe(m.oldbrass, [[0.127, 0.036], [0.11, 0.02], [0, 0.016]], [0, 0, 0], { seg: 40 });
  const o = k.build(), b = new THREE.Mesh(g, dent); b.castShadow = b.receiveShadow = true; o.add(b);
  return o;
}
/** the great key, three and a half feet of iron */
export const buildGreatKey = (m: Mats): THREE.Group => { const g = keyShape(m.plain(0x8b8f96, 0.36, 0.85), [[0, 0.018], [0.0078, 0.011], [0.0156, 0.018]], { bow: 3, ring: 0.015 }); g.scale.setScalar(12); const o = new THREE.Group(); o.add(g); return o; };
/** a wedge of cheese a foot and a half long */
export function buildCheese(m: Mats): THREE.Group {
  const n: [number, number] = [Math.sin(0.42), Math.cos(0.42)], wedge: Sdf = (x, y, z) => Math.max(slabbox([0, 0.09, 0], [0.23, 0.09, 0.2], 0.012)(x, y, z), (Math.abs(z) * n[1] + (x - 0.22) * n[0]) - 0.004);
  const f = carve(0.012, wedge, ...([[-0.12, 0.16, 0.05, 0.04], [0.02, 0.19, -0.02, 0.035], [-0.2, 0.08, 0.02, 0.05], [-0.05, 0.05, 0.125, 0.035], [-0.14, 0.02, -0.17, 0.05], [0.06, 0.1, 0.085, 0.024], [-0.06, 0.13, -0.12, 0.03], [-0.19, 0.15, -0.12, 0.03]] as number[][]).map(([x, y, z, r]) => sph([x, y, z], r)));
  const mesh = new THREE.Mesh(sculpt(f, [-0.26, -0.02, -0.23], [0.26, 0.21, 0.23], 0.0115), new THREE.MeshPhysicalMaterial({ color: 0xe2ac3c, roughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color(0xffe0a0) }));
  mesh.castShadow = mesh.receiveShadow = true; void m;
  const g = new THREE.Group(); g.add(mesh); return g;
}
/** a doll's lamp, an inch high, with a light that needs nothing */
export function buildDollLamp(m: Mats): THREE.Group {
  const k = new Kit();
  k.lathe(m.brass, [[0, 0], [0.0088, 0], null, [0.009, 0.0012], [0.0072, 0.0026], [0.0064, 0.0034]], [0, 0, 0], { seg: 24 }); k.lathe(m.brass, [[0.0066, 0.0166], [0.0078, 0.0172], [0.006, 0.0205], [0.0026, 0.0225], [0, 0.0228]], [0, 0, 0], { seg: 24 });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.add(m.brass, limbs([Math.cos(a) * 0.0067, 0.003, Math.sin(a) * 0.0067], [Math.cos(a) * 0.0067, 0.017, Math.sin(a) * 0.0067], 0.0005, 0.0005, 5)); }
  k.add(m.brass, torus(0.0042, 0.0005, 20, 5, Math.PI), { at: [0, 0.0222, 0] });
  const g = k.build(), core = new THREE.Mesh(ball(0.0044, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.4, 1.5) })); core.position.y = 0.0098; core.scale.y = 1.35; g.add(core);
  return g;
}
export const buildStairKey = (m: Mats) => keyShape(m.steel, [[0, 0.013], [0.0075, 0.008], [0.015, 0.013]]);
/** tweezers holding something too small for fingers */
function tweezed(m: Mats, thing: THREE.Object3D): THREE.Group {
  const k = new Kit(); for (const s of [-1, 1]) k.add(m.steel, limbs([s * 0.0011, 0.004, 0], [s * 0.0042, 0.055, 0], 0.0006, 0.0021, 4)); k.add(m.steel, box(0.0125, 0.012, 0.0032, 0.001), { at: [0, 0.059, 0] });
  const g = k.build(); g.add(thing); g.rotation.z = -0.6; const o = new THREE.Group(); g.position.set(-0.014, -0.012, 0); o.add(g); return o;
}
const watcher = (f: Figure): Thing['model'] => (m) => small(buildWatcher(m, f).g, TWELFTH, -0.055);
const P: Thing['pose'] = [0.12, 0.45, 0, 0.92];
export const MODEL_THINGS: Record<ModelItem, Thing> = {
  cupkey: { name: 'An iron key', line: 'The same key, at a size I can respect. The one on the wall has gone. I suppose I am holding it.', pose: [0, 0.35, -0.6, 1], model: (m) => small(buildGreatKey(m)) },
  thimble: { name: 'A thimble', line: 'A brass thimble. It was a bucket until I picked it up. I prefer it this way, and so would most buckets.', pose: [0.45, 0.4, 0.15, 3.6], model: (m) => small(buildThimble(m), TWELFTH, -0.0125) },
  admiral: { name: 'The Admiral', line: 'A painted admiral, four inches high. His head is glued. He looks the way he looks.', pose: P, model: watcher('admiral') },
  baker: { name: 'The Baker', line: 'A painted baker with a rolling pin. I looked for a family likeness to three appraisers I have heard of.', pose: P, model: watcher('baker') },
  clerk: { name: 'The Clerk', line: 'A painted clerk with a ledger. His handwriting is only a wavy line, but it is a very neat wavy line.', pose: P, model: watcher('clerk') },
  tinydancer: { name: 'A tiny dancer', line: 'The dancer from the high shelf. She was four inches tall up there. Down here I need tweezers.', pose: [0, 0.3, 0, 1.15], model: (m) => { const g = small(buildWatcher(m, 'dancer').g, TWELFTH * TWELFTH); g.position.y = -0.0065; return tweezed(m, g); } },
  dancer: { name: 'The Dancer', line: 'A painted dancer with her arms up. She is four inches tall again, and she does not seem to have minded.', pose: P, model: watcher('dancer') },
  empress: { name: 'The Empress', line: 'A painted empress. She was taller than my shoulder a moment ago. She has kept the expression.', pose: P, model: watcher('empress') },
  dolllamp1: { name: 'A doll\'s lamp', line: 'A lamp for a doll\'s house, an inch high. It is lit, and I cannot find out by what.', pose: [0.2, 0.4, 0.1, 3.6], model: (m) => small(buildDollLamp(m), 1, -0.0115) },
  dolllamp2: { name: 'Another doll\'s lamp', line: 'The second of two. The label underneath says "Not for company."', pose: [0.2, -0.3, -0.12, 3.6], model: (m) => small(buildDollLamp(m), 1, -0.0115) },
  inchcheese: { name: 'A crumb of cheese', line: 'Cheese from the tin, a little more than an inch long. It is seven years old and in better condition than most of the furniture.', pose: [0.5, 0.5, 0, 2.2], model: (m) => small(buildCheese(m), TWELFTH, -0.0075) },
  tinykey: { name: 'A very small key', line: 'A key the length of an eyelash, with a tag that I cannot read. It would fit the little gate in the model. I would like to open the big one.', pose: [0, 0.3, 0, 1.15], model: (m) => { const g = small(buildStairKey(m), TWELFTH * 1.4); g.position.y = -0.002; return tweezed(m, g); } },
  stairkey: { name: 'The stair key', line: 'An iron key with a tag: "Up." It has been smaller than this, and it has not forgotten.', pose: [0, 0.35, -0.6, 1], model: buildStairKey },
};
void cyl; export type { P2 };
