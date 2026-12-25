import { describe, expect, it } from 'vitest';
import { HOLDS, MOST, NOTES, SHELF } from '../src/puzzles/cabinet.ts';
import { PIECES, price, sold, soldAt, START_COUNTER, toyAt, WANTED, type Counter } from '../src/puzzles/pricing.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { hint, step } from '../src/story/hints.ts';
import { freshNursery, MARBLES, NURSERY, pence, repairNursery, SOLD, type NurseryState } from '../src/story/nursery.ts';
import { carried, fresh, repair, type State } from '../src/story/state.ts';
import { bumps, CARDS, smoothRun, START_STRIP, swap } from '../src/puzzles/zoetrope.ts';

const orders = (n: number): number[][] => (n ? orders(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]]);

describe('what things cost', () => {
  it('goes by the stuff, not twice for the same, and by what turns', () => {
    expect(price([{ of: 'wood', turns: 0 }])).toBe(2);
    expect(price([{ of: 'tin', turns: 0 }, { of: 'tin', turns: 1 }, { of: 'wood', turns: 2 }])).toBe(10);
    expect(price([{ of: 'brass', turns: 0 }, { of: 'tin', turns: 0 }, { of: 'brass', turns: 0 }])).toBe(23);
  });
  it('only one arrangement of the nine pieces pleases all three customers', () => {
    const all: Counter[] = orders(3).flatMap((a) => orders(3).flatMap((b) => orders(3).map((c) => [a, b, c])));
    const good = all.filter(sold);
    expect(good).toHaveLength(1);
    // and not even when the customers may change places
    const key = (c: Counter) => [0, 1, 2].map((i) => price(toyAt(c, i))).sort((a, b) => a - b).join();
    expect(new Set(all.filter((c) => key(c) === key(good[0])).map((c) => [0, 1, 2].map((i) => c.map((r) => r[i]).join()).sort().join('/'))).size).toBe(1);
    expect(WANTED.some((_, i) => soldAt(START_COUNTER, i))).toBe(false);
    expect(PIECES.every((r) => r.length === 3)).toBe(true);
  });
});
describe('the case of toys', () => {
  it('holds one toy for which exactly five notes are true, none for which all are, and plenty that come close', () => {
    const n = SHELF.map((_, i) => NOTES.filter((f) => f(i)).length);
    expect(n.filter((x) => x === 6)).toHaveLength(0);
    expect(n.flatMap((x, i) => (x === 5 ? [i] : []))).toEqual([HOLDS]);
    expect(n.filter((x) => x === 4).length).toBeGreaterThan(5);
  });
  it('every price can be set', () => { for (const t of SHELF) { expect(price(t)).toBeGreaterThan(0); expect(price(t)).toBeLessThanOrEqual(MOST); } });
});
describe('the drum', () => {
  it('runs smoothly for one story only, begun anywhere and turned either way', () => {
    const good = orders(8).filter(smoothRun);
    // a hello with the hat first, or with the hat last
    const same = (s: number[]) => { const i = s.indexOf(0), a = [...s.slice(i), ...s.slice(0, i)], b = [a[0], ...a.slice(1).reverse()]; return [a.join(), b.join()].sort()[0]; };
    expect([...new Set(good.map(same))].sort()).toHaveLength(2);
    expect(good).toHaveLength(32);
  });
  it('starts out rough, and can always be put right', () => {
    expect(bumps(START_STRIP).length).toBeGreaterThan(5);
    let s = START_STRIP; for (let i = 0; i < 8; i++) s = swap(s, i, s.indexOf(i));
    expect(s).toEqual(CARDS.map((_, i) => i)); expect(smoothRun(s)).toBe(true);
  });
});

const WALK: [string, (n: NurseryState) => void][] = [
  ['n-wind', (n) => { n.wound = true; }],
  ['n-toys', (n) => { n.counter = SOLD.map((r) => [...r]); n.sold = true; n.letter = 1; }],
  ['n-drum', (n) => { n.strip = CARDS.map((_, i) => i); n.marbles.heed = 1; }],
  ['n-case', (n) => { n.tags[HOLDS] = 13; n.opened.push(HOLDS); n.marbles.use = 1; }],
  ['n-sheet', (n) => { n.cloth = 1; }],
  ['n-cover', (n) => { n.cloth = 2; n.marbles.time = 1; }],
  ['n-marbles', (n) => { for (const m of MARBLES) n.marbles[m] = 2; n.priced = true; }],
  ['n-hand', (n) => { n.key = true; }],
  ['n-door', (n) => { n.up = true; }],
];
const start = (): State => { const s = fresh(); Object.assign(s, { pocket: true, cabinet: true, scale: true, key: true, staff: true, gear: true, eggOpen: true, fitted: true, knob: true, door: true, ticket: 'given', layout: { ...ANSWER }, face: true, at: 'nursery', said: ['ember'] }); s.hall.gate = true; return repair(s)!; };

describe('the nursery from start to end', () => {
  it('there is a hint for every step, and it is the one for what comes next', () => {
    const s = start();
    for (const [id, act] of WALK) { expect(step(s, 'nursery')?.id).toBe(id); act(s.nursery); }
    expect(hint(s, 'nursery').id).toBeNull();
  });
  it('helps with whichever of the three you looked at last, also before the toys are sold', () => {
    const s = start(), n = s.nursery; n.wound = true;
    for (const [near, id] of [['cradle', 'n-sheet'], ['case', 'n-case'], ['drum', 'n-drum']] as const) { n.near = near; expect(step(s, 'nursery')?.id).toBe(id); }
    n.marbles.heed = 1; expect(step(s, 'nursery')?.id).toBe('n-toys');
  });
  it('comes back as it was at every step, and the ember and the winding key are never lost', () => {
    const s = start(); expect(s.at).toBe('nursery');
    for (const [id, act] of WALK) { act(s.nursery); s.has = carried(s); expect(repair(JSON.parse(JSON.stringify(s)))!.nursery, id).toEqual(s.nursery); expect(s.has, id).toEqual(expect.arrayContaining(['ember', 'windkey'])); }
    expect(s.has).toEqual(['ember', 'windkey']);
  });
  it('can be done in any order: a marble found early waits in a pocket', () => {
    const n = repairNursery({ strip: CARDS.map((_, i) => i), marbles: { heed: 1, use: 2, time: 0 } });
    expect(n.marbles).toEqual({ heed: 1, use: 1, time: 0 }); expect(n.opened).toEqual([HOLDS]); expect(n.priced).toBe(false);
  });
  it('nothing can be stored that breaks it', () => {
    const junk = [undefined, null, true, -1, 7, NaN, 1e9, 'x', [], {}, [1, 1, 1], [[9], 'x', [4]], [null], { heed: 9, use: 'x' }];
    for (const k of Object.keys(freshNursery())) for (const j of junk) { const c = repairNursery({ ...freshNursery(), [k]: j }); expect(repairNursery(c), `${k} ${JSON.stringify(j)}`).toEqual(c); expect(c.tags).toHaveLength(SHELF.length); expect(c.strip).toHaveLength(CARDS.length); }
  });
  it('every line is short enough for a phone', () => {
    for (const l of NURSERY.lots) { expect(l.say.length, l.id).toBeLessThanOrEqual(140); expect(l.note.length, l.id).toBeLessThanOrEqual(80); }
    for (const x of NURSERY.steps) for (const l of x.lines) expect(l.length, l).toBeLessThanOrEqual(200);
    expect([1, 13, 20, 87].map(pence)).toEqual(['"One penny,"', '"Thirteen pence,"', '"Twenty pence,"', '"Eighty-seven pence,"']);
  });
});
