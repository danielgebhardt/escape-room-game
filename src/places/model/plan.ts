/** Where everything in the Model Room stands. The room is round; angles go clockwise from north, as seen from above. The model shows it all once more, a twelfth of the size. */
import * as THREE from 'three';
import type { Bounds, Spot } from '../../game/spots.ts';
import type { V3 } from '../../gfx/geo.ts';
import type { Nook } from '../../puzzles/inch.ts';

/** radius of the room, height of its wall */
export const R = 3.3, H = 2.7;
/** one inch to the foot */
export const S = 1 / 12;
export const rad = (deg: number) => (deg * Math.PI) / 180;
/** a spot at an angle and a distance from the middle */
export const polar = (deg: number, r: number, y = 0): V3 => [Math.sin(rad(deg)) * r, y, -Math.cos(rad(deg)) * r];
/** turns a thing so that its front looks to the middle of the room */
export const inward = (deg: number): V3 => [0, -rad(deg), 0];

/** the ring of stars, and an hour on it */
export const RING = { x: 0, z: 0.7, r: 1.4 };
export const hourAt = (h: number, r = RING.r): V3 => [RING.x + Math.sin(rad(h * 30)) * r, 0, RING.z - Math.cos(rad(h * 30)) * r];

export const TABLE = { x: 0, z: -1.7, r: 0.76, y: 0.62 };
/** the middle of the attic floor in the model on the table */
export const ATTIC: V3 = [0, 1.23, TABLE.z];
/** from a spot in this room to the same spot in the model */
export const down = (p: V3): V3 => [ATTIC[0] + p[0] * S, ATTIC[1] + p[1] * S, ATTIC[2] + p[2] * S];

export const WINDOW = { deg: 0, y: 1.92, r: 0.46 };
export const PORTHOLE = { deg: 100, y: 1.95, r: 0.27 };
export const KEYWALL = { deg: 27, y: 1.72 };
export const HOLE = { deg: 58, w: 0.62, h: 0.74 };
export const SHELF = { deg: 58, y: 2.22, w: 1.25 };
export const DISH: V3 = polar(58, 2.25);
export const BENCH = { deg: 100, r: 2.72 };
export const CUPBOARD = { deg: 266, y: 0.8, w: 0.62, h: 0.66 };
/** the wardrobe before and after */
export const WARDROBE = { from: 266, to: 296, r: 2.9 };
export const LAMP: V3 = [-1.3, 2.12, -0.95];
export const PLAN = { deg: 322, y: 1.6 };
export const DOOR = { deg: 180, w: 1.0, h: 2.15 };
export const TUBE = { deg: 152, y: 1.45 };
export const POST = { deg: 209, y: 1.35 };
/** what of the wall the model leaves out, so that one can see in */
export const CUT: [number, number] = [116, 244];

/** the rooms of the model: the middle of the floor, and how big they are inside */
export interface Box { at: V3; w: number; h: number; d: number }
const Z = TABLE.z + 0.02, D = 0.4, MID = 0.965;
export const ROOMS: Record<Exclude<Nook, 'attic'>, Box> = {
  kitchen: { at: [0, 0.725, Z], w: 0.54, h: 0.205, d: D },
  receiving: { at: [-0.335, MID, Z], w: 0.4, h: 0.225, d: D },
  hall: { at: [0, MID, Z], w: 0.23, h: 0.225, d: D },
  conservatory: { at: [0.335, MID, Z], w: 0.4, h: 0.225, d: D },
};
export const FRONT = Z + D / 2;
/** half the width of the model's body */
export const HALF = 0.55;

