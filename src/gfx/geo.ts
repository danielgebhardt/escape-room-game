/** Shapes, and `Kit`, which gathers many small pieces into one mesh per material. Everything is in metres. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tileOf } from './mats.ts';

export type V3 = [number, number, number];
export type Axis = 'x' | 'y' | 'z';
export type P2 = [number, number];

let seed = 7;
/** the same "random" pieces on every start */
export const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
export const reseed = (n: number) => { seed = n; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const DEG = Math.PI / 180;

/** Texture coordinates by the way each face looks, in metres; the wood's grain runs along `grain`. */
export function boxUV(src: THREE.BufferGeometry, grain: Axis = 'y', shift = true): THREE.BufferGeometry {
  // face by face, so that no triangle is stretched between two sides
  const g = src.index ? src.toNonIndexed() : src;
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  const G = { x: 0, y: 1, z: 2 }[grain];
  const ox = shift ? rnd() * 9 : 0, oy = shift ? rnd() * 9 : 0;
  for (let t = 0; t < p.count; t += 3) {
    const a = [0, 0, 0];
    for (let i = t; i < t + 3; i++) { a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
    for (let i = 0; i < 3; i++) a[i] = Math.abs(a[i]);
    const d = a[0] >= a[1] && a[0] >= a[2] ? 0 : a[1] >= a[2] ? 1 : 2;
    for (let i = t; i < t + 3; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)];
      let u: number, w: number;
      if (d === G) { u = v[(G + 1) % 3] * 0.35; w = v[(G + 2) % 3]; } else { u = v[G]; w = v[3 - G - d]; }
      uv[i * 2] = u + ox;
      uv[i * 2 + 1] = w + oy;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export function box(w: number, h: number, d: number, bevel = 0.004, grain?: Axis): THREE.BufferGeometry {
  const b = Math.min(bevel, w / 2.01, h / 2.01, d / 2.01);
  const g = b > 0 ? new RoundedBoxGeometry(w, h, d, b < 0.003 ? 1 : 2, b) : new THREE.BoxGeometry(w, h, d);
  return boxUV(g, grain ?? (w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z'));
}

/** A turned piece round the y axis. Points are [radius, height], from the bottom up; a repeated point makes a sharp edge. */
export function lathe(pts: P2[], seg = 32, arc = Math.PI * 2): THREE.BufferGeometry {
  // split at sharp corners so that they stay crisp
  const parts: P2[][] = [[]];
  pts.forEach((p, i) => {
    const cur = parts[parts.length - 1];
    if (i && pts[i - 1][0] === p[0] && pts[i - 1][1] === p[1]) parts.push([p]);
    else cur.push(p);
  });
  const gs = parts.filter((q) => q.length > 1).map((q) => {
    const g = new THREE.LatheGeometry(q.map(([x, y]) => new THREE.Vector2(Math.max(x, 0), y)), seg, 0, arc);
    const rMax = Math.max(...q.map((a) => a[0]));
    const uv = g.attributes.uv;
    let len = 0;
    const along = q.map((a, i) => (len += i ? Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) : 0));
    const base = q[0][1];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, base + along[i % q.length], uv.getX(i) * Math.PI * 2 * rMax);
    return g;
  });
  return gs.length === 1 ? gs[0] : mergeGeometries(gs.map((g) => g.toNonIndexed()));
}
/** Doubles the points where a profile should have a sharp edge: write `null` after such a point. */
export const prof = (l: (P2 | null)[]): P2[] => l.map((p, i) => p ?? l[i - 1]!) as P2[];

export const cyl = (r: number, h: number, seg = 24, r2 = r, bevel = Math.min(r, h) * 0.12) =>
  lathe(prof([[0, -h / 2], [r - bevel, -h / 2], null, [r, -h / 2 + bevel], null, [r2, h / 2 - bevel], null, [r2 - bevel, h / 2], null, [0, h / 2]]), seg);
export const ball = (r: number, seg = 20) => { const g = new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * 6, u.getY(i) * r * 3); return g; };
export function torus(R: number, r: number, seg = 40, side = 10, arc = Math.PI * 2) {
  const g = new THREE.TorusGeometry(R, r, side, seg, arc);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * R * arc, u.getY(i) * r * 6.28);
  return g;
}
export function tube(pts: THREE.Vector3[] | V3[], r: number, seg = 40, side = 8, closed = false) {
  const v = pts.map((p) => (Array.isArray(p) ? new THREE.Vector3(...p) : p));
  const c = new THREE.CatmullRomCurve3(v, closed, 'centripetal');
  const g = new THREE.TubeGeometry(c, seg, r, side, closed);
  const L = c.getLength(), u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L, u.getY(i) * r * 6.28);
  return g;
}
export function shape(pts: P2[]): THREE.Shape { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
/** A flat shape given thickness, its back at z = 0. */
export function slab(s: THREE.Shape, depth: number, bevel = 0.002, seg = 12, grain: Axis = 'x') {
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(depth - bevel * 2, 0.0001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: seg, bevelOffset: -bevel });
  g.translate(0, 0, bevel);
  return boxUV(g, grain);
}

