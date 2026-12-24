/** Where everything stands in the Hall of Other Weather, in metres. The door you came in by is at z = 0; the hall runs north, towards -z. */
import type { V3 } from '../../gfx/geo.ts';
import type { Weather } from '../../puzzles/weather.ts';

export const W = 3.0;
export const L = 13;
export const H = 3.5;
export const WAINSCOT = 1.0;
export const WIN = { w: 1.3, y0: 0.98, y1: 2.84 };
/** the side (-1 west, 1 east) and the middle of each window; the last two hang empty until a pane is put in */
export const WINDOWS: { side: -1 | 1; z: number; w: Weather | null }[] = [
  { side: -1, z: -2.3, w: 'rain' }, { side: 1, z: -2.3, w: 'gale' }, { side: -1, z: -5.6, w: 'snow' }, { side: 1, z: -5.6, w: 'noon' }, { side: -1, z: -8.9, w: null }, { side: 1, z: -8.9, w: null },
];
export const DOORS = { kitchen: { side: -1, z: -3.95, w: 0.86, h: 1.82 }, conservatory: { side: 1, z: -3.95, w: 0.98, h: 2.3 }, model: { side: -1, z: -10.22, w: 0.84, h: 2.05 } } as const;
/** the arch with its low top, and the gate that is open above */
export const ARCH = { z: -7.22, deep: 0.34, w: 2.3, h: 2.42 };
export const GATE = { z: -10.98, h: 2.2 };
export const CORDS: V3 = [0, 0, -2.05];
/** where the balloon can be: its cradle, under the arch's lintel, at the gate, over the landing; the height of its middle, low and high */
export const COURSE = [-3.95, -6.82, -10.73, -12.15];
export const COURSEX = 0.27;
export const LOW = 1.5, HIGH = 2.94;
/** where the reel stands, and the stand with the key on the landing */
export const REEL: V3 = [COURSEX, 0, COURSE[0]];
export const STAND: V3 = [COURSEX, 0, COURSE[3]];
/** by the door you came in by: the bracket for flames (west), the key case (east), the barometer and the pneumatic tube (south) */
export const BRACKET: V3 = [-1.5, 1.42, -0.8];
export const CASE: V3 = [1.5, 1.5, -0.8];
export const GLASS: V3 = [-1.12, 1.55, 0];
export const PIPE: V3 = [1.12, 1.3, 0];
export const SAMPLER: V3 = [1.5, 1.52, -3.22];
export const BENCH: V3 = [1.28, 0, -10.22];
export const POT: V3 = [1.2, 0, -3.22];
export const HUB: V3 = [0, 1.58, -0.42];
/** the ice outside the window lies far below everything, where nothing shines on it but its own moon */
export const SEA: V3 = [0, -60, 0];
