/** Floor, walls, ceiling and the mouldings, with holes where the doors, the window, the hearth and the moth's panel go. */
import * as THREE from 'three';
import { box, frame, Kit, strip, type P2, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { D, DOOR, FRONT, H, HEARTH, MOTH, W, WAINSCOT, WALLS, WINDOW } from './plan.ts';

export type Hole = [x0: number, x1: number, y0: number, y1: number];
export const MOTHHOLE = 0.68;

export function plane(k: Kit, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z = 0) {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, x0 + u.getX(i) * (x1 - x0), y0 + u.getY(i) * (y1 - y0));
  k.add(m, g, { at: [(x0 + x1) / 2, (y0 + y1) / 2, z] });
}
/** a rectangle with holes cut out of it, as smaller rectangles */
export function holed(k: Kit, m: THREE.Material, r: Hole, holes: Hole[], z = 0) {
  const xs = [...new Set([r[0], r[1], ...holes.flatMap((h) => [h[0], h[1]])])].filter((x) => x >= r[0] && x <= r[1]).sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    let y = r[2];
    for (const h of holes.filter((q) => q[0] < b - 1e-6 && q[1] > a + 1e-6).sort((p, q) => p[2] - q[2])) {
      if (h[2] > y) plane(k, m, a, b, y, Math.min(h[2], r[3]), z);
      y = Math.max(y, h[3]);
    }
    if (y < r[3]) plane(k, m, a, b, y, r[3], z);
  }
}

export const PANEL: P2[] = [[0, 0.004], [0.006, 0.012], [0.014, 0.014], [0.02, 0.022], [0.032, 0.022], [0.036, 0.012], [0.04, 0]];
export const SKIRT: P2[] = [[0, 0.034], [0.13, 0.034], [0.14, 0.03], [0.15, 0.03], [0.165, 0.02], [0.175, 0.012], [0.18, 0]];
export const RAIL: P2[] = [[-0.05, 0], [-0.045, 0.014], [-0.03, 0.018], [-0.02, 0.034], [-0.008, 0.046], [0.008, 0.046], [0.014, 0.036], [0.022, 0.034], [0.028, 0]];
export const PICRAIL: P2[] = [[-0.025, 0], [-0.02, 0.014], [0, 0.018], [0.01, 0.03], [0.02, 0.03], [0.022, 0]];
export const CORNICE: P2[] = [[-0.26, 0], [-0.25, 0.02], [-0.22, 0.025], [-0.21, 0.045], [-0.17, 0.06], [-0.12, 0.095], [-0.085, 0.15], [-0.075, 0.19], [-0.055, 0.195], [-0.045, 0.23], [0, 0.24]];

export function buildShell(m: Mats): THREE.Group {
  const k = new Kit();
  // floor
  const fg = new THREE.PlaneGeometry(W, D);
  { const u = fg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * W, u.getY(i) * D); }
  k.add(m.floor, fg, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // ceiling with beams
  const cg = new THREE.PlaneGeometry(W, D);
  { const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * W, u.getY(i) * D); }
  k.add(m.plaster, cg, { rot: [Math.PI / 2, 0, 0], at: [0, H, 0], cast: false });
  for (const z of [-1.4, 0, 1.4]) k.add(m.walnut, box(W, 0.13, 0.16, 0.012, 'x'), { at: [0, H - 0.05, z], cast: false });
  for (const x of [-1.6, 0, 1.6]) k.add(m.walnut, box(0.13, 0.1, D, 0.01, 'z'), { at: [x, H - 0.04, 0], cast: false });

  const holes: Record<string, Hole[]> = {
    n: [[DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, 0, DOOR.h]],
    s: [[-FRONT.x - FRONT.w / 2, -FRONT.x + FRONT.w / 2, 0, FRONT.h]],
    e: [[WINDOW.z - WINDOW.w / 2, WINDOW.z + WINDOW.w / 2, WINDOW.y0, WINDOW.y1]],
    w: [[-HEARTH.z - HEARTH.w / 2, -HEARTH.z + HEARTH.w / 2, 0, HEARTH.h], [-MOTH[2] - MOTHHOLE / 2, -MOTH[2] + MOTHHOLE / 2, MOTH[1] - MOTHHOLE / 2, MOTH[1] + MOTHHOLE / 2]],
  };
  for (const [name, wall] of Object.entries(WALLS)) {
    const L = wall.len / 2;
    const hs = holes[name];
    k.in(wall.at, wall.rot, () => {
      holed(k, m.wallpaper, [-L, L, WAINSCOT - 0.02, H], hs);
      holed(k, m.walnut, [-L, L, 0, WAINSCOT], hs, 0.012);
      // stretches of wall between floor-high holes
      const cuts = hs.filter((h) => h[2] < 0.1).sort((a, b) => a[0] - b[0]);
      const runs: [number, number][] = [];
      let x = -L;
      for (const c of cuts) { runs.push([x, c[0] - 0.1]); x = c[1] + 0.1; }
      runs.push([x, L]);
      for (const [a, b] of runs) {
        const len = b - a, mid = (a + b) / 2;
        if (len < 0.06) continue;
        k.add(m.walnut, strip(len, SKIRT), { at: [mid, 0, 0.012], cast: false });
        k.add(m.walnut, strip(len, RAIL), { at: [mid, WAINSCOT, 0.012], cast: false });
        const n = Math.max(1, Math.round(len / 0.62));
        const w = len / n;
        for (let i = 0; i < n; i++) k.add(m.walnut, frame(w - 0.17, 0.56, PANEL), { at: [a + w * (i + 0.5), 0.55, 0.012], cast: false });
      }
      k.add(m.gold, strip(wall.len, PICRAIL), { at: [0, 3.06, 0], cast: false });
      k.add(m.plaster, strip(wall.len, CORNICE), { at: [0, H, 0], cast: false });
    });
  }
  const g = k.build();
  // a window in the way of the moulding: the rail runs behind the curtains there, which is as it should be
  g.name = 'shell';
  return g;
}

