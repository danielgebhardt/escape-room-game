/** The glass case on the east wall: a coast of quays at every height, and a gravy boat that the tide moves about. */
import * as THREE from 'three';
import { canvasTexture, card, write } from '../../gfx/draw.ts';
import { halo } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, limbs, piece, slab, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { sculpt } from '../../gfx/sculpt.ts';
import { FLAGS, HARBOR, PLACES, QUAYS } from '../../puzzles/gravy.ts';
import { CASE, FT, W } from './plan.ts';
import { pulls } from './north.ts';

/** how deep the boat lies in the water */
const DRAFT = 0.056;
/** where the boat is, in the case's own axes, `under`: pressed up against a quay from below */
export const boatAt = (x: number, h: number, under = false): V3 => [(x - (PLACES - 1) / 2) * CASE.step, h * FT + (under ? 0.055 : 0), CASE.d * 0.42];
const NAMES = ['Butter Quay', 'Salt Steps', 'Mustard Landing', 'Cruet Wharf', 'Pickle Pier', 'The Bay'];

/** a leaf of bay, about 9 cm long */
export function bayLeaf(m: Mats) {
  const g = new THREE.PlaneGeometry(0.09, 0.034, 22, 8), p = g.attributes.position, mat = new THREE.MeshStandardMaterial({ color: 0x5a7434, roughness: 0.42, side: THREE.DoubleSide });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.045, v = p.getY(i) / 0.017, w = 0.0165 * Math.sqrt(Math.max(0, 1 - x * x)) * (1 - 0.18 * x) + 0.0004; p.setXYZ(i, p.getX(i), v * w, 0.007 * (1 - x * x) - 0.006 * (1 - Math.abs(v)) + 0.0012 * Math.sin(x * 14) * Math.abs(v)); }
  g.computeVertexNormals(); const o = new THREE.Group(), l = new THREE.Mesh(g, mat); l.castShadow = true; o.add(l);
  const k = new Kit(), rib = m.plain(0xa8b070, 0.5); k.add(rib, tube([[-0.056, 0, -0.0005], [-0.043, 0, -0.004], [0, 0, 0.0025], [0.044, 0, -0.003]], 0.0011, 20, 6), { cast: false });
  for (let i = -3; i < 4; i++) for (const s of [-1, 1]) k.add(rib, limbs([i * 0.0115, 0, 0.0018 - Math.abs(i) * 0.0004], [i * 0.0115 + 0.008, s * 0.011, 0.0058 - Math.abs(i) * 0.0013], 0.0004, 0.0003, 5), { cast: false });
  o.add(k.build()); return o;
}

