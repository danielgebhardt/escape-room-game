/**
 * Inch, the mouse in the model. She leaves a room when a lamp is put in it, never goes into a room that is lit, never turns straight back,
 * and of the ways left to her she takes the one that leads nearest to the kitchen. With nowhere to go she hides where she is.
 */
export const NOOKS = ['kitchen', 'receiving', 'hall', 'conservatory', 'attic'] as const;
export type Nook = (typeof NOOKS)[number];
/** the rooms a doll's lamp can stand in */
export const LAMPED: readonly Nook[] = ['kitchen', 'receiving', 'hall', 'conservatory'];
export const WAYS: Record<Nook, readonly Nook[]> = {
  kitchen: ['receiving', 'conservatory'], receiving: ['kitchen', 'hall'], conservatory: ['kitchen', 'hall'], hall: ['receiving', 'conservatory', 'attic'], attic: ['hall'],
};
const FAR: Record<Nook, number> = { kitchen: 0, receiving: 1, conservatory: 1, hall: 2, attic: 3 };
export interface Inch { at: Nook; from: Nook }
/** at home, as if she had come in from the conservatory */
export const HOME: Inch = { at: 'kitchen', from: 'conservatory' };
/** where she goes from here, or null if she stays */
export function flees(m: Inch, lit: (r: Nook) => boolean): Nook | null {
  if (!lit(m.at)) return null;
  return WAYS[m.at].filter((r) => r !== m.from && !lit(r)).sort((a, b) => FAR[a] - FAR[b])[0] ?? null;
}
/** Whether she stays only because the one dark way out is the way she came in. */
export const balks = (m: Inch, lit: (r: Nook) => boolean) => lit(m.at) && !flees(m, lit) && WAYS[m.at].includes(m.from) && !lit(m.from);
/** a lamp put into a room, taken out of one, or carried from one to another */
export interface Move { from: Nook | null; to: Nook | null }
/** The shortest way to the attic from wherever she is now, with the two lamps where they are; null if there is none. The attic has to be dark, and the cheese on its dish. */
export function plan(m: Inch, lamps: readonly (Nook | null)[]): Move[] | null {
  type Now = { m: Inch; l: (Nook | null)[]; moves: Move[] };
  const id = (n: Now) => `${n.m.at} ${n.m.from} ${[...n.l].map(String).sort()}`;
  const list: Now[] = [{ m, l: [...lamps], moves: [] }], seen = new Set(list.map(id));
  for (const n of list) for (const k of [0, 1]) for (const to of n.l[k] ? [null] : LAMPED.filter((r) => !n.l.includes(r))) {
    const l = n.l.map((x, i) => (i === k ? to : x)), run = runs(n.m, (r) => l.includes(r), true), moves = [...n.moves, { from: n.l[k], to }];
    if (run.dined) return tidy(moves);
    const next = { m: run.end, l, moves }; if (!seen.has(id(next))) { seen.add(id(next)); list.push(next); }
  }
  return null;
}
/** taken out of one room and put into another in the next moment: one move */
const tidy = (l: Move[]): Move[] => l.reduce<Move[]>((a, q) => { const p = a.at(-1); if (p && p.from && !p.to && q.to && !q.from) p.to = q.to; else a.push({ ...q }); return a; }, []);
/** Every room she runs through until she can rest. With nothing on her dish the attic is no place to stay, and she goes home by a way of her own. */
export function runs(m: Inch, lit: (r: Nook) => boolean, cheese: boolean): { path: Nook[]; end: Inch; dined: boolean } {
  const path: Nook[] = [];
  for (let i = 0; i < 12; i++) {
    const to = flees(m, lit);
    if (!to) break;
    path.push(to); m = { at: to, from: m.at };
    if (to !== 'attic') continue;
    if (cheese) return { path, end: m, dined: true };
    path.push('kitchen'); m = HOME;
  }
  return { path, end: m, dined: false };
}
