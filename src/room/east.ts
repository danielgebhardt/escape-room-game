/** The window with the storm behind it, and the console table with the four things that the painting shows. */
import * as THREE from 'three';
import { canvasTexture, card, FELL } from '../gfx/draw.ts';
import { Flame, halo, shaft, stormGlass } from '../gfx/fx.ts';
import { ball, cyl, DEG, frame, Kit, lathe, piece, prof, torus, tube, type P2, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { carve, egg, limb, melt, mirror, sculpt, slabbox, sph } from '../gfx/sculpt.ts';
import { CONSOLE, WALLS, WINDOW } from './plan.ts';

function curtain(m: Mats, side: number): THREE.Mesh {
  // folds that are gathered by a cord a third of the way up
  const nx = 90, ny = 46, h = 2.62, top = 3.2;
  const g = new THREE.PlaneGeometry(1, 1, nx, ny);
  const p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5, v = 0.5 - p.getY(i);
    const y = top - v * h;
    const tie = Math.exp(-(((v - 0.62) / 0.13) ** 2));
    const full = 0.52 - 0.33 * tie - 0.12 * Math.max(0, 1 - Math.abs(v - 0.45) / 0.45) * 0.6 + 0.05 * v;
    // below the cord it hangs beside the table, not through it
    const wide = v > 0.62 ? Math.min(full, 0.27) : full;
    const f = s * Math.PI * 2 * 6.5;
    const deep = (0.045 + 0.02 * Math.sin(s * 9)) * (1 - 0.55 * tie);
    const x = (s - 0.06) * wide;
    const z = Math.sin(f + Math.sin(v * 3) * 0.5) * deep + Math.sin(f * 2.1 + 1) * deep * 0.22 + 0.1 + (1 - tie) * 0.03;
    p.setXYZ(i, side * (WINDOW.w / 2 + 0.30 - x), y, z);
    u.setXY(i, s * 1.6, (v * h) / 0.5);
  }
  g.computeVertexNormals();
  const c = new THREE.Mesh(g, m.velvet);
  c.castShadow = c.receiveShadow = true;
  return c;
}

