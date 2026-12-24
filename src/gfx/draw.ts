/** Pictures and lettering drawn on a canvas: labels, dials, the globe, the Receptionist's faces. */
import { quotes } from '../core/quotes.ts';
import * as THREE from 'three';

export function canvasTexture(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const FELL = '"IM Fell English"';
export const TYPE = '"Special Elite"';
/** Lines of text in the middle of a card, shrunk until they fit. */
export function write(x: CanvasRenderingContext2D, lines: string[], cx: number, cy: number, size: number, o: { font?: string; max?: number; lead?: number; color?: string; italic?: boolean } = {}) {
  x.fillStyle = o.color ?? '#2a1c10';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const f = (s: number) => (x.font = `${o.italic ? 'italic ' : ''}${s}px ${o.font ?? FELL}, serif`);
  f(size);
  const wide = Math.max(...lines.map((l) => x.measureText(l).width));
  if (o.max && wide > o.max) f((size *= o.max / wide));
  const lead = size * (o.lead ?? 1.15);
  lines.forEach((l, i) => x.fillText(quotes(l), cx, cy + (i - (lines.length - 1) / 2) * lead));
}
export function paperGround(x: CanvasRenderingContext2D, w: number, h: number, base = '#d9c69c', dark = '#a88a58') {
  const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, base); g.addColorStop(1, dark);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 260; i++) { x.fillStyle = `rgba(${60 + Math.random() * 60},${40 + Math.random() * 30},10,${Math.random() * 0.06})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); }
}
/** A flat card with a picture on it. */
export function card(t: THREE.Texture, w: number, h: number, o: { rough?: number; metal?: number } = {}): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0 }));
  m.receiveShadow = true;
  return m;
}