/** the middle of the box with the eye, on the workbench */
export const EYEBOX: V3 = (() => { const a = inward(BENCH.deg)[1], o = polar(BENCH.deg, BENCH.r); return [o[0] + 0.42 * Math.cos(a) + 0.1 * Math.sin(a), 0.93, o[2] - 0.42 * Math.sin(a) + 0.1 * Math.cos(a)]; })();
const near = (deg: number, r: number, y: number): V3 => polar(deg, r, y);
export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: [0, 1.6, 0.78], to: [0, 1.28, TABLE.z], fit: [3.6, 2.6], free: true },
  { id: 'table', at: [0, 1.36, -0.12], to: [0, 1.06, -1.6], fit: [1.14, 0.96], yaw: 14, pitch: 14, blur: 0.25 },
  { id: 'attic', at: [0, 2.14, -1.0], to: [0, 1.29, -1.67], fit: [0.62, 0.54], low: [0.62, 0.46], yaw: 10, pitch: 12, blur: 0.2 },
  { id: 'kitchen', at: [0, 0.96, -0.85], to: [0, 0.82, -1.6], fit: [0.56, 0.25], back: 'table', yaw: 8, pitch: 8, blur: 0.35 },
  { id: 'receiving', at: [-0.3, 1.16, -0.85], to: [-0.335, 1.07, -1.6], fit: [0.42, 0.26], back: 'table', yaw: 8, pitch: 8, blur: 0.35 },
  { id: 'smallhall', at: [0, 1.14, -0.85], to: [0, 1.07, -1.6], fit: [0.27, 0.26], back: 'table', yaw: 8, pitch: 8, blur: 0.35 },
  { id: 'conservatory', at: [0.3, 1.16, -0.85], to: [0.335, 1.07, -1.6], fit: [0.42, 0.26], back: 'table', yaw: 8, pitch: 8, blur: 0.35 },
  { id: 'west', at: [-0.9, 1.5, 0.42], to: near(278, 3.0, 0.98), fit: [2.5, 2.1], yaw: 26, pitch: 22, blur: 0.4 },
  { id: 'cupboard', at: [-1.95, 1.2, 0.2], to: near(266, 3.3, 0.74), fit: [0.76, 0.62], back: 'west', yaw: 14, pitch: 14 },
  { id: 'gloves', at: [-1.75, 1.45, -0.7], to: near(296, 3.0, 1.12), fit: [1.0, 1.3], back: 'west', yaw: 12, pitch: 14 },
  { id: 'key', at: [0.86, 1.6, -1.35], to: near(27, 3.25, 1.72), fit: [0.8, 1.35], yaw: 20, pitch: 18, blur: 0.4 },
  { id: 'shelf', at: [1.35, 1.72, -0.6], to: near(58, 3.1, 2.34), fit: [1.35, 0.6], yaw: 16, pitch: 16, blur: 0.4 },
  { id: 'inch', at: [0.86, 1.2, -0.32], to: [DISH[0], 0.42, DISH[2]], fit: [1.15, 1.0], yaw: 20, pitch: 18, blur: 0.5 },
  { id: 'bench', at: [1.62, 1.5, 0.3], to: near(100, 2.75, 0.94), fit: [1.4, 0.8], yaw: 28, pitch: 26, blur: 0.4 },
  { id: 'box', at: [1.98, 1.36, 0.8], to: EYEBOX, fit: [0.5, 0.36], back: 'bench', yaw: 10, pitch: 12 },
  { id: 'lamp', at: [-0.55, 1.62, 0.12], to: [LAMP[0], 1.75, LAMP[2]], fit: [0.8, 1.3], yaw: 16, pitch: 16, blur: 0.3 },
  { id: 'plan', at: [-1.35, 1.6, -1.72], to: near(322, 3.25, 1.6), fit: [0.95, 0.75], yaw: 14, pitch: 14 },
  { id: 'door', at: [0, 1.5, 1.55], to: [0, 1.25, 3.25], fit: [1.7, 2.2], yaw: 36, pitch: 22 },
  { id: 'tube', at: [1.05, 1.5, 1.9], to: near(152, 3.2, 1.45), fit: [0.42, 0.42], back: 'door', yaw: 10, pitch: 10 },
  { id: 'post', at: [-1.0, 1.45, 1.85], to: near(209, 3.2, 1.35), fit: [0.5, 0.6], back: 'door', yaw: 10, pitch: 10 },
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-2.4, 0.5, -2.2], max: [2.4, 2.45, 2.4], mid: [0, 0.8] };
export const V = (p: V3) => new THREE.Vector3(...p);
