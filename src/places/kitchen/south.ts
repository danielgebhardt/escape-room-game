/** The south side: the cook's cupboard, the ice box, her apron, and the cat's dish that goes where the water goes. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../../gfx/draw.ts';
import { ball, box, cyl, frame, Kit, limbs, piece, torus, tube } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { sculpt } from '../../gfx/sculpt.ts';
import { CUPBOARD, D, ICEBOX } from './plan.ts';
import { leadFish } from './west.ts';

/** a tin of place cards, tied with string; about 9 cm wide */
export function cardPack(m: Mats) {
  const k = new Kit(), tin = m.plain(0xe0d8bc, 0.35);
  for (let i = 0; i < 6; i++) { k.box(tin, [0.082, 0.056, 0.0022], [((i * 7) % 5 - 2) * 0.0009, ((i * 3) % 4 - 1.5) * 0.0009, -0.008 + i * 0.0032], { bevel: 0.0006, rot: [0, 0, ((i * 5) % 7 - 3) * 0.006] }); }
  const f = card(canvasTexture(384, 256, (x, w, h) => { x.fillStyle = '#e9e2c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a2418'; x.lineWidth = 9; x.strokeRect(12, 12, w - 24, h - 24); write(x, ['Place cards', 'six of twelve'], w / 2, h / 2, 52, { color: '#4a1a10', max: w - 60 }); }), 0.078, 0.052, { rough: 0.35 }); f.position.z = 0.0097;
  const str = m.plain(0xa08a60, 0.95); k.box(str, [0.0018, 0.06, 0.0235], [0.024, 0, 0], { bevel: 0.0008 }); k.box(str, [0.086, 0.0018, 0.0235], [0, -0.017, 0], { bevel: 0.0008 }); for (const s of [-1, 1]) k.add(str, torus(0.007, 0.0009, 18, 5), { at: [0.024 + s * 0.007, -0.0155, 0.0125], rot: [0, 0, s * 0.4], scale: [1, 0.6, 1] });
  const o = k.build(); o.add(f); return o;
}
/** a note in the cook's hand; about 10 cm high */
export function noteModel(m: Mats) {
  const g = new THREE.Group(), f = card(canvasTexture(420, 560, (c, a, b) => { paperGround(c, a, b, '#e6dcc0', '#c4ae80'); write(c, ['Who Sits Where,', 'and Why'], a / 2, 70, 42, { max: a - 50 }); c.strokeStyle = 'rgba(40,24,12,.75)'; c.lineWidth = 2.6; for (let l = 0; l < 14; l++) { c.beginPath(); const e = l % 2 ? 250 : a - 46; for (let x = 46; x < e; x += 5) c.lineTo(x, 146 + l * 27 + Math.sin(x * 0.4 + l * 4) * 5); c.stroke(); } }), 0.075, 0.1, { rough: 0.85 });
  f.position.z = 0.0008; g.add(piece(m.paper, box(0.075, 0.1, 0.0012, 0)), f); return g;
}

