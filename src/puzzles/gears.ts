/**
 * The Receptionist's gear plate. Gears are put on pegs; two gears drive each other when their teeth meet. The spring shaft turns a small fixed gear.
 * The three drums of the face turn with whatever gear sits on their shafts. The face is whole when all three turn at one speed, one way.
 * Units: one peg pitch. A gear's radius is its size in pitches and its teeth are 12 a pitch.
 */
export type Size = 1 | 2 | 3;
export interface Peg { x: number; y: number; drum?: 0 | 1 | 2; spring?: boolean }
export interface GearDef { id: number; r: Size }

/** a pegboard, `COLS` wide and `ROWS` high */
export const COLS = 17;
export const ROWS = 10;
const SPRING = [1, 5];
const DRUMS = [[4, 7], [10, 7], [14, 5]];
export const pegAt = (x: number, y: number) => y * COLS + x;
export const PEGS: Peg[] = Array.from({ length: COLS * ROWS }, (_, i) => {
  const x = i % COLS;
  const y = Math.floor(i / COLS);
  const d = DRUMS.findIndex((p) => p[0] === x && p[1] === y);
  return { x, y, ...(d >= 0 ? { drum: d as 0 | 1 | 2 } : {}), ...(x === SPRING[0] && y === SPRING[1] ? { spring: true } : {}) };
});
export const GEARS: GearDef[] = [1, 1, 2, 2, 3, 3, 2].map((r, id) => ({ id, r: r as Size }));
/** the gear that is missing from the tray until the bird has laid it */
export const EGG_GEAR = 6;
/** the one right answer (tools/gearsearch.ts says it is the only one; either small and either big gear will do) */
export const ANSWER: Layout = { [pegAt(1, 7)]: 0, [pegAt(4, 7)]: 2, [pegAt(7, 7)]: 1, [pegAt(10, 7)]: 3, [pegAt(10, 2)]: 4, [pegAt(14, 5)]: 6 };

/** peg index -> gear id */
export type Layout = Record<number, number>;

export const radius = (id: number): Size => GEARS[id].r;
const dist = (a: Peg, b: Peg) => Math.hypot(a.x - b.x, a.y - b.y);
export const springPeg = () => PEGS.findIndex((p) => p.spring);

/** Whether gear `id` can go on `peg` with the others where they are: it may touch another gear's teeth, but not overlap it. */
export function fits(layout: Layout, peg: number, id: number): boolean {
  const p = PEGS[peg];
  const r = radius(id);
  if (p.spring || p.x - r < -1 || p.y - r < -1 || p.x + r > COLS || p.y + r > ROWS) return false;
  for (const [k, g] of placed(layout)) {
    if (g === id) continue;
    if (k === peg) return false;
    if (dist(PEGS[k], PEGS[peg]) < radiusAt(g) + radius(id) - 0.02) return false;
  }
  return true;
}
/** the spring's own gear is id -1, size 1 */
const radiusAt = (id: number): number => (id < 0 ? 1 : radius(id));
function placed(layout: Layout): [number, number][] {
  const l: [number, number][] = Object.entries(layout).map(([k, g]) => [Number(k), g]);
  l.push([springPeg(), -1]);
  return l;
}

export interface Motion {
  /** speed of the gear on each peg, spring = 1, + = the spring's way; only pegs whose gear turns */
  speed: Record<number, number>;
  /** gears that are being turned two ways at once: nothing moves */
  jam: boolean;
  drums: [number, number, number];
}
export function run(layout: Layout): Motion {
  const all = placed(layout);
  const speed: Record<number, number> = { [springPeg()]: 1 };
  const at = new Map(all);
  const queue = [springPeg()];
  let jam = false;
  while (queue.length) {
    const k = queue.shift()!;
    for (const [j, g] of all) {
      if (j === k) continue;
      const rk = radiusAt(at.get(k)!);
      const rj = radiusAt(g);
      if (Math.abs(dist(PEGS[k], PEGS[j]) - rk - rj) > 0.02) continue;
      const v = (-speed[k] * rk) / rj;
      if (speed[j] === undefined) {
        speed[j] = v;
        queue.push(j);
      } else if (Math.abs(speed[j] - v) > 1e-6) jam = true;
    }
  }
  const drums = [0, 1, 2].map((d) => {
    const peg = PEGS.findIndex((p) => p.drum === d);
    return jam ? 0 : (speed[peg] ?? 0);
  }) as [number, number, number];
  return { speed: jam ? {} : speed, jam, drums };
}
export const whole = (m: Motion) => !m.jam && m.drums[0] !== 0 && m.drums.every((d) => Math.abs(d - m.drums[0]) < 1e-6);
