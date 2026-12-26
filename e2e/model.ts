/**
 * Plays the Model Room in a real browser, from the door to the key it is about.
 *   npx tsx e2e/model.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=audience|inch] [--to=audience|inch] [--quick]
 */
import { arg, back, click, drag, finish, home, item, must, open, p, pic, point, reload, run, seen, settle, state, store, tap, TOUCH, where } from './kit.ts';
import { ANSWER } from '../src/puzzles/gears.ts';

const DOOR = { v: 1, at: 'hall', time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
const HALL = { ...DOOR, at: 'model', hall: { seen: true, letter: true, model: 2 } };
const AUDIENCE = { ...HALL, model: { seen: true, wound: true, moved: true, cup: 2, box: true, at: { admiral: -1, baker: -1, clerk: -1, dancer: -3, empress: 2 }, small: true, thimble: 8, mail: 1 } };
const CONTENT = { ...HALL, model: { ...AUDIENCE.model, at: { admiral: 8, baker: 3, clerk: 5, dancer: 7, empress: 9 }, small: false, thimble: 2, eye: true, mail: 2 } };
const from = arg('from'), to = arg('to');
/** uses something that is carried; what was only just picked up is in the hand already */
const use = async (i: string, on: string, most = 30) => { if ((await p.evaluate(() => (window as any).__nov.ui.selected)) !== i) await item(i); await tap(on, most); };
const attic = async () => { if ((await state()).spot === 'attic') return; await home(); await tap('modelattic'); };
const table = async () => { if ((await state()).spot === 'table') return; await home(); await tap('model'); };

if (!from) {
  await store(HALL); await open('Continue'); await run(8); await settle(); await must('in the Model Room', (s) => s.at === 'model' && s.model.seen); await pic('room');
  // looking about before anything is wound
  await tap('wardrobe0'); await pic('wardrobe'); await tap('w:wardrobe'); await must('it is too heavy', (s) => !s.model.moved); await home();
  await tap('bigkey'); await pic('key'); await home(); await tap('shelf'); await pic('shelf'); await tap('s:dancer'); await must('out of reach', (s) => s.model.at.dancer === -3); await home();
  await tap('plan'); await pic('plan'); await home(); await tap('bench'); await pic('bench'); await tap('b:box'); await pic('box'); await back(); await home();
  await tap('dish'); await pic('dish'); await home(); await tap('lamp'); await pic('lamp'); await home(); await tap('door'); await pic('door'); await home();
  await tap('model'); await pic('shut'); await use('windkey', 'shaft', 60); await must('it is wound', (s) => s.model.wound); await pic('open'); await reload('wound');
  await attic(); await pic('attic'); await tap('m:wardrobe0', 60); await must('the wardrobe has moved', (s) => s.model.moved); await pic('attic-moved');
  await home(); await tap('cupboard'); await tap('w:cupboard'); await must('locked', (s) => s.model.cup === 0);
  await attic(); await tap('m:key'); await must('a key of the right size', (s) => s.has.includes('cupkey')); await reload('with the key');
  await home(); await tap('bigkey2'); await pic('mark'); await home(); await tap('wardrobe1'); await tap('w:wardrobe2'); await pic('gloves');
  await home(); await use('cupkey', 'cupboard'); await use('cupkey', 'w:cupboard'); await must('the cupboard is open', (s) => s.model.cup === 2); await pic('cupboard');
  await tap('w:cupboard'); await pic('paper'); await click('Put it away'); await must('three figures', (s) => ['admiral', 'baker', 'clerk'].every((i) => s.has.includes(i))); await run(6); await settle();
  await home(); await tap('post'); await tap('d:post'); await click('Put it away'); await must('the mail is read', (s) => s.model.mail === 2);
  if (to === 'audience') await finish('the first part of the Model Room is solved');
}
if (!from || from === 'audience') {
  if (from) { await store(AUDIENCE); await open('Continue'); }
  await attic(); await tap('m:dancer'); await must('a very small dancer', (s) => s.has.includes('tinydancer'));
  await use('tinydancer', 'm:star7'); await must('set down', (s) => s.model.at.dancer === 7 && s.model.small); await home(); await tap('here7'); await must('and picked up at her right size', (s) => s.has.includes('dancer')); await reload('with the dancer');
  // some of them where they don't belong, then a swap, then a drag
  await attic(); await use('admiral', 'm:star10'); await use('baker', 'm:star3'); await use('clerk', 'm:star5'); await must('three stand', (s) => s.model.at.admiral === 10 && s.model.at.baker === 3 && s.model.at.clerk === 5); await pic('three');
  await tap('m:thing8'); await must('the thimble', (s) => s.has.includes('thimble')); await reload('half way'); await attic();
  await use('dancer', 'm:star8'); await use('thimble', 'm:on10'); await must('they change places', (s) => s.model.thimble === 10 && s.has.includes('admiral')); await tap('m:star7'); await must('the admiral at seven', (s) => s.model.at.admiral === 7);
  const a = (await seen('m:on7'))!, z = (await seen('m:on8'))!; await drag(a.x, a.y, z.x - a.x, z.y - a.y + (TOUCH ? 24 : 0)); await run(1); await settle(); await must('dragged, they change places', (s) => s.model.at.admiral === 8 && s.model.at.dancer === 7);
  await home(); await pic('giants'); await attic();
  await tap('m:on2'); await must('the empress', (s) => s.has.includes('empress')); await tap('m:star9', 80); await must('all five are content', (s) => s.model.eye); await pic('eye');
  await tap('b:box'); await pic('tin'); await click('Put it away'); await must('two lamps and some cheese', (s) => s.model.tin && ['dolllamp1', 'dolllamp2', 'inchcheese'].every((i) => s.has.includes(i))); await reload('with the tin');
  if (to === 'inch') await finish('the second part of the Model Room is solved');
}
if (from === 'inch') { await store({ ...CONTENT, model: { ...CONTENT.model, tin: true } }); await open('Continue'); }
// dinner
await attic(); await use('inchcheese', 'm:dish'); await must('dinner is served', (s) => s.model.cheese);
if ((await state()).model.thimble !== -1) await tap(`m:thing${(await state()).model.thimble}`);
await use('thimble', 'm:lamp'); await must('dark', (s) => s.model.thimble === -2); await pic('dark'); await home(); await pic('dark-room');
await table(); await pic('dark-table'); await use('dolllamp1', 'front:kitchen', 60); await must('she leaves the kitchen', (s) => s.model.inch.at === 'receiving'); await pic('runs');
await use('dolllamp2', 'front:receiving', 60); await must('and goes to the hall', (s) => s.model.inch.at === 'hall'); await reload('with Inch in the hall');
await table(); await tap('lamp0:kitchen'); await tap('front:conservatory', 60); await tap('lamp1:receiving'); await tap('front:hall', 90); await must('she is at dinner', (s) => s.model.dined); await pic('dined'); await reload('at dinner');
// the key, the long way round: small first
await attic(); await pic('attic-dined'); await tap('m:inch'); await must('a very small key', (s) => s.has.includes('tinykey')); const h = [2, 3, 5, 7, 8, 9, 10].find((q) => !Object.values(CONTENT.model.at).includes(q))!;
await use('tinykey', `m:star${h}`); await must('set down', (s) => s.model.tiny === 2); await home(); await pic('lying'); await tap(`here${h}`); await must('the stair key', (s) => s.model.key && s.has.includes('stairkey')); await pic('done');
await reload('at the end'); await home(); await tap('door'); const way = await where('d:door'); await point(way.x, way.y);
for (let i = 0; i < 40 && !(await p.evaluate(() => { const g = (window as any).__nov.game; return g?.s.at === 'hall' && g.free; })); i++) { await run(0.5); await p.waitForTimeout(100); }
 await must('back in the hall, with the key', (s) => s.at === 'hall' && s.has.includes('stairkey') && !s.has.includes('thimble'));
await finish('the Model Room is solved from start to end');
