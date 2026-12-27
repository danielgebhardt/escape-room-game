/** The brass bird on its perch, with the five bells it answers. */
import * as THREE from 'three';
import { halo } from '../gfx/fx.ts';
import { ball, cyl, Kit, limbs, slab, torus, tube, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { egg, limb, melt, mirror, sculpt } from '../gfx/sculpt.ts';
import { BELLS } from '../puzzles/bird.ts';
import { BIRD } from './plan.ts';

export const TABLE = 0.82;
/** how far the bird goes along its perch for each note */
export const HOP = 0.082;

export function buildBird(m: Mats) {
  const root = new THREE.Group();
  root.position.set(...BIRD);
  root.rotation.y = 0.62; // turned towards the middle of the room
  const k = new Kit();
  k.lathe(m.walnut, [[0, -0.03], [0.4, -0.03], [0.412, -0.022], [0.412, -0.01], [0.4, 0], null, [0, 0]], [0, TABLE, 0], { seg: 56 });
  k.lathe(m.walnut, [[0.05, 0.16], [0.056, 0.2], [0.04, 0.26], [0.026, 0.34], [0.03, 0.42], [0.055, 0.52], [0.06, 0.58], [0.04, 0.64], [0.03, 0.7], [0.08, 0.78], [0.12, 0.79]], [0, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; const c = Math.cos(a), s = Math.sin(a); k.add(m.walnut, tube([[c * 0.03, 0.24, s * 0.03], [c * 0.13, 0.22, s * 0.13], [c * 0.24, 0.1, s * 0.24], [c * 0.31, 0.025, s * 0.31], [c * 0.36, 0.03, s * 0.36]], 0.02, 24, 10)); }
  // the works
  const B = 0.13;
  k.box(m.ebony, [0.6, 0.024, 0.3], [0, TABLE + 0.012, 0], { bevel: 0.006 });
  k.box(m.walnut, [0.56, B - 0.03, 0.26], [0, TABLE + 0.024 + (B - 0.03) / 2, 0], { bevel: 0.004 });
  k.box(m.ebony, [0.6, 0.016, 0.3], [0, TABLE + B, 0], { bevel: 0.006 });
  for (const s of [-1, 1]) k.add(m.brass, torus(0.02, 0.003, 24, 6), { at: [s * 0.2, TABLE + 0.074, 0.132] });
  k.lathe(m.brass, [[0, 0], [0.03, 0], [0.032, 0.002], [0.03, 0.005], [0.016, 0.006], [0.015, 0.002]], [0, TABLE + 0.074, 0.13], { rot: [Math.PI / 2, 0, 0], seg: 32 });
  const top = TABLE + B + 0.008;
  // perch: a rail with five notches
  const PY = top + 0.16, PZ = -0.055;
  for (const s of [-1, 1]) k.lathe(m.brass, [[0.018, 0], [0.018, 0.006], [0.008, 0.014], [0.0065, 0.08], [0.011, 0.088], [0.0065, 0.096], [0.0065, 0.155], [0.012, 0.16], [0.01, 0.172], [0, 0.178]], [s * 0.235, top, PZ], { seg: 18 });
  k.add(m.brass, cyl(0.0068, 0.47, 14), { at: [0, PY, PZ], rot: [0, 0, Math.PI / 2] });
  for (let i = 0; i < BELLS; i++) k.add(m.copper, torus(0.0078, 0.0022, 18, 6), { at: [(i - 2) * HOP, PY, PZ], rot: [0, Math.PI / 2, 0] });
  // a nest of wire at the end of the perch
  const NEST: V3 = [0.166, top + 0.016, -0.052];
  for (let i = 0; i < 7; i++) k.add(m.copper, torus(0.026 + (i % 3) * 0.004, 0.0022, 30, 5), { at: [NEST[0], NEST[1] - 0.008 + i * 0.0032, NEST[2]], rot: [Math.PI / 2 + Math.sin(i * 2) * 0.16, Math.cos(i * 3) * 0.16, i] });
  root.add(k.build());

  // glass bells, small to large from right to left would be backwards: low notes are the big ones, on the left
  const bells: { g: THREE.Group; glass: THREE.MeshPhysicalMaterial; ring: THREE.Mesh }[] = [];
  const tint = [0x7fa0c8, 0x7fc0b0, 0xb8c878, 0xd8a860, 0xc87868];
  for (let i = 0; i < BELLS; i++) {
    const g = new THREE.Group();
    g.position.set((i - 2) * 0.112, top, 0.088 - Math.abs(i - 2) * 0.012);
    const s = 1.18 - i * 0.115;
    const b = new Kit();
    b.lathe(m.brass, [[0, 0], [0.021, 0], [0.021, 0.005], [0.006, 0.01], [0.004, 0.02], [0.004, 0.018 + 0.012]], [0, 0, 0], { seg: 18 });
    b.add(m.brass, ball(0.006, 10), { at: [0, 0.028 + 0.078 * s, 0] });
    g.add(b.build());
    const glass = new THREE.MeshPhysicalMaterial({ color: tint[i], roughness: 0.06, transparent: true, opacity: 0.5, side: THREE.DoubleSide, envMapIntensity: 2.2, emissive: tint[i], emissiveIntensity: 0, depthWrite: false });
    const dome = new THREE.Mesh(new THREE.LatheGeometry(([[0.0415, 0], [0.039, 0.006], [0.034, 0.02], [0.031, 0.042], [0.026, 0.06], [0.014, 0.073], [0.0, 0.077]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x * s, y * s)), 36), glass);
    dome.position.y = 0.024;
    dome.castShadow = true;
    g.add(dome);
    // its number in ivory studs on the foot, so that nobody has to go by the colors
    const pk = new Kit(); for (let n = 0; n <= i; n++) pk.add(m.bone, ball(0.0034, 10), { at: [(n - i / 2) * 0.0095, 0.0045, 0.0405] }); pk.box(m.black, [0.052, 0.007, 0.006], [0, 0.0035, 0.037], { bevel: 0.001 }); g.add(pk.build());
    const ring = halo([0, 0.06, 0.02], 0.24, tint[i], 0);
    g.add(ring);
    bells.push({ g, glass, ring });
    root.add(g);
  }

  // the bird: faces the player (+z), tail behind and up
  const bird = new THREE.Group();
  bird.position.set(-2 * HOP, PY + 0.007, PZ);
  const body = melt(0.022, egg([0, 0.062, -0.002], [0.034, 0.042, 0.05], 0, -0.5), egg([0, 0.05, 0.012], [0.031, 0.034, 0.036]), limb([0, 0.05, -0.04], [0, 0.062, -0.072], 0.018, 0.01));
  const bg = sculpt(body, [-0.05, 0, -0.1], [0.05, 0.125, 0.07], 0.0036);
  const bk = new Kit();
  bk.add(m.brass, bg);
  for (const s of [-1, 1]) {
    // legs and toes
    bk.add(m.oldbrass, limbs([s * 0.013, 0.026, 0.004], [s * 0.014, 0.004, 0.002], 0.0028, 0.0022, 8));
    for (const a of [-0.5, 0, 0.5]) bk.add(m.oldbrass, tube([[s * 0.014, 0.004, 0.002], [s * 0.014 + a * 0.012, 0.003, 0.01], [s * 0.014 + a * 0.016, -0.005, 0.0145]], 0.0016, 8, 5));
    // folded wings: overlapping plates
    for (let i = 0; i < 5; i++) {
      const w = new THREE.Shape(); w.moveTo(0, 0); w.bezierCurveTo(0.014, 0.004, 0.018, -0.03, 0.004, -0.052); w.bezierCurveTo(-0.012, -0.036, -0.014, -0.006, 0, 0);
      bk.add(i % 2 ? m.copper : m.brass, slab(w, 0.0016, 0.0005, 10), { at: [s * (0.0335 + i * 0.0008), 0.086 - i * 0.0085, 0.02 - i * 0.012], rot: [0.62 + i * 0.12, s * Math.PI / 2, 0], scale: 1.05 - i * 0.06 });
    }
  }
  bird.add(bk.build());
  // head, turned by itself
  const head = new THREE.Group();
  head.position.set(0, 0.098, 0.026);
  const hg = sculpt(melt(0.012, egg([0, 0.014, 0.002], [0.0235, 0.0235, 0.0255]), mirror(egg([0.013, 0.012, 0.014], [0.012, 0.01, 0.01]))), [-0.034, -0.014, -0.03], [0.034, 0.045, 0.036], 0.0028);
  const hk = new Kit();
  hk.add(m.brass, hg);
  for (const s of [-1, 1]) { hk.add(m.brass, torus(0.0062, 0.0014, 18, 6), { at: [s * 0.0195, 0.018, 0.0155], rot: [0, s * 0.95, 0] }); hk.add(m.black, ball(0.0056, 12), { at: [s * 0.0185, 0.018, 0.0148] }); }
  for (let i = 0; i < 3; i++) hk.add(m.copper, tube([[0, 0.034, 0.002 - i * 0.004], [0, 0.046 + i * 0.002, -0.002 - i * 0.007], [0, 0.054 - i * 0.001, -0.012 - i * 0.009]], 0.0017, 10, 5));
  hk.add(m.oldbrass, new THREE.ConeGeometry(0.0062, 0.021, 10), { at: [0, 0.0135, 0.0375], rot: [Math.PI / 2 + 0.12, 0, 0], scale: [1, 1, 0.6] });
  head.add(hk.build());
  const jaw = new THREE.Group();
  jaw.position.set(0, 0.009, 0.028);
  jaw.add(new Kit().add(m.oldbrass, new THREE.ConeGeometry(0.005, 0.016, 10), { at: [0, 0, 0.008], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.5] }).build());
  head.add(jaw);
  bird.add(head);
  // the tail: five feathers in a fan, one for each note
  const feathers: THREE.Group[] = [];
  for (let i = 0; i < BELLS; i++) {
    const f = new THREE.Group();
    f.position.set((i - 2) * 0.0045, 0.062, -0.068);
    const w = new THREE.Shape(); w.moveTo(-0.003, 0); w.bezierCurveTo(-0.012, 0.03, -0.012, 0.055, 0, 0.074); w.bezierCurveTo(0.012, 0.055, 0.012, 0.03, 0.003, 0); w.closePath();
    const fk = new Kit();
    fk.add(m.brass, slab(w, 0.0016, 0.0005, 10), { at: [0, 0, -0.0008] });
    fk.add(m.copper, limbs([0, 0.004, 0.0012], [0, 0.066, 0.0012], 0.0011, 0.0006, 6));
    const enamel = new THREE.MeshPhysicalMaterial({ color: tint[i], roughness: 0.45, emissive: tint[i], emissiveIntensity: 0.05 });
    for (const z of [0.001, -0.0012]) fk.add(enamel, new THREE.SphereGeometry(0.0085, 16, 12), { at: [0, 0.057, z], scale: [1, 1.25, 0.32] });
    f.add(fk.build());
    // the same studs, one to five of them, on what he has sung
    const studs = Array.from({ length: BELLS }, (_, n) => { const g = new Kit(); for (let j = 0; j <= n; j++) g.add(m.bone, ball(0.0019, 8), { at: [0, 0.0135 + (j - n / 2) * 0.0052 + 0.022, 0.0032] }); const o = g.build(); o.visible = false; f.add(o); return o; });
    f.userData.enamel = enamel; f.userData.studs = studs;
    f.rotation.set(-0.95, 0, -(i - 2) * 0.33);
    feathers.push(f);
    bird.add(f);
  }
  root.add(bird);

  const arbor = new THREE.Group();
  arbor.position.set(0, TABLE + 0.074, 0.13);
  arbor.add(new Kit().box(m.steel, [0.0095, 0.0095, 0.02], [0, 0, 0.008], { bevel: 0.0008 }).build());
  root.add(arbor);
  root.updateMatrixWorld(true);
  return { root, bird, head, jaw, feathers, bells, arbor, nest: NEST, perchY: PY, perchZ: PZ };
}

/** the egg, in two halves that unscrew, with a gear folded up in it */
export function buildEgg(m: Mats) {
  const g = new THREE.Group();
  const half = (up: boolean) => {
    const k = new Kit(), s = up ? 1 : -1;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * (Math.PI / 2); pts.push([Math.cos(a) * 0.0155, Math.sin(a) * (up ? 0.024 : 0.017)]); }
    const l = up ? pts : pts.map(([x, y]) => [x, -y] as [number, number]).reverse();
    k.add(m.brass, new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 40));
    k.add(m.black, new THREE.CircleGeometry(0.0148, 32), { rot: [s * Math.PI / 2, 0, 0], at: [0, s * 0.0001, 0] });
    k.add(m.copper, torus(0.0155, 0.0011, 40, 6), { rot: [Math.PI / 2, 0, 0], at: [0, s * 0.0012, 0] });
    return k.build();
  };
  const topHalf = half(true), low = half(false);
  g.add(topHalf, low);
  return { g, top: topHalf, low };
}
