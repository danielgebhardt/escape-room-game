import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { quotes } from '../src/core/quotes.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { PLACES } from '../src/story/book.ts';
import { BOOKS } from '../src/story/books.ts';
import { hint, step } from '../src/story/hints.ts';
import { STEPS } from '../src/story/receiving.ts';
import { carried, fresh, ITEMS, repair, type State } from '../src/story/state.ts';

/** the room from start to end, a step at a time: what is done, and the hint that is meant for the moment before it */
const WALK: [string, (s: State) => void][] = [
  ['coat', (s) => { s.pocket = true; }],
  ['cabinet', (s) => { s.cabinet = true; }],
  ['scale', (s) => { s.scale = true; s.pan = ['breath', 'word', 'wishbone', 'apology']; }],
  ['ember', (s) => { s.said.push('ember'); }],
  ['lamp', (s) => { s.lamp = true; }],
  ['moth', (s) => { s.moth = true; s.turn = 0; s.tilt = 0; }],
  ['sheet', (s) => { s.sheet = true; }],
  ['fire', (s) => { s.fire = true; }],
  ['table', (s) => { s.painted = true; s.table = { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }; }],
  ['key', (s) => { s.key = true; }],
  ['wind', (s) => { s.bird = true; }],
  ['song', (s) => { s.song = true; }],
  ['egg', (s) => { s.egg = true; }],
  ['open', (s) => { s.eggOpen = true; }],
  ['staff', (s) => { s.staff = true; }],
  ['gears', (s) => { s.gear = true; s.layout = { ...ANSWER }; s.face = true; }],
  ['ticket', (s) => { s.ticket = 'held'; }],
  ['present', (s) => { s.ticket = 'given'; }],
  ['take', (s) => { s.knob = true; }],
  ['door', (s) => { s.fitted = true; s.door = true; }],
];

describe('hints', () => {
  it('there is a hint for every step, and it is the one for what comes next', () => {
    expect(WALK.map(([id]) => id)).toEqual(STEPS.map((x) => x.id));
    const s = fresh();
    for (const [id, act] of WALK) { expect(step(s, 'receiving')?.id).toBe(id); act(s); s.has = carried(s); }
    expect(step(s, 'receiving')).toBeNull();
    expect(hint(s, 'receiving').id).toBeNull();
  });
  it('gives three lines a step, and then stays with the last', () => {
    for (const x of PLACES.flatMap((p) => BOOKS[p].steps)) { expect(x.lines, x.id).toHaveLength(3); expect(new Set(x.lines).size).toBe(3); }
    const s = fresh(); s.hints.coat = 9;
    expect(hint(s, 'receiving')).toMatchObject({ n: 2, more: false });
  });
});

describe('a room that is finished', () => {
  const kept = (name: string) => repair(JSON.parse(readFileSync(new URL(`./kept/${name}.json`, import.meta.url), 'utf8')))!;
  it('never leaves anybody without a word about where to go next', () => {
    for (const at of ['kitchen', 'conservatory'] as const) { const h = hint(kept(at), at); expect(h.id, at).toBeNull(); expect(h.line).toMatch(/The hall still has something/); expect(hint(kept(at), 'hall').id, at).not.toBeNull(); }
    expect(hint(kept('model'), 'model').line).toMatch(/stair key/); expect(hint(kept('model'), 'hall').id).not.toBeNull();
    for (const at of ['kitchen', 'conservatory', 'model'] as const) expect(hint(kept('nursery'), at).line, at).toMatch(/upstairs now/);
    const up = kept('nursery');
    expect(hint(up, 'nursery').line).toMatch(/blue door is open/); expect(hint(up, 'hall').line).toMatch(/through the blue door/);
    expect(hint({ ...up, nursery: { ...up.nursery, up: false } }, 'hall').line).toMatch(/iron gate is open/); expect(hint(up, 'winding').id).not.toBeNull();
    expect(hint({ ...up, hall: { ...up.hall, bracket: true } }, 'hall').line).toMatch(/Take your ember/); expect(hint(up, 'hall').line).not.toMatch(/ember/);
  });
  it('has nothing more to add once the house is done', () => { const s = kept('winding'); for (const at of PLACES) expect(hint(s, at).line, at).toBe(BOOKS[at].done); });
  it('opens as it was kept by an older version', () => { for (const n of ['kitchen', 'conservatory', 'model', 'nursery', 'winding']) {
    const raw = JSON.parse(readFileSync(new URL(`./kept/${n}.json`, import.meta.url), 'utf8')) as State, sorted = (s: State) => ({ ...s, kitchen: { ...s.kitchen, flags: [...s.kitchen.flags].sort() }, hall: { ...s.hall, pairs: [...s.hall.pairs].sort() } });
    expect(sorted(kept(n)), n).toEqual(sorted(raw));
  } });
});

describe('a kept game', () => {
  it('comes back as it was, at every step', () => {
    const s = fresh();
    for (const [id, act] of WALK) { act(s); s.has = carried(s); expect(repair(JSON.parse(JSON.stringify(s))), id).toEqual(s); }
  });
  it('nothing can be stored that breaks the game or leaves the player stuck', () => {
    for (const bad of [null, 3, 'x', [], {}, { v: 2 }]) expect(repair(bad)).toBeNull();
    const junk = [undefined, null, true, -1, NaN, 'x', [], {}, [null, 'word', 99], { 5: 5, x: 1, 124: 124 }];
    for (const k of Object.keys(fresh()).filter((x) => x !== 'v')) for (const j of junk) {
      const s = repair({ ...fresh(), [k]: j })!;
      expect(s, `${k} ${String(j)}`).not.toBeNull();
      expect(Number.isFinite(s.time + s.turn + s.tilt + s.table.clock + s.table.globe + s.table.bust)).toBe(true);
      expect(s.has).toEqual(carried(s));
    }
  });
  it('a game kept before there were other rooms goes on in the first one', () => {
    const s = fresh() as Partial<State>; for (const k of ['at', 'hall', 'kitchen', 'conservatory', 'model', 'nursery', 'winding'] as const) delete s[k];
    expect(repair({ ...s, door: true })?.at).toBe('receiving');
  });
  it('a table that was set before there was light to see it by still counts', () => {
    const table = { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] };
    expect(repair({ ...fresh(), fire: true, table })!.painted).toBe(true);
    expect(repair({ ...fresh(), fire: false, table })!.painted).toBe(false);
    expect(repair({ ...fresh(), fire: true, table: { ...table, clock: 255 } })!.painted).toBe(false);
  });
  it('what is carried has a use still to come, papers and the flame aside', () => {
    const s = fresh();
    for (const [, act] of WALK) { act(s); for (const i of carried(s)) expect(ITEMS).toContain(i); }
    expect(carried(s)).toEqual(['ember', 'windkey', 'note', 'sheet']);
  });
});

describe('the ledger', () => {
  it('uses every id once in the whole house, for entries and for steps', () => {
    for (const k of ['lots', 'steps'] as const) { const ids = PLACES.flatMap((p) => (BOOKS[p][k] as { id: string }[]).map((l) => l.id)); expect(new Set(ids).size).toBe(ids.length); }
  });
});

describe('quotes', () => {
  it('open before a word and close after it', () => {
    expect(quotes('"No. 1." It\'s "At Your Service."')).toBe('\u201cNo. 1.\u201d It\u2019s \u201cAt Your Service.\u201d');
  });
});
