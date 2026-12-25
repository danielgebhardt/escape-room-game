/** The six windows, and the six cords that work them. */
import * as THREE from 'three';
import { Kit, box, cyl, limbs, torus, type V3 } from '../../gfx/geo.ts';
import { canvasTexture, card, FELL, write } from '../../gfx/draw.ts';
import type { Mats } from '../../gfx/mats.ts';
import type { Weather } from '../../puzzles/weather.ts';
import { pullModel } from '../../things/hall.ts';
import { CORDS, H, WIN, WINDOWS } from './plan.ts';
import { paneOf, setSky, sky, type Sky } from './sky.ts';
import { wall } from './shell.ts';

const HH = WIN.y1 - WIN.y0, MIDY = WIN.y0 + HH / 2;
export interface Win { g: THREE.Group; sky: Sky; glass: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[]; sash: THREE.Group; empty: THREE.Group; set: (w: Weather | null) => void; /** 0 shut, 1 open */ lift: (k: number) => void }

/** the little enamel picture that says which weather a cord is for */
export function sign(w: Weather | null, s = 160): HTMLCanvasElement {
  return canvasTexture(s, s, (x) => {
    const c = s / 2, disc = (f: string) => { x.fillStyle = f; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); };
    disc('#8a6a34'); x.fillStyle = w ? { rain: '#33485a', snow: '#5b74a8', noon: '#e8dcb4', gale: '#4a2c18', tide: '#123c44', spring: '#e4ead0' }[w] : '#b9b2a2'; x.beginPath(); x.arc(c, c, c * 0.9, 0, 7); x.fill();
    x.save(); x.translate(c, c); x.scale(s / 160, s / 160); x.lineCap = x.lineJoin = 'round';
    if (w === 'rain') { x.fillStyle = '#a8d0e4'; for (const [a, b, r] of [[-22, 6, 1], [20, -12, 1.15], [12, 34, 0.75]]) { x.beginPath(); x.moveTo(a, b - 26 * r); x.bezierCurveTo(a + 4, b - 12, a + 13 * r, b, a, b + 10 * r); x.bezierCurveTo(a - 13 * r, b, a - 4, b - 12, a, b - 26 * r); x.fill(); } }
    if (w === 'snow') { x.strokeStyle = '#f2f6ff'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -46); x.moveTo(0, -28); x.lineTo(-11, -40); x.moveTo(0, -28); x.lineTo(11, -40); x.stroke(); } }
    if (w === 'noon') { x.fillStyle = '#d88a1c'; x.beginPath(); x.arc(0, 0, 21, 0, 7); x.fill(); x.strokeStyle = '#d88a1c'; x.lineWidth = 7; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, -31); x.lineTo(0, i % 2 ? -43 : -50); x.stroke(); } }
    if (w === 'gale') { x.rotate(0.6); x.fillStyle = '#e0772a'; x.beginPath(); x.moveTo(0, -44); x.bezierCurveTo(34, -22, 28, 18, 0, 32); x.bezierCurveTo(-28, 18, -34, -22, 0, -44); x.fill(); x.strokeStyle = '#4a2008'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 50); x.lineTo(0, -30); for (const y of [-12, 4, 18]) { x.moveTo(0, y); x.lineTo(-14, y - 13); x.moveTo(0, y); x.lineTo(14, y - 13); } x.stroke(); }
    if (w === 'tide') { x.fillStyle = '#e8e4c8'; x.beginPath(); x.arc(14, -24, 15, 0, 7); x.fill(); x.strokeStyle = '#7cc4b8'; x.lineWidth = 7; for (let i = 0; i < 3; i++) { x.beginPath(); for (let q = -50; q <= 50; q += 4) x.lineTo(q, 8 + i * 17 + Math.sin(q * 0.13 + i) * 6); x.stroke(); } }
    if (w === 'spring') { for (let i = 0; i < 5; i++) { x.rotate((Math.PI * 2) / 5); x.fillStyle = '#e59aac'; x.beginPath(); x.ellipse(0, -25, 14, 20, 0, 0, 7); x.fill(); } x.fillStyle = '#d8a63c'; x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); }
    if (!w) { x.strokeStyle = '#8c8474'; x.lineWidth = 5; x.setLineDash([8, 10]); x.beginPath(); x.arc(0, 0, 34, 0, 7); x.stroke(); }
    x.restore();
  }).image as HTMLCanvasElement;
}
function window_(m: Mats, side: -1 | 1, z: number): Win {
  const g = new THREE.Group(), a = wall(side); g.position.set(a.at[0], 0, z); g.rotation.set(...a.rot);
  const s = sky(WIN.w + 0.02, HH + 0.02, side); s.position.set(0, MIDY, -0.235); g.add(s);
  const bars = (x: Kit, y0: number, y1: number, zz: number) => {
    const cy = (y0 + y1) / 2, h = y1 - y0;
    for (const q of [-1, 1]) x.box(m.walnut, [0.05, h, 0.036], [q * (WIN.w / 2 - 0.025), cy, zz], { bevel: 0.006 }); for (const y of [y0 + 0.028, y1 - 0.028]) x.box(m.walnut, [WIN.w, 0.056, 0.036], [0, y, zz], { bevel: 0.006 });
    for (const q of [-1, 1]) x.box(m.walnut, [0.02, h, 0.026], [q * WIN.w / 6, cy, zz], { bevel: 0.005 }); x.box(m.walnut, [WIN.w, 0.02, 0.026], [0, cy, zz], { bevel: 0.005 });
  };
  const k = new Kit(); bars(k, MIDY - 0.02, WIN.y1, -0.13);
  g.add(k.build());
  const sash = new THREE.Group(), q = new Kit(); bars(q, WIN.y0, MIDY + 0.03, -0.08); for (const x of [-0.3, 0.3]) q.add(m.brass, torus(0.022, 0.004, 18, 6, Math.PI), { at: [x, WIN.y0 + 0.02, -0.058], rot: [0, 0, Math.PI] }); sash.add(q.build()); g.add(sash);
  const up = paneOf(WIN.w, HH / 2), low = paneOf(WIN.w, HH / 2); up.position.set(0, MIDY + HH / 4, -0.13); low.position.set(0, MIDY - HH / 4, -0.08); g.add(up); sash.add(low);
  // a round fitting for a pane that is not there
  const empty = new THREE.Group(), e = new Kit(); e.add(m.brass, torus(0.066, 0.008, 44, 10), { at: [0, MIDY - 0.03, -0.045] }); for (let i = 0; i < 4; i++) e.box(m.brass, [0.022, 0.012, 0.02], [Math.cos(i * 1.571 + 0.785) * 0.066, MIDY - 0.03 + Math.sin(i * 1.571 + 0.785) * 0.066, -0.036], { rot: [0, 0, i * 1.571 + 0.785] }); empty.add(e.build()); g.add(empty);
  const set = (w: Weather | null) => { setSky(s, w); const kind = w === 'rain' ? 0 : w === 'snow' ? 1 : 6; for (const p of [up, low]) p.material.uniforms.kind.value = kind; };
  return { g, sky: s, glass: [up, low], sash, empty, set, lift: (v) => { sash.position.y = v * (HH / 2 - 0.09); } };
}
export function buildWindows(m: Mats) {
  const wins = WINDOWS.map((w) => window_(m, w.side, w.z)), root = new THREE.Group(); root.add(...wins.map((w) => w.g));
  // the cords hang from a rail across the hall
  const rail = new Kit(), ropes: { g: THREE.Group; tag: THREE.Mesh; pull: THREE.Group; bare: THREE.Group }[] = [];
  rail.box(m.walnut, [1.5, 0.09, 0.09], [CORDS[0], 3.17, CORDS[2]], { bevel: 0.014, grain: 'x' }); for (const x of [-0.62, 0.62]) rail.add(m.brass, cyl(0.011, 0.26, 12), { at: [x, 3.34, CORDS[2]] });
  const line = m.plain(0x8d7a58, 0.95), rope = m.plain(0x9a7f55, 0.95);
  WINDOWS.forEach((w, i) => {
    const x = (i - 2.5) * 0.172, wx = w.side * (1.5 - 0.02);
    rail.add(m.brass, torus(0.026, 0.007, 22, 8), { at: [x, 3.2, CORDS[2] + 0.055], rot: [0, Math.PI / 2, 0] });
    // along the ceiling to its window
    const y = 3.3 + (i % 3) * 0.022; rail.add(line, limbs([x, 3.22, CORDS[2]], [x, y, CORDS[2] - 0.03], 0.0032, 0.0032, 5), { cast: false }); rail.add(line, limbs([x, y, CORDS[2] - 0.03], [wx - w.side * (0.08 + i * 0.004), y, w.z], 0.0032, 0.0032, 5), { cast: false }); rail.add(line, limbs([wx - w.side * (0.08 + i * 0.004), y, w.z], [wx, WIN.y1 + 0.1, w.z], 0.0032, 0.0032, 5), { cast: false });
    const g = new THREE.Group(); g.position.set(x, 0, CORDS[2] + 0.075);
    const k = new Kit(); k.add(rope, cyl(0.0065, 1.95, 9), { at: [0, 3.25 - 0.975, 0] }); g.add(k.build());
    const pull = pullModel2(m, i); pull.position.set(0, 1.255, 0); g.add(pull);
    const bare = new THREE.Group(), b = new Kit(); for (let q = 0; q < 6; q++) b.add(rope, limbs([0, 1.31, 0], [Math.cos(q) * 0.013, 1.27, Math.sin(q) * 0.013], 0.0022, 0.001, 5)); bare.add(b.build()); g.add(bare);
    const t = new THREE.CanvasTexture(sign(w.w)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const tag = new THREE.Mesh(new THREE.CircleGeometry(0.052, 40), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.1 })); tag.position.set(0, 1.42, 0.014); g.add(tag);
    root.add(g); ropes.push({ g, tag, pull, bare });
  });
  root.add(rail.build());
  const rule = card(canvasTexture(900, 300, (c, a, b) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, a, b); c.strokeStyle = '#26343c'; c.lineWidth = 9; c.strokeRect(16, 16, a - 32, b - 32); write(c, ['Two windows at a time.'], a / 2, 112, 84, { font: FELL, color: '#080c0e', max: a - 90 }); write(c, ['The house catches cold.'], a / 2, 206, 58, { italic: true, color: '#080c0e' }); }), 0.6, 0.2, { rough: 0.9 });
  (rule.material as THREE.MeshStandardMaterial).color.setScalar(0.42); // it hangs right under a lamp
  rule.position.set(0, 2.42, CORDS[2] + 0.09); root.add(rule);
  const chain = new Kit(); for (const x of [-0.27, 0.27]) chain.add(m.oldbrass, cyl(0.0025, 0.62, 6), { at: [x, 2.82, CORDS[2] + 0.085] }); chain.add(m.oldbrass, box(0.62, 0.22, 0.012, 0.004), { at: [0, 2.42, CORDS[2] + 0.081] }); root.add(chain.build());
  return { root, wins, ropes, rule, top: H };
}
export type Windows = ReturnType<typeof buildWindows>;
/** a pull for each cord; the fourth weather's own is the one that is missing, and is a thing you can carry */
function pullModel2(m: Mats, i: number): THREE.Group { if (i === 1) { const g = pullModel(m); return g; } const k = new Kit(); k.lathe(m.brass, [[0, -0.045], [0.009, -0.043], [0.0125, -0.03], [0.012, -0.005], [0.0075, 0.012], [0.005, 0.02], [0.006, 0.026], [0, 0.028]], [0, 0, 0], { seg: 24 }); return k.build(); }
/** hangs a sign on a cord */
export function setTag(tag: THREE.Mesh, w: Weather | null) { const mat = tag.material as THREE.MeshPhysicalMaterial; mat.map!.image = sign(w); mat.map!.needsUpdate = true; }
export const winAt = (i: number): V3 => [WINDOWS[i].side * 1.5, MIDY, WINDOWS[i].z];
