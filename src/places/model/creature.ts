/** Inch the mouse, and one very large hand. Both are built at the size they have in the room; in the model Inch is a twelfth of that. */
import * as THREE from 'three';
import { ball, boxUV, cyl, Kit, limbs, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { carve, egg, limb, melt, sculpt, slabbox, sph, type Sdf } from '../../gfx/sculpt.ts';

let fur: THREE.MeshPhysicalMaterial | null = null;
function furry(): THREE.MeshPhysicalMaterial {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d')!; x.fillStyle = '#6d5a48'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
  // short hairs lying one way, wrapping round the edges
  for (let i = 0; i < 15000; i++) { const px = Math.random() * N, py = Math.random() * N, l = 9 + Math.random() * 14, a = Math.PI / 2 + (Math.random() - 0.5) * 0.7, v = Math.random(); x.strokeStyle = v < 0.5 ? `rgba(46,36,28,${0.25 + v * 0.5})` : `rgba(${150 + v * 50},${124 + v * 40},${96 + v * 30},${0.12 + (v - 0.5) * 0.5})`; x.lineWidth = 0.7 + Math.random(); for (const ox of [0, px > N - 24 ? -N : N]) for (const oy of [0, py > N - 24 ? -N : N]) { if (ox && px > 24 && px < N - 24) continue; if (oy && py > 24 && py < N - 24) continue; x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(3.4, 3.4);
  const b = new THREE.CanvasTexture(c); b.wrapS = b.wrapT = THREE.RepeatWrapping; b.repeat.set(3.4, 3.4);
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: b, bumpScale: 2.2, roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x8a745c) });
}
export interface Mouse { g: THREE.Group; key: THREE.Object3D; eyes: THREE.MeshStandardMaterial; ears: THREE.Object3D[]; tail: THREE.Object3D }
const pinkOf = (m: Mats) => m.plain(0xc98a7c, 0.55);
function ear(m: Mats, f: THREE.Material): THREE.Group {
  const k = new THREE.Group(), o = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(0.098, 0.108, 0.035), f), i = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(0.086, 0.096, -0.02), new THREE.MeshStandardMaterial({ color: 0xbf8274, roughness: 0.6, side: THREE.DoubleSide }));
  o.castShadow = true; k.add(o, i); void m; return k;
}
/** `sits`: up on her haunches with her paws together, else on all fours. She looks to +z. */
export function buildMouse(m: Mats, sits: boolean, key: THREE.Object3D): Mouse {
  fur ??= furry();
  const g = new THREE.Group(), pink = pinkOf(m), k = new Kit(), step = 0.0135;
  let body: Sdf, head: V3, tilt: number;
  if (sits) {
    head = [0, 0.56, 0.1]; tilt = 0.12;
    body = melt(0.09, egg([0, 0.2, -0.04], [0.2, 0.215, 0.2]), egg([0, 0.36, 0.0], [0.145, 0.2, 0.135], 0, 0.15), egg([-0.13, 0.12, 0.05], [0.085, 0.115, 0.14]), egg([0.13, 0.12, 0.05], [0.085, 0.115, 0.14]), limb([-0.1, 0.37, 0.08], [-0.085, 0.31, 0.19], 0.045, 0.028), limb([0.1, 0.37, 0.08], [0.085, 0.31, 0.19], 0.045, 0.028), limb([-0.085, 0.31, 0.19], [-0.035, 0.35, 0.235], 0.028, 0.02), limb([0.085, 0.31, 0.19], [0.035, 0.35, 0.235], 0.028, 0.02));
    for (const s of [-1, 1]) { k.add(pink, limbs([s * 0.13, 0.022, 0.05], [s * 0.145, 0.02, 0.25], 0.032, 0.026, 10)); for (let i = -1; i < 2; i++) { k.add(pink, limbs([s * 0.145 + i * 0.018, 0.018, 0.24], [s * 0.15 + i * 0.03, 0.013, 0.3], 0.013, 0.007, 7)); k.add(pink, limbs([s * 0.032 + i * 0.008, 0.352, 0.235], [s * 0.014 + i * 0.012, 0.366 + i * 0.012, 0.268], 0.01, 0.005, 6)); } }
  } else {
    head = [0, 0.225, 0.33]; tilt = 0.05;
    body = melt(0.1, egg([0, 0.19, -0.1], [0.17, 0.165, 0.24]), egg([0, 0.19, 0.14], [0.115, 0.12, 0.17]), limb([-0.13, 0.12, -0.16], [-0.13, 0.05, -0.08], 0.07, 0.03), limb([0.13, 0.12, -0.16], [0.13, 0.05, -0.08], 0.07, 0.03), limb([-0.08, 0.12, 0.2], [-0.085, 0.04, 0.27], 0.04, 0.022), limb([0.08, 0.12, 0.2], [0.085, 0.04, 0.2], 0.04, 0.022));
    for (const [x, z] of [[-0.13, -0.05], [0.13, -0.05], [-0.085, 0.29], [0.085, 0.22]]) for (let i = -1; i < 2; i++) k.add(pink, limbs([x, 0.02, z - 0.03], [x + i * 0.02, 0.01, z + 0.04], 0.018, 0.007, 7));
  }
  const [hx, hy, hz] = head, c = Math.cos(tilt), s0 = Math.sin(tilt), at = (x: number, y: number, z: number): V3 => [hx + x, hy + y * c - z * s0, hz + y * s0 + z * c];
  const skull = melt(0.06, egg(at(0, 0, 0), [0.115, 0.112, 0.125], 0, tilt), limb(at(0, -0.018, 0.08), at(0, -0.036, 0.185), 0.072, 0.03), sph(at(-0.055, -0.04, 0.07), 0.05), sph(at(0.055, -0.04, 0.07), 0.05));
  const whole = melt(0.07, body, skull), eyed = carve(0.02, whole, sph(at(-0.085, 0.03, 0.09), 0.026), sph(at(0.085, 0.03, 0.09), 0.026));
  const mesh = new THREE.Mesh(sculpt(eyed, [-0.27, -0.01, -0.4], [0.27, sits ? 0.74 : 0.42, 0.6], step), fur); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
  const eyes = new THREE.MeshStandardMaterial({ color: 0x0c0908, roughness: 0.06, emissive: 0xffc070, emissiveIntensity: 0 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), eyes); e.position.set(...at(s * 0.08, 0.028, 0.086)); g.add(e); }
  k.add(pink, ball(0.022, 16), { at: at(0, -0.026, 0.216), scale: [1.15, 0.85, 0.8] });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.add(m.bone, tube([at(s * 0.03, -0.036, 0.18), at(s * 0.13, -0.03 + i * 0.018 - 0.03, 0.19 - i * 0.012), at(s * 0.23, -0.05 + i * 0.036 - 0.05, 0.15 - i * 0.02)], 0.0013, 10, 4), { cast: false });
  const ears = [-1, 1].map((s) => { const e = ear(m, fur!); e.position.set(...at(s * 0.09, 0.105, -0.02)); e.rotation.set(-0.12, s * 0.35, -s * 0.42); g.add(e); return e; });
  // the tail lies round her
  const tp: V3[] = sits ? [[0, 0.05, -0.2], [0.02, 0.022, -0.33], [0.18, 0.018, -0.42], [0.36, 0.016, -0.32], [0.42, 0.014, -0.12], [0.36, 0.012, 0.06]] : [[0, 0.13, -0.3], [0.01, 0.07, -0.42], [0.05, 0.05, -0.56], [-0.03, 0.05, -0.7], [-0.02, 0.07, -0.85]];
  const curve = new THREE.CatmullRomCurve3(tp.map((p) => new THREE.Vector3(...p))), tg = new THREE.TubeGeometry(curve, 48, 0.02, 9); { const p = tg.attributes.position, v = new THREE.Vector3(), o = new THREE.Vector3(); for (let i = 0; i <= 48; i++) { curve.getPointAt(i / 48, o); const q = 1 - 0.8 * (i / 48); for (let j = 0; j <= 9; j++) { const n = i * 10 + j; v.fromBufferAttribute(p, n).sub(o).multiplyScalar(q).add(o); p.setXYZ(n, v.x, v.y, v.z); } } }
  const tail = new THREE.Mesh(tg, pink); tail.castShadow = true; g.add(tail);
  // a ribbon round her neck with the key on it
  const ny = sits ? 0.462 : 0.2, nz = sits ? 0.055 : 0.235;
  k.add(m.plain(0x9a1f22, 0.6), torus(sits ? 0.128 : 0.112, 0.011, 40, 8), { at: [0, ny, nz], rot: sits ? [Math.PI / 2 + 0.28, 0, 0] : [0.25, 0, 0] });
  key.position.set(sits ? 0.03 : 0, sits ? 0.405 : 0.045, sits ? 0.285 : 0.265); key.rotation.set(0.1, 0, sits ? 0.2 : 0.12); if (sits) key.scale.setScalar(1.7); g.add(key);
  g.add(k.build());
  return { g, key, eyes, ears, tail };
}
export const forget = () => { fur = null; };

