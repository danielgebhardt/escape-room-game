/** Where you can stand in the Winding Room. */
import type { Bounds, Spot } from '../../game/spots.ts';
import type { V3 } from '../../gfx/geo.ts';
import { CHAIR, CLOCKS, DESK, DOOR, L, LECTERN, PAGE, PANES, SIGNER, SPRING, TUBE, W } from './plan.ts';
import { TOP } from './desk.ts';

/** a point of the desk or the machine, in the room */
export const onDesk = ([x, y, z]: V3): V3 => [DESK[0] + z, y, DESK[2] - x];
export const onSigner = ([x, y, z]: V3): V3 => [SIGNER[0] - z, y, SIGNER[2] + x];
const px = DESK[0] + PAGE.z, sx = SIGNER[0];
export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: [0, 1.58, 2.2], to: [0, 1.72, -3], fit: [3.6, 2.8], free: true },
  { id: 'spring', at: [0.12, 1.5, 0.35], to: [0, 1.42, SPRING[2]], fit: [1.5, 1.75], yaw: 26, pitch: 20 },
  { id: 'shaft', at: [0.06, 1.46, -0.78], to: [0, 1.4, SPRING[2] + 0.19], fit: [0.34, 0.34], back: 'spring', yaw: 10, pitch: 10, blur: 0.3 },
  { id: 'desk', at: [-1.0, 1.5, DESK[2] + 0.05], to: [DESK[0], 1.08, DESK[2]], fit: [1.45, 0.95], yaw: 20, pitch: 20 },
  { id: 'page', at: [px + 0.72, 1.24, DESK[2]], to: [px, 1.155, DESK[2]], fit: [0.47, 0.76], back: 'desk', yaw: 6, pitch: 14, blur: 0.2 },
  { id: 'spoon', at: [DESK[0] + 0.66, 1.2, DESK[2] - 0.42], to: onDesk([0.52, TOP + 0.08, 0.14]), fit: [0.36, 0.28], back: 'desk', yaw: 10, pitch: 12, blur: 0.4 },
  { id: 'signer', at: [sx - 1.45, 1.42, SIGNER[2]], to: [sx, 1.36, SIGNER[2]], fit: [1.02, 1.24], yaw: 14, pitch: 18, blur: 0.15 },
  { id: 'plate', at: [sx - 0.95, 1.6, SIGNER[2]], to: [sx, 1.655, SIGNER[2]], fit: [0.35, 0.56], back: 'signer', yaw: 8, pitch: 10, blur: 0.15 },
  { id: 'tube', at: [TUBE[0] + 1.0, 1.4, TUBE[2] - 0.12], to: [TUBE[0] + 0.14, TUBE[1] + 0.02, TUBE[2]], fit: [0.56, 0.62], yaw: 16, pitch: 30 },
  { id: 'ledger', at: [LECTERN[0] - 0.62, 1.56, LECTERN[2] + 0.2], to: [LECTERN[0], 1.05, LECTERN[2]], fit: [0.66, 0.5], yaw: 12, pitch: 14, blur: 0.2 },
  { id: 'clocks', at: [CLOCKS[0] - 0.1, 1.62, L - 1.7], to: [CLOCKS[0], CLOCKS[1] + 0.04, L - 0.15], fit: [1.66, 0.6], yaw: 18, pitch: 16 },
  { id: 'plan', at: [0.0, 1.55, L - 1.5], to: [0.05, 1.5, L], fit: [0.62, 0.86], yaw: 16, pitch: 16 },
  { id: 'hook', at: [DOOR.x - 0.2, 1.56, L - 1.3], to: [DOOR.x - DOOR.w / 2 - 0.3, 1.5, L], fit: [0.5, 0.5], yaw: 18, pitch: 18 },
  { id: 'chair', at: [0.95, 1.5, 0.5], to: [CHAIR[0], 0.85, CHAIR[2]], fit: [1.1, 1.3], yaw: 22, pitch: 22 },
  { id: 'jar', at: [W - 0.95, 1.35, 1.95], to: [W - 0.13, 0.96, 1.95], fit: [0.6, 0.36], yaw: 14, pitch: 14 },
  ...PANES.map((p, i) => ({ id: `view${i}`, at: [p.side * 1.3, 1.6, p.z + (p.z < 0 ? 0.35 : -0.15)] as V3, to: [p.side * W, 1.66, p.z] as V3, fit: [0.86, 1.5] as [number, number], yaw: 24, pitch: 18, blur: 0.2 })),
  { id: 'clock', at: [0, 1.7, -0.2], to: [0, 2.3, -L], fit: [3.3, 3.2], yaw: 18, pitch: 16 },
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-2.5, 0.4, -2.9], max: [2.5, 3.2, 3.05], mid: [0, 0.4] };
