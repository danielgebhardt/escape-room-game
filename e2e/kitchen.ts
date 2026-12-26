/**
 * Plays the Kitchen Below the Tide in a real browser, from the foot of the stairs to the pane of glass.
 *   npx tsx e2e/kitchen.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=soup|--to=soup: one half only] [--quick]
 */
import { ANSWER as GEARED } from '../src/puzzles/gears.ts';
import { ANSWER, LOOSE } from '../src/puzzles/seating.ts';
import { START } from '../src/puzzles/gravy.ts';
import { arg, back, click, drag, fail, finish, H, home, item, must, open, p, path_, pic, point, reload, run, seen, settle, state, store, tap, use, W } from './kit.ts';

const GEARS = { v: 1, at: 'kitchen', time: 3000, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...GEARED }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'], hall: { seen: true, letter: true, ice: 4, open: [], pairs: [] } };
/** a point of the room, on the screen */
const at = (x: number, y: number, z: number) => p.evaluate(([a, b, c]) => { const g = (window as any).__nov.game, v = g.e.camera.position.clone().set(a, b, c).project(g.e.camera); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }, [x, y, z] as const);
/** a point of the wheel: how far from its middle, and which foot it points to */
const rim = (r: number, feet: number) => p.evaluate(([q, f]) => { const g = (window as any).__nov.game, a = Math.PI / 2 + ((4 - f) * Math.PI) / 6, v = g.r.helm.tilt.localToWorld(g.e.camera.position.clone().set(Math.cos(a) * q, Math.sin(a) * q, 0.055)).project(g.e.camera); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }, [r, feet] as const);
/** until the sea has come to rest */
const calm = async () => { for (let i = 0; i < 60; i++) { await run(0.3); if (!(await p.evaluate(() => !!(window as any).__nov.game.pump))) { await settle(); return; } } await fail('the sea never came to rest'); };
const tide = async (n: number) => { await home(); await tap('helm'); const [x, y] = await rim(0.13, n); await point(x, y); await calm(); await must(`the sea stands at ${n}`, (s) => s.kitchen.tide === n); await home(); };
const pull = async (way: string, l: string) => { for (const c of l) { await tap(`${way}-${c === '+' ? 'in' : 'out'}`); await calm(); } };
/** turns towards a thing, and then uses something on it without waiting for what comes of it */
const give = async (what: string, id: string) => {
  const free = (x: number, y: number) => p.evaluate(([a, b]) => document.elementFromPoint(a, b)?.tagName === 'CANVAS', [x, y] as const);
  let q = await seen(id);
  for (let i = 0; i < 14 && (!q || q.x < 20 || q.x > W - 20 || !(await free(q.x, q.y))); i++) { await drag(W / 2, H * 0.4, q ? Math.max(-W * 0.4, Math.min(W * 0.4, W / 2 - q.x)) : -W * 0.4, 0); await run(0.6); q = await seen(id); }
  if (!q) return fail(`${id} is not on the screen`);
  await item(what); await point(q.x, q.y);
};
/** fails when a thing can't be seen from here */
const lookAt = async (id: string) => { const q = await seen(id); if (!q || q.x < 0 || q.x > W || q.y < 0 || q.y > H) await fail(`${id} can't be seen from here`); };

