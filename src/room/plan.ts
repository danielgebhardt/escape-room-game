/** Where everything stands in the Receiving Room, in metres. y is up; north (the inner door) is -z, east (the window) is +x. */
import type { V3 } from '../gfx/geo.ts';

export const W = 6.4;
export const D = 5.6;
export const H = 3.7;
export const WAINSCOT = 0.96;

/** a wall's own axes: x to the right as you face it, y up, z out into the room */
export const WALLS: Record<'n' | 's' | 'e' | 'w', { at: V3; rot: V3; len: number }> = {
  n: { at: [0, 0, -D / 2], rot: [0, 0, 0], len: W },
  s: { at: [0, 0, D / 2], rot: [0, Math.PI, 0], len: W },
  e: { at: [W / 2, 0, 0], rot: [0, -Math.PI / 2, 0], len: D },
  w: { at: [-W / 2, 0, 0], rot: [0, Math.PI / 2, 0], len: D },
};

export const DOOR = { x: 0.45, w: 1.12, h: 2.36 };
export const FRONT = { x: 0.6, w: 1.06, h: 2.25 };
export const WINDOW = { z: 0, w: 1.7, y0: 0.98, y1: 3.12 };
export const HEARTH = { z: -0.1, w: 1.0, h: 0.86 };
export const DESK: V3 = [-1.75, 0, 2.38];
/** the lamp's flame, the middle of the wire sculpture, and the pearl moth on the west wall */
export const LAMP: V3 = [-1.18, 1.2, 2.2];
export const SCULPT: V3 = [-1.93, 1.24, 2.2];
export const MOTH: V3 = [-W / 2, 1.24 + 0.04 * ((-W / 2 + 1.18) / (-1.93 + 1.18) - 1), 2.2];
export const RECEPTION: V3 = [-0.95, 0, -0.85];
export const BIRD: V3 = [-2.15, 0, -1.32];
export const CABINET: V3 = [2.2, 0, -D / 2];
export const CONSOLE: V3 = [W / 2 - 0.27, 0, 0];
export const HUB: V3 = [0.45, 1.58, 1.25];
