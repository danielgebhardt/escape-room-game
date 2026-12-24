/** The model on the table: a house cut open at the front, with four rooms as small stage sets. The attic on top is this very room once more. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { canvasTexture } from '../../gfx/draw.ts';
import { ball, box, cyl, frame, Kit, limbs, shape, slab, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import type { Nook } from '../../puzzles/inch.ts';
import { ATTIC, DISH, down, FRONT, HALF, HOLE, polar, R, ROOMS, TABLE, type Box } from './plan.ts';

const Z = ROOMS.hall.at[2], BASE = 0.7, TOP = 1.216, FLOOR = ROOMS.hall.at[1];
/** where Inch sits in each room, and where a doll's lamp stands */
export const SEAT: Record<Nook, V3> = {
  kitchen: [-0.03, ROOMS.kitchen.at[1], FRONT - 0.1], receiving: [-0.33, FLOOR, FRONT - 0.09], hall: [-0.005, FLOOR, FRONT - 0.13], conservatory: [0.31, FLOOR, FRONT - 0.075], attic: down(DISH),
};
export const STAND: Record<Exclude<Nook, 'attic'>, V3> = {
  kitchen: [0.19, ROOMS.kitchen.at[1], FRONT - 0.05], receiving: [-0.225, FLOOR, FRONT - 0.045], hall: [0.075, FLOOR, FRONT - 0.045], conservatory: [0.45, FLOOR, FRONT - 0.05],
};
const f = FRONT - 0.05, out = FRONT + 0.022;
const BURROW: V3[] = [[-0.23, 0.73, out - 0.03], [-0.3, 0.742, out], [-0.39, 0.775, out], [-0.435, 0.86, out], [-0.435, 0.935, out]];
const flip = (l: V3[]): V3[] => l.map(([x, y, z]) => [-x, y, z]);
/** the way she takes from one room to the next, from seat to seat */
const WAY: Record<string, V3[]> = {
  'kitchen>receiving': [...BURROW, [-0.435, FLOOR, f]], 'kitchen>conservatory': [...flip(BURROW), [0.435, FLOOR, f]],
  'receiving>hall': [[-0.2, FLOOR, f - 0.05], [-0.125, FLOOR, f - 0.05]], 'hall>conservatory': [[0.05, FLOOR, f - 0.05], [0.125, FLOOR, f - 0.05], [0.2, FLOOR, f - 0.05]],
  'hall>attic': [[0.05, FLOOR, Z - 0.05], [0.085, FLOOR + 0.01, Z - 0.1], [0.088, FLOOR + 0.12, Z - 0.11], [0.12, 1.2, Z - 0.13], down(polar(HOLE.deg, R + 0.5)), down(polar(HOLE.deg, R - 0.2))],
};
export function way(from: Nook, to: Nook): THREE.Vector3[] {
  const a = WAY[`${from}>${to}`] ?? [...(WAY[`${to}>${from}`] ?? [])].reverse();
  return [SEAT[from], ...a, SEAT[to]].map((p) => new THREE.Vector3(...p));
}

function hollow(k: Kit, b: Box, floor: THREE.Material, wall: THREE.Material, ceil: THREE.Material) {
  const [x, y, z] = b.at, T = 0.01;
  k.box(floor, [b.w, T, b.d], [x, y - T / 2, z], { bevel: 0 }); k.box(ceil, [b.w, T, b.d], [x, y + b.h + T / 2, z], { bevel: 0 });
  k.box(wall, [b.w, b.h, T], [x, y + b.h / 2, z - b.d / 2 - T / 2], { bevel: 0 }); for (const s of [-1, 1]) k.box(wall, [T, b.h, b.d], [x + s * (b.w / 2 + T / 2), y + b.h / 2, z], { bevel: 0 });
}
const glowing = (c: number, i: number) => new THREE.MeshStandardMaterial({ color: 0x080808, emissive: c, emissiveIntensity: i, roughness: 0.6 });