export function buildWindow(m: Mats) {
  const root = new THREE.Group();
  const w = WALLS.e;
  root.position.set(...w.at);
  root.rotation.set(...w.rot);
  const k = new Kit();
  const cy = (WINDOW.y0 + WINDOW.y1) / 2, hh = WINDOW.y1 - WINDOW.y0, ww = WINDOW.w;
  const casing: P2[] = [[0, -0.2], [0, 0.02], [0.012, 0.03], [0.05, 0.034], [0.06, 0.05], [0.085, 0.05], [0.09, 0.036], [0.1, 0]];
  k.add(m.walnut, frame(ww, hh, casing), { at: [0, cy, 0] });
  // sashes: an outer frame, a rail in the middle, thin bars
  const z = -0.13;
  for (const s of [-1, 1]) k.box(m.walnut, [0.055, hh, 0.05], [s * (ww / 2 - 0.027), cy, z]);
  k.box(m.walnut, [ww, 0.07, 0.05], [0, WINDOW.y0 + 0.035, z]);
  k.box(m.walnut, [ww, 0.055, 0.05], [0, WINDOW.y1 - 0.027, z]);
  k.box(m.walnut, [ww, 0.06, 0.055], [0, WINDOW.y0 + hh * 0.62, z]);
  k.box(m.walnut, [0.06, hh, 0.05], [0, cy, z]);
  for (const x of [-ww / 4, ww / 4]) k.box(m.walnut, [0.022, hh, 0.032], [x, cy, z], { bevel: 0.006 });
  for (const f of [0.21, 0.415, 0.81]) k.box(m.walnut, [ww, 0.022, 0.032], [0, WINDOW.y0 + hh * f, z], { bevel: 0.006 });
  k.box(m.walnut, [ww + 0.26, 0.035, 0.12], [0, WINDOW.y0 - 0.02, 0.03]);
  // curtain rod
  k.add(m.oldbrass, cyl(0.016, ww + 0.95, 16), { at: [0, 3.24, 0.12], rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) {
    k.lathe(m.oldbrass, [[0, 0], [0.018, 0], [0.02, 0.01], [0.034, 0.03], [0.036, 0.045], [0.02, 0.07], [0.008, 0.085], [0, 0.1]], [s * (ww / 2 + 0.475), 3.24, 0.12], { rot: [0, 0, -s * Math.PI / 2] });
    for (let i = 0; i < 7; i++) k.add(m.oldbrass, torus(0.024, 0.0035, 20, 6), { at: [s * (ww / 2 - 0.16 + i * 0.075), 3.235, 0.12], rot: [0, Math.PI / 2, 0], cast: false });
    // tie-back cord
    k.add(m.gold, torus(0.09, 0.011, 28, 8), { at: [s * (ww / 2 + 0.215), 1.575, 0.115], rot: [Math.PI / 2 - 0.1, s * 0.12, 0], scale: [1.05, 0.72, 1] });
    k.lathe(m.gold, [[0, 0], [0.016, 0.002], [0.02, 0.06], [0.014, 0.075], [0.018, 0.09], [0.008, 0.105], [0, 0.11]], [s * (ww / 2 + 0.17), 1.4, 0.18]);
    root.add(curtain(m, s));
  }
  root.add(k.build());
  const glass = stormGlass(ww, hh);
  glass.position.set(0, cy, z - 0.012);
  root.add(glass);
  // moonlight in the air
  root.updateMatrixWorld(true);
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => root.localToWorld(new THREE.Vector3((a * ww) / 2, cy + (b * hh) / 2, 0)));
  const rays = shaft(c, new THREE.Vector3(-0.8, -0.52, 0.12).normalize(), 3.6, 0x5a7fae, 0.0125);
  return { root, glass, rays };
}

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function dial(): THREE.Texture {
  return canvasTexture(512, 512, (x, w) => {
    const g = x.createRadialGradient(256, 256, 40, 256, 256, 256);
    g.addColorStop(0, '#f4ead0'); g.addColorStop(0.85, '#e6d7b0'); g.addColorStop(1, '#b89f6c');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.translate(256, 256); x.strokeStyle = '#1c130c'; x.lineWidth = 2.5;
    for (const r of [234, 216]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    for (let i = 0; i < 60; i++) { x.save(); x.rotate((i * Math.PI) / 30); x.fillStyle = '#1c130c'; x.fillRect(i % 5 ? -1.2 : -3.4, -234, i % 5 ? 2.4 : 6.8, 18); x.restore(); }
    x.fillStyle = '#1c130c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 52px ${FELL}, serif`;
    ROMAN.forEach((t, i) => { const a = (i * Math.PI) / 6; x.save(); x.rotate(a); x.translate(0, -180); x.scale(0.72, 1.1); x.lineWidth = 2; x.strokeText(t, 0, 0); x.fillText(t, 0, 0); x.restore(); });
    x.font = `italic 26px ${FELL}, serif`; x.fillText('O. Vane', 0, 74); x.font = `italic 17px ${FELL}, serif`; x.fillText('approximately', 0, 98);
    x.beginPath(); x.arc(0, 0, 92, 0, 7); x.lineWidth = 1; x.stroke();
  });
}
function hand(len: number, w: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, -len * 0.2); s.lineTo(-w * 0.35, len * 0.55); s.bezierCurveTo(-w * 1.9, len * 0.62, -w * 1.7, len * 0.78, -w * 0.3, len * 0.84); s.lineTo(0, len);
  s.lineTo(w * 0.3, len * 0.84); s.bezierCurveTo(w * 1.7, len * 0.78, w * 1.9, len * 0.62, w * 0.35, len * 0.55); s.lineTo(w * 0.5, -len * 0.2); s.closePath();
  return s;
}

