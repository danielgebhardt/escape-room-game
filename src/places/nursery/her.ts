/** The small appraiser behind her counter, the counter itself with its three stands, and a hand to put in hers. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, TYPE, write } from '../../gfx/draw.ts';
import { ball, box, cyl, Kit, lathe, limbs, piece, prof, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { carve, egg, limb, melt, mirror, sculpt, slabbox, sph, type Sdf } from '../../gfx/sculpt.ts';
import { PIECES, WANTED } from '../../puzzles/pricing.ts';
import type { Marble } from '../../story/nursery.ts';
import { keyShape } from '../../things/keys.ts';
import { marbleModel } from '../../things/nursery.ts';
import { COUNTER, PEGS, PEGZ, SHE, STEP, TOP } from './plan.ts';
import { enamel } from './shell.ts';
import { addPiece, BASE, type Spinner, type ToyMats } from './toys.ts';

/** a number on a little drum behind glass; `set` writes a new one */
export function numbers(w: number, h: number, digits = 2) {
  const c = document.createElement('canvas'); c.width = 128 * digits; c.height = Math.round((128 * digits * h) / w); const x = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.32 }));
  let was = -1;
  const set = (n: number | null) => {
    const v = n === null ? -2 : n; if (v === was) return; was = v; const W = c.width, H = c.height;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d0b0a'); g.addColorStop(0.5, '#2b2622'); g.addColorStop(1, '#0a0808'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.6)'; for (let i = 1; i < digits; i++) x.fillRect((W * i) / digits - 2, 0, 4, H);
    if (n !== null) { x.font = `${H * 0.82}px ${TYPE}, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4e8c8'; const s = String(n).padStart(digits, ' '); for (let i = 0; i < digits; i++) x.fillText(s[i], (W * (i + 0.5)) / digits, H * 0.55); }
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, H / 2 - 1, W, 2); t.needsUpdate = true;
  };
  set(null);
  return { mesh, set };
}
export type Numbers = ReturnType<typeof numbers>;

/** the counter, its stands, the till, the notebook, the lamp's place */
export function buildCounter(m: Mats, t: ToyMats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...COUNTER);
  // a shop counter for somebody small, with a step in front for the goods
  k.box(m.walnut, [1.3, 0.035, 0.32], [0, TOP - 0.0175, -0.15], { bevel: 0.008, grain: 'x' }); k.box(m.walnut, [1.22, TOP - 0.05, 0.03], [0, (TOP - 0.05) / 2, -0.03], { grain: 'x' });
  for (const s of [-1, 1]) { k.box(m.walnut, [0.03, TOP - 0.05, 0.26], [s * 0.6, (TOP - 0.05) / 2, -0.15]); k.box(m.walnut, [0.03, STEP - 0.03, 0.24], [s * 0.42, (STEP - 0.03) / 2, 0.1]); }
  k.box(m.walnut, [0.92, 0.03, 0.27], [0, STEP - 0.015, 0.115], { bevel: 0.008, grain: 'x' }); k.box(m.walnut, [0.86, STEP - 0.04, 0.025], [0, (STEP - 0.04) / 2, 0.21], { grain: 'x' });
  // a green baize behind the goods, so that every toy stands out
  k.box(m.plain(0x1f3a30, 0.98), [0.88, TOP - STEP - 0.05, 0.006], [0, (TOP + STEP) / 2 - 0.02, -0.012], { bevel: 0 });
  const stands = PEGS.map((x, i) => {
    k.lathe(m.mahogany, [[0, 0], [0.078, 0], null, [0.08, 0.006], [0.076, 0.016], [0.07, 0.018], null, [0.07, 0.02], [0, 0.02]], [x, STEP, PEGZ], { seg: 44 });
    // what the customer pays, and what the toy costs now
    k.box(m.brass, [0.19, 0.074, 0.012], [x, STEP - 0.05, 0.254], { bevel: 0.004 }); k.box(m.mahogany, [0.2, 0.085, 0.03], [x, STEP - 0.05, 0.236], { bevel: 0.005 });
    const pays = card(canvasTexture(256, 176, (c, a, b) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, a, b); c.strokeStyle = '#26343c'; c.lineWidth = 6; c.strokeRect(7, 7, a - 14, b - 14); write(c, ['PAYS'], a / 2, 38, 34, { color: '#26343c' }); write(c, [String(WANTED[i])], a / 2, 112, 112, { color: '#7a1a14', font: TYPE }); }), 0.082, 0.056, { rough: 0.3 }); pays.position.set(x - 0.045, STEP - 0.05, 0.2605); g.add(pays);
    const now = numbers(0.08, 0.05); now.mesh.position.set(x + 0.046, STEP - 0.05, 0.2605); g.add(now.mesh);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3a2a14, roughness: 0.25, emissive: 0xffb040, emissiveIntensity: 0 })); lamp.position.set(x, STEP + 0.004, 0.246); g.add(lamp); k.add(m.brass, torus(0.0095, 0.0022, 22, 6), { at: [x, STEP + 0.002, 0.246], rot: [Math.PI / 2, 0, 0] });
    return { now, lamp };
  });
  const sign = enamel(['ALL PRICES IN PENCE'], 0.36, 0.036, { size: 52 }); sign.position.set(0, TOP - 0.028, 0.013); g.add(sign);
  // her till
  const T: V3 = [0.43, TOP, -0.15];
  k.in(T, [0, -0.3, 0], () => { k.box(m.brass, [0.2, 0.1, 0.13], [0, 0.05, 0], { bevel: 0.012 }); k.box(m.brass, [0.16, 0.1, 0.07], [0, 0.145, -0.02], { bevel: 0.014 }); for (let i = 0; i < 5; i++) for (let q = 0; q < 2; q++) { k.add(m.bone, cyl(0.0095, 0.008, 16), { at: [-0.066 + i * 0.033, 0.036 + q * 0.03, 0.068], rot: [Math.PI / 2, 0, 0] }); } k.lathe(m.steel, [[0.026, 0], [0.028, 0.003], [0.024, 0.014], [0.012, 0.022], [0, 0.024]], [0, 0.196, -0.02], { seg: 26 }); k.add(m.brass, ball(0.005, 10), { at: [0, 0.222, -0.02] }); });
  const till = numbers(0.12, 0.066); till.mesh.position.set(T[0] - Math.sin(0.3) * 0.018, T[1] + 0.146, T[2] + 0.0165); till.mesh.rotation.y = -0.3; g.add(till.mesh);
  // the notebook, a price on every line
  const book = card(canvasTexture(512, 360, (c, a, b) => { paperGround(c, a, b, '#e8dcb8', '#c4ad7c'); c.strokeStyle = 'rgba(60,70,110,.4)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20, 46 + i * 34); c.lineTo(a - 20, 46 + i * 34); c.stroke(); } c.fillStyle = '#2a1c10'; c.font = `24px ${TYPE}`; const w = ['1 moon, paper', '1 patch', '1 chair, small', '1 storm', '1 good night', '1 floor']; w.forEach((l, i) => { c.fillText(l, 30, 74 + i * 34); c.fillText(['1', '0', '6', '0', '0', '88'][i], 206, 74 + i * 34); }); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(a / 2 - 2, 0, 5, b); }), 0.17, 0.12, { rough: 1 });
  book.rotation.x = -Math.PI / 2; book.position.set(-0.17, TOP + 0.0105, -0.15); g.add(book); k.box(m.redleather, [0.18, 0.006, 0.128], [-0.17, TOP + 0.003, -0.15], { bevel: 0.002 }); k.box(m.pages, [0.17, 0.005, 0.12], [-0.17, TOP + 0.0075, -0.15], { bevel: 0.001 });
  g.add(k.build());
  // the nine pieces, each a thing of its own
  const spins: Spinner[][][] = [], pieces = PIECES.map((row, r) => row.map((p, i) => { const q = new Kit(), s: Spinner[] = []; addPiece(q, t, r, p, i, s); const o = q.build(); s.forEach((z) => o.add(z.g)); (spins[r] ??= [])[i] = s; o.position.set(0, STEP + 0.02 + BASE[r], PEGZ); g.add(o); return o; }));
  return { g, stands, till, pieces, spins };
}

/** fingers of rods and balls, palm up; +z is where they point */
function openHand(k: Kit, mat: THREE.Material, side: 1 | -1, curl: number) {
  k.add(mat, box(0.046, 0.013, 0.05, 0.006), { at: [0, 0, 0] }); k.add(mat, torus(0.0125, 0.0018, 22, 6), { at: [0, 0.0072, 0], rot: [Math.PI / 2, 0, 0] });
  const finger = (x: number, z: number, l: number, yaw: number, r = 0.0056) => { let p: V3 = [x, 0.0, z], an = curl * 0.25; for (let i = 0; i < 3; i++) { const q = l * [0.42, 0.33, 0.25][i], n: V3 = [p[0] + Math.sin(yaw) * Math.cos(an) * q, p[1] + Math.sin(an) * q, p[2] + Math.cos(yaw) * Math.cos(an) * q]; k.add(mat, limbs(p, n, r, r * 0.88, 12)); k.add(mat, ball(r * 1.18, 12), { at: p }); p = n; an += curl; r *= 0.9; } k.add(mat, ball(r * 0.98, 12), { at: p }); };
  [-0.0175, -0.006, 0.006, 0.0175].forEach((x, i) => finger(x, 0.025, [0.046, 0.054, 0.052, 0.042][i], x * 5)); finger(-side * 0.024, -0.008, 0.044, -side * 0.95, 0.0062);
  k.add(mat, cyl(0.013, 0.02, 20), { at: [0, 0, -0.033], rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) k.add(mat, torus(0.0135, 0.0018, 22, 6), { at: [0, 0, -0.027 - i * 0.006] });
}
const ICON: Record<Marble, (x: CanvasRenderingContext2D) => void> = {
  heed: (x) => { x.beginPath(); x.moveTo(-40, 0); x.quadraticCurveTo(0, -40, 40, 0); x.quadraticCurveTo(0, 40, -40, 0); x.stroke(); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); },
  use: (x) => { x.rotate(0.6); x.beginPath(); x.ellipse(0, -24, 13, 19, 0, 0, 7); x.fill(); x.lineWidth = 8; x.beginPath(); x.moveTo(0, -8); x.lineTo(0, 42); x.stroke(); },
  time: (x) => { x.rotate(0.5); x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(30, -20, 24, 18, 0, 28); x.bezierCurveTo(-24, 18, -30, -20, 0, -40); x.fill(); x.lineWidth = 6; x.beginPath(); x.moveTo(0, 20); x.lineTo(0, 44); x.stroke(); },
};
export const SLOT: Record<Marble, number> = { heed: -0.045, use: 0, time: 0.045 };
/** where the row of empty places is, from her own middle */
export const CHESTY = 0.958;

/** how far down her eyelids come */
const SHUT = 0.72;

export function buildHer(m: Mats) {
  const g = new THREE.Group(), body = new Kit(); g.position.set(...SHE);
  const skin = m.brass.clone(); skin.name = 'skin'; skin.roughness = 1.5; skin.color.setRGB(1, 0.94, 0.86); skin.userData.tile = 0.9;
  const coat = m.cloth.clone(); coat.name = 'coat'; coat.color.setRGB(1.7, 1.7, 1.75); coat.userData.tile = m.cloth.userData.tile;
  // the coat: gray, cut for somebody of six
  const fold = (f: Sdf): Sdf => (a, b, c) => f(a, b, c) + Math.max(0, 1.06 - b) * 0.008 * Math.sin(a * 60 + Math.sin(b * 9)) * (Math.abs(a) > 0.085 ? 1 : 0);
  const trunk = melt(0.05, slabbox([0, 0.93, 0], [0.108, 0.17, 0.078], 0.06), mirror(limb([0.02, 1.085, -0.004], [0.112, 1.055, -0.004], 0.05, 0.043)), slabbox([0, 0.72, 0.005], [0.125, 0.09, 0.095], 0.06));
  const arms = mirror(melt(0.03, limb([0.118, 1.05, 0], [0.158, 0.9, 0.05], 0.042, 0.036), limb([0.158, 0.9, 0.05], [0.112, 0.822, 0.262], 0.036, 0.031)));
  const all = carve(0.004, fold(melt(0.02, trunk, arms)), slabbox([0, CHESTY - 0.004, 0.1], [0.077, 0.06, 0.055], 0.004), sph([0, 1.16, 0], 0.045));
  body.add(coat, sculpt(all, [-0.23, 0.6, -0.13], [0.23, 1.16, 0.32], 0.0092));
  // collar and lapels, the same as mine
  body.add(coat, sculpt(mirror(melt(0.012, limb([0.0, 1.128, -0.05], [0.058, 1.122, -0.012], 0.016, 0.017), limb([0.058, 1.122, -0.012], [0.018, 1.058, 0.074], 0.017, 0.013))), [-0.1, 1.02, -0.09], [0.1, 1.17, 0.11], 0.007));
  for (const s of [-1, 1]) body.add(coat, torus(0.0325, 0.0055, 26, 8), { at: [s * 0.112, 0.822, 0.262], rot: [0.36, s * -0.44, 0] });
  // the square post between her shoulders
  body.lathe(m.brass, [[0, 0], [0.026, 0], [0.026, 0.004], [0.012, 0.009], [0, 0.01]], [0, 1.02, -0.082], { rot: [-Math.PI / 2, 0, 0], seg: 30 }); body.add(m.steel, box(0.0125, 0.0125, 0.03, 0.001), { at: [0, 1.02, -0.104] });
  // behind the coat's front: three empty places
  body.box(m.walnut, [0.152, 0.118, 0.008], [0, CHESTY - 0.004, 0.049], { bevel: 0.001, grain: 'x' });
  for (const x of Object.values(SLOT)) { body.add(m.brass, torus(0.0178, 0.0032, 30, 8), { at: [x, CHESTY - 0.012, 0.0545] }); body.add(m.black, cyl(0.0165, 0.002, 26), { at: [x, CHESTY - 0.012, 0.0535], rot: [Math.PI / 2, 0, 0] }); }
  body.lathe(skin, [[0.022, 0], [0.021, 0.03], [0.024, 0.06]], [0, 1.1, 0], { seg: 26 }); for (let i = 0; i < 4; i++) body.add(skin, torus(0.0228, 0.0022, 26, 6), { at: [0, 1.108 + i * 0.0085, 0], rot: [Math.PI / 2, 0, 0] });
  // a stool, and shoes that do not reach the floor
  body.lathe(m.mahogany, [[0, 0.6], [0.13, 0.6], null, [0.14, 0.61], [0.14, 0.625], [0.12, 0.635], [0, 0.635]], [0, 0, 0], { seg: 34 }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; body.add(m.mahogany, limbs([Math.sin(a) * 0.09, 0.61, Math.cos(a) * 0.09], [Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19], 0.014, 0.011)); } body.add(m.brass, torus(0.13, 0.006, 40, 8), { at: [0, 0.26, 0], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) { body.add(coat, limbs([s * 0.055, 0.64, 0.06], [s * 0.055, 0.42, 0.12], 0.034, 0.026)); body.add(m.black, ball(1, 16), { at: [s * 0.055, 0.375, 0.15], scale: [0.028, 0.026, 0.05] }); }
  g.add(body.build());
  const pics = card(canvasTexture(512, 128, (x, w, h) => { x.fillStyle = '#c9a052'; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = '#23150a'; x.lineWidth = 7; x.lineCap = 'round'; (Object.keys(SLOT) as Marble[]).forEach((k) => { x.save(); x.translate(w / 2 + (SLOT[k] / 0.14) * w, h / 2); ICON[k](x); x.restore(); }); }), 0.14, 0.035, { rough: 0.35, metal: 0.6 }); pics.position.set(0, CHESTY + 0.032, 0.0535); g.add(pics);
  const words = card(canvasTexture(560, 76, (x, w, h) => { paperGround(x, w, h); write(x, ['No. 6. The rest of her keeps falling out. O. V.'], w / 2, h / 2 + 2, 42, { italic: true, max: w - 30 }); }), 0.138, 0.0188, { rough: 1 }); words.position.set(0, CHESTY - 0.0475, 0.0536); g.add(words);
  const marbles = Object.fromEntries((Object.keys(SLOT) as Marble[]).map((k) => { const o = marbleModel(m, k); o.scale.setScalar(0.4); o.position.set(SLOT[k], CHESTY - 0.012, 0.061); o.visible = false; g.add(o); return [k, o]; })) as unknown as Record<Marble, THREE.Group>;
  // the walnut door, and the two halves of the coat's front that button over it
  const door = new THREE.Group(), dk = new Kit(); door.position.set(-0.076, CHESTY - 0.004, 0.082); dk.box(m.walnut, [0.15, 0.116, 0.007], [0.076, 0, 0], { bevel: 0.002, grain: 'x' }); dk.add(m.brass, torus(0.012, 0.002, 22, 6), { at: [0.132, 0, 0.005] }); door.add(dk.build()); g.add(door);
  const flaps = [-1, 1].map((s) => {
    const f = new THREE.Group(), q = new Kit(); f.position.set(s * 0.084, CHESTY - 0.002, 0.082);
    q.box(coat, [0.0865, 0.136, 0.011], [-s * 0.0425, 0, 0.0065], { bevel: 0.005 }); if (s > 0) for (let i = 0; i < 3; i++) q.add(m.plain(0x8a7c62, 0.45), cyl(0.0068, 0.004, 16), { at: [-0.072, 0.045 - i * 0.045, 0.0135], rot: [Math.PI / 2, 0, 0] });
    f.add(q.build()); g.add(f); return f;
  });
  const chest = (k: number) => { flaps[0].rotation.y = -2.5 * Math.min(1, k * 1.6); flaps[1].rotation.y = 2.5 * Math.min(1, k * 1.6); door.rotation.y = -2.2 * Math.max(0, (k - 0.45) / 0.55); };

  // ---- the head: brass, with walnut hair cut straight
  const head = new THREE.Group(), hk = new Kit(); head.position.set(0, 1.142, 0);
  const eyeAt: V3 = [0.0335, 0.098, 0.0655];
  const face = melt(0.022, egg([0, 0.102, 0.004], [0.077, 0.09, 0.077]), mirror(sph([0.034, 0.072, 0.046], 0.028)), egg([0, 0.034, 0.03], [0.032, 0.022, 0.032]));
  hk.add(skin, sculpt(melt(0.008, carve(0.006, face, mirror(sph([eyeAt[0], eyeAt[1], eyeAt[2] + 0.004], 0.0195))), egg([0, 0.081, 0.0835], [0.0075, 0.0085, 0.009])), [-0.095, 0, -0.09], [0.095, 0.2, 0.105], 0.0052));
  const shell = (x: number, y: number, z: number) => egg([0, 0.112, -0.006], [0.0905, 0.0985, 0.0905])(x, y, z);
  const hair: Sdf = (x, y, z) => { const strand = 0.0016 * Math.sin(Math.atan2(x, z + 0.02) * 46), d = shell(x, y, z) + strand, side = Math.abs(x) > 0.05 ? 1 : 0, low = z > 0.02 ? (side ? 0.062 + (z - 0.02) * 0.5 : 0.136) : 0.046; return Math.max(d, low - y, z > 0.0 && y < 0.128 ? (0.0605 - Math.abs(x)) * 1 : -1); };
  hk.add(m.walnut, sculpt(hair, [-0.104, 0.03, -0.11], [0.104, 0.222, 0.1], 0.0062));
  // the mouth is one line, engraved; the cheeks are only paint
  hk.add(m.black, tube([[-0.0165, 0.0505, 0.0715], [-0.006, 0.0478, 0.0775], [0.006, 0.0478, 0.0775], [0.0165, 0.0505, 0.0715]], 0.0012, 18, 6));
  // the cheeks: red paint, laid on where the face really is
  for (const s of [-1, 1]) { const n = new THREE.Vector3(s * 0.54, -0.25, 0.8).normalize(), o = new THREE.Vector3(0, 0.074, 0.02), q = o.clone(); let l = 0.03; while (l < 0.12 && face(q.copy(o).addScaledVector(n, l).x, q.y, q.z) < 0) l += 0.0005; hk.add(m.plain(0x9c3a26, 0.75), ball(0.0115, 26), { at: q.addScaledVector(n, 0.0014 - 0.0115).toArray() as V3 }); }
  head.add(hk.build());
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * eyeAt[0], eyeAt[1], eyeAt[2]);
    const globe = new THREE.Group(), gk = new Kit(); gk.add(m.plain(0xf0ead8, 0.12), ball(0.0158, 26)); gk.add(m.plain(0x2c1a10, 0.1), ball(0.0098, 20), { at: [0, 0, 0.0092], scale: [1, 1, 0.76] }); gk.add(m.black, ball(0.0056, 14), { at: [0, 0, 0.0132], scale: [1, 1, 0.76] }); globe.add(gk.build()); e.add(globe);
    // lids: a half shell above that comes down
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0172, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin.clone()); (lid.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; e.add(lid); head.add(e);
    lid.add(piece(m.black, torus(0.0177, 0.0014, 26, 6, Math.PI), { rot: [Math.PI / 2, 0, 0] }));
    // and one below that stays where it is, so that the two meet in a line
    const low = new THREE.Mesh(lid.geometry, lid.material); low.rotation.x = SHUT + Math.PI; low.scale.setScalar(0.985); e.add(low);
    return { globe, lid };
  });
  /** 0 = shut, 1 = wide open */
  const lids = (k: number) => { for (const e of eyes) { e.globe.visible = k > 0.03; e.lid.rotation.x = THREE.MathUtils.lerp(SHUT, -0.62, k); } };
  g.add(head);

  // ---- hands on the counter
  const left = new THREE.Group(), lk = new Kit(); openHand(lk, m.brass, 1, 0.28); left.add(lk.build()); left.position.set(0.115, TOP + 0.017, 0.325); left.rotation.set(-0.06, -0.22, 0); g.add(left);
  const right = new THREE.Group(), rk = new Kit(); openHand(rk, m.brass, -1, 0.62); right.add(rk.build()); right.rotation.set(0.35, 0.3, Math.PI); const pen = new THREE.Group(), pk = new Kit(); pk.add(m.plain(0x27466e, 0.4), limbs([0, 0.0, 0], [0.03, 0.088, -0.045], 0.0042)); pk.add(m.birch, lathe([[0.0004, -0.012], [0.0042, 0]], 10)); pen.add(pk.build()); pen.position.set(-0.108, TOP + 0.024, 0.372); right.position.set(-0.118, TOP + 0.045, 0.312); g.add(right, pen);
  // the key on its ribbon, with its price
  const key = new THREE.Group(), ks = keyShape(m.steel, [[0, 0.012], [0.0065, 0.007], [0.013, 0.012], [0.0195, 0.007]], { bow: 3 }); const blue = m.steel.clone(); blue.color.setRGB(0.38, 0.62, 1.25); blue.name = 'bluesteel'; ks.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = blue; });
  ks.scale.setScalar(0.62); ks.position.set(-0.012, 1.052, 0.106); ks.rotation.set(0.12, 0, 0.1); key.add(ks); const rib = m.plain(0x7a1a1e, 0.8); key.add(piece(rib, tube([[-0.06, 1.13, 0.015], [-0.045, 1.105, 0.066], [-0.012, 1.078, 0.1], [0.004, 1.08, 0.101], [0.045, 1.108, 0.066], [0.06, 1.13, 0.015]], 0.0021, 30, 6)));
  const tag = card(canvasTexture(420, 250, (x, w, h) => { paperGround(x, w, h, '#b3a27a', '#94815a'); x.strokeStyle = '#6a120c'; x.lineWidth = 5; x.strokeRect(12, 12, w - 24, h - 24); write(x, ['FOR SALE'], w / 2, 56, 52, { color: '#5c0d08' }); write(x, ['The price is one thing', 'that costs nothing.'], w / 2, 158, 43, { max: w - 40, color: '#140a04' }); }), 0.058, 0.0345, { rough: 1 }); tag.position.set(0.043, 1.055, 0.1035); tag.rotation.set(-0.1, 0.18, -0.09); key.add(tag, piece(rib, limbs([0.004, 1.08, 0.101], [0.02, 1.068, 0.103], 0.0012))); g.add(key);
  void prof;
  return { g, head, eyes, lids, chest, marbles, left, right, pen, key };
}
/** My hand, as far as anybody sees it: a gray sleeve, a dark glove, and between the two whatever there is. Palm down; the fingers point along -z. */
export function buildMine(m: Mats) {
  const g = new THREE.Group(), k = new Kit(), glove = m.plain(0x2a1c14, 0.62), coat = m.cloth.clone(); coat.color.setRGB(1.7, 1.7, 1.75); coat.userData.tile = m.cloth.userData.tile;
  const f = (x: number, l: number, yaw: number, r: number): Sdf => limb([x, 0, -0.03], [x + Math.sin(yaw) * l, -0.016, -0.03 - Math.cos(yaw) * l], r, r * 0.82);
  const hand = melt(0.014, slabbox([0, 0, 0.004], [0.036, 0.014, 0.043], 0.013), f(-0.028, 0.062, -0.09, 0.0098), f(-0.0095, 0.074, -0.02, 0.0102), f(0.0095, 0.07, 0.05, 0.0102), f(0.0275, 0.054, 0.14, 0.0092), limb([-0.03, -0.002, 0.02], [-0.058, -0.012, -0.026], 0.0125, 0.0105));
  k.add(glove, sculpt(melt(0.012, hand, limb([0, 0, 0.045], [0, 0.001, 0.068], 0.0225, 0.026)), [-0.085, -0.045, -0.125], [0.07, 0.04, 0.1], 0.0048));
  k.add(glove, torus(0.0255, 0.0035, 30, 8), { at: [0, 0.001, 0.076] });
  // the wrist
  k.add(m.brass, cyl(0.0195, 0.06, 28), { at: [0, 0.001, 0.1], rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) k.add(m.brass, torus(0.02, 0.002, 28, 6), { at: [0, 0.001, 0.084 + i * 0.0075] });
  k.lathe(coat, [[0.034, 0], [0.038, 0.004], [0.041, 0.05], [0.046, 0.2], [0.05, 0.36]], [0, 0.002, 0.098], { rot: [Math.PI / 2, 0, 0], seg: 30 }); k.lathe(m.black, [[0, 0.004], [0.035, 0.004]], [0, 0.002, 0.1], { rot: [-Math.PI / 2, 0, 0], seg: 24 });
  g.add(k.build());
  // the edge of the glove, which can be turned back
  const cuff = piece(glove, lathe(prof([[0.0265, 0], [0.028, 0.012], [0.0275, 0.024]]), 30), { rot: [Math.PI / 2, 0, 0] }); cuff.position.set(0, 0.001, 0.076); ((cuff.children[0] as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide; g.add(cuff);
  return { g, cuff };
}
