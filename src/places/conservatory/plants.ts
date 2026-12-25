/** Everything green, four times over: kept, neglected, frozen, and left to do as it likes. */
import * as THREE from 'three';
import { ball, Kit, reseed, rnd, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { YEARS, type Year } from '../../puzzles/winters.ts';
import { Leaves, leafShape } from './leaves.ts';
import { ang, EAVES, on, R, roofAt } from './plan.ts';
import type { Skins } from './shell.ts';

/** how the plants are doing: how many of their leaves are left, how far they hang, and their colors */
const STATE: Record<Year, { leaf: number; droop: number; greens: number[]; size: number }> = {
  0: { leaf: 1, droop: 0, greens: [0x4f8a34, 0x3f7a30, 0x6c9c3c, 0x2f6a34], size: 1 },
  1: { leaf: 0.7, droop: 0.55, greens: [0x6f7e34, 0x8a8038, 0x55702e, 0x9a7a34], size: 0.95 },
  2: { leaf: 0.3, droop: 1.15, greens: [0x5e5036, 0x6e5a3a, 0x4e4a34, 0x54452e], size: 0.85 },
  3: { leaf: 1.35, droop: 0.12, greens: [0x3a6426, 0x2c5522, 0x4a7428, 0x5c7c2c], size: 1.18 },
};
interface Set { paddle: Leaves; broad: Leaves; blade: Leaves; round: Leaves; k: Kit; y: Year }
const pick = <T>(l: T[]) => l[Math.floor(rnd() * l.length)];

/** would grow in front of something that has to be seen */
const toward = (a: number, at: V3, to: V3, wide = 0.35) => { const x = to[0] - at[0], z = to[2] - at[2]; return (Math.cos(a) * x + Math.sin(a) * z) / Math.hypot(x, z) > wide; };
/** a palm or a big fern: arching fronds with leaflets on both sides */
function fronds(q: Set, at: V3, n: number, len: number, wide: number, rise: number, stem: THREE.Material, clear?: V3) {
  const s = STATE[q.y];
  for (let i = 0; i < n; i++) {
    if (rnd() > s.leaf * 0.9 + 0.25) continue;
    const a = i * 2.4 + rnd() * 0.4; if (clear && toward(a, at, clear)) continue; const L = len * s.size * (0.75 + rnd() * 0.4), up = rise * (1 - s.droop * 0.55) * (0.7 + rnd() * 0.5), p: THREE.Vector3[] = [];
    for (let j = 0; j <= 7; j++) { const t = j / 7, r = L * (t * 0.85), y = L * (up * t - (0.55 + s.droop * 0.75) * t * t * 1.1); p.push(new THREE.Vector3(at[0] + Math.cos(a) * r, Math.max(0.03, at[1] + y), at[2] + Math.sin(a) * r)); }
    q.k.add(stem, tube(p, 0.0055, 12, 4), { cast: false });
    const c = new THREE.CatmullRomCurve3(p), m = Math.round(9 + L * 11), color = pick(s.greens);
    for (let j = 2; j <= m; j++) {
      const t = j / m, o = c.getPoint(t), d = c.getTangent(t), sd = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), l = wide * Math.sin(Math.PI * (0.1 + t * 0.86)) * s.size;
      for (const k of [-1, 1]) { if (q.y === 2 && rnd() < 0.45) continue; const v = sd.clone().multiplyScalar(k).addScaledVector(d, 0.55 + t * 0.4); v.y -= 0.15 + s.droop * (0.5 + rnd() * 0.4); q.blade.add(o, v, l, color, k * 0.5, 1, 0.14); }
    }
  }
}
/** a round-headed little tree in a wooden box, with fruit while somebody looks after it */
function orange(q: Set, x: number, z: number, h: number, r: number, s: Skins, fruit: THREE.Material) {
  const st = STATE[q.y], k = q.k;
  k.add(s.bark, tube([[x, 0.4, z], [x + 0.02, 0.4 + h * 0.4, z - 0.01], [x, 0.4 + h, z]], 0.028, 12, 8));
  for (let i = 0; i < 13; i++) { const a = i * 2.4, b = 0.2 + (i / 13) * 1.2, l = r * (0.75 + rnd() * 0.3); k.add(s.bark, tube([[x, 0.36 + h, z], [x + Math.cos(a) * l * 0.5 * Math.cos(b), 0.4 + h + Math.sin(b) * l * 0.6, z + Math.sin(a) * l * 0.5 * Math.cos(b)], [x + Math.cos(a) * l * Math.cos(b), 0.4 + h + Math.sin(b) * l * 1.1, z + Math.sin(a) * l * Math.cos(b)]], 0.008, 9, 5)); }
  const n = Math.round(190 * st.leaf);
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.28, w = Math.sqrt(1 - u * u), d = r * (0.72 + rnd() * 0.34) * (q.y === 3 ? 1.15 : 1), o: V3 = [x + Math.cos(a) * w * d, 0.4 + h + r * 0.55 + u * d * 0.85, z + Math.sin(a) * w * d]; q.broad.add(o, [Math.cos(a) * w, u + 0.25 - st.droop * 1.2, Math.sin(a) * w], 0.1 + rnd() * 0.045, pick(st.greens)); }
  if (q.y < 2) for (let i = 0; i < (q.y ? 3 : 11); i++) { const u = rnd() * 1.4 - 0.9, a = i * 2.4, w = Math.sqrt(Math.max(0, 1 - u * u)), o: V3 = [x + Math.cos(a) * w * r * 0.98, 0.4 + h + r * 0.5 + u * r * 0.8, z + Math.sin(a) * w * r * 0.98]; k.add(fruit, ball(0.036, 14), { at: q.y ? [x + Math.cos(a) * 0.17, 0.4, z + Math.sin(a) * 0.17] : o }); }
}
/** big paddle-shaped leaves on long stalks */
function paddles(q: Set, at: V3, n: number, h: number, stem: THREE.Material, clear: V3, door: V3) {
  const s = STATE[q.y];
  for (let i = 0; i < n; i++) { if (rnd() > s.leaf + 0.15) continue; const a = i * 2.4 + 0.5; if (toward(a, at, clear) || toward(a, at, door, 0.5)) continue; const hh = h * (0.5 + rnd() * 0.55) * s.size * (1 - s.droop * 0.42), r = 0.15 + rnd() * 0.24 + s.droop * 0.2, e: V3 = [at[0] + Math.cos(a) * r, at[1] + hh, at[2] + Math.sin(a) * r]; q.k.add(stem, tube([at, [at[0] + Math.cos(a) * r * 0.3, at[1] + hh * 0.6, at[2] + Math.sin(a) * r * 0.3], e], 0.0085, 12, 5)); q.paddle.add(e, [Math.cos(a), 0.75 - s.droop * 1.5 - rnd() * 0.3, Math.sin(a)], (0.46 + rnd() * 0.2) * s.size, pick(s.greens), Math.PI / 2 - a + Math.PI / 2 + (rnd() - 0.5) * 0.4, 1.1); }
}
/** ivy: up a column, along a rib, and hanging down from it */
function ivy(q: Set, i: number, up: number, thick: number, dangle: number, stem: THREE.Material) {
  const s = STATE[q.y], ca = ang(i + 0.5), cx = Math.sin(ca) * (R - 0.05), cz = -Math.cos(ca) * (R - 0.05), top = Math.min(EAVES - 0.1, 0.5 + up * 2.3), r = 0.06 + thick * 0.03, p: V3[] = [];
  for (let j = 0; j <= 18; j++) { const t = j / 18, a = t * 9 + i; p.push([cx + Math.cos(a) * r, 0.5 + t * (top - 0.5), cz + Math.sin(a) * r]); }
  q.k.add(stem, tube(p, 0.005 + thick * 0.004, 60, 5), { cast: false });
  const n = Math.round(top * 46 * thick * Math.min(1.1, s.leaf)); for (let j = 0; j < n; j++) { const a = rnd() * 6.28, rr = 0.06 + rnd() * 0.07 * thick, y = 0.45 + rnd() * (top - 0.4); q.round.add([cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr], [Math.cos(a) * 0.6, -0.8 - s.droop, Math.sin(a) * 0.6], 0.065 + rnd() * 0.05, pick(s.greens), Math.PI / 2 - a + Math.PI / 2, 1.1); }
  if (up <= 1) return;
  // along the rib of the roof, with strands that hang
  const end = Math.min(0.9, (up - 1) * 0.9);
  for (let j = 0; j < 130 * end * thick; j++) { const v = rnd() * end, o = roofAt(i, 1, v); q.round.add([o[0] * 0.98 + (rnd() - 0.5) * 0.14, o[1] - 0.05 - rnd() * 0.08, o[2] * 0.98 + (rnd() - 0.5) * 0.14], [(rnd() - 0.5) * 1.4, -0.9, (rnd() - 0.5) * 1.4], 0.07 + rnd() * 0.055, pick(s.greens), rnd() * 6.28, 1.1); }
  for (let j = 0; j < dangle; j++) { const v = 0.06 + rnd() * end * 0.9, o = roofAt(i, 1, v), l = 0.35 + rnd() * 0.75, w = rnd() * 6; const b: V3[] = [[o[0] * 0.98, o[1] - 0.06, o[2] * 0.98], [o[0] * 0.98 + 0.03 * Math.sin(w), o[1] - l * 0.5, o[2] * 0.98], [o[0] * 0.98, o[1] - l, o[2] * 0.98 + 0.03 * Math.cos(w)]]; q.k.add(stem, tube(b, 0.0035, 10, 4), { cast: false }); for (let e = 0; e < l * 17; e++) { const t = e / (l * 17); q.round.add([b[0][0] + 0.03 * Math.sin(w) * Math.sin(t * 3), o[1] - 0.06 - t * l, b[0][2]], [Math.sin(e * 2.4), -0.9, Math.cos(e * 2.4)], 0.075 * (1.1 - t * 0.5), pick(s.greens), rnd() * 6.28, 1.1); } }
}

