/** What the small appraiser charges. She reads a toy from the top down: each piece costs what it is made of, a piece like the one above it costs nothing, and everything that turns is a penny more. Paint is free. */
export const STUFFS = ['wood', 'tin', 'brass'] as const;
export type Stuff = (typeof STUFFS)[number];
export const COST: Record<Stuff, number> = { wood: 2, tin: 5, brass: 9 };
/** a head, a body or a foot: what it is made of, and how many things on it turn */
export interface Part { of: Stuff; turns: number }
/** head, body, foot */
export type Toy = readonly [Part, Part, Part];

/** Her sum, piece by piece as she says it: what the stuff costs, then a penny for each turning thing. */
export const reckon = (toy: readonly Part[]): { stuff: number; turns: number }[] => toy.map((p, i) => ({ stuff: i && toy[i - 1].of === p.of ? 0 : COST[p.of], turns: p.turns }));
export const price = (toy: readonly Part[]): number => reckon(toy).reduce((a, r) => a + r.stuff + r.turns, 0);

// ---------------------------------------------------------------- three toys on her counter
const part = (of: Stuff, turns: number): Part => ({ of, turns });
/** the pieces on the counter: heads, bodies, feet */
export const PIECES: readonly (readonly Part[])[] = [
  [part('wood', 1), part('tin', 0), part('brass', 0)],
  [part('wood', 0), part('tin', 1), part('brass', 0)],
  [part('wood', 3), part('tin', 0), part('brass', 2)],
];
/** which piece stands where: [row][place] */
export type Counter = number[][];
export const START_COUNTER: Counter = [[0, 2, 1], [0, 2, 1], [0, 2, 1]];
/** what the three customers want to pay */
export const WANTED: readonly number[] = [16, 14, 11];
export const toyAt = (c: Counter, place: number): Toy => [PIECES[0][c[0][place]], PIECES[1][c[1][place]], PIECES[2][c[2][place]]];
export const soldAt = (c: Counter, place: number) => price(toyAt(c, place)) === WANTED[place];
export const sold = (c: Counter) => WANTED.every((_, i) => soldAt(c, i));
