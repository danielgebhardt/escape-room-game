/** What a game remembers: plain data, saved after every change. Nothing here draws. */
import { BEFORE_KEY, DAMAGED_KEY, SAVE_KEY } from '../name.ts';
import { BELLS, SONG } from '../puzzles/bird.ts';
import { fits, GEARS, EGG_GEAR, PEGS, run, whole, type Layout } from '../puzzles/gears.ts';
import { START_TILT, START_TURN } from '../puzzles/moth.ts';
import { allPainted, START, type Table } from '../puzzles/painting.ts';
import { CURIOS, type Curio } from '../puzzles/scale.ts';
import { PLACES, type PlaceId } from './book.ts';
import { carriedConservatory, CONSERVATORY_ITEMS, freshConservatory, repairConservatory, type ConservatoryState } from './conservatory.ts';
import { carriedHall, freshHall, HALL_ITEMS, repairHall, type HallState } from './hall.ts';
import { carriedKitchen, freshKitchen, KITCHEN_ITEMS, repairKitchen, type KitchenState } from './kitchen.ts';
import { carriedModel, freshModel, MODEL_ITEMS, repairModel, type ModelState } from './model.ts';
import { carriedNursery, freshNursery, NURSERY_ITEMS, repairNursery, type NurseryState } from './nursery.ts';
import { known } from './lots.ts';
import { carriedWinding, freshWinding, repairWinding, WINDING_ITEMS, type WindingState } from './winding.ts';

export const RECEIVING_ITEMS = ['smallkey', 'ember', 'windkey', 'egg', 'gear', 'ticket', 'knob', 'note', 'sheet'] as const;
export type ReceivingItem = (typeof RECEIVING_ITEMS)[number];
/** things you carry, in the order they are shown */
export const ITEMS = [...RECEIVING_ITEMS, ...HALL_ITEMS, ...KITCHEN_ITEMS, ...CONSERVATORY_ITEMS, ...MODEL_ITEMS, ...NURSERY_ITEMS, ...WINDING_ITEMS] as const;
export type Item = (typeof ITEMS)[number];
/** what goes with you from the Receiving Room into the rest of the house; its papers and small keys stay behind */
const GOES_ALONG: readonly Item[] = ['ember', 'windkey'];

export interface State {
  v: 1;
  /** the room you are in */
  at: PlaceId;
  /** seconds played */
  time: number;
  has: Item[];
  /** the coat's pocket has been emptied */
  pocket: boolean;
  cabinet: boolean;
  pan: Curio[];
  scale: boolean;
  lamp: boolean;
  turn: number;
  tilt: number;
  moth: boolean;
  sheet: boolean;
  fire: boolean;
  table: Table;
  /** the painting has let go of the key */
  painted: boolean;
  key: boolean;
  bird: boolean;
  struck: number[];
  song: boolean;
  egg: boolean;
  eggOpen: boolean;
  staff: boolean;
  gear: boolean;
  layout: Layout;
  face: boolean;
  ticket: 'slot' | 'held' | 'given';
  knob: boolean;
  fitted: boolean;
  door: boolean;
  hall: HallState;
  kitchen: KitchenState;
  conservatory: ConservatoryState;
  model: ModelState;
  nursery: NurseryState;
  winding: WindingState;
  /** ids of what has been written into the ledger, in order */
  lots: string[];
  /** what the player was last busy with, for the butler */
  mind: string;
  /** how many hints were given for each step */
  hints: Record<string, number>;
  /** small one-time lines and lessons */
  said: string[];
}

export const fresh = (): State => ({
  v: 1, at: 'receiving', time: 0, has: [], pocket: false, cabinet: false, pan: [], scale: false, lamp: false, turn: START_TURN, tilt: START_TILT, moth: false, sheet: false, fire: false,
  table: { ...START, candles: [...START.candles] }, painted: false, key: false, bird: false, struck: [], song: false, egg: false, eggOpen: false, staff: false, gear: false,
  layout: {}, face: false, ticket: 'slot', knob: false, fitted: false, door: false,
  hall: freshHall(), kitchen: freshKitchen(), conservatory: freshConservatory(), model: freshModel(), nursery: freshNursery(), winding: freshWinding(), lots: [], mind: '', hints: {}, said: [],
});

