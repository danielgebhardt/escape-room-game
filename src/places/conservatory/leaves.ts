/** Leaves by the hundred: one small bent shape, drawn many times in many sizes and greens. */
import * as THREE from 'three';
import { rnd, type V3 } from '../../gfx/geo.ts';

/** a leaf that grows along +y from 0,0,0, one meter long, `w` wide, folded a little along its middle and bent back by `curl` */
export function leafShape(w = 0.42, curl = 0.35, seg = 4, tip = 1.6): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, h = (w / 2) * Math.sin(Math.PI * Math.min(1, t ** (1 / tip) * 0.98 + 0.02)) ** 0.8, y = Math.sin(t * curl * 1.6) / (curl * 1.6), z = -(1 - Math.cos(t * curl * 1.6)) / (curl * 1.6); for (const s of [-1, 0, 1]) { pos.push(s * h, y, z + Math.abs(s) * h * 0.35); uv.push(s * 0.5 + 0.5, t); } }
  for (let i = 0; i < seg; i++) for (const s of [0, 1]) { const a = i * 3 + s; idx.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const Y = new THREE.Vector3(0, 1, 0);
export class Leaves {
  private list: { m: THREE.Matrix4; c: THREE.Color }[] = [];
  constructor(private geo: THREE.BufferGeometry, private mat: THREE.Material) {}
  get count() { return this.list.length; }
  /** `dir` = the way it grows, `len` its length, `roll` how it is turned about itself */
  add(at: V3 | THREE.Vector3, dir: V3 | THREE.Vector3, len: number, color: number, roll = rnd() * 6.28, wide = 1, vary = 0.18) {
    const d = (Array.isArray(dir) ? new THREE.Vector3(...dir) : dir.clone()).normalize(), q = new THREE.Quaternion().setFromUnitVectors(Y, d).multiply(new THREE.Quaternion().setFromAxisAngle(Y, roll));
    const c = new THREE.Color(color), v = 1 + (rnd() - 0.5) * 2 * vary; c.r *= v * (1 + (rnd() - 0.5) * vary); c.g *= v; c.b *= v;
    this.list.push({ m: new THREE.Matrix4().compose(Array.isArray(at) ? new THREE.Vector3(...at) : at.clone(), q, new THREE.Vector3(len * wide, len, len)), c });
    return this;
  }
  build(cast = true): THREE.InstancedMesh {
    const g = new THREE.InstancedMesh(this.geo, this.mat, Math.max(1, this.list.length)); this.list.forEach((l, i) => { g.setMatrixAt(i, l.m); g.setColorAt(i, l.c); }); g.count = this.list.length;
    g.castShadow = cast; g.receiveShadow = true; g.computeBoundingSphere();
    return g;
  }
}