function globeMap(): THREE.Texture {
  return canvasTexture(2048, 1024, (x, w, h) => {
    x.fillStyle = '#2d5550'; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(230,220,190,.75)'); g.addColorStop(0.16, 'rgba(230,220,190,0)'); g.addColorStop(0.84, 'rgba(230,220,190,0)'); g.addColorStop(1, 'rgba(230,220,190,.75)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(214,190,130,.35)'; x.lineWidth = 2;
    for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo((i * w) / 24, 0); x.lineTo((i * w) / 24, h); x.stroke(); }
    for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(0, (i * h) / 12); x.lineTo(w, (i * h) / 12); x.stroke(); }
    let sd = 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const land = (cx: number, cy: number, sx: number, sy: number, col: string, edge: string) => {
      const n = 60, a = [r() * 6, r() * 6, r() * 6, r() * 6];
      const path = (gr: number) => { x.beginPath(); for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * 2; const q = 1 + 0.22 * Math.sin(t * 2 + a[0]) + 0.16 * Math.sin(t * 3 + a[1]) + 0.1 * Math.sin(t * 7 + a[2]) + 0.05 * Math.sin(t * 15 + a[3]); x.lineTo(cx + Math.cos(t) * (sx * q + gr), cy + Math.sin(t) * (sy * q + gr)); } x.closePath(); };
      path(14); x.fillStyle = 'rgba(220,230,200,.18)'; x.fill(); path(0); x.fillStyle = col; x.fill(); x.lineWidth = 4; x.strokeStyle = edge; x.stroke();
      for (let i = 0; i < 9; i++) { const mx = cx + (r() - 0.5) * sx * 1.1, my = cy + (r() - 0.5) * sy * 1.1; x.beginPath(); x.moveTo(mx - 13, my + 9); x.lineTo(mx, my - 11); x.lineTo(mx + 13, my + 9); x.strokeStyle = edge; x.lineWidth = 3; x.stroke(); }
    };
    // west to east: a yellow land, a wide empty sea with a red serpent, a green land, a rust one, islands
    land(230, 470, 170, 210, '#c79a48', '#5a3a14'); land(330, 800, 90, 60, '#c79a48', '#5a3a14');
    land(1230, 430, 210, 170, '#8a9a58', '#38431c'); land(1180, 760, 110, 80, '#8a9a58', '#38431c');
    land(1720, 560, 180, 200, '#a85a38', '#4a1f10'); land(1560, 250, 80, 46, '#a85a38', '#4a1f10');
    // the serpent: three humps, a head and a tail
    const sx = 720, sy = 520;
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [col, lw] of [['#3d0c0a', 62], ['#c23a28', 46]] as [string, number][]) {
      x.strokeStyle = col; x.lineWidth = lw;
      for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(sx - 120 + i * 118, sy + 40 - i * 4, 46, Math.PI, 0); x.stroke(); }
      x.beginPath(); x.moveTo(sx + 225, sy + 40); x.bezierCurveTo(sx + 230, sy - 60, sx + 200, sy - 120, sx + 262, sy - 128); x.stroke();
      x.beginPath(); x.moveTo(sx - 200, sy + 36); x.quadraticCurveTo(sx - 240, sy - 20, sx - 268, sy - 34); x.stroke();
    }
    x.fillStyle = '#f0e2b0'; x.beginPath(); x.arc(sx + 262, sy - 138, 8, 0, 7); x.fill();
    x.strokeStyle = '#d8cfa8'; x.lineWidth = 6;
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(sx - 220 + i * 96, sy + 62, 22, 0.2, 2.9); x.stroke(); }
    x.fillStyle = '#e8d8a8'; x.textAlign = 'center'; x.font = `italic 54px ${FELL}, serif`; x.fillText('The Unpaid Sea', sx + 30, sy + 180);
    x.fillStyle = '#2a1a0c'; x.font = `46px ${FELL}, serif`; x.fillText('Quillmark', 230, 480); x.fillText('Lower Ambry', 1230, 430); x.fillText('The Regrets', 1720, 560);
    x.font = `italic 30px ${FELL}, serif`; x.fillText('(disputed)', 1720, 596);
  });
}