const num = (v: unknown, or: number) => (typeof v === 'number' && Number.isFinite(v) ? v : or);
/** Makes a sound game out of whatever was stored; what can't be true is put right, so nobody is ever stuck. */
export function repair(raw: unknown): State | null {
  if (!raw || typeof raw !== 'object' || (raw as State).v !== 1) return null;
  const r = raw as Partial<State>, s = fresh();
  for (const k of ['pocket', 'cabinet', 'scale', 'lamp', 'moth', 'sheet', 'fire', 'painted', 'key', 'bird', 'song', 'egg', 'eggOpen', 'staff', 'gear', 'face', 'knob', 'fitted', 'door'] as const) s[k] = r[k] === true;
  s.time = Math.max(0, num(r.time, 0)); s.turn = num(r.turn, s.turn); s.tilt = num(r.tilt, s.tilt);
  s.pan = Array.isArray(r.pan) ? CURIOS.filter((c) => r.pan!.includes(c)) : [];
  const t = r.table;
  if (t) s.table = { clock: ((Math.round(num(t.clock, START.clock)) % 720) + 720) % 720, globe: num(t.globe, START.globe), bust: num(t.bust, START.bust), candles: START.candles.map((_, i) => t.candles?.[i] === true) };
  s.struck = Array.isArray(r.struck) ? r.struck.filter((b) => Number.isInteger(b) && b >= 0 && b < BELLS).slice(0, s.song ? SONG.length : SONG.length - 1) : [];
  if (r.layout && typeof r.layout === 'object') for (const [k, g] of Object.entries(r.layout)) if (PEGS[Number(k)] && GEARS[g] && !Object.values(s.layout).includes(g) && (g !== EGG_GEAR || s.gear) && fits(s.layout, Number(k), g)) s.layout[Number(k)] = g;
  if (s.face && !whole(run(s.layout))) s.face = false;
  s.ticket = r.ticket === 'given' && s.face ? 'given' : r.ticket === 'held' || r.ticket === 'given' ? 'held' : 'slot';
  if (Array.isArray(r.lots)) s.lots = [...new Set(r.lots.filter((x) => typeof x === 'string' && known(x)))];
  if (Array.isArray(r.said)) s.said = [...new Set(r.said.filter((x) => typeof x === 'string'))];
  if (typeof r.mind === 'string') s.mind = r.mind;
  if (r.hints && typeof r.hints === 'object') for (const [k, v] of Object.entries(r.hints)) s.hints[k] = num(v, 0);
  // a table that matches by firelight has done its work
  if (s.fire && allPainted(s.table)) s.painted = true;
  // what comes later needs what comes before
  if (s.door) s.fitted = true;
  if (s.fitted) s.knob = true;
  if (s.ticket !== 'given') s.knob = s.fitted = s.door = false;
  s.hall = repairHall(r.hall); s.kitchen = repairKitchen(r.kitchen); s.conservatory = repairConservatory(r.conservatory); s.model = repairModel(r.model); s.nursery = repairNursery(r.nursery); s.winding = repairWinding(r.winding);
  // a line on the page with a name that no ledger has is empty
  s.winding.names = s.winding.names.map((n) => (n && known(n) ? n : null));
  // games that were over before this was kept: the clock stops now
  if (s.winding.done && !s.winding.ended) s.winding.ended = s.time;
  if (s.hall.panes.includes('tide')) s.kitchen = repairKitchen({ ...s.kitchen, pane: true });
  if (s.hall.panes.includes('spring')) s.conservatory = repairConservatory({ ...s.conservatory, pane: true });
  s.at = s.door && PLACES.includes(r.at as PlaceId) ? (r.at as PlaceId) : 'receiving';
  thaw(s);
  s.has = carried(s);
  return s;
}
/** The key of ice doesn't keep next to a flame, wherever the two of them are. Says whether it has just run away. */
export function thaw(s: State): boolean {
  if (s.hall.ice !== 3 || !(s.hall.open.includes('noon') || carried(s).includes('ember'))) return false;
  s.hall.ice = 1; return true;
}
/** What must be in your pockets, going by what has happened. */
export function carried(s: State): Item[] {
  const h: Record<ReceivingItem, boolean> = {
    smallkey: s.pocket && !s.cabinet, note: s.pocket, ember: s.scale && s.said.includes('ember') && !s.hall.bracket, sheet: s.sheet, windkey: s.key, egg: s.egg && !s.eggOpen, gear: s.eggOpen && !s.gear,
    ticket: s.ticket === 'held', knob: s.knob && !s.fitted,
  };
  if (s.at !== 'receiving') for (const i of RECEIVING_ITEMS) if (!GOES_ALONG.includes(i)) h[i] = false;
  const all: Partial<Record<Item, boolean>> = { ...h, ...carriedHall(s), ...carriedKitchen(s), ...carriedConservatory(s), ...carriedModel(s), ...carriedNursery(s), ...carriedWinding(s) };
  if (s.hall.gate) all.stairkey = false;
  if (s.winding.wound) all.windkey = false;
  return ITEMS.filter((i) => all[i]);
}
export const hasEmber = (s: State) => s.has.includes('ember');

const parse = (t: string | null): State | null => { try { return repair(JSON.parse(t ?? 'null')); } catch { return null; } };
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string | null): boolean => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } };

/**
 * Two windows can have the same game open. Each remembers what it last read or wrote, and one that finds anything else there has an old game:
 * it must never write that over the newer one.
 */
let mine = get(SAVE_KEY);
/** whether another window has gone on with the game since this one last read or wrote it */
export const stale = () => { const now = get(SAVE_KEY); return now !== null && now !== mine; };

/** Whether a game is kept that can't be read. It is copied aside before anything is written over it, if there is room for that. */
export function damaged(): 'copied' | 'lost' | null {
  const t = get(SAVE_KEY); if (!t || t === 'null' || parse(t)) return null;
  return get(DAMAGED_KEY) === t || put(DAMAGED_KEY, t) ? 'copied' : 'lost';
}
/** The kept game. */
export function read(): State | null { damaged(); mine = get(SAVE_KEY); return parse(mine); }
/** a new game this young doesn't push the one before it aside, and still offers it */
export const YOUNG = 600;
/** The game that the last Start over put aside. */
export const before = () => parse(get(BEFORE_KEY));
/** Puts a game aside for a new one; a game only just begun doesn't take the place of a longer one. Says whether nothing will be lost now. */
export function setAside(s: State): boolean {
  const b = before(); if (b && s.time < YOUNG && b.time > s.time) return true;
  return put(BEFORE_KEY, JSON.stringify(s));
}
/** Goes back to the game put aside; the one played now takes its place there. If there is no room for that, everything stays as it was. */
export function bringBack(now: State | null): State | null {
  const b = before(), old = get(SAVE_KEY); if (!b || write(b) !== true) return null;
  if (put(BEFORE_KEY, now && JSON.stringify(now))) return b;
  if (put(SAVE_KEY, old)) mine = old; return null;
}
/** Keeps a game. `stale` = another window has gone on with it, and nothing was written. */
export function write(s: State): boolean | 'stale' {
  if (stale()) return 'stale';
  const t = JSON.stringify(s); if (!put(SAVE_KEY, t)) return false;
  mine = t;
  return true;
}
