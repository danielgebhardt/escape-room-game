import { describe, expect, it } from 'vitest';
import * as scale from '../src/puzzles/scale.ts';
import * as bird from '../src/puzzles/bird.ts';
import * as gears from '../src/puzzles/gears.ts';
import * as painting from '../src/puzzles/painting.ts';
import * as moth from '../src/puzzles/moth.ts';

describe('scale', () => {
  const sets = Array.from({ length: 64 }, (_, m) => scale.CURIOS.filter((_, i) => (m >> i) & 1));
  it('balances for exactly one set, and that set needs the thing that weighs less than nothing', () => {
    const right = sets.filter(scale.balanced);
    expect(right).toHaveLength(1);
    expect(right[0]).toContain('breath');
  });
  it('every weight can be read off the pointer, alone or with one other thing', () => {
    for (const c of scale.CURIOS) {
      const alone = Math.abs(scale.load([c]) - scale.SEALED) < scale.SPAN;
      const withOne = scale.CURIOS.some((d) => d !== c && Math.abs(scale.load([c, d]) - scale.SEALED) < scale.SPAN && Math.abs(scale.load([d]) - scale.SEALED) < scale.SPAN);
      expect(alone || withOne, c).toBe(true);
    }
  });
});

describe('the end of the scale', () => {
  const sets = Array.from({ length: 64 }, (_, m) => scale.CURIOS.filter((_, i) => (m >> i) & 1));
  it('never looks like the last mark when the difference is more than that', () => {
    for (const s of sets) { const d = scale.load(s) - scale.SEALED, p = scale.pointer(s); if (Math.abs(d) <= scale.SPAN) expect(p).toBe(d); else { expect(Math.abs(p)).toBe(scale.STOP); expect(Math.sign(p)).toBe(Math.sign(d)); } }
  });
  it('does not care in what order things are put on', () => { for (const s of sets) expect(scale.pointer([...s].reverse())).toBe(scale.pointer(s)); });
});

describe('bird', () => {
  it('sings the song for the worked-out bells, and not for the song itself', () => {
    expect(bird.rightSong(bird.solution())).toBe(true);
    expect(bird.rightSong([...bird.SONG])).toBe(false);
  });
  it('one bell struck over and over gives a rising scale', () => {
    expect(bird.sang([0, 0, 0, 0, 0])).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('gears', () => {
  const { run, whole, fits, ANSWER } = gears;
  it('the answer can be put together piece by piece in any order and makes the face whole', () => {
    const l: gears.Layout = {};
    for (const [p, g] of Object.entries(ANSWER).reverse()) { expect(fits(l, Number(p), g)).toBe(true); l[Number(p)] = g; }
    expect(whole(run(l))).toBe(true);
  });
  it('needs the gear from the egg', () => {
    const sizes = gears.GEARS.filter((g) => g.id !== gears.EGG_GEAR).map((g) => g.r);
    for (const s of [1, 2, 3]) expect(sizes.filter((r) => r === s).length).toBeLessThan(3);
  });
  it('two gears touching turn opposite ways, a big one slower', () => {
    const m = run({ [gears.pegAt(5, 5)]: 4 });
    expect(m.speed[gears.pegAt(5, 5)]).toBeCloseTo(-1 / 3);
  });
  it('gears never overlap or leave the plate', () => {
    expect(fits({}, gears.springPeg(), 0)).toBe(false);
    expect(fits({}, gears.pegAt(2, 5), 0)).toBe(false);
    expect(fits({}, gears.pegAt(16, 9), 4)).toBe(false);
  });
});

describe('painting and moth', () => {
  it('the globe counts whether it is turned as the painter saw it or as it looks from the table', () => {
    const right = [0, 20, 40, 60, 80, 160, 200, 300, 320, 340].filter((globe) => painting.asPainted({ ...painting.PAINTED, globe }).globe);
    expect(right).toEqual([0, 20]);
  });
  it('nothing on the table starts as painted, and all four have to be right', () => {
    expect(Object.values(painting.asPainted(painting.START)).some(Boolean)).toBe(false);
    expect(painting.allPainted(painting.PAINTED)).toBe(true);
    for (const k of painting.THINGS) expect(painting.allPainted({ ...painting.PAINTED, [k]: painting.START[k] })).toBe(false);
  });
  it('the sculpture starts well away from the moth', () => {
    expect(moth.isMoth(moth.START_TURN, moth.START_TILT)).toBe(false);
    expect(moth.mothError(moth.START_TURN, moth.START_TILT)).toBeGreaterThan(60);
  });
});
