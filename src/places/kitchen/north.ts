/** The north wall: the range with its rail and pot, the Hand, the recipe, the copper pans and the larder that listens to them. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../../gfx/draw.ts';
import { Flame, halo } from '../../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, piece, rnd, slab, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { carve, egg, limb, melt, sculpt, sph } from '../../gfx/sculpt.ts';
import { CALL, PANS } from '../../puzzles/pans.ts';
import { BOWL, D, FT, HAND, LARDER, PANSAT, POT, RANGE, RECIPE, vault } from './plan.ts';

const V = (v: V3) => new THREE.Vector3(...v);
/** A chain of real links between two points; what is too long hangs down in a bow. */
export class Chain {
  readonly mesh: THREE.InstancedMesh;
  constructor(mat: THREE.Material, private n: number, private len: number, thick = 0.0032, private lean = 0.25) {
    const g = torus(1, thick / (len / n) / 0.62, 12, 5); this.mesh = new THREE.InstancedMesh(g, mat, n); this.mesh.castShadow = false; this.mesh.frustumCulled = false; this.mesh.userData.noRay = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3) {
    const d = a.distanceTo(b), slack = Math.max(0, this.len - d), sag = Math.sqrt(slack * Math.max(d, 0.15) * 0.42), pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24, p = a.clone().lerp(b, t), s = 4 * t * (1 - t) * sag; p.z += s * this.lean * 2.8; p.x += s * 0.12; p.y -= s * 0.16; pts.push(p); }
    const c = new THREE.CatmullRomCurve3(pts), L = c.getLength(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), s = L / this.n, up = V([0, 1, 0]);
    for (let i = 0; i < this.n; i++) { const t = (i + 0.5) / this.n, p = c.getPointAt(t), dir = c.getTangentAt(t); q.setFromUnitVectors(up, dir); r.setFromAxisAngle(up, i % 2 ? Math.PI / 2 : 0); q.multiply(r); m.compose(p, q, V([s * 0.42, s * 0.68, s * 0.42])); this.mesh.setMatrixAt(i, m); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
/** Two chains with handles, "out" on the left and "in" on the right. Built around the spot where the pulleys hang. */
export function pulls(m: Mats, left: V3, right: V3, ry: number) {
  const root = new THREE.Group();
  const one = (at: V3, text: string) => {
    const g = new THREE.Group(); g.position.set(...at); g.rotation.y = ry;
    const k = new Kit(); k.box(m.oldbrass, [0.07, 0.16, 0.014], [0, 0.02, 0.007]); k.add(m.brass, torus(0.032, 0.009, 28, 8), { at: [0, 0.0, 0.05], rot: [0, Math.PI / 2, 0] }); k.add(m.brass, cyl(0.007, 0.08, 10), { at: [0, 0, 0.045], rot: [Math.PI / 2, 0, 0] });
    g.add(k.build());
    const pull = new THREE.Group(), q = new Kit(); pull.position.set(0, 0, 0.082);
    for (let i = 0; i < 20; i++) q.add(m.brass, torus(0.0095, 0.0026, 12, 5), { at: [0, -0.02 - i * 0.021, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: [0.7, 1.35, 1] });
    q.lathe(m.bone, [[0, -0.575], [0.02, -0.57], [0.028, -0.545], [0.024, -0.5], [0.012, -0.465], [0.009, -0.445], [0, -0.44]]); q.add(m.brass, torus(0.0245, 0.003, 26, 6), { at: [0, -0.5, 0], rot: [Math.PI / 2, 0, 0] });
    pull.add(q.build()); g.add(pull);
    const c = card(canvasTexture(256, 128, (x, w, h) => { x.fillStyle = '#e4dfc8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1c4a40'; x.lineWidth = 9; x.strokeRect(9, 9, w - 18, h - 18); write(x, [text], w / 2, h / 2 + 5, 84, { color: '#1c4a40' }); }), 0.14, 0.07, { rough: 0.25 }); c.position.set(0, 0.15, 0.012); g.add(c);
    root.add(g); return pull;
  };
  return { root, out: one(left, 'OUT'), in: one(right, 'IN') };
}

export function buildRange(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), { x, w, d, top } = RANGE, F = -D / 2 + d;
  const black = m.plain(0x15161a, 0.42, 0.75);
  // body
  k.box(black, [w, 0.12, d - 0.06], [x, 0.06, -D / 2 + d / 2 - 0.02]); k.box(m.iron, [w, top - 0.16, d - 0.03], [x, 0.12 + (top - 0.16) / 2, -D / 2 + (d - 0.03) / 2], { bevel: 0.012 });
  k.box(black, [w + 0.06, 0.04, d + 0.03], [x, top - 0.02, -D / 2 + (d + 0.03) / 2], { bevel: 0.012 });
  k.add(m.brass, limbs([x - w / 2 - 0.02, 0.81, F + 0.06], [x + w / 2 + 0.02, 0.81, F + 0.06], 0.011)); for (const s of [-1, 0, 1]) k.add(m.brass, limbs([x + s * (w / 2 - 0.05), 0.81, F - 0.04], [x + s * (w / 2 - 0.05), 0.81, F + 0.06], 0.008));
  // hot plates
  for (const px of [POT.over, x + 0.38]) { k.add(m.iron, cyl(0.2, 0.012, 40), { at: [px, top + 0.004, POT.z] }); k.add(black, torus(0.2, 0.005, 48, 6), { at: [px, top + 0.01, POT.z], rot: [Math.PI / 2, 0, 0] }); k.add(black, torus(0.1, 0.004, 36, 6), { at: [px, top + 0.01, POT.z], rot: [Math.PI / 2, 0, 0] }); }
  // oven doors left and right of the fire box
  for (const s of [-1, 1]) { const cx = x + s * 0.44; k.add(black, frame(0.34, 0.46, [[0, 0], [0.004, 0.012], [0.018, 0.014], [0.026, 0.004], [0.03, 0]]), { at: [cx, 0.45, F - 0.03] }); k.box(black, [0.33, 0.45, 0.02], [cx, 0.45, F - 0.022], { bevel: 0.008 }); k.add(m.brass, ball(0.018, 14), { at: [cx - s * 0.13, 0.47, F + 0.012] }); for (const y of [0.3, 0.6]) k.box(m.brass, [0.07, 0.02, 0.012], [cx + s * 0.14, y, F - 0.008]); k.add(black, torus(0.07, 0.006, 30, 6), { at: [cx, 0.46, F - 0.01] }); for (let i = 0; i < 6; i++) k.box(black, [0.012, 0.055, 0.008], [cx + Math.sin(i * 1.047) * 0.04, 0.46 + Math.cos(i * 1.047) * 0.04, F - 0.01], { rot: [0, 0, -i * 1.047] }); }
  // the fire box: an open mouth with bars
  const fy = 0.49, fw = 0.36, fh = 0.26;
  k.add(m.brass, frame(fw, fh, [[0, -0.02], [0, 0.016], [0.012, 0.022], [0.026, 0.014], [0.03, 0]]), { at: [x, fy, F - 0.03] });
  k.box(m.black, [fw, fh, 0.012], [x, fy, F - 0.022], { bevel: 0 });
  for (let i = 0; i < 6; i++) k.add(m.iron, cyl(0.006, fh * 0.55, 8), { at: [x - 0.14 + i * 0.056, fy - 0.055, F - 0.003] }); k.add(m.iron, limbs([x - fw / 2, fy + 0.02, F - 0.003], [x + fw / 2, fy + 0.02, F - 0.003], 0.006));
  k.box(m.iron, [fw - 0.02, 0.09, 0.05], [x, 0.21, F - 0.02], { bevel: 0.01 }); k.add(m.brass, limbs([x - 0.08, 0.215, F + 0.02], [x + 0.08, 0.215, F + 0.02], 0.007));
  const coal = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.9, emissive: 0xff4a10, emissiveIntensity: 0 }), coals = new Kit();
  for (let i = 0; i < 34; i++) coals.add(coal, new THREE.DodecahedronGeometry(0.018 + rnd() * 0.014, 0), { at: [x - 0.15 + rnd() * 0.3, fy - 0.11 + rnd() * 0.055, F - 0.035 + rnd() * 0.02], rot: [rnd() * 6, rnd() * 6, 0], cast: false });
  root.add(coals.build());
  const flames = [[-0.11, 0.17, 0.17], [-0.02, 0.21, 0.22], [0.08, 0.18, 0.19], [0.13, 0.13, 0.14]].map(([fx, a, b]) => { const f = new Flame([x + fx, fy - 0.1, F - 0.005], a * 1.9, b * 1.05); f.on = 0; root.add(f); return f; });
  const glow = halo([x, fy, F + 0.06], 0.95, 0xff6a20, 0); root.add(glow);
  // plate rack behind, flue
  k.box(black, [w, 0.34, 0.03], [x, top + 0.17, -D / 2 + 0.02], { bevel: 0.008 }); k.box(black, [w, 0.02, 0.2], [x, top + 0.36, -D / 2 + 0.1], { bevel: 0.006 }); k.add(m.brass, limbs([x - w / 2 + 0.02, top + 0.4, -D / 2 + 0.19], [x + w / 2 - 0.02, top + 0.4, -D / 2 + 0.19], 0.005));
  k.add(black, cyl(0.075, 1.6, 26), { at: [x + 0.42, top + 0.36 + 0.8, -D / 2 + 0.11] }); for (const y of [1.4, 1.95, 2.45]) k.add(black, torus(0.078, 0.009, 30, 7), { at: [x + 0.42, y, -D / 2 + 0.11], rot: [Math.PI / 2, 0, 0] });
  k.lathe(m.copper, [[0, 0], [0.07, 0], null, [0.085, 0.02], [0.08, 0.08], [0.045, 0.115], [0.02, 0.12], [0.018, 0.135], [0, 0.14]], [x + 0.42, top + 0.012, POT.z + 0.02], { seg: 30 }); k.add(m.copper, tube([[x + 0.49, top + 0.05, POT.z + 0.02], [x + 0.55, top + 0.08, POT.z + 0.03], [x + 0.57, top + 0.13, POT.z + 0.03]], 0.011, 14, 8)); k.add(m.iron, tube([[x + 0.35, top + 0.09, POT.z + 0.02], [x + 0.36, top + 0.2, POT.z + 0.02], [x + 0.48, top + 0.2, POT.z + 0.02], [x + 0.49, top + 0.09, POT.z + 0.02]], 0.006, 24, 7));

