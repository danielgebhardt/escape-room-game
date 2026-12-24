/** A supper for twelve, six a side. Six of the cards are still in their places; the other six are to be seated by the cook's rules. Pure, nothing here draws. */
export const FIXED = { widow: 0, thimble: 3, pell: 4, mumble: 5, latch: 7, admiral: 8 } as const;
export const LOOSE = ['honor', 'bishop', 'trill', 'grubb', 'umber', 'colonel'] as const;
export type Loose = (typeof LOOSE)[number];
export type Guest = Loose | keyof typeof FIXED;
/** places 0 to 5 are the far side from left to right, 6 to 11 the near side */
export const OPEN = [1, 2, 6, 9, 10, 11] as const;
export const GUESTS = [...(Object.keys(FIXED) as (keyof typeof FIXED)[]), ...LOOSE] as readonly Guest[];
/** where each loose card is; -1 = still on the tray */
export type Seats = Record<Loose, number>;
export const nobody = (): Seats => ({ honor: -1, bishop: -1, trill: -1, grubb: -1, umber: -1, colonel: -1 });

const side = (a: number) => Math.floor(a / 6);
export const beside = (a: number, b: number) => side(a) === side(b) && Math.abs(a - b) === 1;
export const across = (a: number, b: number) => Math.abs(a - b) === 6;
const near = (a: number, b: number) => beside(a, b) || across(a, b);
/** The cook's rules in the order of her note: who would mind, and whether all is well. */
export const RULES: readonly { who: Loose; ok: (s: Seats) => boolean }[] = [
  { who: 'trill', ok: (s) => ![FIXED.admiral, FIXED.thimble, FIXED.latch, s.bishop].some((x) => beside(s.trill, x)) },
  { who: 'grubb', ok: (s) => s.grubb % 6 !== 0 && s.grubb % 6 !== 5 },
  { who: 'bishop', ok: (s) => !near(s.bishop, s.grubb) },
  { who: 'colonel', ok: (s) => side(s.colonel) !== side(FIXED.admiral) },
  { who: 'umber', ok: (s) => near(s.umber, FIXED.latch) },
  { who: 'honor', ok: (s) => side(s.honor) !== side(s.trill) },
];
export const allSeated = (s: Seats) => LOOSE.every((g) => s[g] >= 0);
/** those with something to complain about, once everybody sits */
export const unhappy = (s: Seats): Loose[] => (allSeated(s) ? RULES.filter((r) => !r.ok(s)).map((r) => r.who) : []);
export const content = (s: Seats) => allSeated(s) && !unhappy(s).length;
/** Puts a card down; whoever sat there changes places with it. */
export function seat(s: Seats, who: Loose, at: number): Seats {
  if (at >= 0 && !(OPEN as readonly number[]).includes(at)) return s;
  const n = { ...s }, there = at < 0 ? undefined : LOOSE.find((g) => g !== who && s[g] === at);
  if (there) n[there] = s[who];
  n[who] = at;
  return n;
}
/** the one seating that suits everybody */
export const ANSWER: Seats = { honor: 10, bishop: 11, trill: 1, grubb: 9, umber: 6, colonel: 2 };
