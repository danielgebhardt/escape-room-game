import { describe, expect, it } from 'vitest';
import { HOME, LAMPED, runs, type Inch, type Nook } from '../src/puzzles/inch.ts';
import { content, FIGURES, LOOKS, sees, STARS, type Figure, type Stand } from '../src/puzzles/watchers.ts';
import { hint, step } from '../src/story/hints.ts';
import { ANSWER, AWAY, free, freshModel, HAND, LAMP, MODEL_ITEMS, on, repairModel, standing } from '../src/story/model.ts';
import { carried, fresh, repair, type State } from '../src/story/state.ts';

describe('the Audience', () => {
  const all: Stand[] = [];
  const go = (i: number, s: Stand, left: readonly number[]) => { if (i === FIGURES.length) { all.push(s); return; } for (const h of left) go(i + 1, { ...s, [FIGURES[i]]: h }, left.filter((x) => x !== h)); };
  go(0, {}, STARS);
  it('has two ways to be content among all 2520, and the hint gives one of them', () => {
    const good = all.filter(content);
    expect(all).toHaveLength(2520);
    expect(good).toHaveLength(2);
    expect(good).toContainEqual(ANSWER);
    // a single ring of looks, not two small ones
    for (const g of good) { let f: Figure = FIGURES[0], n = 0; do { f = sees(g, f)!; n++; } while (f !== FIGURES[0]); expect(n).toBe(5); }
  });
  it('is not content at the start, and both the empress and the thimble have to move', () => {
    const m = freshModel();
    for (const g of all.filter(content)) { expect(Object.values(g)).not.toContain(m.at.empress); expect(g.empress).not.toBe(m.at.empress); expect(Object.values(g)).toContain(m.thimble); }
    expect(new Set(Object.values(LOOKS)).size).toBe(5);
  });
});

describe('Inch', () => {
  type S = { m: Inch; l: [Nook | null, Nook | null] };
  const key = (s: S) => `${s.m.at},${s.m.from},${[...s.l].sort().join('+')}`;
  /** every state that can come up, and how many changes of a lamp it takes to get there */
  const reach = (start: S, dark: boolean, cheese: boolean) => {
    const seen = new Map([[key(start), { s: start, n: 0 }]]), todo = [start]; let best = Infinity;
    for (let s = todo.shift(); s; s = todo.shift()) {
      const n = seen.get(key(s))!.n + 1;
      for (const i of [0, 1] as const) for (const r of [null, ...LAMPED]) {
        if (r === s.l[i] || (r && r === s.l[1 - i])) continue;
        const l: S['l'] = [...s.l]; l[i] = r;
        const lit = (x: Nook) => (x === 'attic' ? !dark : l.includes(x)), e = runs(s.m, lit, cheese);
        if (e.dined) { best = Math.min(best, n); continue; }
        const t: S = { m: e.end, l };
        if (!seen.has(key(t))) { seen.set(key(t), { s: t, n }); todo.push(t); }
      }
    }
    return { seen, best };
  };
  it('can be brought to dinner from wherever she is, and never by accident of a single lamp', () => {
    const a = reach({ m: HOME, l: [null, null] }, true, true);
    expect(a.best).toBeGreaterThanOrEqual(4);
    for (const { s } of a.seen.values()) expect(reach(s, true, true).best, key(s)).toBeLessThan(9);
  });
  it('never goes up into the light, and does not stay for an empty dish', () => {
    expect(reach({ m: HOME, l: [null, null] }, false, true).best).toBe(Infinity);
    expect(reach({ m: HOME, l: [null, null] }, true, false).best).toBe(Infinity);
    expect(runs({ at: 'hall', from: 'receiving' }, (r) => r === 'hall' || r === 'conservatory', false)).toEqual({ path: ['attic', 'kitchen'], end: HOME, dined: false });
  });
  it('does what the hint says', () => {
    let m = HOME; const put = (...l: Nook[]) => { const e = runs(m, (r) => l.includes(r), true); m = e.end; return e; };
    expect(put('kitchen').end.at).toBe('receiving');
    expect(put('kitchen', 'receiving').end.at).toBe('hall');
    expect(put('conservatory', 'receiving').end.at).toBe('hall');
    expect(put('conservatory', 'hall').dined).toBe(true);
  });
});

