/** The scale in the curiosity cabinet: six things that weigh what they mean, against a sealed weight. */
export const CURIOS = ['stone', 'breath', 'word', 'wishbone', 'thimble', 'apology'] as const;
export type Curio = (typeof CURIOS)[number];

export const WEIGHT: Record<Curio, number> = { stone: 12, breath: -3, word: 6, wishbone: 1, thimble: 9, apology: 7 };
export const SEALED = 11;
/** the marks go up to this on either side */
export const SPAN = 6;
/** anything heavier rests against a peg out here, clear of the last mark, so that it can't be taken for that mark */
export const STOP = 6.5;

export const load = (on: readonly Curio[]) => on.reduce((s, c) => s + WEIGHT[c], 0);
/** which peg the pointer rests against, if the difference is more than the marks can show: -1, 1, or 0 for neither */
export const pegged = (on: readonly Curio[]) => { const d = load(on) - SEALED; return Math.abs(d) > SPAN ? Math.sign(d) : 0; };
/** Where the pointer stands: below 0 = the sealed weight is heavier. */
export const pointer = (on: readonly Curio[]) => pegged(on) * STOP || load(on) - SEALED;
export const balanced = (on: readonly Curio[]) => load(on) === SEALED;
