/** Where everything stands in the kitchen, in metres. y is up; north (the range) is -z, west (the window under the sea) is -x. */
import type { V3 } from '../../gfx/geo.ts';
import type { Bounds, Spot } from '../../game/spots.ts';

export const W = 7.2;
export const D = 6;
/** where the vault begins, and its top */
export const SPRING = 2.6;
export const CROWN = 3.5;
/** a foot of water */
export const FT = 0.3;
/** a wall's own axes: x to the right as you face it, y up, z out into the room */
export const WALLS: Record<'n' | 's' | 'e' | 'w', { at: V3; rot: V3; len: number }> = {
  n: { at: [0, 0, -D / 2], rot: [0, 0, 0], len: W },
  s: { at: [0, 0, D / 2], rot: [0, Math.PI, 0], len: W },
  e: { at: [W / 2, 0, 0], rot: [0, -Math.PI / 2, 0], len: D },
  w: { at: [-W / 2, 0, 0], rot: [0, Math.PI / 2, 0], len: D },
};
/** how high the vault is over a line across the room */
export const vault = (z: number) => SPRING + (CROWN - SPRING) * Math.sqrt(Math.max(0, 1 - (z / (D / 2)) ** 2));

export const RANGE = { x: -1.15, w: 1.36, d: 0.78, top: 0.9 };
export const POT = { home: -2.62, over: -1.3, z: -2.6, r: 0.235, h: 0.4, stand: 0.3, draft: 0.13, rail: 2.93 };
export const HAND: V3 = [-0.12, 1.62, -2.93];
export const BOWL: V3 = [0.16, 1.03, -2.79];
export const RECIPE: V3 = [-2.62, 1.72, -2.985];
export const PANSAT = { x: 0.72, step: 0.32, z: -2.68 };
/** chains that let the sea in and out, by the pans and by the glass case */
export const LARDER = { x: 2.8, y: 0.86, w: 0.7, h: 0.86 };
export const TABLE = { x: 0.5, z: -0.72, w: 3.1, d: 0.92, top: 0.76, step: 0.5 };
/** the place of seat 0 to 11, on the table */
export const seatAt = (i: number): V3 => [TABLE.x + ((i % 6) - 2.5) * TABLE.step, TABLE.top, TABLE.z + (i < 6 ? -1 : 1) * 0.27];
export const HELM: V3 = [-1.95, 1.12, 0.85];
export const WINDOW = { z: 0.25, y: 1.72, r: 0.6 };
export const TUBE = { x: -3.44, z: 1.42, top: 1.42, r: 0.062 };
export const SHAFT = { z: -1.6, w: 0.68, top: 1.95, d: 0.74, floor: -1.35 };
export const CASE = { z: 1.12, w: 2.16, step: 0.33, d: 0.28, y0: 0.14, y1: 2.5 };
export const CUPBOARD = { x: -0.62, y: 1.42, w: 1.04, h: 1.06, d: 0.3 };
export const ICEBOX: V3 = [0.72, 0, 2.72];
export const STAIRS = { x: -2.35, w: 1.1, h: 2.2 };
export const DRAIN = { x: -0.35, z: 0.95, s: 0.56, deep: 0.42 };
export const HUBAT: V3 = [0.35, 1.65, 1.75];

