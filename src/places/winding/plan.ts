/** Where everything stands in the Winding Room, in metres. The great clock is at -z; you come in at +z. */
import type { V3 } from '../../gfx/geo.ts';

/** half the width, half the length, the height of the side walls and of the ridge */
export const W = 2.8, L = 3.2, EAVE = 2.85, RIDGE = 4.95;
export const DIAL = { y: 2.32, r: 1.68 };
export const SPRING: V3 = [0, 1.4, -1.62];
export const RADIUS = 0.6;
/** the windows in the side walls */
export const WIN = { w: 0.78, y0: 0.98, y1: 2.42 };
export const PANES: readonly { side: -1 | 1; z: number }[] = [{ side: -1, z: -2.25 }, { side: -1, z: 0.85 }, { side: 1, z: -2.25 }, { side: 1, z: 0.85 }];
export const DESK: V3 = [-2.38, 0, -0.72];
export const SIGNER: V3 = [2.38, 0, -0.72];
export const LECTERN: V3 = [1.55, 0, 1.55];
export const TUBE: V3 = [-W, 0.98, 2.15];
export const DOOR = { x: -1.05, w: 0.86, h: 2.08 };
export const CLOCKS: V3 = [0.95, 1.72, L];
export const CHAIR: V3 = [2.25, 0, 0.72];

/** the page: its width, the part above the lines, and the height of a line */
export const PAGE = { w: 0.44, head: 0.085, line: 0.046, y: 1.5, z: 0.16 };
