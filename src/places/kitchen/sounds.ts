/** What only the kitchen sounds like: a sea on a chain, copper pans, and a bell that would rather float. */
import { play } from '../../core/audio.ts';

const { tone, hiss, clang } = play;
/** the three sizes of pan: small, middling, big */
const PITCH = [784, 523.25, 329.63];
const glug = (n: number, f = 260, vol = 0.1, gap = 0.09) => { for (let i = 0; i < n; i++) { const a = f * (0.8 + Math.random() * 0.7); tone({ f: a, to: a * 1.7, len: 0.07, vol, t: i * gap + Math.random() * 0.03, wet: 0.4, at: 0.01 }); } };
export const noise = {
  pan: (size: number, vol = 1) => { const f = PITCH[size]; for (const [m, v, l] of [[1, 1, 2.6], [2.02, 0.3, 1.8], [2.74, 0.35, 1.2], [4.1, 0.16, 0.7], [6.3, 0.07, 0.35]]) tone({ f: f * m, vol: 0.13 * v * vol, len: l * (0.7 + size * 0.25), wet: 0.6 }); hiss({ f: 2600 - size * 600, q: 2, len: 0.03, vol: 0.12 * vol }); },
  tide: (up: boolean, len: number) => { hiss({ f: up ? 260 : 620, to: up ? 700 : 220, q: 0.7, len: len + 0.35, vol: 0.34, at: len * 0.4, wet: 0.4 }); hiss({ f: 1900, to: up ? 2600 : 1200, q: 0.6, len: len + 0.2, vol: 0.05, at: len * 0.4 }); glug(3, up ? 210 : 150, 0.05, len / 4); },
  chain: () => { for (let i = 0; i < 7; i++) { hiss({ f: 3200 + (i % 3) * 500, q: 5, len: 0.025, vol: 0.12, t: i * 0.035 }); tone({ f: 1900 + (i % 2) * 260, len: 0.03, vol: 0.02, t: i * 0.035, type: 'triangle' }); } clang(320, 0.05, 0.3, 0.3, 0.26); },
  dock: () => { hiss({ f: 500, q: 2, len: 0.06, vol: 0.22 }); clang(2300, 0.02, 0.25); },
  splash: () => { hiss({ f: 900, to: 380, q: 0.6, len: 0.5, vol: 0.3, at: 0.02, wet: 0.3 }); glug(4, 320, 0.07); },
  glug: () => glug(12, 230, 0.1, 0.11),
  sink: () => { hiss({ f: 500, to: 160, q: 0.8, len: 1.8, vol: 0.22, at: 0.4, wet: 0.5 }); glug(16, 260, 0.08, 0.13); },
  steam: () => { hiss({ f: 5200, to: 2400, q: 0.4, len: 1.8, vol: 0.28, at: 0.03, wet: 0.4 }); hiss({ f: 300, to: 120, q: 0.8, len: 0.8, vol: 0.3 }); },
  bump: () => { clang(196, 0.12, 0.9, 0.4); hiss({ f: 220, q: 1.4, len: 0.12, vol: 0.4 }); },
  tin: () => { clang(1720, 0.03, 0.22); hiss({ f: 2600, q: 3, len: 0.03, vol: 0.14 }); },
  topple: () => { for (let i = 0; i < 4; i++) { hiss({ f: 2400, q: 3, len: 0.025, vol: 0.2 / (i + 1), t: 0.2 + i * 0.07 * (1 - i * 0.14) }); clang(1500, 0.03 / (i + 1), 0.15, 0.2, 0.2 + i * 0.07); } },
  bar: () => { hiss({ f: 700, q: 2, len: 0.35, vol: 0.12, at: 0.1 }); clang(262, 0.12, 0.6, 0.3, 0.42); hiss({ f: 300, q: 1.5, len: 0.1, vol: 0.5, t: 0.42 }); },
  stir: () => { for (let i = 0; i < 6; i++) { hiss({ f: 420, to: 700, q: 1.4, len: 0.4, vol: 0.1, t: i * 0.55, at: 0.15 }); clang(1180 + (i % 3) * 60, 0.02, 0.4, 0.3, i * 0.55 + 0.2); } glug(18, 180, 0.04, 0.17); },
  pour: () => { hiss({ f: 1200, to: 700, q: 1, len: 0.8, vol: 0.12, at: 0.1 }); glug(6, 420, 0.05, 0.1); },
  /** the sea going out for good */
  drain: () => { hiss({ f: 700, to: 150, q: 0.6, len: 7.5, vol: 0.4, at: 1.5, wet: 0.6 }); glug(46, 190, 0.09, 0.14); for (let i = 0; i < 5; i++) tone({ f: 120 + i * 14, to: 260 + i * 40, len: 0.5, vol: 0.09, t: 6.6 + i * 0.32, wet: 0.6, at: 0.08 }); },
};
