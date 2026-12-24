/**
 * The signing machine: two pendulums, one moving the pen from side to side and one up and down. Each bob sits on a notch, 1 to 6: that many
 * swings while the paper waits. The second pendulum may be let go a little later than the first. Together they draw one closed line.
 */
export const NOTCHES = 6;
/** how much later the second one is let go, in eighths of its own swing */
export const LATE = [0, 1, 2, 3, 4] as const;
export interface Setting { across: number; up: number; late: number }
export const start = (): Setting => ({ across: 5, up: 4, late: 1 });

/** where the pen is at `t`, 0 to 1, each way from -1 to 1 */
export function pen({ across, up, late }: Setting, t: number): [number, number] {
  return [Math.cos(t * Math.PI * 2 * across), Math.cos(t * Math.PI * 2 * up - (late / 8) * Math.PI * 2)];
}
const trace = (s: Setting, n: number) => Array.from({ length: n }, (_, i) => pen(s, i / n));
/** how far apart two drawings are at their worst spot */
export function apart(a: Setting, b: Setting): number {
  const A = trace(a, 240), B = trace(b, 720);
  const one = (p: [number, number][], q: [number, number][]) => { let w = 0; for (const [x, y] of p) { let d = 9; for (const [u, v] of q) { const e = (x - u) ** 2 + (y - v) ** 2; if (e < d) d = e; } if (d > w) w = d; } return Math.sqrt(w); };
  return Math.max(one(A, B), one(trace(b, 240), trace(a, 720)));
}
/** Two settings that draw the same line are equally right. */
export const same = (a: Setting, b: Setting) => apart(a, b) < 0.09;

/** the three marks of her signature, in the order they are drawn: an O, a V, and the knot under them */
export const MARKS: readonly Setting[] = [{ across: 1, up: 1, late: 2 }, { across: 1, up: 2, late: 0 }, { across: 2, up: 3, late: 1 }];
