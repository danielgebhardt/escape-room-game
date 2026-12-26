/** What stands and hangs in the hall: the key case, the bracket, the pot, the sampler, the balloon with its reel, the barometer, the tube, the doors, the lanterns, the bench. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, TYPE, write } from '../../gfx/draw.ts';
import { Flame, halo } from '../../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, piece, slab, strip, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { PAIRS, WEATHERS } from '../../puzzles/weather.ts';
import { buildEmber } from '../../room/cabinet.ts';
import { iceMat, moldModel, pullModel, verdigris } from '../../things/hall.ts';
import { keyShape } from '../../things/keys.ts';
import { ARCH, BENCH, BRACKET, CASE, DOORS, GLASS, PIPE, POT, REEL, SAMPLER, STAND } from './plan.ts';
import { wall } from './shell.ts';
import { sign } from './windows.ts';

const enamel = (lines: string[], w: number, h: number, o: { ink?: string; ground?: string; size?: number; italic?: number } = {}) => card(canvasTexture(Math.round(w * 2400), Math.round(h * 2400), (c, a, b) => {
  c.fillStyle = o.ground ?? '#efe6cf'; c.fillRect(0, 0, a, b); c.strokeStyle = o.ink ?? '#26343c'; c.lineWidth = Math.max(3, b * 0.03); c.strokeRect(b * 0.05, b * 0.05, a - b * 0.1, b * 0.9);
  const n = lines.length, s = o.size ?? (b * 0.62) / n; lines.forEach((l, i) => write(c, [l], a / 2, b / 2 + (i - (n - 1) / 2) * s * 1.12 + 2, s, { color: o.ink ?? '#26343c', italic: o.italic !== undefined && i >= o.italic, max: a - b * 0.24 }));
}), w, h, { rough: 0.3 });

/** the case by the door, with a hook for every key */
function keyCase(m: Mats) {
  const g = new THREE.Group(), k = new Kit(), w = 0.66, h = 0.44; g.position.set(...CASE); g.rotation.y = -Math.PI / 2;
  k.box(m.velvet, [w, h, 0.01], [0, 0, 0.01], { bevel: 0 });
  k.add(m.mahogany, frame(w - 0.02, h - 0.02, [[0, 0.0], [0, 0.08], [0.012, 0.09], [0.03, 0.09], [0.04, 0.075], [0.045, 0]]), { at: [0, 0, 0] });
  k.add(m.mahogany, strip(w + 0.14, [[0, 0], [0.005, 0.1], [0.02, 0.115], [0.035, 0.115], [0.04, 0]]), { at: [0, h / 2 + 0.03, 0] });
  const names = [['Kitchen', '(lost; see mold)'], ['Conservatory', '(sent up by air)'], ['Model Room', '(out of the window)'], ['Nursery', '(not yet)'], ['Winding Room', '(she has it)']];
  const hooks: V3[] = names.map((_, i) => [(i - 2) * 0.122, 0.085, 0.02]);
  names.forEach((n, i) => {
    const [x, y] = hooks[i]; k.add(m.brass, tube([[x, y, 0.012], [x, y - 0.004, 0.036], [x, y + 0.008, 0.044]], 0.0028, 14, 7)); k.lathe(m.brass, [[0, 0], [0.009, 0], [0.007, 0.004], [0, 0.005]], [x, y, 0.014], { rot: [Math.PI / 2, 0, 0], seg: 18 });
    const c = enamel(n, 0.112, 0.046, { italic: 1, size: 34 }); c.position.set(x, -0.135, 0.018); g.add(c);
    // the shape a key left in the velvet
    if (i === 3) { const s = keyShape(m.plain(0x3a0c14, 1), [[0, 0.012], [0.01, 0.009]]); s.scale.set(1, 1, 0.05); s.position.set(x, 0.035, 0.0155); g.add(s); }
  });
  g.add(k.build());
  const mold = moldModel(m, 'empty'); mold.position.set(hooks[0][0], 0.004, 0.036); mold.rotation.x = -0.05; g.add(mold);
  return { g, mold };
}
/** a ring on the wall for a bottle with a fire in it */
function bracket(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...BRACKET); g.rotation.y = Math.PI / 2;
  k.lathe(m.iron, [[0, 0], [0.05, 0], [0.05, 0.006], [0.03, 0.012], [0.012, 0.02], [0, 0.022]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 30 });
  k.add(m.iron, tube([[0, 0, 0.01], [0, -0.03, 0.08], [0, -0.02, 0.14], [0, 0.012, 0.165]], 0.0075, 30, 8)); k.add(m.iron, tube([[0, -0.05, 0.012], [0, -0.075, 0.05], [0, -0.05, 0.085], [0, -0.028, 0.08]], 0.005, 24, 7));
  k.add(m.brass, torus(0.027, 0.0035, 34, 8), { at: [0, 0.03, 0.165], rot: [Math.PI / 2, 0, 0] }); k.add(m.brass, cyl(0.026, 0.004, 28), { at: [0, 0.012, 0.165] });
  for (let i = 0; i < 3; i++) k.add(m.brass, limbs([Math.cos(i * 2.094) * 0.027, 0.012, 0.165 + Math.sin(i * 2.094) * 0.027], [Math.cos(i * 2.094) * 0.027, 0.03, 0.165 + Math.sin(i * 2.094) * 0.027], 0.002));
  g.add(k.build());
  const ember = buildEmber(m); ember.position.set(0, 0.014, 0.165); g.add(ember);
  ember.scale.setScalar(1.35); const glow = halo([0, 0.02, 0], 0.5, 0xff8030, 0.35); glow.material.depthTest = false; ember.add(glow);
  const s = enamel(['CLOAKROOM', 'Kindly leave wet umbrellas', 'and open flames at the door.'], 0.42, 0.18, { italic: 1, size: 88 }); s.position.set(0, 0.3, 0.012); g.add(s);
  g.add(piece(m.walnut, frame(0.42, 0.18, [[-0.004, 0.012], [0, 0.02], [0.012, 0.022], [0.018, 0]]), { at: [0, 0.3, 0] }));
  // umbrellas underneath, open and shut, none of them dry
  const u = new Kit(); u.lathe(m.oldbrass, [[0, 0], [0.13, 0], null, [0.13, 0.02], [0.115, 0.03], [0.11, 0.44], [0.125, 0.46], [0.13, 0.475], [0.12, 0.47], [0.1, 0.44], [0.1, 0.05], [0, 0.04]], [0, -BRACKET[1], 0.2]);
  for (const [dx, dz, a, b, c] of [[0.03, 0.03, 0.1, -0.1, 0x20304a], [-0.05, 0.0, -0.05, 0.14, 0x4a2a14], [0.02, -0.05, 0.12, 0.05, 0x26382c]] as const) u.in([dx, -BRACKET[1] + 0.06, 0.2 + dz], [a, c % 7, b], () => { u.lathe(m.plain(c, 0.45), [[0.002, 0], [0.012, 0.05], [0.028, 0.3], [0.024, 0.52], [0.008, 0.6]], [0, 0, 0], { seg: 9 }); u.add(m.mahogany, cyl(0.007, 0.28, 10), { at: [0, 0.7, 0] }); u.add(m.mahogany, torus(0.03, 0.0075, 20, 8, Math.PI), { at: [0.03, 0.84, 0] }); });
  g.add(u.build());
  return { g, ember, glow };
}
/** the pot where a rainbow comes down */
function pot(m: Mats) {
  const g = new THREE.Group(); g.position.set(...POT);
  const china = new THREE.MeshPhysicalMaterial({ map: canvasTexture(1024, 256, (c, a, b) => { c.fillStyle = '#e9e6da'; c.fillRect(0, 0, a, b); c.strokeStyle = c.fillStyle = '#33507c'; for (let i = 0; i < 8; i++) { c.save(); c.translate(i * 128 + 64, 128); for (let q = 0; q < 6; q++) { c.rotate(Math.PI / 3); c.beginPath(); c.ellipse(0, -20, 9, 18, 0, 0, 7); c.fill(); } c.lineWidth = 3; c.beginPath(); c.moveTo(-60, 40); c.quadraticCurveTo(0, 76, 60, 40); c.stroke(); c.restore(); } c.fillRect(0, 14, a, 8); c.fillRect(0, 234, a, 8); }), roughness: 0.18, clearcoat: 0.7, clearcoatRoughness: 0.08 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(([[0.07, 0], [0.085, 0.005], [0.08, 0.014], [0.105, 0.05], [0.125, 0.1], [0.12, 0.15], [0.108, 0.176], [0.135, 0.196], [0.138, 0.2], [0.13, 0.198], [0.1, 0.176], [0.113, 0.14], [0.115, 0.1], [0.095, 0.05], [0.06, 0.022], [0, 0.018]] as P2[]).map(([x, y]) => new THREE.Vector2(x, y)), 56), china); body.castShadow = body.receiveShadow = true; g.add(body);
  const k = new Kit(); k.add(m.plain(0xe4e1d4, 0.2), tube([[0.122, 0.15, 0], [0.18, 0.155, 0], [0.19, 0.1, 0], [0.15, 0.055, 0], [0.104, 0.052, 0]], 0.011, 34, 10)); g.add(k.build());
  g.rotation.y = 2.5;
  const pull = pullModel(m); pull.position.set(0.0, 0.075, 0); pull.rotation.set(0.9, 0.2, 0.7); pull.scale.setScalar(1.9); g.add(pull);
  const glow = halo([0, 0.2, 0], 0.7, 0xffe0b0, 0); g.add(glow);
  // in cross-stitch, above it
  const s = card(canvasTexture(520, 660, (c, a, b) => {
    c.fillStyle = '#d9cfb2'; c.fillRect(0, 0, a, b); const X = (x: number, y: number, f: string) => { c.strokeStyle = f; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3); c.moveTo(x + 3, y - 3); c.lineTo(x - 3, y + 3); c.stroke(); };
    for (let i = 0; i < 62; i++) for (const y of [22, 30, b - 30, b - 22]) X(16 + i * 8, y, (i + y) % 3 ? '#8a3a30' : '#3a5a44'); for (let j = 0; j < 78; j++) for (const x of [16, 24, a - 24, a - 16]) X(x, 22 + j * 8, (j + x) % 3 ? '#8a3a30' : '#3a5a44');
    // a bow over a small pot
    const R = ['#a83a34', '#c8702c', '#c8a83c', '#4c7c48', '#3a5a94', '#6a4480']; for (let q = 0; q < 6; q++) for (let i = 0; i <= 70; i++) { const t = (i / 70) * Math.PI, r = 172 - q * 9; X(Math.round((a / 2 + Math.cos(t) * r) / 7) * 7, Math.round((270 - Math.sin(t) * r * 0.86) / 7) * 7, R[q]); }
    for (let j = 0; j < 7; j++) for (let i = -6 + (j > 4 ? 1 : 0); i <= 6 - (j > 4 ? 1 : 0); i++) X(402 + i * 7, 278 + j * 7, j === 0 ? '#33507c' : '#7c8fb0');
    write(c, ['Where Sun and Rain', 'agree to meet,', 'there is a Trifle', 'at thy feet.'], a / 2, 446, 47, { color: '#4a2620', max: a - 80 }); write(c, ['O. V., aged 9'], a / 2, 590, 30, { italic: true, color: '#3a5a44' });
  }), 0.245, 0.31, { rough: 1 });
  s.position.set(...SAMPLER); s.position.x -= 0.02; s.rotation.y = -Math.PI / 2;
  const f = piece(m.oak, frame(0.245, 0.31, [[-0.004, 0.016], [0, 0.026], [0.012, 0.028], [0.022, 0.016], [0.026, 0]]), { at: SAMPLER, rot: [0, -Math.PI / 2, 0] });
  return { g, pull, glow, sampler: [s, f] };
}
/** the toy balloon, its basket and its hook; `y = 0` is the middle of the bag */
function balloon(m: Mats) {
  const g = new THREE.Group(), R = 0.2, w = 1024, silk = canvasTexture(w, 512, (c, a, b) => {
    const col = ['#8c2f2a', '#d8c79a', '#2f4a5c', '#d8c79a']; for (let i = 0; i < 16; i++) { c.fillStyle = col[i % 4]; c.fillRect((i * a) / 16, 0, a / 16 + 1, b); c.fillStyle = 'rgba(20,10,5,.35)'; c.fillRect((i * a) / 16 - 1, 0, 3, b); }
    c.fillStyle = '#b08a48'; c.fillRect(0, b * 0.44, a, 8); c.fillRect(0, b * 0.62, a, 8); c.fillStyle = '#26343c'; c.fillRect(0, b * 0.46, a, b * 0.155); for (let i = 0; i < 4; i++) write(c, ['UP'], a * (i * 0.25 + 0.125), b * 0.542, 62, { font: FELL, color: '#e0c88c' });
  });
  const bag = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 30 }, (_, i) => { const t = i / 29, a = t * Math.PI; return new THREE.Vector2(i === 29 ? 0 : i ? R * Math.pow(Math.sin(a), 0.9) * (0.82 + 0.18 * Math.min(1, t * 2.2)) + (i < 4 ? 0.025 : 0) : 0.045, -R * 1.18 * Math.cos(a)); }), 48), new THREE.MeshPhysicalMaterial({ map: silk, roughness: 0.6, sheen: 0.8, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xc0a080) }));
  bag.castShadow = true; g.add(bag);
  const k = new Kit(), rope = m.plain(0x9a7f55, 0.95), y = -0.42;
  for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 0.12; k.add(rope, limbs([Math.cos(a) * r, -0.17, Math.sin(a) * r], [Math.cos(a) * 0.045, y + 0.035, Math.sin(a) * 0.045], 0.0016, 0.0016, 5)); }
  k.lathe(m.plain(0x8a6236, 0.9), [[0, 0], [0.038, 0], [0.046, 0.05], [0.05, 0.054], [0.047, 0.058], [0.042, 0.05], [0.035, 0.008], [0, 0.006]], [0, y - 0.02, 0], { seg: 18 }); for (let i = 0; i < 3; i++) k.add(m.plain(0x6a4622, 0.9), torus(0.04 + i * 0.0025, 0.0022, 24, 5), { at: [0, y - 0.01 + i * 0.016, 0], rot: [Math.PI / 2, 0, 0] });
  k.add(rope, cyl(0.0016, 0.07, 5), { at: [0, y - 0.055, 0] }); k.add(m.brass, tube([[0, y - 0.085, 0], [0, y - 0.115, 0.004], [0, y - 0.135, 0.018], [0, y - 0.128, 0.034], [0, y - 0.112, 0.037]], 0.0032, 26, 8)); k.lathe(m.brass, [[0, -0.008], [0.008, 0], [0.0045, 0.012], [0, 0.014]], [0, y - 0.092, 0]);
  g.add(k.build());
  const key = greenKey(m); key.position.set(0, y - 0.15, 0.02); g.add(key);
  return { g, key };
}
function greenKey(m: Mats): THREE.Group { const g = new THREE.Group(), s = keyShape(verdigris(), [[0, 0.011], [0.0095, 0.011]], { bow: 3, ring: 0.015 }); s.position.y = -0.05; g.add(s); g.scale.setScalar(1.5); void m; return g; }
/** the reel that holds the balloon's line; its cradle on top */
function reel(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...REEL);
  k.lathe(m.mahogany, [[0, 0], [0.15, 0], null, [0.15, 0.02], [0.13, 0.035], [0.05, 0.06], [0.032, 0.12], [0.045, 0.22], [0.03, 0.36], [0.026, 0.56], [0.05, 0.6], [0.09, 0.625], null, [0.09, 0.65], [0, 0.65]], [0, 0, 0], { seg: 36 });
  for (const s of [-1, 1]) k.box(m.brass, [0.008, 0.13, 0.05], [s * 0.07, 0.71, 0], { bevel: 0.002 });
  for (let i = 0; i < 6; i++) k.add(m.brass, tube([[Math.cos(i * 1.047 + 0.5) * 0.07, 0.65, Math.sin(i * 1.047 + 0.5) * 0.07], [Math.cos(i * 1.047 + 0.5) * 0.125, 0.75, Math.sin(i * 1.047 + 0.5) * 0.125], [Math.cos(i * 1.047 + 0.5) * 0.09, 0.93, Math.sin(i * 1.047 + 0.5) * 0.09]], 0.003, 18, 6)); k.add(m.brass, torus(0.09, 0.0035, 44, 8), { at: [0, 0.93, 0], rot: [Math.PI / 2, 0, 0] });
  g.add(k.build());
  const drum = new THREE.Group(), d = new Kit(); drum.position.set(0, 0.74, 0);
  d.add(m.plain(0xb7a680, 0.9), cyl(0.034, 0.11, 24), { rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) d.add(m.brass, cyl(0.045, 0.006, 30), { at: [s * 0.056, 0, 0], rot: [0, 0, Math.PI / 2] }); d.add(m.brass, cyl(0.006, 0.2, 12), { at: [0.02, 0, 0], rot: [0, 0, Math.PI / 2] }); d.box(m.brass, [0.006, 0.075, 0.012], [0.12, 0.03, 0]); d.add(m.ebony, cyl(0.009, 0.035, 14), { at: [0.14, 0.06, 0], rot: [0, 0, Math.PI / 2] });
  drum.add(d.build()); g.add(drum);
  const s = enamel(['WINDS IT HOME'], 0.12, 0.026, { size: 42 }); s.position.set(0, 0.637, 0.0915); g.add(s);
  return { g, drum };
}
/** the landing: a little iron stand, and the key that was sent up */
function stand(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...STAND);
  k.lathe(m.iron, [[0, 0], [0.13, 0], [0.13, 0.012], [0.03, 0.03], [0.012, 0.06], [0.01, 0.8], [0.018, 0.82], [0.01, 0.84], [0.009, 1.06], [0, 1.065]], [0, 0, -0.1], { seg: 24 });
  k.add(m.iron, tube([[0, 1.05, -0.1], [0, 1.1, -0.07], [0, 1.09, 0.0], [0, 1.045, 0.01], [0, 1.03, 0.024], [0, 1.042, 0.034]], 0.0045, 26, 8));
  g.add(k.build());
  const key = greenKey(m); key.position.set(0, 1.012, 0.022); g.add(key);
  const s = enamel(['PARCELS', 'by air only'], 0.15, 0.07, { italic: 1, size: 60 }); s.position.set(0, 0.8, -0.082); g.add(s);
  return { g, key };
}
/** fifteen marks round a dial, one for every pair of weathers */
function barometer(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...GLASS); g.rotation.y = Math.PI;
  const outline = new THREE.Shape(); outline.moveTo(0, -0.36); outline.bezierCurveTo(0.09, -0.36, 0.09, -0.27, 0.085, -0.24); outline.absarc(0, 0, 0.215, -1.2, 1.2, false); outline.bezierCurveTo(0.05, 0.28, 0.07, 0.42, 0.035, 0.5); outline.lineTo(-0.035, 0.5); outline.bezierCurveTo(-0.07, 0.42, -0.05, 0.28, -0.078, 0.2); outline.absarc(0, 0, 0.215, Math.PI - 1.2, Math.PI + 1.2, false); outline.bezierCurveTo(-0.09, -0.27, -0.09, -0.36, 0, -0.36);
  k.add(m.mahogany, slab(outline, 0.035, 0.008, 26, 'y')); k.add(m.brass, torus(0.185, 0.009, 60, 10), { at: [0, 0, 0.036] }); k.lathe(m.brass, [[0, 0], [0.02, 0.01], [0.012, 0.025], [0.02, 0.04], [0, 0.065]], [0, 0.5, 0.018]);
  g.add(k.build());
  const dial = card(canvasTexture(900, 900, (c, a) => {
    const o = a / 2; c.fillStyle = '#ece2c6'; c.fillRect(0, 0, a, a); c.save(); c.translate(o, o);
    PAIRS.forEach((p, i) => { const an = (i / 15) * Math.PI * 2 - Math.PI / 2, two = p.split('+') as (typeof WEATHERS)[number][]; two.forEach((w, j) => { const r = j ? 262 : 330; c.drawImage(sign(w, 96), Math.cos(an) * r - 30, Math.sin(an) * r - 30, 60, 60); }); c.strokeStyle = 'rgba(40,30,20,.35)'; c.lineWidth = 2; const b = an + Math.PI / 15; c.beginPath(); c.moveTo(Math.cos(b) * 215, Math.sin(b) * 215); c.lineTo(Math.cos(b) * 445, Math.sin(b) * 445); c.stroke(); });
    c.restore(); write(c, ['Weathers Met'], o, o + 70, 58, { color: '#2a1c10' }); write(c, ['two by two'], o, o + 116, 36, { italic: true, color: '#2a1c10' });
  }), 0.36, 0.36, { rough: 0.5 });
  dial.geometry = new THREE.CircleGeometry(0.18, 60); dial.position.z = 0.037; g.add(dial);
  const lamps = PAIRS.map((_, i) => { const a = Math.PI / 2 - (i / 15) * Math.PI * 2, q = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 14, 10), new THREE.MeshStandardMaterial({ color: 0x6a5a34, roughness: 0.25, emissive: 0xffa030, emissiveIntensity: 0 })); q.position.set(Math.cos(a) * 0.167, Math.sin(a) * 0.167, 0.041); g.add(q); return q; });
  const needle = new THREE.Group(), n = new Kit(); n.box(m.black, [0.005, 0.1, 0.0016], [0, 0.036, 0], { bevel: 0.0005 }); n.add(m.brass, cyl(0.011, 0.006, 20), { rot: [Math.PI / 2, 0, 0] }); needle.add(n.build()); needle.position.z = 0.044; g.add(needle);
  // what it hands over once all of them have met: a slip that comes out below, from behind the wood
  const slip = card(canvasTexture(300, 360, (c, a, h) => { paperGround(c, a, h); c.fillStyle = '#2a1c10'; write(c, ['All', 'fifteen'], a / 2, h - 130, 62, { italic: true, color: '#3a2414' }); }), 0.1, 0.12, { rough: 0.9 }); slip.rotation.z = 0.05; g.add(slip);
  const slide = (k: number) => { slip.visible = k > 0; slip.position.set(0, -0.28 - 0.115 * k, 0.007 + 0.006 * k); }; slide(0);
  return { g, lamps, needle, slide };
}
/** the pneumatic tube, and the basket its mail drops into */
function post(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...PIPE); g.rotation.y = Math.PI;
  k.add(m.brass, cyl(0.055, 1.9, 28), { at: [0, 1.28, 0.07] }); for (const y of [0.36, 1.0, 1.7]) k.add(m.brass, torus(0.057, 0.008, 34, 8), { at: [0, y, 0.07], rot: [Math.PI / 2, 0, 0] });
  k.lathe(m.brass, [[0.05, 0], [0.075, -0.05], [0.082, -0.055], [0.084, -0.05], [0.06, 0.01]].reverse() as P2[], [0, 0.34, 0.07]);
  k.box(m.walnut, [0.36, 0.022, 0.24], [0, -0.13, 0.12]); for (const x of [-0.14, 0.14]) k.box(m.walnut, [0.03, 0.14, 0.16], [x, -0.2, 0.08]);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.add(m.oldbrass, limbs([Math.cos(a) * 0.1, -0.117, 0.12 + Math.sin(a) * 0.07], [Math.cos(a) * 0.14, -0.02, 0.12 + Math.sin(a) * 0.1], 0.0018, 0.0018, 5)); } for (const [y, s] of [[-0.02, 1], [-0.07, 0.86]]) k.add(m.oldbrass, torus(0.14 * s, 0.003, 44, 6), { at: [0, y, 0.12], rot: [Math.PI / 2, 0, 0], scale: [1, 0.72, 1] });
  g.add(k.build());
  const s = enamel(['MAIL', 'It finds you.'], 0.17, 0.08, { italic: 1, size: 72 }); s.position.set(0, 0.15, 0.012); g.add(s);
  const can = new THREE.Group(), c = new Kit(); c.add(m.copper, cyl(0.03, 0.15, 24), { rot: [0, 0, Math.PI / 2] }); for (const x of [-0.07, 0.07]) c.add(m.leather, cyl(0.034, 0.018, 24), { at: [x, 0, 0], rot: [0, 0, Math.PI / 2] }); can.add(c.build());
  const l = card(canvasTexture(160, 60, (x, a, b) => { paperGround(x, a, b); x.font = `26px ${TYPE}`; x.fillStyle = '#2a1c10'; x.textAlign = 'center'; x.fillText('THE APPRAISER', a / 2, 38, 146); }), 0.08, 0.03); l.position.set(0, 0.005, 0.0312); can.add(l); can.position.set(0.01, -0.075, 0.13); can.rotation.set(-0.35, 0.3, 0.12); g.add(can);
  return { g, can };
}
/** what little you see through an open door: light from somewhere below or above */
const beyond = (w: number, h: number, dark: string, light: string) => {
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTexture(128, 256, (x, a, b) => { const g = x.createRadialGradient(a * 0.6, b * 0.85, 4, a * 0.6, b * 0.85, b * 0.9); g.addColorStop(0, light); g.addColorStop(0.45, dark); g.addColorStop(1, '#020303'); x.fillStyle = g; x.fillRect(0, 0, a, b); }) }));
  c.position.set(0, h / 2, -1); return c;
};
/** the three doors of this floor */
function doors(m: Mats) {
  // the kitchen: low, thick, oak and iron, and cold to the touch
  const K = DOORS.kitchen, a = wall(K.side), kitchen = new THREE.Group(); kitchen.position.set(a.at[0], 0, K.z); kitchen.rotation.set(...a.rot);
  const c = new Kit(); c.add(m.stone, frame(K.w, K.h * 2, [[0, -0.16], [0, 0.03], [0.016, 0.046], [0.1, 0.046], [0.116, 0.03], [0.118, 0]], true), { at: [0, 0, 0] }); c.box(m.stone, [K.w, 0.03, 0.2], [0, 0.012, -0.04], { bevel: 0.006 }); kitchen.add(c.build());
  kitchen.add(beyond(1.9, 2.6, '#0c2a30', '#4a9a98'));
  const kleaf = new THREE.Group(), d = new Kit(); kleaf.position.set(-K.w / 2, 0, -0.05);
  d.in([K.w / 2, 0, 0], [0, 0, 0], () => {
    for (let i = 0; i < 5; i++) d.box(m.oak, [K.w / 5 - 0.004, K.h - 0.02, 0.05], [-K.w / 2 + (i + 0.5) * (K.w / 5), K.h / 2, 0], { bevel: 0.007, grain: 'y' });
    for (const y of [0.32, 1.48]) { d.box(m.iron, [K.w - 0.12, 0.06, 0.01], [-0.05, y, 0.03], { bevel: 0.003 }); for (let i = 0; i < 6; i++) d.add(m.iron, ball(0.011, 10), { at: [-0.36 + i * 0.125, y, 0.036], scale: [1, 1, 0.6] }); }
    d.box(m.oldbrass, [0.15, 0.2, 0.03], [0.32, 0.94, 0.036], { bevel: 0.006 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) d.add(m.iron, ball(0.007, 8), { at: [0.32 + a * 0.062, 0.94 + b * 0.086, 0.052], scale: [1, 1, 0.5] }); d.add(m.black, cyl(0.013, 0.003, 18), { at: [0.32, 0.955, 0.0515], rot: [Math.PI / 2, 0, 0] }); d.box(m.black, [0.009, 0.04, 0.003], [0.32, 0.93, 0.0515], { bevel: 0 }); d.add(m.iron, torus(0.045, 0.007, 30, 8), { at: [0.2, 0.94, 0.045] });
  });
  kleaf.add(d.build());
  const rime = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.42), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.5, emissive: 0x506070, emissiveIntensity: 0.35, map: canvasTexture(360, 420, (x, w, h) => {
    x.lineCap = 'round'; const R = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 64; i++) { const an = R(i) * 6.28, d = Math.pow(R(i + 200), 0.7), px = w / 2 + Math.cos(an) * d * w * 0.38, py = h / 2 + Math.sin(an) * d * h * 0.38, len = (1.15 - d) * 34 + 8; if (Math.hypot(px - w / 2, py - h / 2) < 62) continue; x.save(); x.translate(px, py); x.rotate(R(i + 400) * 6.28); x.strokeStyle = `rgba(226,240,255,${0.3 + (1 - d) * 0.5})`; for (let k = 0; k < 3; k++) { x.rotate(Math.PI / 1.5); x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, len); for (let q = 1; q < 5; q++) { x.moveTo(0, (len * q) / 5); x.lineTo(len * 0.17, (len * (q + 0.9)) / 5); x.moveTo(0, (len * q) / 5); x.lineTo(-len * 0.17, (len * (q + 0.9)) / 5); } x.stroke(); } x.restore(); }
  }) })); rime.position.set(K.w / 2 + 0.32, 0.94, 0.056); kleaf.add(rime);
  const icekey = keyShape(iceMat(), [[0, 0.015], [0.0075, 0.015], [0.0165, 0.009]]); icekey.rotation.set(Math.PI / 2, -Math.PI / 2, 0); icekey.position.set(K.w / 2 + 0.32, 0.953, 0.085); icekey.visible = false; kleaf.add(icekey);
  const kp = enamel(['KITCHEN', 'Mind the tide.'], 0.24, 0.1, { italic: 1, size: 96 }); kp.position.set(K.w / 2, 1.28, 0.028); kleaf.add(kp); kitchen.add(kleaf);
  // the conservatory: iron and glass, with leaves pressed against it
  const C = DOORS.conservatory, b = wall(C.side), cons = new THREE.Group(); cons.position.set(b.at[0], 0, C.z); cons.rotation.set(...b.rot);
  const e = new Kit(), green = m.plain(0x2f4638, 0.45, 0.3); e.add(green, frame(C.w, C.h * 2, [[0, -0.14], [0, 0.026], [0.02, 0.04], [0.05, 0.026], [0.09, 0.04], [0.11, 0.03], [0.115, 0]], true)); cons.add(e.build());
  const leafy = card(canvasTexture(512, 1100, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc08a'); g.addColorStop(0.5, '#4d7a4a'); g.addColorStop(1, '#16301e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const q = i / 150, px = ((i * 197) % 560) - 20, py = h - ((i * 331) % (h * 0.95)) * (0.5 + q * 0.5); x.save(); x.translate(px, py); x.rotate(((i * 77) % 63) / 10); x.fillStyle = `rgba(${10 + q * 20},${34 + q * 44 + ((i * 13) % 20)},${16 + q * 12},${0.35 + q * 0.5})`; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(30, -24, 60, -80, 0, -130 - (i % 5) * 16); x.bezierCurveTo(-60, -80, -30, -24, 0, 0); x.fill(); x.restore(); }
  }), C.w, C.h, { rough: 0.6 }); (leafy.material as THREE.MeshStandardMaterial).emissive.set(0xffffff); (leafy.material as THREE.MeshStandardMaterial).emissiveMap = (leafy.material as THREE.MeshStandardMaterial).map; (leafy.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5; leafy.position.set(0, C.h / 2, -0.13); cons.add(leafy);
  const cleaf = new THREE.Group(), f = new Kit(); cleaf.position.set(-C.w / 2, 0, -0.04);
  f.in([C.w / 2, 0, 0], [0, 0, 0], () => {
    for (const s of [-1, 1]) f.box(green, [0.06, C.h - 0.01, 0.034], [s * (C.w / 2 - 0.032), C.h / 2, 0], { bevel: 0.006 }); for (const y of [0.05, 0.62, C.h - 0.04]) f.box(green, [C.w - 0.02, y < 0.1 ? 0.1 : 0.06, 0.034], [0, y, 0], { bevel: 0.006 }); f.box(green, [C.w - 0.1, 0.5, 0.014], [0, 0.34, 0], { bevel: 0.003 }); f.add(green, frame(C.w - 0.3, 0.36, [[0, 0], [0.006, 0.01], [0.016, 0.01], [0.022, 0]]), { at: [0, 0.34, 0.007] });
    for (const x of [-0.15, 0.15]) f.box(green, [0.018, C.h - 0.7, 0.022], [x, (C.h + 0.62) / 2, 0], { bevel: 0.004 }); for (const y of [1.18, 1.74]) f.box(green, [C.w - 0.08, 0.018, 0.022], [0, y, 0], { bevel: 0.004 }); f.add(green, torus(0.15, 0.009, 40, 8), { at: [0, 1.74, 0] });
    f.box(m.brass, [0.075, 0.17, 0.012], [C.w / 2 - 0.045, 1.0, 0.022], { bevel: 0.004 }); f.add(m.black, cyl(0.009, 0.003, 16), { at: [C.w / 2 - 0.045, 0.985, 0.029], rot: [Math.PI / 2, 0, 0] }); f.box(m.black, [0.006, 0.026, 0.003], [C.w / 2 - 0.045, 0.967, 0.029], { bevel: 0 }); f.add(m.brass, limbs([C.w / 2 - 0.045, 1.045, 0.05], [C.w / 2 - 0.15, 1.045, 0.05], 0.007)); f.add(m.brass, cyl(0.007, 0.04, 12), { at: [C.w / 2 - 0.045, 1.045, 0.035], rot: [Math.PI / 2, 0, 0] });
  });
  cleaf.add(f.build());
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(C.w - 0.1, C.h - 0.7), new THREE.MeshPhysicalMaterial({ color: 0xb8d0b8, transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false })); pane.position.set(C.w / 2, (C.h + 0.62) / 2, 0.004); cleaf.add(pane);
  const gkey = greenKey(m); gkey.scale.setScalar(1); gkey.rotation.set(Math.PI / 2, -Math.PI / 2, 0); gkey.position.set(C.w - 0.045, 0.985, 0.112); gkey.visible = false; cleaf.add(gkey);
  const cp = enamel(['CONSERVATORY', 'Wipe your feet.'], 0.3, 0.09, { italic: 1, size: 84, ground: '#e4ead8', ink: '#24402c' }); cp.position.set(C.w / 2, 0.34, 0.017); cleaf.add(cp); cons.add(cleaf);
  // the model room: a whole door, fourteen centimetres high until something is done about it
  const M = DOORS.model, q = wall(M.side), model = new THREE.Group(); model.position.set(q.at[0] + 0.012, 0, M.z); model.rotation.set(...q.rot);
  const x = new Kit(); x.add(m.mahogany, frame(M.w, M.h * 2, [[0, -0.01], [0, 0.05], [0.012, 0.06], [0.05, 0.05], [0.1, 0.066], [0.12, 0.066], [0.128, 0]], true)); x.add(m.mahogany, strip(M.w + 0.38, [[0, 0], [0.006, 0.07], [0.03, 0.085], [0.07, 0.12], [0.085, 0.12], [0.09, 0]]), { at: [0, M.h + 0.125, 0] }); model.add(x.build());
  const attic = beyond(M.w, M.h, '#2a1606', '#d89850'); attic.position.set(0, M.h / 2, 0.006); model.add(attic);
  const mleaf = new THREE.Group(), l = new Kit(), wood = m.birch.clone(); wood.name = 'modeldoor'; wood.userData.tile = m.birch.userData.tile; mleaf.position.set(-M.w / 2, 0, 0.026);
  l.in([M.w / 2, 0, 0], [0, 0, 0], () => { l.box(wood, [M.w - 0.008, M.h - 0.008, 0.036], [0, M.h / 2, 0], { bevel: 0.004, grain: 'y' }); for (const s of [-1, 1]) for (const [y, h] of [[1.46, 0.86], [0.5, 0.62]]) l.add(wood, frame(0.24, h, [[0, 0.004], [0.01, 0.016], [0.022, 0.018], [0.03, 0.006], [0.036, 0]]), { at: [s * 0.2, y, 0.018] }); l.box(m.steel, [0.06, 0.16, 0.008], [0.34, 0.98, 0.021], { bevel: 0.002 }); l.add(m.black, cyl(0.008, 0.003, 16), { at: [0.34, 0.965, 0.026], rot: [Math.PI / 2, 0, 0] }); l.box(m.black, [0.0055, 0.024, 0.003], [0.34, 0.95, 0.026], { bevel: 0 }); l.lathe(m.steel, [[0, 0], [0.016, 0], [0.01, 0.01], [0.009, 0.022], [0.026, 0.036], [0.028, 0.05], [0.014, 0.062], [0, 0.064]], [0.34, 1.02, 0.024], { rot: [Math.PI / 2, 0, 0], seg: 28 }); });
  mleaf.add(l.build()); const mk = keyShape(m.steel, [[0, 0.007], [0.006, 0.014], [0.012, 0.007], [0.018, 0.012]]); mk.rotation.set(Math.PI / 2, -Math.PI / 2, 0); mk.position.set(M.w / 2 + 0.34, 0.965, 0.058); mk.visible = false; mleaf.add(mk);
  const mp = enamel(['MODEL ROOM', 'Yes, really.'], 0.3, 0.12, { italic: 1, size: 112 }); mp.position.set(M.w / 2, 1.62, 0.042); mleaf.add(mp); model.add(mleaf);
  return { kitchen, kleaf, icekey, rime, cons, cleaf, gkey, leafy, model, mleaf, mkey: mk, wood, attic };
}
/** a hanging lantern */
function lantern(m: Mats, z: number, y = 3.0) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(0, y, z);
  for (let i = 0; i < 6; i++) k.add(m.oldbrass, torus(0.01, 0.0024, 12, 6), { at: [0, 0.19 + i * 0.03, 0], rot: [0, i % 2 ? 1.57 : 0, 0], scale: [0.8, 1.6, 1] });
  k.lathe(m.brass, [[0, 0.18], [0.02, 0.17], [0.03, 0.14], [0.1, 0.1], [0.115, 0.095], null, [0.115, 0.085], [0, 0.085]], [0, 0, 0], { seg: 6 }); k.lathe(m.brass, [[0, -0.17], [0.012, -0.16], [0.02, -0.14], [0.09, -0.12], [0.1, -0.11], null, [0.1, -0.1], [0, -0.1]], [0, 0, 0], { seg: 6 });
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add(m.brass, limbs([Math.sin(a) * 0.092, -0.1, Math.cos(a) * 0.092], [Math.sin(a) * 0.106, 0.088, Math.cos(a) * 0.106], 0.004, 0.004, 6)); }
  k.lathe(m.wax, [[0, -0.1], [0.018, -0.1], [0.018, -0.03], [0.004, -0.026]], [0, 0, 0], { seg: 14 }); g.add(k.build());
  const f = new Flame([0, -0.03, 0], 0.045, 0.085); g.add(f, halo([0, 0.01, 0], 1.1, 0xffa850, 0.16)); g.traverse((o) => { o.castShadow = false; });
  return g;
}
/** the bench at the far end, and what is lined up under it */
function bench(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...BENCH); g.rotation.y = -Math.PI / 2;
  k.box(m.walnut, [1.1, 0.05, 0.36], [0, 0.46, 0]); k.box(m.redleather, [1.04, 0.05, 0.32], [0, 0.505, 0], { bevel: 0.022 }); for (const x of [-0.5, 0.5]) for (const z of [-0.14, 0.14]) k.lathe(m.walnut, [[0, 0], [0.018, 0], [0.024, 0.1], [0.014, 0.16], [0.026, 0.3], [0.03, 0.44], [0, 0.44]], [x, 0, z], { seg: 18 }); k.box(m.walnut, [1.0, 0.03, 0.03], [0, 0.14, -0.13]);
  // six pairs of overshoes, all one size
  const boot = (x: number, z: number, wear: number) => { const c = m.plain([0x26282c, 0x34302c, 0x433a32, 0x524538, 0x62523f, 0x726049][wear], 0.35 + wear * 0.09); k.add(c, ball(1, 18), { at: [x, 0.035, z + 0.05], scale: [0.032, 0.032, 0.062] }); k.add(c, ball(1, 18), { at: [x, 0.045, z - 0.035], scale: [0.03, 0.045, 0.045] }); k.add(c, cyl(0.027, 0.05, 20, 0.031), { at: [x, 0.085, z - 0.035] }); k.add(m.plain(0x0c0c0c, 0.9), box(0.05, 0.012, 0.19, 0.005), { at: [x, 0.006, z + 0.012] }); };
  for (let i = 0; i < 6; i++) { const x = -0.41 + i * 0.165; boot(x - 0.034, 0.05, 5 - i); boot(x + 0.034, 0.05, 5 - i); }
  // a folded blanket
  for (let i = 0; i < 4; i++) k.add(m.plain([0x5a2c2c, 0xb8a888, 0x2e4450, 0xb8a888][i], 1), box(0.34, 0.032, 0.25, 0.014), { at: [0.3 + (i % 2) * 0.006, 0.548 + i * 0.031, 0] });
  g.add(k.build());
  return g;
}
/** a picture over the bench */
function picture(m: Mats) {
  const t = card(canvasTexture(900, 620, (c, a, b) => {
    const g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#38485a'); g.addColorStop(0.5, '#c89a6a'); g.addColorStop(0.62, '#3a4a4a'); g.addColorStop(1, '#101a1a'); c.fillStyle = g; c.fillRect(0, 0, a, b);
    c.fillStyle = '#141414'; c.beginPath(); c.moveTo(0, b); c.lineTo(0, 470); c.bezierCurveTo(200, 430, 280, 330, 420, 320); c.lineTo(640, 318); c.bezierCurveTo(740, 330, 760, 420, a, 480); c.lineTo(a, b); c.fill();
    // the house, with six windows, each lit another way
    c.fillStyle = '#0c0b0c'; c.fillRect(420, 190, 210, 134); c.beginPath(); c.moveTo(404, 192); c.lineTo(450, 130); c.lineTo(600, 130); c.lineTo(646, 192); c.fill(); c.fillRect(560, 84, 24, 60); c.fillRect(470, 96, 18, 50); c.beginPath(); c.moveTo(500, 132); c.lineTo(525, 66); c.lineTo(550, 132); c.fill();
    ['#8fb0c8', '#e8f0ff', '#ffd880', '#d88848', '#6fb0a8', '#f0b8c4'].forEach((f, i) => { c.fillStyle = f; c.fillRect(438 + i * 32, 226, 15, 36); }); c.fillStyle = '#ffd080'; c.beginPath(); c.arc(525, 108, 7, 0, 7); c.fill();
    c.globalAlpha = 0.25; for (let i = 0; i < 1800; i++) { c.fillStyle = i % 2 ? '#000' : '#c8a878'; c.fillRect((i * 137) % a, (i * 211) % b, 5, 1.5); } c.globalAlpha = 1;
  }), 0.72, 0.5, { rough: 0.35 });
  t.position.set(1.475, 1.62, BENCH[2]); t.rotation.y = -Math.PI / 2;
  return [t, piece(m.gold, frame(0.72, 0.5, [[-0.006, 0.02], [0, 0.035], [0.02, 0.045], [0.045, 0.03], [0.06, 0.036], [0.066, 0]]), { at: [1.5, 1.62, BENCH[2]], rot: [0, -Math.PI / 2, 0] })];
}
export async function buildFurniture(m: Mats, step: (k: number) => Promise<void>) {
  const root = new THREE.Group(), box_ = keyCase(m), ring = bracket(m), china = pot(m), glass = barometer(m); await step(0.55);
  const air = balloon(m), winch = reel(m), perch = stand(m), mail = post(m); await step(0.65);
  const dr = doors(m); await step(0.75);
  root.add(box_.g, ring.g, china.g, ...china.sampler, glass.g, air.g, winch.g, perch.g, mail.g, dr.kitchen, dr.cons, dr.model, lantern(m, -0.95, 3.02), lantern(m, -5.6, 3.02), lantern(m, -9.4, 3.02), lantern(m, -12.5, 3.0), bench(m), ...picture(m));
  const line = new THREE.Mesh(new THREE.BufferGeometry(), m.plain(0xc8b890, 0.9)); line.frustumCulled = false; root.add(line);
  const low = enamel(['MIND YOUR HEAD'], 0.34, 0.06, { size: 100 }); low.position.set(0, ARCH.h + 0.13, ARCH.z + ARCH.deep / 2 + 0.014); root.add(low);
  return { root, case: box_, bracket: ring, pot: china, glass, balloon: air, reel: winch, stand: perch, mail, doors: dr, line };
}
export type Furniture = Awaited<ReturnType<typeof buildFurniture>>;