/** A gloved right hand reaching down, its first finger pointing along -y. Seven feet long. At the wrist, between glove and sleeve, there is a gap. */
export function buildHand(m: Mats) {
  const g = new THREE.Group(), glove = m.leather.clone(); glove.map = null; glove.color.set(0x6c7178); glove.roughnessMap = null; glove.metalnessMap = null; glove.metalness = 0; glove.roughness = 0.9; glove.normalScale.setScalar(0.22); glove.userData.tile = 1;
  // in inches of a hand, then made twelve times as large
  const f: Sdf = melt(0.012, slabbox([0, 0, 0], [0.042, 0.048, 0.017], 0.016), limb([-0.03, -0.04, 0], [-0.034, -0.085, 0.004], 0.0115, 0.0105), limb([-0.034, -0.085, 0.004], [-0.034, -0.125, 0.002], 0.0105, 0.0088),
    limb([-0.008, -0.044, 0.002], [-0.008, -0.074, 0.02], 0.0118, 0.011), limb([-0.008, -0.074, 0.02], [-0.008, -0.05, 0.038], 0.011, 0.0095), limb([0.013, -0.042, 0.002], [0.013, -0.07, 0.02], 0.0112, 0.0105), limb([0.013, -0.07, 0.02], [0.013, -0.046, 0.036], 0.0105, 0.009),
    limb([0.032, -0.036, 0.002], [0.032, -0.058, 0.017], 0.01, 0.0095), limb([0.032, -0.058, 0.017], [0.032, -0.038, 0.031], 0.0095, 0.008), limb([-0.036, 0.018, 0.006], [-0.052, -0.02, 0.026], 0.0145, 0.0115), limb([-0.052, -0.02, 0.026], [-0.032, -0.048, 0.038], 0.0115, 0.0095), limb([0, 0.04, 0], [0, 0.074, 0], 0.031, 0.029));
  const me = new THREE.Mesh(sculpt(f, [-0.075, -0.14, -0.04], [0.06, 0.1, 0.056], 0.0036), glove); boxUV(me.geometry, 'y', false); me.castShadow = me.receiveShadow = true;
  const k = new Kit();
  // three seams on the back, a cuff, then the gleam, then a gray sleeve
  for (const x of [-0.018, 0.002, 0.021]) k.add(m.black, tube([[x, -0.036, -0.018], [x, 0, -0.0192], [x * 0.8, 0.034, -0.0185]], 0.0008, 16, 5));
  k.lathe(m.cloth, [[0.034, 0.066], [0.0355, 0.07], [0.0355, 0.088], [0.033, 0.09]], [0, 0, 0], { seg: 40 });
  k.add(m.brass, ball(0.0235, 32), { at: [0, 0.104, 0] }); k.lathe(m.brass, [[0.018, 0.084], [0.028, 0.088], [0.028, 0.094], [0.02, 0.097]], [0, 0, 0], { seg: 40 }); k.lathe(m.brass, [[0.02, 0.113], [0.029, 0.116], [0.029, 0.124], [0.022, 0.128]], [0, 0, 0], { seg: 40 }); for (let i = 0; i < 10; i++) { const a = i * 0.628; k.add(m.steel, cyl(0.0018, 0.003, 8), { at: [Math.cos(a) * 0.0285, 0.12, Math.sin(a) * 0.0285], rot: [Math.PI / 2, 0, Math.PI / 2 - a] }); }
  k.lathe(m.cloth, [[0.026, 0.126], [0.048, 0.127], [0.05, 0.133], [0.052, 0.3], [0.06, 0.62]], [0, 0, 0], { seg: 40 }); k.add(m.brass, cyl(0.006, 0.003, 16), { at: [0.05, 0.15, 0.006], rot: [0, 0, Math.PI / 2] });
  const o = k.build(); o.add(me); o.scale.setScalar(12); g.add(o);
  return g;
}