if (arg('from') === 'soup') {
  await store({ ...GEARS, kitchen: { seen: true, tide: 5, cork: true, cupboard: true, paper: true, cards: 'laid', seats: ANSWER, ladle: 'held', docked: true, leaf: true, called: true, pepper: true, candle: true, lead: 'hung', melted: true, thyme: true } });
  await open('Continue');
} else {
  await store(GEARS); await open('Continue'); await run(4); await settle(); await must('in the kitchen', (s) => s.at === 'kitchen' && s.kitchen.seen && s.lots.includes('k_sea')); await pic('arrival');
  await tap('dish'); await must('the dish', (s) => s.lots.includes('k_dish'));
  // the wheel, by its numbers and by its rim
  await tap('helm'); await must('the wheel', (s) => s.lots.includes('k_wheel')); await pic('wheel');
  await path_(await Promise.all(Array.from({ length: 13 }, (_, i) => rim(0.36, 3 + (2 * i) / 12)))); await calm(); await must('dragged to five', (s) => s.kitchen.tide === 5); await pic('five-feet');
  await path_(await Promise.all(Array.from({ length: 31 }, (_, i) => rim(0.36, 5 - (6.4 * i) / 30)))); await calm(); await must('it stops at one', (s) => s.kitchen.tide === 1); await pic('one-foot');
  { const [x, y] = await rim(0.13, 8); await point(x, y); await calm(); await must('eight', (s) => s.kitchen.tide === 8); } await pic('eight-feet'); await home(); await pic('under-water');
  await tide(3); await tap('tube'); await tap('tube1'); await must('too far down', (s) => !s.kitchen.cork); await pic('tube');
  await tide(5); await tap('tube'); await pic('tube-five'); await tap('tube1'); await must('the key', (s) => s.has.includes('cookkey'));
  await home(); await tap('cupboard'); await use('cookkey', 'cupdoors'); await must('the cupboard', (s) => s.kitchen.cupboard); await pic('cupboard');
  await tap('writing'); await tap('fish'); await tap('pack'); await tap('note'); await run(0.4); await pic('note'); await click('Put it away'); await must('three things', (s) => ['leadfish', 'placecards', 'seatnote'].every((i) => s.has.includes(i)));
  await reload('with full pockets');
  // supper for twelve
  await home(); await tap('table'); await use('placecards', 'dome'); await must('the cards are laid', (s) => s.kitchen.cards === 'laid'); await run(1); await pic('cards');
  await tap('card-honor'); await tap('seat9'); await tap('card-honor'); await tap('card-honor'); await must('the first card sits', (s) => s.kitchen.seats.honor === 9);
  const open_ = [1, 2, 6, 10, 11]; for (const g of LOOSE.slice(1)) { await tap(`card-${g}`); await tap(`seat${open_.shift()}`); await run(0.6); }
  await must('all sit, and nobody is happy', (s) => LOOSE.every((g) => s.kitchen.seats[g] >= 0) && s.kitchen.ladle === 'dome'); await run(1); await pic('unhappy');
  await reload('with a supper that went wrong'); await home(); await tap('table');
  for (const g of LOOSE) if ((await state()).kitchen.seats[g] !== ANSWER[g]) { await tap(`card-${g}`); const n = ANSWER[g], s = (await state()).kitchen.seats, there = LOOSE.find((x) => x !== g && s[x] === n); await tap(there ? `card-${there}` : `seat${n}`); await run(0.6); }
  await run(5); await settle(); await must('all are content', (s) => LOOSE.every((g) => s.kitchen.seats[g] === ANSWER[g])); await pic('dome'); await tap('dome'); await must('the ladle', (s) => s.has.includes('ladle'));
  // the gravy
  await home(); await tap('case'); await pic('case'); await pull('case', '+-'); await tap('home'); await must('home again', (s) => s.kitchen.boat.x === START.x);
  while ((await state()).kitchen.tide > 2) await pull('case', '-'); await must('two feet', (s) => s.kitchen.tide === 2 && s.kitchen.boat.x === 0 && s.kitchen.boat.h === 3);
  await pull('case', '++-+-'); await must('flags where it stood', (s) => s.kitchen.flags.length === 3); await pic('case-half'); await pull('case', '+-'); await reload('with the boat on its way'); await home(); await tap('case'); await pull('case', '--+-++'); await run(8); await settle(); await must('in the bay', (s) => s.kitchen.docked && s.kitchen.flags.length === 5); await pic('bay');
  await tap('leaf'); await must('the leaf', (s) => s.has.includes('bayleaf'));
  // the call
  await tide(5); await tap('pans'); await tap('pan3'); await tap('larderdoor'); await pic('larder'); await back(); await pic('pans'); await pull('pans', '--+'); await pic('pans-half'); await pull('pans', '+---'); await run(4); await settle(); await must('the larder is open', (s) => s.kitchen.called);
  await tap('pepper'); await must('the pepper', (s) => s.has.includes('bellpepper'));
  // the cellar
  await home(); await tap('bell'); await tap('thebell'); await use('leadfish', 'thebell', 60); await must('nothing without a flame', (s) => s.has.includes('leadfish') && !s.kitchen.melted);
  await use('ember', 'thebell'); await must('the candle', (s) => s.kitchen.candle && s.has.includes('ember')); await pic('bell');
  await give('leadfish', 'thebell'); await run(7.4); await pic('cellar'); await run(3.2); await pic('cellar-2'); await settle(60); await must('the wax has melted', (s) => s.kitchen.melted); await pic('jar'); await tap('jar'); await must('the thyme', (s) => s.has.includes('thyme'));
}
if (arg('to') !== 'soup') {
  // the pot
  await tide(1); await tap('range'); await tap('pot'); await pic('range');
  const push = async () => { await lookAt('pot'); const a = await at(-2.62, await p.evaluate(() => (window as any).__nov.game.r.range.pot.position.y + 0.25), -2.6), z = await at(-1.2, await p.evaluate(() => (window as any).__nov.game.r.range.pot.position.y + 0.25), -2.6); await path_(Array.from({ length: 26 }, (_, i) => [a[0] + ((z[0] - a[0]) * Math.min(i, 20)) / 20 + (i > 20 ? (i % 2) : 0), a[1] + ((z[1] - a[1]) * Math.min(i, 20)) / 20])); await run(1.5); await settle(); };
  await tide(3); await tap('range'); await push(); await must('it bumps into the range', (s) => !s.kitchen.pot);
  await tide(4); await tap('range'); await push(); await must('over the range', (s) => s.kitchen.pot); await pic('pot'); await tap('bar'); await must('too high for the bar', (s) => !s.kitchen.bar);
  await tide(3); await tap('range'); await tap('bar'); await must('held down', (s) => s.kitchen.bar); await pic('bar');
  await tide(5); await run(3); await must('full', (s) => s.kitchen.full); await reload('with a full pot'); await tide(2); await tap('range');
  for (const h of ['thyme', 'bayleaf', 'bellpepper']) await use(h, 'pot'); await must('three herbs', (s) => s.kitchen.into.length === 3);
  await use('ember', 'firebox'); await must('no fire under water', (s) => !s.kitchen.fire); await use('ladle', 'thehand'); await must('the ladle', (s) => s.kitchen.ladle === 'hand'); await use('windkey', 'thehand', 60); await must('no soup without a fire', (s) => !s.kitchen.cooked);
  await tide(1); await tap('range'); await use('ember', 'firebox'); await must('a fire', (s) => s.kitchen.fire); await pic('fire');
  await tide(2); await run(3); await must('drowned', (s) => !s.kitchen.fire); await tide(1); await tap('range'); await use('ember', 'firebox');
  await give('windkey', 'thehand'); await run(4.2); await pic('stirring'); await run(3.6); await pic('pouring'); await settle(60); await must('soup', (s) => s.kitchen.cooked); await pic('soup');
  await tap('soup'); await must('in hand', (s) => s.has.includes('soup')); await reload('with the soup');
  await home(); await tap('table'); await use('soup', 'seat3'); await must('not for them', (s) => !s.kitchen.served);
  await give('soup', 'seat10'); await run(6.5); await pic('served'); await run(3); await pic('breath'); await run(4); await pic('draining'); await settle(80); await must('supper is over', (s) => s.kitchen.served && s.kitchen.tide === 0); await pic('supper');
  await reload('with a dry floor'); await home(); await pic('dry'); await tap('drain'); await tap('grate'); await pic('drain'); await tap('grate'); await must('the pane', (s) => s.has.includes('tidepane') && s.kitchen.pane);
  await home(); await tap('helm'); { const [x, y] = await rim(0.13, 3); await point(x, y); await run(2); await must('it stays at zero', (s) => s.kitchen.tide === 0); }
  await home(); await tap('icebox'); await tap('icedoor'); await tap('theapron'); await home(); await tap('stairs'); await pic('stairs'); await tap('up', 90); await run(3); await must('up to the hall again', (s) => s.at === 'hall' && s.has.includes('tidepane') && !s.has.includes('seatnote'));
}
await finish('played the kitchen from start to end');
