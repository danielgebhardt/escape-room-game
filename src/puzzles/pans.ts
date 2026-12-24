/**
 * Seven copper pans on chains, each a foot higher than the one before. A pan rings when the water passes its rim, coming in or going out.
 * The larder listens for the supper call. Pure, nothing here draws.
 */
/** how big each pan is, from the lowest one up: 0 small and high, 1 middling, 2 big and deep */
export const PANS: readonly number[] = [1, 0, 2, 1, 2, 1, 0];
/** the supper call, in the same three sizes */
export const CALL: readonly number[] = [1, 2, 2, 1, 1, 2, 0];
/** The pans that ring while the water goes from one foot to another. Pan `i` hangs between foot i + 1 and foot i + 2. */
export function rung(from: number, to: number): number[] {
  const l: number[] = [], d = Math.sign(to - from);
  for (let a = from; a !== to; a += d) { const p = Math.min(a, a + d) - 1; if (PANS[p] !== undefined) l.push(p); }
  return l;
}
/** what the larder remembers: as many notes as the call is long */
export const heard = (l: readonly number[], pan: number) => [...l, PANS[pan]].slice(-CALL.length);
export const called = (l: readonly number[]) => l.length === CALL.length && l.every((v, i) => v === CALL[i]);