export interface Plants { years: THREE.Group[]; pots: THREE.Group }
export function buildPlants(s: Skins, m: Mats, leafMat: THREE.Material): Plants {
  const broad = leafShape(0.44, 0.3, 4, 1.5), blade = leafShape(0.17, 0.55, 3, 1.2), round = leafShape(0.8, 0.35, 5, 2.2), paddle = leafShape(0.44, 0.75, 9, 1.45), fruit = m.plain(0xd8781c, 0.5), green = m.plain(0x4d6a2c, 0.7), dead = m.plain(0x5a4a34, 0.9);
  reseed(404);
  // ---- pots, boxes and stands: always the same ones
  const p = new Kit(), at = (c: number, r: number): [number, number] => [Math.sin(ang(c)) * r, -Math.cos(ang(c)) * r];
  const tub = (x: number, z: number, r: number, h: number) => { p.lathe(s.clay, [[0, 0], [r * 0.72, 0], null, [r * 0.74, 0.02], [r * 0.95, h * 0.82], null, [r * 1.05, h * 0.82], [r * 1.07, h], null, [r * 0.93, h], [r * 0.9, h * 0.9]], [x, 0, z], { seg: 40 }); p.add(s.earth, new THREE.CircleGeometry(r * 0.92, 30), { at: [x, h * 0.92, z], rot: [-Math.PI / 2, 0, 0] }); };
  const crate = (x: number, z: number, turn: number) => p.in([x, 0, z], [0, turn, 0], () => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.box(s.paint, [0.045, 0.46, 0.045], [a * 0.19, 0.23, b * 0.19], { bevel: 0.005 }); p.add(s.paint, ball(0.03, 14), { at: [a * 0.19, 0.485, b * 0.19] }); } for (const t of [0, 1, 2, 3]) p.in([0, 0, 0], [0, (t * Math.PI) / 2, 0], () => { p.box(s.paint, [0.35, 0.33, 0.02], [0, 0.24, 0.19], { bevel: 0.003 }); p.box(s.paint, [0.35, 0.03, 0.035], [0, 0.4, 0.195], { bevel: 0.004 }); p.box(s.paint, [0.35, 0.03, 0.035], [0, 0.08, 0.195], { bevel: 0.004 }); }); p.box(s.earth, [0.36, 0.02, 0.36], [0, 0.39, 0], { bevel: 0.002 }); });
  const stand = (x: number, z: number, h: number, r: number) => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; p.add(s.paint, tube([[x + Math.cos(a) * r * 1.05, 0.01, z + Math.sin(a) * r * 1.05], [x + Math.cos(a) * r * 0.45, h * 0.35, z + Math.sin(a) * r * 0.45], [x + Math.cos(a) * r * 0.5, h * 0.75, z + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r * 0.95, h, z + Math.sin(a) * r * 0.95]], 0.011, 22, 7)); } for (const [y, k] of [[h * 0.4, 0.46], [h, 0.95]]) p.add(s.paint, new THREE.TorusGeometry(r * k, 0.009, 7, 34), { at: [x, y, z], rot: [Math.PI / 2, 0, 0] }); p.lathe(s.clay, [[0, 0], [r * 0.62, 0], null, [r * 0.66, 0.01], [r * 0.86, r * 1.25], null, [r * 0.96, r * 1.25], [r * 0.97, r * 1.5], null, [r * 0.84, r * 1.5], [r * 0.8, r * 1.35]], [x, h - 0.05, z], { seg: 34 }); p.add(s.earth, new THREE.CircleGeometry(r * 0.82, 26), { at: [x, h - 0.05 + r * 1.38, z], rot: [-Math.PI / 2, 0, 0] }); };
  const O1 = at(1.5, 2.98), O2 = at(7.52, 2.98), P1 = at(3.5, 2.95), P2 = at(4.55, 2.95), F1 = at(2.55, 3.02), F2 = at(5.42, 3.08), B1 = at(6.6, 2.98);
  crate(O1[0], O1[1], -ang(1.5)); crate(O2[0], O2[1], -ang(7.5)); tub(P1[0], P1[1], 0.24, 0.36); tub(P2[0], P2[1], 0.25, 0.38); stand(F1[0], F1[1], 0.62, 0.17); stand(F2[0], F2[1], 0.66, 0.16); tub(B1[0], B1[1], 0.21, 0.32);
  // small pots about their feet
  for (const [c, r, q] of [[1.28, 2.9, 0.08], [1.72, 2.72, 0.07], [3.27, 2.72, 0.09], [4.76, 2.66, 0.08], [2.75, 2.8, 0.07], [6.72, 2.75, 0.085], [7.3, 2.72, 0.075]] as const) { const [x, z] = at(c, r); tub(x, z, q, q * 1.5); }
  const pots = p.build();
  // ---- the four winters
  const years = YEARS.map((y) => {
    reseed(900 + y * 7);
    const q: Set = { paddle: new Leaves(paddle, leafMat), broad: new Leaves(broad, leafMat), blade: new Leaves(blade, leafMat), round: new Leaves(round, leafMat), k: new Kit(), y }, stem = y === 2 ? dead : green, st = STATE[y];
    orange(q, O1[0], O1[1], 0.72, 0.36, s, fruit); orange(q, O2[0], O2[1], 0.72, 0.36, s, fruit);
    const trunk = (x: number, z: number, h: number) => { q.k.add(s.bark, tube([[x, 0.3, z], [x + 0.03, 0.3 + h * 0.5, z + 0.02], [x, 0.34 + h, z]], 0.045, 14, 9)); for (let i = 0; i < 9; i++) q.k.add(s.bark, new THREE.TorusGeometry(0.046, 0.008, 5, 14), { at: [x + 0.03 * Math.sin((i / 9) * 3.1), 0.36 + (i / 9) * h, z + 0.02 * Math.sin((i / 9) * 3.1)], rot: [Math.PI / 2, 0, 0] }); };
    const ph = 0.85 + y * 0.08; trunk(P1[0], P1[1], ph); fronds(q, [P1[0], 0.34 + ph, P1[1]], 17, 0.95, 0.24, 1.05, stem, on(3, 0, 0, 1.1)); trunk(P2[0], P2[1], ph * 0.8); fronds(q, [P2[0], 0.34 + ph * 0.8, P2[1]], 16, 0.92, 0.23, 1.0, stem);
    fronds(q, [F1[0], 0.8, F1[1]], 20, 0.55, 0.11, 0.75, stem, on(3, 0, 0, 0.9)); fronds(q, [F2[0], 0.84, F2[1]], 26, 0.44, 0.11, 0.8, stem, on(6, -0.86, 0, 0.42));
    paddles(q, [B1[0], 0.3, B1[1]], 20, 1.35, stem, on(6, 0.45, 0, 0.6), on(7, 0, 0, 0.8));
    for (const [c, r, qz] of [[1.28, 2.9, 0.08], [1.72, 2.72, 0.07], [3.27, 2.72, 0.09], [4.76, 2.66, 0.08], [2.75, 2.8, 0.07], [6.72, 2.75, 0.085], [7.3, 2.72, 0.075]] as const) { const [x, z] = at(c, r); for (let i = 0; i < 15 * st.leaf; i++) { const a = rnd() * 6.28; q.broad.add([x + Math.cos(a) * qz * 0.4, qz * 1.35, z + Math.sin(a) * qz * 0.4], [Math.cos(a), 1.2 - st.droop * 1.3 + rnd() * 0.5, Math.sin(a)], 0.1 + rnd() * 0.07, pick(st.greens)); } if (y === 0) for (let i = 0; i < 6; i++) { const a = i * 1.05; q.k.add(m.plain([0xd8506a, 0xe8c84a, 0xdfe2f0][Math.round(c * 4) % 3], 0.6), ball(1, 8), { at: [x + Math.cos(a) * qz * 0.75, qz * 1.35 + 0.1 + (i % 3) * 0.025, z + Math.sin(a) * qz * 0.75], scale: [0.017, 0.012, 0.017] }); } }
    // ivy knows no owner
    const reach = [[0.55, 1, 0], [0.7, 0.8, 0], [0.75, 0.8, 0], [1.75, 2.1, 5]][y];
    for (let i = 0; i < 8; i++) { const v = 0.8 + 0.35 * Math.sin(i * 2.7 + 1); if (y < 3 && i % 2) continue; ivy(q, i, reach[0] * v, reach[1], Math.round(reach[2] * v), stem); }
    if (y > 0) for (let i = 0; i < (y === 3 ? 170 : 90); i++) { const a = rnd() * 6.28, r = 1.12 + Math.sqrt(rnd()) * 1.95; q.broad.add([Math.cos(a) * r, 0.008 + rnd() * 0.012, Math.sin(a) * r], [Math.cos(a * 7), 0.03, Math.sin(a * 7)], 0.055 + rnd() * 0.05, pick([0x7a4a1c, 0x8a6a2c, 0x5a3a1c, 0x9a6a24]), 0, 1, 0.3); }
    // and grass comes up between the tiles
    if (y === 3) for (let i = 0; i < 60; i++) { const a = rnd() * 6.28, r = 1.4 + rnd() * 1.75, x = Math.round((Math.cos(a) * r) / 0.2) * 0.2 + 0.1 * 0, z = Math.round((Math.sin(a) * r) / 0.2) * 0.2; if (Math.hypot(x, z) < 1.35 || (Math.abs(x) < 0.5 && z > 0) || Math.hypot(x, z) > 3.3) continue; for (let j = 0; j < 7; j++) { const b = rnd() * 6.28; q.blade.add([x + Math.cos(b) * 0.012, 0, z + Math.sin(b) * 0.012], [Math.cos(b) * 0.5, 1, Math.sin(b) * 0.5], 0.08 + rnd() * 0.11, pick(st.greens), rnd() * 6, 0.6); } }
    // drifts of snow in the corners
    if (y === 2) { const w = m.plain(0xdde7f2, 0.85); for (let i = 0; i < 26; i++) { const c = rnd() * 8, [x, z] = at(c, 2.75 + rnd() * 0.45); q.k.add(w, ball(1, 16), { at: [x, -0.02, z], scale: [0.2 + rnd() * 0.32, 0.05 + rnd() * 0.1, 0.18 + rnd() * 0.2], rot: [0, rnd() * 3, 0], cast: false }); } }
    const g = new THREE.Group(); g.add(q.k.build(), q.paddle.build(), q.broad.build(), q.blade.build(), q.round.build()); g.visible = false;
    return g;
  });
  return { years, pots };
}
