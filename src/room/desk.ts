/** The desk in the south-west corner, with the oil lamp and the wire sculpture. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, TYPE, write } from '../gfx/draw.ts';
import { Flame, halo } from '../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, rnd, torus, tube, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { DESK, LAMP, MOTH, SCULPT } from './plan.ts';
import { MOTHSIZE, mothStrokes } from './west.ts';

export function buildDesk(m: Mats) {
  const root = new THREE.Group();
  const k = new Kit(), T = 0.78;
  k.in(DESK, [0, Math.PI, 0], () => {
    // front of the desk looks north (local z); local x runs west
    k.box(m.mahogany, [1.62, 0.035, 0.72], [0, T - 0.0175, 0], { bevel: 0.01 });
    k.box(m.leather, [1.42, 0.004, 0.54], [0, T, 0], { bevel: 0.0015 });
    k.add(m.gold, frame(1.42, 0.54, [[-0.012, 0.003], [-0.009, 0.0036], [-0.006, 0.003]]), { at: [0, T, 0], rot: [-Math.PI / 2, 0, 0], cast: false });
    k.box(m.mahogany, [1.56, 0.12, 0.66], [0, T - 0.095, 0]);
    for (const s of [-1, 1]) {
      k.box(m.mahogany, [0.44, 0.66, 0.64], [s * 0.555, 0.36, 0]);
      k.box(m.mahogany, [0.48, 0.06, 0.68], [s * 0.555, 0.03, 0], { bevel: 0.01 });
      for (let i = 0; i < 3; i++) {
        k.box(m.mahogany, [0.37, 0.17, 0.02], [s * 0.555, 0.17 + i * 0.195, 0.325], { bevel: 0.006 });
        k.add(m.brass, tube([[s * 0.555 - 0.04, 0.18 + i * 0.195, 0.337], [s * 0.555 - 0.036, 0.165 + i * 0.195, 0.352], [s * 0.555, 0.158 + i * 0.195, 0.356], [s * 0.555 + 0.036, 0.165 + i * 0.195, 0.352], [s * 0.555 + 0.04, 0.18 + i * 0.195, 0.337]], 0.0035, 24, 6));
        for (const q of [-1, 1]) k.add(m.brass, cyl(0.008, 0.005, 14), { at: [s * 0.555 + q * 0.04, 0.181 + i * 0.195, 0.337], rot: [Math.PI / 2, 0, 0] });
      }
    }
    k.box(m.mahogany, [0.6, 0.08, 0.02], [0, T - 0.09, 0.332], { bevel: 0.005 });
    k.lathe(m.brass, [[0, 0], [0.008, 0], [0.006, 0.01], [0.012, 0.018], [0.008, 0.026], [0, 0.028]], [0, T - 0.09, 0.342], { rot: [Math.PI / 2, 0, 0], seg: 16 });
    // ink, pens, a pile of books, papers
    k.box(m.glass, [0.055, 0.045, 0.055], [-0.05, T + 0.026, -0.18], { cast: false });
    k.box(m.black, [0.044, 0.026, 0.044], [-0.05, T + 0.018, -0.18]);
    k.add(m.brass, cyl(0.016, 0.012, 16), { at: [-0.05, T + 0.054, -0.18] });
    k.add(m.bone, limbs([0.03, T + 0.006, -0.12], [0.2, T + 0.011, -0.155], 0.0035, 0.002), {});
    const bk = [m.plain(0x4a1f1a, 0.55), m.plain(0x24382c, 0.55), m.plain(0x26304a, 0.55)];
    let y = T + 0.002;
    for (let i = 0; i < 3; i++) { const h = 0.026 + i * 0.006; k.box(bk[i], [0.2 - i * 0.015, h, 0.145], [0.62, y + h / 2, -0.2], { rot: [0, 0.2 - i * 0.22, 0], bevel: 0.003 }); k.box(m.pages, [0.19 - i * 0.015, h * 0.7, 0.147], [0.624, y + h / 2, -0.199], { rot: [0, 0.2 - i * 0.22, 0], bevel: 0 }); y += h; }
  });
  // the oil lamp: a dish of polished tin behind the flame throws its light west along the desk
  const [lx, ly, lz] = LAMP;
  k.in([lx, T, lz], [0, 0, 0], () => {
    const f = ly - T;
    k.lathe(m.brass, [[0, 0], [0.075, 0], null, [0.076, 0.01], [0.06, 0.018], [0.03, 0.028], [0.018, 0.045], [0.014, 0.09], [0.024, 0.1], [0.014, 0.112], [0.014, 0.17], [0.026, 0.182], [0.055, 0.2], [0.066, 0.228], [0.056, 0.258], [0.03, 0.272], [0.026, 0.28], [0.03, 0.29], [0.03, 0.31], [0.012, 0.322], [0.011, f - 0.055]]);
    k.add(m.brass, cyl(0.008, 0.03, 12), { at: [0, 0.3, -0.043], rot: [Math.PI / 2, 0, 0] });
    k.add(m.brass, cyl(0.013, 0.006, 20), { at: [0, 0.3, -0.06], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) k.add(m.brass, tube([[Math.cos(i * 1.57 + 0.78) * 0.028, 0.3, Math.sin(i * 1.57 + 0.78) * 0.028], [Math.cos(i * 1.57 + 0.78) * 0.036, 0.33, Math.sin(i * 1.57 + 0.78) * 0.036], [Math.cos(i * 1.57 + 0.78) * 0.032, 0.345, Math.sin(i * 1.57 + 0.78) * 0.032]], 0.002, 10, 5), { cast: false });
    k.lathe(m.glass, [[0.028, 0.325], [0.036, 0.35], [0.043, f - 0.01], [0.038, f + 0.04], [0.026, f + 0.08], [0.023, f + 0.16], [0.025, f + 0.165]], [0, 0, 0], { cast: false });
    // the dish
    k.lathe(m.plain(0x8f8878, 0.5, 0.9), [[0, 0], [0.03, 0.003], [0.06, 0.012], [0.085, 0.03], [0.1, 0.055], null, [0.103, 0.054], [0.087, 0.027], [0.061, 0.009], [0.03, -0.001], [0, -0.004]], [0.075, f, 0], { rot: [0, 0, Math.PI / 2], cast: false, seg: 40 });
    k.add(m.brass, tube([[0.03, 0.31, 0], [0.09, 0.33, 0], [0.1, f - 0.05, 0], [0.078, f, 0]], 0.004, 24, 6), { cast: false });
  });
  root.add(k.build());
  const flame = new Flame([lx, ly - 0.022, lz], 0.03, 0.062);
  flame.on = 0;
  const glow = halo([lx, ly + 0.01, lz], 0.9, 0xffa048, 0);
  root.add(flame, glow);

  // the sculpture's stand
  const [sx, sy, sz] = SCULPT, R = 0.158;
  const base = new Kit();
  base.lathe(m.mahogany, [[0, 0], [0.095, 0], null, [0.096, 0.012], [0.08, 0.024], [0.074, 0.03], null, [0, 0.03]], [sx, T, sz], { seg: 48 });
  base.lathe(m.brass, [[0.068, 0.03], [0.07, 0.034], [0.066, 0.04], [0.02, 0.043], [0.014, 0.06]], [sx, T, sz], { seg: 48 });
  for (let i = 0; i < 24; i++) base.add(m.brass, new THREE.BoxGeometry(0.0015, 0.002, 0.008), { at: [sx + Math.cos((i / 24) * 6.2832) * 0.058, T + 0.0405, sz + Math.sin((i / 24) * 6.2832) * 0.058], rot: [0, -(i / 24) * 6.2832 + Math.PI / 2, 0], cast: false });
  root.add(base.build());
  const turn = new THREE.Group();
  turn.position.set(sx, sy, sz);
  const y = new Kit(), low = T - sy;
  y.lathe(m.brass, [[0.012, low + 0.044], [0.012, low + 0.06], [0.018, low + 0.066], [0.018, low + 0.076], [0.009, low + 0.084], [0.008, -R - 0.028]]);
  const yoke: V3[] = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI + (i / 16) * Math.PI; yoke.push([0, Math.sin(a) * (R + 0.024), Math.cos(a) * (R + 0.024)]); }
  y.add(m.brass, tube(yoke, 0.0055, 60, 10));
  for (const s of [-1, 1]) y.add(m.brass, cyl(0.011, 0.018, 18), { at: [0, 0, s * (R + 0.024)], rot: [Math.PI / 2, 0, 0] });
  turn.add(y.build());
  const tilt = new THREE.Group();
  turn.add(tilt);
  const t = new Kit();
  t.add(m.brass, torus(R + 0.006, 0.0038, 80, 8), { rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) t.add(m.brass, cyl(0.0045, 0.03, 10), { at: [0, 0, s * (R + 0.014)], rot: [Math.PI / 2, 0, 0] });
  // the moth, pushed to different depths along the rays from the flame, so that only from there it is one
  const L = new THREE.Vector3(...LAMP), C = new THREE.Vector3(...SCULPT), O = new THREE.Vector3(...MOTH);
  const t0 = C.clone().sub(L).length() / O.clone().sub(L).length();
  const at = (px: number, py: number, d: number) => L.clone().lerp(new THREE.Vector3(O.x, O.y + py * MOTHSIZE, O.z - px * MOTHSIZE), t0 + d).sub(C);
  mothStrokes().forEach((s, i) => {
    const a = rnd() * 6.28, w = 1.2 + rnd() * 2.2, deep = 0.034 + rnd() * 0.018, mid = (((i * 7) % 11) / 10 - 0.5) * 0.05;
    const p = s.map(([px, py], j) => at(px, py, mid + deep * Math.sin(a + (j / s.length) * w * 2)));
    t.add(i % 4 === 1 ? m.copper : m.brass, tube(p, 0.0025, s.length * 3, 6));
    // stays that run along the light, and so throw no shadow to speak of
    for (const j of [Math.floor(s.length * 0.2), Math.floor(s.length * 0.75)]) t.add(m.oldbrass, limbs(at(s[j][0], s[j][1], -0.05).toArray() as V3, at(s[j][0], s[j][1], 0.05).toArray() as V3, 0.0009, 0.0009, 5));
    for (const e of [p[0], p[p.length - 1]]) t.add(m.brass, ball(0.0032, 8), { at: e.toArray() as V3 });
  });
  for (const a of [0.6, 2.5, 3.9, 5.5]) { const q: V3 = [0, Math.sin(a) * R, Math.cos(a) * R]; t.add(m.oldbrass, limbs(q, [q[0], q[1] * 0.55, q[2] * 0.55], 0.0009, 0.0009, 5)); }
  tilt.add(t.build());
  root.add(turn);

  // the letter on the blotter
  const letter = card(letterTexture(), 0.155, 0.21);
  letter.rotation.set(-Math.PI / 2, 0, Math.PI + 0.18);
  letter.position.set(-1.62, T + 0.0045, 2.2);
  root.add(letter);
  return { root, flame, glow, turn, tilt, letter };
}
export function letterTexture() {
  return canvasTexture(512, 694, (x, w, h) => {
    paperGround(x, w, h, '#e6d8b4', '#c4aa78');
    write(x, ['PETTIGREW & SLOANE'], w / 2, 62, 38, { color: '#2a1a10', font: FELL });
    write(x, ['Valuers of the Unusual'], w / 2, 98, 22, { italic: true });
    x.fillStyle = '#4a3826'; x.fillRect(60, 120, w - 120, 2);
    x.font = `17px ${TYPE}, monospace`; x.textAlign = 'left'; x.fillStyle = '#3a2c1e';
    for (let i = 0; i < 19; i++) { const n = i % 6 === 5 ? 0 : 26 + Math.floor(rnd() * 10); let s = ''; while (s.length < n) s += 'nmoiea rstlw uhd'[Math.floor(rnd() * 16)]; x.globalAlpha = 0.75; x.fillText(s, 60, 160 + i * 24); }
    x.globalAlpha = 1; write(x, ['P. Sloane'], 330, h - 60, 40, { italic: true, color: '#1c2a4a' });
  });
}
export { box };