export function buildSouth(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), { x: X, y: Y, w, h, d } = CUPBOARD, zz = D / 2;
  // ---- the cupboard, in the wall's own axes: right is -x
  const cup = new THREE.Group(); cup.position.set(X, Y, zz); cup.rotation.y = Math.PI; root.add(cup);
  const c = new Kit(), t = 0.026;
  c.box(m.mahogany, [w, h, 0.014], [0, 0, 0.008], { bevel: 0.002, grain: 'y' }); for (const s of [-1, 1]) { c.box(m.mahogany, [t, h, d], [s * (w / 2 - t / 2), 0, d / 2], { grain: 'y' }); c.box(m.mahogany, [w, t, d], [0, s * (h / 2 - t / 2), d / 2], { grain: 'x' }); }
  c.box(m.mahogany, [w + 0.09, 0.05, d + 0.06], [0, h / 2 + 0.024, d / 2 + 0.01], { bevel: 0.012 }); c.box(m.mahogany, [w + 0.05, 0.035, d + 0.03], [0, h / 2 - 0.004, d / 2 + 0.008], { bevel: 0.01 }); c.box(m.mahogany, [w + 0.05, 0.035, d + 0.03], [0, -h / 2 - 0.012, d / 2 + 0.008], { bevel: 0.01 });
  for (const s of [-1, 1]) c.add(m.brass, tube([[s * 0.38, -h / 2 - 0.03, d - 0.04], [s * 0.38, -h / 2 - 0.12, d - 0.1], [s * 0.38, -h / 2 - 0.24, 0.02]], 0.011, 16, 8));
  const s1 = 0.0, s2 = -0.28; for (const y of [s1, s2, 0.27]) c.box(m.birch, [w - 0.06, 0.018, d - 0.05], [0, y, d / 2 - 0.01], { bevel: 0.003 });
  // jars and boxes that are in nobody's way
  const jar = (x: number, y: number, r: number, hh: number, col: number) => { c.lathe(m.plain(col, 0.28), [[0, 0], [r * 0.9, 0], [r, 0.006], [r, hh * 0.72], [r * 0.7, hh * 0.86], [r * 0.72, hh * 0.92], [0, hh * 0.92]], [x, y, 0.12], { seg: 24 }); c.add(m.plain(0x8a6a40, 0.95), cyl(r * 0.62, hh * 0.12, 18), { at: [x, y + hh * 0.95, 0.12] }); };
  jar(-0.4, 0.28, 0.045, 0.15, 0x7a8a7a); jar(-0.29, 0.28, 0.04, 0.12, 0xa89a6a); jar(-0.19, 0.28, 0.045, 0.16, 0x6a4a3a); jar(0.18, 0.28, 0.05, 0.13, 0x3c5a68); jar(0.3, 0.28, 0.04, 0.17, 0xb0a890); jar(0.41, 0.28, 0.045, 0.12, 0x7a3a2a); jar(0.4, 0.009, 0.05, 0.17, 0x8a8a5a); jar(-0.42, 0.009, 0.05, 0.19, 0x9a7a5a);
  for (let i = 0; i < 7; i++) c.lathe(m.plain(0xe6e2d2, 0.16), [[0, 0], [0.05, 0], [0.095, 0.012], [0.097, 0.015], [0.05, 0.005], [0, 0.004]], [0.3, s2 + 0.009 + i * 0.011, 0.14], { seg: 30 });
  for (let i = 0; i < 3; i++) c.lathe(m.plain(0xe6e2d2, 0.16), [[0, 0], [0.024, 0], [0.04, 0.03], [0.044, 0.05], [0.041, 0.05], [0.036, 0.03], [0, 0.006]], [-0.36 + i * 0.012, s2 + 0.009 + i * 0.02, 0.13], { seg: 26 });
  for (let i = 0; i < 6; i++) c.box(m.plain([0x5a2a20, 0x2c4a44, 0x6a5a30, 0x3a3048, 0x7a4a2a, 0x24403a][i], 0.8), [0.032 + (i % 3) * 0.007, 0.19 + (i % 2) * 0.03, 0.15], [-0.36 + i * 0.046, -0.5 + 0.095 + (i % 2) * 0.015, 0.13], { bevel: 0.004 }); jar(0.2, -0.505, 0.06, 0.18, 0x54646a); jar(0.36, -0.505, 0.055, 0.14, 0x8a5a4a);
  cup.add(c.build());
  const note = noteModel(m); note.scale.setScalar(1.75); note.position.set(-0.22, s1 + 0.1, 0.17); note.rotation.x = -0.18; cup.add(note);
  const pack = cardPack(m); pack.scale.setScalar(1.9); pack.position.set(0.03, s1 + 0.062, 0.19); pack.rotation.set(-0.22, 0.12, 0); cup.add(pack);
  const fish = leadFish(m); fish.scale.setScalar(1.9); fish.position.set(-0.05, s2 + 0.052, 0.2); fish.rotation.y = 0.25; cup.add(fish);
  // the doors
  const doors = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * w / 2, 0, d + 0.012); const q = new Kit(), dw = w / 2 - 0.003;
    q.in([-s * dw / 2, 0, 0], [0, 0, 0], () => { q.box(m.mahogany, [dw - 0.12, h - 0.16, 0.012], [0, 0, 0], { bevel: 0.002, grain: 'y' }); for (const e of [-1, 1]) { q.box(m.mahogany, [0.066, h - 0.01, 0.024], [e * (dw / 2 - 0.033), 0, 0], { grain: 'y' }); q.box(m.mahogany, [dw - 0.1, 0.085, 0.024], [0, e * (h / 2 - 0.048), 0], { grain: 'x' }); } q.add(m.mahogany, frame(dw - 0.15, h - 0.2, [[0, 0.006], [0.006, 0.014], [0.018, 0.012]]), {}); });
    for (const y of [-0.36, 0.36]) q.add(m.brass, cyl(0.009, 0.07, 12), { at: [0, y, 0.004] });
    if (s > 0) { q.add(m.brass, cyl(0.03, 0.008, 30), { at: [-dw + 0.034, 0.0, 0.014], rot: [Math.PI / 2, 0, 0] }); q.add(m.black, cyl(0.006, 0.0085, 14), { at: [-dw + 0.034, 0.006, 0.0145], rot: [Math.PI / 2, 0, 0] }); q.box(m.black, [0.005, 0.018, 0.0085], [-dw + 0.034, -0.006, 0.0145], { bevel: 0 }); }
    g.add(q.build()); cup.add(g); return g;
  });
  const sign = card(canvasTexture(320, 110, (x, a, b) => { x.fillStyle = '#e6e1ca'; x.fillRect(0, 0, a, b); x.strokeStyle = '#1c4a40'; x.lineWidth = 7; x.strokeRect(7, 7, a - 14, b - 14); write(x, ['Ask first.'], a / 2, b / 2 + 3, 62, { color: '#1c4a40' }); }), 0.19, 0.065, { rough: 0.3 }); sign.position.set(w / 4, 0.3, 0.0095); doors[0].add(sign);
  const wr = card(canvasTexture(512, 640, (x, a, b) => { x.clearRect(0, 0, a, b); x.save(); x.translate(a / 2, b / 2); x.rotate(-0.05); x.font = `italic 88px ${FELL}`; x.textAlign = 'center'; x.fillStyle = 'rgba(236,226,200,.92)'; for (const [i, l] of ['Do not', 'skip', 'the soup.'].entries()) x.fillText(l, (i - 1) * 14, -80 + i * 104); x.strokeStyle = 'rgba(236,226,200,.8)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-120, 160); x.quadraticCurveTo(10, 140, 150, 156); x.stroke(); x.restore(); }), 0.34, 0.425, { rough: 0.9 }); Object.assign(wr.material as THREE.Material, { transparent: true, depthWrite: false }); wr.position.set(-(w / 4), 0.05, -0.0085); wr.rotation.y = Math.PI; doors[1].add(wr);
  /** 0 shut .. 1 wide open */
  const swing = (v: number) => { doors[0].rotation.y = -v * 1.95; doors[1].rotation.y = v * 1.95; }; swing(0);

  // ---- the ice box
  const [ix, , iz] = ICEBOX, I = new THREE.Group(); I.position.set(ix, 0, iz); I.rotation.y = Math.PI; root.add(I);
  const b = new Kit(), bw = 0.72, bh = 1.12, bd = 0.52;
  for (const s of [-1, 1]) { b.box(m.birch, [0.03, bh - 0.09, bd], [s * (bw / 2 - 0.015), 0.09 + (bh - 0.09) / 2, 0], { grain: 'y' }); for (const e of [-1, 1]) b.lathe(m.birch, [[0, 0], [0.02, 0], [0.028, 0.03], [0.022, 0.07], [0.03, 0.1], [0, 0.1]], [s * (bw / 2 - 0.05), 0, e * (bd / 2 - 0.05)], { seg: 18 }); }
  b.box(m.birch, [bw + 0.05, 0.04, bd + 0.05], [0, bh + 0.015, 0.01], { bevel: 0.012 }); b.box(m.birch, [bw - 0.04, 0.03, bd - 0.02], [0, 0.11, 0]); b.box(m.birch, [bw - 0.04, 0.03, bd - 0.02], [0, 0.72, 0]); b.box(m.birch, [bw - 0.04, bh - 0.1, 0.02], [0, 0.6, -bd / 2 + 0.02]);
  b.box(m.birch, [bw - 0.02, 0.34, 0.03], [0, 0.92, bd / 2 - 0.02], { grain: 'x' }); b.add(m.brass, frame(0.56, 0.22, [[0, 0], [0.004, 0.006], [0.014, 0.006], [0.018, 0]]), { at: [0, 0.92, bd / 2 - 0.004] }); b.box(m.steel, [bw - 0.09, 0.58, 0.004], [0, 0.42, -bd / 2 + 0.035]); b.box(m.steel, [bw - 0.08, 0.006, bd - 0.1], [0, 0.4, 0]);
  // one egg in a cup, with a label
  b.lathe(m.plain(0x2c5a78, 0.2), [[0, 0], [0.026, 0], [0.012, 0.012], [0.012, 0.03], [0.03, 0.05], [0.032, 0.062], [0.028, 0.06], [0, 0.04]], [0.02, 0.404, 0.02], { seg: 26 }); b.add(m.plain(0xeae0cc, 0.6), ball(0.031, 22), { at: [0.02, 0.482, 0.02], scale: [1, 1.3, 1] });
  I.add(b.build());
  const egg = card(canvasTexture(220, 110, (x, a, h2) => { paperGround(x, a, h2, '#e6dcc0', '#c4ae80'); write(x, ['Not yet.'], a / 2, h2 / 2 + 2, 52, { italic: true }); }), 0.11, 0.055, { rough: 0.8 }); egg.position.set(0.02, 0.434, 0.095); egg.rotation.x = -0.3; I.add(egg);
  const plate = card(canvasTexture(560, 200, (x, a, h2) => { x.fillStyle = '#c9a050'; x.fillRect(0, 0, a, h2); write(x, ['The Seventh Winter', 'keep shut'], a / 2, h2 / 2, 60, { color: '#2a1808', max: a - 40 }); }), 0.5, 0.178, { rough: 0.35, metal: 0.7 }); plate.position.set(0, 0.92, bd / 2 + 0.001); I.add(plate);
  const ice = new THREE.Group(); ice.position.set(-bw / 2 + 0.02, 0.42, bd / 2 - 0.004); const q = new Kit(); q.box(m.birch, [bw - 0.04, 0.6, 0.04], [bw / 2 - 0.02, 0, 0], { grain: 'y' }); q.add(m.birch, frame(bw - 0.2, 0.44, [[0, 0], [0.006, 0.01], [0.02, 0.008], [0.024, 0]]), { at: [bw / 2 - 0.02, 0, 0.02] }); for (const y of [-0.2, 0.2]) q.box(m.brass, [0.1, 0.026, 0.01], [0.05, y, 0.026], { bevel: 0.003 }); q.box(m.brass, [0.05, 0.05, 0.014], [bw - 0.08, 0.02, 0.026], { bevel: 0.003 }); q.box(m.brass, [0.02, 0.11, 0.016], [bw - 0.08, 0.0, 0.044], { bevel: 0.005 }); ice.add(q.build()); I.add(ice);
  const frost = new THREE.PointLight(0xa8d8ff, 0, 1.4, 1.6); frost.position.set(0, 0.6, 0.05); I.add(frost);
  // things on top of it
  k.lathe(m.copper, [[0, 0], [0.09, 0], null, [0.1, 0.01], [0.105, 0.09], [0.11, 0.092], [0.1, 0.088], [0.094, 0.012], [0, 0.008]], [ix - 0.14, bh + 0.035, iz], { seg: 36 }); for (const s of [0, 1]) k.add(m.brass, tube([[ix + 0.12, bh + 0.04, iz - 0.02], [ix + 0.12, bh + 0.2, iz - 0.02 + s * 0.05 - 0.025], [ix + 0.12, bh + 0.24, iz - 0.02]], 0.005, 14, 6));
  // a rolling pin and a grater hung on the wall
  k.box(m.oak, [0.9, 0.05, 0.02], [1.75, 1.66, zz - 0.012], { grain: 'x' }); for (const x of [1.45, 1.75, 2.05]) k.add(m.iron, tube([[x, 1.66, zz - 0.02], [x, 1.655, zz - 0.06], [x, 1.675, zz - 0.07]], 0.005, 12, 6));
  k.add(m.birch, cyl(0.026, 0.3, 20), { at: [2.05, 1.42, zz - 0.055] }); for (const s of [-1, 1]) k.add(m.birch, cyl(0.011, 0.1, 14), { at: [2.05, 1.42 + s * 0.2, zz - 0.055] }); k.add(m.iron, torus(0.012, 0.002, 16, 5), { at: [2.05, 1.635, zz - 0.055] }); k.add(m.iron, limbs([2.05, 1.52, zz - 0.055], [2.05, 1.625, zz - 0.055], 0.002));
  k.lathe(m.steel, [[0.05, 0], [0.068, 0.001], [0.07, 0.004], [0.052, 0.003]], [1.45, 1.4, zz - 0.045], { rot: [-Math.PI / 2, 0, 0], seg: 34 }); k.add(m.steel, limbs([1.45, 1.46, zz - 0.045], [1.45, 1.64, zz - 0.05], 0.005));
  // the apron over its nail
  const linen = m.plain(0xc9c0a4, 0.95), fold = (x: number, y: number, z: number) => { const a = (y + 0.62) / 0.72, wd = 0.045 + 0.155 * Math.min(1, Math.max(0, (0.1 - y) / 0.34)) ** 0.7 + 0.02 * a, dz = 0.028 + 0.016 * Math.sin(x * 46 + y * 3) * Math.min(1, (0.12 - y) * 3); return Math.max(Math.hypot(Math.max(Math.abs(x) - wd + 0.012, 0), z - dz * 0.4) - 0.012 - Math.abs(dz) * 0.22, y - 0.1, -0.6 - y + 0.012 * Math.sin(x * 30)) * 0.7; };
  k.add(linen, sculpt(fold, [-0.24, -0.63, -0.04], [0.24, 0.12, 0.08], 0.0095), { at: [1.75, 1.54, zz - 0.045], rot: [0, Math.PI, 0] }); k.box(linen, [0.15, 0.12, 0.012], [1.75, 1.2, zz - 0.09], { bevel: 0.005 }); k.add(m.plain(0x2c5a78, 0.9), box(0.15, 0.012, 0.013, 0.002), { at: [1.75, 1.255, zz - 0.0905] });
  for (const s of [-1, 1]) { k.add(m.steel, limbs([1.75 + s * 0.03, 1.21, zz - 0.09], [1.75 + s * 0.045, 1.315, zz - 0.093], 0.0035)); k.add(m.steel, ball(0.017, 14), { at: [1.75 + s * 0.048, 1.335, zz - 0.094], scale: [0.8, 1.25, 0.35] }); }
  root.add(k.build());

  // ---- the dish of the cat
  const dish = new THREE.Group(), e = new Kit(), g2 = m.plain(0xe6e2d2, 0.18); e.lathe(g2, [[0, 0], [0.085, 0], null, [0.098, 0.004], [0.088, 0.05], [0.083, 0.052], [0.078, 0.046], [0.07, 0.014], [0, 0.01]], [0, -0.022, 0], { seg: 44 }); e.add(m.plain(0x2c5a78, 0.2), torus(0.0885, 0.0022, 44, 6), { at: [0, 0.024, 0], rot: [Math.PI / 2, 0, 0] }); dish.add(e.build());
  const tx = canvasTexture(1024, 96, (x, a, h2) => { x.clearRect(0, 0, a, h2); x.font = `72px ${FELL}`; x.textAlign = 'center'; x.fillStyle = '#2c5a78'; for (let i = 0; i < 2; i++) x.fillText('TUESDAY', a * (0.25 + i * 0.5), 70); });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0915, 0.0975, 0.034, 44, 1, true), new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.4, roughness: 0.3 })); band.position.y = 0.003; dish.add(band); dish.scale.setScalar(1.25); root.add(dish);
  return { root, note, pack, fish, swing, ice, frost, dish };
}
