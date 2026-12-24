/** The bare hall: floor, walls with their openings, the arch, the gate, the stair behind it. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, write } from '../../gfx/draw.ts';
import { ball, box, cyl, frame, Kit, limbs, slab, strip, torus, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { CORNICE, holed, PANEL, PICRAIL, plane, RAIL, SKIRT, type Hole } from '../../room/shell.ts';
import { ARCH, DOORS, GATE, H, L, W, WAINSCOT, WIN, WINDOWS } from './plan.ts';

/** a wall's own axes: x to the right as you face it, y up, z out into the hall; for the long walls x = 0 is at z = 0 of the hall */
export const wall = (side: -1 | 1) => ({ at: [side * (W / 2), 0, 0] as [number, number, number], rot: [0, -side * Math.PI / 2, 0] as [number, number, number], /** hall z to wall x */ x: (z: number) => side * z });

function runner(): THREE.Mesh {
  const w = 512, h = 4096, len = L - 0.7;
  const t = canvasTexture(w, h, (x) => {
    const red = '#4a1016', deep = '#220a10', gold = '#a4803c', cream = '#b9a27a', navy = '#141c30';
    x.fillStyle = navy; x.fillRect(0, 0, w, h); const r = (i: number, f: string) => { x.fillStyle = f; x.fillRect(i, i, w - 2 * i, h - 2 * i); };
    r(14, gold); r(19, deep); r(36, gold); r(40, red); r(92, gold); r(96, deep);
    // a row of moths down the middle, and leaves turning in the border
    for (let y = 60; y < h - 40; y += 62) for (const s of [66, w - 66]) { x.save(); x.translate(s, y); x.rotate(y * 0.02); x.fillStyle = gold; for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(0, -11, 4.5, 11, 0, 0, 7); x.fill(); } x.restore(); }
    for (let y = 190, i = 0; y < h - 100; y += 236, i++) {
      x.save(); x.translate(w / 2, y); x.fillStyle = i % 2 ? red : navy; x.strokeStyle = gold; x.lineWidth = 4; x.beginPath(); for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2, q = 1 - 0.1 * Math.abs(Math.sin(a * 4)); x.lineTo(Math.cos(a) * 138 * q, Math.sin(a) * 98 * q); } x.fill(); x.stroke();
      for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.fillStyle = cream; x.beginPath(); x.moveTo(3, 0); x.bezierCurveTo(20, -52, 84, -66, 98, -44); x.bezierCurveTo(98, -14, 50, 4, 3, 4); x.fill(); x.fillStyle = gold; x.beginPath(); x.moveTo(3, 4); x.bezierCurveTo(40, 4, 70, 18, 64, 42); x.bezierCurveTo(50, 58, 16, 42, 3, 10); x.fill(); x.fillStyle = i % 2 ? navy : red; x.beginPath(); x.ellipse(62, -34, 12, 9, 0.4, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = deep; x.beginPath(); x.ellipse(0, 2, 6, 34, 0, 0, 7); x.fill(); x.restore();
    }
    const im = x.getImageData(0, 0, w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4, k = 0.78 + 0.22 * Math.sin(i * 1.57) * Math.sin(j * 1.57) + 0.1 * Math.sin(i * 0.02 + Math.sin(j * 0.011) * 2) - 0.16 * Math.exp(-(((i - w / 2) / 90) ** 2)) * (0.6 + 0.4 * Math.sin(j * 0.013)); for (let c = 0; c < 3; c++) d[q + c] *= k; } x.putImageData(im, 0, 0);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.014, len), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.95, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x70434a) }));
  m.position.set(0, 0.008, -L / 2 + 0.05); m.receiveShadow = true;
  return m;
}
/** black and white squares, laid slantwise and worn along the middle */
function tiles(): THREE.Mesh {
  const N = 1024, t = canvasTexture(N, N, (x) => {
    const q = N / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const lit = (i + j) % 2, v = lit ? 178 : 34; x.fillStyle = lit ? `rgb(${v + (i * 13) % 17},${v - 6 + (j * 7) % 13},${v - 22})` : `rgb(${v},${v + 4},${v + 3})`; x.fillRect(i * q, j * q, q, q);
      x.save(); x.beginPath(); x.rect(i * q, j * q, q, q); x.clip(); x.globalAlpha = lit ? 0.22 : 0.3; x.strokeStyle = lit ? '#5a554e' : '#8d948c'; for (let k = 0; k < 7; k++) { x.lineWidth = 0.6 + ((i * 7 + j * 3 + k) % 4) * 0.7; x.beginPath(); let px = i * q + ((k * 71 + j * 40) % q), py = j * q; x.moveTo(px, py); while (py < (j + 1) * q) { px += Math.sin(k * 5 + py * 0.05 + i) * 13; py += 14; x.lineTo(px, py); } x.stroke(); } x.restore(); }
    x.strokeStyle = 'rgba(20,16,12,.85)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * q, 0); x.lineTo(i * q, N); x.moveTo(0, i * q); x.lineTo(N, i * q); x.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const g = new THREE.PlaneGeometry(W, L + 3), u = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < u.count; i++) { const a = p.getX(i), b = p.getY(i); u.setXY(i, (a + b) / 1.7, (a - b) / 1.7); }
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.24, clearcoat: 0.4, clearcoatRoughness: 0.2 }));
  m.rotation.x = -Math.PI / 2; m.position.z = -L / 2 - 1; m.receiveShadow = true;
  return m;
}

