/** Where everything stands in the conservatory, in metres. Eight sides, numbered clockwise from the north (-z): 0 the Patient Lock, 2 the bench, 4 the door to the hall, 6 the lion; the odd ones are the winter doors. */
import type { Bounds, Spot } from '../../game/spots.ts';
import type { P2, V3 } from '../../gfx/geo.ts';
import type { Year } from '../../puzzles/winters.ts';

/** from the middle to each side, and to each corner; the length of a side; where the roof begins */
export const A = 3.3, R = A / Math.cos(Math.PI / 8), SIDE = 2 * A * Math.tan(Math.PI / 8), EAVES = 2.85;
/** the ring at the top that carries the little dome */
export const RING = 0.86, RINGY = 4.55;
export const ang = (i: number) => (i * Math.PI) / 4;
/** a side's own axes: x to the right as you face it, y up, z into the room */
export const side = (i: number): { at: V3; rot: V3 } => ({ at: [Math.sin(ang(i)) * A, 0, -Math.cos(ang(i)) * A], rot: [0, -ang(i), 0] });
/** a point given in a side's own axes */
export const on = (i: number, x: number, y: number, z: number): V3 => { const a = ang(i), s = Math.sin(a), c = Math.cos(a); return [s * A + x * c - z * s, y, -c * A + x * s + z * c]; };
/** the side with the door to each winter, clockwise from the north-west */
export const DOORS: Record<Year, number> = { 0: 7, 1: 1, 2: 3, 3: 5 };
/** the curve of the roof: distance from the middle and height, v from the eaves (0) to the ring (1) */
export const roof = (v: number): P2 => { const u = 1 - v; return [u * u * R + 2 * u * v * 2.95 + v * v * RING, u * u * EAVES + 2 * u * v * 4.15 + v * v * RINGY]; };
export const roofAt = (i: number, u: number, v: number): V3 => {
  const [r, y] = roof(v), a0 = ang(i - 0.5), a1 = ang(i + 0.5);
  return [(Math.sin(a0) * (1 - u) + Math.sin(a1) * u) * r, y, -(Math.cos(a0) * (1 - u) + Math.cos(a1) * u) * r];
};
/** the bed: its rim, and the height of the earth in it */
export const BED = { r: 0.98, inner: 0.8, rim: 0.44, earth: 0.37 };
/** in the bed: the beans and the pole in the middle, the lily in front of them, the ember beside it */
export const LILY: V3 = [-0.06, BED.earth, 0.47], EMBER: V3 = [0.42, BED.earth, 0.36], LABEL: V3 = [-0.4, BED.earth, 0.5], /** the empty bean packet, on a stick */ PACKET: V3 = [0.62, BED.earth, 0.04];
export const POLE = { top: 4.72, foot: 0.2 };
export const HUB: V3 = [0.92, 1.6, 2.02];
/** heights of the tree's buds in the four winters, and how far apart its places are */
export const LEVEL = [0.95, 1.3, 1.6, 1.84], UNIT = 0.088, TREEZ = 0.2;
export const CAGE: V3 = [0.4, 4.18, 0.12];
export const HOOK: V3 = [-0.22, 4.86, 0.2];
export const BENCH = { w: 1.62, d: 0.56, h: 0.86, z: 0.36 };

export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: HUB, to: [0.12, 1.5, -1.5], fit: [3.6, 2.6], free: true },
  { id: 'bed', at: [0, 1.76, 2.1], to: [0, 0.5, 0.32], fit: [1.85, 1.3], yaw: 16, pitch: 30, blur: 0.35 },
  { id: 'dial', at: [0, 0.98, 1.95], to: [0, 0.31, 1.13], fit: [0.5, 0.42], back: 'bed', yaw: 8, pitch: 10 },
  { id: 'lily', at: [0.02, 1.5, 1.95], to: [-0.04, 1.0, 0.44], fit: [1.35, 1.5], back: 'bed', yaw: 14, pitch: 16, blur: 0.4 },
  { id: 'heart', at: [0.0, 1.95, 1.2], to: [-0.06, 1.42, 0.47], fit: [0.75, 0.62], back: 'lily', yaw: 8, pitch: 8, blur: 0.4 },
  { id: 'lock', at: [0, 1.5, -1.25], to: [0, 1.52, -3.2], fit: [1.42, 2.05], low: [1.42, 1.4], yaw: 18, pitch: 24, blur: 0.3 },
  { id: 'niche', at: [0, 2.0, -2.2], to: [0, 2.36, -3.2], fit: [0.62, 0.6], back: 'lock', yaw: 8, pitch: 8 },
  // (a little from the side, because an upright screen stands farther back, where the vine is)
  { id: 'bench', at: [1.42, 1.62, -0.3], to: [2.95, 1.0, 0], fit: [1.5, 0.92], yaw: 22, pitch: 24, blur: 0.35 },
  { id: 'lion', at: [-1.15, 1.42, -0.34], to: [-3.05, 0.86, 0], fit: [1.95, 1.62], yaw: 24, pitch: 20, blur: 0.35 },
  { id: 'acorn', at: on(6, -0.62, 1.32, 1.35), to: on(6, -0.86, 0.86, 0.42), fit: [0.62, 0.66], back: 'lion', yaw: 12, pitch: 12, blur: 0.4 },
  { id: 'spout', at: on(6, 0.42, 1.22, 1.3), to: on(6, 0.5, 0.86, 0.3), fit: [0.72, 0.62], back: 'lion', yaw: 14, pitch: 16, blur: 0.4 },
  { id: 'dome', at: [0.1, 3.72, 1.28], to: [0.08, 4.5, 0.02], fit: [1.25, 1.35], back: 'hub', still: true, yaw: 18, pitch: 22, blur: 0.3 },
  { id: 'statue', at: [0.62, 1.45, -1.3], to: [1.14, 1.12, -2.72], fit: [0.9, 1.55], yaw: 14, pitch: 14, blur: 0.4 },
  { id: 'floor', at: [-0.7, 1.5, 1.9], to: [-1.75, 0.1, 0.7], fit: [1.6, 1.0], yaw: 20, pitch: 16, blur: 0.4 },
  { id: 'hall', at: [0, 1.5, 1.35], to: [0, 1.3, 3.3], fit: [1.7, 2.2], yaw: 30, pitch: 20, blur: 0.3 },
  ...([0, 1, 2, 3] as Year[]).map((y) => ({ id: `door${y}`, at: on(DOORS[y], 0, 1.52, 1.05), to: on(DOORS[y], 0, 1.45, 0), fit: [0.9, 1.5], yaw: 10, pitch: 10, blur: 0.2 })),
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-2.75, 0.5, -2.75], max: [2.75, 4.6, 2.75], mid: [0.9, 1.1] };
