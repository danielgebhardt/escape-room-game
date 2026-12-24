import { describe, expect, it } from 'vitest';
import { climbable, dig, feel, grow, inHand, lily, unlocks, vine, WANTS, warm, YEARS, type Caps, type Year } from '../src/puzzles/winters.ts';
import { lilyIn, repairConservatory, type ConservatoryState } from '../src/story/conservatory.ts';
import { hint, step } from '../src/story/hints.ts';
import { carried, fresh, repair, type State } from '../src/story/state.ts';

const sets = <T>(l: T[]): T[][] => l.reduce<T[][]>((a, x) => [...a, ...a.map((s) => [...s, x])], [[]]);

describe('the beans', () => {
  it('make a ladder only when sown in the first winter with a pole by the second', () => {
    const good: number[][] = [];
    for (const sown of [-1, 0, 1, 2, 3]) for (const pole of [-2, -1, 0, 1, 2, 3]) if (climbable(sown, pole, 3)) good.push([sown, pole]);
    expect(good).toEqual([[0, 0], [0, 1]]);
    for (const y of [0, 1, 2] as Year[]) expect(climbable(0, 0, y)).toBe(false);
  });
  it('are not there before they are sown', () => { expect(vine(1, 1, 0)).toBeNull(); expect(vine(1, 1, 1)).toEqual({ age: 0, up: true }); });
});

describe('the Patient Lock', () => {
  const all: Caps[] = [];
  for (const a of sets(grow([[], [], []])[0].map((b) => b.x))) for (const b of sets(grow([a, [], []])[1].map((q) => q.x))) for (const c of sets(grow([a, b, []])[2].map((q) => q.x))) all.push([a, b, c]);
  it('opens for one way of capping, and that one needs all three winters', () => {
    const ok = all.filter(unlocks);
    expect(all.length).toBe(42);
    expect(ok).toHaveLength(1);
    expect(ok[0]).toEqual([[0], [-4, 4], [4]]);
  });
  it('never grows two branches into one place, and shows both habits when left alone', () => {
    for (const c of all) for (const l of grow(c)) expect(new Set(l.map((b) => b.x)).size).toBe(l.length);
    expect(grow([[], [], []]).map((l) => l.map((b) => `${b.x}${b.fat ? 'f' : 't'}`).join())).toEqual(['0t', '0f', '-2t,2f', '-2f,1t,3f']);
  });
  it('tells right plates from branches in the way', () => {
    expect(feel([[0], [-4, 4], [4]])).toEqual({ right: WANTS.map(() => true), stray: 0 });
    expect(feel([[], [], []])).toEqual({ right: [false, false, false, false], stray: 3 });
  });
});

describe('the ember', () => {
  it('is always in one place only, whatever you do with it', () => {
    let seen = new Set<string>(), todo = ['0,0,0,0'];
    while (todo.length) { const k = todo.pop()!; if (seen.has(k)) continue; seen.add(k); const b = k.split(',').map(Number); for (const y of YEARS) if (warm(b, y) || inHand(b)) { const n = dig(b, y); expect(warm(n, y)).toBe(!warm(b, y)); expect(inHand(n)).toBe(!warm(n, 3)); if (warm(b, y)) expect(inHand(n)).toBe(true); else expect(inHand(n)).toBe(false); todo.push(n.join()); } }
    expect(seen.size).toBeGreaterThan(6);
    // from anywhere, there is a way to a bed that was warm in the first winter and cold in the third
    const good = (k: string) => { const b = k.split(',').map(Number); return warm(b, 0) && !warm(b, 2); };
    for (const s of seen) { const was = new Set<string>(); let q = [s], found = false; while (q.length && !found) { const k = q.shift()!; if (was.has(k)) continue; was.add(k); found = good(k); const b = k.split(',').map(Number); for (const y of YEARS) if (warm(b, y) || inHand(b)) q.push(dig(b, y).join()); } expect(found, s).toBe(true); }
  });
});

