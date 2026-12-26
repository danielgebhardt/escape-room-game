/** Where you can stand in the hall. */
import type { V3 } from '../../gfx/geo.ts';
import type { Bounds, Spot } from '../../game/spots.ts';
import { ARCH, BENCH, BRACKET, CASE, COURSEX, DOORS, GLASS, HUB, L, PIPE, POT, REEL, SAMPLER, SEA, STAND, WINDOWS } from './plan.ts';

const NAMES = ['wrain', 'wgale', 'wsnow', 'wnoon', 'west', 'east'];
export const windowSpot = (i: number) => NAMES[i];
const K = DOORS.kitchen.z, C = DOORS.conservatory.z, M = DOORS.model.z;
const sea = (p: V3): V3 => [SEA[0] + p[0], SEA[1] + p[1], SEA[2] + p[2]];
export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: HUB, to: [0, 1.5, -6], fit: [3, 2.6], free: true },
  { id: 'mid', at: [-0.5, 1.58, -4.55], to: [0.1, 1.45, -9], fit: [3, 2.6], free: true },
  { id: 'far', at: [-0.42, 1.58, -7.75], to: [0.1, 1.4, -12], fit: [3, 2.6], free: true },
  { id: 'cords', at: [0, 1.5, -0.55], to: [0, 1.74, -2.05], fit: [1.08, 1.5], yaw: 34, pitch: 18, blur: 0.12 },
  { id: 'case', at: [0.45, 1.5, -0.8], to: CASE, fit: [0.86, 0.66], yaw: 16, pitch: 14 },
  { id: 'bracket', at: [-0.35, 1.45, -0.8], to: [BRACKET[0], BRACKET[1] + 0.17, BRACKET[2]], fit: [0.5, 0.52], yaw: 20, pitch: 36 },
  { id: 'glass', at: [-1.05, 1.56, -1.15], to: [GLASS[0], GLASS[1] + 0.05, GLASS[2]], fit: [0.5, 0.92], low: [0.5, 1.12], yaw: 14, pitch: 14 },
  { id: 'dial', at: [-1.12, 1.56, -0.72], to: GLASS, fit: [0.42, 0.42], back: 'glass', yaw: 6, pitch: 6 },
  { id: 'post', at: [0.95, 1.5, -1.2], to: [PIPE[0], PIPE[1] + 0.08, PIPE[2] - 0.1], fit: [0.6, 0.85], yaw: 16, pitch: 30 },
  ...WINDOWS.map((w, i) => ({ id: NAMES[i], at: [w.side * -0.3, 1.55, w.z + (i < 2 ? -0.35 : i < 4 ? 0.4 : 0.3)] as V3, to: [w.side * 1.5, 1.62, w.z] as V3, fit: [1.6, 2.1] as [number, number], back: i < 2 ? 'hub' : i < 4 ? 'mid' : 'far', yaw: 30, pitch: 34, blur: 0.2 })),
  { id: 'rainsill', at: [-0.75, 1.4, -2.38], to: [-1.44, 1.04, -2.3], fit: [0.46, 0.4], back: 'wrain', still: true, yaw: 8, pitch: 12, blur: 0.4 },
  { id: 'snowsill', at: [-0.75, 1.4, -5.52], to: [-1.44, 1.04, -5.6], fit: [0.46, 0.4], back: 'wsnow', still: true, yaw: 8, pitch: 12, blur: 0.4 },
  { id: 'kitchen', at: [0.1, 1.45, -3.2], to: [-1.5, 0.98, K], fit: [1.3, 1.95], back: 'mid', yaw: 20, pitch: 20 },
  { id: 'klock', at: [-0.82, 1.14, K - 0.16], to: [-1.46, 0.98, K - 0.27], fit: [0.4, 0.42], back: 'kitchen', yaw: 8, pitch: 10 },
  { id: 'conservatory', at: [-0.3, 1.5, -2.95], to: [1.5, 1.12, C + 0.06], fit: [1.4, 2.2], back: 'mid', yaw: 18, pitch: 20 },
  { id: 'clock', at: [0.86, 1.2, C + 0.55], to: [1.46, 1.0, C + 0.42], fit: [0.4, 0.42], back: 'conservatory', yaw: 8, pitch: 10 },
  { id: 'reel', at: [-0.4, 1.34, -3.1], to: [REEL[0], 0.94, REEL[2]], fit: [0.62, 0.95], back: 'mid', yaw: 14, pitch: 26 },
  { id: 'pot', at: [0.42, 1.2, -2.66], to: [POT[0], 0.14, POT[2]], fit: [0.62, 0.5], yaw: 14, pitch: 14, blur: 0.4 },
  { id: 'sampler', at: [0.72, 1.55, -3.1], to: SAMPLER, fit: [0.36, 0.44], back: 'hub', yaw: 10, pitch: 24 },
  { id: 'arch', at: [-0.3, 1.6, -5.0], to: [0, 2.2, ARCH.z], fit: [2.5, 1.7], back: 'mid', yaw: 14, pitch: 18, blur: 0.3 },
  { id: 'gate', at: [-0.25, 1.6, -9.2], to: [COURSEX * 0.5, 1.4, -12], fit: [2.1, 2.3], back: 'far', yaw: 16, pitch: 20, blur: 0.2 },
  { id: 'small', at: [-0.62, 0.62, -9.86], to: [-1.47, 0.14, M], fit: [0.36, 0.27], back: 'far', yaw: 12, pitch: 14, blur: 0.4 },
  { id: 'model', at: [0.25, 1.3, -9.55], to: [-1.5, 1.0, M], fit: [1.5, 2.35], back: 'far', yaw: 16, pitch: 18, blur: 0.3 },
  { id: 'bench', at: [-0.3, 1.35, -9.8], to: [BENCH[0] + 0.1, 0.86, BENCH[2]], fit: [1.4, 1.95], back: 'far', yaw: 18, pitch: 18 },
  // out of the window
  { id: 'ice', at: sea([0, 1.6, 0]), to: sea([0.4, 1.4, -9]), fit: [3, 2], free: true, back: 'west' },
  { id: 'mooring', at: sea([0.2, 1.5, -5.2]), to: sea([0.75, 1.32, -6.6]), fit: [0.8, 1.0], back: 'ice', still: true, yaw: 24, pitch: 20 },
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-1.34, 0.4, -L + 0.2], max: [1.34, 3.2, -0.12], mid: [-0.4, -5] };
void STAND;
