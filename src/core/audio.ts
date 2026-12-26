/** Every sound is made here, from noise and sine waves: the storm, the clockwork, the bells, and now and then some music. */
import type { PlaceId } from '../story/book.ts';
import { settings } from './settings.ts';

let ctx: AudioContext | null = null, main: GainNode, fx: GainNode, bed: GainNode, music: GainNode, wet: GainNode, noise: AudioBuffer;
const now = () => ctx!.currentTime;

function hall(c: AudioContext): AudioBuffer {
  const n = Math.floor(c.sampleRate * 2.2), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const t = i / n; l += ((Math.random() * 2 - 1) - l) * (0.55 - t * 0.42); d[i] = l * (1 - t) ** 3.2 * (i < 900 ? i / 900 : 1); } }
  return b;
}
/** with both volumes at nothing, no sound is even worked out */
const silent = () => !settings.sound && !settings.music;
/** Starts the sound; browsers allow it only after a tap. */
export function rouse() {
  // an iPhone says `interrupted` after a call
  if (ctx) { if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden && !silent()) void ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (silent()) return;
  try { ctx = new AC(); } catch { return; }
  const c = ctx, g = (v: number, to: AudioNode) => { const x = c.createGain(); x.gain.value = v; x.connect(to); return x; };
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.connect(c.destination);
  main = g(1, lim); fx = g(1, main); bed = g(1, main); music = g(1, main);
  const rev = c.createConvolver(); rev.buffer = hall(c); rev.connect(g(0.75, main)); wet = g(1, rev);
  noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  volumes(); storm(); void score();
}
export function volumes() {
  if (!ctx) return;
  if (silent()) void ctx.suspend(); else if (!document.hidden && ctx.state !== 'running') void ctx.resume().catch(() => {});
  const s = settings.sound / 10, m = settings.music / 10;
  fx.gain.setTargetAtTime(s * s * 1.1, now(), 0.05); bed.gain.setTargetAtTime(s * s * 0.8, now(), 0.05); music.gain.setTargetAtTime(m * m * 0.9, now(), 0.1);
}
export const hush = (hidden: boolean) => { if (!ctx) return; if (hidden) void ctx.suspend(); else if (!silent()) void ctx.resume().catch(() => {}); };

