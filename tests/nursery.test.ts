import { describe, expect, it } from 'vitest';
import { HOLDS, MOST, NOTES, SHELF } from '../src/puzzles/cabinet.ts';
import { PIECES, price, sold, soldAt, START_COUNTER, toyAt, WANTED, type Counter } from '../src/puzzles/pricing.ts';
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
