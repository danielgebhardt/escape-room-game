/** The desk: the page on its stand, the spoon with the wax, two cups. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround } from '../../gfx/draw.ts';
import { Flame, halo } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, limbs, torus, tube } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { N, type Tucked } from '../../puzzles/fold.ts';
import { back, BACK, front, monogram, PAGEH, SEAL_AT, SLIP_AT } from './ink.ts';
import { DESK, PAGE } from './plan.ts';

export const TOP = 0.78;
/** a strip of paper with a slip of her signature on it */
export function slipCard(upto = 3): THREE.Mesh { return card(canvasTexture(420, 210, (x, w, h) => { paperGround(x, w, h, '#efe5cb', '#d6c296'); monogram(x, w / 2, h / 2 - 4, h * 0.82, '#16203c', upto); }), 0.126, 0.063); }

export function buildDesk(m: Mats) {
  const root = new THREE.Group(), k = new Kit(); root.position.set(...DESK); root.rotation.y = Math.PI / 2;
  k.box(m.mahogany, [1.5, 0.045, 0.68], [0, TOP - 0.022, 0], { grain: 'x', bevel: 0.012 }); k.box(m.leather, [1.3, 0.004, 0.5], [0, TOP + 0.001, 0.02], { bevel: 0.001 });
  for (const s of [-1, 1]) { k.box(m.mahogany, [0.36, 0.64, 0.6], [s * 0.54, 0.41, 0], { bevel: 0.01 }); for (let i = 0; i < 3; i++) { k.box(m.mahogany, [0.3, 0.17, 0.02], [s * 0.54, 0.2 + i * 0.205, 0.303], { grain: 'x', bevel: 0.006 }); k.add(m.brass, torus(0.026, 0.004, 24, 8, Math.PI), { at: [s * 0.54, 0.205 + i * 0.205, 0.32], rot: [0, 0, Math.PI] }); } k.box(m.mahogany, [0.4, 0.07, 0.64], [s * 0.54, 0.035, 0], { bevel: 0.014 }); }
  // the stand that holds the page by its upper edge
  const y = PAGE.y, z = PAGE.z - 0.05; k.lathe(m.brass, [[0, 0], [0.11, 0], [0.115, 0.008], [0.09, 0.018], [0.03, 0.028], [0.014, 0.05], [0, 0.05]], [0, TOP + 0.002, z - 0.05], { seg: 48 }); k.add(m.brass, cyl(0.009, y - TOP - 0.02, 16), { at: [0, (y + TOP) / 2 + 0.01, z - 0.05] });
  k.add(m.brass, cyl(0.007, PAGE.w + 0.06, 14), { at: [0, y + 0.012, z], rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) k.add(m.brass, ball(0.013, 16), { at: [s * (PAGE.w / 2 + 0.036), y + 0.012, z] }); k.add(m.brass, limbs([0, y + 0.012, z], [0, y + 0.012, z - 0.05], 0.007));
  for (const s of [-0.15, 0.15]) k.box(m.oldbrass, [0.034, 0.03, 0.014], [s, y, z + 0.047], { bevel: 0.003 });
  // the lamp
  k.lathe(m.brass, [[0, 0], [0.075, 0], [0.08, 0.01], [0.04, 0.026], [0.02, 0.04], [0.05, 0.07], [0.062, 0.1], [0.045, 0.13], [0.024, 0.142], [0, 0.143]], [-0.55, TOP, -0.08], { seg: 44 }); k.lathe(m.glass, [[0.026, 0.145], [0.036, 0.175], [0.03, 0.22], [0.02, 0.29], [0.02, 0.33]], [-0.55, TOP, -0.08], { seg: 36, cast: false });
  // the spoon over its burner, and the wax
  const S: [number, number] = [0.5, 0.14]; k.lathe(m.brass, [[0, 0], [0.05, 0], [0.052, 0.008], [0.03, 0.016], [0.032, 0.035], [0.02, 0.044], [0.008, 0.046], [0.008, 0.052], [0, 0.052]], [S[0], TOP + 0.003, S[1]], { seg: 36 });
  for (let i = 0; i < 3; i++) { const a = 0.5 + (i * Math.PI * 2) / 3; k.add(m.oldbrass, limbs([S[0] + Math.cos(a) * 0.05, TOP + 0.006, S[1] + Math.sin(a) * 0.05], [S[0] + Math.cos(a) * 0.034, TOP + 0.115, S[1] + Math.sin(a) * 0.034], 0.0028)); } k.add(m.oldbrass, torus(0.034, 0.003, 32, 8), { at: [S[0], TOP + 0.115, S[1]], rot: [Math.PI / 2, 0, 0] });
  // two cups, one of them never used
  const china = m.plain(0xe6e2d6, 0.2); for (const [x, q, full] of [[-0.3, 0.2, 1], [-0.17, 0.25, 0]]) { k.lathe(china, [[0, 0], [0.05, 0.002], [0.062, 0.01], [0.06, 0.012], [0.03, 0.008], [0, 0.008]], [x, TOP + 0.003, q], { seg: 40 }); k.lathe(china, [[0.018, 0.01], [0.022, 0.012], [0.036, 0.035], [0.04, 0.06], [0.038, 0.06], [0.033, 0.036], [0.018, 0.016], [0, 0.015]], [x, TOP + 0.003, q], { seg: 40 }); k.add(china, torus(0.014, 0.003, 22, 8), { at: [x + 0.048, TOP + 0.042, q] }); if (full) k.add(m.plain(0x2a1408, 0.1), cyl(0.036, 0.002, 30), { at: [x, TOP + 0.047, q] }); }
  root.add(k.build());
  const lamp = new Flame([-0.55, TOP + 0.185, -0.08], 0.024, 0.06), lampGlow = halo([-0.55, TOP + 0.2, -0.08], 0.7, 0xffa050, 0.35); root.add(lamp, lampGlow);
  const spoon = new THREE.Group(); spoon.position.set(S[0], TOP + 0.118, S[1]); { const q = new Kit(); q.lathe(m.brass, [[0, -0.018], [0.016, -0.016], [0.028, -0.004], [0.031, 0.002], [0.029, 0.002], [0.025, -0.004], [0.014, -0.0135], [0, -0.015]], [0, 0, 0], { seg: 34 }); q.add(m.brass, tube([[0.029, 0.001, 0], [0.06, 0.012, 0.004], [0.12, 0.016, 0.012]], 0.0032, 20, 8)); q.add(m.ebony, limbs([0.115, 0.0155, 0.011], [0.18, 0.02, 0.02], 0.007, 0.009)); spoon.add(q.build()); } root.add(spoon);
  const waxMat = new THREE.MeshPhysicalMaterial({ color: 0x8e1512, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const stub = new THREE.Group(); stub.add(new Kit().add(waxMat, cyl(0.011, 0.03, 18), { at: [0, 0.004, 0], rot: [0, 0, 0.7] }).build()); spoon.add(stub);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.026, 32), waxMat); pool.rotation.x = -Math.PI / 2; pool.position.y = -0.003; pool.visible = false; spoon.add(pool);
  const fire = new Flame([S[0], TOP + 0.075, S[1]], 0.022, 0.05); fire.on = 0; root.add(fire);

  // ---- the page. It hangs from its clip; `turner` turns it round.
  const turner = new THREE.Group(); turner.position.set(0, PAGE.y, PAGE.z); root.add(turner);
  const paper = new THREE.MeshStandardMaterial({ map: front(), roughness: 0.92, side: THREE.DoubleSide }), H = PAGEH;
  const bit = (h: number, y0: number, up: boolean) => { const g = new THREE.PlaneGeometry(PAGE.w, h, 1, 1), u = g.attributes.uv; g.translate(0, up ? -h / 2 : h / 2, 0); for (let i = 0; i < u.count; i++) u.setY(i, 1 - (y0 + (1 - u.getY(i)) * h) / H); const q = new THREE.Mesh(g, paper); q.castShadow = q.receiveShadow = true; return q; };
  const lines = new THREE.Group(); lines.add(bit(PAGE.head, 0, true)); turner.add(lines);
  // a tucked line leaves a corner of paper sticking out at the edge, to pull it out by
  const earG = new THREE.ShapeGeometry(new THREE.Shape([[-0.012, 0.013], [0.012, 0.007], [0.012, -0.007], [-0.012, -0.013]].map(([q, r]) => new THREE.Vector2(q, r)))), earM = new THREE.MeshStandardMaterial({ color: 0xc9a868, roughness: 0.95, side: THREE.DoubleSide });
  const ears = (t: Tucked) => strips.forEach(({ ear }, i) => { ear.visible = t[i] && !(i + 1 < N && t[i + 1]); });
  const strips = Array.from({ length: N }, (_, i) => { const g = new THREE.Group(), y0 = PAGE.head + i * PAGE.line, a = bit(PAGE.line / 2, y0, true), b = bit(PAGE.line / 2, y0 + PAGE.line / 2, false); g.add(a, b); lines.add(g); const ear = new THREE.Mesh(earG, earM); ear.position.set(PAGE.w / 2 + 0.008, 0, 0.001); ear.visible = false; ear.castShadow = true; g.add(ear); return { g, a, b, ear }; });
  /** how far each line is tucked away, 0 to 1 */
  const fold = (t: number[]) => { let y = -PAGE.head; strips.forEach(({ g, a, b }, i) => { const q = (t[i] * Math.PI) / 2 * 0.985, c = Math.cos(q) * PAGE.line; g.position.y = y; a.rotation.x = q; b.position.y = -c; b.rotation.x = -q; y -= c; }); };
  /** the middle of a line, below the clip, when the page is folded like this */
  const lineAt = (t: Tucked, i: number) => { let y = -PAGE.head; for (let j = 0; j < i; j++) if (!t[j]) y -= PAGE.line; return y - (t[i] ? 0 : PAGE.line / 2); };
  const cv = document.createElement('canvas'); cv.width = BACK[0]; cv.height = BACK[1]; const bt = new THREE.CanvasTexture(cv); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8;
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(PAGE.w, H), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.92 })); rear.position.set(0, -H / 2, -0.0012); rear.rotation.y = Math.PI; rear.receiveShadow = rear.castShadow = true; turner.add(rear);
  const ink = (names: (string | null)[], dry: boolean[]) => { back(cv.getContext('2d')!, cv.width, cv.height, names, dry); bt.needsUpdate = true; };
  const on = (p: [number, number]): [number, number, number] => [-(p[0] - 0.5) * PAGE.w, -p[1] * H, -0.0025];
  const slip = slipCard(); slip.rotation.y = Math.PI; slip.position.set(...on(SLIP_AT)); slip.visible = false; turner.add(slip);
  // the seal: a run of wax, and the moth that comes up in it
  const seal = new THREE.Group(); seal.position.set(...on(SEAL_AT)); seal.rotation.y = Math.PI; const blob = new THREE.Group(); { const q = new Kit(); q.add(waxMat, ball(1, 30), { scale: [0.031, 0.029, 0.005] }); for (const [x, y, r] of [[0.024, 0.012, 0.011], [-0.021, 0.017, 0.012], [-0.022, -0.015, 0.011], [0.013, -0.024, 0.012], [0.029, -0.008, 0.008]]) q.add(waxMat, ball(1, 18), { at: [x, y, 0], scale: [r, r, 0.0042] }); blob.add(q.build()); } seal.add(blob);
  const stamp = new THREE.Group(); { const q = new Kit(); q.add(waxMat, torus(0.0225, 0.0017, 46, 8), { at: [0, 0, 0.0045] }); for (const s of [-1, 1]) { q.add(waxMat, ball(1, 18), { at: [s * 0.0085, 0.004, 0.0048], rot: [0, 0, s * 0.5], scale: [0.0095, 0.006, 0.0022] }); q.add(waxMat, ball(1, 18), { at: [s * 0.006, -0.0055, 0.0048], rot: [0, 0, -s * 0.6], scale: [0.0062, 0.0045, 0.002] }); } q.add(waxMat, ball(1, 14), { at: [0, 0, 0.005], scale: [0.0016, 0.0105, 0.0026] }); stamp.add(q.build()); } seal.add(stamp); seal.visible = false; turner.add(seal);
  void box;
  return { root, turner, lines, rear, strips, ears, fold, lineAt, ink, slip, seal, blob, stamp, spoon, stub, pool, fire, lamp, lampGlow };
}