/** A gentleman in marble who has been let down before. */
function bust(m: Mats): THREE.Group {
  const head = melt(0.018,
    egg([0, 0.262, -0.004], [0.062, 0.078, 0.076]), egg([0, 0.232, 0.018], [0.047, 0.058, 0.058]),
    limb([0, 0.205, -0.014], [0, 0.12, -0.022], 0.036, 0.046));
  const socket = mirror(egg([0.0245, 0.2605, 0.073], [0.0155, 0.0095, 0.013]));
  const face = mirror(melt(0.007,
    egg([0.025, 0.2755, 0.0655], [0.022, 0.0065, 0.012], -0.3), // brow, drawn together
    egg([0, 0.252, 0.077], [0.0085, 0.025, 0.017], 0, 0.22), // nose
    egg([0.0075, 0.2375, 0.0835], [0.0075, 0.0065, 0.009]),
    egg([0.037, 0.236, 0.051], [0.018, 0.018, 0.016]), // cheek
    egg([0, 0.186, 0.057], [0.019, 0.014, 0.016]), // chin
    egg([0.0625, 0.253, -0.004], [0.009, 0.02, 0.013], 0.1))); // ear
  const eye = mirror(melt(0.003, sph([0.0245, 0.2605, 0.0595], 0.0098), limb([0.012, 0.2655, 0.0655], [0.037, 0.2635, 0.0605], 0.0032, 0.0028), limb([0.013, 0.2545, 0.065], [0.036, 0.2545, 0.06], 0.0022)));
  const tache = mirror(melt(0.007, egg([0.015, 0.2215, 0.0755], [0.018, 0.0065, 0.0095], -0.3), egg([0.034, 0.211, 0.064], [0.013, 0.0048, 0.007], -0.85)));
  const mouth = mirror(egg([0.007, 0.2085, 0.074], [0.011, 0.0022, 0.008], -0.35));
  const hair = mirror(melt(0.012, egg([0.047, 0.288, -0.02], [0.024, 0.04, 0.053]), egg([0.022, 0.312, -0.03], [0.034, 0.034, 0.045]), egg([0.03, 0.27, -0.056], [0.036, 0.05, 0.028]), egg([0.0585, 0.24, 0.012], [0.009, 0.03, 0.012])));
  const chest = melt(0.045,
    mirror(limb([0, 0.085, -0.02], [0.105, 0.066, -0.024], 0.054, 0.045)), egg([0, 0.055, 0.0], [0.105, 0.075, 0.064]));
  const collar = mirror(limb([0.036, 0.142, 0.012], [0.01, 0.088, 0.062], 0.009, 0.012));
  const body = carve(0.01, chest, slabbox([0, -0.1, 0], [0.4, 0.108, 0.4], 0.01));
  const bow = mirror(melt(0.006, sph([0, 0.094, 0.066], 0.01), egg([0.022, 0.095, 0.064], [0.018, 0.012, 0.009], 0.15)));
  const all = melt(0.003, carve(0.006, melt(0.008, carve(0.006, melt(0.01, head, face), socket), hair), mouth), eye, tache, melt(0.014, body, collar), bow);
  const g = sculpt(all, [-0.165, -0.004, -0.115], [0.165, 0.355, 0.112], 0.0044);
  const k = new Kit();
  k.add(m.marble, g, { at: [0, 0.075, 0] });
  k.lathe(m.marble, [[0, 0], [0.07, 0], null, [0.07, 0.012], [0.062, 0.018], [0.05, 0.026], [0.036, 0.042], [0.034, 0.055], [0.045, 0.07], [0.05, 0.078], null, [0, 0.085]], [0, 0, 0]);
  return k.build();
}

