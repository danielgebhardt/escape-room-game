/** The Audience: five turned and painted figures. Built as tall as they stand in the Model Room (about four feet); in the hand they are a twelfth of that. */
import * as THREE from 'three';
import { ball, box, cyl, Kit, limbs, slab, torus, tube, type P2, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import type { Figure } from '../puzzles/watchers.ts';

/** how high the eyes are, the same for all of them */
export const EYE = 1.02;
export interface Watcher { g: THREE.Group; heart: THREE.MeshStandardMaterial; eyes: THREE.MeshStandardMaterial }
const TINT: Record<Figure, number> = { admiral: 0x23406e, baker: 0xd9cfba, clerk: 0x35402c, dancer: 0xb4566a, empress: 0x7c1f24 };

export function buildWatcher(m: Mats, f: Figure): Watcher {
  const k = new Kit(), gloss = 0.34, main = m.plain(TINT[f], gloss), skin = m.plain(0xd9ab80, 0.42), dark = m.plain(0x241814, 0.4), red = m.plain(0xa03428, 0.4), white = m.plain(0xe6dcc6, 0.42), gold = m.gold;
  const heart = new THREE.MeshStandardMaterial({ color: 0x3a1c12, emissive: 0xff8a30, emissiveIntensity: 0, roughness: 0.15 }), eyes = new THREE.MeshStandardMaterial({ color: 0x6a5a3a, emissive: 0xffd890, emissiveIntensity: 2.2, roughness: 0.2 });
  // a turned foot, the same for all, and a neck
  k.lathe(m.walnut, [[0, 0], [0.2, 0], null, [0.205, 0.02], [0.2, 0.045], [0.17, 0.06], [0.165, 0.075], null, [0, 0.075]], [0, 0, 0], { seg: 40 });
  k.add(gold, torus(0.186, 0.007, 40, 6), { at: [0, 0.056, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  k.add(skin, cyl(0.045, 0.1, 20), { at: [0, 0.86, 0] });
  // the head: a ball, a nose, red cheeks, a mouth
  const hy = 1.0;
  k.add(skin, ball(0.135, 32), { at: [0, hy, 0], scale: [1, 1.08, 1] }); k.add(skin, ball(0.026, 14), { at: [0, hy - 0.022, 0.138] });
  for (const s of [-1, 1]) {
    k.add(red, cyl(0.026, 0.004, 20), { at: [s * 0.078, hy - 0.045, 0.106], rot: [Math.PI / 2 + 0.3, 0, -s * 0.62], cast: false });
    k.add(dark, torus(0.029, 0.006, 20, 6), { at: [s * 0.052, hy + 0.022, 0.124], rot: [0, s * 0.4, 0], cast: false });
    k.add(dark, tube([[s * 0.022, hy + 0.066, 0.128], [s * 0.05, hy + 0.076, 0.12], [s * 0.082, hy + 0.066, 0.104]], 0.005, 10, 5), { cast: false });
  }
  k.add(red, tube([[-0.03, hy - 0.072, 0.121], [0, hy - 0.082, 0.122], [0.03, hy - 0.072, 0.121]], 0.006, 12, 6), { cast: false });
  const arm = (a: V3, b: V3, c: V3, mat: THREE.Material, r = 0.034) => { k.add(mat, tube([a, b, c], r, 16, 12)); k.add(skin, ball(r * 1.15, 14), { at: c }); };
  if (f === 'admiral') {
    k.lathe(main, [[0, 0.075], [0.15, 0.075], [0.145, 0.3], [0.12, 0.44], [0.135, 0.6], [0.165, 0.74], [0.13, 0.82], [0.05, 0.86]], [0, 0, 0], { seg: 36 });
    k.lathe(white, [[0.151, 0.076], [0.152, 0.22], [0.1495, 0.24]], [0, 0, 0], { seg: 36 }); k.add(gold, torus(0.123, 0.012, 36, 8), { at: [0, 0.45, 0], rot: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) { k.add(gold, ball(0.062, 18), { at: [s * 0.158, 0.77, 0], scale: [1, 0.45, 0.9] }); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI - Math.PI / 2; k.add(gold, cyl(0.008, 0.05, 6), { at: [s * (0.158 + Math.cos(a) * 0.05), 0.735, Math.sin(a) * 0.05] }); } for (let i = 0; i < 3; i++) k.add(gold, ball(0.012, 10), { at: [s * 0.045, 0.52 + i * 0.085, 0.128 + i * 0.012] }); arm([s * 0.17, 0.74, 0], [s * 0.21, 0.6, 0.04], [s * 0.1, 0.5, 0.16], main); }
    // a two-cornered hat
    const h = new THREE.Shape(); h.moveTo(-0.25, 0); h.quadraticCurveTo(-0.12, 0.05, -0.1, 0.15); h.quadraticCurveTo(0, 0.24, 0.1, 0.15); h.quadraticCurveTo(0.12, 0.05, 0.25, 0); h.quadraticCurveTo(0, 0.05, -0.25, 0);
    k.add(dark, slab(h, 0.11, 0.02, 16), { at: [0, hy + 0.08, -0.055] }); k.add(gold, tube([[-0.24, hy + 0.09, 0.06], [-0.11, hy + 0.15, 0.062], [-0.09, hy + 0.22, 0.062], [0, hy + 0.285, 0.062], [0.09, hy + 0.22, 0.062], [0.11, hy + 0.15, 0.062], [0.24, hy + 0.09, 0.06]], 0.007, 40, 6), { cast: false }); k.add(red, cyl(0.03, 0.01, 20), { at: [0, hy + 0.2, 0.066], rot: [Math.PI / 2, 0, 0] });
  }
  if (f === 'baker') {
    k.lathe(main, [[0, 0.075], [0.155, 0.075], [0.19, 0.25], [0.2, 0.42], [0.185, 0.6], [0.14, 0.76], [0.05, 0.86]], [0, 0, 0], { seg: 36 });
    k.lathe(m.plain(0x6c8aa0, 0.45), [[0.158, 0.09], [0.194, 0.26], [0.204, 0.42], [0.1965, 0.52]], [0, 0, 0.004], { seg: 36 }); k.add(red, torus(0.075, 0.026, 28, 10), { at: [0, 0.85, 0], rot: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) arm([s * 0.16, 0.7, 0], [s * 0.24, 0.56, 0.08], [s * 0.13, 0.5, 0.22], white, 0.038);
    k.add(m.birch, cyl(0.03, 0.3, 18), { at: [0, 0.5, 0.235], rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) k.add(red, cyl(0.013, 0.07, 12), { at: [s * 0.185, 0.5, 0.235], rot: [0, 0, Math.PI / 2] });
    k.lathe(white, [[0.12, hy + 0.09], [0.128, hy + 0.1], [0.126, hy + 0.17]], [0, 0, 0], { seg: 32 }); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; k.add(white, ball(0.075, 18), { at: [Math.cos(a) * 0.085, hy + 0.215, Math.sin(a) * 0.085] }); } k.add(white, ball(0.1, 20), { at: [0, hy + 0.245, 0] });
  }
  if (f === 'clerk') {
    k.lathe(main, [[0, 0.075], [0.115, 0.075], [0.1, 0.3], [0.092, 0.45], [0.1, 0.6], [0.125, 0.75], [0.1, 0.82], [0.05, 0.86]], [0, 0, 0], { seg: 32 });
    for (const s of [-1, 1]) k.add(white, box(0.05, 0.05, 0.012, 0.004), { at: [s * 0.032, 0.845, 0.066], rot: [0.2, 0, s * 0.4] }); k.add(red, limbs([0, 0.84, 0.076], [0, 0.66, 0.122], 0.009, 0.018, 6));
    arm([-0.12, 0.74, 0], [-0.17, 0.58, 0.05], [-0.07, 0.56, 0.16], main, 0.028); arm([0.12, 0.74, 0], [0.18, 0.6, 0.06], [0.11, 0.64, 0.18], main, 0.028);
    k.in([-0.05, 0.6, 0.185], [-0.9, 0, 0], () => { k.box(red, [0.17, 0.014, 0.13], [0, 0, 0]); k.box(white, [0.16, 0.012, 0.12], [0, 0.012, 0]); }); k.add(white, limbs([0.11, 0.64, 0.2], [0.17, 0.82, 0.16], 0.004, 0.014, 5));
    k.lathe(dark, [[0.19, hy + 0.1], [0.192, hy + 0.108], [0.1, hy + 0.118], [0.098, hy + 0.3], [0.108, hy + 0.36], null, [0, hy + 0.362]], [0, 0, 0], { seg: 36 }); k.add(red, cyl(0.1015, 0.035, 32), { at: [0, hy + 0.14, 0] });
    for (const s of [-1, 1]) k.add(gold, torus(0.038, 0.005, 24, 6), { at: [s * 0.052, hy + 0.022, 0.136], rot: [0, s * 0.35, 0] }); k.add(gold, limbs([-0.016, hy + 0.024, 0.148], [0.016, hy + 0.024, 0.148], 0.004, 0.004, 6));
  }
  if (f === 'dancer') {
    for (const s of [-1, 1]) { k.add(white, tube([[s * 0.03, 0.42, 0], [s * 0.04, 0.24, 0.005], [s * 0.022, 0.09, 0.01]], 0.027, 16, 12)); k.add(main, ball(0.032, 14), { at: [s * 0.022, 0.095, 0.02], scale: [0.9, 0.8, 1.7] }); }
    for (let j = 0; j < 3; j++) { const n = 48, g = new THREE.CylinderGeometry(0.07, 0.235 - j * 0.03, 0.045, n, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + 0.05 * Math.cos(a * 12); p.setXYZ(i, p.getX(i) * q, p.getY(i) + 0.012 * Math.cos(a * 12), p.getZ(i) * q); } g.computeVertexNormals(); const both = [g, g.clone().scale(0.995, 1, 0.995)]; both[1].index!.array.reverse(); both[1].computeVertexNormals(); for (const x of both) k.add(j % 2 ? white : main, x, { at: [0, 0.455 + j * 0.026, 0] }); }
    k.lathe(main, [[0.074, 0.5], [0.062, 0.58], [0.085, 0.72], [0.08, 0.77]], [0, 0, 0], { seg: 28 }); k.lathe(skin, [[0.08, 0.765], [0.078, 0.8], [0.045, 0.85]], [0, 0, 0], { seg: 28 }); k.add(gold, torus(0.064, 0.007, 28, 6), { at: [0, 0.575, 0], rot: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) arm([s * 0.085, 0.78, 0], [s * 0.26, 0.98, 0.02], [s * 0.07, 1.27, 0.02], skin, 0.02);
    k.add(dark, ball(0.139, 28), { at: [0, hy + 0.018, -0.014], scale: [1.01, 1.06, 0.99] }); k.add(skin, ball(0.137, 28), { at: [0, hy - 0.004, 0.012], scale: [0.97, 1.02, 0.98] }); k.add(dark, ball(0.056, 18), { at: [0, hy + 0.175, -0.02] }); k.add(gold, torus(0.044, 0.008, 24, 6), { at: [0, hy + 0.143, -0.015], rot: [Math.PI / 2, 0, 0] });
  }
  if (f === 'empress') {
    k.lathe(main, [[0, 0.075], [0.2, 0.075], [0.21, 0.12], [0.18, 0.3], [0.125, 0.48], [0.095, 0.58], [0.12, 0.7], [0.11, 0.79], [0.05, 0.85]], [0, 0, 0], { seg: 40 });
    k.lathe(gold, [[0.2, 0.076], [0.214, 0.12], [0.206, 0.145]], [0, 0, 0], { seg: 40 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.add(gold, limbs([Math.cos(a) * 0.196, 0.2, Math.sin(a) * 0.196], [Math.cos(a) * 0.128, 0.47, Math.sin(a) * 0.128], 0.006, 0.004, 5), { cast: false }); }
    k.add(gold, torus(0.098, 0.012, 32, 8), { at: [0, 0.575, 0], rot: [Math.PI / 2, 0, 0] });
    // a ruff like a plate
    for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; k.add(white, limbs([Math.cos(a) * 0.05, 0.862, Math.sin(a) * 0.05], [Math.cos(a) * 0.168, 0.868 + (i % 2) * 0.026, Math.sin(a) * 0.168], 0.01, 0.02, 6)); }
    for (const s of [-1, 1]) arm([s * 0.115, 0.76, 0], [s * 0.2, 0.62, 0.05], [s * 0.05, 0.54, 0.14], main, 0.032);
    k.add(dark, ball(0.141, 28), { at: [0, hy + 0.024, -0.018], scale: [1.08, 1.05, 0.98] }); k.add(skin, ball(0.137, 28), { at: [0, hy - 0.004, 0.012], scale: [0.98, 1.02, 0.98] });
    k.lathe(gold, [[0.092, hy + 0.12], [0.1, hy + 0.125], [0.104, hy + 0.165]], [0, 0, 0], { seg: 32 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; k.add(gold, limbs([Math.cos(a) * 0.102, hy + 0.15, Math.sin(a) * 0.102], [Math.cos(a) * 0.125, hy + 0.24, Math.sin(a) * 0.125], 0.018, 0.003, 6)); k.add(i % 2 ? red : white, ball(0.012, 10), { at: [Math.cos(a) * 0.127, hy + 0.245, Math.sin(a) * 0.127] }); }
  }
  // a glass on the chest that lights up when somebody looks
  const z = { admiral: 0.158, baker: 0.17, clerk: 0.122, dancer: 0.086, empress: 0.12 }[f], y = { admiral: 0.72, baker: 0.66, clerk: 0.7, dancer: 0.68, empress: 0.68 }[f];
  k.add(gold, torus(0.032, 0.007, 28, 8), { at: [0, y, z], cast: false });
  const g = k.build();
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.031, 20, 12), heart); h.position.set(0, y, z); h.scale.z = 0.5; g.add(h);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 10), eyes); e.position.set(s * 0.052, hy + 0.022, 0.122); g.add(e); }
  return { g, heart, eyes };
}
export type { P2 };