export function buildShell(m: Mats) {
  const root = new THREE.Group(), k = new Kit();
  const blue = m.wallpaper.clone(); blue.color.setRGB(1.25, 0.98, 1.75); blue.name = 'hallpaper'; blue.userData.tile = m.wallpaper.userData.tile;
  root.add(tiles(), runner());
  // ceiling, with a beam between every two windows
  const cg = new THREE.PlaneGeometry(W, L); { const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * W, u.getY(i) * L); }
  k.add(m.plaster, cg, { rot: [Math.PI / 2, 0, 0], at: [0, H, -L / 2], cast: false });
  for (const z of [-0.62, -3.95, -9.95, -12.4]) k.add(m.walnut, box(W, 0.15, 0.17, 0.014, 'x'), { at: [0, H - 0.06, z], cast: false });
  // the long walls
  for (const side of [-1, 1] as const) {
    const a = wall(side), holes: Hole[] = [];
    for (const w of WINDOWS) if (w.side === side) holes.push([a.x(w.z) - WIN.w / 2, a.x(w.z) + WIN.w / 2, WIN.y0, WIN.y1]);
    for (const [name, d] of Object.entries(DOORS)) if (d.side === side && name !== 'model') holes.push([a.x(d.z) - d.w / 2, a.x(d.z) + d.w / 2, 0, d.h]);
    const x0 = side < 0 ? 0 : -L, x1 = side < 0 ? L : 0;
    k.in(a.at, a.rot, () => {
      holed(k, blue, [x0, x1, WAINSCOT - 0.02, H], holes);
      holed(k, m.walnut, [x0, x1, 0, WAINSCOT], holes, 0.012);
      const cuts = holes.filter((h) => h[2] < 0.1).sort((p, q) => p[0] - q[0]), runs: [number, number][] = [];
      let x = x0; for (const c of cuts) { runs.push([x, c[0] - 0.12]); x = c[1] + 0.12; } runs.push([x, x1]);
      for (const [p, q] of runs) {
        const len = q - p, mid = (p + q) / 2, n = Math.max(1, Math.round(len / 0.66)), w = len / n;
        k.add(m.walnut, strip(len, SKIRT), { at: [mid, 0, 0.012], cast: false }); k.add(m.walnut, strip(len, RAIL), { at: [mid, WAINSCOT, 0.012], cast: false });
        for (let i = 0; i < n; i++) k.add(m.walnut, frame(w - 0.18, 0.58, PANEL), { at: [p + w * (i + 0.5), 0.57, 0.012], cast: false });
      }
      k.add(m.gold, strip(L, PICRAIL), { at: [(x0 + x1) / 2, 3.04, 0], cast: false }); k.add(m.plaster, strip(L, CORNICE), { at: [(x0 + x1) / 2, H, 0], cast: false });
      // window casings and sills
      for (const h of holes) if (h[2] > 0.1) {
        const cx = (h[0] + h[1]) / 2, cy = (h[2] + h[3]) / 2;
        k.add(m.walnut, frame(WIN.w, WIN.y1 - WIN.y0, [[0, -0.24], [0, 0.02], [0.012, 0.032], [0.05, 0.036], [0.062, 0.055], [0.09, 0.055], [0.095, 0.038], [0.105, 0]]), { at: [cx, cy, 0] });
        k.box(m.walnut, [WIN.w + 0.3, 0.04, 0.2], [cx, WIN.y0 - 0.02, 0.06]); k.box(m.walnut, [WIN.w + 0.34, 0.05, 0.1], [cx, WIN.y1 + 0.12, 0.05], { bevel: 0.012 });
      }
    });
  }
  // the wall you came through, with its door; and the far wall, with the stair in it
  k.in([0, 0, 0], [0, Math.PI, 0], () => {
    plane(k, blue, -W / 2, W / 2, WAINSCOT - 0.02, H); plane(k, m.walnut, -W / 2, W / 2, 0, WAINSCOT, 0.012); k.add(m.walnut, strip(W, SKIRT), { at: [0, 0, 0.012] }); k.add(m.walnut, strip(W, RAIL), { at: [0, WAINSCOT, 0.012] }); k.add(m.plaster, strip(W, CORNICE), { at: [0, H, 0] });
    k.add(m.mahogany, frame(1.12, 2.36 * 2, [[0, -0.05], [0, 0.03], [0.012, 0.042], [0.05, 0.036], [0.1, 0.05], [0.13, 0.07], [0.15, 0.07], [0.16, 0]], true), { at: [0, 0, 0] });
    k.box(m.mahogany, [1.12, 2.36, 0.05], [0, 1.18, -0.005]); for (const s of [-1, 1]) for (const [y, hh] of [[1.72, 0.86], [0.5, 0.62]]) k.add(m.mahogany, frame(0.29, hh, [[0, 0.004], [0.01, 0.018], [0.022, 0.02], [0.03, 0.008], [0.04, 0.008], [0.046, 0]]), { at: [s * 0.245, y, 0.02] });
    k.lathe(m.brass, [[0, 0], [0.018, 0], [0.012, 0.01], [0.01, 0.024], [0.031, 0.042], [0.036, 0.055], [0.02, 0.076], [0, 0.078]], [-0.46, 1.05, 0.02], { rot: [Math.PI / 2, 0, 0], seg: 36 });
  });
  k.in([0, 0, -L], [0, 0, 0], () => {
    const o: Hole = [-0.62, 1.12, 0, 2.5];
    holed(k, blue, [-W / 2, W / 2, WAINSCOT - 0.02, H], [o]); holed(k, m.walnut, [-W / 2, W / 2, 0, WAINSCOT], [o], 0.012); k.add(m.plaster, strip(W, CORNICE), { at: [0, H, 0] });
    k.add(m.mahogany, frame(1.74, 5.0, [[0, -0.12], [0, 0.03], [0.012, 0.042], [0.05, 0.036], [0.1, 0.05], [0.13, 0.06], [0.14, 0]], true), { at: [0.25, 0, 0] });
    // the stair goes up into the dark
    for (let i = 0; i < 13; i++) { k.box(m.oak, [1.74, 0.035, 0.31], [0.25, 0.18 * (i + 1), -0.2 - i * 0.27], { bevel: 0.008, grain: 'x' }); k.box(m.walnut, [1.74, 0.16, 0.02], [0.25, 0.18 * i + 0.082, -0.07 - i * 0.27], { bevel: 0.002 }); k.box(m.velvet, [0.9, 0.012, 0.32], [0.25, 0.18 * (i + 1) + 0.022, -0.195 - i * 0.27], { bevel: 0 }); k.box(m.velvet, [0.9, 0.17, 0.012], [0.25, 0.18 * i + 0.1, -0.052 - i * 0.27], { bevel: 0 }); k.add(m.brass, cyl(0.006, 0.96, 8), { at: [0.25, 0.18 * i + 0.195, -0.07 - i * 0.27], rot: [0, 0, Math.PI / 2] }); }
    for (const x of [-0.62, 1.12]) k.box(m.plaster, [0.02, 4.2, 4], [x, 2.1, -2], { bevel: 0 });
    for (let i = 0; i < 9; i++) k.add(m.walnut, cyl(0.014, 0.85, 10), { at: [-0.5, 0.6 + 0.18 * i, -0.2 - 0.27 * i] });
    k.add(m.mahogany, limbs([-0.5, 0.98, -0.02], [-0.5, 3.1, -3.2], 0.032)); k.lathe(m.mahogany, [[0, 0], [0.055, 0], [0.055, 0.12], [0.034, 0.2], [0.044, 0.5], [0.03, 0.8], [0.05, 0.92], [0.05, 0.98], [0.03, 1.0], [0.05, 1.06], [0.036, 1.12], [0, 1.135]], [-0.5, 0, 0.03]);
  });
  // the arch: its lintel comes down lower than you would like
  const { z, deep, w, h } = ARCH, side = (W - w) / 2;
  k.in([0, 0, z], [0, 0, 0], () => {
    const q = new THREE.Shape(); q.moveTo(-W / 2, H); q.lineTo(-W / 2, h - 0.34); q.lineTo(-w / 2, h - 0.34); q.bezierCurveTo(-w / 2 + 0.05, h - 0.1, -w / 4, h, 0, h); q.bezierCurveTo(w / 4, h, w / 2 - 0.05, h - 0.1, w / 2, h - 0.34); q.lineTo(W / 2, h - 0.34); q.lineTo(W / 2, H); q.closePath();
    k.add(m.mahogany, slab(q, deep, 0.012, 30), { at: [0, 0, -deep / 2] });
    for (const s of [-1, 1]) { const x = s * (W / 2 - side / 2); k.box(m.mahogany, [side, h - 0.3, deep], [x, (h - 0.3) / 2, 0], { bevel: 0.01 }); k.box(m.mahogany, [side + 0.05, 0.16, deep + 0.06], [x, 0.08, 0]); k.box(m.mahogany, [side + 0.06, 0.07, deep + 0.07], [x, h - 0.36, 0], { bevel: 0.016 }); for (const f of [-1, 1]) k.add(m.mahogany, frame(0.16, 1.3, PANEL.map(([a, b]) => [a * 0.6, b * 0.7] as P2)), { at: [x, 1.05, (f * deep) / 2], rot: [0, f < 0 ? Math.PI : 0, 0] }); }
    for (const f of [-1, 1]) for (const s of [-1, 1]) for (const [px, py, r, a, b] of [[0.13, 0.05, 0.5, 0.15, 0.065], [0.1, -0.055, -0.6, 0.1, 0.05]]) k.add(m.gold, ball(1, 18), { at: [s * px, 2.78 + py, f * (deep / 2 + 0.012)], rot: [0, 0, s * r], scale: [a, b, 0.012] });
  });
  // the gate across the end; the air above it is free
  const gate = new THREE.Group(), g = new Kit(), rails = (q: Kit, x0: number, x1: number, dx = 0) => {
    for (const y of [0.12, 1.02, 1.12, 1.86]) q.box(m.iron, [x1 - x0, 0.03, 0.022], [(x0 + x1) / 2 - dx, y, 0], { bevel: 0.004 });
    for (let i = 0; i <= 18; i++) { const x = -W / 2 + 0.08 + i * ((W - 0.16) / 18), t = GATE.h - 0.12 - 0.14 * Math.abs(Math.sin((i * Math.PI) / 6)); if (x < x0 || x > x1) continue; q.add(m.iron, cyl(0.0095, t, 10), { at: [x - dx, t / 2, 0] }); q.lathe(m.iron, [[0, 0], [0.018, 0.012], [0.02, 0.03], [0.006, 0.09], [0, 0.11]], [x - dx, t, 0], { seg: 10 }); if (i % 3 === 1) q.add(m.iron, torus(0.045, 0.006, 22, 6), { at: [x - dx, 1.07, 0.004] }); }
  };
  k.in([0, 0, GATE.z], [0, 0, 0], () => { rails(k, -W / 2, -0.5); rails(k, 0.5, W / 2); for (const x of [-0.5, 0.5]) k.box(m.iron, [0.045, GATE.h - 0.2, 0.045], [x, (GATE.h - 0.2) / 2, 0], { bevel: 0.006 }); });
  rails(g, -0.47, 0.47, -0.48); for (const x of [0.02, 0.94]) g.box(m.iron, [0.026, 1.78, 0.026], [x, 0.99, 0], { bevel: 0.004 });
  g.box(m.brass, [0.13, 0.2, 0.03], [0.87, 1.05, 0.018], { bevel: 0.006 }); g.add(m.black, cyl(0.011, 0.004, 16), { at: [0.87, 1.065, 0.035], rot: [Math.PI / 2, 0, 0] }); g.box(m.black, [0.007, 0.032, 0.004], [0.87, 1.045, 0.034], { bevel: 0 });
  gate.add(g.build()); gate.position.set(-0.48, 0, GATE.z); root.add(gate);
  root.add(k.build());
  const sign = card(canvasTexture(560, 200, (c, a, b) => { c.fillStyle = '#1a1712'; c.fillRect(0, 0, a, b); c.strokeStyle = '#b08a48'; c.lineWidth = 6; c.strokeRect(12, 12, a - 24, b - 24); write(c, ['UPSTAIRS', 'by appointment'], a / 2, b / 2 + 4, 62, { font: FELL, color: '#d8b878', max: a - 70 }); }), 0.42, 0.15, { rough: 0.5 });
  sign.position.set(0.46, 1.5, 0.03); gate.add(sign);
  return { root, gate };
}
