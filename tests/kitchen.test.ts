import { describe, expect, it } from 'vitest';
import * as gravy from '../src/puzzles/gravy.ts';
import * as pans from '../src/puzzles/pans.ts';
import * as seating from '../src/puzzles/seating.ts';
import { HARBOR } from '../src/puzzles/gravy.ts';
import { CALL } from '../src/puzzles/pans.ts';
import { ANSWER, GUESTS } from '../src/puzzles/seating.ts';
import { step } from '../src/story/hints.ts';
import { freshKitchen, GUESTBOOK, HERBS, KITCHEN, KITCHEN_ITEMS, repairKitchen, STEPS, task, type KitchenState } from '../src/story/kitchen.ts';
import { carried, fresh, type State } from '../src/story/state.ts';

describe('the gravy boat', () => {
  it('raises a flag on every quay it has stood on, and an old save gets its flags', () => {
    expect(gravy.rests({ x: 2, h: 4 }, 4)).toBe(-1); expect(gravy.rests({ x: 2, h: 4 }, 3)).toBe(3); expect(gravy.rests({ x: 1, h: 2 }, 2)).toBe(-1);
    expect(gravy.FLAGS).toEqual([0, 1, 2, 3, 4]);
    expect(repairKitchen({ cork: true, tide: 3, boat: { x: 2, h: 4 } }).flags).toEqual([0, 3]);
    expect(repairKitchen({ docked: true }).flags).toEqual(gravy.FLAGS);
    expect(repairKitchen({ flags: [2, 2, 9, 5, 'x'] }).flags).toEqual([0, 2]);
  });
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

/** the kitchen from start to end, a step at a time, and the hint meant for the moment before it */
const WALK: [string, (k: KitchenState) => void][] = [
  ['k_cork', (k) => { k.tide = 5; k.boat = { x: 2, h: 5 }; k.cork = true; }],
  ['k_cupboard', (k) => { k.cupboard = true; }],
  ['k_shelf', (k) => { k.paper = true; k.cards = 'held'; k.lead = 'held'; }],
  ['k_cards', (k) => { k.cards = 'laid'; }],
  ['k_seats', (k) => { k.seats = { ...ANSWER }; }],
  ['k_ladle', (k) => { k.ladle = 'held'; }],
  ['k_boat', (k) => { k.docked = true; k.boat = { ...HARBOR }; k.flags = [...gravy.FLAGS]; }],
  ['k_leaf', (k) => { k.leaf = true; }],
  ['k_call', (k) => { k.rang = [...CALL]; k.called = true; }],
  ['k_pepper', (k) => { k.pepper = true; }],
  ['k_candle', (k) => { k.candle = true; }],
  ['k_sink', (k) => { k.lead = 'hung'; k.melted = true; }],
  ['k_thyme', (k) => { k.thyme = true; }],
  ['k_pot', (k) => { k.pot = true; }],
  ['k_fill', (k) => { k.bar = true; k.full = true; }],
  ['k_herbs', (k) => { k.into = [...HERBS]; }],
  ['k_give', (k) => { k.ladle = 'hand'; }],
  ['k_fire', (k) => { k.tide = 1; k.fire = true; }],
  ['k_wind', (k) => { k.cooked = true; }],
  ['k_bowl', (k) => { k.soup = true; }],
  ['k_serve', (k) => { k.served = true; k.tide = 0; k.fire = false; }],
  ['k_pane', (k) => { k.pane = true; }],
];
const there = (): State => { const s = fresh(); s.at = 'kitchen'; s.kitchen.seen = true; return s; };
describe('the kitchen from start to end', () => {
  it('has a hint for every step, the one for what comes next', () => {
    expect(WALK.map(([id]) => id)).toEqual(STEPS.map((x) => x.id));
    const s = there();
    for (const [id, act] of WALK) { expect(step(s, 'kitchen')?.id).toBe(id); act(s.kitchen); }
    expect(step(s, 'kitchen')).toBeNull();
  });
  it('the butler talks about what the player is busy with, as long as something can be done there', () => {
    const s = there(); s.kitchen.mind = 'bay'; expect(step(s, 'kitchen')?.id).toBe('k_boat');
    s.kitchen.mind = 'larder'; expect(step(s, 'kitchen')?.id).toBe('k_call');
    s.kitchen.mind = 'table'; expect(step(s, 'kitchen')?.id).toBe('k_cork');
  });
  it('comes back as it was kept, at every step', () => {
    const s = there();
    for (const [id, act] of WALK) { act(s.kitchen); expect(repairKitchen(JSON.parse(JSON.stringify(s.kitchen))), id).toEqual(s.kitchen); }
  });
  it('nothing that was carried is lost, and nothing useless is left in the pockets', () => {
    const s = there(), mine = () => carried(s).filter((i) => (KITCHEN_ITEMS as readonly string[]).includes(i));
    const at: Record<string, string[]> = { k_cork: ['cookkey'], k_cupboard: [], k_shelf: ['seatnote', 'placecards', 'leadfish'], k_thyme: ['seatnote', 'bayleaf', 'bellpepper', 'thyme', 'ladle'], k_give: ['seatnote'], k_bowl: ['seatnote', 'soup'], k_serve: [], k_pane: ['tidepane'] };
    for (const [id, act] of WALK) { act(s.kitchen); if (at[id]) expect(mine().sort(), id).toEqual([...at[id]].sort()); }
    s.at = 'hall'; expect(mine()).toEqual(['tidepane']);
  });
  it('no stored nonsense breaks it or leaves the player stuck', () => {
    const junk = [undefined, null, true, false, -1, 99, NaN, 'x', 'held', 'hand', 'hung', 'laid', [], {}, [1, 2, 9, 'x'], ['thyme', 'x'], { x: 3, h: 7 }, { x: 2, h: 5 }, { honor: 3, bishop: 1, trill: 1 }];
    const bases = [freshKitchen(), ...WALK.map((_, n) => { const k = freshKitchen(); WALK.slice(0, n + 1).forEach(([, f]) => f(k)); return k; })];
    for (const b of bases) for (const key of Object.keys(b)) for (const j of junk) {
      const k = repairKitchen({ ...b, [key]: j });
      expect(repairKitchen(k), `${key} ${String(j)}`).toEqual(k);
      expect(k.pane || task(k), `${key} ${String(j)}`).toBeTruthy();
      expect(k.served ? k.tide === 0 : k.tide >= 1 && k.tide <= 8).toBe(true);
    }
  });
  it('says what it has to say in lines that fit a phone', () => {
    for (const l of KITCHEN.lots) expect(l.say.length, l.id).toBeLessThanOrEqual(175);
    for (const g of GUESTS) expect(GUESTBOOK[g].name).toBeTruthy();
  });
});
