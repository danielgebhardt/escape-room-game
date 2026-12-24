/** Rounded, organic shapes: a distance function ("how far is this spot from the surface") turned into a smooth mesh (surface nets). */
import * as THREE from 'three';
import { boxUV, type V3 } from './geo.ts';

export type Sdf = (x: number, y: number, z: number) => number;
const len = Math.hypot;
export const sph = (c: V3, r: number): Sdf => (x, y, z) => len(x - c[0], y - c[1], z - c[2]) - r;
/** an egg with three radii */
export const egg = (c: V3, r: V3, rz = 0, rx = 0): Sdf => {
  const cz = Math.cos(rz), sz = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx), m = Math.min(...r);
  return (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const y1 = y * cx + z * sx, z1 = -y * sx + z * cx;
    const x2 = x * cz + y1 * sz, y2 = -x * sz + y1 * cz;
    const k = len(x2 / r[0], y2 / r[1], z1 / r[2]);
    const k1 = len(x2 / (r[0] * r[0]), y2 / (r[1] * r[1]), z1 / (r[2] * r[2]));
    return k1 < 1e-9 ? -m : (k * (k - 1)) / k1;
  };
};
/** a limb from a to b, thick ra at one end and rb at the other */
export const limb = (a: V3, b: V3, ra: number, rb = ra): Sdf => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => {
    const p = x - a[0], q = y - a[1], r = z - a[2];
    const t = Math.max(0, Math.min(1, (p * d[0] + q * d[1] + r * d[2]) / l2));
    return len(p - d[0] * t, q - d[1] * t, r - d[2] * t) - (ra + (rb - ra) * t);
  };
};
export const slabbox = (c: V3, h: V3, r: number): Sdf => (x, y, z) => {
  const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r;
  return len(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
};
/** joins, melting together over `k` */
export const melt = (k: number, ...f: Sdf[]): Sdf => (x, y, z) => {
  let d = f[0](x, y, z);
  for (let i = 1; i < f.length; i++) { const e = f[i](x, y, z); const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; }
  return d;
};
/** `a` with `b` cut out of it, the edge softened over `k` */
export const carve = (k: number, a: Sdf, ...b: Sdf[]): Sdf => (x, y, z) => {
  let d = a(x, y, z);
  for (const f of b) { const e = -f(x, y, z); const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * 0.25; }
  return d;
};
export const mirror = (f: Sdf): Sdf => (x, y, z) => f(Math.abs(x), y, z);
export const rough = (f: Sdf, amp: number, freq: number): Sdf => (x, y, z) => f(x, y, z) + amp * Math.sin(x * freq) * Math.sin(y * freq * 1.1 + 1) * Math.sin(z * freq * 0.9 + 2);

export function sculpt(f: Sdf, min: V3, max: V3, step: number): THREE.BufferGeometry {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1);
  const [nx, ny, nz] = n;
  const v = new Float32Array(nx * ny * nz);
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let l = 0; l < nx; l++, i++) v[i] = f(min[0] + l * step, min[1] + j * step, min[2] + k * step);
  const id = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [], idx: number[] = [];
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => v[at(x + (q & 1), y + ((q >> 1) & 1), z + (q >> 2))]);
    let mask = 0;
    for (let q = 0; q < 8; q++) if (c[q] < 0) mask |= 1 << q;
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of E) {
      if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
      const t = c[a] / (c[a] - c[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t;
      sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
      sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
      m++;
    }
    id[at(x, y, z)] = pos.length / 3;
    pos.push(min[0] + (x + sx / m) * step, min[1] + (y + sy / m) * step, min[2] + (z + sz / m) * step);
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = at(x, y, z), s = v[i] < 0;
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    if (s !== v[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], !s);
    if (s !== v[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], !s);
    if (s !== v[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], !s);
  }
  const g = new THREE.BufferGeometry();
  // normals straight from the function: smooth however coarse the mesh
  const nor = new Float32Array(pos.length), e = step * 0.6;
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = len(a, b, c) || 1;
    nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = c / l;
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return boxUV(g, 'y', false);
}
