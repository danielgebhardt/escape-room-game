import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cut, moving, runTweens, tween, wait } from '../src/core/tween.ts';
import { BEFORE_KEY, DAMAGED_KEY, SAVE_KEY } from '../src/name.ts';
import { balks, HOME, LAMPED, NOOKS, plan, runs, WAYS, type Inch, type Nook } from '../src/puzzles/inch.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { PLACES, type PlaceId } from '../src/story/book.ts';
import { BOOKS } from '../src/story/books.ts';
import { heed, step } from '../src/story/hints.ts';
import { before, bringBack, damaged, fresh, read, repair, setAside, stale, write, YOUNG, type State } from '../src/story/state.ts';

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
    kept.set(SAVE_KEY, '{"v":1,"time":'); expect(damaged()).toBe('copied'); expect(read()).toBeNull(); expect(kept.get(DAMAGED_KEY)).toBe('{"v":1,"time":');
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

describe('the same game in two windows', () => {
  /** the game as another window sees it: the same storage, a stamp of its own */
  const other = async () => { vi.resetModules(); return import('../src/story/state.ts'); };
  it('an old window never writes over what a newer one has done', async () => {
    write({ ...fresh(), time: 100 }); const b = await other();
    expect(b.read()?.time).toBe(100); expect(b.write({ ...fresh(), time: 200, pocket: true })).toBe(true);
    expect(stale()).toBe(true); expect(write({ ...fresh(), time: 101 })).toBe('stale'); expect(JSON.parse(kept.get(SAVE_KEY)!).time).toBe(200);
    // whoever reads the newer game can go on with it, and then the other one is behind
    expect(read()?.pocket).toBe(true); expect(write({ ...fresh(), time: 300 })).toBe(true); expect(b.write({ ...fresh(), time: 201 })).toBe('stale');
  });
  it('a window that still has an older version of the game open is noticed as well', () => {
    write({ ...fresh(), time: 100 }); kept.set(SAVE_KEY, JSON.stringify({ ...fresh(), time: 900 })); expect(write({ ...fresh(), time: 101 })).toBe('stale'); expect(read()?.time).toBe(900); expect(write({ ...fresh(), time: 901 })).toBe(true);
  });
});

describe('no room left', () => {
  const real = localStorage.setItem;
  /** only this many characters fit, keys not counted */
  const room = (n: number) => { localStorage.setItem = (k, v) => { let sum = v.length; for (const [q, x] of kept) if (q !== k) sum += x.length; if (sum > n) throw new Error('QuotaExceededError'); kept.set(k, v); }; };
  afterEach(() => { localStorage.setItem = real; });
  const long = { ...fresh(), time: 5000, pocket: true, said: Array.from({ length: 40 }, (_, i) => `line${i}`) };
  it('a game that can\'t be set aside is not given up', () => { write(long); room(JSON.stringify(long).length + 60); expect(setAside(long)).toBe(false); expect(read()?.time).toBe(5000); });
  it('bringing back the game before either works or changes nothing', () => {
    setAside({ ...fresh(), time: 3000 }); const now = { ...fresh(), time: 700 }; write(now); const all = JSON.stringify([...kept]);
    room([...kept.values()].join('').length + 20); expect(bringBack({ ...long, time: 900 })).toBeNull(); expect(JSON.stringify([...kept])).toBe(all);
  });
  it('says so when a damaged game can\'t be copied', () => { const bad = `{"v":1,${'x'.repeat(500)}`; kept.set(SAVE_KEY, bad); room(600); expect(damaged()).toBe('lost'); expect(kept.get(SAVE_KEY)).toBe(bad); });
});

