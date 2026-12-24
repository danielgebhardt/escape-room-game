/** The bare top of the tower: floor, walls, roof beams, the great clock, four windows, the door you came in by. */
import * as THREE from 'three';
import { canvasTexture, FELL } from '../../gfx/draw.ts';
import { cyl, frame, Kit, shape, slab, strip, torus, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { PANEL, SKIRT } from '../../room/shell.ts';
import { DIAL, DOOR, EAVE, L, PANES, RIDGE, W, WIN } from './plan.ts';
import { opal, view } from './sky.ts';

const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
/** the numbers and the minute ring, drawn as they are on the outside; you see them from behind */
const numbers = () => canvasTexture(2048, 2048, (x, w) => {
  x.translate(w / 2, w / 2); x.scale(-1, 1); const R = w / 2; x.strokeStyle = x.fillStyle = '#000';
  for (const [r, l] of [[0.965, 16], [0.885, 9], [0.6, 9]]) { x.lineWidth = l; x.beginPath(); x.arc(0, 0, R * r, 0, 7); x.stroke(); }
  for (let i = 0; i < 60; i++) { x.save(); x.rotate((i * Math.PI) / 30); x.fillRect(i % 5 ? -4 : -11, -R * 0.965, i % 5 ? 8 : 22, R * 0.08); x.restore(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `230px ${FELL}, serif`;
  ROMAN.forEach((t, i) => { x.save(); x.rotate((i * Math.PI) / 6); x.translate(0, -R * 0.745); x.scale(t.length > 3 ? 0.72 : 0.9, 1.12); x.fillText(t, 0, 0); x.restore(); });
  // the iron between the panes
  x.lineWidth = 7; for (let i = 0; i < 12; i++) { x.save(); x.rotate(((i + 0.5) * Math.PI) / 6); x.beginPath(); x.moveTo(0, -R * 0.14); x.lineTo(0, -R * 0.6); x.stroke(); x.restore(); } x.beginPath(); x.arc(0, 0, R * 0.14, 0, 7); x.stroke();
});
const arch = (w: number, y0: number, y1: number): THREE.Shape => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, y0); s.lineTo(r, y0); s.lineTo(r, y1 - r); s.absarc(0, y1 - r, r, 0, Math.PI, false); s.lineTo(-r, y0); return s; };
const flatUV = (g: THREE.BufferGeometry) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i), p.getY(i)); return g; };