export function buildHouse(m: Mats) {
  // paper and boards with a pattern of the right size
  const fine = (x: THREE.MeshStandardMaterial) => { const c = x.clone(); c.name = x.name; c.userData.tile = (x.userData.tile ?? 1) / 9; return c; }, paper = fine(m.wallpaper), boards = fine(m.floor);
  const k = new Kit(), stone = m.stone, slate = m.plain(0x2e3238, 0.8), rock = m.plain(0x6e675c, 0.9);
  // ---- the base with its square shaft, and the rock the house stands on
  k.box(m.mahogany, [HALF * 2 + 0.1, BASE - TABLE.y, 0.56], [0, (BASE + TABLE.y) / 2, Z], { bevel: 0.01 }); k.add(m.gold, frame(HALF * 2 - 0.02, 0.03, [[0, 0.001], [0.003, 0.004], [0.006, 0]]), { at: [0, 0.66, Z + 0.28], cast: false });
  k.add(m.brass, cyl(0.034, 0.012, 32), { at: [0, 0.66, Z + 0.283], rot: [Math.PI / 2, 0, 0] }); k.add(m.black, cyl(0.019, 0.002, 24), { at: [0, 0.66, Z + 0.29], rot: [Math.PI / 2, 0, 0], cast: false });
  const kh = ROOMS.kitchen, kw = kh.w / 2 + 0.01, up = kh.at[1] + kh.h + 0.01;
  k.box(stone, [HALF * 2, kh.at[1] - 0.01 - BASE, 0.42], [0, (kh.at[1] - 0.01 + BASE) / 2, Z], { bevel: 0.002 });
  for (const s of [-1, 1]) k.box(stone, [HALF - kw, FLOOR - 0.01 - BASE, 0.42], [s * (HALF + kw) / 2, (FLOOR - 0.01 + BASE) / 2, Z], { bevel: 0.003 });
  k.box(stone, [HALF * 2, FLOOR - 0.01 - up, 0.42], [0, (up + FLOOR - 0.01) / 2, Z], { bevel: 0.001 });
  for (const s of [-1, 1]) k.box(stone, [HALF - 0.545, TOP - FLOOR + 0.01, 0.42], [s * (HALF + 0.545) / 2, (TOP + FLOOR) / 2, Z], { bevel: 0.001 });
  k.box(m.walnut, [HALF * 2 + 0.02, 0.016, 0.44], [0, TOP - 0.008, Z], { bevel: 0.004 });
  // roofs of the two wings, chimneys
  for (const s of [-1, 1]) {
    k.add(slate, slab(shape(s > 0 ? [[0.305, TOP], [HALF + 0.03, TOP], [0.305, TOP + 0.094]] : [[-0.305, TOP], [-0.305, TOP + 0.094], [-HALF - 0.03, TOP]]), 0.46, 0.003), { at: [0, 0, Z - 0.23] });
    k.add(stone, slab(shape(s > 0 ? [[0.315, TOP + 0.002], [HALF - 0.005, TOP + 0.002], [0.315, TOP + 0.078]] : [[-0.315, TOP + 0.002], [-0.315, TOP + 0.078], [-HALF + 0.005, TOP + 0.002]]), 0.006, 0.001), { at: [0, 0, Z + 0.229] });
    for (let i = 0; i < 6; i++) { const t = i / 6, x = 0.333 + t * 0.24; k.box(m.plain(i % 2 ? 0x3a4048 : 0x262a30, 0.8), [0.045, 0.005, 0.468], [s * x, TOP + 0.13 * (1 - (x - 0.2) / (HALF + 0.03 - 0.2)) + 0.003, Z], { rot: [0, 0, -s * 0.33], bevel: 0.001, cast: false }); }
    k.box(m.brick, [0.05, 0.13, 0.05], [s * 0.42, TOP + 0.09, Z - 0.1], { bevel: 0.002 }); k.add(m.copper, cyl(0.011, 0.03, 12, 0.009), { at: [s * 0.42, TOP + 0.165, Z - 0.1] });
  }
  // the burrows, gnawed through the rock at the front
  const dirt = m.plain(0x120c08, 0.95), edge = m.plain(0xa49a86, 0.9);
  for (const s of [-1, 1]) { const pts: V3[] = [[0.255, 0.744, 0], [0.31, 0.748, 0], [0.395, 0.783, 0], [0.435, 0.86, 0], [0.435, 0.962, 0]].map(([x, y]) => [s * x, y, 0]) as V3[]; k.add(edge, tube(pts, 0.03, 40, 10), { at: [0, 0, FRONT + 0.009], scale: [1, 1, 0.08], cast: false }); k.add(dirt, tube(pts, 0.025, 40, 10), { at: [0, 0, FRONT + 0.0105], scale: [1, 1, 0.12], cast: false }); }
  const doorway = (x: number, y: number, z: number, ry: number, r = 0.026) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, r); s.absarc(0, r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); k.add(dirt, new THREE.ShapeGeometry(s, 16), { at: [x, y, z], rot: [0, ry, 0], cast: false }); k.add(m.birch, tube([[-r, 0, 0], [-r, r, 0], ...Array.from({ length: 9 }, (_, i) => [-Math.cos((i / 8) * Math.PI) * r, r + Math.sin((i / 8) * Math.PI) * r, 0] as V3), [r, 0, 0]], 0.0022, 40, 5), { at: [x, y, z], rot: [0, ry, 0], cast: false }); };
  for (const s of [-1, 1]) { doorway(s * 0.1345, FLOOR, f - 0.05, (s * Math.PI) / 2); doorway(s * 0.1145, FLOOR, f - 0.05, (-s * Math.PI) / 2); doorway(s * 0.2695, kh.at[1], f + 0.01, (-s * Math.PI) / 2); }
  for (const s of [-1, 1]) k.add(dirt, cyl(0.03, 0.001, 20), { at: [s * 0.435, FLOOR + 0.0008, f + 0.012], scale: [1, 1, 0.8], cast: false });

  // ---- the kitchen: stone, a range, copper, a great brass wheel, a round window under the sea
  hollow(k, kh, m.stone, rock, m.oak);
  { const [x, y, z] = kh.at, b = z - kh.d / 2;
    k.box(m.iron, [0.15, 0.08, 0.07], [x - 0.15, y + 0.04, b + 0.036], { bevel: 0.003 }); k.box(m.brick, [0.18, 0.05, 0.09], [x - 0.15, y + kh.h - 0.03, b + 0.045], { bevel: 0.002 }); k.box(m.black, [0.05, 0.035, 0.002], [x - 0.18, y + 0.038, b + 0.072], { bevel: 0 }); k.box(m.brass, [0.14, 0.002, 0.003], [x - 0.15, y + 0.083, b + 0.074], { bevel: 0 });
    for (let i = 0; i < 6; i++) { const px = x - 0.06 + i * 0.036; k.add(m.copper, cyl(0.011 + (i % 3) * 0.003, 0.007, 18), { at: [px, y + 0.152, b + 0.012], rot: [Math.PI / 2, 0, 0] }); k.add(m.copper, limbs([px, y + 0.16, b + 0.008], [px, y + 0.185, b + 0.006], 0.0012, 0.0012, 5)); } k.box(m.iron, [0.23, 0.002, 0.002], [x + 0.03, y + 0.186, b + 0.006], { bevel: 0 });
    k.add(m.brass, torus(0.04, 0.0045, 40, 8), { at: [x + 0.2, y + 0.075, b + 0.02] }); for (let i = 0; i < 4; i++) k.add(m.brass, limbs([x + 0.2 + Math.cos(i * 0.785) * 0.04, y + 0.075 + Math.sin(i * 0.785) * 0.04, b + 0.02], [x + 0.2 - Math.cos(i * 0.785) * 0.04, y + 0.075 - Math.sin(i * 0.785) * 0.04, b + 0.02], 0.002, 0.002, 6)); k.add(m.brass, cyl(0.007, 0.03, 14), { at: [x + 0.2, y + 0.075, b + 0.015], rot: [Math.PI / 2, 0, 0] });
    k.box(m.birch, [0.16, 0.007, 0.075], [x + 0.03, y + 0.062, z - 0.05], { bevel: 0.002 }); for (const p of [-0.07, 0.07]) for (const q of [-0.03, 0.03]) k.box(m.birch, [0.007, 0.06, 0.007], [x + 0.03 + p, y + 0.03, z - 0.05 + q], { bevel: 0 });
    for (let i = 0; i < 4; i++) k.lathe(m.bone, [[0, 0], [0.006, 0], [0.01, 0.003], [0.0095, 0.0035], [0, 0.0015]], [x - 0.02 + i * 0.034, y + 0.0656, z - 0.045 + (i % 2) * 0.02], { seg: 16 }); k.lathe(m.copper, [[0, 0], [0.012, 0], [0.013, 0.014], [0.0115, 0.014], [0.011, 0.002], [0, 0.002]], [x + 0.06, y + 0.0656, z - 0.07], { seg: 20 });
    k.add(m.brass, torus(0.03, 0.004, 32, 8), { at: [x + 0.09, y + 0.115, b + 0.006] }); k.add(glowing(0x2a8a7a, 0.7), new THREE.CircleGeometry(0.029, 28), { at: [x + 0.09, y + 0.115, b + 0.003], cast: false });
    for (let i = 0; i < 7; i++) k.add(m.plain(0xd8b050, 0.7), ball(0.0016 + (i % 3) * 0.0006, 6), { at: [x - 0.06 + i * 0.017, y + 0.001, z + 0.08 + (i % 3) * 0.016], cast: false });
    for (const p of [-0.2, 0, 0.2]) k.box(m.oak, [0.012, 0.01, kh.d], [x + p, y + kh.h - 0.005, z], { bevel: 0.002, cast: false }); }
  // ---- the receiving room: green paper, a hearth, the cabinet, the Receptionist, a red chair
  const rr = ROOMS.receiving; hollow(k, rr, boards, paper, m.plaster);
  { const [x, y, z] = rr.at, b = z - rr.d / 2, l = x - rr.w / 2, r = x + rr.w / 2;
    for (const s of [l + 0.004, r - 0.004]) k.box(m.walnut, [0.006, 0.075, rr.d], [s, y + 0.0375, z], { bevel: 0 }); k.box(m.walnut, [rr.w, 0.075, 0.006], [x, y + 0.0375, b + 0.004], { bevel: 0 });
    k.box(m.darkmarble, [0.035, 0.1, 0.15], [l + 0.02, y + 0.05, z - 0.05], { bevel: 0.003 }); k.box(m.black, [0.004, 0.06, 0.08], [l + 0.038, y + 0.032, z - 0.05], { bevel: 0 }); k.box(m.darkmarble, [0.05, 0.007, 0.17], [l + 0.027, y + 0.103, z - 0.05], { bevel: 0.002 });
    k.add(m.gold, frame(0.11, 0.07, [[0, 0.003], [0.008, 0.005], [0.01, 0]]), { at: [l + 0.004, y + 0.158, z - 0.05], rot: [0, Math.PI / 2, 0] }); k.box(m.velvet, [0.002, 0.07, 0.11], [l + 0.004, y + 0.158, z - 0.05], { bevel: 0 });
    k.box(m.walnut, [0.1, 0.17, 0.035], [r - 0.07, y + 0.085, b + 0.024], { bevel: 0.003 }); k.box(m.black, [0.084, 0.09, 0.002], [r - 0.07, y + 0.115, b + 0.0425], { bevel: 0, cast: false }); for (const q of [0.09, 0.12]) k.box(m.birch, [0.084, 0.002, 0.004], [r - 0.07, y + q, b + 0.044], { bevel: 0, cast: false }); for (let i = 0; i < 9; i++) k.add([m.brass, m.bone, m.copper][i % 3], ball(0.0045 + (i % 2) * 0.0015, 8), { at: [r - 0.1 + (i % 5) * 0.015, y + (i < 5 ? 0.0965 : 0.1265), b + 0.0455], cast: false }); k.box(m.walnut, [0.004, 0.09, 0.004], [r - 0.07, y + 0.115, b + 0.0445], { bevel: 0, cast: false });
    k.in([x - 0.05, y, b + 0.13], [0, 0.34, 0], () => { k.box(m.mahogany, [0.058, 0.13, 0.036], [0, 0.065, 0], { bevel: 0.003 }); k.add(m.brass, cyl(0.017, 0.004, 24), { at: [0, 0.112, 0.019], rot: [Math.PI / 2, 0, 0] }); k.box(m.bone, [0.032, 0.02, 0.002], [0, 0.085, 0.019], { bevel: 0 }); k.box(m.brass, [0.046, 0.026, 0.002], [0, 0.055, 0.019], { bevel: 0 }); });
    k.box(m.oak, [0.085, 0.17, 0.008], [x + 0.045, y + 0.085, b + 0.004], { bevel: 0.002 }); k.add(m.walnut, frame(0.085, 0.17, [[0, 0.006], [0.01, 0.009], [0.014, 0]]), { at: [x + 0.045, y + 0.085, b + 0.005] }); k.add(m.brass, ball(0.004, 10), { at: [x + 0.078, y + 0.08, b + 0.012] });
    k.in([r - 0.07, y, z + 0.02], [0, -2.3, 0], () => { k.box(m.redleather, [0.062, 0.02, 0.055], [0, 0.03, 0], { bevel: 0.006 }); k.box(m.redleather, [0.066, 0.07, 0.016], [0, 0.056, -0.026], { rot: [-0.14, 0, 0], bevel: 0.007 }); for (const s of [-1, 1]) k.box(m.redleather, [0.012, 0.022, 0.052], [s * 0.032, 0.046, 0], { bevel: 0.005 }); k.box(m.walnut, [0.056, 0.018, 0.046], [0, 0.01, 0]); });
    k.box(m.velvet, [0.2, 0.001, 0.13], [x, y + 0.0006, z + 0.005], { bevel: 0, cast: false }); k.add(m.brass, torus(0.026, 0.0016, 28, 6), { at: [x, y + 0.176, z], rot: [Math.PI / 2, 0, 0] }); k.add(m.brass, cyl(0.001, 0.05, 6), { at: [x, y + 0.2, z] }); for (let i = 0; i < 8; i++) k.add(m.wax, cyl(0.0015, 0.008, 6), { at: [x + Math.cos(i * 0.785) * 0.026, y + 0.181, z + Math.sin(i * 0.785) * 0.026] }); }
  // ---- the hall: a long runner, a different day in every window, a gate at the end
  const hl = ROOMS.hall; hollow(k, hl, boards, m.plaster, m.walnut);
  { const [x, y, z] = hl.at, b = z - hl.d / 2; k.box(m.velvet, [0.07, 0.001, hl.d], [x, y + 0.0006, z], { bevel: 0, cast: false });
    const sky = [[0x4a7ab8, 0xf0b040, 0x2f9a8a], [0xc8dcf0, 0x7a88a0, 0x7cc060]];
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const px = x + (s ? 1 : -1) * (hl.w / 2 - 0.002), pz = z - 0.13 + i * 0.1, ry = s ? -Math.PI / 2 : Math.PI / 2; k.add(glowing(sky[s][i], 0.9), new THREE.PlaneGeometry(0.052, 0.09), { at: [px, y + 0.13, pz], rot: [0, ry, 0], cast: false }); k.add(m.gold, frame(0.052, 0.09, [[0, 0.002], [0.004, 0.005], [0.008, 0]]), { at: [px, y + 0.13, pz], rot: [0, ry, 0], cast: false }); k.box(m.walnut, [0.003, 0.09, 0.0025], [px, y + 0.13, pz], { bevel: 0, cast: false }); }
    k.box(m.black, [0.1, 0.17, 0.003], [x, y + 0.085, b + 0.003], { bevel: 0, cast: false }); for (let i = 0; i < 6; i++) k.box(m.stone, [0.094, 0.012, 0.008], [x, y + 0.006 + i * 0.012, b + 0.03 - i * 0.004], { bevel: 0 }); k.add(m.walnut, frame(0.1, 0.17, [[0, 0.006], [0.008, 0.01], [0.014, 0]]), { at: [x, y + 0.085, b + 0.004] });
    for (let i = 0; i < 8; i++) k.add(m.iron, cyl(0.0014, 0.12, 6), { at: [x - 0.042 + i * 0.012, y + 0.06, b + 0.045] }); for (const q of [0.02, 0.1]) k.box(m.iron, [0.095, 0.003, 0.003], [x, y + q, b + 0.045], { bevel: 0 }); k.box(m.brass, [0.012, 0.016, 0.005], [x + 0.03, y + 0.06, b + 0.047], { bevel: 0.001 });
    // the ladder behind which Inch goes up
    for (const s of [-0.012, 0.012]) k.add(m.birch, cyl(0.0014, 0.21, 6), { at: [x + 0.095, y + 0.105, z - 0.105 + s] }); for (let i = 0; i < 10; i++) k.add(m.birch, cyl(0.001, 0.024, 5), { at: [x + 0.095, y + 0.015 + i * 0.02, z - 0.105], rot: [Math.PI / 2, 0, 0] }); k.box(dirt, [0.045, 0.001, 0.05], [x + 0.085, y + hl.h - 0.0008, z - 0.105], { bevel: 0, cast: false }); }
  // ---- the conservatory: iron, glass, a round bed with a tree in it
  const cn = ROOMS.conservatory; hollow(k, cn, m.stone, m.plain(0x24302c, 0.7), m.iron);
  { const [x, y, z] = cn.at, b = z - cn.d / 2, white = m.plain(0xc8d0c4, 0.5), leaf = [m.plain(0x3c6a34, 0.8), m.plain(0x587e3a, 0.8), m.plain(0x2c5434, 0.8)];
    k.add(new THREE.MeshStandardMaterial({ map: canvasTexture(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#22344e'); g.addColorStop(0.65, '#5a7890'); g.addColorStop(1, '#a8b8a8'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), emissive: 0x6a88a0, emissiveIntensity: 0.22, roughness: 0.4 }), new THREE.PlaneGeometry(cn.w, cn.h), { at: [x, y + cn.h / 2, b + 0.001], cast: false });
    for (let i = 0; i < 7; i++) k.box(white, [0.004, cn.h, 0.005], [x - cn.w / 2 + 0.01 + (i * (cn.w - 0.02)) / 6, y + cn.h / 2, b + 0.004], { bevel: 0 }); for (const q of [0.05, 0.12, 0.18]) k.box(white, [cn.w, 0.003, 0.005], [x, y + q, b + 0.004], { bevel: 0 });
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(white, [0.005, cn.h, 0.004], [x + s * (cn.w / 2 - 0.003), y + cn.h / 2, z - 0.17 + i * 0.085], { bevel: 0 });
    for (let i = 0; i < 5; i++) k.add(white, tube([[x - cn.w / 2, y + cn.h - 0.05, z - 0.16 + i * 0.08], [x, y + cn.h - 0.006, z - 0.16 + i * 0.08], [x + cn.w / 2, y + cn.h - 0.05, z - 0.16 + i * 0.08]], 0.0018, 16, 5), { cast: false });
    k.add(m.brick, torus(0.075, 0.011, 40, 8), { at: [x, y + 0.007, z - 0.06], rot: [Math.PI / 2, 0, 0] }); k.add(m.plain(0x2a1c12, 0.95), cyl(0.074, 0.012, 32), { at: [x, y + 0.006, z - 0.06] });
    k.add(m.oak, tube([[x, y + 0.01, z - 0.06], [x + 0.006, y + 0.05, z - 0.062], [x - 0.004, y + 0.1, z - 0.058]], 0.0055, 16, 8)); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 0.018 + (i % 5) * 0.011; k.add(leaf[i % 3], ball(0.0125, 6), { at: [x + Math.cos(a) * q * 1.25, y + 0.105 + ((i * 7) % 9) * 0.0085, z - 0.058 + Math.sin(a) * q], scale: [1, 0.5, 0.9], rot: [a, a * 0.7, 0] }); }
    for (let i = 0; i < 7; i++) { const px = x - 0.17 + i * 0.056, pz = b + 0.03 + (i % 2) * 0.012; k.lathe(m.plain(0x8a4a2e, 0.8), [[0, 0], [0.009, 0], [0.013, 0.018], [0.011, 0.018], [0, 0.015]], [px, y, pz], { seg: 14 }); for (let j = 0; j < 5; j++) k.add(leaf[(i + j) % 3], limbs([px, y + 0.016, pz], [px + Math.cos(j * 1.26 + i) * 0.018, y + 0.045 + (j % 3) * 0.01, pz + Math.sin(j * 1.26 + i) * 0.014], 0.002, 0.0035, 5)); } }
  const body = k.build();

  // ---- the square shaft, and the front, in two wings
  const shaft = new THREE.Group(); { const a = new Kit(); a.box(m.brass, [0.0135, 0.0135, 0.03], [0, 0, 0.012], { bevel: 0.0015 }); shaft.add(a.build()); shaft.position.set(0, 0.66, Z + 0.288); }
  const face = canvasTexture(1408, 656, (x, w, h) => {
    x.fillStyle = '#857b69'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 22; j++) for (let i = -1; i < 26; i++) { const v = Math.random(); x.fillStyle = `rgb(${118 + v * 34},${108 + v * 32},${90 + v * 28})`; x.fillRect(i * 56 + (j % 2) * 28 + 1.5, j * 30 + 1.5, 53, 27); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(20,16,12,${Math.random() * 0.12})`; x.fillRect(Math.random() * w, Math.random() * h, 3, 2); }
    const pane = (a: number, b: number, c: number, d: number, col: string) => { x.fillStyle = '#d8ccb0'; x.fillRect(a - 9, b - 9, c + 18, d + 18); const g = x.createRadialGradient(a + c / 2, b + d * 0.6, 4, a + c / 2, b + d / 2, d * 0.8); g.addColorStop(0, col); g.addColorStop(1, '#1a1410'); x.fillStyle = g; x.fillRect(a, b, c, d); x.strokeStyle = '#d8ccb0'; x.lineWidth = 6; x.beginPath(); x.moveTo(a + c / 2, b); x.lineTo(a + c / 2, b + d); x.moveTo(a, b + d * 0.35); x.lineTo(a + c, b + d * 0.35); x.stroke(); };
    for (const a of [90, 250]) pane(a, 80, 86, 160, '#f0a848'); for (const a of [w - 176, w - 336, w - 496]) pane(a, 80, 100, 160, '#98c8b0'); pane(430, 80, 86, 160, '#f0a848');
    pane(w / 2 - 190, 430, 80, 70, '#e08838'); pane(w / 2 + 110, 430, 80, 70, '#e08838');
    x.fillStyle = '#d8ccb0'; x.fillRect(w / 2 - 72, 56, 144, 252); x.fillStyle = '#4a1c18'; x.fillRect(w / 2 - 54, 74, 108, 234); x.strokeStyle = '#2c100c'; x.lineWidth = 5; for (const [a, b, c, d] of [[-42, 92, 36, 84], [6, 92, 36, 84], [-42, 196, 36, 92], [6, 196, 36, 92]]) x.strokeRect(w / 2 + a, b, c, d); x.fillStyle = '#e0b050'; x.beginPath(); x.arc(w / 2 + 40, 186, 6, 0, 7); x.fill();
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#b0a48c' : '#968a74'; x.fillRect(w / 2 - 80 - i * 16, 308 + i * 22, 160 + i * 32, 22); }
    x.fillStyle = '#5a5244'; x.fillRect(0, 0, w, 14); x.fillRect(0, 300, w / 2 - 130, 12); x.fillRect(w / 2 + 130, 300, w / 2, 12);
  });
  const fm = new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), leaves: THREE.Group[] = [], hh = TOP - 0.02 - BASE;
  for (const s of [-1, 1]) {
    const g = new THREE.Group(), b = new Kit(); b.box(m.birch, [HALF - 0.001, hh, 0.012], [-s * HALF / 2, 0, 0], { bevel: 0.002 }); g.add(b.build());
    const p = new THREE.PlaneGeometry(HALF - 0.004, hh - 0.004), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) / 2 + (s > 0 ? 0.5 : 0)); const c = new THREE.Mesh(p, fm); c.receiveShadow = true; c.position.set(-s * HALF / 2, 0, 0.0066); g.add(c);
    g.position.set(s * HALF, BASE + 0.002 + hh / 2, FRONT + 0.022); g.name = s < 0 ? 'left' : 'right'; leaves.push(g);
  }
  return { body, shaft, leaves };
}

const HUE: Record<string, number> = { walnut: 0x3c2718, mahogany: 0x4a2213, oak: 0x6a4a2a, birch: 0xc4ab80, ebony: 0x17110e, floor: 0x5a361b, wallpaper: 0x3a5644, plaster: 0x857a62, brass: 0xc09040, oldbrass: 0x8a6030, copper: 0xb06038, steel: 0x909498, iron: 0x2a2a2e, gold: 0xc09038, marble: 0xc8c0b0, darkmarble: 0x1c2c26, brick: 0x60352a, stone: 0x5c564e, leather: 0x2a3a26, redleather: 0x481510, velvet: 0x4a1218, cloth: 0x2a2a30, paper: 0xccba90 };
/** The same thing as one mesh with a plain color on every piece, for where it is seen no bigger than a tooth. */
export function toy(list: THREE.Object3D[]): THREE.Mesh {
  const gs: THREE.BufferGeometry[] = [], c = new THREE.Color();
  for (const o of list) { o.updateMatrixWorld(true); o.traverse((x) => {
    const me = x as THREE.Mesh, mat = me.material as THREE.MeshStandardMaterial; if (!me.isMesh || !mat.isMeshStandardMaterial || mat.transparent) return;
    const g = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.applyMatrix4(me.matrixWorld); if (mat.map && HUE[mat.name] !== undefined) c.set(HUE[mat.name]); else if (mat.map) c.set(0x857b69); else c.copy(mat.color);
    if (mat.emissiveIntensity > 0.1 && mat.emissive.r + mat.emissive.g + mat.emissive.b > 0.1) c.copy(mat.emissive);
    const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); gs.push(g);
  }); }
  const me = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); me.receiveShadow = true; return me;
}
void ATTIC; void box;
