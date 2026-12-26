/** Toys in three pieces: a head, a body and a foot, each of wood, tin or brass. Whatever turns on them is painted red. */
import * as THREE from 'three';
import { ball, box, cyl, Kit, lathe, limbs, prof, torus, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { type Part, type Stuff, STUFFS } from '../../puzzles/pricing.ts';

/** how high each piece is, from the head down */
export const TALL = [0.108, 0.128, 0.1];
/** where each piece starts above the floor */
export const BASE = [TALL[1] + TALL[2], TALL[2], 0];
export interface ToyMats { stuff: Record<Stuff, THREE.Material>; red: THREE.Material; dark: THREE.Material; white: THREE.Material; paint: THREE.Material[]; axle: THREE.Material }
export function toyMats(m: Mats): ToyMats {
  const tin = m.steel.clone(); tin.name = 'tin'; tin.color.setRGB(0.62, 0.86, 1.22); tin.userData.tile = m.steel.userData.tile;
  const wood = m.birch.clone(); wood.name = 'toywood'; wood.color.setRGB(1.0, 0.86, 0.72); wood.userData.tile = m.birch.userData.tile;
  return { stuff: { wood, tin, brass: m.brass }, red: m.plain(0xa8140e, 0.42), dark: m.plain(0x0b0a0a, 0.25), white: m.plain(0xe6dcc4, 0.5), paint: [m.plain(0x1d3f6e, 0.55), m.plain(0x2f5a36, 0.55), m.plain(0xc9bfa2, 0.6)], axle: m.iron };
}
/** a thing that turns, on its own, so that it can: where it sits, which way its axle points */
export interface Spinner { g: THREE.Group; axis: 'x' | 'y' | 'z' }

const wheel = (k: Kit, t: ToyMats) => { k.add(t.red, cyl(0.0265, 0.013, 26), { rot: [Math.PI / 2, 0, 0] }); k.add(t.white, torus(0.0165, 0.0022, 24, 6), { at: [0, 0, 0.0065] }); k.add(t.axle, cyl(0.006, 0.018, 14), { rot: [Math.PI / 2, 0, 0] }); k.add(t.white, cyl(0.0028, 0.003, 10), { at: [0.0165, 0, 0.007], rot: [Math.PI / 2, 0, 0] }); };
const propeller = (k: Kit, t: ToyMats) => { k.add(t.axle, cyl(0.0032, 0.026, 10), { at: [0, -0.008, 0] }); for (const s of [-1, 1]) k.add(t.red, box(0.048, 0.004, 0.018, 0.0018), { at: [s * 0.027, 0.004, 0], rot: [s * 0.4, 0, 0] }); k.add(t.red, ball(0.0075, 14), { at: [0, 0.006, 0] }); };
/** a butterfly key; it sticks out along x */
const winder = (k: Kit, t: ToyMats) => { k.add(t.axle, limbs([-0.012, 0, 0], [0.02, 0, 0], 0.0042)); for (const s of [-1, 1]) k.add(t.red, torus(0.0125, 0.0046, 22, 8), { at: [0.03, s * 0.0128, 0], scale: [0.9, 1, 1] }); k.add(t.red, ball(0.0065, 12), { at: [0.022, 0, 0] }); };

/** Adds one piece to a kit, its foot at y = 0. With `apart`, turning things become groups of their own. */
export function addPiece(k: Kit, t: ToyMats, row: number, p: Part, apart?: Spinner[]) {
  const mat = t.stuff[p.of];
  const spin = (at: [number, number, number], axis: Spinner['axis'], f: (k: Kit, t: ToyMats) => void) => { if (!apart) { k.in(at, [0, 0, 0], () => f(k, t)); return; } const q = new Kit(); f(q, t); const g = q.build(); g.position.set(...at); apart.push({ g, axis }); };
  if (row === 0) {
    const top = p.of === 'tin' ? 0.1 : p.of === 'wood' ? 0.099 : 0.1;
    if (p.of === 'wood') {
      // a bear, one ear a little off
      k.add(mat, ball(0.05, 26), { at: [0, 0.052, 0], scale: [1.08, 0.98, 0.94] }); k.add(mat, cyl(0.03, 0.012, 22), { at: [0, 0.004, 0] });
      k.add(mat, ball(0.021, 18), { at: [0, 0.041, 0.045], scale: [1.15, 0.85, 0.8] }); k.add(t.dark, ball(0.0068, 12), { at: [0, 0.047, 0.0625], scale: [1.3, 0.8, 0.7] });
      for (const s of [-1, 1]) { k.add(mat, ball(0.0185, 16), { at: [s * 0.041, 0.091 + (s > 0 ? 0.004 : -0.003), 0.004], scale: [1, 1, 0.5] }); k.add(t.dark, ball(0.0056, 12), { at: [s * 0.0195, 0.062, 0.0445] }); }
      k.add(t.dark, torus(0.007, 0.0011, 12, 5, Math.PI), { at: [0, 0.0375, 0.0605], rot: [0.2, 0, Math.PI] });
    } else if (p.of === 'tin') {
      // a sentry with a funnel for a hat
      k.add(mat, cyl(0.042, 0.066, 30, 0.042, 0.003), { at: [0, 0.036, 0] }); k.add(mat, torus(0.0425, 0.0024, 34, 7), { at: [0, 0.008, 0], rot: [Math.PI / 2, 0, 0] }); k.add(mat, torus(0.0425, 0.0024, 34, 7), { at: [0, 0.064, 0], rot: [Math.PI / 2, 0, 0] });
      k.add(mat, lathe(prof([[0.055, 0.066], [0.057, 0.069], null, [0.03, 0.082], [0.011, 0.1], [0.008, 0.104], [0, 0.105]]), 28));
      for (const s of [-1, 1]) { k.add(mat, torus(0.0105, 0.0026, 20, 7), { at: [s * 0.0165, 0.044, 0.0395], rot: [0, s * 0.36, 0] }); k.add(t.dark, ball(0.0086, 12), { at: [s * 0.0165, 0.044, 0.0385], scale: [1, 1, 0.4] }); k.add(mat, cyl(0.007, 0.012, 14), { at: [s * 0.045, 0.036, 0], rot: [0, 0, Math.PI / 2] }); }
      k.add(t.dark, box(0.026, 0.0065, 0.004, 0.001), { at: [0, 0.0215, 0.0408] }); for (let i = -1; i < 2; i++) k.add(mat, box(0.0018, 0.008, 0.005, 0.0004), { at: [i * 0.0066, 0.0215, 0.0412] });
    } else {
      // an owl
      k.add(mat, lathe(prof([[0, 0], [0.032, 0], [0.043, 0.012], [0.05, 0.036], [0.049, 0.06], [0.038, 0.083], [0.018, 0.095], [0, 0.097]]), 34));
      for (const s of [-1, 1]) { k.add(mat, torus(0.0165, 0.0036, 26, 8), { at: [s * 0.0188, 0.055, 0.0445], rot: [-0.12, s * 0.36, 0] }); k.add(t.white, cyl(0.0148, 0.003, 22), { at: [s * 0.0188, 0.055, 0.0432], rot: [Math.PI / 2 - 0.12, 0, -s * 0.36] }); k.add(t.dark, ball(0.0078, 12), { at: [s * 0.018, 0.055, 0.0462], scale: [1, 1, 0.45] }); k.add(mat, lathe([[0.0105, 0], [0.007, 0.012], [0, 0.024]], 12), { at: [s * 0.031, 0.079, 0], rot: [0, 0, -s * 0.42] }); }
      k.add(mat, lathe([[0.0075, 0], [0.005, 0.009], [0, 0.017]], 12), { at: [0, 0.041, 0.047], rot: [2.5, 0, 0] });
    }
    if (p.turns) spin([0, top + 0.014, 0], 'y', propeller);
  } else if (row === 1) {
    const outline: P2[] = p.of === 'wood' ? [[0.034, 0], [0.047, 0.018], [0.053, 0.05], [0.052, 0.076], [0.043, 0.106], [0.03, 0.122]] : p.of === 'tin' ? [[0.045, 0.002], [0.045, 0.03], [0.045, 0.06], [0.045, 0.09], [0.045, 0.112], [0.036, 0.122]] : [[0.054, 0], [0.056, 0.01], [0.047, 0.034], [0.038, 0.066], [0.034, 0.09], [0.022, 0.12]];
    k.add(mat, lathe(prof([[0, outline[0][1]], outline[0], null, ...outline.slice(1), null, [0, 0.128]]), 34));
    if (p.of === 'wood') for (const y of [0.022, 0.1]) k.add(mat, torus(y < 0.05 ? 0.0485 : 0.0455, 0.0024, 34, 7), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    if (p.of === 'tin') { for (const y of [0.007, 0.11]) k.add(mat, torus(0.0455, 0.0026, 34, 7), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.22; k.add(mat, ball(0.0026, 7), { at: [Math.sin(a) * 0.0455, 0.016, Math.cos(a) * 0.0455] }); } }
    if (p.of === 'brass') for (const y of [0.01, 0.034]) k.add(mat, torus(y < 0.02 ? 0.056 : 0.047, 0.002, 36, 7), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    // a painted waistcoat, on the front only, with three buttons; its color goes by the stuff, so that toys which cost the same look the same, here and in the case
    const at = (y: number) => { let i = 0; while (i < outline.length - 2 && outline[i + 1][1] < y) i++; const [a, b] = [outline[i], outline[i + 1]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); };
    const ys = [0.032, 0.045, 0.058, 0.071, 0.084, 0.097], coat = new THREE.LatheGeometry(ys.map((y) => new THREE.Vector2(at(y) + 0.0009, y)), 16, -0.62, 1.24); k.add(t.paint[STUFFS.indexOf(p.of)], coat);
    for (const y of [0.042, 0.062, 0.082]) k.add(t.dark, ball(0.0033, 9), { at: [0, y, at(y) + 0.0014], scale: [1, 1, 0.5] });
    // arms
    for (const s of [-1, 1]) { const y = 0.1, r = at(y); k.add(mat, limbs([s * (r - 0.004), y, 0.004], [s * (at(0.05) + 0.013), 0.052, 0.022], 0.0068, 0.0056, 12)); k.add(mat, ball(0.0092, 12), { at: [s * (at(0.05) + 0.013), 0.047, 0.024] }); k.add(mat, ball(0.009, 12), { at: [s * (r - 0.002), y, 0.004] }); }
    if (p.turns) spin([at(0.03) + 0.008, 0.027, -0.004], 'x', winder);
  } else {
    const n = p.turns, y0 = n ? 0.038 : 0, h = TALL[2] - y0;
    if (p.of === 'wood') { k.add(mat, box(0.118, h - 0.012, 0.082, 0.009, 'x'), { at: [0, y0 + (h - 0.012) / 2, 0] }); k.add(mat, cyl(0.036, 0.014, 26), { at: [0, TALL[2] - 0.007, 0] }); if (!n) k.add(t.dark, box(0.006, 0.05, 0.004, 0), { at: [0, 0.026, 0.0398] }); }
    else if (p.of === 'tin') { k.add(mat, lathe(prof([[0, 0], [0.054, 0], null, [0.057, 0.004], [0.057, h * 0.55], null, [0.05, h * 0.62], [0.04, h - 0.006], [0.036, h], null, [0, h]]), 34), { at: [0, y0, 0], scale: [1.06, 1, 0.78] }); for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; k.add(mat, ball(0.0026, 7), { at: [Math.sin(a) * 0.0606, y0 + h * 0.4, Math.cos(a) * 0.0446] }); } }
    else { k.add(mat, lathe(prof([[0, 0], [0.056, 0], null, [0.058, 0.005], [0.054, h * 0.2], [0.034, h * 0.42], [0.03, h * 0.6], [0.045, h * 0.86], null, [0.045, h], null, [0, h]]), 36), { at: [0, y0, 0], scale: [1.04, 1, 0.8] }); k.add(mat, torus(0.05, 0.003, 36, 7), { at: [0, y0 + h * 0.2, 0], rot: [Math.PI / 2, 0, 0], scale: [1.08, 0.82, 1] }); }
    for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -0.044 + (0.088 * i) / (n - 1); k.add(t.axle, limbs([x, 0.0265, 0.034], [x, 0.0265, -0.034], 0.0035, 0.0035, 8)); k.add(t.axle, limbs([x, 0.0265, 0.03], [x, 0.046, 0.03], 0.004, 0.004, 8)); spin([x, 0.0265, 0.045], 'z', wheel); }
  }
}
