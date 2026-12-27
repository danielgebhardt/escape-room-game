/** The places you can stand (or lean in) and what you see from there. */
import * as THREE from 'three';
import type { V3 } from '../gfx/geo.ts';
import { BIRD, CABINET, HUB, MOTH, RECEPTION } from '../room/plan.ts';

export interface Spot {
  id: string;
  /** you stand here and may look all around, as in the middle of a room */
  free?: boolean;
  at: V3;
  to: V3;
  /** how much must be in view at `to`, in metres, whatever the shape of the screen */
  fit: [number, number];
  /** the same on a phone held sideways, for close work: nearer, and the rest by looking up or down */
  low?: [number, number];
  /** where stepping back leads; the middle of the room if left out */
  back?: string;
  /** how far you can look aside and up or down, in degrees */
  yaw?: number;
  pitch?: number;
  /** no turning round here, even in a room where you can everywhere else */
  still?: boolean;
  /** strength of the lens blur */
  blur?: number;
}
/** a point given from a piece of furniture's own middle, turned with it */
const from = (o: V3, turn: number, p: V3): V3 => { const c = Math.cos(turn), s = Math.sin(turn); return [o[0] + p[0] * c + p[2] * s, o[1] + p[1], o[2] - p[0] * s + p[2] * c]; };
const REC = 0.34, BRD = 0.62;

export const SPOTS: Record<string, Spot> = Object.fromEntries(([
  { id: 'hub', at: HUB, to: [0.45, 1.45, -2.8], fit: [3.6, 2.6], free: true },
  // by the front door
  { id: 'coat', at: [1.62, 1.5, 1.35], to: [2.12, 1.3, 2.78], fit: [0.95, 1.15], yaw: 26, pitch: 24 },
  { id: 'front', at: [0.35, 1.5, 0.3], to: [0.5, 1.02, 2.8], fit: [1.7, 2.2], yaw: 34, pitch: 24 },
  // the desk corner
  { id: 'desk', at: [-1.35, 1.72, 0.95], to: [-1.6, 0.98, 2.24], fit: [1.35, 0.8], yaw: 40, pitch: 24 },
  { id: 'moth', at: [-1.42, 1.52, 1.0], to: [-2.62, 1.22, 2.24], fit: [1.5, 0.95], back: 'desk', yaw: 14, pitch: 12, blur: 0.25 },
  { id: 'niche', at: [-2.35, 1.38, 2.02], to: MOTH, fit: [0.72, 0.72], back: 'desk', yaw: 8, pitch: 8 },
  // the hearth
  { id: 'hearth', at: [-0.95, 1.3, -0.1], to: [-2.9, 0.82, -0.1], fit: [2.0, 1.4], yaw: 24, pitch: 26 },
  { id: 'painting', at: [-1.2, 2.08, -0.1], to: [-2.9, 2.1, -0.1], fit: [1.72, 1.22], back: 'hearth', yaw: 10, pitch: 8, blur: 0.3 },
  { id: 'canvas', at: [-1.9, 1.98, -0.07], to: [-2.88, 1.93, -0.07], fit: [0.98, 0.44], back: 'painting', yaw: 10, pitch: 10, blur: 0.2 },
  { id: 'shelf', at: [-1.6, 1.62, -2.2], to: [-3.0, 1.42, -1.9], fit: [1.1, 0.8], yaw: 30, pitch: 34 },
  // the table by the window
  { id: 'table', at: [1.55, 1.42, 0.0], to: [2.93, 1.1, 0.0], fit: [1.72, 0.66], yaw: 22, pitch: 18 },
  { id: 'clock', at: [2.28, 1.12, 0.2], to: [2.95, 1.05, 0.2], fit: [0.34, 0.36], back: 'table', yaw: 6, pitch: 6 },
  { id: 'candles', at: [2.12, 1.3, -0.22], to: [2.93, 1.16, -0.22], fit: [0.5, 0.42], back: 'table', yaw: 8, pitch: 8 },
  { id: 'window', at: [1.5, 1.7, 0.0], to: [3.2, 1.95, 0.0], fit: [1.8, 1.7], yaw: 24, pitch: 20 },
  // the bird
  { id: 'bird', at: from(BIRD, BRD, [0, 1.4, 1.0]), to: from(BIRD, BRD, [0, 1.015, 0.02]), fit: [0.68, 0.6], yaw: 14, pitch: 14 },
  // the Receptionist
  { id: 'reception', at: from(RECEPTION, REC, [0, 1.36, 1.5]), to: from(RECEPTION, REC, [0, 0.95, 0.15]), fit: [0.8, 1.22], yaw: 20, pitch: 22 },
  { id: 'gears', at: from(RECEPTION, REC, [0, 1.42, 0.98]), to: from(RECEPTION, REC, [0, 0.83, 0.2]), fit: [0.58, 0.76], low: [0.58, 0.66], back: 'reception', yaw: 6, pitch: 12, blur: 0.35 },
  { id: 'till', at: from(RECEPTION, REC, [0, 1.16, 0.95]), to: from(RECEPTION, REC, [0, 0.38, 0.26]), fit: [0.6, 0.45], back: 'reception', yaw: 8, pitch: 8 },
  // the glass cabinet
  { id: 'cabinet', at: [2.02, 1.55, -0.75], to: [2.2, 1.5, -2.45], fit: [1.5, 1.5], yaw: 18, pitch: 20 },
  { id: 'scale', at: [2.2, 1.47, -1.18], to: [2.2, 1.27, -2.54], fit: [1.24, 0.78], low: [1.24, 0.66], back: 'cabinet', yaw: 8, pitch: 12, blur: 0.4 },
  { id: 'pointer', at: [2.2, 1.34, -1.6], to: [2.2, 1.14, -2.54], fit: [0.58, 0.64], back: 'scale', yaw: 8, pitch: 10, blur: 0.3 },
  { id: 'dial', at: [2.2, 1.37, -1.9], to: [2.2, 1.34, -2.54], fit: [0.32, 0.24], back: 'scale', yaw: 6, pitch: 8, blur: 0.2 },
  { id: 'pan', at: [2.4, 1.31, -1.9], to: [2.4, 1.125, -2.53], fit: [0.2, 0.25], back: 'scale', yaw: 6, pitch: 8, blur: 0.2 },
  // the inner door
  { id: 'door', at: [0.52, 1.5, -0.75], to: [0.45, 1.36, -2.8], fit: [2.1, 1.75], yaw: 26, pitch: 24 },
  { id: 'hall', at: [0.45, 1.5, -1.75], to: [0.45, 1.42, -8], fit: [2.6, 6.2], back: 'door', yaw: 16, pitch: 10, blur: 0.15 },
  { id: 'lock', at: [0.78, 1.18, -2.1], to: [0.92, 1.05, -2.8], fit: [0.36, 0.42], back: 'door', yaw: 8, pitch: 8 },
  { id: 'tube', at: [1.3, 1.5, -1.95], to: [1.36, 1.44, -2.75], fit: [0.4, 0.4], back: 'door', yaw: 10, pitch: 10 },
] as Spot[]).map((s) => [s.id, s]));
void CABINET;

