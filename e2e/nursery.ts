/**
 * Plays the nursery in a real browser, from the head of the stairs to its blue door.
 *   npx tsx e2e/nursery.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=marbles|--to=marbles: one half only] [--quick]
 */
import { HOLDS, SHELF } from '../src/puzzles/cabinet.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { price } from '../src/puzzles/pricing.ts';
import { CARDS } from '../src/puzzles/zoetrope.ts';
import { SOLD } from '../src/story/nursery.ts';
import { arg, back, click, finish, H, home, must, open, pic, point, reload, run, settle, state, store, tap, use, where } from './kit.ts';

const HOUSE = { v: 1, at: 'nursery', time: 5400, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, hall: { seen: true, gate: true, letter: true }, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
/** changes pieces over until a row stands as it should */
const row = async (r: number) => { for (let p = 0; p < 2; p++) { const c = (await state()).nursery.counter[r], from = c.indexOf(SOLD[r][p]); if (from === p) continue; await tap(`piece${r}${p}`); await tap(`piece${r}${from}`, 60); } };
const cards = async () => { for (let i = 0; i < CARDS.length; i++) { const at = (await state()).nursery.strip.indexOf(i); if (at !== i) { await tap(`card${i}`); await tap(`card${at}`); } } };
/** sets the price of a door by its rollers, up or down, whichever is nearer */
const set = async (i: number, to: number) => {
  for (const [d, base] of [['t', 4], ['u', 10]] as const) for (;;) {
    const now = (await state()).nursery.tags[i], a = d === 't' ? Math.floor(now / 10) : now % 10, b = d === 't' ? Math.floor(to / 10) : to % 10; if (a === b) break;
    const up = (b - a + base) % base <= base / 2, q = await where(`roll${i}${d}`); await point(q.x, q.y + (up ? -1 : 1) * H * 0.012); await run(0.3); await settle();
  }
};
/** carries on from what was kept, in the middle of the room */
const again = async (what: string) => { await reload(what); await home(); };
const door = async (i: number) => { await tap(`cell${i}`); await set(i, price(SHELF[i])); await tap(`glass${i}`, 40); };

if (arg('from') === 'marbles') { await store({ ...HOUSE, nursery: { seen: true, wound: true, sold: true, counter: SOLD, letter: 1, strip: CARDS.map((_, i) => i), opened: [HOLDS], cloth: 2, marbles: { heed: 1, use: 1, time: 1 } } }); await open('Continue'); }
else {
  await store(HOUSE); await open('Continue'); await run(4); await settle(); await must('at the head of the stairs', (s) => s.at === 'nursery' && s.nursery.seen); await pic('nursery');
  // before she is awake: the toys can be moved, and nobody counts
  await tap('@counter'); await pic('counter'); await tap('toys'); await tap('piece00'); await tap('piece01'); await must('nobody counts yet', (s) => !s.nursery.wound && s.nursery.counter[0][0] === 2);
  await back(); await tap('tag'); await pic('tag'); await tap('key'); await must('the key stays where it is', (s) => !s.nursery.key); await back(); await tap('head'); await must('behind her', (s) => s.spot === 'nape'); await pic('nape');
  await use('windkey', 'post', 90); await must('she is awake', (s) => s.nursery.wound && s.spot === 'toys'); await pic('awake'); await again('awake');
  await tap('@counter'); await tap('hand', 60); await must('a glove costs a penny', (s) => !s.nursery.key); await back(); await use('ember', 'head', 30); await run(4.5);
  // one of the three before the toys are sold
  await home(); await tap('@drum'); await pic('drum'); await tap('crank', 60); await must('it jumps', (s) => !s.nursery.marbles.heed); await cards(); await tap('lens'); await tap('crank', 60); await must('it runs', (s) => s.nursery.marbles.heed === 1 && s.has.includes('heedmarble')); await pic('runs');
  await home(); await tap('@counter'); await tap('toys'); await row(0); await row(1); await pic('sums'); await row(2); await must('all three are sold', (s) => s.nursery.sold && s.nursery.letter === 1 && s.spot === 'chest'); await pic('chest');
  await again('with three empty places'); await tap('@post'); await tap('mail'); await pic('mail'); await click('Put it away'); await must('the letter is read', (s) => s.nursery.letter === 2); await home(); await tap('@window'); await pic('window');
  // the case: a wrong price, a wrong toy, the right one
  await home(); await tap('@ledgers'); await tap('ledgers'); await pic('ledgers'); await click('Put it away'); await home(); await tap('@case'); await pic('case');
  await tap('cell3'); await tap('glass3'); await must('it is locked', (s) => s.nursery.opened.length === 0); await back(); await door(3); await must('an empty one', (s) => s.nursery.opened.join() === '3' && !s.nursery.marbles.use); await pic('empty'); await back();
  await door(HOLDS); await must('the right one', (s) => s.nursery.marbles.use === 1); await pic('found'); await again('with two marbles');
  // the cradle: watched, not watched, and tucked in
  await tap('@cradle'); await tap('cradle'); await pic('cradle'); const t = (await state()).nursery.clock; await run(5); await must('it stands still while you look', (s) => s.nursery.clock === t); await home(); await tap('@counter'); await run(20); await must('and runs while you do not', (s) => s.nursery.clock > t + 15); await home();
  await tap('@stand'); await pic('stand'); await tap('stand', 40); await must('the sheet', (s) => s.has.includes('dustsheet')); await pic('nobody'); await home(); await tap('@cradle'); await use('dustsheet', 'cradle', 60); await must('three marbles', (s) => s.nursery.marbles.time === 1 && s.nursery.cloth === 2); await pic('tucked');
  await again('with three marbles'); if (arg('to') === 'marbles') await finish('the first half of the nursery is solved');
}
await tap('@counter'); await tap('chest'); await use('heedmarble', 'slot-use', 40); await must('it rolls out again', (s) => s.nursery.marbles.heed === 1); await use('heedmarble', 'slot-heed', 60); await must('one', (s) => s.nursery.marbles.heed === 2); await pic('one');
await must('and still at her little door', (s) => s.spot === 'chest'); await use('usemarble', 'slot-use', 60); await again('with two in their places'); await home(); await tap('@counter'); await use('timemarble', 'chest'); await tap('slot-time', 90); await must('all three', (s) => s.nursery.priced); await pic('priced'); await again('priced');
await tap('@mirror'); await tap('mirror'); await must('not yet', (s) => !s.nursery.mirror); await home(); await tap('@door'); await tap('door'); await must('shut', (s) => !s.nursery.up);
await home(); await tap('@counter'); await tap('hand', 90); await must('the key', (s) => s.nursery.key && s.has.includes('towerkey')); await pic('key'); await again('with the key');
await tap('@mirror'); await tap('mirror', 40); await must('turned round', (s) => s.nursery.mirror); await pic('mirror'); await home();
for (const w of ['stove', 'kite', 'horse', 'sketches', 'moon']) { await tap(`@${w}`); await tap(w); await pic(w); await home(); }
await tap('@door'); await use('towerkey', 'door', 60); await run(3); await settle(60); await must('up to the last room', (s) => s.nursery.up && s.at === 'winding'); await pic('winding');
await tap('@door', 60); await run(2); await settle(60); await must('and back', (s) => s.at === 'nursery'); await tap('@stairs', 60); await run(2); await settle(60); await must('down to the hall', (s) => s.at === 'hall');
await finish('the nursery is solved from start to end');
