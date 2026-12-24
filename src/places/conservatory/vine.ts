/** The ladder beans, as a seed, a shoot, a stem and a ladder; up the pole, or along the floor. */
import * as THREE from 'three';
import { ball, Kit, limbs, reseed, rnd, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import type { Vine } from '../../puzzles/winters.ts';
import { Leaves } from './leaves.ts';
import { BED, POLE } from './plan.ts';
import type { Skins } from './shell.ts';

const E = BED.earth;
export interface VineLook { show: (v: Vine | null) => void; root: THREE.Group; sway: (t: number) => boolean }
export function buildVine(s: Skins, m: Mats, leafMat: THREE.Material, bean: THREE.BufferGeometry): VineLook {
  reseed(31);
  const root = new THREE.Group(), put = (g: THREE.Group, l?: Leaves) => { if (l) g.add(l.build()); g.visible = false; root.add(g); return g; };
  const green = m.plain(0x5f8a38, 0.6), stem = m.plain(0x6b7040, 0.7);
  // sown: four pinches in the earth and a string between them
  const k0 = new Kit(); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; k0.add(s.earth, ball(1, 14), { at: [Math.cos(a) * 0.12, E + 0.004, Math.sin(a) * 0.12], scale: [0.04, 0.022, 0.04] }); k0.add(m.plain(0xd8c8a0, 0.4), ball(1, 10), { at: [Math.cos(a) * 0.12, E + 0.024, Math.sin(a) * 0.12], scale: [0.011, 0.008, 0.007] }); }
  const sown = put(k0.build());
  /** a pair of heart-shaped leaves on a stalk */
  const sprig = (k: Kit, l: Leaves, p: V3, out: V3, size: number, color: number, mat: THREE.Material) => { const q: V3 = [p[0] + out[0] * size * 0.7, p[1] + size * 0.35, p[2] + out[2] * size * 0.7]; k.add(mat, limbs(p, q, 0.003, 0.002, 5), { cast: false }); for (let j = 0; j < 3; j++) { const a = Math.atan2(out[2], out[0]) + (j - 1) * 0.9; l.add(q, [Math.cos(a), 0.15 - rnd() * 0.5, Math.sin(a)], size * (j === 1 ? 1.1 : 0.85), color, (rnd() - 0.5) * 0.5, 0.95); } };
  // a shoot feeling about for something to hold: it moves
  const shoot = new THREE.Group(); { const k = new Kit(), l = new Leaves(bean, leafMat);
    const p: V3[] = [[0, 0, 0], [0.02, 0.16, 0.01], [-0.02, 0.34, 0.02], [0.05, 0.52, 0.06], [0.15, 0.66, 0.12], [0.27, 0.7, 0.2], [0.33, 0.66, 0.27]]; k.add(green, tube(p, 0.008, 40, 7)); const c: V3[] = []; for (let i = 0; i < 26; i++) { const a = i * 0.5; c.push([0.33 + i * 0.0035 + Math.cos(a) * 0.022 - 0.022, 0.66 + Math.sin(a) * 0.022, 0.27 + i * 0.004]); } k.add(green, tube(c, 0.0032, 60, 5));
    for (const [i, d] of [[1, 1], [2, -1], [3, 1], [4, -1]] as const) sprig(k, l, p[i], [Math.cos(i * 2) * d, 0, Math.sin(i * 2)], 0.13, 0x5e8f34, green);
    shoot.add(k.build(), l.build()); shoot.position.y = E; }
  const shootFree = put(new THREE.Group().add(shoot));
  const helix = (turns: number, r: number, top: number, phase: number, wob = 0.012): V3[] => { const n = Math.ceil(turns * 10), o: V3[] = []; for (let i = 0; i <= n; i++) { const t = i / n, a = phase + t * turns * Math.PI * 2; o.push([Math.cos(a) * (r + Math.sin(i * 1.7) * wob), E + t * (top - E), Math.sin(a) * (r + Math.cos(i * 2.1) * wob)]); } return o; };
  const k1 = new Kit(), l1 = new Leaves(bean, leafMat); { const p = helix(2.2, 0.026, 1.35, 0.4, 0.002); k1.add(green, tube(p, 0.008, 90, 7)); for (let i = 2; i < p.length; i += 3) { const a = Math.atan2(p[i][2], p[i][0]); sprig(k1, l1, p[i], [Math.cos(a), 0, Math.sin(a)], 0.13, 0x5e8f34, green); } }
  const shootUp = put(k1.build(), l1);
  // two winters on: a stem as thick as a thumb, bare and frosted, or lying about the bed
  const k2 = new Kit(), l2 = new Leaves(bean, leafMat); for (const [r, ph] of [[0.05, 0.4], [0.055, 3.4]]) { const p = helix(5.2, r, POLE.top - 0.75, ph, 0.006); k2.add(stem, tube(p, 0.015, 220, 7)); for (let i = 3; i < p.length; i += 4) { const a = Math.atan2(p[i][2], p[i][0]); sprig(k2, l2, p[i], [Math.cos(a), 0, Math.sin(a)], 0.12, 0x7d7440, stem); } }
  const stemUp = put(k2.build(), l2);
  /** over the rim and across the tiles */
  const crawl = (thick: number, mat: THREE.Material, leaf: number, size: number) => { const k = new Kit(), l = new Leaves(bean, leafMat); for (let j = 0; j < 5; j++) { const a0 = 2.2 + j * 0.95, p: V3[] = [[0, E, 0]]; for (let i = 1; i < 13; i++) { const t = i / 12, r = t * (1.55 + 0.25 * Math.sin(j * 3)), a = a0 + Math.sin(t * 5 + j) * 0.42, y = r < BED.inner ? E + 0.03 + Math.sin(i) * 0.02 : r < BED.r + 0.08 ? BED.rim + thick : Math.max(thick, BED.rim - (r - BED.r) * 2.4); p.push([Math.cos(a) * r, y + thick * 0.4, Math.sin(a) * r]); } k.add(mat, tube(p, thick, 70, 7)); for (let i = 3; i < 13; i += 2) sprig(k, l, p[i], [Math.cos(a0 + i), 0, Math.sin(a0 + i)], size, leaf, mat); } return put(k.build(), l); };
  const stemDown = crawl(0.015, stem, 0x7d7440, 0.12), woodDown = crawl(0.036, s.bark, 0x3f5e24, 0.13);
  // three winters on: wood, with rungs
  const k3 = new Kit(), l3 = new Leaves(bean, leafMat);
  for (const [r, ph, th] of [[0.085, 0.4, 0.043], [0.1, 2.5, 0.036], [0.095, 4.6, 0.031]]) { const p = helix(2.6, r, POLE.top - 0.02, ph, 0.02); p[0] = [p[0][0] * 1.9, E - 0.04, p[0][2] * 1.9]; k3.add(s.bark, tube(p, th, 170, 9)); }
  for (let i = 0; i < 12; i++) { const y = 0.72 + i * 0.315, a = -0.35 + i * 0.13 + (i % 2 ? 0.14 : -0.1), c = Math.cos(a), q = Math.sin(a), L = 0.27 + 0.05 * Math.sin(i * 2.3); k3.add(s.bark, tube([[-c * L, y + 0.05, -q * L + 0.06], [-c * L * 0.6, y - 0.01, -q * L * 0.6 + 0.1], [0, y - 0.02, 0.125], [c * L * 0.6, y, q * L * 0.6 + 0.1], [c * L, y + 0.07, q * L + 0.05]], 0.017, 26, 7)); for (const t of [-1, 1]) sprig(k3, l3, [t * c * L, y + 0.06, t * q * L + 0.055], [t * c, 0, t * q + 0.4], 0.13 + rnd() * 0.05, 0x46702a, s.bark); }
  for (let i = 0; i < 46; i++) { const y = E + 0.3 + rnd() * 3.9, a = rnd() * 6.28; l3.add([Math.cos(a) * 0.12, y, Math.sin(a) * 0.12], [Math.cos(a), 0.3 - rnd(), Math.sin(a)], 0.12 + rnd() * 0.08, 0x46702a); }
  for (let j = 0; j < 6; j++) { const a0 = j * 1.05 + 0.2, p: V3[] = []; for (let i = 0; i < 8; i++) { const t = i / 7; p.push([Math.cos(a0 + t * 1.3) * (0.1 + t * 0.66), POLE.top - 0.35 + Math.sin(t * 2.6) * 0.2 - t * 0.1, Math.sin(a0 + t * 1.3) * (0.1 + t * 0.66)]); } k3.add(s.bark, tube(p, 0.014, 30, 6)); for (let i = 2; i < 8; i++) l3.add(p[i], [Math.cos(a0 + i), -0.7, Math.sin(a0 + i)], 0.13 + rnd() * 0.05, 0x46702a); }
  const woodUp = put(k3.build(), l3);
  const all = [sown, shootFree, shootUp, stemUp, stemDown, woodUp, woodDown];
  return {
    root,
    show: (v) => { const on = !v ? null : v.age === 0 ? sown : v.age === 1 ? (v.up ? shootUp : shootFree) : v.age === 2 ? (v.up ? stemUp : stemDown) : v.up ? woodUp : woodDown; for (const g of all) g.visible = g === on; },
    sway: (t) => { if (!shootFree.visible) return false; shoot.rotation.y = t * 0.35; shoot.rotation.x = Math.sin(t * 0.9) * 0.08; return true; },
  };
}
