/** The west wall: the sink under the window, the glass tube with the key, and the dumbwaiter that is also a diving bell. */
import * as THREE from 'three';
import { Flame, halo } from '../../gfx/fx.ts';
import { ball, cyl, frame, Kit, limbs, piece, torus, tube } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { sculpt } from '../../gfx/sculpt.ts';
import { SHAFT, TUBE, W, WINDOW } from './plan.ts';
import { holed } from './shell.ts';
import type { Stuff } from './stuff.ts';

export const BELL = { r: 0.215, h: 0.4, x: -W / 2 - 0.33 };
/** where the bell comes to rest in the cellar, and the shelf with the jar */
export const DOWN = SHAFT.floor + 0.24;
export const JAR = { x: -W / 2 - SHAFT.d + 0.085, y: SHAFT.floor + 0.92, z: SHAFT.z + 0.06 };

/** the key of the cupboard on its cork; about 9 cm long */
export function corkKey(m: Mats) {
  const k = new Kit(), cork = m.plain(0x9a6c40, 0.95);
  k.lathe(cork, [[0, 0.012], [0.0125, 0.012], [0.0145, 0.016], [0.016, 0.036], [0.0145, 0.04], [0, 0.041]], [0, 0, 0], { seg: 22 }); for (let i = 0; i < 9; i++) k.add(m.plain(0x5a3a1e, 0.95), ball(0.0016, 6), { at: [Math.cos(i * 2.4) * 0.0152, 0.018 + (i % 5) * 0.0045, Math.sin(i * 2.4) * 0.0152] });
  k.add(m.brass, torus(0.0035, 0.0011, 16, 6), { at: [0, 0.0095, 0] }); k.add(m.brass, torus(0.009, 0.0022, 26, 8), { at: [0, -0.001, 0] }); k.add(m.brass, limbs([0, -0.01, 0], [0, -0.044, 0], 0.0023)); for (const [y, w] of [[-0.041, 0.011], [-0.0345, 0.008]]) k.box(m.brass, [w, 0.004, 0.0026], [w / 2, y, 0], { bevel: 0.0004 });
  return k.build();
}
/** a jar of thyme with a cork in it; about 9 cm high */
export function jarModel(m: Mats) {
  const k = new Kit();
  k.lathe(m.glass, [[0, -0.045], [0.024, -0.045], [0.0265, -0.042], [0.0265, 0.012], [0.021, 0.022], [0.0185, 0.026], [0.0205, 0.0285]], [0, 0, 0], { seg: 32, cast: false });
  const herb = m.plain(0x5c6a34, 0.95), dry = m.plain(0x7a7440, 0.95);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.0215 * Math.sqrt((i % 11) / 11), y = -0.041 + (i / 46) * 0.05; k.add(i % 3 ? herb : dry, limbs([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a + 1) * r * 0.8, y + 0.012, Math.sin(a + 1) * r * 0.8], 0.0019, 0.0012, 5), { cast: false }); }
  k.lathe(m.plain(0x9a6c40, 0.95), [[0, 0.02], [0.0175, 0.02], [0.0195, 0.041], [0.018, 0.043], [0, 0.0435]], [0, 0, 0], { seg: 24 });
  k.box(m.paper, [0.03, 0.02, 0.0006], [0, -0.014, 0.0266], { bevel: 0 }); return k.build();
}
/** about 10 cm long */
export function leadFish(m: Mats) {
  const lead = m.plain(0x5a5f66, 0.48, 0.7), k = new Kit();
  const f = (x: number, y: number, z: number) => { const t = (x + 0.045) / 0.09, h = 0.0185 * Math.sqrt(Math.max(0, 1 - ((x - 0.008) / 0.04) ** 2)) + 0.002; const b = Math.hypot(Math.max(Math.abs(x - 0.008) - 0.034, 0), Math.max(Math.abs(y) - h + 0.006, 0), Math.max(Math.abs(z) - h * 0.55 + 0.006, 0)) - 0.006; const tail = Math.max(Math.abs(z) - 0.0028, Math.abs(y) - 0.0185 * Math.min(1, Math.max(0, (-x - 0.02) / 0.02)), -x - 0.049, x + 0.02); const fin = Math.max(Math.abs(z) - 0.0024, y - 0.026 + Math.abs(x - 0.002) * 0.5, -y, Math.abs(x) - 0.02); void t; return Math.min(b, tail, fin); };
  k.add(lead, sculpt(f, [-0.054, -0.028, -0.02], [0.054, 0.032, 0.02], 0.0024)); for (const s of [-1, 1]) { k.add(m.black, ball(0.0024, 10), { at: [0.032, 0.004, s * 0.0088] }); k.add(lead, torus(0.0042, 0.0009, 16, 5), { at: [0.032, 0.004, s * 0.0086] }); }
  k.add(m.iron, torus(0.0065, 0.0016, 20, 6), { at: [0.002, 0.03, 0] }); return k.build();
}