describe('a kept game with something wrong in it', () => {
  const door = { ...fresh(), at: 'winding', door: true, fitted: true, knob: true, ticket: 'given', face: true, gear: true, staff: true, layout: { ...ANSWER } };
  it('names of the ledger that there aren\'t are left out', () => {
    const s = repair({ ...door, lots: ['coat', 'no such lot', 'constructor', 'letter'], winding: { seen: true, letter: true, clause: true, names: ['reception', 'no such lot', null, null, null, null] } })!;
    expect(s.lots).toEqual(['coat', 'letter']); expect(s.winding.names.filter(Boolean)).toEqual(['reception']);
  });
  it('the key of ice keeps, unless there is a flame near it', () => {
    const at = (ember: number[], hall: object) => repair({ ...door, at: 'hall', scale: true, said: ['ember'], conservatory: { seen: true, wound: true, ember }, hall: { seen: true, letter: true, ice: 3, ...hall } })!.hall.ice;
    expect(at([0, 0, 0, 1], { bracket: false, open: ['snow'] })).toBe(3); expect(at([0, 0, 0, 0], { bracket: true, open: ['snow'] })).toBe(3);
    expect(at([0, 0, 0, 0], { bracket: false, open: ['snow'] })).toBe(1); expect(at([0, 0, 0, 1], { bracket: false, open: ['noon'] })).toBe(1);
  });
});

describe('the butler knows where things are', () => {
  const third = (s: State, at: PlaceId, id: string) => { const st = BOOKS[at].steps.find((x) => x.id === id)!; return st.last?.(s) ?? st.lines[2]; };
  it('the ember', () => {
    const s = fresh(); s.scale = true; s.said = ['ember']; s.has = ['ember'];
    for (const id of ['k_candle', 'k_fire']) expect(third(s, 'kitchen', id)).not.toMatch(/bracket|round bed/);
    s.hall.bracket = true; s.has = []; for (const id of ['k_candle', 'k_fire']) expect(third(s, 'kitchen', id), id).toMatch(/iron bracket/);
    s.hall.bracket = false; s.conservatory.ember = [0, 0, 0, 1]; for (const id of ['k_candle', 'k_fire']) expect(third(s, 'kitchen', id), id).toMatch(/round bed/);
    // nothing warm is with you any more, so the mold can go to the snow at once
    s.hall.ice = 2; expect(BOOKS.hall.steps.find((x) => x.id === 'h-flame')!.open(s)).toBe(false); expect(BOOKS.hall.steps.find((x) => x.id === 'h-freeze')!.open(s)).toBe(true);
  });
  it('the ember in the wrong winter of the bed', () => {
    const s = fresh(); s.conservatory.bulb = 2; for (const e of [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 1, -1, 1]]) { s.conservatory.ember = e; expect(third(s, 'conservatory', 'cv-warm'), e.join()).toMatch(/dig it up\. Then go to First Winter/); }
    s.conservatory.ember = [0, 0, 0, 0]; expect(third(s, 'conservatory', 'cv-warm')).toMatch(/^In First Winter/); s.hall.bracket = true; expect(third(s, 'conservatory', 'cv-warm')).toMatch(/iron bracket.*First Winter/);
  });
  it('the mouse: what he says works from wherever she is', () => {
    const at: [Nook, Nook][] = NOOKS.filter((n) => n !== 'attic').flatMap((n) => WAYS[n].filter((f) => f !== 'attic').map((f) => [n, f] as [Nook, Nook]));
    for (const [a, from] of at) for (const l0 of [null, ...LAMPED]) for (const l1 of [null, ...LAMPED]) {
      if ((l0 && l0 === l1) || l0 === a || l1 === a) continue;
      const lamps: (Nook | null)[] = [l0, l1], moves = plan({ at: a, from }, lamps)!; expect(moves, `${a} ${from} ${lamps}`).toBeTruthy();
      let m: Inch = { at: a, from }, dined = false;
      for (const q of moves) {
        const i = q.from ? lamps.indexOf(q.from) : lamps.indexOf(null); expect(i).toBeGreaterThanOrEqual(0);
        if (q.from && q.to) { lamps[i] = null; m = runs(m, (x) => lamps.includes(x), true).end; }
        lamps[i] = q.to; const run = runs(m, (x) => lamps.includes(x), true); m = run.end; dined = run.dined;
      }
      expect(dined, `${a} ${from}`).toBe(true); expect(moves.length).toBeLessThan(7);
    }
  });
});
