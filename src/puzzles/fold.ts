/** The firm's contract, which can be folded: every line may be tucked away behind the one above it. What is still to be seen has to read on. */

/** the page as it was sent, a strip to a line */
export const STRIPS = [
  'Whatever the Appraiser',
  'may find in cellar, hall or attic,',
  'or trip over on the stairs, and',
  'enters in the ledger',
  'is to go by dawn. Things described',
  'as being of no value',
  'to the firm are to be put outside, and',
  'shall remain',
  'there for the junkman. No one is to argue',
  'with the house.',
  'The house has been told.',
] as const;
export const N = STRIPS.length;
/** the lines that make up the clause nobody read */
const CLAUSE = [0, 3, 5, 7, 9];
export type Tucked = boolean[];
export const flat = (): Tucked => STRIPS.map(() => false);
/** what can be read from top to bottom */
export const reading = (t: Tucked) => STRIPS.filter((_, i) => !t[i]).join(' ');
/** The last line may stay: the clause reads just as well with it. */
export const folded = (t: Tucked) => STRIPS.every((_, i) => i === N - 1 || t[i] === !CLAUSE.includes(i));
/** the parts of the drawing in the margin that meet when everything between them is tucked away: each kept line with the kept one after it */
export const joins = (t: Tucked): number => {
  let n = 0;
  for (let k = 0; k + 1 < CLAUSE.length; k++) { let ok = !t[CLAUSE[k]] && !t[CLAUSE[k + 1]]; for (let i = CLAUSE[k] + 1; i < CLAUSE[k + 1]; i++) ok &&= t[i]; if (ok) n++; }
  return n;
};
export const kept = (i: number) => CLAUSE.indexOf(i);