/** The rug, drawn on a canvas. */
export function buildRug(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 720;
  const x = c.getContext('2d')!;
  const red = '#4a1218', deep = '#2a0b12', navy = '#141c30', gold = '#a07c3c', cream = '#b7a078', teal = '#24443f';
  x.fillStyle = navy; x.fillRect(0, 0, 1024, 720);
  const rect = (i: number, f: string) => { x.fillStyle = f; x.fillRect(i, i, 1024 - 2 * i, 720 - 2 * i); };
  rect(16, gold); rect(20, deep); rect(34, gold); rect(37, red); rect(98, gold); rect(101, deep); rect(112, cream); rect(114, navy); rect(134, gold); rect(137, red);
  const flower = (px: number, py: number, r: number, a: string, b: string, n = 8, rot = 0) => {
    x.save(); x.translate(px, py); x.rotate(rot);
    for (let i = 0; i < n; i++) { x.rotate((Math.PI * 2) / n); x.fillStyle = a; x.beginPath(); x.ellipse(0, -r * 0.62, r * 0.24, r * 0.42, 0, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.ellipse(0, -r * 0.62, r * 0.1, r * 0.26, 0, 0, 7); x.fill(); }
    x.fillStyle = b; x.beginPath(); x.arc(0, 0, r * 0.26, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(0, 0, r * 0.12, 0, 7); x.fill(); x.restore();
  };
  const vine = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    const dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    x.strokeStyle = teal; x.lineWidth = 4; x.beginPath();
    for (let i = 0; i <= n * 12; i++) { const t = i / 12, s = Math.sin(t * Math.PI) * 15; const px = x0 + dx * t + nx * s, py = y0 + dy * t + ny * s; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    x.stroke();
    for (let i = 0; i < n; i++) flower(x0 + dx * (i + 0.5), y0 + dy * (i + 0.5), 24, i % 2 ? gold : cream, i % 2 ? navy : red, 8, i);
  };
  vine(68, 68, 956, 68, 14); vine(68, 652, 956, 652, 14); vine(68, 68, 68, 652, 9); vine(956, 68, 956, 652, 9);
  // field: a lattice of small flowers, a great medallion, quarter medallions in the corners
  x.save(); x.beginPath(); x.rect(138, 138, 748, 444); x.clip();
  for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) flower(162 + i * 54 + (j % 2 ? 27 : 0), 160 + j * 52, 15, (i + j) % 3 ? '#6b2a24' : gold, deep, 6, i * j);
  const med = (px: number, py: number, s: number) => {
    x.save(); x.translate(px, py); x.scale(1.35, 1);
    const star = (r: number, n: number, dip: number, f: string) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * Math.PI * 2; const q = r * (1 - dip * Math.abs(Math.sin((a * n) / 2)) ** 0.8); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); };
    star(190 * s, 16, 0.16, gold); star(184 * s, 16, 0.16, navy); star(140 * s, 12, 0.2, gold); star(135 * s, 12, 0.2, red); star(88 * s, 8, 0.25, cream); star(83 * s, 8, 0.25, teal);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; flower(Math.cos(a) * 158 * s, Math.sin(a) * 158 * s, 15 * s, cream, red, 6, a); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; flower(Math.cos(a) * 108 * s, Math.sin(a) * 108 * s, 14 * s, gold, navy, 6, a); }
    flower(0, 0, 62 * s, gold, deep, 12); x.restore();
  };
  for (const [a, b] of [[138, 138], [886, 138], [138, 582], [886, 582]]) med(a, b, 0.72);
  med(512, 360, 1);
  x.restore();
  // wear
  const im = x.getImageData(0, 0, 1024, 720), d = im.data;
  for (let j = 0; j < 720; j++) for (let i = 0; i < 1024; i++) {
    const q = (j * 1024 + i) * 4, w = 0.8 + 0.2 * Math.sin(i * 1.57) * Math.sin(j * 1.57) + 0.12 * Math.sin(i * 0.013 + Math.sin(j * 0.02) * 2) * Math.sin(j * 0.017 + 1);
    for (let c2 = 0; c2 < 3; c2++) d[q + c2] *= w;
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mat = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.95, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x7a4a40) });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.014, 2.32), mat);
  mesh.position.set(-0.15, 0.008, -0.1);
  mesh.receiveShadow = true;
  mesh.name = 'rug';
  return mesh;
}
export const at = (v: V3) => new THREE.Vector3(...v);
