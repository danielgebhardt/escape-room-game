import { beforeEach, describe, expect, it } from 'vitest';
import { cut, moving, runTweens, tween, wait } from '../src/core/tween.ts';
import { BEFORE_KEY, DAMAGED_KEY, SAVE_KEY } from '../src/name.ts';
import { balks, HOME, LAMPED, runs, type Inch, type Nook } from '../src/puzzles/inch.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { PLACES } from '../src/story/book.ts';
import { BOOKS } from '../src/story/books.ts';
import { heed, step } from '../src/story/hints.ts';
import { before, bringBack, damaged, fresh, read, repair, setAside, write, YOUNG } from '../src/story/state.ts';

const kept = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, String(v)), removeItem: (k: string) => void kept.delete(k) } });
beforeEach(() => kept.clear());

describe('starting over', () => {
  it('sets the game aside, and it can be brought back', () => {
    const s = { ...fresh(), time: 5000, pocket: true }; write(s); setAside(s); write(fresh());
    expect(read()?.time).toBe(0); expect(before()?.time).toBe(5000);
    expect(bringBack({ ...fresh(), time: 60 })?.pocket).toBe(true); expect(read()?.time).toBe(5000);
  });
  it('a game that has hardly begun never takes the place of a long one', () => {
    setAside({ ...fresh(), time: 5000 }); setAside({ ...fresh(), time: YOUNG - 1 }); expect(before()?.time).toBe(5000);
  });
  it('a game that can\'t be read is copied, never thrown away', () => {
    kept.set(SAVE_KEY, '{"v":1,"time":'); expect(damaged()).toBe(true); expect(read()).toBeNull(); expect(kept.get(DAMAGED_KEY)).toBe('{"v":1,"time":');
    write(fresh()); expect(kept.get(DAMAGED_KEY)).toBe('{"v":1,"time":'); expect(kept.has(BEFORE_KEY)).toBe(false);
  });
});

describe('the end', () => {
  const door = { ...fresh(), door: true, fitted: true, knob: true, ticket: 'given', face: true, gear: true, staff: true, layout: { ...ANSWER } };
  const over = { seen: true, letter: true, clause: true, names: ['reception', 'h-balloon', 'k_soup', 'cv-lily', 'minch', 'n-cloth'], dry: Array(6).fill(true), marks: 3, slip: 2, wax: true, breath: 3, wound: true, first: true, sign: 'M0 0L9 9', done: true };
  it('is shown again to whoever left in the middle of it, and not to those who saw it before this was kept', () => {
    const at = (winding: object) => repair({ ...door, winding })!.winding;
    expect(at(over)).toMatchObject({ done: true, shown: true });
    expect(at({ ...over, shown: false })).toMatchObject({ done: true, shown: false });
    expect(at({ ...over, shown: true }).shown).toBe(true); expect(at({ ...over, done: false }).shown).toBe(false);
  });
  it('stops the clock, also in a game that was over before the time was kept', () => {
    const at = (time: number, winding: object) => repair({ ...door, time, winding })!;
    const old = at(7200, over); expect(old.winding.ended).toBe(7200); expect(at(9000, old.winding).winding.ended).toBe(7200);
    expect(at(7200, { ...over, done: false, ended: 50 }).winding.ended).toBe(0);
  });
});

describe('things that take time', () => {
  it('can be cut short, and nothing after them happens', async () => {
    let n = 0; void tween(1, () => {}).then(() => n++); void wait(0.1).then(() => n++); runTweens(0.05); expect(moving()).toBe(true);
    expect(cut()).toBe(true); runTweens(5); await Promise.resolve(); await Promise.resolve(); expect([n, moving(), cut()]).toEqual([0, false, false]);
  });
});

describe('the butler follows the player', () => {
  it('names only steps and parts of a room that there are', () => {
    for (const p of PLACES) { const b = BOOKS[p]; if (!b.minds) continue; const parts = new Set(b.steps.map((x) => x.about)); expect(parts.size, p).toBeGreaterThan(1); }
  });
  it('in the first room', () => {
    const s = { ...fresh(), pocket: true, cabinet: true, scale: true, has: ['ember' as const] };
    expect(step(s, 'receiving')?.id).toBe('lamp'); heed(s, 'receiving', 'canvas'); expect(step(s, 'receiving')?.id).toBe('fire');
    s.fire = true; heed(s, 'receiving', 'hub'); expect(step(s, 'receiving')?.id).toBe('table');
    // the bird can't be wound yet
    heed(s, 'receiving', 'bird'); expect(step(s, 'receiving')?.id).toBe('lamp');
  });
  it('among the four winters', () => {
    const s = fresh(), c = s.conservatory; heed(s, 'conservatory', 'acorn'); expect(step(s, 'conservatory')?.id).toBe('cv-wind');
    c.wound = true; c.can = true; expect(step(s, 'conservatory')?.id).toBe('cv-acorn'); heed(s, 'conservatory', 'bed'); expect(step(s, 'conservatory')?.id).toBe('cv-sow');
  });
  it('in the last room', () => {
    const s = fresh(); s.winding.letter = true; s.winding.marks = 2; expect(step(s, 'winding')?.id).toBe('w-fold'); heed(s, 'winding', 'signer'); expect(step(s, 'winding')?.id).toBe('w-marks');
  });
  it('and a part of a room means nothing in another', () => { const s = fresh(); s.mind = 'signer'; expect(step(s, 'receiving')?.id).toBe('coat'); });
});

describe('the mouse, with a lamp that can be taken away again', () => {
  type At = { m: Inch; lamps: (Nook | null)[] };
  const key = (a: At) => [a.m.at, a.m.from, ...a.lamps.map(String).sort()].join();
  const next = (a: At) => a.lamps.flatMap((was, i) => [null, ...LAMPED].filter((r) => r !== was && (r === null || !a.lamps.includes(r)) && (was === null || r === null)).map((r) => {
    const lamps = a.lamps.map((l, k) => (k === i ? r : l)), run = runs(a.m, (x) => lamps.includes(x), true); return { m: run.end, lamps, dined: run.dined };
  }));
  it('can be brought to the attic from wherever she has got to', () => {
    const seen = new Map<string, At>(), todo: At[] = [{ m: HOME, lamps: [null, null] }];
    while (todo.length) { const a = todo.pop()!; if (seen.has(key(a))) continue; seen.set(key(a), a); for (const n of next(a)) if (!n.dined) todo.push(n); }
    const far = (a: At) => { const was = new Set([key(a)]); let l = [a]; for (let d = 1; l.length; d++) { const q: At[] = []; for (const x of l) for (const n of next(x)) { if (n.dined) return d; if (!was.has(key(n))) { was.add(key(n)); q.push(n); } } l = q; } return Infinity; };
    expect(far({ m: HOME, lamps: [null, null] })).toBe(6); expect(Math.max(...[...seen.values()].map(far))).toBeLessThanOrEqual(8);
  });
  it('says so when the only dark way out is the one she came by', () => {
    expect(balks({ at: 'receiving', from: 'kitchen' }, (r) => r === 'receiving' || r === 'hall')).toBe(true);
    expect(balks({ at: 'receiving', from: 'kitchen' }, (r) => r !== 'attic')).toBe(false); expect(balks({ at: 'receiving', from: 'kitchen' }, (r) => r === 'receiving')).toBe(false);
  });
});