/**
 * A moulding round a rectangle `w` by `h` in the xy plane, corners mitred. The profile is [out from the inner edge, up from the wall (z)] points.
 * `open`: three sides only (no bottom).
 */
export function frame(w: number, h: number, profile: P2[], open = false): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], nor: number[] = [];
  const corner = (k: number, u: number): P2 => { const sx = k === 0 || k === 3 ? -1 : 1, sy = k < 2 ? -1 : 1; return [sx * (w / 2 + u), sy * (h / 2 + u)]; };
  const sides = open ? [1, 2, 3] : [0, 1, 2, 3];
  for (const k of sides) {
    const n = (k + 1) % 4;
    const out: P2 = [[0, -1], [1, 0], [0, 1], [-1, 0]][k] as P2;
    const sh = rnd() * 5;
    let run = 0;
    for (let i = 0; i + 1 < profile.length; i++) {
      const [u0, z0] = profile[i], [u1, z1] = profile[i + 1];
      const l = Math.hypot(u1 - u0, z1 - z0);
      if (l < 1e-7) continue;
      // normal of this strip: across the profile, facing out of the wall
      let nu = -(z1 - z0) / l, nz = (u1 - u0) / l;
      if (nz < 0 || (Math.abs(nz) < 1e-6 && false)) { /* faces inward: keep, the profile says so */ }
      const N: V3 = [out[0] * nu, out[1] * nu, nz];
      const at = (kk: number, u: number, z: number): V3 => { const c = corner(kk, u); return [c[0], c[1], z]; };
      const a = at(k, u0, z0), b = at(n, u0, z0), c = at(n, u1, z1), d = at(k, u1, z1);
      const along = (p: V3) => (k % 2 ? p[1] : p[0]) + sh;
      const quad: [V3, number][] = [[a, run], [b, run], [c, run + l], [a, run], [c, run + l], [d, run + l]];
      for (const [p, r] of quad) { pos.push(...p); nor.push(...N); uv.push(along(p), r); }
      run += l;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // make every triangle face the way its normal points
  const P = g.attributes.position;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i < P.count; i += 3) {
    A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); C.fromBufferAttribute(P, i + 2);
    N.fromBufferAttribute(g.attributes.normal, i);
    if (B.clone().sub(A).cross(C.clone().sub(A)).dot(N) < 0) {
      for (const at of [g.attributes.position, g.attributes.uv]) for (let k = 0; k < at.itemSize; k++) {
        const t = at.getComponent(i + 1, k); at.setComponent(i + 1, k, at.getComponent(i + 2, k)); at.setComponent(i + 2, k, t);
      }
    }
  }
  return g;
}
/** A straight moulding along x, `len` long, centred; the profile is [y, z] points. */
export function strip(len: number, profile: P2[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const sh = rnd() * 5;
  let run = 0;
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, z0] = profile[i], [y1, z1] = profile[i + 1];
    const l = Math.hypot(y1 - y0, z1 - z0);
    if (l < 1e-7) continue;
    const N: V3 = [0, -(z1 - z0) / l, (y1 - y0) / l];
    const a: V3 = [-len / 2, y0, z0], b: V3 = [len / 2, y0, z0], c: V3 = [len / 2, y1, z1], d: V3 = [-len / 2, y1, z1];
    for (const [p, r] of [[a, run], [b, run], [c, run + l], [a, run], [c, run + l], [d, run + l]] as [V3, number][]) { pos.push(...p); nor.push(...N); uv.push(p[0] + sh, r); }
    run += l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/** A toothed wheel in the xy plane, its back at z = 0. `R` is where it meets the next one. */
export function gear(teeth: number, R: number, thick: number, o: { spokes?: number; hub?: number; hole?: number; rim?: number } = {}) {
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth, m = (R * 2) / teeth, ro = R + m * 0.82, ri = R - m * 0.95;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const at = (r: number, d: number) => [Math.cos(a + d * step) * r, Math.sin(a + d * step) * r] as const;
    const q = [at(ri, -0.5), at(ri, -0.29), at(R, -0.23), at(ro, -0.12), at(ro, 0.12), at(R, 0.23), at(ri, 0.29)];
    q.forEach(([x, y], k) => (i === 0 && k === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  }
  s.closePath();
  const hub = o.hub ?? R * 0.24, rim = o.rim ?? ri * 0.82, n = o.spokes ?? 5;
  if (n > 0 && rim > hub * 1.5) {
    const w = 0.16;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const p = new THREE.Path();
      const h0 = a0 + (w * R * 0.55) / hub, h1 = a1 - (w * R * 0.55) / hub;
      const r0 = a0 + (w * R * 0.5) / rim, r1 = a1 - (w * R * 0.5) / rim;
      if (h1 <= h0) continue;
      p.absarc(0, 0, rim, r0, r1, false);
      p.absarc(0, 0, hub, h1, h0, true);
      p.closePath();
      s.holes.push(p);
    }
  }
  const h = new THREE.Path();
  h.absarc(0, 0, o.hole ?? R * 0.08, 0, Math.PI * 2, true);
  s.holes.push(h);
  return slab(s, thick, Math.min(thick * 0.18, 0.0012), 8);
}

export interface Put { at?: V3; rot?: V3; scale?: number | V3; cast?: boolean; receive?: boolean }
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();

/** Gathers pieces; `build` gives one group with a mesh per material. */
export class Kit {
  private parts = new Map<THREE.Material, { cast: THREE.BufferGeometry[]; no: THREE.BufferGeometry[] }>();
  private base = new THREE.Matrix4();
  readonly group = new THREE.Group();
  /** pieces added inside `f` are placed relative to this spot */
  in(at: V3, rot: V3, f: () => void) {
    const old = this.base.clone();
    this.base.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)));
    f();
    this.base.copy(old);
    return this;
  }
  add(mat: THREE.Material, g: THREE.BufferGeometry, o: Put = {}) {
    let geo = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    const s = o.scale ?? 1;
    tmpM.compose(new THREE.Vector3(...(o.at ?? [0, 0, 0])), tmpQ.setFromEuler(tmpE.set(...(o.rot ?? [0, 0, 0]))), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
    geo.applyMatrix4(tmpM.premultiply(this.base));
    const uv = geo.attributes.uv, t = tileOf(mat);
    if (t !== 1 && uv) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / t, uv.getY(i) / t);
    let e = this.parts.get(mat);
    if (!e) this.parts.set(mat, (e = { cast: [], no: [] }));
    (o.cast === false ? e.no : e.cast).push(geo);
    return this;
  }
  box(mat: THREE.Material, size: V3, at: V3, o: Put & { bevel?: number; grain?: Axis } = {}) { return this.add(mat, box(...size, o.bevel, o.grain), { ...o, at }); }
  lathe(mat: THREE.Material, pts: (P2 | null)[], at: V3 = [0, 0, 0], o: Put & { seg?: number } = {}) { return this.add(mat, lathe(prof(pts), o.seg), { ...o, at }); }
  build(): THREE.Group {
    for (const [mat, e] of this.parts) for (const [l, cast] of [[e.cast, true], [e.no, false]] as const) {
      if (!l.length) continue;
      const m = new THREE.Mesh(l.length === 1 ? l[0] : mergeGeometries(l), mat);
      m.castShadow = cast && !mat.transparent;
      m.receiveShadow = true;
      this.group.add(m);
    }
    this.parts.clear();
    return this.group;
  }
}
/** One piece as a mesh of its own, with texture coordinates set for its material. */
export function piece(mat: THREE.Material, g: THREE.BufferGeometry, o: Put = {}): THREE.Group { return new Kit().add(mat, g, o).build(); }
/** A round stick from a to b. */
export function limbs(a: V3, b: V3, r: number, r2 = r, seg = 14): THREE.BufferGeometry {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const g = cyl(r, d.length(), seg, r2);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = A.add(B).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  return g;
}