export function buildConsole(m: Mats) {
  const root = new THREE.Group();
  root.position.set(...CONSOLE);
  root.rotation.y = -Math.PI / 2; // front (local +z) faces west, local x runs south
  const TOP = 0.86, k = new Kit();
  // table
  k.box(m.darkmarble, [1.78, 0.03, 0.46], [0, TOP - 0.015, 0], { bevel: 0.008 });
  k.box(m.mahogany, [1.68, 0.1, 0.4], [0, TOP - 0.08, 0]);
  k.add(m.gold, frame(1.56, 0.05, [[0, 0], [0.002, 0.005], [0.006, 0.005], [0.008, 0]]), { at: [0, TOP - 0.08, 0.2], cast: false });
  for (const x of [-0.77, 0.77]) for (const z of [-0.15, 0.15]) {
    k.lathe(m.mahogany, [[0.016, 0], [0.022, 0.02], [0.03, 0.05], [0.02, 0.08], [0.019, 0.12], [0.026, 0.3], [0.036, 0.52], [0.038, 0.58], [0.024, 0.62], [0.034, 0.65], [0.034, 0.7], [0.03, 0.73]], [x, 0, z], { seg: 20 });
    k.add(m.gold, torus(0.033, 0.0045, 24, 6), { at: [x, 0.625, z], rot: [Math.PI / 2, 0, 0] });
  }
  k.box(m.mahogany, [1.5, 0.028, 0.05], [0, 0.17, 0]);
  for (const x of [-0.77, 0.77]) k.box(m.mahogany, [0.04, 0.028, 0.28], [x, 0.17, 0]);
  root.add(k.build());

  // the bust, on the left
  const bustG = new THREE.Group();
  bustG.position.set(-0.66, TOP, 0.0);
  bustG.add(bust(m));
  root.add(bustG);

  // five candles
  const can = new THREE.Group();
  can.position.set(-0.22, TOP, 0.0);
  const c = new Kit();
  c.lathe(m.brass, [[0, 0], [0.075, 0], null, [0.076, 0.008], [0.066, 0.014], [0.05, 0.018], [0.028, 0.03], [0.014, 0.045], [0.012, 0.06], [0.02, 0.075], [0.012, 0.09], [0.01, 0.15], [0.016, 0.17], [0.022, 0.185], [0.012, 0.2], [0.009, 0.24]]);
  const spots: V3[] = [-2, -1, 0, 1, 2].map((i) => [i * 0.074, i === 0 ? 0.265 : Math.abs(i) === 1 ? 0.245 : 0.225, 0]);
  for (const [i, s] of spots.entries()) {
    const d = i - 2;
    if (d) c.add(m.brass, tube([[0, 0.185, 0], [d * 0.02, 0.165 - Math.abs(d) * 0.012, 0], [s[0] * 0.78, s[1] - 0.075, 0], [s[0], s[1] - 0.035, 0], [s[0], s[1], 0]], 0.0048, 32, 8));
    c.lathe(m.brass, [[0, 0], [0.006, 0], [0.022, 0.008], [0.024, 0.011], [0.013, 0.012], [0.0125, 0.03], [0.015, 0.032], [0.0105, 0.033]], s, { seg: 20 });
    const hgt = [0.075, 0.095, 0.082, 0.1, 0.068][i];
    c.lathe(m.wax, [[0.0092, 0.02], [0.0098, 0.03 + hgt - 0.004], [0.007, 0.03 + hgt], [0.002, 0.027 + hgt]], s, { seg: 14 });
    c.add(m.wax, ball(0.0035, 8), { at: [s[0] + 0.0092, s[1] + 0.05 + hgt * 0.5, 0.003], scale: [0.8, 3, 0.8] });
    c.add(m.black, cyl(0.0008, 0.01, 6), { at: [s[0], s[1] + 0.033 + hgt, 0] });
  }
  can.add(c.build());
  const flames = spots.map((s, i) => { const f = new Flame([s[0], s[1] + 0.031 + [0.075, 0.095, 0.082, 0.1, 0.068][i], 0], 0.034, 0.058); f.on = 0; can.add(f); return f; });
  const glow = halo([0, 0.37, 0.03], 0.75, 0xff9a40, 0); can.add(glow);
  root.add(can);

  // the clock
  const clk = new THREE.Group();
  clk.position.set(0.2, TOP, 0.0);
  const q = new Kit();
  q.box(m.ebony, [0.3, 0.03, 0.15], [0, 0.015, 0], { bevel: 0.006 });
  q.box(m.ebony, [0.27, 0.02, 0.13], [0, 0.04, 0], { bevel: 0.006 });
  {
    const s = new THREE.Shape(); s.moveTo(-0.115, 0); s.lineTo(-0.115, 0.13); s.absarc(0, 0.13, 0.115, Math.PI, 0, true); s.lineTo(0.115, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 40 });
    q.add(m.ebony, g, { at: [0, 0.05, -0.052] });
  }
  for (const x of [-0.122, 0.122]) { q.lathe(m.brass, [[0.012, 0], [0.012, 0.01], [0.008, 0.014], [0.0075, 0.1], [0.012, 0.106], [0.012, 0.116]], [x, 0.05, 0.05], { seg: 16 }); }
  q.lathe(m.brass, [[0, 0], [0.018, 0.0], [0.012, 0.012], [0.02, 0.026], [0.012, 0.045], [0.004, 0.056], [0, 0.066]], [0, 0.298, 0], { seg: 18 });
  q.add(m.brass, lathe(prof([[0.098, 0], [0.106, 0.004], [0.106, 0.01], [0.1, 0.016], [0.094, 0.012], [0.092, 0.002]]), 48), { at: [0, 0.18, 0.052], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) q.lathe(m.brass, [[0, 0], [0.014, 0], [0.018, 0.008], [0.01, 0.016]], [i % 2 ? 0.13 : -0.13, -0.0, i < 2 ? 0.055 : -0.055], { seg: 14 });
  clk.add(q.build());
  const face = card(dial(), 0.19, 0.19, { rough: 0.35 });
  face.geometry = new THREE.CircleGeometry(0.095, 48);
  face.position.set(0, 0.18, 0.0535);
  clk.add(face);
  const mk = (len: number, w: number, z: number) => { const g = new THREE.Group(); const h = piece(m.black, new THREE.ExtrudeGeometry(hand(len, w), { depth: 0.0012, bevelEnabled: false, curveSegments: 8 })); g.add(h); g.position.set(0, 0.18, z); clk.add(g); return g; };
  const hour = mk(0.05, 0.007, 0.056), minute = mk(0.078, 0.005, 0.0585);
  clk.add(piece(m.brass, cyl(0.005, 0.006, 16), { at: [0, 0.18, 0.061], rot: [Math.PI / 2, 0, 0] }));
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 8, 0, 6.2832, 0, 0.49), m.glass);
  gl.rotation.x = Math.PI / 2; gl.position.set(0, 0.18, 0.066 - 0.176); gl.userData.noRay = true;
  clk.add(gl);
  root.add(clk);

  // the globe, on the right
  const glo = new THREE.Group();
  glo.position.set(0.63, TOP, 0.0);
  const s = new Kit();
  s.lathe(m.mahogany, [[0, 0], [0.085, 0], null, [0.086, 0.012], [0.07, 0.02], [0.05, 0.026], [0.022, 0.04], [0.016, 0.06], [0.022, 0.072], [0.012, 0.085]]);
  s.add(m.brass, torus(0.148, 0.0055, 64, 8, Math.PI * 1.0), { at: [0, 0.235, 0], rot: [0, 0, -Math.PI / 2 - Math.PI] });
  s.add(m.brass, cyl(0.006, 0.02, 12), { at: [0, 0.09, 0] });
  s.add(m.brass, ball(0.009, 12), { at: [0, 0.385, 0] });
  glo.add(s.build());
  const orb = new THREE.Group();
  orb.position.y = 0.235;
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.132, 64, 40), new THREE.MeshPhysicalMaterial({ map: globeMap(), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
  sphere.castShadow = sphere.receiveShadow = true;
  // the middle of the picture looks along +z at angle 0; the serpent sits at u = 0.36
  sphere.rotation.y = -Math.PI / 2;
  orb.add(sphere);
  root.add(glo);
  glo.add(orb);
  root.updateMatrixWorld(true);
  return { root, bust: bustG, candles: can, flames, candleGlow: glow, clock: clk, clockFace: face, hour, minute, globe: glo, orb, spots, DEG };
}
