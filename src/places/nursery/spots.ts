/** Where you can stand in the nursery. */
import type { Bounds, Spot } from '../../game/spots.ts';
import type { V3 } from '../../gfx/geo.ts';
import { COLS } from '../../puzzles/cabinet.ts';
import { BOOKS, CASE, CELL, COUNTER, CRADLE, DOOR, EAST, from, HORSE, HUB, KITE, L, MAIL, MIRROR, MOON, ROUND, SHE, SKETCH, STAND, STOVE, TABLE, TOP, WEST } from './plan.ts';

/** the middle of a little door of the case, from the case's own middle */
export const cell = (i: number): V3 => [((i % COLS) - (COLS - 1) / 2) * CELL.w, (2 - Math.floor(i / COLS)) * CELL.h, 0];
export const cellSpot = (i: number) => `cell${i}`;
const CX = COUNTER[0], CZ = COUNTER[2];
export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: HUB, to: [-0.12, 1.36, -5], fit: [3, 2.6], free: true },
  // her counter
  { id: 'counter', at: [CX + 0.05, 1.42, CZ + 1.5], to: [CX, 0.9, CZ], fit: [0.94, 1.08], yaw: 22, pitch: 20, blur: 0.2 },
  { id: 'toys', at: [CX, 1.02, CZ + 1.18], to: [CX, 0.575, CZ + 0.13], fit: [0.74, 0.7], back: 'counter', yaw: 10, pitch: 24, blur: 0.2 },
  { id: 'nape', at: [SHE[0] + 0.42, 1.42, SHE[2] - 0.86], to: [SHE[0], 1.12, SHE[2]], fit: [0.52, 0.6], back: 'counter', yaw: 14, pitch: 14, blur: 0.4 },
  { id: 'chest', at: [CX + 0.02, 1.16, CZ + 0.32], to: [SHE[0], 0.96, SHE[2] + 0.13], fit: [0.27, 0.26], back: 'counter', yaw: 8, pitch: 10, blur: 0.4 },
  { id: 'tag', at: [CX + 0.02, 1.2, CZ + 0.2], to: [SHE[0] + 0.02, 1.06, SHE[2] + 0.14], fit: [0.2, 0.16], back: 'counter', yaw: 8, pitch: 10, blur: 0.4 },
  { id: 'hand', at: [CX + 0.1, 1.28, CZ + 0.42], to: [CX + 0.12, TOP + 0.05, CZ - 0.14], fit: [0.4, 0.38], back: 'counter', yaw: 10, pitch: 14, blur: 0.3 },
  // the case of toys, and every little door in it
  { id: 'case', at: from(CASE, WEST, [0, 0.86, 1.62]), to: from(CASE, WEST, [0, 0.55, 0.1]), fit: [1.46, 1.24], yaw: 22, pitch: 16, blur: 0.15 },
  ...Array.from({ length: 18 }, (_, i) => { const [x, y] = cell(i); return { id: cellSpot(i), at: from(CASE, WEST, [x * 0.94, y + 0.24, 0.78]), to: from(CASE, WEST, [x, y + 0.155, 0.12]), fit: [0.25, 0.37] as [number, number], back: 'case', yaw: 12, pitch: 10, blur: 0.4 }; }),
  { id: 'ledgers', at: [-1.12, 1.3, -1.62], to: [BOOKS[0], 0.52, BOOKS[2]], fit: [0.66, 0.46], yaw: 18, pitch: 16, blur: 0.4 },
  { id: 'stove', at: [-0.62, 1.32, -1.0], to: [STOVE[0], 0.6, STOVE[2]], fit: [0.8, 1.0], yaw: 20, pitch: 24 },
  // the drum
  { id: 'drum', at: from(TABLE, EAST, [0, 1.42, 1.06]), to: from(TABLE, EAST, [0, 0.985, 0.06]), fit: [0.53, 0.62], yaw: 12, pitch: 16, blur: 0.25 },
  { id: 'slit', at: from(TABLE, EAST, [0, 1.31, 0.62]), to: from(TABLE, EAST, [0.02, 1.165, -0.17]), fit: [0.32, 0.27], back: 'drum', yaw: 6, pitch: 6, blur: 0.3 },
  // the cradle
  { id: 'cradle', at: from(CRADLE, EAST, [0, 1.34, 0.98]), to: from(CRADLE, EAST, [0, 0.5, 0]), fit: [0.9, 0.62], yaw: 70, pitch: 24, blur: 0.25 },
  // the far end
  { id: 'stand', at: [-0.82, 1.4, -3.95], to: [STAND[0], 0.94, STAND[2]], fit: [0.8, 1.6], yaw: 18, pitch: 24, blur: 0.25 },
  { id: 'window', at: [ROUND[0] + 0.62, 1.6, -5.1], to: [ROUND[0] + 0.05, 1.96, -L], fit: [1.1, 1.05], yaw: 20, pitch: 16, blur: 0.2 },
  { id: 'door', at: [0.72, 1.4, -4.7], to: [DOOR.x, 0.92, -L], fit: [0.85, 1.75], yaw: 18, pitch: 18, blur: 0.2 },
  { id: 'lock', at: [DOOR.x - 0.12, 1.14, -5.62], to: [DOOR.x - 0.16, 0.9, -L], fit: [0.36, 0.4], back: 'door', yaw: 8, pitch: 10, blur: 0.4 },
  { id: 'mirror', at: [0.62, 1.55, -4.62], to: [MIRROR[0], 1.06, MIRROR[2]], fit: [0.66, 0.98], yaw: 12, pitch: 14, blur: 0.12 },
  { id: 'kite', at: [-0.98, 1.36, -4.2], to: [KITE[0], 0.52, KITE[2]], fit: [0.7, 0.9], yaw: 18, pitch: 18 },
  { id: 'horse', at: [0.35, 1.36, -0.95], to: [HORSE[0], 0.5, HORSE[2]], fit: [1.1, 0.95], yaw: 18, pitch: 20 },
  { id: 'sketches', at: [0.62, 1.42, -2.32], to: SKETCH, fit: [0.8, 0.62], yaw: 14, pitch: 14, blur: 0.2 },
  { id: 'moon', at: [0.3, 1.58, -2.05], to: MOON, fit: [0.6, 0.6], yaw: 16, pitch: 14 },
  { id: 'post', at: [0.85, 1.42, -1.12], to: [MAIL[0], MAIL[1] - 0.04, MAIL[2] - 0.1], fit: [0.6, 0.8], yaw: 18, pitch: 26 },
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-1.7, 0.4, -L + 0.25], max: [1.7, 2.5, -0.2], mid: [0.05, -2.9] };
