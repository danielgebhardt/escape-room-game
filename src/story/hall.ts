/** The Hall of Other Weather: what is remembered, what can be carried, its hints and its ledger entries. */
import { drift, GROWN, PAIRS, WEATHERS, type Weather } from '../puzzles/weather.ts';
import type { Book, Lot, Step } from './book.ts';
import type { State } from './state.ts';

export const HALL_ITEMS = ['mold', 'moldwater', 'icekey', 'pull', 'greenkey', 'modelkey'] as const;
export type HallItem = (typeof HALL_ITEMS)[number];
export type Pane = 'tide' | 'spring';
export interface HallState {
  /** you have been here */
  seen: boolean;
  /** the letter from the firm has been read */
  letter: boolean;
  /** windows that stand open, the newest last */
  open: Weather[];
  /** pairs of weathers seen together */
  pairs: string[];
  /** the ember has been left in the bracket by the door */
  bracket: boolean;
  /** the kitchen key: 0 mold in the key case, 1 mold in your pocket, 2 full of rain, 3 a key of ice, 4 used */
  ice: number;
  /** the missing cord pull: 0 in the pot, 1 in your pocket, 2 on its cord */
  pull: number;
  balloon: { at: 0 | 1 | 2 | 3; up: boolean };
  /** the conservatory key: 0 on the landing, 1 on the balloon's hook, 2 in your pocket, 3 used */
  green: number;
  /** what hangs in the two empty frames, west and east */
  panes: [Pane | null, Pane | null];
  /** the little door */
  size: number;
  wet: boolean;
  /** the model room key: 0 out on the sea, 1 in your pocket, 2 used */
  model: number;
}
export const freshHall = (): HallState => ({ seen: false, letter: false, open: [], pairs: [], bracket: false, ice: 0, pull: 0, balloon: { at: 0, up: false }, green: 0, panes: [null, null], size: 0, wet: false, model: 0 });

const step = (v: unknown, most: number) => (Number.isInteger(v) ? Math.max(0, Math.min(most, v as number)) : 0);
/** Makes sound whatever was stored. */
export function repairHall(raw: unknown): HallState {
  const s = freshHall(), r = (raw && typeof raw === 'object' ? raw : {}) as Partial<HallState>;
  s.seen = r.seen === true; s.letter = r.letter === true; s.bracket = r.bracket === true;
  s.ice = step(r.ice, 4); s.pull = step(r.pull, 2); s.green = step(r.green, 3); s.size = step(r.size, GROWN); s.wet = r.wet === true && s.size > 0; s.model = step(r.model, 2);
  if (Array.isArray(r.pairs)) s.pairs = PAIRS.filter((p) => r.pairs!.includes(p));
  if (Array.isArray(r.panes)) { const p = r.panes.map((x) => (x === 'tide' || x === 'spring' ? x : null)); s.panes = [p[0] ?? null, p[1] === p[0] ? null : (p[1] ?? null)]; }
  if (Array.isArray(r.open)) s.open = [...new Set(r.open)].filter((w) => WEATHERS.includes(w) && (w !== 'gale' || s.pull === 2) && ((w !== 'tide' && w !== 'spring') || s.panes.includes(w))).slice(-2);
  if (r.balloon && typeof r.balloon === 'object') s.balloon = { at: step(r.balloon.at, 3) as 0 | 1 | 2 | 3, up: s.open.includes('noon') };
  s.balloon = drift(s.balloon, s.open);
  if (s.green === 1 && s.balloon.at === 0) s.green = 2;
  if (s.model === 2 && s.size < GROWN) s.size = GROWN;
  // ice does not keep next to a flame
  if (s.ice === 3 && (!s.bracket || s.open.includes('noon'))) s.ice = 1;
  return s;
}
/** What of this room's things is in your pockets, going by what has happened. */
export const carriedHall = ({ hall: h }: State): Partial<Record<HallItem, boolean>> => ({ mold: h.ice === 1, moldwater: h.ice === 2, icekey: h.ice === 3, pull: h.pull === 1, greenkey: h.green === 2, modelkey: h.model === 1 });
/** whether a pane that was won in another room already hangs here */
export const hung = (s: State, p: Pane) => s.hall.panes.includes(p);

const LOTS: Lot[] = [];
const STEPS: Step[] = [];
export const HALL: Book = { name: 'The Hall of Other Weather', lots: LOTS, steps: STEPS, done: 'The hall has shown you what it has. Try the doors.' };
