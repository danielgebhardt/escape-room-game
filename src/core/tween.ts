/** Things that move over time. One clock for the whole game, so a check can run it faster. */
import { smooth } from '../gfx/geo.ts';

interface T { t: number; len: number; f: (k: number) => void; done?: () => void; ease: (k: number) => number; quiet: boolean }
let list: T[] = [];
export const ease = {
  io: smooth,
  out: (t: number) => 1 - (1 - t) ** 3,
  in: (t: number) => t * t * t,
  lin: (t: number) => t,
  back: (t: number) => { const c = 1.6, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
  bounce: (t: number) => { if (t < 0.55) return (t / 0.55) ** 2; const u = (t - 0.55) / 0.45; return 1 - 0.09 * Math.sin(u * Math.PI) * (1 - u * 0.4); },
};
/** Runs `f` from 0 to 1 over `len` seconds; the promise is kept once it is over. */
export function tween(len: number, f: (k: number) => void, e: (k: number) => number = ease.io, quiet = false): Promise<void> {
  return new Promise((done) => { list.push({ t: 0, len: Math.max(len, 1e-4), f, done, ease: e, quiet }); f(e(0)); });
}
export const wait = (s: number) => tween(s, () => {}, ease.lin, true);
export function runTweens(dt: number) {
  const now = list, mine: T[] = (list = []);
  for (const t of now) {
    if (list !== mine) return; // cut by what came before it
    t.t += dt;
    const k = Math.min(1, t.t / t.len);
    t.f(t.ease(k));
    if (list !== mine) return;
    if (k < 1) list.push(t); else t.done?.();
  }
}
/** Drops everything that is under way: nothing that waits for it goes on. For leaving a room in the middle of something. Says whether there was anything. */
export function cut(): boolean { const any = list.length > 0; list = []; return any; }
/** whether anything is really moving (waits don't count) */
export const moving = () => list.some((t) => !t.quiet);
