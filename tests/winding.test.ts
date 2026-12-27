import { describe, expect, it } from 'vitest';
import { flat, folded, N, reading, type Tucked } from '../src/puzzles/fold.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { complete, enter, SCHEDULE, type Filled, blank } from '../src/puzzles/schedule.ts';
import { LATE, MARKS, NOTCHES, same, start, type Setting } from '../src/puzzles/signer.ts';
import { BOOKS } from '../src/story/books.ts';
import { step } from '../src/story/hints.ts';
import { lot } from '../src/story/lots.ts';
import { carried, fresh, repair, type State } from '../src/story/state.ts';
import { dawn, freshWinding, ready, repairWinding, WINDING } from '../src/story/winding.ts';

const CLAUSE = [0, 3, 5, 7, 9], shut = (): Tucked => flat().map((_, i) => !CLAUSE.includes(i));
describe('the page', () => {
  it('one way to fold it is right, with or without its last line', () => {
    let n = 0;
    for (let b = 0; b < 1 << N; b++) if (folded(flat().map((_, i) => !!(b & (1 << i))))) n++;
    expect(n).toBe(2);
    expect(reading(shut())).toBe('Whatever the Appraiser enters in the ledger as being of no value shall remain with the house.');
  });
});
describe('the signing machine', () => {
  const all: Setting[] = []; for (let across = 1; across <= NOTCHES; across++) for (let up = 1; up <= NOTCHES; up++) for (const late of LATE) all.push({ across, up, late });
  it('starts with a wrong one, and each mark is drawn by one pair of weights in lowest terms', () => {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    MARKS.forEach((m) => {
      expect(same(start(), m)).toBe(false);
      const l = all.filter((s) => same(s, m)); expect(l.some((s) => s.across === m.across && s.up === m.up && s.late === m.late)).toBe(true);
      for (const s of l) { const g = gcd(s.across, s.up); expect([s.across / g, s.up / g]).toEqual([m.across, m.up]); }
    });
  }, 30_000);
});
describe('the schedule', () => {
  it('asks for things that are in the ledger of the room it says', () => {
    for (const l of SCHEDULE) { expect(BOOKS[l.room].lots.some((q) => q.id === l.lot), l.lot).toBe(true); expect(lot(l.lot).name).toBe(l.called); expect(l.text.length).toBeLessThanOrEqual(110); }
    expect(new Set(SCHEDULE.map((l) => l.room)).size).toBe(SCHEDULE.length);
  });
  it('dries in threes, whatever order it is filled in', () => {
    let f: Filled = blank(); const dried: number[] = [];
    [...SCHEDULE.keys()].reverse().forEach((i) => { const r = enter(f, i, SCHEDULE[i].lot); f = r.f; if (r.dried) dried.push(r.dried); });
    expect(complete(f)).toBe(true); expect(dried.reduce((a, b) => a + b, 0)).toBe(SCHEDULE.length);
    expect(enter(f, 0, 'coat').f.names[0]).toBe(SCHEDULE[0].lot);
    let g: Filled = blank(); g = enter(g, 0, 'coat').f; expect(complete(g)).toBe(false); g = enter(g, 0, SCHEDULE[0].lot).f; expect(g.names[0]).toBe(SCHEDULE[0].lot);
  });
});

const base = (): State => ({ ...fresh(), at: 'winding', pocket: true, cabinet: true, scale: true, lamp: true, moth: true, sheet: true, fire: true, painted: true, key: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, said: ['ember'] });
const WALK: [string, (s: State) => void][] = [
  ['w-letter', (s) => { s.winding.seen = s.winding.letter = true; }],
  ['w-fold', (s) => { s.winding.tucked = shut(); s.winding.clause = true; }],
  ['w-schedule', (s) => { SCHEDULE.forEach((l, i) => { const r = enter(s.winding, i, l.lot); s.winding.names = r.f.names; s.winding.dry = r.f.dry; }); }],
  ['w-marks', (s) => { s.winding.marks = 3; }],
  ['w-slip', (s) => { s.winding.slip = 1; }],
  ['w-paste', (s) => { s.winding.slip = 2; s.winding.breath = 1; }],
  ['w-wax', (s) => { s.winding.wax = true; }],
  ['w-breath', (s) => { s.winding.breath = 2; }],
  ['w-seal', (s) => { s.winding.breath = 3; }],
  ['w-wind', (s) => { s.winding.wound = true; }],
  ['w-first', (s) => { s.winding.first = true; }],
  ['w-sign', (s) => { s.winding.sign = 'M10 10L200 60'; s.winding.done = true; }],
];
describe('the Winding Room from start to end', () => {
  it('has the right hint before each step, comes back as it was, and gets lighter', () => {
    expect(WALK.map(([id]) => id)).toEqual(WINDING.steps.map((x) => x.id));
    const s = base(); let light = dawn(s.winding);
    for (const [id, act] of WALK) {
      expect(step(s, 'winding')?.id).toBe(id); act(s); s.has = carried(s);
      expect(repair(JSON.parse(JSON.stringify(s))), id).toEqual(s);
      expect(dawn(s.winding), id).toBeGreaterThanOrEqual(light); light = dawn(s.winding);
    }
    expect(step(s, 'winding')).toBeNull(); expect(light).toBe(1); expect(s.has).toEqual(['ember']);
  });
  it('the signature can be made before the page is even unfolded', () => {
    const s = base(); s.winding.marks = 3; s.winding.slip = 1; s.has = carried(s); expect(s.has).toContain('slip'); expect(repair(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(step(s, 'winding')?.id).toBe('w-letter'); expect(ready(s.winding)).toBe(false);
  });
  it('puts right what can’t be', () => {
    const junk = [undefined, null, true, -1, NaN, 'x', [], {}, [null, 'word', 99], 7];
    for (const k of Object.keys(freshWinding())) for (const j of junk) { const w = repairWinding({ ...freshWinding(), [k]: j }); expect(repairWinding(w)).toEqual(w); }
    const w = repairWinding({ done: true, wound: true, slip: 2, marks: 3 }); expect([w.done, w.wound, w.slip]).toEqual([false, false, 1]);
  });
  it('every line fits on a phone', () => { for (const l of WINDING.lots) expect(l.say.length, l.id).toBeLessThanOrEqual(150); });
});
