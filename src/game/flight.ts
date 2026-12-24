/** The shadow that comes loose: two dark halves of a moth, hinged down the middle, that beat along the wall. */
import * as THREE from 'three';
import { mothStrokes, MOTHSIZE } from '../room/west.ts';

export function mothDecal() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d')!, A = 0.3, co = Math.cos(A), si = Math.sin(A), S = N / 2.3;
  x.translate(N / 2, N / 2); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#000'; x.filter = 'blur(2px)'; x.lineWidth = 11;
  // drawn upright; the group leans it again
  for (const l of mothStrokes()) { x.beginPath(); for (const [px, py] of l) x.lineTo((px * co - py * si) * S, -(px * si + py * co) * S); x.stroke(); }
  const t = new THREE.CanvasTexture(c), mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const g = new THREE.Group(), lean = new THREE.Group(), w = 1.15 * MOTHSIZE; g.add(lean);
  const wings = [-1, 1].map((s) => {
    const q = new THREE.PlaneGeometry(w, w * 2).translate((s * w) / 2, 0, 0), uv = q.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? 0.5 : 0));
    const m = new THREE.Mesh(q, mat); m.renderOrder = 3; lean.add(m); return m;
  });
  /** where it is on the wall, how far its wings have beaten, how wide they beat, how dark it is */
  const pose = (px: number, py: number, beat: number, wide: number, dark: number) => {
    g.position.set(px, py, 0.036); lean.rotation.z = -A + Math.sin(beat * 0.13) * 0.25 * wide;
    const a = (1 - Math.cos(beat)) * 0.5 * wide * 1.15;
    wings[0].rotation.y = a; wings[1].rotation.y = -a; mat.opacity = 0.8 * Math.max(0, dark);
  };
  pose(0, 0, 0, 0, 1);
  return { g, pose };
}