interface Tone { f: number; to?: number; t?: number; len?: number; vol?: number; type?: OscillatorType; at?: number; pan?: number; wet?: number; out?: AudioNode; q?: number }
function out(pan: number, w: number, dest: AudioNode = fx): AudioNode {
  const c = ctx!, g = c.createGain();
  let n: AudioNode = g;
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); n = p; }
  n.connect(dest);
  if (w) { const s = c.createGain(); s.gain.value = w * (dest === music ? settings.music : settings.sound) / 10; n.connect(s); s.connect(wet); }
  return g;
}
export function tone(o: Tone) {
  if (!ctx || silent()) return;
  const c = ctx, t = now() + (o.t ?? 0), len = o.len ?? 0.3, x = c.createOscillator(), g = c.createGain();
  x.type = o.type ?? 'sine'; x.frequency.setValueAtTime(o.f, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol ?? 0.1, t + (o.at ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  x.connect(g); g.connect(out(o.pan ?? 0, o.wet ?? 0.2, o.out)); x.start(t); x.stop(t + len + 0.05);
}
export function hiss(o: { f: number; to?: number; q?: number; t?: number; len?: number; vol?: number; type?: BiquadFilterType; at?: number; pan?: number; wet?: number }) {
  if (!ctx || silent()) return;
  const c = ctx, t = now() + (o.t ?? 0), len = o.len ?? 0.1, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noise; s.loop = true; b.type = o.type ?? 'bandpass'; b.Q.value = o.q ?? 1; b.frequency.setValueAtTime(o.f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol ?? 0.1, t + (o.at ?? 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(b); b.connect(g); g.connect(out(o.pan ?? 0, o.wet ?? 0.15)); s.start(t, Math.random() * 2); s.stop(t + len + 0.05);
}
export const clang = (f: number, vol: number, len: number, w = 0.3, t = 0) => { for (const [m, v, l] of [[1, 1, 1], [2.76, 0.45, 0.6], [5.4, 0.22, 0.32], [8.93, 0.1, 0.18]]) tone({ f: f * m, vol: vol * v, len: len * l, wet: w, t }); };

/** the five bells, lowest first; the bird sings the same notes an octave up */
export const NOTES = [523.25, 587.33, 659.25, 783.99, 880];
export const sfx = {
  tap: () => hiss({ f: 2600, q: 3, len: 0.03, vol: 0.05 }),
  step: () => { hiss({ f: 170, q: 1.4, len: 0.11, vol: 0.16, wet: 0.1 }); hiss({ f: 900, q: 2, len: 0.03, vol: 0.02, t: 0.02 }); },
  pick: () => { clang(1800, 0.028, 0.35); hiss({ f: 4200, q: 2, len: 0.05, vol: 0.05 }); },
  put: () => { hiss({ f: 900, q: 1.5, len: 0.06, vol: 0.2 }); clang(760, 0.03, 0.25); },
  soft: () => hiss({ f: 420, q: 1, len: 0.12, vol: 0.16 }),
  paper: () => { for (let i = 0; i < 5; i++) hiss({ f: 3200 + Math.random() * 2600, q: 0.8, len: 0.07, vol: 0.05 + Math.random() * 0.05, t: i * 0.045 + Math.random() * 0.02 }); },
  pen: () => { for (let i = 0; i < 7; i++) hiss({ f: 5200 + Math.random() * 1500, q: 3, len: 0.045, vol: 0.03, t: i * 0.065, at: 0.01 }); },
  key: () => { hiss({ f: 3000, q: 4, len: 0.03, vol: 0.16 }); hiss({ f: 1800, q: 4, len: 0.05, vol: 0.22, t: 0.16 }); clang(420, 0.05, 0.16, 0.2, 0.17); hiss({ f: 900, q: 2, len: 0.09, vol: 0.3, t: 0.36 }); clang(210, 0.09, 0.22, 0.3, 0.36); },
  tick: (v = 1) => { hiss({ f: 3600, q: 5, len: 0.018, vol: 0.1 * v }); tone({ f: 1400, len: 0.02, vol: 0.02 * v, type: 'square' }); },
  notch: () => { hiss({ f: 1500, q: 3, len: 0.03, vol: 0.2 }); tone({ f: 240, to: 160, len: 0.06, vol: 0.07, type: 'triangle' }); },
  wind: () => { for (let i = 0; i < 12; i++) { hiss({ f: 2100 + (i % 3) * 200, q: 4, len: 0.025, vol: 0.17, t: i * 0.09 }); tone({ f: 190 + i * 7, len: 0.05, vol: 0.05, type: 'triangle', t: i * 0.09 }); } },
  gear: () => { hiss({ f: 2400, q: 2, len: 0.03, vol: 0.2 }); clang(980, 0.05, 0.3); hiss({ f: 500, q: 1, len: 0.05, vol: 0.2, t: 0.01 }); },
  jam: () => { for (let i = 0; i < 3; i++) hiss({ f: 380, q: 3, len: 0.09, vol: 0.35, t: i * 0.12 }); clang(160, 0.1, 0.3, 0.2); },
  whirr: () => { hiss({ f: 300, to: 900, q: 2, len: 1.1, vol: 0.12, at: 0.4 }); for (let i = 0; i < 14; i++) hiss({ f: 2600, q: 5, len: 0.02, vol: 0.09, t: i * 0.075 }); },
  slide: (len = 1.6) => { hiss({ f: 210, to: 320, q: 1.2, len, vol: 0.5, at: 0.18, wet: 0.35 }); hiss({ f: 1200, q: 0.8, len, vol: 0.04, at: 0.2 }); hiss({ f: 120, q: 1.5, len: 0.25, vol: 0.7, t: len * 0.72, wet: 0.4 }); },
  creak: () => { tone({ f: 190, to: 260, len: 0.7, vol: 0.035, type: 'sawtooth', at: 0.15, wet: 0.4 }); tone({ f: 420, to: 330, len: 0.5, vol: 0.02, type: 'sawtooth', at: 0.1, t: 0.25, wet: 0.4 }); hiss({ f: 350, q: 5, len: 0.8, vol: 0.18, at: 0.2 }); },
  fire: () => { hiss({ f: 300, to: 1100, q: 0.7, len: 1.3, vol: 0.5, at: 0.3, wet: 0.3 }); hiss({ f: 90, q: 1, len: 1, vol: 0.6, at: 0.2 }); },
  match: () => { hiss({ f: 1800, to: 700, q: 0.7, len: 0.4, vol: 0.13, at: 0.04 }); },
  snuff: () => hiss({ f: 3500, to: 1200, q: 0.6, len: 0.22, vol: 0.08 }),
  cork: () => { tone({ f: 260, to: 620, len: 0.07, vol: 0.2 }); hiss({ f: 1200, q: 1, len: 0.05, vol: 0.1, t: 0.05 }); },
  pan: () => clang(1240, 0.035, 0.7, 0.35),
  bell: (i: number, vol = 1) => { const f = NOTES[i]; for (const [m, v, l] of [[1, 1, 2.4], [2.002, 0.35, 1.6], [2.99, 0.22, 1], [4.21, 0.12, 0.6], [6.8, 0.05, 0.3]]) tone({ f: f * m, vol: 0.13 * v * vol, len: l, wet: 0.6 }); hiss({ f: 6000, q: 2, len: 0.02, vol: 0.05 }); },
  sing: (i: number, t = 0, len = 0.5) => {
    if (!ctx || silent()) return;
    const f = NOTES[i] * 2, c = ctx, s = now() + t, x = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    x.type = 'triangle'; x.frequency.setValueAtTime(f * 0.9, s); x.frequency.exponentialRampToValueAtTime(f, s + 0.05); l.frequency.value = 26; lg.gain.setValueAtTime(0, s); lg.gain.linearRampToValueAtTime(f * 0.035, s + len * 0.5);
    l.connect(lg); lg.connect(x.frequency); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.13, s + 0.03); g.gain.setValueAtTime(0.13, s + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    x.connect(g); g.connect(out(0, 0.7)); x.start(s); l.start(s); x.stop(s + len + 0.05); l.stop(s + len + 0.05); tone({ f: f * 2, len: len * 0.8, vol: 0.02, t });
  },
  sad: () => { sfx.sing(1, 0, 0.3); tone({ f: 900, to: 420, len: 0.6, vol: 0.09, type: 'triangle', t: 0.32, wet: 0.5 }); },
  flutter: () => { for (let i = 0; i < 26; i++) hiss({ f: 700 + Math.random() * 500, q: 1.5, len: 0.05, vol: 0.13 * (1 - i / 30), t: i * 0.075 + Math.random() * 0.015, at: 0.012, pan: -0.5 + i * 0.04 }); },
  shimmer: () => { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone({ f, vol: 0.035, len: 1.8, t: i * 0.09, wet: 0.9 })); },
  right: () => { [392, 523.25, 659.25, 783.99].forEach((f, i) => { tone({ f, vol: 0.06, len: 2.6, t: i * 0.12, wet: 0.9, at: 0.02 }); tone({ f: f * 2, vol: 0.02, len: 1.8, t: i * 0.12, wet: 0.9 }); }); },
  great: () => { [261.6, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone({ f, vol: 0.07, len: 4, t: i * 0.16, wet: 1, at: 0.03 }); tone({ f: f * 2.001, vol: 0.02, len: 3, t: i * 0.16, wet: 1 }); }); },
  ding: () => { clang(1568, 0.11, 1.6, 0.6); clang(1568, 0.09, 1.6, 0.6, 0.22); },
  flip: () => { for (let i = 0; i < 4; i++) hiss({ f: 2200, q: 2, len: 0.02, vol: 0.2, t: i * 0.06 }); },
  tube: () => { hiss({ f: 900, to: 500, q: 1.2, len: 0.5, vol: 0.14, at: 0.1, wet: 0.5 }); tone({ f: 330, to: 294, len: 0.5, vol: 0.05, t: 0.1, wet: 0.5 }); },
  /** the butler: a mutter behind his words */
  mutter: (n: number) => { for (let i = 0; i < n; i++) { const f = 118 + Math.sin(i * 2.3) * 16 + Math.random() * 14; tone({ f, to: f * 0.92, len: 0.1, vol: 0.05, type: 'sawtooth', t: 0.3 + i * 0.125, wet: 0.25, at: 0.02 }); hiss({ f: 500 + Math.random() * 900, q: 6, len: 0.09, vol: 0.16, t: 0.3 + i * 0.125, at: 0.02 }); } },
  bolt: () => { hiss({ f: 260, q: 1.5, len: 0.12, vol: 0.9, wet: 0.5 }); clang(140, 0.2, 0.4, 0.5); },
  thunder: (far: number) => { const v = 0.9 - far * 0.55; hiss({ f: 160, to: 45, type: 'lowpass', q: 0.5, len: 3.6 + far * 2, vol: v, at: 0.05 + far * 0.5, wet: 0.5 }); hiss({ f: 80, to: 40, type: 'lowpass', len: 4.5, vol: v * 0.8, at: 0.7, t: 0.5 }); if (far < 0.4) hiss({ f: 1500, to: 200, q: 0.4, len: 0.5, vol: 0.25 }); },
};
export type Sfx = typeof sfx;

/** Rain and wind, always; the fire and the clockwork as they come. */
const loops: Record<string, GainNode> = {};
function storm() {
  const c = ctx!;
  const mk = (type: BiquadFilterType, f: number, q: number, vol: number) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = vol; s.connect(b); b.connect(g); g.connect(bed); s.start(0, Math.random()); return { b, g }; };
  loops.rain = mk('highpass', 2600, 0.3, 0).g; loops.patter = mk('bandpass', 700, 0.5, 0).g;
  const w = mk('bandpass', 260, 2.2, 0), lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 110; lfo.connect(lg); lg.connect(w.b.frequency); lfo.start();
  const lg2 = c.createGain(), sway = c.createGain(); lg2.gain.value = 0.45; lfo.connect(lg2); lg2.connect(sway.gain); w.g.disconnect(); w.g.connect(sway); sway.connect(bed);
  loops.fire = mk('lowpass', 240, 0.6, 0).g; loops.works = mk('bandpass', 420, 3, 0).g; loops.water = mk('bandpass', 900, 0.7, 0).g; loops.gale = mk('bandpass', 520, 1.4, 0).g; loops.sea = mk('lowpass', 420, 0.4, 0).g; loops.leaves = mk('highpass', 4200, 0.5, 0).g;
  loops.wind = w.g; setScene(scene);
}
/** what can go on and on: rain on glass and its patter, wind in the chimney, a fire, clockwork, running water, a gale, the sea, leaves */
export type Loop = 'rain' | 'patter' | 'wind' | 'fire' | 'works' | 'water' | 'gale' | 'sea' | 'leaves';
const want = { rain: 0, patter: 0, wind: 0, fire: 0, works: 0, water: 0, gale: 0, sea: 0, leaves: 0 } as Record<Loop, number>;
/** Lets a sound go on at this loudness (0 = stops, 0.01 to 0.4 are usual). */
export function loop(name: Loop, vol: number) { if (want[name] === vol && loops[name]?.gain.value === vol) return; want[name] = vol; loops[name]?.gain.setTargetAtTime(vol, now(), 0.5); }
/** how the weather sounds in each room when nothing has been touched */
const WEATHER: Record<PlaceId, [rain: number, patter: number, wind: number]> = { receiving: [0.012, 0.03, 0.09], hall: [0.002, 0.006, 0.07], kitchen: [0, 0, 0.04], conservatory: [0.004, 0.01, 0.05], model: [0.003, 0.008, 0.04], nursery: [0.02, 0.05, 0.07], winding: [0, 0, 0.12] };
let scene: PlaceId = 'receiving';
export function setScene(p: PlaceId) { scene = p; const [r, q, w] = WEATHER[p]; loop('rain', r); loop('patter', q); loop('wind', w); }
/** Every sound that goes on belongs to a room; this ends them when you leave it. */
export function endLoops() { for (const k of Object.keys(want) as Loop[]) loop(k, 0); }
let crack = 0, tock = 0;
/** small things that happen now and then */
export function ambient(dt: number) {
  if (!ctx || ctx.state !== 'running') return;
  for (const k of Object.keys(want) as Loop[]) if (Math.abs(loops[k].gain.value - want[k]) > 0.002) loops[k].gain.setTargetAtTime(want[k], now(), 0.5);
  if (want.fire && (crack -= dt) < 0) { crack = 0.08 + Math.random() ** 2 * 1.1; hiss({ f: 900 + Math.random() * 3000, q: 2, len: 0.012 + Math.random() * 0.03, vol: 0.03 + Math.random() ** 4 * 0.2, pan: -0.3 }); }
  if (want.works && (tock -= dt) < 0) { tock = 0.25; hiss({ f: 2900, q: 6, len: 0.014, vol: 0.03 }); }
}

/** A slow tune on something like a music box with strings under it. It plays for a minute, then leaves the rain alone for longer. */
let mood = 0;
export const setMood = (n: number) => { mood = n; };
const CHORDS = [[146.8, 220, 261.6, 349.2], [116.5, 233.1, 293.7, 349.2], [174.6, 220, 261.6, 392], [130.8, 196, 261.6, 329.6], [98, 196, 233.1, 293.7], [110, 220, 277.2, 329.6]];
const SCALE = [587.3, 659.3, 698.5, 784, 880, 1046.5, 1174.7, 1318.5];
async function score() {
  const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
  let i = 0, n = 3;
  await sleep(5);
  for (;;) {
    for (let bar = 0; bar < 12; bar++) {
      if (ctx!.state === 'running' && settings.music > 0) {
        const ch = CHORDS[(bar + i) % CHORDS.length];
        ch.forEach((f, k) => { for (const det of [0.998, 1.003]) tone({ f: f * det, len: 6.4, vol: 0.017 - k * 0.002, type: 'triangle', at: 2.2, out: music, wet: 0.7 }); });
        const notes = 2 + ((bar + mood) % 3);
        for (let k = 0; k < notes; k++) { n = Math.max(0, Math.min(SCALE.length - 1, n + Math.floor(Math.random() * 5) - 2)); const f = SCALE[n], t = k * (4.8 / notes) + (k ? Math.random() * 0.08 : 0); tone({ f, len: 2.4, vol: 0.03, out: music, wet: 0.9, t }); tone({ f: f * 3.01, len: 0.5, vol: 0.006, out: music, wet: 0.9, t }); }
      }
      await sleep(4.8);
    }
    i = (i + 2) % CHORDS.length;
    await sleep(35 + Math.random() * 25);
  }
}
/** what sounds are made of, for rooms that bring their own */
export const play = { tone, hiss, clang };