describe('the lily', () => {
  it('needs all four winters, and shows in the next one what it missed', () => {
    const b = { bulb: true, ember: [1, -1, 0, 0], wet: true, snow: true, bloom: true };
    expect(YEARS.map((y) => lily(b, y))).toEqual(['mound', 'shoot', 'bud', 'flower']);
    expect(lily({ ...b, bloom: false }, 3)).toBe('great');
    expect(lily({ ...b, ember: [0, 0, 0, 0] }, 1)).toBe('cold');
    expect(lily({ ...b, wet: false }, 2)).toBe('dry');
    expect(lily({ ...b, snow: false }, 2)).toBe('leaves');
    expect(lily({ ...b, ember: [1, 0, 0, 0] }, 2)).toBe('leaves');
    expect(lily({ ...b, bulb: false }, 3)).toBeNull();
  });
});

/** the room from start to end, a step at a time: the hint meant for the moment before, and what is done */
type C = ConservatoryState;
export const WALK: [string, (c: C) => void][] = [
  ['cv-wind', (c) => { c.wound = true; c.year = 0; }],
  ['cv-sow', (c) => { c.beans = true; c.sown = 0; }],
  ['cv-pole', (c) => { c.year = 2; c.pole = -1; }],
  ['cv-stake', (c) => { c.year = 1; c.pole = 1; }],
  ['cv-climb', (c) => { c.year = 3; c.cage = true; }],
  ['cv-can', (c) => { c.year = 0; c.can = true; c.water = true; }],
  ['cv-acorn', (c) => { c.acorn = 0; c.water = false; }],
  ['cv-caps', (c) => { c.year = 3; c.caps = true; }],
  ['cv-lock', (c) => { c.tree = [[0], [-4, 4], [4]]; c.lock = true; }],
  ['cv-bulb', (c) => { c.bulb = 1; }],
  ['cv-plant', (c) => { c.year = 0; c.bulb = 2; }],
  ['cv-warm', (c) => { c.ember = [1, 0, 0, 0]; }],
  ['cv-wet', (c) => { c.year = 1; c.ember = [1, -1, 0, 0]; c.wet = true; }],
  ['cv-hard', (c) => { c.putty = true; c.plug = 1; }],
  ['cv-chain', (c) => { c.year = 3; c.chain = true; }],
  ['cv-bloom', (c) => { c.bloom = true; }],
  ['cv-pane', (c) => { c.pane = true; }],
];
const start = (): State => { const s = fresh(); Object.assign(s, { pocket: true, cabinet: true, scale: true, key: true, staff: true, gear: true, eggOpen: true, fitted: true, knob: true, door: true, ticket: 'given', layout: { 120: 0, 123: 2, 126: 1, 129: 3, 44: 4, 99: 6 }, face: true, at: 'conservatory', said: ['ember'] }); s.hall.green = 3; return repair(s)!; };

describe('the conservatory from start to end', () => {
  it('there is a hint for every step, and it is the one for what comes next', () => {
    const s = fresh(); s.at = 'conservatory';
    for (const [id, act] of WALK) { expect(step(s, 'conservatory')?.id).toBe(id); act(s.conservatory); }
    expect(hint(s, 'conservatory').id).toBeNull();
    expect(lilyIn(s.conservatory, 3)).toBe('flower');
  });
  it('comes back as it was at every step, and the ember is never lost', () => {
    const s = start();
    expect(s.at).toBe('conservatory');
    for (const [id, act] of WALK) {
      act(s.conservatory); s.has = carried(s);
      expect(repair(JSON.parse(JSON.stringify(s)))!.conservatory, id).toEqual(s.conservatory);
      expect(s.has.includes('ember'), id).toBe(id !== 'cv-warm');
    }
    expect(s.has).toEqual(['ember', 'windkey', 'springpane']);
  });
  it('nothing can be stored that breaks it', () => {
    const base = fresh().conservatory, junk = [undefined, null, true, -1, 7, NaN, 'x', [], {}, [1, 1, 1, 1], [[9], 'x', [4]], [null]];
    for (const k of Object.keys(base)) for (const j of junk) { const c = repairConservatory({ ...base, [k]: j }); expect(repairConservatory(c), `${k} ${JSON.stringify(j)}`).toEqual(c); expect(YEARS).toContain(c.year); }
  });
});
