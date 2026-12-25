/** The case with eighteen toys, a glass door and two price rollers to each; and the bench with six burned ledgers. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, TYPE, write } from '../../gfx/draw.ts';
import { ball, box, cyl, frame, Kit, limbs, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { COLS, PAINT, SHELF } from '../../puzzles/cabinet.ts';
import { BOOKS, CASE, CELL, WEST } from './plan.ts';
import { enamel } from './shell.ts';
import { cell } from './spots.ts';
import { addPiece, BASE, type ToyMats } from './toys.ts';

const SMALL = 0.72, N = SHELF.length, DW = 0.2, DH = CELL.h - CELL.ledge - 0.012, TAGW = 0.1, TAGH = 0.052;
/** where the two rollers of a door are, from the middle of its cell */
export const TAG: V3 = [0, CELL.ledge / 2 + 0.002, 0.131];
export const ROLL = TAGW / 4;

export function buildCase(m: Mats, t: ToyMats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...CASE); g.rotation.y = WEST;
  const W = COLS * CELL.w, H = 3 * CELL.h, mid = 0.01, D = 0.22, wood = m.walnut, back = m.plain(0x2a3c34, 0.95);
  k.box(back, [W, H, 0.01], [0, H / 2, -0.098], { bevel: 0 });
  for (let i = 0; i <= COLS; i++) k.box(wood, [i % COLS ? 0.01 : 0.026, H, D], [(i - COLS / 2) * CELL.w, H / 2, mid], { bevel: 0.002, grain: 'y' });
  for (let r = 0; r < 3; r++) k.box(wood, [W, CELL.ledge, D], [0, r * CELL.h + CELL.ledge / 2, mid], { bevel: 0.002, grain: 'x' });
  k.box(wood, [W + 0.07, 0.028, D + 0.045], [0, H + 0.012, mid + 0.012], { bevel: 0.008, grain: 'x' });
  k.box(wood, [W + 0.05, 0.05, D + 0.03], [0, -0.025, mid + 0.008], { bevel: 0.006, grain: 'x' }); for (const x of [-0.62, 0, 0.62]) k.lathe(wood, [[0, -0.14], [0.024, -0.14], [0.034, -0.11], [0.02, -0.07], [0.03, -0.05], [0, -0.05]], [x, 0, 0.07], { seg: 20 });
  SHELF.forEach((toy, i) => {
    const [x, y] = cell(i), q = new Kit();
    toy.forEach((p, row) => q.in([0, BASE[row], 0], [0, 0, 0], () => addPiece(q, t, row, p, PAINT[i])));
    // each a little turned, the way somebody left it
    const o = q.build(); o.scale.setScalar(SMALL); o.position.set(x, y + CELL.ledge + 0.001, 0.005); o.rotation.y = Math.sin(i * 4.7) * 0.12; g.add(o);
    k.box(m.brass, [TAGW + 0.014, TAGH + 0.012, 0.01], [x, y + TAG[1], 0.123], { bevel: 0.003 });
  });
  g.add(k.build());
  // one mesh for all toys of a material
  const by = new Map<THREE.Material, THREE.Mesh[]>(); for (const o of [...g.children]) if (o.scale.x === SMALL) { o.updateMatrix(); for (const c of o.children as THREE.Mesh[]) { c.geometry.applyMatrix4(o.matrix); (by.get(c.material as THREE.Material) ?? by.set(c.material as THREE.Material, []).get(c.material as THREE.Material)!).push(c); } o.removeFromParent(); }
  const all = new Kit(); for (const l of by.values()) for (const c of l) { const uv = c.geometry.attributes.uv, s = (c.material as THREE.Material).userData.tile ?? 1; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * s, uv.getY(i) * s); all.add(c.material as THREE.Material, c.geometry); }
  g.add(all.build());
  const sign = enamel(['None of these is finished. Please do not tell them.'], 0.72, 0.042, { size: 50 }); sign.position.set(0, -0.027, 0.1345); g.add(sign);

  // ---- the prices, all on one sheet
  const PX = 128, PY = 66, cv = document.createElement('canvas'); cv.width = PX * COLS; cv.height = PY * 3; const x2 = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const tm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 });
  const quad = new Kit(); for (let i = 0; i < N; i++) { const [x, y] = cell(i), c = i % COLS, r = Math.floor(i / COLS), p = new THREE.PlaneGeometry(TAGW, TAGH), u = p.attributes.uv; for (let q = 0; q < 4; q++) u.setXY(q, (c + u.getX(q)) / COLS, 1 - (r + 1 - u.getY(q)) / 3); quad.add(tm, p, { at: [x, y + TAG[1], TAG[2]], cast: false }); }
  g.add(quad.build());
  /** writes a price; `roll` is how far each of its two rollers still has to go, in digits */
  const tag = (i: number, n: number, open: boolean, roll: [number, number] = [0, 0]) => {
    const X = (i % COLS) * PX, Y = Math.floor(i / COLS) * PY; x2.save(); x2.beginPath(); x2.rect(X, Y, PX, PY); x2.clip();
    for (let d = 0; d < 2; d++) {
      const a = X + (d * PX) / 2, q = x2.createLinearGradient(0, Y, 0, Y + PY); q.addColorStop(0, '#5a4c38'); q.addColorStop(0.5, open ? '#cfe0b8' : '#f2e8cc'); q.addColorStop(1, '#5a4c38'); x2.fillStyle = q; x2.fillRect(a + 2, Y, PX / 2 - 4, PY); x2.fillStyle = '#0a0806'; x2.fillRect(a - 2, Y, 4, PY); x2.fillRect(a + PX / 2 - 2, Y, 2, PY);
      const v = d ? n % 10 : Math.floor(n / 10); x2.font = `${PY * 0.84}px ${TYPE}, monospace`; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillStyle = '#2a1408'; const o = roll[d] * PY; x2.fillText(String(v), a + PX / 4, Y + PY * 0.55 + o); if (roll[d]) x2.fillText(String((v - Math.sign(roll[d]) + 10) % 10), a + PX / 4, Y + PY * 0.55 + o - Math.sign(roll[d]) * PY);
    }
    x2.restore(); tex.needsUpdate = true;
  };

  // ---- the doors, and what somebody wrote behind them
  const f = new Kit(); f.add(m.brass, frame(DW - 0.014, DH - 0.014, [[0, -0.003], [0, 0.003], [0.007, 0.003], [0.007, -0.003]])); const rim = (f.build().children[0] as THREE.Mesh).geometry; rim.translate(DW / 2, 0, 0);
  const knob = new Kit(); knob.add(m.brass, rim); knob.add(m.brass, cyl(0.0055, 0.012, 14), { at: [DW - 0.004, 0, 0.007], rot: [Math.PI / 2, 0, 0] }); knob.add(m.brass, ball(0.0068, 12), { at: [DW - 0.004, 0, 0.014] });
  const g1 = (knob.build().children[0] as THREE.Mesh).geometry, g2 = new THREE.PlaneGeometry(DW - 0.012, DH - 0.012); g2.translate(DW / 2, 0, 0);
  // brass texture coordinates were divided for the material twice; it is a thin frame and nobody will know
  const clear = m.glass.clone(), rims = new THREE.InstancedMesh(g1, m.brass, N), glass = new THREE.InstancedMesh(g2, clear, N); clear.opacity = 0.05; rims.castShadow = false; rims.frustumCulled = glass.frustumCulled = false; g.add(rims, glass);
  const note = canvasTexture(256, 170, (c, a, b) => { paperGround(c, a, b); write(c, ['Not this one', 'either.'], a / 2, b / 2, 46, { italic: true }); });
  const notes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.066, 0.044), new THREE.MeshStandardMaterial({ map: note, roughness: 1 }), N); notes.frustumCulled = false; g.add(notes);
  const M = new THREE.Matrix4(), O = new THREE.Object3D();
  /** how far a door stands open, 0 to 1 */
  const door = (i: number, k1: number, kept = false) => {
    const [x, y] = cell(i); O.position.set(x - DW / 2, y + CELL.ledge + DH / 2 + 0.004, 0.124); O.rotation.set(0, -1.75 * k1, 0); O.scale.setScalar(1); O.updateMatrix(); rims.setMatrixAt(i, O.matrix); glass.setMatrixAt(i, O.matrix);
    if (k1 > 0.01 && !kept) M.compose(new THREE.Vector3(x + 0.052, y + CELL.ledge + 0.0215, 0.092), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, -0.2, 0.05)), new THREE.Vector3(1, 1, 1)); else M.makeScale(0, 0, 0);
    notes.setMatrixAt(i, M); rims.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = notes.instanceMatrix.needsUpdate = true;
  };
  for (let i = 0; i < N; i++) { door(i, 0); tag(i, 0, false); }
  return { g, tag, door };
}

