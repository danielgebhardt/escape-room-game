/** The potting bench, on the day she put down her cup, and in the winters after. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, write } from '../../gfx/draw.ts';
import { ball, box, cyl, Kit, limbs, reseed, rnd, torus, tube } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { beansModel, puttyModel } from '../../things/conservatory.ts';
import { BENCH, side } from './plan.ts';
import type { Skins } from './shell.ts';

const { w: W, d: D, h: H, z: Z } = BENCH;
export function buildBench(s: Skins, m: Mats) {
  reseed(53);
  const root = new THREE.Group(), at = side(2); root.position.set(...at.at); root.rotation.set(...at.rot);
  // the bench tips to one side once a leg has rotted, and takes along what is on it
  const table = new THREE.Group(); table.position.set(-W / 2 + 0.06, 0, Z); root.add(table);
  const k = new Kit(), X = W / 2 - 0.06;
  k.in([X, 0, 0], [0, 0, 0], () => {
    for (let i = 0; i < 4; i++) k.box(s.wood, [W, 0.036, D / 4 - 0.004], [0, H - 0.018, -D / 2 + (i + 0.5) * (D / 4)], { bevel: 0.004 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(s.wood, [0.065, H - 0.04, 0.065], [x * (W / 2 - 0.07), (H - 0.04) / 2, z * (D / 2 - 0.06)], { bevel: 0.006 });
    k.box(s.wood, [W - 0.1, 0.1, 0.03], [0, H - 0.09, D / 2 - 0.05], { bevel: 0.004 }); k.box(s.wood, [W - 0.12, 0.028, D - 0.1], [0, 0.24, 0], { bevel: 0.004 });
    for (const x of [-0.42, 0.42]) { k.box(s.wood, [0.5, 0.085, 0.02], [x, H - 0.09, D / 2 - 0.028], { bevel: 0.004 }); k.add(s.brass, torus(0.022, 0.004, 18, 6), { at: [x, H - 0.1, D / 2 - 0.012] }); }
    // the board at the back, with a shelf
    k.box(s.wood, [W, 0.42, 0.022], [0, H + 0.21, -D / 2 + 0.012], { bevel: 0.004 }); k.box(s.wood, [W, 0.022, 0.16], [0, H + 0.43, -D / 2 + 0.07], { bevel: 0.004 });
    for (let i = 0; i < 6; i++) { const x = -0.66 + i * 0.145 + (i > 2 ? 0.42 : 0), r = 0.042 + (i % 3) * 0.007; k.lathe(s.clay, [[0, 0], [r * 0.7, 0], null, [r * 0.95, r * 1.6], null, [r * 1.1, r * 1.6], [r * 1.12, r * 2.0], null, [r * 0.95, r * 2.0], [r * 0.8, 0.02]], [x, H + 0.441, -D / 2 + 0.075], { seg: 26 }); if (i % 2) k.lathe(s.clay, [[r * 0.98, r * 1.75], [r * 1.12, r * 1.75], [r * 1.14, r * 2.2], null, [r * 0.95, r * 2.2], [r * 0.9, r * 1.8]], [x, H + 0.441, -D / 2 + 0.075], { seg: 26 }); }
    // below: sacks, crocks and a crate
    k.lathe(m.plain(0x7d6c4c, 0.95), [[0, 0], [0.13, 0.004], [0.165, 0.05], [0.16, 0.13], [0.11, 0.2], [0.05, 0.225], [0.045, 0.24], [0.075, 0.275], [0.06, 0.28], [0, 0.255]], [-0.45, 0.254, 0], { seg: 22 }); k.add(m.plain(0x5a4a2c, 0.9), torus(0.05, 0.008, 18, 6), { at: [-0.45, 0.486, 0], rot: [Math.PI / 2, 0, 0] }); k.lathe(s.clay, [[0, 0], [0.09, 0], [0.13, 0.12], [0.12, 0.22], [0.1, 0.25], null, [0.09, 0.25], [0.1, 0.1]], [0.1, 0.254, 0.02], { seg: 34 }); for (let i = 0; i < 3; i++) k.box(s.wood, [0.36, 0.055, 0.016], [0.5, 0.29 + i * 0.07, 0.14], { bevel: 0.003 });
    for (const x of [0.33, 0.67]) k.box(s.wood, [0.03, 0.2, 0.26], [x, 0.36, 0.01], { bevel: 0.003 });
    // hand tools on the board
    k.add(s.wood, cyl(0.013, 0.11, 12), { at: [0.12, H + 0.3, -D / 2 + 0.04] }); k.add(s.iron, tube([[0.12, H + 0.25, -D / 2 + 0.04], [0.12, H + 0.2, -D / 2 + 0.045], [0.12, H + 0.12, -D / 2 + 0.05]], 0.007, 10, 6)); k.add(s.iron, ball(1, 14), { at: [0.12, H + 0.1, -D / 2 + 0.05], scale: [0.034, 0.06, 0.01] });
    k.add(s.wood, cyl(0.013, 0.1, 12), { at: [0.24, H + 0.3, -D / 2 + 0.04] }); for (const t of [-1, 0, 1]) k.add(s.iron, tube([[0.24, H + 0.25, -D / 2 + 0.04], [0.24 + t * 0.024, H + 0.2, -D / 2 + 0.045], [0.24 + t * 0.026, H + 0.1, -D / 2 + 0.06]], 0.0045, 12, 6));
  });
  table.add(k.build());
  const G = (f: (k: Kit, g: THREE.Group) => void) => { const g = new THREE.Group(), q = new Kit(); g.position.set(X, H, 0); f(q, g); g.add(q.build()); table.add(g); return g; };
  // ---- the first winter: she has only just gone
  const china = m.plain(0xe9e6da, 0.22), blue = m.plain(0x3a5a86, 0.35), tea = new THREE.MeshPhysicalMaterial({ color: 0x5a2c10, roughness: 0.04, clearcoat: 1 });
  const cupShape = (q: Kit, x: number, z: number, mat: THREE.Material) => { q.lathe(mat, [[0, 0], [0.05, 0.002], [0.07, 0.012], [0.071, 0.015], null, [0.045, 0.008], [0, 0.007]], [x, 0, z], { seg: 40 }); q.lathe(mat, [[0.02, 0.008], [0.021, 0.014], [0.034, 0.03], [0.041, 0.058], [0.0415, 0.062], null, [0.039, 0.062], [0.037, 0.05], [0.03, 0.022], [0, 0.018]], [x, 0, z], { seg: 40 }); q.add(blue, torus(0.0415, 0.0014, 40, 6), { at: [x, 0.058, z], rot: [Math.PI / 2, 0, 0] }); q.add(mat, tube([[x + 0.038, 0.05, z], [x + 0.062, 0.05, z], [x + 0.058, 0.026, z], [x + 0.032, 0.026, z]], 0.0035, 18, 7)); };
  const now = G((q, g) => {
    cupShape(q, 0.3, 0.06, china); const t = new THREE.Mesh(new THREE.CircleGeometry(0.0375, 30), tea); t.rotation.x = -Math.PI / 2; t.position.set(0.3, 0.052, 0.06); g.add(t);
    q.add(m.steel, tube([[0.21, 0.004, 0.1], [0.24, 0.005, 0.12], [0.29, 0.012, 0.135]], 0.0022, 12, 6)); q.add(m.steel, ball(1, 12), { at: [0.2, 0.005, 0.094], scale: [0.014, 0.003, 0.009] });
    // a pot being filled, and the earth beside it
    q.lathe(m.plain(0xb9663f, 0.8), [[0, 0], [0.05, 0], null, [0.068, 0.11], null, [0.078, 0.11], [0.08, 0.14], null, [0.068, 0.14], [0.06, 0.03]], [-0.06, 0, 0.02], { seg: 36 }); q.add(s.earth, ball(1, 18), { at: [-0.06, 0.115, 0.02], scale: [0.066, 0.02, 0.066] }); q.add(s.earth, ball(1, 18), { at: [0.07, 0.0, 0.05], scale: [0.09, 0.03, 0.07] });
    for (let i = 0; i < 16; i++) q.add(s.earth, ball(1, 6), { at: [0.04 + (rnd() - 0.5) * 0.3, 0.004, 0.07 + (rnd() - 0.5) * 0.2], scale: 0.004 + rnd() * 0.006 });
  });
  const steam = Array.from({ length: 5 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff0dc, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTexture(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }) })); p.userData.i = i; p.rotation.y = -Math.PI / 2 + 0; now.add(p); return p; });
  const beans = beansModel(m); beans.scale.setScalar(1.75); beans.position.set(-0.36, 0.083, -0.03); beans.rotation.set(-0.28, 0.2, 0); now.add(beans);
  const putty = new THREE.Group(), tin = new Kit(); { const q = new Kit(); q.lathe(m.steel, [[0, 0], [0.062, 0], null, [0.064, 0.003], [0.064, 0.045], null, [0.06, 0.045], [0.06, 0.006], [0, 0.006]], [0, 0, 0], { seg: 40 }); q.add(m.plain(0x2c4a6a, 0.5), torus(0.0645, 0.004, 40, 6), { at: [0, 0.024, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 3] }); putty.add(q.build()); } putty.position.set(0.53, 0, 0.09); now.add(putty); now.add(tin.build());
  const lump = puttyModel(m); lump.scale.setScalar(1.6); lump.position.y = 0.045; putty.add(lump);
  const note = card(canvasTexture(420, 340, (x, w, h) => { paperGround(x, w, h, '#efe6c8', '#d8c595'); write(x, ['Back in a minute.', 'Do not water', 'the acorn.'], w / 2 - 6, 130, 52, { italic: true, color: '#1e5a34', lead: 1.2 }); write(x, ['O.'], w - 92, 272, 74, { italic: true, color: '#1e5a34' }); }), 0.15, 0.121); note.position.set(-0.1, 0.27, -D / 2 + 0.028); note.rotation.z = 0.05; now.add(note);
  const gloves = new THREE.Group(); { const q = new Kit(), hide = m.plain(0xc79a5a, 0.85); for (const t of [-1, 1]) q.in([t * 0.022, -0.05, t * 0.008], [0.08, 0, t * 0.13], () => { q.add(hide, ball(1, 16), { scale: [0.027, 0.036, 0.012] }); q.add(hide, cyl(0.026, 0.035, 18, 0.03), { at: [0, 0.042, 0], scale: [1, 1, 0.5] }); for (let i = 0; i < 4; i++) q.add(hide, limbs([-0.018 + i * 0.012, -0.022, 0], [-0.02 + i * 0.0135, -0.062 - (i === 1 || i === 2 ? 0.01 : 0), 0.004], 0.0068, 0.0058, 9)); q.add(hide, limbs([t * 0.02, 0, 0], [t * 0.04, -0.028, 0.004], 0.0075, 0.006, 9)); }); q.add(m.iron, cyl(0.003, 0.03, 8), { rot: [Math.PI / 2, 0, 0] }); gloves.add(q.build()); const tag = card(canvasTexture(200, 90, (x, w, h) => { paperGround(x, w, h, '#efe6c8', '#d8c595'); write(x, ['For later'], w / 2, h / 2, 44, { italic: true, color: '#1e5a34' }); }), 0.06, 0.027); tag.position.set(0.045, -0.02, 0.018); tag.rotation.z = -0.3; gloves.add(tag); } gloves.position.set(0.47, 0.33, -D / 2 + 0.04); gloves.scale.setScalar(1.25); now.add(gloves);
  // ---- afterwards: a cold cup, then a cup with something living in it
  const old = m.plain(0x9a9484, 0.7), cupLater = G((q) => { cupShape(q, 0.3, 0.06, old); q.add(m.plain(0x2a2018, 0.9), ball(1, 14), { at: [0.3, 0.036, 0.06], scale: [0.034, 0.006, 0.034] }); });
  const sprout = G((q) => { q.add(m.plain(0x7fae4a, 0.5), tube([[0.3, 0.04, 0.06], [0.305, 0.09, 0.065], [0.298, 0.14, 0.07]], 0.0022, 14, 6)); for (const t of [-1, 1]) q.add(m.plain(0x7fae4a, 0.5), ball(1, 12), { at: [0.298 + t * 0.018, 0.145, 0.07], scale: [0.019, 0.004, 0.01], rot: [0, 0, t * 0.4] }); });
  const junk = G((q) => { for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * 1.4, z = (rnd() - 0.5) * 0.42; q.add(m.plain(0x5a4630, 0.95), ball(1, 6), { at: [x, 0.004, z], scale: [0.02 + rnd() * 0.015, 0.003, 0.01], rot: [0, rnd() * 3, 0] }); } q.lathe(s.clay, [[0, 0], [0.05, 0], null, [0.068, 0.11], null, [0.078, 0.11], [0.08, 0.14], null, [0.068, 0.14], [0.06, 0.03]], [-0.1, 0.066, 0.06], { rot: [Math.PI / 2 - 0.2, 0, 0.8], seg: 30 }); });
  void box;
  return { root, table, now, beans, putty, lump, note, gloves, cupLater, sprout, junk, steam };
}
