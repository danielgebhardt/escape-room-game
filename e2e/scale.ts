/**
 * The scale in the first room, tried out: every set of things on it, with each thing put on or taken off; the right set in every order, slowly, in a hurry and with
 * something else put on and taken off again; and whether whatever lies on the pan can be tapped. `--part=sets|orders|taps`, `--half=0|1` for half of the sets.
 */
import { CURIOS, load, SEALED, SPAN, STOP, type Curio } from '../src/puzzles/scale.ts';
import { arg, done, errors, fail, log, open, p, run, settle, state, store, tap } from './kit.ts';

const part = arg('part');
store({ v: 1, at: 'receiving', time: 100, pocket: true, cabinet: true, pan: [], lots: ['cabinet', 'scale'], said: ['walk', 'back', 'use', 'breath', 'pegged', ...CURIOS.map((c) => `card:${c}`)] });
await open('Continue'); await tap('cabinet'); await tap('cabfront'); await settle();
const sets = Array.from({ length: 64 }, (_, m) => CURIOS.filter((_, i) => (m >> i) & 1)), right = sets.find((s) => load(s) === SEALED)!;
const mark = (s: readonly Curio[]) => { const d = load(s) - SEALED; return Math.abs(d) > SPAN ? Math.sign(d) * STOP : d; };
interface Seen { p: number; needle: number; tilt: number; on: string[]; pan: string[]; scale: boolean }
/** puts the scale as it is with `pan` on it, then taps what is in `then`, `gap` seconds apart, and lets it settle */
const weigh = (pan: readonly Curio[], then: readonly Curio[], gap: number) => p.evaluate(async ([a, t, g]) => {
  const n = (window as any).__nov, q = n.game, c = q.room.cabinet, go = async (s: number) => { for (let i = 0; i < s * 20; i++) { n.frame(0.05, false); for (let k = 0; k < 6; k++) await 0; } };
  if (a) { q.s.pan = [...a]; q.s.scale = false; q.set(q.s); q.envDue = 0; await go(0.1); }
  for (const x of t) { q.weighOne(x); await go(g); }
  await go(7);
  return { p: q.lean.p, needle: c.needle.rotation.z, tilt: c.right.position.y - c.left.position.y, on: Object.keys(c.curios).filter((k) => c.curios[k].parent === c.right).sort(), pan: [...q.s.pan].sort(), scale: q.s.scale };
}, [pan, then, gap] as const) as Promise<Seen>;
const check = async (r: Seen, want: readonly Curio[], how: string) => {
  const m = mark(want), l = [...want].sort().join();
  if (r.pan.join() !== l || r.on.join() !== l) await fail(`${how}: on the pan are ${r.on.join()}, not ${l}`);
  if (Math.abs(r.p - m) > 0.06) await fail(`${how}: the pointer stands at ${r.p.toFixed(2)}, not ${m}`);
  if (m && (Math.sign(r.needle) !== -Math.sign(m) || Math.sign(r.tilt) !== -Math.sign(m))) await fail(`${how}: the scale leans the wrong way`);
  if (r.scale !== (want === right || l === [...right].sort().join())) await fail(`${how}: the scale ${r.scale ? 'gave way' : 'did not give way'}`);
};
const orders = (l: readonly Curio[]): Curio[][] => (l.length ? l.flatMap((c) => orders(l.filter((x) => x !== c)).map((r) => [c, ...r])) : [[]]);

