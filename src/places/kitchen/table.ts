/** The long table laid for twelve: plates, glasses, tin place cards, and the dome in the middle that is particular about company. */
import * as THREE from 'three';
import { canvasTexture, write } from '../../gfx/draw.ts';
import { Flame } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, limbs, piece, slab, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { FIXED, GUESTS, LOOSE, type Guest, type Loose } from '../../puzzles/seating.ts';
import { GUESTBOOK } from '../../story/kitchen.ts';
import { ladleModel, bowlModel } from './north.ts';
import { seatAt, TABLE } from './plan.ts';

/** a picture for each guest, so that a card can be told from far away */
const SIGN: Record<Guest, (c: CanvasRenderingContext2D) => void> = {
  widow: (c) => { c.beginPath(); c.moveTo(-30, 40); c.quadraticCurveTo(-44, -30, 0, -46); c.quadraticCurveTo(44, -30, 30, 40); c.quadraticCurveTo(0, 22, -30, 40); c.fill(); c.fillStyle = '#e9e2c8'; c.beginPath(); c.ellipse(0, -4, 15, 20, 0, 0, 7); c.fill(); },
  thimble: (c) => { c.beginPath(); c.moveTo(-28, 40); c.lineTo(-20, -28); c.quadraticCurveTo(0, -50, 20, -28); c.lineTo(28, 40); c.closePath(); c.stroke(); for (let y = -22; y < 24; y += 13) for (let x = -14; x <= 14; x += 9) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } },
  pell: (c) => { c.beginPath(); c.ellipse(-6, 0, 36, 19, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(22, 0); c.lineTo(48, -20); c.lineTo(48, 20); c.closePath(); c.fill(); c.fillStyle = '#e9e2c8'; c.beginPath(); c.arc(-26, -5, 4, 0, 7); c.fill(); },
  mumble: (c) => { c.beginPath(); c.moveTo(-34, 6); c.lineTo(18, -34); c.quadraticCurveTo(46, -8, 30, 34); c.lineTo(-30, 18); c.closePath(); c.stroke(); c.beginPath(); c.ellipse(25, 0, 12, 34, -0.25, 0, 7); c.fill(); },
  latch: (c) => { c.beginPath(); c.arc(-22, 0, 17, 0, 7); c.stroke(); c.fillRect(-6, -5, 52, 10); c.fillRect(24, 0, 8, 20); c.fillRect(38, 0, 8, 16); },
  admiral: (c) => { c.beginPath(); c.arc(0, -36, 9, 0, 7); c.stroke(); c.fillRect(-4.5, -27, 9, 68); c.fillRect(-22, -16, 44, 8); c.beginPath(); c.arc(0, 8, 34, 0.25, Math.PI - 0.25); c.stroke(); },
  honor: (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 18 : 44; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.stroke(); },
  bishop: (c) => { c.beginPath(); c.moveTo(-26, 40); c.lineTo(-32, -6); c.quadraticCurveTo(-22, -34, 0, -50); c.quadraticCurveTo(22, -34, 32, -6); c.lineTo(26, 40); c.closePath(); c.fill(); c.fillStyle = '#e9e2c8'; c.fillRect(-4, -30, 8, 60); c.fillRect(-18, -8, 36, 8); },
  trill: (c) => { c.beginPath(); c.ellipse(-20, 30, 13, 10, -0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(24, 22, 13, 10, -0.3, 0, 7); c.fill(); c.fillRect(-10, -36, 6, 66); c.fillRect(33, -44, 6, 66); c.beginPath(); c.moveTo(-10, -36); c.lineTo(39, -46); c.lineTo(39, -30); c.lineTo(-10, -20); c.closePath(); c.fill(); },
  grubb: (c) => { c.fillRect(-26, -8, 7, 52); for (let i = 0; i < 3; i++) c.fillRect(-36 + i * 11, -46, 5, 32); c.fillRect(-36, -18, 27, 8); c.beginPath(); c.moveTo(18, -46); c.quadraticCurveTo(40, -30, 26, 4); c.lineTo(26, 44); c.lineTo(18, 44); c.closePath(); c.fill(); },
  umber: (c) => { c.beginPath(); c.arc(0, -14, 20, 0, 7); c.fill(); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-19, 42); c.lineTo(19, 42); c.lineTo(9, 0); c.closePath(); c.fill(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.stroke(); },
  colonel: (c) => { c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-22, -26, -48, 2); c.quadraticCurveTo(-52, -18, -44, -26); c.quadraticCurveTo(-58, 0, -46, 14); c.quadraticCurveTo(-18, 24, 0, 6); c.quadraticCurveTo(18, 24, 46, 14); c.quadraticCurveTo(58, 0, 44, -26); c.quadraticCurveTo(52, -18, 48, 2); c.quadraticCurveTo(22, -26, 0, -4); c.fill(); },
};
const GLASSES: readonly Guest[] = ['admiral', 'bishop', 'thimble', 'latch'];
export function cardFace(g: Guest, back = false): THREE.CanvasTexture {
  return canvasTexture(384, 256, (x, w, h) => {
    const loose = (LOOSE as readonly string[]).includes(g);
    x.fillStyle = loose ? '#e9e2c8' : '#d3cdb4'; x.fillRect(0, 0, w, h); const ink = g === 'widow' ? '#18140f' : loose ? '#7a2418' : '#24463e';
    x.strokeStyle = ink; x.lineWidth = g === 'widow' ? 22 : 8; x.strokeRect(11, 11, w - 22, h - 22);
    if (back) return;
    x.save(); x.translate(w / 2, 86); x.scale(1.12, 1.12); x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = 7; x.lineJoin = 'round'; x.lineCap = 'round'; SIGN[g](x); x.restore();
    write(x, g === 'honor' ? ['Guest of Honor', '(if finished)'] : [GUESTBOOK[g].short], w / 2, g === 'honor' ? 188 : GLASSES.includes(g) ? 172 : 184, g === 'honor' ? 42 : 52, { max: w - 56, color: '#2a1a10', lead: 0.95 });
    if (GLASSES.includes(g)) { x.strokeStyle = '#2a1a10'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * 17, 216, 12, 0, 7); x.stroke(); } x.beginPath(); x.arc(w / 2, 214, 6, Math.PI, 0); x.stroke(); }
    if (g === 'trill') { x.strokeStyle = 'rgba(20,14,10,.7)'; x.lineWidth = 2.5; for (const [a, b, d, e] of [[0, 0, 70, 46], [w, 0, w - 60, 60], [w, h, w - 80, h - 40]]) { x.beginPath(); x.moveTo(a, b); x.lineTo((a + d) / 2 + 9, (b + e) / 2 - 7); x.lineTo(d, e); x.stroke(); } }
  });
}
/** a guest's sign by itself, with spectacles under it for those who wear them */
export function signOf(g: Guest): HTMLCanvasElement {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, ink = (LOOSE as readonly string[]).includes(g) ? '#7a2418' : '#24463e'; c.width = c.height = 128;
  x.translate(64, 56); x.scale(0.82, 0.82); x.fillStyle = x.strokeStyle = ink; x.lineWidth = 7; x.lineJoin = x.lineCap = 'round'; x.save(); SIGN[g](x); x.restore();
  if (GLASSES.includes(g)) { x.strokeStyle = '#2a1a10'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 18, 68, 13, 0, 7); x.stroke(); } x.beginPath(); x.arc(0, 66, 6, Math.PI, 0); x.stroke(); }
  return c;
}
export const CARD = { w: 0.186, h: 0.124, lean: -0.5 };
/** a tin card on a small foot, leaning back */
export function cardModel(m: Mats, g: Guest) {
  const o = new THREE.Group(), tin = new THREE.MeshStandardMaterial({ map: cardFace(g), roughness: 0.62, metalness: 0.05 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(CARD.w, CARD.h), tin); f.position.z = 0.0022; f.receiveShadow = true;
  const lean = new THREE.Group(); lean.rotation.x = CARD.lean; lean.position.y = CARD.h / 2 * Math.cos(CARD.lean) + 0.004; lean.add(f, piece(m.steel, box(CARD.w, CARD.h, 0.004, 0.001), {})); o.add(lean, piece(m.steel, box(0.05, 0.004, 0.07, 0.001), { at: [0, 0.002, -0.035] }));
  return o;
}
/** how far in front of a plate a card stands */
export function cardAt(i: number): V3 { const [x, y, z] = seatAt(i); return [x, y + 0.002, i < 6 ? z + 0.075 : z - 0.02]; }
export const trayAt = (i: number): V3 => [TABLE.x - 0.62 + i * 0.248, TABLE.top + 0.012, TABLE.z + TABLE.d / 2 + 0.17];

const round = (r: number) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; };
export function buildTable(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), { x, z, w, d, top } = TABLE;
  for (let i = 0; i < 4; i++) k.box(m.oak, [w, 0.05, d / 4 - 0.003], [x, top - 0.025, z + (i - 1.5) * d / 4], { bevel: 0.006, grain: 'x' });
  k.box(m.oak, [w - 0.3, 0.1, 0.03], [x, top - 0.1, z - d / 2 + 0.1]); k.box(m.oak, [w - 0.3, 0.1, 0.03], [x, top - 0.1, z + d / 2 - 0.1]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.lathe(m.oak, [[0, 0], [0.045, 0], [0.05, 0.03], [0.035, 0.08], [0.05, 0.16], [0.056, 0.32], [0.04, 0.5], [0.05, 0.55], null, [0.05, 0.7], [0, 0.7]], [x + sx * (w / 2 - 0.16), 0, z + sz * (d / 2 - 0.12)], { seg: 20 });
  k.box(m.oak, [w - 0.4, 0.05, 0.06], [x, 0.16, z]);
  const glaze = m.plain(0xe6e2d2, 0.16), blue = m.plain(0x2c5a78, 0.2), silver = m.plain(0xd8d8d4, 0.24, 1);
  for (let i = 0; i < 12; i++) {
    const [sx, sy, sz] = seatAt(i), far = i < 6, o = far ? -1 : 1, pz = sz + o * 0.07;
    k.lathe(glaze, [[0, 0.004], [0.05, 0.004], [0.075, 0.008], [0.108, 0.018], [0.11, 0.0205], [0.075, 0.0125], [0.05, 0.0095], [0, 0.009]], [sx, sy, pz], { seg: 30 }); k.add(blue, torus(0.098, 0.0016, 40, 4), { at: [sx, sy + 0.0185, pz], rot: [Math.PI / 2, 0, 0], cast: false }); k.add(blue, torus(0.055, 0.0012, 30, 4), { at: [sx, sy + 0.0112, pz], rot: [Math.PI / 2, 0, 0], cast: false });
    k.box(silver, [0.007, 0.003, 0.15], [sx - o * 0.135, sy + 0.004, pz], { bevel: 0.001 }); k.add(silver, ball(0.014, 10), { at: [sx - o * 0.135, sy + 0.005, pz - o * 0.085], scale: [0.85, 0.25, 1.4] }); k.box(silver, [0.009, 0.003, 0.17], [sx + o * 0.135, sy + 0.004, pz - o * 0.01], { bevel: 0.001 });
    k.lathe(m.glass, [[0, 0.002], [0.03, 0.002], [0.031, 0.005], [0.006, 0.01], [0.005, 0.05], [0.024, 0.066], [0.031, 0.09], [0.029, 0.125]], [sx + o * 0.185, sy, sz - o * 0.045], { seg: 18, cast: false });
    // a stool, bolted down
    const tz = z + o * 0.7; k.add(m.oak, slab(round(0.152), 0.036, 0.006, 26), { at: [sx, 0.444, tz], rot: [-Math.PI / 2, 0, 0] }); for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.5; k.add(m.oak, limbs([sx + Math.cos(a) * 0.07, 0.445, tz + Math.sin(a) * 0.07], [sx + Math.cos(a) * 0.14, 0.01, tz + Math.sin(a) * 0.14], 0.016, 0.013, 8)); k.add(m.iron, ball(0.016, 8), { at: [sx + Math.cos(a) * 0.17, 0.004, tz + Math.sin(a) * 0.17], scale: [1, 0.6, 1] }); }
  }
  // wires from the dome to the places
  for (let i = 0; i < 12; i++) { const [sx, , sz] = seatAt(i), a = Math.atan2(sz - z, sx - x); k.add(m.brass, tube([[x + Math.cos(a) * 0.17, top + 0.002, z + Math.sin(a) * 0.12], [x + (sx - x) * 0.5, top + 0.002, z + (sz > z ? 0.045 : -0.045)], [sx, top + 0.002, sz + (sz > z ? -0.09 : 0.09)]], 0.0016, 16, 5), { cast: false }); }
  k.lathe(silver, [[0, 0.002], [0.175, 0.002], [0.185, 0.008], [0.185, 0.012], [0.165, 0.014], [0, 0.014]], [x, top, z], { seg: 50 });
  // candles, waiting
  const flames: Flame[] = [];
  for (const cx of [-1, -0.5, 0.5, 1]) { k.lathe(silver, [[0, 0], [0.045, 0], [0.047, 0.006], [0.012, 0.016], [0.009, 0.08], [0.02, 0.095], [0.02, 0.105], [0, 0.105]], [x + cx, top, z], { seg: 26 }); k.add(m.wax, cyl(0.0125, 0.15, 16), { at: [x + cx, top + 0.18, z] }); k.add(m.black, cyl(0.0015, 0.016, 6), { at: [x + cx, top + 0.262, z] }); const f = new Flame([x + cx, top + 0.262, z], 0.045, 0.085); f.on = 0; flames.push(f); root.add(f); }
  root.add(k.build());
  // the dome: two halves that turn away from each other
  const dome: THREE.Group[] = [], prof: [number, number][] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; prof.push([Math.cos(a) * 0.15, 0.016 + Math.sin(a) * 0.135]); }
  const shell = new THREE.MeshStandardMaterial({ color: 0xdcdcd8, roughness: 0.16, metalness: 1, side: THREE.DoubleSide });
  for (const s of [0, 1]) { const g = new THREE.Group(); g.position.set(x, top, z); const h = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a + s * 0.002, b + s * 0.002)), 30, s * Math.PI + 0.004, Math.PI - 0.008), shell); h.castShadow = true; g.add(h); root.add(g); dome.push(g); }
  const knob = piece(silver, ball(0.016, 16), { at: [x, top + 0.166, z] }); root.add(knob);
  const ladle = ladleModel(m); ladle.scale.setScalar(2.1); ladle.position.set(x, top + 0.052, z); ladle.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + 0.5); root.add(ladle); const nest = piece(m.velvet, cyl(0.135, 0.02, 40), { at: [x, top + 0.024, z] }); root.add(nest);
  // the cards
  const cards = {} as Record<Guest, THREE.Group>;
  for (const g of GUESTS) { const c = cardModel(m, g); cards[g] = c; root.add(c); if (g in FIXED) { const i = FIXED[g as keyof typeof FIXED]; c.position.set(...cardAt(i)); } }
  const tray = piece(m.mahogany, box(1.62, 0.02, 0.17, 0.006), { at: [x, top - 0.001, z + d / 2 + 0.135] }); tray.add(piece(m.brass, tube([[x - 0.7, top - 0.02, z + d / 2 + 0.02], [x - 0.7, top - 0.05, z + d / 2 + 0.12]], 0.008, 8, 6)), piece(m.brass, tube([[x + 0.7, top - 0.02, z + d / 2 + 0.02], [x + 0.7, top - 0.05, z + d / 2 + 0.12]], 0.008, 8, 6))); root.add(tray);
  const bowl = bowlModel(m, true); bowl.scale.setScalar(1.9); bowl.visible = false; root.add(bowl);
  return { root, cards, dome, knob, ladle, tray, bowl, flames };
}
export const looseCards = LOOSE as readonly Loose[];
