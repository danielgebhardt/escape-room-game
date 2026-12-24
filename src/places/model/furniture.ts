/** What stands in the room: the wardrobe, the cupboard doors, the workbench and its box with an eye, the tall lamp, Inch's dish, the table. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../../gfx/draw.ts';
import { Flame, halo } from '../../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, slab, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { BENCH, CUPBOARD, DISH, inward, LAMP, polar, R, TABLE } from './plan.ts';

const PANEL: P2[] = [[0, 0.002], [0.006, 0.01], [0.014, 0.012], [0.02, 0.018], [0.032, 0.018], [0.038, 0.006], [0.04, 0]];
/** a glove laid flat, fingers down, about 0.2 long */
function gloveShape(): THREE.Shape {
  const s = new THREE.Shape(); s.moveTo(-0.038, 0.1); s.lineTo(-0.036, 0.02); s.lineTo(-0.044, -0.03);
  for (let i = 0; i < 4; i++) { const x = -0.044 + i * 0.022, l = [0.075, 0.09, 0.086, 0.066][i]; s.lineTo(x + 0.001, -0.03 - l + 0.01); s.quadraticCurveTo(x + 0.01, -0.034 - l, x + 0.019, -0.03 - l + 0.01); s.lineTo(x + 0.021, -0.036); }
  s.lineTo(0.044, -0.005); s.lineTo(0.07, -0.05); s.quadraticCurveTo(0.082, -0.054, 0.08, -0.04); s.lineTo(0.05, 0.028); s.lineTo(0.038, 0.1); s.closePath(); return s;
}
/** The wardrobe, built round the middle of its foot with its doors to +z. */
export function buildWardrobe(m: Mats) {
  const W = 1.02, H = 2.04, D = 0.5, k = new Kit(), wood = m.oak;
  k.box(wood, [W, 0.1, D], [0, 0.05, 0], { bevel: 0.012 }); k.box(wood, [W - 0.06, H - 0.2, 0.02], [0, H / 2, -D / 2 + 0.02]);
  for (const s of [-1, 1]) { k.box(wood, [0.03, H - 0.2, D - 0.05], [s * (W / 2 - 0.035), H / 2, 0]); k.add(wood, frame(D - 0.2, 1.4, PANEL), { at: [s * (W / 2 - 0.02), H / 2, 0], rot: [0, (s * Math.PI) / 2, 0], cast: false }); }
  k.box(wood, [W - 0.05, 0.03, D - 0.04], [0, H - 0.1, 0]); k.box(wood, [W + 0.07, 0.05, D + 0.06], [0, H - 0.05, 0.01], { bevel: 0.018 }); k.box(wood, [W + 0.02, 0.05, D + 0.02], [0, H - 0.1, 0.005], { bevel: 0.015 });
  { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.quadraticCurveTo(-0.25, 0.02, -0.16, 0.12); s.quadraticCurveTo(0, 0.24, 0.16, 0.12); s.quadraticCurveTo(0.25, 0.02, 0.5, 0); s.closePath(); k.add(wood, slab(s, 0.03, 0.008, 16), { at: [0, H - 0.03, D / 2 - 0.03] }); }
  // inside: a rail with six pairs of gloves
  k.box(m.black, [W - 0.1, H - 0.26, 0.004], [0, H / 2, -D / 2 + 0.033], { cast: false });
  const wool = m.plain(0x55534e, 0.95);
  for (const [row, y] of [[0, 1.5], [1, 1.02]]) {
    k.add(m.brass, cyl(0.009, W - 0.1, 12), { at: [0, y + 0.13, -0.05], rot: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = -0.29 + i * 0.29 + s * 0.055; k.add(wool, slab(gloveShape(), 0.022, 0.008, 6), { at: [x, y + 0.02, -0.06 + s * 0.006], rot: [0, s > 0 ? Math.PI : 0, 0.03 * ((i + row) % 3) - 0.03] }); k.add(m.oldbrass, tube([[x, y + 0.115, -0.05], [x, y + 0.14, -0.038], [x, y + 0.146, -0.05]], 0.0025, 8, 5), { cast: false }); }
  }
  const root = k.build(), doors: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const d = new Kit(), w = W / 2 - 0.035;
    d.box(wood, [w, H - 0.26, 0.026], [-s * w / 2, H / 2 - 0.005, 0], { bevel: 0.005 });
    for (const [y, h] of [[0.52, 0.62], [1.4, 0.92]]) { d.add(wood, frame(w - 0.16, h, PANEL), { at: [-s * w / 2, y, 0.012], cast: false }); d.box(wood, [w - 0.2, h - 0.06, 0.016], [-s * w / 2, y, 0.012], { bevel: 0.007 }); }
    d.add(m.brass, cyl(0.016, 0.004, 18), { at: [-s * (w - 0.035), 1.0, 0.015], rot: [Math.PI / 2, 0, 0] }); d.add(m.brass, torus(0.02, 0.004, 20, 6), { at: [-s * (w - 0.035), 0.978, 0.022] });
    for (const y of [0.3, 1.0, 1.75]) d.add(m.oldbrass, cyl(0.009, 0.08, 10), { at: [0, y, 0.004] });
    const g = d.build(); g.name = s < 0 ? 'left' : 'right'; g.position.set(s * (W / 2 - 0.025), 0, D / 2 - 0.02); root.add(g); doors.push(g);
  }
  return root;
}
/** The two little doors of the cupboard in the wall. */
export function buildCupboardDoors(m: Mats) {
  const root = new THREE.Group(), { w, h } = CUPBOARD;
  root.position.set(...polar(CUPBOARD.deg, R - 0.018, CUPBOARD.y)); root.rotation.y = inward(CUPBOARD.deg)[1];
  for (const s of [-1, 1]) {
    const d = new Kit(), t = w / 2 - 0.002;
    d.box(m.walnut, [t, h - 0.004, 0.022], [-s * t / 2, 0, 0], { bevel: 0.004 }); d.add(m.walnut, frame(t - 0.12, h - 0.14, PANEL), { at: [-s * t / 2, 0, 0.01], cast: false });
    if (s > 0) { d.add(m.brass, cyl(0.024, 0.004, 24), { at: [-t + 0.036, 0, 0.012], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1.35] }); d.add(m.black, cyl(0.006, 0.002, 12), { at: [-t + 0.036, 0.006, 0.0145], rot: [Math.PI / 2, 0, 0] }); d.box(m.black, [0.005, 0.016, 0.002], [-t + 0.036, -0.004, 0.0145], { bevel: 0 }); } else d.add(m.brass, ball(0.012, 14), { at: [t - 0.03, 0, 0.02] });
    const g = d.build(); g.position.set((s * w) / 2, 0, 0); g.name = s < 0 ? 'left' : 'right'; root.add(g);
  }
  return root;
}
/** The tall lamp: a flame in a glass globe on a pole, out of reach. */
export function buildLamp(m: Mats) {
  const k = new Kit(), y = LAMP[1];
  k.lathe(m.brass, [[0, 0], [0.2, 0], null, [0.205, 0.02], [0.17, 0.04], [0.08, 0.06], [0.04, 0.09], [0.026, 0.14], [0.026, 0.5], [0.042, 0.52], [0.026, 0.54], [0.02, 1.3], [0.036, 1.32], [0.02, 1.34], [0.018, y - 0.24], [0.05, y - 0.22], [0.085, y - 0.17], [0.09, y - 0.13], [0.05, y - 0.125], [0.018, y - 0.11], [0.014, y - 0.06], [0, y - 0.06]], [0, 0, 0], { seg: 36 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(m.brass, tube([[Math.cos(a) * 0.04, 0.4, Math.sin(a) * 0.04], [Math.cos(a) * 0.12, 0.3, Math.sin(a) * 0.12], [Math.cos(a) * 0.14, 0.14, Math.sin(a) * 0.14], [Math.cos(a) * 0.17, 0.045, Math.sin(a) * 0.17]], 0.011, 24, 8)); }
  k.lathe(m.glass, [[0.05, y - 0.125], [0.095, y - 0.07], [0.115, y], [0.1, y + 0.065], [0.055, y + 0.105], [0.04, y + 0.12]], [0, 0, 0], { cast: false, seg: 36 });
  const g = k.build(), flame = new Flame([0, y - 0.07, 0], 0.09, 0.16), glow = halo([0, y, 0], 1.7, 0xffa048, 0.16);
  flame.name = 'flame'; glow.name = 'glow'; g.traverse((o) => { o.castShadow = false; }); g.add(flame, glow); g.position.set(LAMP[0], 0, LAMP[2]);
  return g;
}
export function buildDish(m: Mats) {
  const glaze = m.plain(0x3a6a8c, 0.22), k = new Kit();
  k.lathe(glaze, [[0, 0], [0.24, 0], null, [0.3, 0.085], [0.305, 0.095], [0.295, 0.097], [0.235, 0.022]], [0, 0, 0], { seg: 56 }); k.lathe(m.plain(0xd8d0bc, 0.25), [[0.235, 0.022], [0.2, 0.016], [0, 0.014]], [0, 0, 0], { seg: 40 });
  const g = k.build();
  // the name, painted round the rim
  const t = canvasTexture(512, 80, (x, w, h) => { x.fillStyle = '#3a6a8c'; x.fillRect(0, 0, w, h); write(x, ['INCH'], w / 2, h / 2 + 4, 74, { font: FELL, color: '#f2e8cc' }); });
  const n = new THREE.CylinderGeometry(0.303, 0.246, 0.076, 24, 1, true, -0.62, 1.24); const s = new THREE.Mesh(n, new THREE.MeshStandardMaterial({ map: t, roughness: 0.25 })); s.position.y = 0.0445; s.rotation.y = Math.atan2(-DISH[0] * 0.75, 0.4 - DISH[2]); s.receiveShadow = true; g.add(s);
  g.position.set(...DISH); return g;
}
/** The table the model stands on. */
export function buildTable(m: Mats) {
  const k = new Kit(), { y, r } = TABLE;
  k.lathe(m.mahogany, [[0, y - 0.045], [r - 0.05, y - 0.045], null, [r - 0.02, y - 0.04], [r, y - 0.022], [r - 0.004, y - 0.006], [r - 0.02, y], null, [0, y]], [0, 0, 0], { seg: 72 });
  k.lathe(m.mahogany, [[r - 0.09, y - 0.045], [r - 0.09, y - 0.12], [r - 0.11, y - 0.13], [r - 0.13, y - 0.13]], [0, 0, 0], { seg: 72 });
  k.add(m.gold, torus(r - 0.06, 0.003, 90, 6), { at: [0, y + 0.0005, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  k.lathe(m.mahogany, [[0.12, y - 0.045], [0.16, y - 0.08], [0.09, y - 0.14], [0.07, y - 0.2], [0.11, y - 0.28], [0.12, 0.26], [0.08, 0.2], [0.1, 0.14], [0.13, 0.11], null, [0, 0.11]], [0, 0, 0], { seg: 36 });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, c = Math.cos(a), s = Math.sin(a); k.add(m.mahogany, tube([[c * 0.08, 0.2, s * 0.08], [c * 0.24, 0.2, s * 0.24], [c * 0.4, 0.09, s * 0.4], [c * 0.52, 0.045, s * 0.52]], 0.035, 24, 10)); k.add(m.brass, ball(0.045, 16), { at: [c * 0.53, 0.04, s * 0.53] }); }
  const g = k.build(); g.position.set(TABLE.x, 0, TABLE.z); return g;
}
/** The workbench. Its box with the eye is on it, and opens. */
export function buildBench(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), T = 0.86;
  root.position.set(...polar(BENCH.deg, BENCH.r)); root.rotation.y = inward(BENCH.deg)[1];
  k.box(m.oak, [1.4, 0.05, 0.62], [0, T - 0.025, 0], { bevel: 0.01 }); for (const x of [-0.62, 0.62]) for (const z of [-0.24, 0.24]) k.box(m.oak, [0.075, T - 0.05, 0.075], [x, (T - 0.05) / 2, z], { bevel: 0.008 });
  k.box(m.oak, [1.26, 0.13, 0.5], [0, T - 0.11, 0]); k.box(m.oak, [1.26, 0.03, 0.42], [0, 0.2, 0]); k.box(m.oak, [1.36, 0.26, 0.025], [0, T + 0.13, -0.3], { bevel: 0.006 });
  for (let i = 0; i < 2; i++) { k.box(m.oak, [0.5, 0.09, 0.014], [-0.3 + i * 0.6, T - 0.11, 0.255], { bevel: 0.005 }); k.add(m.brass, ball(0.014, 14), { at: [-0.3 + i * 0.6, T - 0.11, 0.272] }); }
  // tools on a rail, pots of paint, a half-built little staircase, sawdust, a pile of shingles
  k.add(m.brass, cyl(0.006, 1.2, 10), { at: [0, T + 0.21, -0.27], rot: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 9; i++) { const x = -0.54 + i * 0.075; k.add(i % 3 ? m.steel : m.brass, limbs([x, T + 0.2, -0.262], [x + 0.004, T + 0.11, -0.262], 0.003, i % 2 ? 0.006 : 0.002, 6)); k.add(m.mahogany, cyl(0.009, 0.07, 12, 0.007), { at: [x, T + 0.215, -0.262] }); }
  const paint = [0x23406e, 0x8a2a24, 0xc09a3a, 0x4c6a3c, 0xd9cfba]; paint.forEach((c, i) => { const p: V3 = [0.28 + i * 0.062, T, -0.21 + (i % 2) * 0.03]; k.lathe(m.glass, [[0, 0], [0.024, 0], [0.025, 0.04], [0.02, 0.046]], p, { cast: false, seg: 18 }); k.add(m.plain(c, 0.5), cyl(0.0215, 0.03, 18), { at: [p[0], T + 0.017, p[2]] }); });
  k.add(m.birch, limbs([0.3, T + 0.05, -0.2], [0.22, T + 0.13, -0.24], 0.003, 0.003, 6)); k.add(m.black, limbs([0.3, T + 0.05, -0.2], [0.306, T + 0.044, -0.197], 0.0016, 0.0004, 5));
  for (let i = 0; i < 7; i++) { k.box(m.birch, [0.06, 0.006, 0.02], [-0.42, T + 0.008 + i * 0.013, -0.1 - i * 0.016], { bevel: 0.001 }); k.box(m.birch, [0.06, 0.013, 0.003], [-0.42, T + 0.002 + i * 0.013, -0.092 - i * 0.016], { bevel: 0 }); }
  for (let i = 0; i < 16; i++) k.box(m.plain(0x4a4e54, 0.8), [0.022, 0.003, 0.03], [-0.2 + (i % 4) * 0.02 + (i % 3) * 0.004, T + 0.003 + Math.floor(i / 4) * 0.0035, 0.13 + (i % 2) * 0.012], { rot: [0, i * 1.3, 0], bevel: 0, cast: false });
  // the watchmaker's glass on an arm
  k.add(m.brass, tube([[-0.06, T, -0.2], [-0.06, T + 0.26, -0.18], [-0.05, T + 0.33, -0.08], [-0.05, T + 0.28, 0.02]], 0.007, 40, 8)); k.lathe(m.brass, [[0, 0], [0.055, 0], [0.056, 0.008], [0.02, 0.014], [0, 0.014]], [-0.06, T, -0.2]); k.add(m.brass, torus(0.062, 0.007, 36, 8), { at: [-0.05, T + 0.245, 0.06], rot: [1.15, 0, 0] }); k.add(m.glass, cyl(0.06, 0.008, 32, 0.06, 0.003), { at: [-0.05, T + 0.245, 0.06], rot: [1.15 - Math.PI / 2, 0, 0], cast: false });
  root.add(k.build());
  // tweezers, a mat
  { const q = new Kit(); q.box(m.leather, [0.42, 0.004, 0.3], [-0.05, T + 0.002, 0.08], { bevel: 0.001 }); q.add(m.steel, limbs([-0.02, T + 0.008, 0.02], [0.07, T + 0.01, 0.07], 0.0012, 0.005, 5)); q.add(m.steel, limbs([-0.02, T + 0.012, 0.025], [0.07, T + 0.01, 0.075], 0.0012, 0.005, 5)); root.add(q.build()); }
  const box_ = new THREE.Group(), b = new Kit(); box_.position.set(0.42, T, 0.1); box_.rotation.y = -0.12;
  b.box(m.brass, [0.27, 0.075, 0.19], [0, 0.0375, 0], { bevel: 0.008 }); b.add(m.oldbrass, frame(0.235, 0.05, [[0, 0.002], [0.004, 0.005], [0.008, 0]]), { at: [0, 0.0375, 0.0945], cast: false });
  // the eye: a rim shaped like one, a hollow with a red lining
  const rim: V3[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; rim.push([Math.cos(a) * 0.118, 0.078, Math.sin(a) * 0.07 * (0.62 + 0.38 * Math.abs(Math.sin(a)))]); } b.add(m.gold, tube(rim, 0.006, 96, 8, true)); b.add(m.velvet, cyl(1, 0.002, 40), { at: [0, 0.0768, 0], scale: [0.112, 1, 0.062], cast: false });
  for (let i = 0; i < 9; i++) { const x = -0.09 + i * 0.0225; b.add(m.gold, limbs([x, 0.08, -0.072 + Math.abs(x) * 0.25], [x * 1.25, 0.086, -0.094 + Math.abs(x) * 0.25], 0.0022, 0.0008, 5), { cast: false }); }
  box_.add(b.build());
  const lids: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const g = new THREE.SphereGeometry(1, 40, 14, s < 0 ? Math.PI : 0, Math.PI, 0, Math.PI / 2).scale(0.112, 0.05, 0.063), mat = m.brass.clone(); mat.side = THREE.DoubleSide;
    const l = new THREE.Group(), me = new THREE.Mesh(g, mat); me.castShadow = me.receiveShadow = true; l.add(me);
    const e = new Kit(); if (s > 0) for (let i = 0; i < 11; i++) { const a = 0.35 + (i / 10) * 2.44; e.add(m.gold, limbs([Math.cos(a) * 0.106, 0.05 * Math.sin(1.2) * 0.4 + 0.003, Math.sin(a) * 0.058], [Math.cos(a) * 0.122, 0.022, Math.sin(a) * 0.082], 0.0022, 0.0007, 5), { cast: false }); }
    l.add(e.build()); l.position.y = 0.079; box_.add(l); lids.push(l);
  }
  { const c = card(canvasTexture(420, 74, (x, w, h) => { paperGround(x, w, h, '#e6d8b0', '#c0a468'); write(x, ['Opens when it is looked at properly.'], w / 2, h / 2 + 2, 30, { italic: true, max: 390 }); }), 0.19, 0.0335); c.position.set(0, 0.037, 0.0985); box_.add(c); }
  root.add(box_);
  // a stool
  const s = new Kit(); s.lathe(m.redleather, [[0, 0.52], [0.17, 0.52], [0.185, 0.54], [0.175, 0.565], [0, 0.585]], [0, 0, 0], { seg: 36 }); s.lathe(m.mahogany, [[0.17, 0.485], [0.18, 0.5], [0.17, 0.522]], [0, 0, 0], { seg: 36 }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; s.add(m.mahogany, limbs([Math.cos(a) * 0.12, 0.5, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.02, 0.014, 8)); } s.add(m.mahogany, torus(0.165, 0.01, 32, 6), { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] });
  const stool = s.build(); stool.position.set(-0.28, 0, 0.52); root.add(stool);
  return { root, box: box_, lids, stool };
}
/** the tin that lies in the box with the eye */
export function buildTin(m: Mats) {
  const k = new Kit(); k.box(m.plain(0x31566e, 0.35, 0.3), [0.062, 0.022, 0.044], [0, 0.011, 0], { bevel: 0.004 }); k.box(m.gold, [0.063, 0.003, 0.045], [0, 0.0165, 0], { bevel: 0.001 });
  const g = k.build(), c = card(canvasTexture(256, 176, (x, w, h) => { paperGround(x, w, h, '#ecdfba', '#cbb27e'); write(x, ['For', 'Inch'], w / 2, h / 2, 64, { italic: true }); }), 0.05, 0.034); c.rotation.x = -Math.PI / 2; c.position.y = 0.0225; g.add(c); return g;
}
/** a rolled note in the firm's brass carrier */
export function buildCarrier(m: Mats) { const k = new Kit(); k.add(m.brass, cyl(0.03, 0.02, 24), { at: [0, 0.05, 0] }); k.add(m.brass, cyl(0.03, 0.02, 24), { at: [0, -0.05, 0] }); k.add(m.glass, cyl(0.027, 0.1, 24), { cast: false }); k.add(m.paper, cyl(0.018, 0.085, 16)); k.add(m.redleather, torus(0.03, 0.005, 24, 6), { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] }); return k.build(); }
void box;
