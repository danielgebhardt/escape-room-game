/**
 * The Audience: five wooden figures round a ring like a clock face. Each always looks the same way, so many hours round from where it stands.
 * Each wants to be looked at by exactly one other. Only seven of the twelve hours have a star to stand on.
 */
export const FIGURES = ['admiral', 'baker', 'clerk', 'dancer', 'empress'] as const;
export type Figure = (typeof FIGURES)[number];
export const HOURS = 12;
/** the hours that have a star, seen from above, twelve o'clock being the model's table */
export const STARS: readonly number[] = [2, 3, 5, 7, 8, 9, 10];
/** how many hours further round each one looks */
export const LOOKS: Record<Figure, number> = { admiral: 1, baker: 2, clerk: 3, dancer: 8, empress: 10 };
export type Stand = Partial<Record<Figure, number>>;

/** the hour a figure looks at from where it stands */
export const aim = (f: Figure, at: number) => (at + LOOKS[f]) % HOURS;
/** whom a figure sees */
export const sees = (s: Stand, f: Figure): Figure | null => { const at = s[f]; return at === undefined ? null : (FIGURES.find((g) => g !== f && s[g] === aim(f, at)) ?? null); };
/** by how many each one is looked at */
export const looks = (s: Stand, f: Figure): number => FIGURES.filter((g) => sees(s, g) === f).length;
export const content = (s: Stand) => FIGURES.every((f) => s[f] !== undefined && looks(s, f) === 1);
