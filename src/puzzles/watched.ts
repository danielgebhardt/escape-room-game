/** The clock in the cradle. It goes only while nobody looks at it. On every quarter its little door opens, and it stays open until somebody looks. */
export const HOUR = 60;
/** minutes past midnight when you first see it */
export const START_CLOCK = 3 * 60 + 38;
/** clock minutes to a second, unseen */
export const PACE = 1;
export const quarters = (min: number) => Math.floor(min / 15);
/** whether a quarter has struck between two times */
export const struck = (from: number, to: number) => quarters(to) > quarters(from);
export const nextQuarter = (min: number) => (quarters(min) + 1) * 15;
