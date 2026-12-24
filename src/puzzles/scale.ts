/** The scale in the curiosity cabinet: six things that weigh what they mean, against a sealed weight. */
export const CURIOS = ['stone', 'breath', 'word', 'wishbone', 'thimble', 'apology'] as const;
export type Curio = (typeof CURIOS)[number];

export const WEIGHT: Record<Curio, number> = { stone: 12, breath: -3, word: 6, wishbone: 1, thimble: 9, apology: 7 };
export const SEALED = 11;
/** the pointer stops here on either side */
export const SPAN = 6;

export const load = (on: readonly Curio[]) => on.reduce((s, c) => s + WEIGHT[c], 0);
/** Where the pointer stands: below 0 = the sealed weight is heavier. */
export const pointer = (on: readonly Curio[]) => Math.max(-SPAN, Math.min(SPAN, load(on) - SEALED));
export const balanced = (on: readonly Curio[]) => load(on) === SEALED;