export function buildWest(m: Mats, t: Stuff) {
  const root = new THREE.Group(), k = new Kit(), X = -W / 2;
  // ---- the sink
  const sz = WINDOW.z, sw = 1.24;
  k.box(m.marble, [0.5, 0.05, 0.06], [X + 0.27, 0.86, sz - sw / 2 + 0.03], { bevel: 0.012 }); k.box(m.marble, [0.5, 0.05, 0.06], [X + 0.27, 0.86, sz + sw / 2 - 0.03], { bevel: 0.012 }); k.box(m.marble, [0.07, 0.05, sw], [X + 0.5, 0.86, sz], { bevel: 0.012 }); k.box(m.marble, [0.09, 0.05, sw], [X + 0.045, 0.86, sz], { bevel: 0.012 });
  k.box(m.marble, [0.03, 0.26, sw], [X + 0.515, 0.73, sz], { bevel: 0.006 }); for (const s of [-1, 1]) k.box(m.marble, [0.5, 0.26, 0.03], [X + 0.27, 0.73, sz + s * (sw / 2 - 0.015)], { bevel: 0.006 }); k.box(m.marble, [0.5, 0.03, sw], [X + 0.27, 0.61, sz], { bevel: 0.004 });
  for (const s of [-1, 1]) { k.box(m.stone, [0.42, 0.6, 0.14], [X + 0.24, 0.3, sz + s * 0.45], { bevel: 0.012 }); }
  k.add(m.brass, tube([[X + 0.02, 1.02, sz], [X + 0.1, 1.04, sz], [X + 0.2, 1.03, sz], [X + 0.23, 0.96, sz]], 0.016, 26, 10)); k.add(m.brass, tube([[X + 0.24, 0.62, sz], [X + 0.24, 0.4, sz], [X + 0.18, 0.3, sz], [X + 0.05, 0.3, sz]], 0.022, 26, 8));
  for (const s of [-1, 1]) { k.add(m.brass, cyl(0.02, 0.05, 16), { at: [X + 0.05, 1.03, sz + s * 0.16], rot: [0, 0, Math.PI / 2] }); k.add(m.brass, limbs([X + 0.09, 1.03, sz + s * 0.16 - 0.04], [X + 0.09, 1.03, sz + s * 0.16 + 0.04], 0.007)); k.add(m.brass, limbs([X + 0.09, 0.99, sz + s * 0.16], [X + 0.09, 1.07, sz + s * 0.16], 0.007)); }
  for (const [i, r] of [0.13, 0.12, 0.11, 0.115].entries()) k.lathe(m.plain(0xe6e2d2, 0.16), [[0, 0], [r * 0.55, 0], [r, 0.014], [r + 0.002, 0.017], [r * 0.6, 0.006], [0, 0.005]], [X + 0.27 + i * 0.006, 0.63 + i * 0.013, sz + 0.34 - i * 0.004], { seg: 30 });
  // ---- the tube
  const { x: tx, z: tz, top, r } = TUBE;
  k.lathe(m.glass, [[r, 0.1], [r, top - 0.01], [r + 0.006, top], [r - 0.004, top], [r - 0.004, 0.1]], [tx, 0, tz], { seg: 36, cast: false });
  k.lathe(m.brass, [[0, 0.04], [r + 0.03, 0.04], null, [r + 0.03, 0.06], [r + 0.012, 0.075], [r + 0.01, 0.13], [r - 0.002, 0.13], [r - 0.002, 0.08], [0, 0.08]], [tx, 0, tz], { seg: 36 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.add(m.black, new THREE.CircleGeometry(0.008, 12), { at: [tx + Math.sin(a) * (r + 0.0118), 0.1, tz + Math.cos(a) * (r + 0.0118)], rot: [0, a, 0], cast: false }); }
  for (const y of [0.45, 1.25]) { k.add(m.brass, torus(r + 0.004, 0.006, 36, 8), { at: [tx, y, tz], rot: [Math.PI / 2, 0, 0] }); k.box(m.brass, [0.1, 0.02, 0.03], [X + 0.045, y, tz]); }
  k.add(m.brass, torus(r + 0.003, 0.0045, 36, 8), { at: [tx, top - 0.004, tz], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) k.add(m.brass, limbs([tx, 0.06, tz + s * (r + 0.008)], [tx, top, tz + s * (r + 0.008)], 0.0045, 0.0045, 8));
  const cork = corkKey(m); cork.scale.setScalar(2); root.add(cork);

  // ---- the shaft
  const { z: hz, w, top: ht, d, floor } = SHAFT;
  k.in([X, 0, hz], [0, Math.PI / 2, 0], () => {
    const plane = (x0: number, x1: number) => holed(k, t.lime, [x0, x1, floor, 3.4], []);
    k.in([0, 0, -d], [0, 0, 0], () => plane(-w / 2, w / 2)); k.in([-w / 2, 0, 0], [0, Math.PI / 2, 0], () => plane(0, d)); k.in([w / 2, 0, 0], [0, -Math.PI / 2, 0], () => plane(-d, 0));
    // the near side of it, below the floor and above the opening
    k.in([0, 0, 0], [0, Math.PI, 0], () => { holed(k, t.lime, [-w / 2, w / 2, floor, 0], []); holed(k, t.lime, [-w / 2, w / 2, ht, 3.4], []); });
    k.in([0, floor, 0], [-Math.PI / 2, 0, 0], () => holed(k, t.flags, [-w / 2, w / 2, 0, d], []));
    k.box(m.stone, [w, 0.05, 0.12], [0, -0.022, 0.03], { bevel: 0.01 });
    k.add(m.brass, frame(w, ht * 2, [[0, -0.02], [0, 0.02], [0.012, 0.028], [0.05, 0.026], [0.062, 0.014], [0.066, 0]], true), { at: [0, 0, 0] });
    for (const s of [-1, 1]) k.box(m.iron, [0.02, 3.4 - floor - 0.1, 0.02], [s * (w / 2 - 0.02), (3.4 + floor) / 2, -d / 2]);
    // the shelf in the cellar
    k.box(m.stone, [0.4, 0.05, 0.16], [0, JAR.y - 0.115, -d + 0.08], { bevel: 0.008 });
  });
  // the bell
  const bell = new THREE.Group(); bell.position.set(BELL.x, 1, hz);
  const b = new Kit(), R = BELL.r, H = BELL.h;
  b.lathe(m.brass, [[R, 0], [R + 0.012, 0.004], [R + 0.012, 0.03], [R + 0.002, 0.036], [R - 0.006, 0.034], [R - 0.006, 0], [R, 0]], [0, 0, 0], { seg: 54 }); b.lathe(m.brass, [[R + 0.006, H - 0.05], [R + 0.008, H - 0.03], [R * 0.86, H + 0.02], [R * 0.45, H + 0.065], [0.04, H + 0.08], [0.036, H + 0.1], [0, H + 0.105], null, [0, H + 0.06], [R * 0.42, H + 0.05], [R * 0.82, H + 0.008], [R - 0.004, H - 0.05]], [0, 0, 0], { seg: 54 });
  b.lathe(m.glass, [[R - 0.001, 0.03], [R - 0.001, H - 0.045]], [0, 0, 0], { seg: 54, cast: false }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; b.add(m.brass, limbs([Math.cos(a) * (R + 0.002), 0.03, Math.sin(a) * (R + 0.002)], [Math.cos(a) * (R + 0.002), H - 0.04, Math.sin(a) * (R + 0.002)], 0.0065)); }
  b.add(m.brass, torus(0.03, 0.007, 26, 8), { at: [0, H + 0.13, 0] });
  // a grille to stand things on, with a candle, and a hook below
  for (let i = -3; i <= 3; i++) { const l = Math.sqrt(R * R - (i * 0.055) ** 2) - 0.008; b.add(m.oldbrass, limbs([-l, 0.02, i * 0.055], [l, 0.02, i * 0.055], 0.004, 0.004, 8)); } b.lathe(m.oldbrass, [[0, 0.02], [0.045, 0.022], [0.05, 0.03], [0.044, 0.03], [0.018, 0.03], [0.018, 0.05], [0.0145, 0.05], [0, 0.034]], [0, 0, 0], { seg: 28 });
  b.add(m.wax, cyl(0.014, 0.12, 18), { at: [0, 0.095, 0] }); b.add(m.black, cyl(0.0014, 0.016, 6), { at: [0, 0.162, 0] }); b.add(m.iron, tube([[0, 0.02, 0.1], [0, -0.02, 0.1], [0.012, -0.034, 0.1], [0.026, -0.022, 0.1], [0.024, -0.012, 0.1]], 0.0045, 24, 7));
  bell.add(b.build()); const flame = new Flame([0, 0.16, 0], 0.05, 0.1); flame.on = 0; const glow = halo([0, 0.2, 0], 0.7, 0xffa850, 0); bell.add(flame, glow);
  const fish = leadFish(m); fish.scale.setScalar(1.5); fish.position.set(0.012, -0.078, 0.1); fish.rotation.y = 0.6; fish.visible = false; bell.add(fish);
  root.add(bell); const rope = piece(m.plain(0x8a7450, 0.95), cyl(0.009, 1, 8), { at: [0, 0.5, 0] }); rope.position.set(BELL.x, 0, hz); root.add(rope);
  // the jar in its wax
  const jar = jarModel(m); jar.scale.setScalar(1.5); root.add(jar);
  const wax = piece(m.plain(0x9c1c16, 0.35), sculpt((x, y, z) => { const q = Math.hypot(x, z); return Math.max(Math.abs(y) - 0.022 - 0.008 * Math.sin(x * 60) * Math.cos(z * 50), q - 0.066 - 0.012 * Math.sin(Math.atan2(z, x) * 5)) * 0.7; }, [-0.095, -0.04, -0.095], [0.095, 0.045, 0.095], 0.008), { scale: [0.85, 1, 1.15] }); wax.position.set(JAR.x, JAR.y - 0.07, JAR.z); root.add(wax);
  root.add(k.build());
  return { root, cork, bell, flame, glow, fish, rope, jar, wax };
}