if (part !== 'orders' && part !== 'taps') {
  let k = 0;
  const half = arg('half');
  for (const [i, s] of sets.entries()) { if (half && i % 2 !== Number(half)) continue; if (s === right) continue; for (const c of CURIOS) { const to = s.includes(c) ? s.filter((x) => x !== c) : [...s, c]; await check(await weigh(s, [c], 0), to, `${s.join('+') || 'nothing'}, then ${c}`); k++; } }
  log(`${k} ways to put one thing on or take one off, all right`);
}
if (part !== 'sets' && part !== 'taps') {
  for (const gap of [0, 0.3, 2.5]) { for (const o of orders(right)) await check(await weigh([], o, gap), right, `${o.join(', ')} (${gap}s apart)`); log(`the right set, in 24 orders, ${gap} seconds apart`); }
  for (const x of CURIOS.filter((c) => !right.includes(c))) for (let i = 0; i <= 4; i++) await check(await weigh([], [...right.slice(0, i), x, ...right.slice(i), x], 0.3), right, `with ${x} on in between`);
  log('and with a wrong thing on for a while');
  // all six on and off again in any order comes to nothing
  for (let i = 0; i < 40; i++) { const o = [...CURIOS, ...CURIOS].map((c) => [Math.random(), c] as const).sort((a, b) => a[0] - b[0]).map((q) => q[1]), n = o.slice(0, 1 + Math.floor(Math.random() * 12)), want = CURIOS.filter((c) => n.filter((x) => x === c).length % 2); await check(await weigh([], n, Math.random() * 0.5), want, n.join(', ')); }
  log('40 random runs');
}
if (part !== 'sets' && part !== 'orders') {
  // wherever a thing on the pan is seen, a tap there means that thing; from farther off it may ask to come closer, but never takes a wrong one
  for (const spot of ['pan', 'pointer', 'scale']) {
    let seen = 0, wrong = 0, closer = 0, missed = 0; const kinds: Record<string, number> = {};
    for (const s of [...sets.filter((q) => q.length === 2), ...sets.filter((q) => q.length > 2 && q !== right).filter((_, i) => i % 3 === 0), [...CURIOS]]) for (const pan of [s, [...s].reverse()]) {
      const r = await p.evaluate(async ([a, sp]) => {
        const n = (window as any).__nov, q = n.game, t = q.touch, cu = q.room.cabinet.curios; q.s.pan = a; q.s.scale = false; q.set(q.s); q.envDue = 0; void q.view.go(sp, { time: 0.01 }); for (let i = 0; i < 50; i++) { n.frame(0.05, false); for (let j = 0; j < 6; j++) await 0; }
        const R = new t.caster.constructor(), at = a.map((c: string) => t.where(`curio-${c}`)), xs = at.map((w: any) => w.x), ys = at.map((w: any) => w.y), m = sp === 'pan' ? 60 : 25, step = sp === 'pan' ? 13 : 4, out: [string, string | null][] = [];
        for (let x = Math.min(...xs) - m; x < Math.max(...xs) + m; x += step) for (let y = Math.min(...ys) - m; y < Math.max(...ys) + m; y += step) {
          R.ray.copy(t.ray(x, y)); let o = R.intersectObjects(a.map((c: string) => cu[c]), true)[0]?.object; while (o && !a.some((c: string) => cu[c] === o)) o = o.parent; if (!o) continue;
          const u = t.under(x, y, 0), k = a.find((c: string) => cu[c] === o)!; out.push([k, u?.hot.id.startsWith('curio-') ? q.meant(u.hit) : `(${u?.hot.id})`]);
        }
        return out;
      }, [pan, spot] as const);
      seen += r.length; closer += r.filter((q) => q[1] === null).length; const other = r.filter((q) => q[1] !== null && q[1] !== q[0]), w = other.filter((q) => !q[1]!.startsWith('(')); missed += other.length - w.length; wrong += w.length; for (const q of w) kinds[q.join('>')] = (kinds[q.join('>')] ?? 0) + 1;
      if (spot === 'pan') for (const c of pan) if (!r.some((q) => q[0] === c && q[1] === c)) await fail(`${pan.join('+')}: ${c} can't be tapped`);
    }
    log(`${spot}: ${seen} places where a thing is seen; ${wrong} take off another one, ${closer} go closer first, ${missed} do neither`);
    if (wrong) console.log(JSON.stringify(kinds));
    if (wrong || missed > seen * 0.03) await fail('the wrong thing comes off the pan');
  }
  // and with real taps, by the thing's place on the shelf
  await p.evaluate(async (a) => { const q = (window as any).__nov.game; q.s.pan = a; q.s.scale = false; q.set(q.s); q.envDue = 0; void q.view.go('scale', { time: 0.01 }); }, [...CURIOS]); await settle();
  for (const c of CURIOS) { await tap(`place-${c}`); if ((await state()).pan.includes(c)) await fail(`${c} did not come off by its label`); } for (const c of right.slice(0, 2)) await tap(`place-${c}`);
  if ((await state()).pan.join() !== right.slice(0, 2).join()) await fail('something else went on'); log('the labels take things off');
}
if (part !== 'sets' && part !== 'orders') {
  // closed in the middle, and carried on
  await p.evaluate((a) => { const q = (window as any).__nov.game; q.s.pan = a; q.s.scale = false; q.keep(); }, right.slice(0, 3)); await open('Continue');
  if ((await state()).pan.length !== 3) await fail('the pan was not kept'); await tap('cabinet'); await tap('cabfront'); await settle(); await tap(`place-${right[3]}`); await run(7); await settle(); if (!(await state()).scale) await fail('it did not give way after the game was closed'); log('kept in the middle and carried on');
}
if (errors.length) await fail('there were errors on the page');
log('the scale is honest'); await done(0);
