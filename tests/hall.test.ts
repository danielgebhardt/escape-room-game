import { describe, expect, it } from 'vitest';
import { both, drift, GROWN, hooks, pairOf, PAIRS, pull, season, WEATHERS, type Balloon, type Door, type Weather } from '../src/puzzles/weather.ts';
import { freshHall, repairHall } from '../src/story/hall.ts';

describe('the windows', () => {
  it('never more than two stand open, and the oldest one shuts', () => {
    let o: Weather[] = [];
    for (const w of ['rain', 'snow', 'noon'] as const) o = pull(o, w);
    expect(o).toEqual(['snow', 'noon']);
    expect(pull(o, 'snow')).toEqual(['noon']);
    expect(PAIRS).toHaveLength(15);
    expect(pairOf(['noon', 'rain'])).toBe('rain+noon');
  });
});
describe('the balloon', () => {
  const four = ['rain', 'snow', 'noon', 'gale'] as const;
  /** fewest cords from one situation to the goal; every situation that can be reached, too */
  const search = (b0: Balloon, o0: Weather[]) => {
    const key = (b: Balloon, o: Weather[]) => `${b.at}${b.up}${o}`, seen = new Map([[key(b0, o0), 0]]), q: [Balloon, Weather[]][] = [[b0, o0]];
    let best = -1;
    for (const [b, o] of q) {
      const n = seen.get(key(b, o))!;
      if (hooks(b) && best < 0) best = n;
      for (const w of four) { const o2 = pull(o, w), b2 = drift(b, o2), k = key(b2, o2); if (!seen.has(k)) { seen.set(k, n + 1); q.push([b2, o2]); } }
    }
    return { best, all: q };
  };
  it('gets to the landing in five cords and no fewer, from anywhere it can be', () => {
    const { best, all } = search({ at: 0, up: false }, []);
    expect(best).toBe(5);
    for (const [b, o] of all) expect(search(b, o).best).toBeGreaterThanOrEqual(0);
  });
  it('heat alone or wind alone does not get it past the arch', () => {
    expect(drift({ at: 0, up: false }, ['gale'])).toEqual({ at: 0, up: false });
    expect(drift({ at: 0, up: false }, ['noon', 'gale'])).toEqual({ at: 1, up: true });
  });
});
describe('the little door', () => {
  it('grows only under spring and rain, swells, and dries at noon', () => {
    let d: Door = { size: 0, wet: false };
    for (const a of WEATHERS) for (const b of WEATHERS) if (a !== b && !both([a, b], 'spring', 'rain')) expect(season(d, [a, b]).size).toBe(0);
    for (let i = 0; i < 9; i++) d = season(d, ['rain', 'spring']);
    expect(d).toEqual({ size: GROWN, wet: true });
    expect(season(d, ['rain', 'noon']).wet).toBe(true);
    expect(season(d, ['noon']).wet).toBe(false);
  });
});
describe('a kept hall', () => {
  it('is always sound', () => {
    const junk = [undefined, null, -1, 99, 'x', [], {}, ['gale', 'gale', 'x'], ['tide', 'tide'], { at: 9 }];
    for (const k of Object.keys(freshHall())) for (const j of junk) {
      const h = repairHall({ ...freshHall(), [k]: j });
      expect(h.open.length).toBeLessThanOrEqual(2);
      expect(repairHall(h)).toEqual(h);
    }
  });
});