export function buildCase(m: Mats) {
  const root = new THREE.Group(); root.position.set(W / 2, 0, CASE.z); root.rotation.y = -Math.PI / 2;
  const k = new Kit(), { w, d, y0, y1 } = CASE, H = y1 - y0, cy = (y0 + y1) / 2;
  // the painted back: a chart with a line for every foot
  const back = card(canvasTexture(1400, Math.round((1400 * H) / w), (c, a, b) => {
    const Y = (f: number) => b - ((f * FT - y0) / H) * b, X = (p: number) => a / 2 + ((p - 2.5) * CASE.step * a) / w;
    const g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#d9c793'); g.addColorStop(0.55, '#bfb892'); g.addColorStop(1, '#6f8f84'); c.fillStyle = g; c.fillRect(0, 0, a, b);
    c.strokeStyle = 'rgba(40,60,54,.5)'; for (let f = 1; f <= 8; f++) { c.lineWidth = 3; c.beginPath(); for (let x = 60; x <= a - 40; x += 8) c.lineTo(x, Y(f) + Math.sin(x * 0.045 + f) * 4); c.stroke(); write(c, [String(f)], 34, Y(f), 46, { color: '#33463e' }); }
    c.strokeStyle = 'rgba(60,44,24,.35)'; c.lineWidth = 2; c.setLineDash([10, 12]); for (let p = 0; p < PLACES; p++) { c.beginPath(); c.moveTo(X(p), 20); c.lineTo(X(p), b - 20); c.stroke(); } c.setLineDash([]);
    // a coast of dishes along the horizon, sea beasts of the kitchen
    c.strokeStyle = 'rgba(50,36,20,.55)'; c.lineWidth = 4;
    const whale = (x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-90, 10); c.quadraticCurveTo(-70, -50, 10, -42); c.quadraticCurveTo(70, -34, 96, -6); c.lineTo(124, -30); c.moveTo(96, -6); c.lineTo(126, 10); c.moveTo(96, -6); c.quadraticCurveTo(30, 40, -90, 10); c.moveTo(-30, -44); c.quadraticCurveTo(-34, -76, -58, -78); c.moveTo(-30, -44); c.quadraticCurveTo(-24, -78, 0, -80); c.stroke(); c.beginPath(); c.arc(-58, -10, 5, 0, 7); c.stroke(); c.restore(); };
    whale(X(1.05), Y(6.5), 1); whale(X(4.2), Y(1.55), 0.8);
    c.save(); c.translate(X(3.9), Y(7.1)); c.lineWidth = 4; for (let i = 0; i < 16; i++) { const an = (i * Math.PI) / 8, r = i % 4 ? (i % 2 ? 34 : 52) : 84; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * r, Math.sin(an) * r); c.stroke(); } c.beginPath(); c.arc(0, 0, 60, 0, 7); c.stroke(); c.restore();
    write(c, ['THE GRAVY NAVIGATION'], a / 2 - 180, Y(7.6), 62, { color: '#3a2814', max: a * 0.62 }); write(c, ['Please pass the gravy.'], a / 2 - 180, Y(7.25), 40, { color: '#3a2814', italic: true });
  }), w - 0.03, H - 0.03, { rough: 0.7 }); back.position.set(0, cy, 0.018); root.add(back);
  // the chart has a little light of its own, so that the quays stand out against it
  { const q = back.material as THREE.MeshStandardMaterial; q.emissive.set(0xffffff); q.emissiveMap = q.map; q.emissiveIntensity = 0.16; }
  k.box(m.mahogany, [w, H, 0.012], [0, cy, 0.008], { bevel: 0.002 });
  for (const s of [-1, 1]) { k.box(m.brass, [0.035, H + 0.02, 0.035], [s * (w / 2), cy, d], { bevel: 0.006 }); k.box(m.mahogany, [0.03, H, d], [s * (w / 2 + 0.004), cy, d / 2], { bevel: 0.004 }); }
  k.box(m.mahogany, [w + 0.08, 0.05, d + 0.05], [0, y1 + 0.02, d / 2 + 0.01], { bevel: 0.01 }); k.box(m.brass, [w, 0.035, 0.035], [0, y1 - 0.018, d], { bevel: 0.006 }); k.box(m.mahogany, [w + 0.08, 0.06, d + 0.05], [0, y0 - 0.02, d / 2 + 0.01], { bevel: 0.01 });
  // a grille along the foot lets the sea in
  k.box(m.brass, [w, 0.02, 0.03], [0, y0 + 0.11, d], { bevel: 0.004 }); for (let i = 0; i < 40; i++) k.add(m.brass, limbs([-w / 2 + 0.05 + (i * (w - 0.1)) / 39, y0, d], [-w / 2 + 0.05 + (i * (w - 0.1)) / 39, y0 + 0.11, d], 0.004, 0.004, 6));
  const pw = w * 0.82, pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, H - 0.13), m.glass); pane.position.set(-w / 2 + pw / 2, cy + 0.05, d); pane.userData.noRay = true; root.add(pane);
  k.box(m.brass, [0.016, H - 0.12, 0.02], [-w / 2 + pw, cy + 0.05, d], { bevel: 0.003 });
  // the quays
  const wood = m.oak;
  QUAYS.forEach(([x, h], i) => {
    const [px] = boatAt(x, h), top = h * FT - DRAFT, len = CASE.step * 0.8;
    for (let j = 0; j < 6; j++) k.box(wood, [len / 6 - 0.003, 0.016, 0.155], [px - len / 2 + (j + 0.5) * len / 6, top - 0.008, 0.105], { bevel: 0.002, grain: 'z' });
    for (const s of [-1, 1]) { k.box(m.brass, [0.008, 0.012, 0.15], [px + s * len * 0.36, top - 0.022, 0.1]); k.add(m.brass, limbs([px + s * len * 0.36, top - 0.026, 0.16], [px + s * len * 0.36, top - 0.1, 0.025], 0.004)); }
    // bollards made of peppercorns and matches
    for (const s of [-1, 1]) { k.add(m.black, cyl(0.006, 0.03, 12), { at: [px + s * (len / 2 - 0.014), top + 0.013, 0.17] }); k.add(m.black, ball(0.0085, 10), { at: [px + s * (len / 2 - 0.014), top + 0.03, 0.17] }); }
    const c = card(canvasTexture(480, 100, (q, a, b) => { q.fillStyle = '#7c1a12'; q.fillRect(0, 0, a, b); q.strokeStyle = '#e9ddb8'; q.lineWidth = 4; q.strokeRect(6, 6, a - 12, b - 12); write(q, [NAMES[i]], a / 2, b / 2 + 3, 66, { color: '#f4ead0', max: a - 34 }); }), len, len * 0.208, { rough: 0.5 }); c.position.set(px, top - 0.0285, 0.1865); root.add(c);
  });
  // a toothpick for a flagpole on each: the flag goes up once the boat has stood there
  const red = new THREE.MeshStandardMaterial({ color: 0xc8241a, roughness: 0.7, side: THREE.DoubleSide }), flags = FLAGS.map((i) => {
    const [x, h] = QUAYS[i], g = new THREE.Group(), s = new THREE.Shape(); g.position.set(boatAt(x, h)[0] - CASE.step * 0.4 + 0.012, h * FT - DRAFT, 0.034);
    k.add(m.oak, limbs([g.position.x, g.position.y, 0.034], [g.position.x, g.position.y + 0.2, 0.034], 0.0028, 0.002, 7)); k.add(m.brass, ball(0.0055, 10), { at: [g.position.x, g.position.y + 0.202, 0.034] });
    s.moveTo(0, 0); s.lineTo(0.088, 0.027); s.lineTo(0, 0.054); s.closePath(); const f = new THREE.Mesh(new THREE.ShapeGeometry(s), red); f.position.set(0.002, 0, 0.002); f.castShadow = true; g.add(f); root.add(g); return f;
  });
  /** a flag of `FLAGS` on its way up its pole (0..1): rolled up at the foot, open at the top */
  const flag = (n: number, t: number) => { const f = flags[n]; f.position.y = 0.012 + 0.13 * t; f.scale.set(Math.max(0.06, t), 1, 1); f.rotation.y = Math.sin(t * Math.PI * 3) * 0.5 * (1 - t); };
  // the bay: a pepper mill for a lighthouse, and a small tree in a pot
  const [bx, by] = boatAt(HARBOR.x, HARBOR.h), qy = by - DRAFT, lx = w / 2 - 0.052;
  k.box(m.oak, [0.085, 0.016, 0.24], [lx, qy - 0.008, 0.135], { bevel: 0.002, grain: 'z' }); k.box(m.brass, [0.01, 0.012, 0.22], [lx, qy - 0.022, 0.125]);
  k.lathe(m.mahogany, [[0, 0], [0.034, 0], null, [0.034, 0.012], [0.024, 0.03], [0.019, 0.07], [0.024, 0.105], [0.028, 0.125], [0.028, 0.14], null, [0.02, 0.145]], [lx - 0.004, qy, 0.14], { seg: 26 }); for (const y of [0.045, 0.085]) k.add(m.bone, torus(0.0215, 0.0035, 26, 6), { at: [lx - 0.004, qy + y, 0.14], rot: [Math.PI / 2, 0, 0] });
  k.lathe(m.brass, [[0.02, 0.185], [0.03, 0.188], [0.022, 0.206], [0.006, 0.216], [0.004, 0.23], [0, 0.232]], [lx - 0.004, qy, 0.14], { seg: 24 }); for (let i = 0; i < 5; i++) k.add(m.brass, limbs([lx - 0.004 + Math.cos(i * 1.257) * 0.018, qy + 0.144, 0.14 + Math.sin(i * 1.257) * 0.018], [lx - 0.004 + Math.cos(i * 1.257) * 0.018, qy + 0.187, 0.14 + Math.sin(i * 1.257) * 0.018], 0.0018, 0.0018, 6)); k.add(m.brass, tube([[lx - 0.004, qy + 0.23, 0.14], [lx - 0.03, qy + 0.236, 0.15], [lx - 0.034, qy + 0.25, 0.152]], 0.003, 12, 6));
  const beacon = new THREE.MeshStandardMaterial({ color: 0x4a3a20, emissive: 0xffc060, emissiveIntensity: 0, roughness: 0.4 }); root.add(piece(beacon, cyl(0.013, 0.036, 16), { at: [lx - 0.004, qy + 0.164, 0.14], cast: false }));
  const glow = halo([lx - 0.004, qy + 0.166, 0.15], 0.6, 0xffc060, 0); root.add(glow);
  const pot = m.plain(0x9a5a38, 0.8), green = m.plain(0x44602c, 0.6), px = bx + 0.045, py = by + 0.185;
  // the tree stands on a bracket above the bay
  k.box(m.oak, [0.13, 0.012, 0.09], [px, py - 0.007, 0.075], { bevel: 0.002 }); k.add(m.brass, limbs([px, py - 0.013, 0.1], [px, py - 0.06, 0.025], 0.004)); k.lathe(pot, [[0, 0], [0.018, 0], null, [0.026, 0.034], null, [0.03, 0.034], [0.03, 0.043], [0.024, 0.043], [0.022, 0.036], [0, 0.036]], [px, py, 0.075], { seg: 24 }); k.add(m.oak, limbs([px, py + 0.03, 0.075], [px, py + 0.12, 0.075], 0.004));
  for (let i = 0; i < 54; i++) { const a = i * 2.4, v = 1 - (2 * (i + 0.5)) / 54, r = Math.sqrt(1 - v * v); k.add(green, ball(0.014, 7), { at: [px + Math.cos(a) * r * 0.034, py + 0.145 + v * 0.036, 0.075 + Math.sin(a) * r * 0.034], scale: [1.25, 0.42, 0.7], rot: [a, a * 2, 0] }); }
  root.add(k.build());
  // the hatch before the bay springs open when the boat is in
  const hatch = new THREE.Group(); hatch.position.set(w / 2 - 0.014, 0, d); const hw = w - pw - 0.03;
  const hp = new THREE.Mesh(new THREE.PlaneGeometry(hw, H - 0.13), m.glass); hp.position.set(-hw / 2, cy + 0.05, 0); hp.userData.noRay = true; const hk = new Kit(); hk.box(m.brass, [0.012, H - 0.13, 0.014], [-hw + 0.006, cy + 0.05, 0]); hk.box(m.brass, [hw, 0.012, 0.014], [-hw / 2, y0 + 0.13, 0]); hk.box(m.brass, [hw, 0.012, 0.014], [-hw / 2, y1 - 0.05, 0]); hk.add(m.brass, ball(0.011, 12), { at: [-hw + 0.012, 1.02, 0.014] }); hatch.add(hp, hk.build()); root.add(hatch);

  // the boat
  const boat = new THREE.Group(), b = new Kit(), glaze = m.plain(0xe6e2d2, 0.14), blue = m.plain(0x2c5a78, 0.2);
  const hull = (x: number, y: number, z: number) => {
    const lip = 0.03 + 0.03 * Math.max(0, (x - 0.02) / 0.09) ** 1.5 + 0.012 * Math.max(0, (-x - 0.02) / 0.08) ** 2, t = Math.min(1, Math.max(0, (y + 0.03) / 0.062)), half = 0.043 * Math.sqrt(t) * Math.sqrt(Math.max(0.002, 1 - ((x - 0.004) / (0.075 + 0.036 * t)) ** 2));
    const out = (Math.abs(z) - half) * 0.75, shell = Math.abs(out + 0.003) - 0.003; const floor = Math.max(out, Math.abs(y + 0.02) - 0.005);
    return Math.max(Math.min(shell, floor), y - lip, -0.031 - y);
  };
  b.add(glaze, sculpt(hull, [-0.115, -0.04, -0.055], [0.125, 0.07, 0.055], 0.0042)); b.lathe(glaze, [[0, -0.045], [0.034, -0.045], [0.036, -0.04], [0.026, -0.026], [0, -0.026]], [0, 0, 0], { seg: 30, scale: [1.35, 1, 0.8] }); b.add(glaze, tube([[-0.08, 0.026, 0], [-0.108, 0.044, 0], [-0.122, 0.022, 0], [-0.108, -0.004, 0], [-0.074, -0.006, 0]], 0.0058, 26, 9)); b.add(blue, torus(0.0325, 0.0016, 40, 5), { at: [0, -0.036, 0], rot: [Math.PI / 2, 0, 0], scale: [1.35, 0.8, 1] });
  // a napkin for a sail, on a toothpick
  b.add(m.oak, limbs([0.012, -0.018, 0], [0.012, 0.128, 0], 0.0022, 0.0016, 8)); b.add(m.oak, limbs([0.008, 0.026, 0], [-0.062, 0.03, 0], 0.0016, 0.0013, 7)); { const s = new THREE.Shape(); s.moveTo(0.008, 0.032); s.lineTo(-0.06, 0.035); s.quadraticCurveTo(-0.026, 0.078, 0.008, 0.122); s.closePath(); b.add(m.plain(0xefe9d8, 0.9), slab(s, 0.0016, 0)); } b.add(m.plain(0xa02018, 0.8), box(0.022, 0.012, 0.001, 0), { at: [0.0235, 0.122, 0] });
  b.add(m.plain(0x4a2a12, 0.2), new THREE.CircleGeometry(0.036, 30), { at: [0.004, -0.006, 0], rot: [-Math.PI / 2, 0, 0], scale: [2, 1, 1], cast: false });
  boat.add(b.build()); boat.scale.setScalar(1.25); root.add(boat);
  const leaf = bayLeaf(m); leaf.scale.setScalar(1.15); root.add(leaf);
  /** the leaf, on its way from the tree to the boat (0..1) */
  const drop = (t: number) => { const s = Math.sin(t * Math.PI * 3) * 0.04 * (1 - t); leaf.position.set(px + s + (bx - 0.018 - px) * t, py + 0.11 + (by + 0.045 - py - 0.11) * t, 0.13 + (0.125 + 0.02 - 0.13) * t); leaf.rotation.set(-Math.PI / 2 + 0.55 * t + Math.cos(t * 9) * 0.5 * (1 - t), s * 8, 0.35); };
  drop(0);
  root.add(piece(m.brass, limbs([px, 0, 0], [px, 0.001, 0], 0.0005), { cast: false }));
  const chains = pulls(m, [-1.29, 1.68, 0], [1.29, 1.68, 0], 0); root.add(chains.root);
  // the cord that brings the boat back to its first quay
  const cord = new THREE.Group(); cord.position.set(-1.29, 0.86, 0.05); const ck = new Kit(); ck.add(m.velvet, cyl(0.007, 0.2, 10), { at: [0, -0.1, 0] }); ck.add(m.brass, ball(0.016, 14), { at: [0, -0.2, 0] }); ck.lathe(m.velvet, [[0, -0.29], [0.021, -0.288], [0.018, -0.24], [0.009, -0.21], [0, -0.208]]); cord.add(ck.build()); root.add(cord);
  const hc = card(canvasTexture(256, 128, (x, a, h) => { x.fillStyle = '#e4dfc8'; x.fillRect(0, 0, a, h); x.strokeStyle = '#8a1c14'; x.lineWidth = 9; x.strokeRect(9, 9, a - 18, h - 18); write(x, ['HOME'], a / 2, h / 2 + 5, 76, { color: '#8a1c14' }); }), 0.14, 0.07, { rough: 0.25 }); hc.position.set(-1.29, 0.93, 0.012); root.add(hc, piece(m.brass, cyl(0.012, 0.05, 14), { at: [-1.29, 0.865, 0.03], rot: [Math.PI / 2, 0, 0] }));
  return { root, flag, boat, leaf, drop, hatch, beacon, glow, chains, cord };
}
