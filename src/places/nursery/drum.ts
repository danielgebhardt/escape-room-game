/** The table with the picture drum: eight cards on a rack, a crank, and a lens to look through. */
import * as THREE from 'three';
import { canvasTexture } from '../../gfx/draw.ts';
import { ball, cyl, Kit, limbs, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { CARDS, type Pose } from '../../puzzles/zoetrope.ts';
import { EAST, TABLE, TABLEH } from './plan.ts';
import { enamel } from './shell.ts';

const CW = 0.108, CH = 0.088;
/** places on the rack: two rows of four, read like a page; `lift` along the slope's own normal */
const TILT = -0.62;
export const place = (i: number, lift = 0): V3 => { const c = i % 4, r = i < 4 ? 0 : 1, up = r ? 0.062 : 0.164, x = (c - 1.5) * 0.121, s = Math.sin(-TILT), q = Math.cos(-TILT); return [x, TABLEH + 0.03 + up * q + lift * s, 0.26 - up * s + lift * q]; };

/** Two people and a windmill, cut out of black paper. */
function scene(x: CanvasRenderingContext2D, w: number, h: number, i: number) {
  const { pose, mill } = CARDS[i], ink = '#1c1512', red = '#b3231a'; x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f1e3bd'); g.addColorStop(1, '#dcc48f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.scale(w / 256, h / 208); x.lineCap = 'round'; x.lineJoin = 'round';
  x.fillStyle = '#b49a66'; x.beginPath(); x.moveTo(0, 176); x.quadraticCurveTo(70, 150, 150, 170); x.quadraticCurveTo(210, 182, 256, 166); x.lineTo(256, 208); x.lineTo(0, 208); x.fill();
  // the mill, off to the right; one of its sails is red
  x.save(); x.translate(20, 14); x.scale(0.88, 0.9);
  x.fillStyle = ink; x.beginPath(); x.moveTo(196, 168); x.lineTo(203, 84); x.lineTo(219, 84); x.lineTo(226, 168); x.fill(); x.beginPath(); x.arc(211, 84, 11, Math.PI, 0); x.fill();
  for (let q = 0; q < 4; q++) { x.save(); x.translate(211, 80); x.rotate(((q + mill) * Math.PI) / 2 + Math.PI / 4); x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -52); x.stroke(); x.fillStyle = q ? '#cdb684' : red; x.strokeStyle = ink; x.lineWidth = 2; x.beginPath(); x.rect(1, -53, q ? 13 : 17, 40); x.fill(); x.stroke(); x.restore(); }
  x.fillStyle = ink; x.beginPath(); x.arc(211, 80, 5, 0, 7); x.fill(); x.restore();
  // the small one on the left, the tall one on the right, looking at each other
  x.translate(-8, 0);
  const limb = (p: [number, number][], l = 9) => { x.strokeStyle = ink; x.lineWidth = l; x.beginPath(); p.forEach(([a, b], n) => (n ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }, hand = (a: number, b: number) => { x.fillStyle = red; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); };
  const S = { sh: [50, 122] as [number, number] }, T = { sh: [132, 84] as [number, number] };
  // small: a head with a bow, a bell of a dress
  x.fillStyle = ink; x.beginPath(); x.arc(47, 97, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(41, 110); x.lineTo(54, 110); x.lineTo(68, 162); x.lineTo(26, 162); x.fill(); limb([[41, 160], [41, 180]], 6); limb([[54, 160], [54, 180]], 6); x.beginPath(); x.moveTo(42, 83); x.lineTo(28, 74); x.lineTo(30, 90); x.fill(); x.beginPath(); x.moveTo(42, 83); x.lineTo(54, 72); x.lineTo(55, 88); x.fill();
  // tall: a long coat and a hat
  x.beginPath(); x.arc(136, 55, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(125, 70); x.lineTo(146, 70); x.lineTo(156, 152); x.lineTo(116, 152); x.fill(); limb([[127, 150], [126, 180]], 8); limb([[144, 150], [145, 180]], 8);
  const hat = (a: number, b: number, r: number) => { x.save(); x.translate(a, b); x.rotate(r); x.fillStyle = ink; x.fillRect(-20, -4, 40, 6); x.fillRect(-12, -24, 24, 22); x.fillStyle = red; x.fillRect(-12, -10, 24, 5); x.restore(); };
  if (pose === 'hat') { hat(168, 34, 0.7); limb([[143, 82], [166, 66], [162, 44]]); } else { hat(136, 44, 0.04); limb([[144, 84], [158, 104], [156, 126]]); }
  const arm: Record<Pose, [[number, number][], [number, number][]]> = {
    apart: [[S.sh, [58, 138], [55, 152]], [T.sh, [119, 106], [118, 128]]], offer: [[S.sh, [66, 122], [82, 116]], [T.sh, [119, 106], [118, 128]]], reach: [[S.sh, [66, 122], [82, 116]], [T.sh, [116, 100], [105, 113]]],
    joined: [[S.sh, [70, 121], [92, 115]], [T.sh, [112, 100], [94, 115]]], high: [[S.sh, [70, 104], [92, 76]], [T.sh, [112, 88], [94, 74]]], hat: [[S.sh, [66, 122], [82, 116]], [T.sh, [119, 106], [118, 128]]],
  };
  for (const a of arm[pose]) { limb(a); hand(...a[2]); }
  x.restore(); x.strokeStyle = 'rgba(60,36,16,.55)'; x.lineWidth = w * 0.012; x.strokeRect(w * 0.02, w * 0.02, w * 0.96, h - w * 0.04);
}

/** the edge of the lens: a round shape with its corners pushed out, so that the whole picture fits */
const rim = (a: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), e = 0.52; return [Math.sign(c) * Math.abs(c) ** e * 0.126, Math.sign(s) * Math.abs(s) ** e * 0.105]; };
export function buildDrum(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...TABLE); g.rotation.y = EAST;
  k.box(m.mahogany, [0.72, 0.03, 0.62], [0, TABLEH - 0.015, -0.01], { bevel: 0.008, grain: 'x' }); k.box(m.mahogany, [0.62, 0.07, 0.5], [0, TABLEH - 0.06, -0.01], { grain: 'x' });
  for (const x of [-0.29, 0.29]) for (const z of [-0.23, 0.21]) k.lathe(m.mahogany, [[0, 0], [0.014, 0], [0.02, 0.05], [0.015, 0.09], [0.022, 0.4], [0.016, 0.52], [0.025, 0.58], [0.025, 0.66], [0, 0.66]], [x, 0, z], { seg: 22 });
  // the rack
  k.in([0, TABLEH + 0.02, 0.268], [TILT, 0, 0], () => { k.box(m.walnut, [0.52, 0.222, 0.012], [0, 0.113, -0.012], { bevel: 0.004, grain: 'x' }); for (const y of [0.013, 0.115]) k.box(m.brass, [0.5, 0.008, 0.014], [0, y, 0.0], { bevel: 0.002 }); for (const s of [-1, 1]) k.box(m.walnut, [0.014, 0.23, 0.03], [s * 0.262, 0.113, -0.004], { bevel: 0.004 }); });
  k.box(m.walnut, [0.5, 0.014, 0.18], [0, TABLEH + 0.007, 0.2], { grain: 'x' }); for (const s of [-1, 1]) k.add(m.walnut, limbs([s * 0.2, TABLEH + 0.01, 0.1], [s * 0.2, TABLEH + 0.185, 0.135], 0.009));
  // the foot of the drum, its gear box, and the crank's bearing
  const C: V3 = [0, 1.14, -0.17];
  k.lathe(m.mahogany, [[0, TABLEH], [0.13, TABLEH], null, [0.135, TABLEH + 0.012], [0.11, TABLEH + 0.035], [0.04, TABLEH + 0.07], [0.03, TABLEH + 0.16], [0.045, TABLEH + 0.27], [0.05, TABLEH + 0.3], [0, TABLEH + 0.3]], [0, 0, C[2]], { seg: 40 }); k.lathe(m.brass, [[0, 1.03], [0.06, 1.03], [0.062, 1.04], [0.02, 1.05], [0, 1.05]], [0, 0, C[2]], { seg: 34 });
  k.add(m.brass, limbs([0, 0.92, C[2]], [0.2, 0.92, C[2]], 0.009)); k.box(m.brass, [0.03, 0.05, 0.05], [0.09, 0.92, C[2]], { bevel: 0.006 });
  // the lens in front of the drum, on an arm of its own
  k.add(m.brass, tube([[0, 0.87, C[2] + 0.02], [0, 0.9, C[2] + 0.13], [0, 0.98, C[2] + 0.185], [0, 1.045, C[2] + 0.19]], 0.008, 26, 10)); for (const [r, z, q] of [[1, 0.19, 0.0105], [0.92, 0.198, 0.0036]]) k.add(m.brass, tube(Array.from({ length: 40 }, (_, i) => { const [x, y] = rim((i / 40) * Math.PI * 2); return [x * r, C[1] + 0.03 + y * r, C[2] + z] as V3; }), q, 120, 12, true));
  g.add(k.build());
  const crank = new THREE.Group(), ck = new Kit(); crank.position.set(0.2, 0.92, C[2]); ck.add(m.brass, limbs([0, 0, 0], [0, 0.085, 0], 0.008)); ck.add(m.brass, cyl(0.014, 0.02, 20), { rot: [0, 0, Math.PI / 2] }); ck.add(m.ebony, limbs([0.004, 0.085, 0], [0.062, 0.085, 0], 0.012, 0.0095, 18)); ck.add(m.brass, ball(0.011, 14), { at: [0, 0.085, 0] }); crank.add(ck.build()); g.add(crank);
  // the drum itself
  const drum = new THREE.Group(), d = new Kit(), R = 0.15; drum.position.set(...C); const tin = m.plain(0x2b1512, 0.5);
  d.add(tin, cyl(R, 0.006, 56), { at: [0, -0.085, 0] }); for (const y of [-0.085, 0.022, 0.1]) d.add(m.brass, torus(R, 0.0035, 60, 7), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  d.add(tin, new THREE.CylinderGeometry(R, R, 0.106, 56, 1, true), { at: [0, -0.032, 0] }); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; d.add(tin, new THREE.CylinderGeometry(R, R, 0.078, 5, 1, true, a, 0.31), { at: [0, 0.061, 0] }); }
  // gold stars on its side
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; d.add(m.gold, ball(0.0075, 8), { at: [Math.sin(a) * R, -0.032 + (i % 2 ? 0.018 : -0.018), Math.cos(a) * R], scale: [1, 1, 1] }); }
  drum.add(d.build()); g.add(drum); tin.side = THREE.DoubleSide;

  // ---- the eight pictures on one sheet
  const w = 448, h = 364, sheet = canvasTexture(w * 4, h * 2, (x) => { for (let i = 0; i < 8; i++) { x.save(); x.translate((i % 4) * w, Math.floor(i / 4) * h); x.beginPath(); x.rect(0, 0, w, h); x.clip(); scene(x, w, h, i); x.restore(); } });
  const uvOf = (geo: THREE.BufferGeometry, i: number, u0: Float32Array) => { const u = geo.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, ((i % 4) + u0[q * 2]) / 4, 1 - (Math.floor(i / 4) + 1 - u0[q * 2 + 1]) / 2); u.needsUpdate = true; };
  const mat = new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.85 }), edge = m.plain(0xc9b182, 0.9);
  const cards = CARDS.map((_, i) => { const o = new THREE.Group(), p = new THREE.PlaneGeometry(CW, CH); uvOf(p, i, Float32Array.from(p.attributes.uv.array)); const f = new THREE.Mesh(p, mat); f.position.z = 0.0021; f.receiveShadow = true; const b = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 0.004), edge); b.castShadow = true; o.add(f, b); o.rotation.x = TILT; g.add(o); return o; });
  const lg = new THREE.CircleGeometry(1, 72), lp = lg.attributes.position, l0 = new Float32Array(lp.count * 2); for (let i = 1; i < lp.count; i++) { const [x, y] = rim(Math.atan2(lp.getY(i), lp.getX(i))); lp.setXY(i, x, y); } for (let i = 0; i < lp.count; i++) { l0[i * 2] = 0.5 + lp.getX(i) / 0.258; l0[i * 2 + 1] = 0.5 + lp.getY(i) / 0.215; }
  const lens = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.25, emissive: 0xffe2b0, emissiveMap: sheet, emissiveIntensity: 0.0 })); lens.position.set(0, C[1] + 0.03, C[2] + 0.188); g.add(lens);
  const show = (i: number) => uvOf(lg, i, l0); show(0);
  const sign = enamel(['A SHORT STORY'], 0.2, 0.03, { size: 46 }); sign.position.set(0, TABLEH - 0.058, 0.2415); g.add(sign);
  return { g, crank, drum, cards, lens, show };
}