/** the room from start to end */
export const WALK: [string, (s: State) => void][] = [
  ['mwind', (s) => { s.model.wound = true; }],
  ['mmove', (s) => { s.model.moved = true; }],
  ['mkeydown', (s) => { s.model.cup = 1; }],
  ['mcupboard', (s) => { s.model.cup = 2; }],
  ['mfigures', (s) => { s.model.box = true; for (const f of ['admiral', 'baker', 'clerk'] as const) s.model.at[f] = HAND; s.model.mail = 1; }],
  ['mdancer', (s) => { s.model.at.dancer = HAND; }],
  ['mgrow', (s) => { s.model.small = false; }],
  ['maudience', (s) => { s.model.thimble = HAND; Object.assign(s.model.at, ANSWER); s.model.eye = true; }],
  ['mtin', (s) => { s.model.tin = true; }],
  ['mcheese', (s) => { s.model.cheese = true; }],
  ['mdark', (s) => { s.model.thimble = LAMP; }],
  ['minch', (s) => { s.model.lamps = ['conservatory', 'hall']; s.model.inch = { at: 'attic', from: 'hall' }; s.model.dined = true; }],
  ['mtake', (s) => { s.model.tiny = 1; }],
  ['msmall', (s) => { s.model.key = true; }],
];
const begin = (): State => ({ ...fresh(), pocket: true, face: false, at: 'model' });

describe('the Model Room as a story', () => {
  it('has a hint for every step, the right one at the right time', () => {
    const s = begin();
    for (const [id, act] of WALK) { expect(step(s, 'model')?.id).toBe(id); act(s); }
    expect(hint(s, 'model').id).toBeNull();
  });
  it('comes back as it was, at every step', () => {
    const s = begin();
    for (const [id, act] of WALK) { act(s); expect(repairModel(JSON.parse(JSON.stringify(s.model))), id).toEqual(s.model); }
    s.model.key = false; s.model.tiny = 2; s.model.lie = 2; expect(repairModel(JSON.parse(JSON.stringify(s.model)))).toEqual(s.model);
  });
  it('keeps small things here, and only lets the stair key out', () => {
    const s = begin();
    for (const [, act] of WALK) { act(s); s.at = 'hall'; expect(carried(s).filter((i) => (MODEL_ITEMS as readonly string[]).includes(i))).toEqual(s.model.key ? ['stairkey'] : []); s.at = 'model'; }
  });
  it('cannot be broken by anything that is stored', () => {
    const junk = [undefined, null, true, false, -1, -2, -3, 0, 1, 2, 3, 9, NaN, 'x', 'attic', [], {}, ['hall', 'hall'], ['attic', 'x'], { admiral: 3, baker: 3, clerk: 'x' }, { at: 'attic', from: 'hall' }, { at: 'hall', from: 'kitchen' }];
    const s = begin(), states = [structuredClone(s.model)]; for (const [, act] of WALK) { act(s); states.push(structuredClone(s.model)); }
    for (const base of states) for (const k of Object.keys(freshModel())) for (const j of junk) {
      const m = repairModel({ ...base, [k]: j }), why = `${k} ${JSON.stringify(j)}`;
      expect(repairModel(m), why).toEqual(m);
      const at = [...Object.values(m.at), m.thimble].filter((h) => h >= 0);
      expect(new Set(at).size, why).toBe(at.length);
      for (const h of at) expect(STARS).toContain(h);
      if (m.eye) expect(content(standing(m)), why).toBe(true);
      if (m.box) for (const f of FIGURES) if (f !== 'dancer') expect(m.at[f], why).not.toBe(AWAY);
      if (m.tiny === 2 && !m.key) expect(on(m, m.lie), why).toBe('key');
      if (!m.key && m.tiny === 0) expect(free(m).length, why).toBeGreaterThan(0);
      expect(repair({ ...begin(), model: m }), why).not.toBeNull();
    }
  });
});
