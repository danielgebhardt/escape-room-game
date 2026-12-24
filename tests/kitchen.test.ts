import { describe, expect, it } from 'vitest';
import * as gravy from '../src/puzzles/gravy.ts';
import * as pans from '../src/puzzles/pans.ts';
import * as seating from '../src/puzzles/seating.ts';

describe('the gravy boat', () => {
  const key = (b: gravy.Boat, l: number) => `${b.x},${b.h},${l}`;
  /** every situation that can come of this one, with the fewest turns of the tap to get there */
  const reach = (b0: gravy.Boat, l0: number) => {
    const seen = new Map([[key(b0, l0), 0]]), all: [gravy.Boat, number][] = [[b0, l0]];
    let best = -1;
    for (const [b, l] of all) {
      const n = seen.get(key(b, l))!;
      if (gravy.docked(b)) { if (best < 0) best = n; continue; }
      for (const d of [1, -1] as const) {
        if (l + d < gravy.LOW || l + d > gravy.HIGH) continue;
        const c = gravy.sail(b, l, d), k = key(c, l + d);
        if (!seen.has(k)) { seen.set(k, n + 1); all.push([c, l + d]); }
      }
    }
    return { best, all };
  };
  it('can always get to the bay, from wherever the tide has left it', () => {
    const { best, all } = reach(gravy.START, 3);
    expect(best).toBe(14);
    for (const [b, l] of all) expect(reach(b, l).best, key(b, l)).toBeGreaterThanOrEqual(0);
  });
  it('rests on a quay when the water leaves, and is pushed on when it comes back', () => {
    expect(gravy.sail({ x: 0, h: 3 }, 3, -1)).toEqual({ x: 0, h: 3 });
    expect(gravy.sail({ x: 0, h: 3 }, 2, 1)).toEqual({ x: 1, h: 3 });
    expect(gravy.sail({ x: 1, h: 3 }, 3, -1)).toEqual({ x: 0, h: 2 });
    expect(gravy.sail({ x: 2, h: 3 }, 3, 1)).toEqual({ x: 2, h: 3 });
  });
});

describe('the supper call', () => {
  it('can be rung in exactly one way, wherever the water stands', () => {
    const ways: number[][] = [];
    const go = (l: number, path: number[], notes: number[]) => {
      if (path.length > pans.CALL.length) { if (pans.called(notes)) ways.push(path); return; }
      for (const d of [1, -1]) if (l + d >= gravy.LOW && l + d <= gravy.HIGH) go(l + d, [...path, l + d], pans.heard(notes, pans.rung(l, l + d)[0]));
    };
    for (let l = gravy.LOW; l <= gravy.HIGH; l++) go(l, [l], []);
    expect(ways).toEqual([[5, 4, 3, 4, 5, 4, 3, 2]]);
  });
  it('no two neighbors are the same size, so a double note always means that the water turned', () => {
    pans.PANS.forEach((p, i) => { if (i) expect(p).not.toBe(pans.PANS[i - 1]); });
    expect(pans.PANS).toHaveLength(gravy.HIGH - gravy.LOW);
  });
  it('rings every pan the water passes', () => { expect(pans.rung(1, 4)).toEqual([0, 1, 2]); expect(pans.rung(4, 1)).toEqual([2, 1, 0]); expect(pans.rung(1, 0)).toEqual([]); });
});

describe('the supper', () => {
  const all: seating.Seats[] = [];
  const put = (left: seating.Loose[], open: number[], s: seating.Seats) => { if (!left.length) { all.push(s); return; } for (const o of open) put(left.slice(1), open.filter((x) => x !== o), { ...s, [left[0]]: o }); };
  put([...seating.LOOSE], [...seating.OPEN], seating.nobody());
  it('has one seating that suits everybody, and every rule is needed for it', () => {
    expect(all).toHaveLength(720);
    expect(all.filter(seating.content)).toEqual([seating.ANSWER]);
    for (const r of seating.RULES) expect(all.filter((s) => seating.RULES.every((q) => q === r || q.ok(s))).length, r.who).toBeGreaterThan(1);
  });
  it('two cards change places, and nobody takes a place that is taken for good', () => {
    const s = seating.seat(seating.seat(seating.nobody(), 'honor', 1), 'bishop', 2);
    expect(seating.seat(s, 'honor', 2)).toMatchObject({ honor: 2, bishop: 1 });
    expect(seating.seat(s, 'honor', 0)).toEqual(s);
    expect(seating.seat(s, 'trill', 1)).toMatchObject({ trill: 1, honor: -1 });
  });
});