const tall = () => innerWidth < innerHeight;
/** a phone held sideways: the pockets stand along the right edge */
const low = () => !tall() && innerHeight < 500;
/** a view that shows less on a tall screen, where you look about instead */
const two = (s: Omit<Spot, 'fit'>, wide: [number, number], narrow: [number, number], from: { at?: V3; to?: V3 } = {}, side?: { at: V3; to: V3; fit: [number, number] }): Spot => ({ ...s, get at() { return (tall() && from.at) || (low() && side?.at) || s.at; }, get to() { return (tall() && from.to) || (low() && side?.to) || s.to; }, get fit() { return tall() ? narrow : low() && side ? side.fit : wide; } });
export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: HUBAT, to: [-0.2, 1.35, -3], fit: [3.6, 2.6], free: true },
  two({ id: 'helm', at: [-1.95, 1.95, 2.25], to: [-1.75, 0.82, -0.4], yaw: 44, pitch: 32, blur: 0.12 }, [2.6, 1.95], [1.25, 2.3], { to: [-1.9, 0.66, -0.4] }),
  two({ id: 'table', at: [0.5, 2.25, 0.95], to: [0.5, 0.72, -0.68], yaw: 40, pitch: 16, blur: 0.12 }, [3.3, 1.35], [1.75, 1.5], {}, { at: [0.62, 2.3, 1.02], to: [0.62, 0.7, -0.66], fit: [3.65, 1.45] }),
  { id: 'dome', at: [0.5, 1.35, 0.2], to: [0.5, 0.86, -0.72], fit: [0.8, 0.55], back: 'table', yaw: 14, pitch: 12 },
  two({ id: 'range', at: [-1.45, 1.65, -0.35], to: [-1.45, 1.05, -2.65], yaw: 40, pitch: 26, blur: 0.2 }, [3.3, 2.1], [2.2, 2.3], { at: [-1.32, 1.7, -0.35], to: [-1.72, 1.12, -2.65] }),
  { id: 'fire', at: [-1.15, 1.05, -1.4], to: [-1.15, 0.6, -2.4], fit: [1.1, 0.8], back: 'range', yaw: 20, pitch: 24 },
  { id: 'recipe', at: [-2.5, 1.65, -2.1], to: [-2.62, 1.72, -3], fit: [0.62, 0.7], back: 'range', yaw: 16, pitch: 16 },
  two({ id: 'pans', at: [1.85, 2.0, 0.15], to: [1.85, 1.28, -2.75], yaw: 34, pitch: 18, blur: 0.12 }, [3.2, 2.4], [2.75, 2.4], { at: [1.9, 1.95, 0.15], to: [1.9, 1.35, -2.75] }),
  { id: 'larder', at: [2.72, 1.35, -1.55], to: [2.8, 0.98, -3], fit: [0.9, 1.05], back: 'pans', yaw: 16, pitch: 16 },
  { id: 'window', at: [-1.8, 1.65, 0.25], to: [-3.6, 1.68, 0.25], fit: [1.5, 1.4], yaw: 30, pitch: 26 },
  { id: 'tube', at: [-2.5, 1.65, 1.42], to: [-3.5, 1.05, 1.42], fit: [0.8, 1.15], back: 'window', yaw: 20, pitch: 26 },
  { id: 'bell', at: [-1.95, 1.35, -1.55], to: [-3.7, 0.95, -1.6], fit: [1.1, 1.75], yaw: 20, pitch: 24, blur: 0.3 },
  { id: 'shaft', at: [-3.3, 1.75, -1.6], to: [-4.1, -0.65, -1.6], fit: [0.8, 0.95], back: 'bell', yaw: 10, pitch: 24, blur: 0.15 },
  two({ id: 'case', at: [0.95, 1.55, 1.12], to: [3.35, 1.32, 1.12], yaw: 26, pitch: 16, blur: 0.12 }, [2.75, 2.55], [2.95, 2.6], { at: [0.95, 1.9, 1.12] }),
  { id: 'cupboard', at: [-0.62, 1.65, 1.4], to: [-0.62, 1.42, 2.85], fit: [1.5, 1.2], yaw: 24, pitch: 20 },
  { id: 'corner', at: [0.95, 1.35, 1.2], to: [1.0, 0.95, 2.85], fit: [1.5, 1.7], yaw: 24, pitch: 24 },
  { id: 'stairs', at: [-2.0, 1.65, 1.1], to: [-2.35, 1.75, 3.6], fit: [1.4, 2.0], yaw: 20, pitch: 20 },
  { id: 'drain', at: [-0.35, 1.35, 1.75], to: [-0.35, -0.1, 0.95], fit: [0.95, 0.75], yaw: 14, pitch: 14 },
] as Spot[]).map((s) => [s.id, s]));
export const BOUNDS: Bounds = { min: [-3.35, 0.35, -2.7], max: [3.35, 2.9, 2.75], mid: [-0.4, 0.75] };
