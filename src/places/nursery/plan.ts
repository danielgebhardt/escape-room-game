/** Where everything stands in the nursery, in metres. You come up the stairs at z = 0; the room runs north under the roof, towards -z. */
import type { V3 } from '../../gfx/geo.ts';

/** half the width, the length, how high the side walls are, and the ridge */
export const HALF = 2.2, L = 6.4, KNEE = 1.15, RIDGE = 3.0;
export const SLOPE = Math.atan2(RIDGE - KNEE, HALF);
/** the height of the roof over a spot */
export const roof = (x: number) => RIDGE - (Math.abs(x) * (RIDGE - KNEE)) / HALF;
/** things against the west wall look east (turned a quarter), things on the east side look west */
export const WEST = Math.PI / 2, EAST = -Math.PI / 2;
/** a point given from a piece of furniture's own middle, turned with it */
export const from = (o: V3, turn: number, p: V3): V3 => { const c = Math.cos(turn), s = Math.sin(turn); return [o[0] + p[0] * c + p[2] * s, o[1] + p[1], o[2] - p[0] * s + p[2] * c]; };

export const HUB: V3 = [0.12, 1.55, -1.75];
export const STAIRS = { x: -0.5, w: 0.9, h: 2.0 };
export const MAIL: V3 = [0.95, 1.12, 0];
export const STOVE: V3 = [-1.62, 0, -0.72];
export const BOOKS: V3 = [-1.9, 0, -1.72];
export const CASE: V3 = [-2.0, 0.14, -3.3];
/** the little doors of the case: how far apart, and how big */
export const CELL = { w: 0.225, h: 0.36, ledge: 0.074 };
export const STAND: V3 = [-1.42, 0, -5.55];
/** her counter: its middle at the front edge of the top */
export const COUNTER: V3 = [-0.2, 0, -4.6];
export const TOP = 0.78, STEP = 0.4;
/** the three stands for toys, from the counter's middle */
export const PEGS = [-0.245, 0, 0.245];
export const PEGZ = 0.13;
export const SHE: V3 = [-0.2, 0, -5.08];
export const ROUND: V3 = [-0.2, 2.02, -L];
export const ROUNDR = 0.46;
export const DOOR = { x: 1.12, w: 0.62, h: 1.66 };
export const TABLE: V3 = [1.42, 0, -3.35];
export const TABLEH = 0.72;
export const CRADLE: V3 = [1.5, 0, -1.95];
export const HORSE: V3 = [1.45, 0, -0.72];
export const MIRROR: V3 = [1.62, 0, -4.75];
export const KITE: V3 = [2.02, 0, -4.08];
export const MOON: V3 = [0.62, 2.1, -3.0];
export const SKETCH: V3 = [1.62, 1.58, -2.62];