  // the bar that holds the pot down: folds from the back of the range over its rim
  const bar = new THREE.Group(); bar.position.set(POT.over, top + POT.h + 0.045, -D / 2 + 0.08);
  const q = new Kit(), reach = 0.62;
  for (const s of [-1, 1]) q.add(m.steel, limbs([s * 0.07, 0, 0], [s * 0.07, 0, reach], 0.011)); q.add(m.steel, limbs([-0.07, 0, reach], [0.07, 0, reach], 0.011)); q.add(m.steel, limbs([-0.07, 0, 0.16], [0.07, 0, 0.16], 0.009)); q.add(m.brass, ball(0.022, 16), { at: [0, 0, reach + 0.012] }); q.add(m.steel, limbs([-0.12, 0, 0], [0.12, 0, 0], 0.014));
  bar.add(q.build()); root.add(bar);
  for (const s of [-1, 1]) k.box(m.oldbrass, [0.03, 0.14, 0.09], [POT.over + s * 0.125, top + POT.h + 0.02, -D / 2 + 0.05]);
  k.box(m.stone, [0.56, POT.stand, 0.56], [POT.home, POT.stand / 2, POT.z + 0.02], { bevel: 0.015 });
  // the rail under the vault
  k.add(m.iron, limbs([POT.home - 0.3, POT.rail, POT.z], [POT.over + 0.35, POT.rail, POT.z], 0.016)); for (const s of [POT.home - 0.22, POT.over + 0.27]) k.add(m.iron, limbs([s, POT.rail, POT.z], [s, vault(POT.z) + 0.03, POT.z], 0.01));