/** six ledgers on a bench, each a little less burned than the one before */
export function buildLedgers(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...BOOKS); g.rotation.y = WEST;
  k.box(m.oak, [0.74, 0.03, 0.26], [0, 0.42, 0], { bevel: 0.006, grain: 'x' }); for (const x of [-0.31, 0.31]) k.box(m.oak, [0.03, 0.405, 0.22], [x, 0.2, 0], { bevel: 0.004 }); k.box(m.oak, [0.6, 0.06, 0.022], [0, 0.34, 0], { grain: 'x' });
  const char = m.plain(0x0c0a09, 1), edge = m.plain(0x2c2018, 1);
  const cover = [m.redleather, m.leather, m.redleather, m.leather, m.redleather, m.leather];
  for (let i = 0; i < 6; i++) {
    const x = -0.285 + i * 0.112, h = 0.15 + i * 0.012, lean = [0.05, 0.02, -0.03, 0.03, 0.0, -0.09][i];
    k.in([x, 0.436, 0.0], [0, 0, lean], () => {
      for (const s of [-1, 1]) k.box(cover[i], [0.006, h, 0.17], [s * 0.026, h / 2, 0], { bevel: 0.002 }); k.box(cover[i], [0.058, h, 0.008], [0, h / 2, 0.083], { bevel: 0.003 }); k.box(edge, [0.044, h - 0.012, 0.155], [0, h / 2, -0.002], { bevel: 0.001 }); k.box(m.pages, [0.0445, (h - 0.02) * (0.3 + i * 0.12), 0.1555], [0, (h * (0.3 + i * 0.12)) / 2, -0.0018], { bevel: 0.001 });
      // the burned top edge
      for (let q = 0; q < 9; q++) { const a = Math.sin(q * 7.7 + i * 3) * 0.5 + 0.5; k.box(char, [0.061, 0.012 + a * (0.05 - i * 0.006), 0.022], [0, h - 0.004 - a * 0.012, -0.078 + q * 0.0196], { bevel: 0.004, rot: [Math.sin(q * 3.1) * 0.3, 0, Math.sin(q * 2.3) * 0.12] }); }
    });
    const l = card(canvasTexture(110, 110, (c, a, b) => { paperGround(c, a, b); write(c, [['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][i], 'year'], a / 2, b / 2, 34, { italic: true, max: a - 8 }); }), 0.042, 0.042, { rough: 1 }); l.position.set(x - Math.sin(lean) * 0.055, 0.436 + 0.056, 0.0885); l.rotation.z = lean; g.add(l);
  }
  k.add(char, limbs([-0.2, 0.438, 0.115], [-0.13, 0.438, 0.12], 0.004)); void box;
  g.add(k.build()); return g;
}
