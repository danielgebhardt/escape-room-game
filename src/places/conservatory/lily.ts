/** The four-winter lily, in every state it can be in. */
import * as THREE from 'three';
import { ball, Kit, lerp, reseed, rnd, smooth, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import type { Lily } from '../../puzzles/winters.ts';
import { paneModel } from '../../things/pane.ts';
import { bulbModel } from '../../things/conservatory.ts';
import { leafShape } from './leaves.ts';
import { LILY } from './plan.ts';
import type { Skins } from './shell.ts';

/** a long strap leaf from the foot: up, over and down */
function strap(len: number, wide: number, lean: number, droop: number, seg = 14): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []; let x = 0, y = 0, a = lean;
  for (let i = 0; i <= seg; i++) { const t = i / seg, w = wide * 0.5 * Math.sin(Math.PI * (0.12 + 0.88 * t) ** 0.75) ** 0.7 * (t > 0.98 ? 0.1 : 1); for (const s of [-1, 0, 1]) { pos.push(x + Math.abs(s) * w * 0.25 * Math.cos(a), y - Math.abs(s) * 0.0 + Math.abs(s) * w * 0.25 * Math.sin(a), s * w); uv.push(s / 2 + 0.5, t); } x += Math.sin(a) * (len / seg); y += Math.cos(a) * (len / seg); a += droop / seg; }
  for (let i = 0; i < seg; i++) for (const s of [0, 1]) { const q = i * 3 + s; idx.push(q, q + 1, q + 4, q, q + 4, q + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const PETAL = { len: 0.56, wide: 0.27 };
/** A petal, `open` from 0 (closed round the heart) to 1 (laid back). */
function bend(g: THREE.BufferGeometry, open: number, k: number, len: number) {
  const p = g.attributes.position as THREE.BufferAttribute, N = 14, M = 8; let x = 0.028, y = 0;
  const a0 = lerp(0.42, 0.75 + k * 0.05, open), bow = lerp(-0.95, 1.15 + k * 0.12, open); let a = a0;
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = PETAL.wide * 0.5 * Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * t ** 0.72)) ** 0.75 * (len / PETAL.len) * lerp(0.62, 1, open), cup = lerp(2.4, 0.55, open);
    for (let j = 0; j <= M; j++) { const s = (j / M) * 2 - 1, fold = s * s * w * cup * 0.42, rip = Math.sin(t * 9 + s * 3 + k) * 0.006 * open * t; p.setXYZ(i * (M + 1) + j, x - Math.cos(a) * fold, y + Math.sin(a) * fold + rip, s * w); }
    x += Math.sin(a) * (len / N); y += Math.cos(a) * (len / N); a += (bow / N) * (0.4 + 1.2 * t);
  }
  p.needsUpdate = true; g.computeVertexNormals();
}
function petal(): THREE.BufferGeometry {
  const N = 14, M = 8, g = new THREE.BufferGeometry(), uv: number[] = [], idx: number[] = [], col: number[] = [], A = new THREE.Color(0x9fc46a), B = new THREE.Color(0xf6f2e2), C = new THREE.Color(0xf2d9c8), q = new THREE.Color();
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, s = Math.abs((j / M) * 2 - 1); uv.push(j / M, t); q.copy(A).lerp(B, smooth(t * 2.6)).lerp(C, smooth(t * 1.6 - 0.75) * 0.55); if (s < 0.2) q.lerp(A, 0.35 * (1 - t)); if ((i * 7 + j * 5) % 11 === 0 && t > 0.1 && t < 0.5) q.lerp(new THREE.Color(0x8a4a3a), 0.5); col.push(q.r, q.g, q.b); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 2, a, a + M + 2, a + M + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
export const HEART = 1.02;
export function buildLily(s: Skins, m: Mats) {
  reseed(5);
  const root = new THREE.Group(); root.position.set(...LILY);
  const leaf = (c: number, rough = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, side: THREE.DoubleSide }), green = leaf(0x4f8a3a), dark = leaf(0x3c6e34), dead = leaf(0x8a6c40, 0.9), pale = leaf(0x93a85e);
  const group = (f: (g: THREE.Group, k: Kit) => void) => { const g = new THREE.Group(), k = new Kit(); f(g, k); g.add(k.build()); g.visible = false; root.add(g); return g; };
  const straps = (k: Kit, mat: THREE.Material, n: number, len: number, wide: number, lean: number, droop: number, at = 0) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.3; k.add(mat, strap(len * (0.8 + rnd() * 0.35), wide, lean + rnd() * 0.15, droop * (0.8 + rnd() * 0.4)), { at: [Math.cos(a) * 0.012, at, -Math.sin(a) * 0.012], rot: [0, a, 0] }); } };
  const heap = (k: Kit, r = 0.11) => { k.add(s.earth, ball(1, 22), { at: [0, -0.012, 0], scale: [r, 0.045, r] }); for (let i = 0; i < 12; i++) k.add(s.earth, ball(1, 7), { at: [Math.cos(i * 0.52) * r * 0.95, 0.002, Math.sin(i * 0.52) * r * 0.95], scale: [0.022, 0.014, 0.02] }); };
  const mound = group((_g, k) => heap(k));
  const cold = group((g, k) => { heap(k); const b = bulbModel(m, false); b.scale.setScalar(1.5); b.position.y = 0.012; b.rotation.z = 0.12; g.add(b); });
  const shoot = group((g, k) => { heap(k, 0.09); straps(k, green, 5, 0.27, 0.045, 0.16, 0.75, 0.01); void g; });
  const dry = group((_g, k) => { heap(k, 0.09); straps(k, dead, 7, 0.3, 0.03, 0.5, 2.6, 0.012); });
  const leaves = group((_g, k) => { heap(k, 0.1); straps(k, pale, 16, 0.92, 0.05, 0.12, 2.1, 0.01); });
  // a hard green bud, shut tight, with snow on its shoulders
  const bud = group((_g, k) => { straps(k, dark, 7, 0.3, 0.055, 0.5, 1.0, 0.03); k.add(dark, tube([[0, 0, 0], [0.004, 0.1, 0], [0, 0.2, 0]], 0.014, 12, 9)); for (let i = 0; i < 6; i++) k.add(i % 2 ? green : dark, leafShape(0.62, -0.75, 7, 1), { at: [0, 0.18, 0], rot: [0, i * 1.047, 0], scale: [0.105, 0.17, 0.12] }); k.add(green, ball(1, 18), { at: [0, 0.255, 0], scale: [0.034, 0.075, 0.034] }); k.add(m.plain(0xe4ecf5, 0.9), ball(1, 14), { at: [0.004, 0.328, 0], scale: [0.03, 0.016, 0.03] }); });
  // seven years in the making
  const stand = group((_g, k) => { const p: V3[] = [[0, -0.02, 0], [0.012, 0.3, 0.004], [-0.008, 0.65, 0.0], [0, HEART, 0]]; k.add(dark, tube(p, 0.024, 40, 12)); straps(k, dark, 11, 0.62, 0.085, 0.5, 1.5, 0.02); straps(k, green, 5, 0.4, 0.06, 0.2, 0.9, 0.02); k.add(dark, ball(1, 20), { at: [0, HEART, 0], scale: [0.043, 0.03, 0.043] }); });
  const head = new THREE.Group(); head.position.set(0, HEART, 0); stand.add(head);
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xfff4d8), emissive: 0x9fbf70, emissiveIntensity: 0 });
  const petals = Array.from({ length: 12 }, (_, i) => { const g = petal(), q = new THREE.Mesh(g, skin); q.rotation.y = i * (Math.PI / 6) * 1 + (i > 5 ? Math.PI / 6 : 0) + (i % 6) * (Math.PI / 6); q.castShadow = true; q.receiveShadow = true; head.add(q); return { g, k: i > 5 ? 1.6 : 0, len: i > 5 ? PETAL.len * 0.86 : PETAL.len }; });
  const threads = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 0.698, c = Math.cos(a), q = Math.sin(a); threads.add(m.plain(0xdfe8b0, 0.5), tube([[c * 0.03, 0.02, q * 0.03], [c * 0.07, 0.14, q * 0.07], [c * 0.13, 0.2, q * 0.13]], 0.0028, 12, 5)); threads.add(m.plain(0xc8782a, 0.7), ball(1, 10), { at: [c * 0.135, 0.205, q * 0.135], scale: [0.017, 0.006, 0.007], rot: [0, -a, 0.3] }); }
  const inner = threads.build(); head.add(inner);
  const pane = new THREE.Group(); const pm = paneModel(m, 0xb4d490, 0x5c8a34); pm.scale.setScalar(1.75); pane.add(pm); pane.position.set(0, 0.12, 0); pane.rotation.x = -0.5; head.add(pane);
  let was = -1;
  const open = (v: number) => { if (v !== was) { was = v; for (const p of petals) bend(p.g, v, p.k, p.len); } skin.emissiveIntensity = 0.16 * v; inner.scale.setScalar(Math.max(0.01, v)); pane.scale.setScalar(Math.max(0.01, smooth(v * 1.4 - 0.4))); head.rotation.x = 0.32 * v; };
  open(0);
  const all: Record<Exclude<Lily, 'flower' | 'great'>, THREE.Group> = { mound, cold, shoot, dry, leaves, bud };
  return { root, head, pane, open, show: (l: Lily | null) => { for (const [n, g] of Object.entries(all)) g.visible = n === l; stand.visible = l === 'great' || l === 'flower'; if (l === 'great') open(0); if (l === 'flower') open(1); } };
}