  // the pot
  const pot = new THREE.Group(), p = new Kit(), R = POT.r, H = POT.h;
  p.lathe(m.copper, [[0, 0], [R - 0.03, 0], [R - 0.006, 0.02], [R, 0.05], [R, H - 0.02], null, [R + 0.012, H - 0.012], [R + 0.014, H], [R + 0.004, H + 0.006], [R - 0.008, H], [R - 0.01, 0.05], [R - 0.04, 0.014], [0, 0.012]], [0, 0, 0], { seg: 56 });
  for (const s of [-1, 1]) { p.add(m.brass, tube([[s * R, H - 0.1, -0.06], [s * (R + 0.05), H - 0.09, -0.05], [s * (R + 0.05), H - 0.09, 0.05], [s * R, H - 0.1, 0.06]], 0.011, 24, 8)); p.add(m.iron, tube([[s * (R + 0.01), H - 0.03, 0], [s * (R - 0.02), H + 0.07, 0], [0, H + 0.13, 0]], 0.007, 20, 7)); }
  p.add(m.iron, torus(0.022, 0.006, 20, 7), { at: [0, H + 0.145, 0], rot: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; p.add(m.brass, ball(0.006, 8), { at: [Math.cos(a) * (R + 0.001), H - 0.045, Math.sin(a) * (R + 0.001)], cast: false }); }
  pot.add(p.build()); root.add(pot);
  const broth = new THREE.MeshStandardMaterial({ color: 0x1f4a48, roughness: 0.08, metalness: 0 });
  const soup = new THREE.Mesh(new THREE.CircleGeometry(R - 0.012, 48).rotateX(-Math.PI / 2), broth); soup.position.y = H - 0.055; soup.visible = false; pot.add(soup);
  const trolley = piece(m.brass, box(0.07, 0.05, 0.05), {}); trolley.add(piece(m.iron, torus(0.02, 0.005, 18, 6), { at: [0, -0.035, 0] })); trolley.position.set(POT.home, POT.rail - 0.02, POT.z); root.add(trolley);
  const chain = new Chain(m.iron, 64, POT.rail - 0.05 - (POT.stand + POT.h + 0.16) + 0.06); root.add(chain.mesh);

  // the recipe, in a frame between the pot and the wall
  const rec = card(canvasTexture(620, 820, (c, a, b) => {
    paperGround(c, a, b, '#e9dfc0', '#c9b486'); c.strokeStyle = '#5a3a20'; c.lineWidth = 4; c.strokeRect(20, 20, a - 40, b - 40);
    write(c, ['Soup for the Last Guest'], a / 2, 92, 54, { max: a - 90 }); write(c, ['from the kitchen of Mrs. Cobb'], a / 2, 146, 30, { italic: true });
    c.strokeStyle = 'rgba(40,24,12,.8)'; c.lineWidth = 3; for (let l = 0; l < 9; l++) { c.beginPath(); const e = l % 3 === 2 ? 330 : a - 74; for (let q2 = 74; q2 < e; q2 += 6) c.lineTo(q2, 430 + l * 38 + Math.sin(q2 * 0.37 + l * 5) * 6 + Math.sin(q2 * 0.13) * 4); c.stroke(); }
    // a pot with a leaf, a pepper that is a bell, and a sprig
    c.lineWidth = 5; c.strokeStyle = '#5a2a14'; c.strokeRect(a / 2 - 80, 230, 160, 110); c.beginPath(); c.ellipse(a / 2, 230, 80, 16, 0, 0, 7); c.stroke(); for (let i = -1; i < 2; i++) { c.beginPath(); for (let y = 0; y < 40; y += 4) c.lineTo(a / 2 + i * 36 + Math.sin(y * 0.2) * 6, 206 - y); c.stroke(); }
    c.fillStyle = '#4a6a34'; c.beginPath(); c.ellipse(120, 290, 18, 50, 0.4, 0, 7); c.fill(); c.fillStyle = '#9a4a24'; c.beginPath(); c.moveTo(462, 330); c.quadraticCurveTo(476, 316, 478, 284); c.quadraticCurveTo(484, 250, 506, 250); c.quadraticCurveTo(528, 250, 534, 284); c.quadraticCurveTo(536, 316, 550, 330); c.closePath(); c.fill();
  }), 0.36, 0.476); rec.position.set(RECIPE[0], RECIPE[1], RECIPE[2] + 0.004); root.add(rec);
  k.add(m.oak, frame(0.36, 0.476, [[-0.006, 0], [-0.006, 0.016], [0.004, 0.024], [0.022, 0.02], [0.03, 0.008], [0.032, -0.01]]), { at: [RECIPE[0], RECIPE[1], RECIPE[2]] });
  root.add(k.build());
  return { root, pot, soup, broth, trolley, chain, bar, coal, flames, glow, recipe: rec };
}

/** A brass arm with a cuff: shoulder, elbow, wrist. `pose(shoulder, elbow, swing)` in radians. */
export function buildHand(m: Mats) {
  const root = new THREE.Group(); root.position.set(...HAND);
  const k = new Kit();
  k.box(m.mahogany, [0.3, 0.46, 0.03], [0, 0, -0.05], { bevel: 0.01 }); k.lathe(m.brass, [[0, -0.02], [0.1, -0.02], [0.1, 0], [0.075, 0.02], [0.05, 0.06], [0.04, 0.09]], [0, 0, -0.02], { rot: [Math.PI / 2, 0, 0], seg: 40 });
  for (const [a, b] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]]) k.add(m.brass, ball(0.01, 10), { at: [a, b, -0.033] });
  // a marble shelf for the bowl
  const sx = BOWL[0] - HAND[0], sy = BOWL[1] - HAND[1] - 0.02, sz = BOWL[2] - HAND[2];
  k.box(m.marble, [0.46, 0.035, 0.36], [sx, sy - 0.0175, sz - 0.02], { bevel: 0.008 }); for (const s of [-1, 1]) k.add(m.iron, tube([[sx + s * 0.16, sy - 0.04, sz + 0.1], [sx + s * 0.16, sy - 0.08, sz - 0.02], [sx + s * 0.16, sy - 0.24, sz - 0.18]], 0.009, 18, 7));
  root.add(k.build());
  const plate = card(canvasTexture(420, 150, (x, w, h) => { x.fillStyle = '#c9a050'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a3010'; x.lineWidth = 5; x.strokeRect(9, 9, w - 18, h - 18); write(x, ['The Hand. Under-cook.', 'Do not shake.'], w / 2, h / 2 + 2, 46, { max: w - 50, color: '#2a1808' }); }), 0.25, 0.09, { rough: 0.35, metal: 0.7 }); plate.position.set(0, -0.165, -0.032); root.add(plate);
  const swing = new THREE.Group(); swing.position.set(0, 0, 0.09); root.add(swing);
  const upper = new THREE.Group(); swing.add(upper);
  const u = new Kit(), U = 0.62, L = 0.56;
  u.add(m.brass, ball(0.055, 22), {}); u.add(m.brass, limbs([0, 0, 0], [-U, 0, 0], 0.03, 0.022, 20)); u.add(m.oldbrass, torus(0.031, 0.006, 26, 7), { at: [-0.12, 0, 0], rot: [0, Math.PI / 2, 0] }); u.add(m.oldbrass, torus(0.026, 0.006, 26, 7), { at: [-U + 0.1, 0, 0], rot: [0, Math.PI / 2, 0] }); u.add(m.copper, limbs([-0.08, 0.036, 0.02], [-U + 0.04, 0.034, 0.018], 0.006)); upper.add(u.build());
  // the square shaft every one of her machines has
  const arbor = new THREE.Group(); arbor.position.set(0, 0, 0.05); arbor.add(piece(m.brass, cyl(0.03, 0.012, 28), { rot: [Math.PI / 2, 0, 0] }), piece(m.steel, box(0.013, 0.013, 0.034, 0.001), { at: [0, 0, 0.018] })); swing.add(arbor);
  const lower = new THREE.Group(); lower.position.set(-U, 0, 0); upper.add(lower);
  const e = new Kit(); e.add(m.brass, ball(0.038, 20), {}); e.add(m.brass, limbs([0, 0, 0], [-L + 0.08, 0, 0], 0.022, 0.018, 18)); e.add(m.bone, cyl(0.036, 0.075, 28, 0.032), { at: [-L + 0.09, 0, 0], rot: [0, 0, Math.PI / 2] }); e.add(m.brass, ball(0.005, 8), { at: [-L + 0.09, 0, 0.036] }); lower.add(e.build());
  const wrist = new THREE.Group(); wrist.position.set(-L + 0.04, 0, 0); lower.add(wrist);
  const h = new Kit();
  h.add(m.brass, sculpt(melt(0.02, egg([-0.045, 0, 0], [0.042, 0.016, 0.036]), limb([0, 0, 0], [-0.03, 0, 0], 0.017, 0.02)), [-0.1, -0.03, -0.05], [0.02, 0.03, 0.05], 0.005));
  // fingers curled round something that isn't there
  for (let i = 0; i < 4; i++) { const z = -0.027 + i * 0.018, l = [0.9, 1, 0.97, 0.8][i]; h.add(m.brass, limbs([-0.08, 0.002, z], [-0.08 - 0.032 * l, -0.012, z], 0.0075)); h.add(m.brass, limbs([-0.08 - 0.032 * l, -0.012, z], [-0.08 - 0.03 * l, -0.038, z], 0.0068)); h.add(m.brass, limbs([-0.08 - 0.03 * l, -0.038, z], [-0.082, -0.046, z], 0.006)); for (const [a, b] of [[-0.08 - 0.032 * l, -0.012], [-0.08 - 0.03 * l, -0.038]]) h.add(m.oldbrass, ball(0.0088, 10), { at: [a, b, z] }); }
  h.add(m.brass, limbs([-0.03, -0.006, 0.034], [-0.062, -0.034, 0.034], 0.0085)); h.add(m.brass, limbs([-0.062, -0.034, 0.034], [-0.09, -0.052, 0.014], 0.0075));
  wrist.add(h.build());
  const ladle = ladleModel(m); ladle.scale.setScalar(4.1); ladle.position.set(-0.095, -0.03, 0); ladle.rotation.set(0, 0, 0.15); ladle.visible = false; wrist.add(ladle);
  const pose = (a: number, b: number, s: number, w = 0) => { upper.rotation.z = a; lower.rotation.z = b; swing.rotation.y = s; wrist.rotation.z = w; };
  pose(-0.95, 1.95, 0.35);
  const bowl = bowlModel(m, true); bowl.scale.setScalar(2); bowl.position.set(sx, sy, sz); bowl.visible = false; root.add(bowl);
  return { root, pose, arbor, ladle, bowl };
}
/** about 10 cm long, hangs from its hook at the top; the bowl of it is at the foot */
export function ladleModel(m: Mats) {
  const k = new Kit(), silver = m.plain(0xd8d8d4, 0.2, 1);
  k.lathe(silver, [[0, -0.056], [0.01, -0.0545], [0.0165, -0.048], [0.0185, -0.04], [0.0192, -0.0398], [0.0172, -0.047], [0.01, -0.053], [0, -0.0545]], [0, 0, 0], { seg: 30 });
  k.add(silver, tube([[-0.018, -0.041, 0], [-0.021, -0.03, 0], [-0.015, -0.005, 0], [-0.011, 0.03, 0], [-0.007, 0.05, 0], [0.002, 0.053, 0], [0.004, 0.046, 0]], 0.0021, 40, 8), { scale: [1, 1, 1.5] });
  return k.build();
}
/** a deep plate, 10 cm across */
export function bowlModel(m: Mats, full: boolean) {
  const k = new Kit(), glaze = m.plain(0xe6e2d2, 0.16);
  k.lathe(glaze, [[0, 0], [0.02, 0], null, [0.022, 0.004], [0.03, 0.008], [0.044, 0.022], [0.051, 0.03], [0.0525, 0.0305], [0.051, 0.0318], [0.042, 0.0255], [0.028, 0.011], [0, 0.008]], [0, 0, 0], { seg: 48 }); k.add(m.plain(0x2c5a78, 0.2), torus(0.0475, 0.0008, 50, 5), { at: [0, 0.0282, 0], rot: [Math.PI / 2, 0, 0] });
  if (full) { k.add(m.plain(0x9a5a1c, 0.12), new THREE.CircleGeometry(0.0405, 40), { at: [0, 0.0225, 0], rot: [-Math.PI / 2, 0, 0], cast: false }); for (let i = 0; i < 5; i++) k.add(m.plain(0x4a6a30, 0.6), ball(0.0022, 8), { at: [Math.cos(i * 2.2) * 0.02, 0.0226, Math.sin(i * 2.2) * 0.024], scale: [2, 0.3, 1] }); }
  return k.build();
}

const SIZE = [0.088, 0.124, 0.165];
export function buildPans(m: Mats) {
  const root = new THREE.Group(), k = new Kit();
  const y0 = vault(PANSAT.z) - 0.06;
  k.add(m.iron, limbs([PANSAT.x - 0.25, y0, PANSAT.z], [PANSAT.x + 6 * PANSAT.step + 0.25, y0, PANSAT.z], 0.014));
  for (const x of [PANSAT.x - 0.2, PANSAT.x + 3 * PANSAT.step, PANSAT.x + 6 * PANSAT.step + 0.2]) k.add(m.iron, limbs([x, y0, PANSAT.z], [x, y0 + 0.1, PANSAT.z], 0.009));
  const pans = PANS.map((s, i) => {
    const R = SIZE[s], rim = (i + 1.5) * FT, H = R * 0.78, x = PANSAT.x + i * PANSAT.step;
    const g = new THREE.Group(); g.position.set(x, y0, PANSAT.z);
    const drop = y0 - rim, q = new Kit();
    // hung by the middle, mouth down, like a bell
    q.lathe(m.copper, [[R, 0], [R + 0.004, 0.003], [R, 0.008], [R * 0.985, H * 0.55], [R * 0.9, H * 0.9], [R * 0.76, H], [0, H + 0.004], null, [0, H - 0.004], [R * 0.74, H - 0.007], [R * 0.88, H * 0.87], [R * 0.96, H * 0.5], [R - 0.006, 0.002], [R, 0]], [0, -drop, 0], { seg: 44 });
    q.add(m.iron, torus(0.014, 0.0035, 18, 6), { at: [0, -drop + H + 0.016, 0] });
    q.add(m.iron, limbs([R * 0.92, -drop + H * 0.72, 0], [R * 0.92 + 0.1 + s * 0.02, -drop + H * 0.72 + 0.03, 0.05], 0.007)); // its handle
    for (let y = -drop + H + 0.045, j = 0; y < -0.02; y += 0.034, j++) q.add(m.oldbrass, torus(0.013, 0.0028, 10, 4), { at: [0, y, 0], rot: [0, j % 2 ? Math.PI / 2 : 0, 0], scale: [0.7, 1.55, 1], cast: false });
    g.add(q.build()); root.add(g);
    return { g, x, rim, r: R, h: H };
  });

  // the larder
  const { x, y, w, h } = LARDER, z = -D / 2;
  k.add(m.stone, frame(w, h, [[0, -0.02], [0, 0.03], [0.012, 0.04], [0.08, 0.04], [0.09, 0.03], [0.09, 0]]), { at: [x, y, z] });
  // inside: drawn shallow, a shelf and a hook
  const inside = new Kit(); const deep = 0.3; inside.box(m.birch, [w, h, 0.01], [x, y, z - deep], { bevel: 0 }); for (const s of [-1, 1]) { inside.box(m.birch, [0.01, h, deep], [x + s * (w / 2 + 0.002), y, z - deep / 2], { bevel: 0 }); inside.box(m.birch, [w, 0.01, deep], [x, y + s * (h / 2 + 0.002), z - deep / 2], { bevel: 0 }); } for (const sy of [-0.13, 0.17]) inside.box(m.birch, [w - 0.01, 0.02, deep - 0.06], [x, y + sy, z - deep / 2 - 0.02]); for (const [ox, c, r] of [[-0.24, 0x7a3a24, 0.05], [-0.12, 0x4a5a6a, 0.042], [0.24, 0x8a7a4a, 0.046]]) inside.lathe(m.plain(c, 0.3), [[0, 0], [r * 0.6, 0], null, [r * 0.62, 0.004], [r * 0.6, 0.09], [r * 0.4, 0.1], [r * 0.45, 0.112], [0, 0.114]], [x + ox, y - 0.12, z - 0.15], { seg: 22 });
  for (const [ox, oy, r, c] of [[-0.22, 0.18, 0.055, 0x6a7a5a], [-0.06, 0.18, 0.045, 0x9a8a5a], [0.1, 0.18, 0.055, 0x5a3a30], [0.24, 0.18, 0.04, 0x4a6a70], [-0.2, -0.43, 0.075, 0x8a6a48], [0.02, -0.43, 0.09, 0x6a5a48], [0.23, -0.43, 0.065, 0x9a9078]]) inside.lathe(m.plain(c, 0.5), [[0, 0], [r * 0.75, 0], [r, r * 0.6], [r * 0.95, r * 1.5], [r * 0.55, r * 2], [r * 0.6, r * 2.2], [0, r * 2.2]], [x + ox, y + oy, z - 0.16], { seg: 24 });
  const store = inside.build(); root.add(store);
  const pepper = pepperModel(m); pepper.scale.setScalar(2.1); pepper.position.set(x + 0.06, y - 0.03, z - 0.1); root.add(pepper);
  const door = new THREE.Group(); door.position.set(x + w / 2 - 0.005, y, z + 0.034);
  const q = new Kit(), iron = m.plain(0x23302e, 0.45, 0.55);
  q.in([-w / 2 + 0.005, 0, 0], [0, 0, 0], () => {
    q.box(iron, [w - 0.012, h - 0.012, 0.03], [0, 0, 0], { bevel: 0.006 }); for (const s of [-1, 1]) { q.box(iron, [w - 0.03, 0.05, 0.01], [0, s * (h / 2 - 0.045), 0.018]); for (let i = 0; i < 6; i++) q.add(m.oldbrass, ball(0.009, 10), { at: [-w / 2 + 0.06 + i * (w - 0.12) / 5, s * (h / 2 - 0.045), 0.024], scale: [1, 1, 0.5] }); }
    // the ear
    q.lathe(m.brass, [[0.012, 0], [0.016, 0.012], [0.03, 0.028], [0.06, 0.045], [0.085, 0.052], [0.087, 0.049], [0.06, 0.04], [0.03, 0.022], [0.01, 0.004]], [0, 0.22, 0.016], { rot: [Math.PI / 2, 0, 0], seg: 44 }); q.add(m.black, new THREE.CircleGeometry(0.014, 20), { at: [0, 0.22, 0.0225] });
    // seven holes for what it has heard
    q.box(m.brass, [w - 0.08, 0.1, 0.008], [0, -0.265, 0.018], { bevel: 0.003 });
  });
  for (const s of [-1, 1]) q.add(m.brass, cyl(0.011, 0.12, 14), { at: [0, s * 0.3, 0.016] });
  door.add(q.build());
  const step = (w - 0.14) / 6, spot = (i: number) => -w / 2 + 0.005 - (w - 0.14) / 2 + i * step;
  const call = card(canvasTexture(1000, 330, (c, a, b) => {
    c.fillStyle = '#e6e1ca'; c.fillRect(0, 0, a, b); c.strokeStyle = '#1c4a40'; c.lineWidth = 9; c.strokeRect(12, 12, a - 24, b - 24); write(c, ['The Supper Call'], a / 2, 62, 58, { color: '#1c4a40' });
    CALL.forEach((s, i) => { const cx = a / 2 + (i - 3) * (step / (w - 0.06)) * a, r = [21, 36, 52][s], cy = 232; c.fillStyle = '#b0623a'; c.strokeStyle = '#3a1c0c'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - r * 1.05, cy + r * 0.62); c.lineTo(cx - r * 0.95, cy - r * 0.45); c.quadraticCurveTo(cx - r * 0.85, cy - r * 0.85, cx - r * 0.4, cy - r * 0.85); c.lineTo(cx + r * 0.4, cy - r * 0.85); c.quadraticCurveTo(cx + r * 0.85, cy - r * 0.85, cx + r * 0.95, cy - r * 0.45); c.lineTo(cx + r * 1.05, cy + r * 0.62); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(cx, cy - r * 0.85 - 8, 7, 0, 7); c.stroke(); });
  }), w - 0.06, 0.21, { rough: 0.25 }); call.position.set(-w / 2 + 0.005, -0.03, 0.0235); door.add(call);
  // small copper buttons that come up in the holes, in the three sizes
  const notes = CALL.map((_, i) => [0, 1, 2].map((s) => { const r = [0.0095, 0.0165, 0.024][s]; const g = piece(m.copper, cyl(r, 0.012, 26), { rot: [Math.PI / 2, 0, 0] }); g.position.set(spot(i), -0.265, 0.026); g.visible = false; door.add(g); return g; }));
  const pits = new Kit(); CALL.forEach((_, i) => pits.add(m.black, new THREE.CircleGeometry(0.028, 28), { at: [spot(i), -0.265, 0.0225], cast: false })); door.add(pits.build());
  root.add(door, k.build());
  const chains = pulls(m, [PANSAT.x - 0.24, 1.68, z], [LARDER.x + 0.56, 1.68, z], 0); root.add(chains.root);
  void FELL; void slab; void sph; void carve;
  return { root, pans, door, notes, pepper, store, chains };
}
/** a bell pepper that is, on closer inspection, a pepper and a bell; about 9 cm high */
export function pepperModel(m: Mats) {
  const k = new Kit(), red = m.plain(0xa82a14, 0.22), green = m.plain(0x3c6a2a, 0.5);
  const lobes = (x: number, y: number, z: number) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), t = (y + 0.03) / 0.062, w = (0.0305 - 0.009 * (1 - Math.min(1, Math.max(0, t))) ) * (1 + 0.09 * Math.abs(Math.cos(a * 1.5)) - 0.03); const d = Math.hypot(Math.max(r - w + 0.012, 0), Math.max(Math.abs(y - 0.001) - 0.021, 0)) - 0.012; return d + Math.max(0, 0.006 - r * 0.6) * (y > 0.02 ? 1 : 0); };
  k.add(red, sculpt(lobes, [-0.045, -0.045, -0.045], [0.045, 0.045, 0.045], 0.0028));
  k.add(green, tube([[0, 0.028, 0], [0.002, 0.038, 0], [0.008, 0.047, 0.002]], 0.0042, 14, 8)); for (let i = 0; i < 5; i++) k.add(green, ball(0.008, 10), { at: [Math.cos(i * 1.257) * 0.008, 0.0325, Math.sin(i * 1.257) * 0.008], scale: [1, 0.35, 1] });
  k.add(m.brass, torus(0.0215, 0.0022, 36, 7), { at: [0, -0.0325, 0], rot: [Math.PI / 2, 0, 0] }); k.add(m.brass, limbs([0, -0.03, 0], [0, -0.041, 0], 0.0016)); k.add(m.brass, ball(0.0045, 12), { at: [0, -0.043, 0] });
  return k.build();
}
export type Profile = P2[];
