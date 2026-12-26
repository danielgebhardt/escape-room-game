/** The signing machine: two metronomes, a dial between them, and a pen that goes where both of them say. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../../gfx/draw.ts';
import { cyl, frame, Kit, shape, slab, strip, torus } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { LATE, NOTCHES, pen, type Setting } from '../../puzzles/signer.ts';
import { monogram } from './ink.ts';
import { slipCard } from './desk.ts';
import { SIGNER } from './plan.ts';

const BASE = 0.84, X = 0.36;
/** a metronome's arm turns about this height; its weight sits `reach(n)` above it for n swings */
const PIVOT = BASE + 0.07, HIGH = 0.4;
export const reach = (n: number) => HIGH - (n - 1) * 0.058;
const SHEET = { y: 1.545, w: 0.3, h: 0.3, z: -0.06 };
export const SWING = 0.34;

export function buildSigner(m: Mats) {
  const root = new THREE.Group(), k = new Kit(); root.position.set(...SIGNER); root.rotation.y = -Math.PI / 2;
  // the cabinet
  k.box(m.walnut, [1.18, 0.05, 0.54], [0, BASE - 0.025, 0], { grain: 'x', bevel: 0.014 }); k.box(m.walnut, [1.08, 0.72, 0.46], [0, 0.45, 0], { bevel: 0.006 }); k.box(m.walnut, [1.16, 0.1, 0.52], [0, 0.05, 0], { bevel: 0.016 });
  for (const s of [-1, 1]) k.add(m.walnut, frame(0.42, 0.5, [[0, 0.002], [0.01, 0.014], [0.026, 0.016], [0.034, 0.004], [0.04, 0]]), { at: [s * 0.265, 0.46, 0.23] });
  k.add(m.brass, strip(1.18, [[0, 0], [0.004, 0.006], [0.012, 0.006], [0.016, 0]]), { at: [0, BASE - 0.034, 0.27] });
  // the back board, which carries the sheet and the plate
  k.box(m.walnut, [0.5, 1.14, 0.035], [0, BASE + 0.57, -0.12], { bevel: 0.01 }); k.add(m.walnut, strip(0.58, [[0, 0], [0.01, 0.05], [0.03, 0.07], [0.045, 0.07], [0.055, 0]]), { at: [0, BASE + 1.13, -0.12] });
  k.add(m.brass, frame(SHEET.w, SHEET.h, [[0, 0.004], [0, 0.014], [0.006, 0.018], [0.016, 0.018], [0.02, 0]]), { at: [0, SHEET.y, -0.1] }); k.box(m.black, [SHEET.w, SHEET.h, 0.004], [0, SHEET.y, -0.1], { bevel: 0 });
  // two metronomes
  const arms = [-1, 1].map((s, side) => {
    const x = s * X, z = 0.04, w0 = 0.115, w1 = 0.052, h = 0.52;
    k.box(m.mahogany, [0.27, 0.05, 0.2], [x, BASE + 0.025, z], { bevel: 0.01, grain: 'x' });
    k.add(m.mahogany, slab(shape([[-w0, 0], [w0, 0], [w1, h], [-w1, h]]), 0.016, 0.003, 12, 'y'), { at: [x, BASE + 0.05, z - 0.06] }); k.box(m.mahogany, [0.12, 0.03, 0.1], [x, BASE + 0.58, z - 0.03], { bevel: 0.008 });
    for (const q of [-1, 1]) k.add(m.mahogany, slab(shape([[0, 0], [0.02, 0], [0.02, h], [0, h]]), 0.08, 0.003, 4, 'y'), { at: [x + q * (w0 - 0.004) - 0.01, BASE + 0.05, z - 0.055], rot: [0, 0, (q * (w0 - w1)) / h] });
    const plate = card(canvasTexture(330, 1040, (c, a, b) => {
      c.fillStyle = '#e6d9b4'; c.beginPath(); c.moveTo(20, b); c.lineTo(a - 20, b); c.lineTo(a - 105, 0); c.lineTo(105, 0); c.fill(); c.fillStyle = '#26343c'; c.fillRect(a / 2 - 2, 20, 4, b - 40);
      for (let n = 1; n <= NOTCHES; n++) { const yy = b - ((PIVOT - BASE - 0.055 + reach(n)) / 0.52) * b; c.fillRect(a / 2 - 46, yy - 3, 92, 6); write(c, [String(n)], a / 2 + (n % 2 ? 72 : -72) * (1 - 0.16 * (1 - n / 6)), yy + 3, 66, { color: '#26343c' }); }
    }), 0.165, 0.52, { rough: 0.5 }); (plate.material as THREE.MeshStandardMaterial).alphaTest = 0.5; plate.position.set(x, BASE + 0.055 + 0.26, z - 0.041); root.add(plate);
    // which way this one moves the pen
    const sign = card(canvasTexture(160, 90, (c, a, b) => { c.fillStyle = '#b48a44'; c.fillRect(0, 0, a, b); c.translate(a / 2, b / 2); if (side) c.rotate(Math.PI / 2); c.strokeStyle = c.fillStyle = '#1d1408'; c.lineWidth = 6; const l = side ? 24 : 48; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * (l + 12), 0); c.lineTo(q * (l - 6), -12); c.lineTo(q * (l - 6), 12); c.fill(); } }), 0.07, 0.039, { rough: 0.35, metal: 0.8 }); sign.position.set(x, BASE + 0.026, z + 0.102); root.add(sign);
    const arm = new THREE.Group(); arm.position.set(x, PIVOT, z - 0.012); arm.add(new Kit().add(m.steel, cyl(0.0035, 0.47, 10), { at: [0, 0.225, 0] }).add(m.brass, cyl(0.012, 0.02, 18), { rot: [Math.PI / 2, 0, 0] }).build());
    const bob = new THREE.Group(); bob.add(new Kit().add(m.brass, slab(shape([[-0.026, -0.017], [0.026, -0.017], [0.036, 0.017], [-0.036, 0.017]]), 0.018, 0.003), { at: [0, 0, -0.006] }).add(m.brass, cyl(0.007, 0.012, 14), { at: [0, 0, 0.018], rot: [Math.PI / 2, 0, 0] }).build()); arm.add(bob); root.add(arm);
    return { arm, bob };
  });
  // the dial that holds the second one back
  const D: [number, number, number] = [0, BASE + 0.2, -0.095]; k.lathe(m.brass, [[0.088, 0], [0.098, 0], [0.1, 0.006], [0.096, 0.012], [0.088, 0.012]], D, { rot: [Math.PI / 2, 0, 0], seg: 60 });
  const face = card(canvasTexture(512, 512, (c, a) => {
    c.fillStyle = '#e6d9b4'; c.fillRect(0, 0, a, a); c.translate(a / 2, a / 2);
    for (const l of LATE) { const g = -Math.PI * 0.75 + (l / 4) * Math.PI * 1.5, x = Math.sin(g) * 176, y = -Math.cos(g) * 176; c.fillStyle = '#f4ecd6'; c.strokeStyle = '#26343c'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 42, 0, 7); c.fill(); c.stroke(); if (l) { c.fillStyle = '#26343c'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 42, -Math.PI / 2, -Math.PI / 2 + (l / 8) * Math.PI * 2); c.fill(); } }
    write(c, ['late'], 0, 196, 56, { italic: true, color: '#26343c' });
  }), 0.18, 0.18, { rough: 0.45 }); face.geometry.dispose(); face.geometry = new THREE.CircleGeometry(0.09, 50); face.position.set(D[0], D[1], D[2] + 0.004); root.add(face);
  const hand = new THREE.Group(); hand.add(new Kit().add(m.black, slab(shape([[-0.006, -0.012], [0.006, -0.012], [0.004, 0.036], [0, 0.044], [-0.004, 0.036]]), 0.003, 0.0006)).add(m.brass, cyl(0.011, 0.012, 20), { at: [0, 0, 0.003], rot: [Math.PI / 2, 0, 0] }).build()); hand.position.set(D[0], D[1], D[2] + 0.008); root.add(hand);
  // the button that lets both of them go
  const push = new THREE.Group(); push.position.set(0, BASE + 0.002, 0.13); push.add(new Kit().lathe(m.redleather, [[0, 0.022], [0.026, 0.021], [0.03, 0.016], [0.03, 0], [0, 0]].reverse() as [number, number][], [0, 0.006, 0], { seg: 36 }).build()); root.add(push); k.lathe(m.brass, [[0, 0], [0.05, 0], [0.052, 0.006], [0.036, 0.014], [0.033, 0.012], [0, 0.01]], [0, BASE, 0.13], { seg: 44 });
  // the plate with her name on it
  const brass = card(canvasTexture(900, 520, (c, a, b) => { c.fillStyle = '#c09a54'; c.fillRect(0, 0, a, b); c.strokeStyle = '#2a1c0a'; c.lineWidth = 5; c.strokeRect(18, 18, a - 36, b - 36); write(c, ['FOR CORRESPONDENCE'], a / 2, 66, 42, { color: '#2a1c0a', font: FELL }); monogram(c, a / 2, b * 0.57, b * 0.68, '#1d1206'); }), 0.27, 0.156, { rough: 0.42, metal: 0.55 }); brass.position.set(0, BASE + 0.992, -0.1); root.add(brass);
  for (const x of [-0.125, 0.125]) for (const y of [-0.068, 0.068]) k.add(m.brass, cyl(0.005, 0.005, 12), { at: [x, BASE + 0.992 + y, -0.098], rot: [Math.PI / 2, 0, 0] });

  // the sheet, and the pen on its two rails
  const cv = document.createElement('canvas'); cv.width = cv.height = 768; const x = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SHEET.w - 0.012, SHEET.h - 0.012), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); sheet.position.set(0, SHEET.y, -0.097); root.add(sheet);
  const clean = () => { x.setTransform(1, 0, 0, 1, 0, 0); paperGround(x, 768, 768, '#efe5cb', '#dccaa0'); x.strokeStyle = 'rgba(80,60,30,.16)'; x.lineWidth = 2; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 96, 0); x.lineTo(i * 96, 768); x.moveTo(0, i * 96); x.lineTo(768, i * 96); x.stroke(); } tex.needsUpdate = true; }; clean();
  const A = 270, inch = (SHEET.w - 0.012) / 768;
  const across = new THREE.Group(), up = new THREE.Group(), nib = new THREE.Group();
  across.add(new Kit().add(m.steel, cyl(0.0028, SHEET.h + 0.03, 10)).build()); up.add(new Kit().add(m.steel, cyl(0.0028, SHEET.w + 0.03, 10), { rot: [0, 0, Math.PI / 2] }).build());
  nib.add(new Kit().box(m.brass, [0.018, 0.018, 0.012], [0, 0, 0.004], { bevel: 0.002 }).add(m.brass, cyl(0.0045, 0.05, 14), { at: [0, 0, 0.03], rot: [Math.PI / 2, 0, 0] }).lathe(m.steel, [[0, -0.018], [0.003, -0.004], [0.004, 0]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 12 }).build());
  across.position.set(0, SHEET.y, -0.072); up.position.set(0, SHEET.y, -0.066); root.add(across, up, nib);
  const place = (u: number, v: number) => { across.position.x = u * A * inch; up.position.y = SHEET.y + v * A * inch; nib.position.set(u * A * inch, SHEET.y + v * A * inch, -0.074); };
  /** draws the machine's line from `a` to `b` of its way; `old` = what is left of it once the roller has been over it */
  const line = (s: Setting, a: number, b: number, old = false) => { x.strokeStyle = old ? 'rgba(70,72,84,.22)' : '#16203c'; x.lineWidth = old ? 7 : 9; x.lineCap = x.lineJoin = 'round'; x.beginPath(); const n = Math.max(2, Math.ceil((b - a) * 900)); for (let i = 0; i <= n; i++) { const [u, v] = pen(s, a + ((b - a) * i) / n); x.lineTo(384 + u * A, 384 - v * A); } x.stroke(); tex.needsUpdate = true; };
  // the roller that wipes a wrong one away
  const roller = new THREE.Group(); roller.add(new Kit().add(m.plain(0xa8926a, 1), cyl(0.013, SHEET.w - 0.02, 20), { rot: [0, 0, Math.PI / 2] }).add(m.brass, cyl(0.004, SHEET.w + 0.03, 10), { rot: [0, 0, Math.PI / 2] }).build()); roller.position.set(0, SHEET.y + SHEET.h / 2 + 0.012, -0.068); root.add(roller);
  const roll = (q: number) => { roller.position.y = SHEET.y + SHEET.h / 2 + 0.012 - q * (SHEET.h + 0.01); };
  /** wipes the sheet down to `q` */
  const wipe = (q: number) => { const h = Math.round(q * 768); x.fillStyle = '#ecdfc0'; x.fillRect(0, 0, 768, h); tex.needsUpdate = true; };
  // the slip in its slot underneath, with as many of the marks as are right so far
  k.box(m.brass, [0.17, 0.09, 0.006], [0, BASE + 0.472, -0.1], { bevel: 0.002 }); k.box(m.black, [0.136, 0.07, 0.002], [0, BASE + 0.472, -0.0965], { bevel: 0 });
  const slips = [0, 1, 2, 3].map((n) => { const s = slipCard(n); s.position.set(0, BASE + 0.472, -0.094); root.add(s); return s; });
  root.add(k.build());
  const show = (n: number, there: boolean) => slips.forEach((s, i) => (s.visible = there && i === n));
  const set = (s: Setting) => { arms[0].bob.position.y = reach(s.across); arms[1].bob.position.y = reach(s.up); hand.rotation.z = -(-Math.PI * 0.75 + (s.late / 4) * Math.PI * 1.5); };
  /** leans the arms as the pen goes */
  const lean = (u: number, v: number) => { arms[0].arm.rotation.z = -u * SWING; arms[1].arm.rotation.z = -v * SWING; place(u, v); };
  void torus;
  return { root, arms, hand, push, sheet, clean, line, roll, wipe, show, set, lean, place, slips };
}
export const SIGNER_AT = { base: BASE, x: X, pivot: PIVOT, dial: BASE + 0.2, sheet: SHEET, slip: BASE + 0.472, plate: BASE + 0.992 };
