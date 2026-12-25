import { repairModel } from '../src/story/model.ts';
import { describe, expect, it } from 'vitest';
import { both, drift, GROWN, hooks, pairOf, PAIRS, pull, season, WEATHERS, type Balloon, type Door, type Weather } from '../src/puzzles/weather.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { step } from '../src/story/hints.ts';
import { repairConservatory } from '../src/story/conservatory.ts';
import { freshHall, HALL, MET, repairHall } from '../src/story/hall.ts';
import { repairKitchen } from '../src/story/kitchen.ts';
import { carried, fresh, repair, type State } from '../src/story/state.ts';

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

/** the hall from start to end: the hint that is meant for each moment, and what is done then */
const WALK: [string, (s: State) => void][] = [
  ['h-cords', (s) => { s.hall.seen = true; s.hall.open = ['rain']; s.hall.pairs = ['rain+snow']; }],
  ['h-mold', (s) => { s.hall.ice = 1; }],
  ['h-fill', (s) => { s.hall.ice = 2; }],
  ['h-flame', (s) => { s.hall.bracket = true; }],
  ['h-freeze', (s) => { s.hall.ice = 3; }],
  ['h-lock', (s) => { s.hall.ice = 4; }],
  ['h-bow', (s) => { s.hall.pull = 1; }],
  ['h-pull', (s) => { s.hall.pull = 2; }],
  ['h-lift', (s) => { s.hall.open = ['noon', 'gale']; s.hall.balloon = { at: 1, up: true }; }],
  ['h-arch', (s) => { s.hall.open = ['gale']; s.hall.balloon = { at: 2, up: false }; }],
  ['h-over', (s) => { s.hall.open = ['gale', 'noon']; s.hall.balloon = { at: 3, up: true }; }],
  ['h-hook', (s) => { s.hall.open = ['gale']; s.hall.balloon = { at: 3, up: false }; s.hall.green = 1; }],
  ['h-reel', (s) => { s.hall.green = 2; s.hall.balloon = { at: 0, up: false }; }],
  ['h-greenlock', (s) => { s.hall.green = 3; }],
  ['h-kitchen', (s) => { s.kitchen = repairKitchen({ seen: true, pane: true }); }],
  ['h-garden', (s) => { s.conservatory = repairConservatory({ seen: true, pane: true }); }],
  ['h-panes', (s) => { s.hall.panes = ['spring', 'tide']; }],
  ['h-grow', (s) => { s.hall.open = ['rain', 'spring']; s.hall.size = GROWN; s.hall.wet = true; }],
  ['h-sea', (s) => { s.hall.open = ['tide', 'snow']; s.hall.model = 1; }],
  ['h-dry', (s) => { s.hall.open = ['noon']; s.hall.wet = false; }],
  ['h-model', (s) => { s.hall.model = 2; }],
  ['h-upstairs', (s) => { s.model = repairModel({ key: true }); }],
  ['h-gate', (s) => { s.hall.gate = true; }],
];
/** a game that has come through the first room */
const through = (): State => { const s = fresh(); Object.assign(s, { at: 'hall', pocket: true, cabinet: true, scale: true, key: true, eggOpen: true, staff: true, gear: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true }); s.said.push('ember'); s.has = carried(s); return s; };
describe('the way through the hall', () => {
  it('has a hint for every step, and comes back from a save at each', () => {
    expect(WALK.map(([id]) => id)).toEqual(HALL.steps.map((x) => x.id));
    const s = through();
    for (const [id, act] of WALK) { expect(step(s, 'hall')?.id).toBe(id); act(s); s.hall.balloon.up = s.hall.open.includes('noon'); s.has = carried(s); expect(repair(JSON.parse(JSON.stringify(s))), id).toEqual(s); }
    expect(step(s, 'hall')).toBeNull();
    expect(s.has).toEqual(['windkey']);
  });
  it('helps with the balloon first if that is what you have begun', () => {
    const s = through(); s.hall.pairs = ['rain+noon']; s.hall.pull = 1;
    expect(step(s, 'hall')?.id).toBe('h-pull');
    s.hall.ice = 1; expect(step(s, 'hall')?.id).toBe('h-fill');
  });
  it('ice does not last beside a flame', () => {
    const s = through(); s.hall.ice = 3; expect(repair(s)!.hall.ice).toBe(1);
    s.hall.bracket = true; expect(repair(s)!.hall.ice).toBe(3);
    s.hall.open = ['noon']; expect(repair(s)!.hall.ice).toBe(1);
  });
});
describe('what is said', () => {
  it('has a line for every pair of weathers, all short enough for a phone', () => {
    expect(Object.keys(MET).sort()).toEqual([...PAIRS].sort());
    for (const l of [...Object.values(MET), ...HALL.lots.map((x) => x.say)]) expect(l.length, l).toBeLessThanOrEqual(140);
    for (const x of HALL.steps) for (const l of x.lines) expect(l.length, l).toBeLessThanOrEqual(200);
  });
});
