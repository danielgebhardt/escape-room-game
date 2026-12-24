/** Sounds that only this room has. */
import { clang, hiss, tone } from '../../core/audio.ts';

export const snd = {
  /** water from a can, or into one */
  pour: (len = 1.3) => { hiss({ f: 700, to: 1500, q: 1.1, len, vol: 0.2, at: 0.12 }); for (let i = 0; i < len * 16; i++) tone({ f: 420 + Math.random() * 700, to: 900 + Math.random() * 700, len: 0.05, vol: 0.022, t: i * 0.06 + Math.random() * 0.03 }); },
  /** water on something hot */
  sizzle: () => { hiss({ f: 5200, to: 2600, q: 0.5, len: 1.7, vol: 0.22, at: 0.05 }); hiss({ f: 900, q: 0.8, len: 0.5, vol: 0.14, at: 0.04 }); },
  /** a door between two winters */
  chime: (y: number) => { [[523.25, 659.25, 783.99], [440, 523.25, 698.46], [392, 587.33, 880], [349.23, 440, 523.25]][y].forEach((f, i) => { tone({ f, vol: 0.05, len: 2.6, t: i * 0.09, wet: 1, at: 0.02 }); tone({ f: f * 2.76, vol: 0.01, len: 0.9, t: i * 0.09, wet: 1 }); }); hiss({ f: 500, to: 2200, q: 0.6, len: 0.9, vol: 0.07, at: 0.3, wet: 0.6 }); },
  /** four doors waking up, one after another */
  wake: () => { [523.25, 440, 392, 349.23].forEach((f, i) => { tone({ f, vol: 0.06, len: 2.4, t: 0.2 + i * 0.32, wet: 1, at: 0.02 }); tone({ f: f * 2, vol: 0.02, len: 1.6, t: 0.2 + i * 0.32, wet: 1 }); }); },
  dig: () => { for (let i = 0; i < 4; i++) hiss({ f: 320 + i * 60, q: 0.9, len: 0.16, vol: 0.2, at: 0.03, t: i * 0.17 }); },
  squash: () => { hiss({ f: 260, q: 1.2, len: 0.2, vol: 0.22, at: 0.04 }); tone({ f: 150, to: 95, len: 0.16, vol: 0.05, t: 0.04 }); },
  iron: () => { clang(196, 0.13, 1.5, 0.5); clang(311, 0.05, 1, 0.5, 0.05); hiss({ f: 400, q: 1, len: 0.14, vol: 0.3 }); },
  chain: () => { for (let i = 0; i < 9; i++) clang(1100 + Math.random() * 900, 0.022, 0.14, 0.3, i * 0.055 + Math.random() * 0.03); },
  cap: (on: boolean) => { hiss({ f: on ? 2400 : 3200, q: 3, len: 0.03, vol: 0.14 }); clang(on ? 1320 : 1760, 0.03, 0.4, 0.4); },
  climb: () => { for (let i = 0; i < 6; i++) { hiss({ f: 380 + (i % 2) * 90, q: 1.2, len: 0.12, vol: 0.17, t: i * 0.24 }); hiss({ f: 4200, q: 0.8, len: 0.2, vol: 0.035, t: i * 0.24 + 0.05, at: 0.05 }); } },
  bolts: (n: number) => { for (let i = 0; i < n; i++) { hiss({ f: 700, q: 2, len: 0.06, vol: 0.28, t: i * 0.2 }); clang(330 + i * 60, 0.06, 0.4, 0.4, i * 0.2); } },
  /** right over your head */
  strike: () => { hiss({ f: 3800, to: 180, q: 0.3, len: 0.9, vol: 0.9, at: 0.002, wet: 0.5 }); hiss({ f: 110, to: 38, type: 'lowpass', len: 5, vol: 1, at: 0.02, wet: 0.6 }); for (let i = 0; i < 12; i++) hiss({ f: 6000 - i * 300, q: 2, len: 0.03, vol: 0.2 * (1 - i / 14), t: 0.03 + i * 0.05 + Math.random() * 0.03 }); tone({ f: 60, to: 34, len: 2.4, vol: 0.3, at: 0.01 }); },
  /** the flower opening */
  bloom: () => { [261.63, 329.63, 392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => { tone({ f, vol: 0.055, len: 5 - i * 0.3, t: i * 0.42, wet: 1, at: 0.12 }); tone({ f: f * 2.003, vol: 0.016, len: 3.6, t: i * 0.42 + 0.05, wet: 1, at: 0.1 }); }); hiss({ f: 1800, to: 5200, q: 0.7, len: 3.2, vol: 0.03, at: 1.4, wet: 0.7 }); },
};