const V = (v: V3) => new THREE.Vector3(...v);
export interface Pose { pos: THREE.Vector3; yaw: number; pitch: number; fov: number; focus: number }
/** how far the eye may go, and the open middle that a walk bends towards */
export interface Bounds { min: V3; max: V3; mid: [number, number] }
export const BOUNDS: Bounds = { min: [-2.95, 0.45, -2.55], max: [2.95, 3.2, 2.5], mid: [0.4, 0.3] };
const AX = ['x', 'y', 'z'] as const;
const MAXFOV = 66;
/** the lens for looking about a room */
export const openFov = (aspect: number) => (aspect < 0.8 ? 74 : aspect < 1.3 ? 66 : 58);
/** a phone held sideways: hardly any height, and what you carry stands at the right edge */
const sideways = (aspect: number) => aspect > 1 && typeof innerHeight === 'number' && innerHeight < 500;
/** how much of the height the buttons leave free: on a short screen held upright they take a bigger part of it */
const free = (aspect: number) => sideways(aspect) ? 0.95 : aspect < 1 && typeof innerHeight === 'number' ? Math.min(0.84, 1 - 150 / innerHeight) : 0.84;
/** Where the eye goes for a spot, on a screen of this shape; `used` = how much of the height is free. */
export function pose(s: Spot, aspect: number, box: Bounds = BOUNDS, used = free(aspect)): Pose {
  const lying = sideways(aspect), fit = (lying && s.low) || s.fit;
  const at = V(s.at), to = V(s.to), dir = to.clone().sub(at);
  let d = dir.length();
  dir.divideScalar(d);
  const pitch = Math.asin(dir.y), yaw = Math.atan2(-dir.x, -dir.z);
  if (s.free) return { pos: at, yaw, pitch, fov: openFov(aspect), focus: 3 };
  const half = Math.max(fit[1] / used, fit[0] / aspect / 0.95) / 2;
  let fov = (Math.atan(half / d) * 360) / Math.PI;
  if (fov > MAXFOV) {
    // step back, as far as the walls allow
    const want = half / Math.tan((MAXFOV * Math.PI) / 360);
    let room = 9;
    AX.forEach((k, i) => { const v = -dir[k]; if (Math.abs(v) > 1e-4) room = Math.min(room, ((v > 0 ? box.max[i] : box.min[i]) - at[k]) / v); });
    d += Math.min(want - d, Math.max(0, room));
    at.copy(to).addScaledVector(dir, -d);
    fov = Math.min(92, (Math.atan(half / d) * 360) / Math.PI);
  }
  fov = Math.max(20, fov);
  // the things you carry lie along the foot of the screen, so what matters stands a little higher
  return { pos: at, yaw, pitch: pitch - Math.atan((lying ? 0.02 : 0.09) * Math.tan((fov * Math.PI) / 360)), fov, focus: d };
}
