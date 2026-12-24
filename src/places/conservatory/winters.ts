/** How the room looks and sounds in each of its winters: light, sky, glass, and how far it has gone to ruin. */
import type { V3 } from '../../gfx/geo.ts';
import type { Year } from '../../puzzles/winters.ts';
import type { Age } from './aging.ts';
import type { GlassLook, Sky } from './sky.ts';

export interface Look {
  sky: Sky; moonAt: V3; glass: GlassLook; amb: number; shine: number; age: Age;
  /** the one light with shadows: color, strength, where from, what at */
  sun: { color: number; power: number; at: V3; to: V3; angle: number };
  soft: { sky: number; ground: number; power: number };
  /** the four small lights: at the lamps in the first winter, by the doors later on */
  lamps: number; env: number; exposure: number; bloom: number;
  /** what a door to it glows with */
  tint: number;
  sound: { rain: number; patter: number; wind: number; water: number };
}
export const LOOKS: Record<Year, Look> = {
  // dusk, lamps lit, everything in its place
  0: {
    sky: { top: 0x2a3566, low: 0xe09a78, ground: 0x4a3c3a, moon: 0, stars: 0.5, snow: 0, rain: 0, cloud: 0.35, power: 0.42 }, moonAt: [1, 0.5, 0],
    glass: { frost: 0.12, grime: 0, snow: 0, wet: 0, mist: 0.35, light: 0.5 }, amb: 0xffc890, shine: 0x9a86b0, age: { rust: 0, dust: 0, snow: 0, wet: 0, moss: 0 },
    sun: { color: 0xffcf98, power: 54, at: [1.1, 5.1, 1.5], to: [0, 0, 0.1], angle: 0.92 }, soft: { sky: 0x8a86b8, ground: 0x7a5236, power: 0.55 }, lamps: 6.5, env: 1, exposure: 1.35, bloom: 0.6, tint: 0xffb060,
    sound: { rain: 0, patter: 0, wind: 0.015, water: 0.05 },
  },
  // a clear cold night with a moon
  1: {
    sky: { top: 0x0a1430, low: 0x2c4468, ground: 0x2a3648, moon: 1, stars: 1, snow: 0, rain: 0, cloud: 0.1, power: 0.75 }, moonAt: [-6, 9, -4.5],
    glass: { frost: 0.35, grime: 0.25, snow: 0, wet: 0, mist: 0.1, light: 0.4 }, amb: 0x7fa0d0, shine: 0x8aa8d8, age: { rust: 0.26, dust: 0.5, snow: 0, wet: 0, moss: 0.1 },
    sun: { color: 0xa9c4ff, power: 900, at: [-5.6, 9.2, -3.2], to: [0, 0.4, 0.4], angle: 0.42 }, soft: { sky: 0x5a78b0, ground: 0x2c3444, power: 0.95 }, lamps: 1.0, env: 1, exposure: 1.6, bloom: 0.5, tint: 0x6a96e0,
    sound: { rain: 0, patter: 0, wind: 0.05, water: 0 },
  },
  // white day, deep frost
  2: {
    sky: { top: 0xb4c4d4, low: 0xe4ecf2, ground: 0xe6edf4, moon: 0, stars: 0, snow: 1, rain: 0, cloud: 0.35, power: 0.7 }, moonAt: [0, 1, 0],
    glass: { frost: 1, grime: 0.4, snow: 1, wet: 0, mist: 0.1, light: 0.85 }, amb: 0xd4e4f4, shine: 0xffffff, age: { rust: 0.55, dust: 0.5, snow: 0.85, wet: 0, moss: 0.15 },
    sun: { color: 0xf4f6ff, power: 520, at: [4.2, 10, 3.6], to: [0, 0.3, 0], angle: 0.42 }, soft: { sky: 0xd6e4f4, ground: 0x98a6b8, power: 0.7 }, lamps: 0.6, env: 0.85, exposure: 0.84, bloom: 0.45, tint: 0xd4e8ff,
    sound: { rain: 0, patter: 0, wind: 0.12, water: 0 },
  },
  // tonight: the storm
  3: {
    sky: { top: 0x14242a, low: 0x35545a, ground: 0x1c2824, moon: 0.25, stars: 0, snow: 0, rain: 1, cloud: 0.95, power: 0.8 }, moonAt: [5, 8, -7],
    glass: { frost: 0.08, grime: 0.9, snow: 0, wet: 1, mist: 0.15, light: 0.32 }, amb: 0x7fa09a, shine: 0x9ac0c0, age: { rust: 0.8, dust: 0.45, snow: 0, wet: 1, moss: 0.75 },
    sun: { color: 0xa8ccd0, power: 1000, at: [4.2, 9.6, -4.6], to: [0, 0.4, 0.3], angle: 0.42 }, soft: { sky: 0x5a8084, ground: 0x34402f, power: 1.7 }, lamps: 1.8, env: 1.2, exposure: 1.95, bloom: 0.6, tint: 0x5fb0a0,
    sound: { rain: 0.012, patter: 0.05, wind: 0.1, water: 0.03 },
  },
};
