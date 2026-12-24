/** The app icon: a brass keyhole plate with light behind it, drawn straight into pixels. */
import { png } from './png.ts';

export const BG = '#0c0a09';
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** `pad` shrinks the art (maskable icons need a safe zone). */
export function squareIcon(size: number, pad = 1): Buffer {
  const out = new Uint8ClampedArray(size * size * 4);
  const e = 2.4 / (size * pad);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = ((i + 0.5) / size * 2 - 1) / pad;
    const y = ((j + 0.5) / size * 2 - 1) / pad;
    const r = Math.hypot(x, y);
    let c = mix([44, 27, 18], [12, 10, 9], r / 1.3);
    const plate = 1 - sm(0.8 - e, 0.8 + e, r);
    const lit = 0.5 + 0.5 * ((-x * 0.6 - y * 0.8) / Math.max(r, 0.01));
    const rim = sm(0.62, 0.66, r);
    const brushed = 0.93 + 0.07 * Math.sin(Math.atan2(y, x) * 90 + r * 40);
    let b = mix([120, 78, 30], [248, 208, 128], rim ? lit : 0.35 + 0.35 * (1 - lit) + 0.2 * (0.6 - r)).map((v) => v * brushed);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; const d = Math.hypot(x - Math.cos(a) * 0.715, y - Math.sin(a) * 0.715); b = mix([60, 38, 14], b, sm(0.03, 0.05, d)); }
    c = mix(c, b, plate);
    const ky = y + 0.1;
    const hole = Math.min(Math.hypot(x, ky) - 0.2, Math.max(Math.abs(x) - (0.07 + Math.max(0, ky) * 0.2), ky - 0.52, -ky));
    c = mix(c, [40, 22, 10], 1 - sm(0.02, 0.045, hole));
    c = mix(c, mix([255, 246, 214], [255, 176, 72], Math.hypot(x, ky - 0.1) * 1.9), 1 - sm(-e, e, hole));
    out.set([...c, 255], (j * size + i) * 4);
  }
  return png(out, size, size, true);
}