export function buildShell(m: Mats) {
  const root = new THREE.Group(), k = new Kit();
  const wall = m.plaster.clone(); wall.color.setRGB(0.62, 0.66, 0.72); wall.name = 'towerplaster'; wall.userData.tile = m.plaster.userData.tile;
  { const g = new THREE.PlaneGeometry(2 * L, 2 * W), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 * L, u.getY(i) * 2 * W); k.add(m.floor, g, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false }); }
  // both ends, up to the ridge; one has the clock in it
  const gable = (): THREE.Shape => shape([[-W, 0], [W, 0], [W, EAVE], [0, RIDGE], [-W, EAVE]]);
  { const s = gable(); s.holes.push(new THREE.Path().absarc(0, DIAL.y, DIAL.r, 0, Math.PI * 2, true) as unknown as THREE.Path); k.add(wall, flatUV(new THREE.ShapeGeometry(s, 80)), { at: [0, 0, -L], cast: false }); }
  { const s = gable(), d = DOOR; const p = new THREE.Path(); const x = -d.x; p.moveTo(x - d.w / 2, 0.001); p.lineTo(x - d.w / 2, d.h); p.lineTo(x + d.w / 2, d.h); p.lineTo(x + d.w / 2, 0.001); p.closePath(); s.holes.push(p); k.add(wall, flatUV(new THREE.ShapeGeometry(s)), { at: [0, 0, L], rot: [0, Math.PI, 0], cast: false }); }
  for (const side of [-1, 1] as const) {
    const s = shape([[-L, 0], [L, 0], [L, EAVE], [-L, EAVE]]);
    k.in([side * W, 0, 0], [0, -side * Math.PI / 2, 0], () => {
      for (const p of PANES) if (p.side === side) {
        const x = side * p.z, a = arch(WIN.w, WIN.y0, WIN.y1); const h = new THREE.Path(a.getPoints(24).map((v) => new THREE.Vector2(v.x + x, v.y))); s.holes.push(h);
        // the reveal, the sill, the bars
        const rim: P2[] = a.getPoints(24).map((v) => [v.x, v.y]); const sh = new THREE.Shape(rim.map(([u, v]) => new THREE.Vector2(u * 1.16, WIN.y0 - 0.06 + (v - WIN.y0) * 1.075))); sh.holes.push(new THREE.Path(rim.map(([u, v]) => new THREE.Vector2(u, v))));
        k.add(m.oak, slab(sh, 0.05, 0.008, 24, 'y'), { at: [x, 0, -0.006] }); k.add(m.oak, slab(sh, 0.12, 0.002, 24, 'y'), { at: [x, 0, -0.16], cast: false });
        k.box(m.oak, [WIN.w + 0.24, 0.045, 0.2], [x, WIN.y0 - 0.02, 0.05], { bevel: 0.01, grain: 'x' });
        k.box(m.iron, [0.016, WIN.y1 - WIN.y0, 0.016], [x, (WIN.y0 + WIN.y1) / 2, -0.09], { bevel: 0.002 }); for (const y of [1.36, 1.72, 2.05]) k.box(m.iron, [WIN.w, 0.014, 0.014], [x, y, -0.09], { bevel: 0.002 });
      }
      k.add(wall, flatUV(new THREE.ShapeGeometry(s, 24)), { cast: false });
      k.add(m.oak, strip(2 * L, SKIRT), { at: [0, 0, 0], cast: false }); k.box(m.oak, [2 * L, 0.16, 0.14], [0, EAVE, 0.05], { grain: 'x', bevel: 0.012 });
    });
  }
  // the roof: boards between rafters, a ridge, two ties across
  const run = Math.hypot(W, RIDGE - EAVE), tip = Math.atan2(RIDGE - EAVE, W);
  for (const s of [-1, 1]) k.in([s * W / 2, (EAVE + RIDGE) / 2, 0], [0, 0, -s * tip], () => {
    k.box(m.walnut, [run + 0.1, 0.04, 2 * L], [0, 0.05, 0], { grain: 'z', bevel: 0, cast: false }); for (let i = 0; i <= 6; i++) k.box(m.oak, [run, 0.13, 0.09], [0, -0.03, -L + 0.05 + (i * (2 * L - 0.1)) / 6], { grain: 'x', bevel: 0.01 });
  });
  k.box(m.oak, [0.14, 0.2, 2 * L], [0, RIDGE - 0.13, 0], { grain: 'z', bevel: 0.012 });
  for (const z of [-0.15, 1.9]) { const y = 3.55, w = (W * (RIDGE - y)) / (RIDGE - EAVE); k.box(m.oak, [2 * w, 0.16, 0.13], [0, y, z], { grain: 'x', bevel: 0.014 }); k.box(m.oak, [0.12, RIDGE - y - 0.1, 0.11], [0, (RIDGE + y) / 2, z], { bevel: 0.012 }); }
  // the clock
  const glass = opal(DIAL.r - 0.01, numbers()); glass.position.set(0, DIAL.y, -L - 0.04); root.add(glass);
  k.add(m.iron, torus(DIAL.r + 0.01, 0.055, 110, 14), { at: [0, DIAL.y, -L + 0.01] }); k.add(m.oldbrass, torus(DIAL.r - 0.07, 0.016, 110, 10), { at: [0, DIAL.y, -L + 0.015] });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.add(m.oldbrass, cyl(0.022, 0.03, 12), { at: [Math.cos(a) * (DIAL.r + 0.01), DIAL.y + Math.sin(a) * (DIAL.r + 0.01), -L + 0.06], rot: [Math.PI / 2, 0, 0] }); }
  const hand = (len: number, w: number) => { const h = new Kit(), t = 0.012; h.add(m.iron, slab(shape([[-w, -0.18], [w, -0.18], [w * 0.8, len * 0.62], [w * 2.1, len * 0.72], [0, len], [-w * 2.1, len * 0.72], [-w * 0.8, len * 0.62]]), t, 0.002)); h.add(m.iron, torus(w * 2.4, w * 0.5, 26, 8), { at: [0, len * 0.5, t / 2] }); return h.build(); };
  const hour = hand(0.9, 0.032), minute = hand(1.42, 0.022); hour.position.set(0, DIAL.y, -L + 0.05); minute.position.set(0, DIAL.y, -L + 0.085); root.add(hour, minute);
  k.add(m.iron, cyl(0.075, 0.1, 28), { at: [0, DIAL.y, -L + 0.08], rot: [Math.PI / 2, 0, 0] });
  /** the time on the face, in minutes; from in here the hands go the other way round */
  const clock = (min: number) => { minute.rotation.z = (min % 60) * (Math.PI / 30); hour.rotation.z = (min % 720) * (Math.PI / 360); };
  // what you see from the windows
  for (const p of PANES) { const v = view(WIN.w + 0.02, WIN.y1 - WIN.y0 + 0.02); v.position.set(p.side * (W + 0.17), (WIN.y0 + WIN.y1) / 2, p.z); v.rotation.y = -p.side * Math.PI / 2; root.add(v); }
  // the door back down
  k.in([DOOR.x, 0, L], [0, Math.PI, 0], () => {
    const blue = m.plain(0x24344e, 0.5); k.box(blue, [DOOR.w, DOOR.h, 0.05], [0, DOOR.h / 2, -0.03], { bevel: 0.004 }); for (const [y, h] of [[1.5, 0.86], [0.55, 0.72]]) for (const x of [-0.2, 0.2]) k.add(blue, frame(0.24, h, PANEL.map(([a, b]) => [a * 0.7, b * 0.6] as P2)), { at: [x, y, -0.005] });
    k.add(m.oak, frame(DOOR.w, DOOR.h * 2, [[0, -0.05], [0, 0.03], [0.014, 0.04], [0.09, 0.04], [0.1, 0]], true), { at: [0, 0, 0] }); k.lathe(m.brass, [[0, 0], [0.018, 0], [0.01, 0.02], [0.028, 0.04], [0.03, 0.052], [0, 0.066]], [0.34, 1.02, 0], { rot: [Math.PI / 2, 0, 0], seg: 28 });
  });
  k.box(m.oak, [2 * W, 0.18, 0.03], [0, 0.09, -L + 0.015], { grain: 'x' });
  root.add(k.build());
  return { root, clock, glass };
}
