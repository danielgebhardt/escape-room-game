/** The Patient Lock: a tree trained up an iron frame, a row of small plates at the top that feel for its branches, and a round door they hold shut. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, write } from '../../gfx/draw.ts';
import { ball, box, cyl, Kit, limbs, reseed, rnd, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { forks, grow, WANTS, type Caps, type Year } from '../../puzzles/winters.ts';
import { bulbModel, capModel } from '../../things/conservatory.ts';
import { Leaves } from './leaves.ts';
import { LEVEL, side, TREEZ, UNIT } from './plan.ts';
import type { Skins } from './shell.ts';

const PLATEY = 2.0, DOORY = 2.42, DR = 0.21;
export const budAt = (y: Year, x: number): V3 => [x * UNIT, LEVEL[y], TREEZ];
const picture = (x: CanvasRenderingContext2D, w: number, fat: boolean) => {
  x.translate(w / 2, w / 2); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#2b1a08';
  if (fat) { x.fillStyle = '#b5502c'; x.beginPath(); x.moveTo(0, -66); x.bezierCurveTo(30, -66, 24, -18, 48, 8); x.bezierCurveTo(74, 44, 40, 84, 0, 84); x.bezierCurveTo(-40, 84, -74, 44, -48, 8); x.bezierCurveTo(-24, -18, -30, -66, 0, -66); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -66); x.quadraticCurveTo(4, -88, 20, -98); x.stroke(); }
  else { x.fillStyle = '#5f8a38'; x.beginPath(); x.moveTo(0, 88); x.bezierCurveTo(-64, 34, -48, -46, 0, -96); x.bezierCurveTo(48, -46, 64, 34, 0, 88); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, 88); x.lineTo(0, -60); for (const q of [-20, 14, 46]) { x.moveTo(0, q + 14); x.lineTo(-26, q - 8); x.moveTo(0, q + 14); x.lineTo(26, q - 8); } x.stroke(); }
};
export function buildLock(s: Skins, m: Mats, leafMat: THREE.Material, leafGeo: THREE.BufferGeometry) {
  reseed(19);
  const root = new THREE.Group(), w = side(0); root.position.set(...w.at); root.rotation.set(...w.rot);
  const k = new Kit();
  // a stone trough for the root, and the frame with a faint grid behind the branches
  k.box(s.limestone, [0.9, 0.36, 0.34], [0, 0.18, 0.24], { bevel: 0.014 }); k.box(s.limestone, [0.98, 0.06, 0.42], [0, 0.36, 0.24], { bevel: 0.016 }); k.box(s.earth, [0.82, 0.03, 0.27], [0, 0.385, 0.24], { bevel: 0.004 });
  const X = 7.7 * UNIT;
  k.box(s.board, [X * 2, 1.36, 0.02], [0, 1.24, 0.055], { bevel: 0.004 }); for (const y of [0.57, 1.91]) k.box(s.board, [X * 2 + 0.03, 0.05, 0.035], [0, y, 0.06], { bevel: 0.006 });
  for (const t of [-1, 1]) k.box(s.iron, [0.032, 2.0, 0.032], [t * X, 1.38, 0.1], { bevel: 0.005 });
  for (const y of LEVEL) k.box(s.iron, [X * 2, 0.012, 0.012], [0, y, 0.09], { bevel: 0.002 });
  for (let i = -7; i <= 7; i++) k.box(s.iron, [0.005, 1.1, 0.005], [i * UNIT, 1.45, 0.085], { bevel: 0, cast: false });
  k.box(s.iron, [X * 2 + 0.05, 0.13, 0.05], [0, PLATEY, 0.1], { bevel: 0.008 }); k.box(s.iron, [X * 2 + 0.05, 0.03, 0.07], [0, PLATEY + 0.075, 0.105], { bevel: 0.006 });
  // blank plates, one over each place
  for (let i = -7; i <= 7; i++) if (!WANTS.some((q) => q.x === i)) { k.box(s.iron, [UNIT * 0.8, 0.09, 0.014], [i * UNIT, PLATEY, 0.13], { bevel: 0.004 }); k.add(s.iron, ball(0.006, 8), { at: [i * UNIT, PLATEY, 0.139] }); }
  // the housing of the round door, and what lies behind it
  k.box(s.iron, [0.62, 0.56, 0.05], [0, DOORY - 0.02, 0.08], { bevel: 0.02 }); k.add(s.brass, torus(DR + 0.02, 0.016, 64, 10), { at: [0, DOORY, 0.11] });
  const inside = new THREE.Mesh(new THREE.CircleGeometry(DR + 0.01, 40), new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 1 })); inside.position.set(0, DOORY, 0.107); root.add(inside);
  root.add(k.build());
  const bulb = bulbModel(m); bulb.scale.setScalar(1.9); bulb.position.set(0, DOORY - 0.045, 0.145); const niche = new THREE.Group(); niche.add(bulb); niche.add(new Kit().add(m.velvet, ball(1, 20), { at: [0, DOORY - 0.128, 0.13], scale: [0.13, 0.04, 0.07] }).build()); root.add(niche);
  const name = card(canvasTexture(900, 190, (x, ww, h) => { paperGround(x, ww, h, '#d9b768', '#a67d36'); x.strokeStyle = '#3a240c'; x.lineWidth = 6; x.strokeRect(12, 12, ww - 24, h - 24); write(x, ['The Patient Lock'], ww / 2, 66, 74, { color: '#2a1806' }); write(x, ['It cannot be picked, only grown. Allow three winters.'], ww / 2, 134, 40, { italic: true, color: '#2a1806' }); }), 0.84, 0.177, { rough: 0.35, metal: 0.55 }); name.position.set(0, 0.2, 0.417); root.add(name);
  // the door itself, on a hinge at the left
  const leaf = new THREE.Group(); leaf.position.set(-DR - 0.01, DOORY, 0.125); root.add(leaf);
  const d = new Kit(); d.lathe(s.iron, [[0, 0], [DR, 0], null, [DR, 0.014], [DR - 0.014, 0.022], [DR - 0.04, 0.022], [DR - 0.05, 0.014], [0.05, 0.014], [0.045, 0.024], [0, 0.03]], [DR + 0.01, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 56 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; d.add(s.brass, ball(0.008, 10), { at: [DR + 0.01 + Math.cos(a) * (DR - 0.026), Math.sin(a) * (DR - 0.026), 0.022] }); } d.add(s.brass, torus(0.09, 0.007, 40, 8), { at: [DR + 0.01, 0, 0.02] }); d.add(s.brass, cyl(0.014, 0.12, 14), { at: [0, 0, 0.005] });
  leaf.add(d.build());
  // the four plates that are waiting, each with a rod up to the door
  const plates = WANTS.map((q, i) => {
    const g = new THREE.Group(); g.position.set(q.x * UNIT, PLATEY, 0.137); root.add(g);
    const p = new Kit(); p.box(s.brass, [UNIT * 1.0, 0.115, 0.014], [0, 0, 0], { bevel: 0.004 }); const top = DOORY - PLATEY - 0.05 + i * 0.03, to = -q.x * UNIT + (q.x < 0 ? -1 : 1) * (DR + 0.005) * Math.cos(Math.asin(Math.min(0.9, Math.abs(top + PLATEY - DOORY) / DR)));
    p.add(s.brass, Math.abs(q.x) < 2 ? limbs([0, 0.05, -0.004], [0, DOORY - PLATEY - DR - 0.012, -0.004], 0.0075, 0.0075, 8) : tube([[0, 0.05, -0.004], [0, top - 0.05, -0.004], [to * 0.15, top, -0.004], [to, top, -0.004]], 0.0075, 30, 8));
    g.add(p.build());
    const c = card(canvasTexture(224, 224, (x, ww, h) => { paperGround(x, ww, h, '#efe2b6', '#cdb06c'); picture(x, ww, q.fat); }), 0.074, 0.088, { rough: 0.5 }); c.position.z = 0.0078; g.add(c);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 14, 10), new THREE.MeshStandardMaterial({ color: 0x2c1408, emissive: 0xffb040, emissiveIntensity: 0, roughness: 0.3 })); lamp.position.set(0, 0.072, 0.008); g.add(lamp);
    return { g, lamp, y: PLATEY };
  });
  // ---- the tree, built anew whenever a cap has changed something
  const trees = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); root.add(g); return g; });
  const wood = s.bark, fresh = m.plain(0x8a9a52, 0.7), fatMat = m.plain(0xa83c34, 0.42), fatDark = m.plain(0x5e7a34, 0.55), thinMat = m.plain(0xb8dc60, 0.45), pearMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a03c, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4 }), blush = m.plain(0x7a4a24, 0.8);
  const draw = (caps: Caps) => {
    const rows = grow(caps);
    trees.forEach((g, i) => {
      const y = i as Year; g.traverse((o) => { const q = o as THREE.InstancedMesh; if (q.isInstancedMesh) q.dispose(); else if ((o as THREE.Mesh).isMesh && o.userData.own) (o as THREE.Mesh).geometry.dispose(); }); g.clear(); reseed(100 + i);
      const q = new Kit(), l = new Leaves(leafGeo, leafMat), thick = (lv: number) => 0.009 + (y - lv) * 0.0085, mat = y > 0 ? wood : fresh;
      const bole = 0.013 + y * 0.011; q.add(mat, tube([[0.03, 0.36, TREEZ + 0.03], [-0.012, 0.55, TREEZ + 0.012], [0.01, 0.75, TREEZ], [0, LEVEL[0], TREEZ]], bole, 26, 9)); if (y > 1) q.add(mat, ball(1, 14), { at: [0.02, 0.4, TREEZ + 0.02], scale: [0.06, 0.04, 0.055] });
      for (let lv = 0; lv < y; lv++) {
        for (const b of rows[lv + 1]) { const a = budAt(lv as Year, b.from), z = budAt((lv + 1) as Year, b.x), dx = z[0] - a[0], h = z[1] - a[1], r = thick(lv + 0.5); q.add(lv === y - 1 && y < 3 ? fresh : mat, tube(dx ? [a, [a[0] + dx * 0.55, a[1] + h * 0.16, TREEZ + 0.012], [a[0] + dx * 0.96, a[1] + h * 0.46, TREEZ + 0.006], z] : [a, [a[0] + 0.007, a[1] + h * 0.33, TREEZ + 0.008], [a[0] - 0.006, a[1] + h * 0.66, TREEZ], z], r, 22, 8));
          for (let n = 0; n < 2; n++) if (y !== 2) { const t = 0.42 + n * 0.3, p: V3 = [a[0] + dx * Math.min(1, t * 1.7), a[1] + h * t, TREEZ + r]; l.add(p, [(rnd() - 0.5) * 1.6, 0.5, 0.9], 0.06 + rnd() * 0.02, y === 3 ? 0x5a7a2c : 0x6f9a3c); } }
        // a knuckle where the bud was, with the ring of a cap round it if it wore one
        for (const b of rows[lv]) { const p = budAt(lv as Year, b.x); q.add(mat, ball(1, 14), { at: p, scale: [thick(lv) * 1.5, thick(lv) * 1.25, thick(lv) * 1.4] }); if (b.capped) { q.add(s.brass, torus(thick(lv) * 1.45 + 0.004, 0.0058, 26, 8), { at: p, rot: [Math.PI / 2, 0, 0] }); q.add(s.brass, torus(thick(lv) * 1.4 + 0.003, 0.0035, 26, 6), { at: [p[0], p[1] + 0.01, p[2]], rot: [Math.PI / 2, 0, 0] }); } }
      }
      for (const b of rows[y]) {
        const p = budAt(y, b.x);
        if (y === 3) {
          // tonight: a pear or a leaf at the end of every branch
          if (b.fat) { q.lathe(pearMat, [[0, -0.05], [0.018, -0.048], [0.031, -0.03], [0.03, -0.01], [0.018, 0.012], [0.012, 0.03], [0.005, 0.038], [0, 0.039]], [p[0], p[1] + 0.045, p[2] + 0.012], { seg: 26 }); q.add(blush, cyl(0.0022, 0.03, 6), { at: [p[0], p[1] + 0.095, p[2] + 0.012] }); q.add(blush, ball(0.005, 8), { at: [p[0], p[1] - 0.005, p[2] + 0.012] }); }
          else { l.add([p[0], p[1], p[2] + 0.004], [0, 1, 0.12], 0.125, 0x6f9c34, 0, 1.25, 0.05); }
        } else if (b.fat) { q.add(fatMat, ball(1, 20), { at: [p[0], p[1] + 0.018, p[2]], scale: [0.031, 0.038, 0.031] }); q.add(fatMat, cyl(0.014, 0.03, 12, 0.001), { at: [p[0], p[1] + 0.064, p[2]] }); for (let n = 0; n < 4; n++) q.add(fatDark, ball(1, 10), { at: [p[0] + Math.cos(n * 1.571) * 0.02, p[1] - 0.001, p[2] + Math.sin(n * 1.571) * 0.02], scale: [0.014, 0.02, 0.014] }); }
        else { q.lathe(thinMat, [[0, -0.004], [0.012, 0], [0.0145, 0.022], [0.01, 0.06], [0.002, 0.1], [0, 0.103]], p, { seg: 14 }); q.add(fatDark, ball(1, 10), { at: p, scale: [0.017, 0.013, 0.017] }); }
        if (b.capped && y < 3) { const c = capModel(m, 3.1); c.position.set(p[0], p[1] - 0.004, p[2]); c.scale.set(3.9, b.fat ? 4.6 : 6.0, 3.9); g.add(c); }
      }
      const built = q.build(); built.traverse((o) => { o.userData.own = true; }); g.add(built, l.build());
    });
  };
  void forks; void box;
  return { root, leaf, plates, bulb, niche, trees, draw };
}
