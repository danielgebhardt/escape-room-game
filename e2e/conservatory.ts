/**
 * Plays the Conservatory in a real browser, from its door to the thing it has to give, with a few wrong turns on the way.
 *   npx tsx e2e/conservatory.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=lock|--to=lock: one half only] [--quick]
 */
import { ANSWER } from '../src/puzzles/gears.ts';
import { arg, back, finish, home, must, open, p, pic, reload, run, settle, state, store, tap, TOUCH, use } from './kit.ts';

const DOOR = { v: 1, at: 'conservatory', time: 3600, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'], hall: { seen: true, letter: true, open: [], pairs: [], ice: 4, pull: 2, green: 3 } };
const c = async () => (await state()).conservatory;
/** through a door */
const door = async (y: number) => { await home(); await tap(`door${y}`, 40); await must(`winter ${y + 1}`, (s) => s.conservatory.year === y); };
/** by the almanac */
const leaf = async (y: number) => { const l = p.locator('#almanac button').nth(y); if (TOUCH) await l.tap(); else await l.click(); await run(0.2); await settle(40); await must(`winter ${y + 1}`, (s) => s.conservatory.year === y); };
const bed = async () => { await home(); await tap('bed'); };

if (arg('from') === 'lock') {
  await store({ ...DOOR, conservatory: { seen: true, year: 3, wound: true, beans: true, sown: 0, pole: 1, cage: true, can: true, acorn: 0, caps: true, putty: true } });
  await open('Continue');
} else {
  await store(DOOR); await open('Continue'); await run(3); await must('in the conservatory', (s) => s.at === 'conservatory' && s.conservatory.seen); await pic('tonight');
  await tap('door0'); await must('the doors are asleep', (s) => s.conservatory.year === 3 && s.spot === 'door0');
  await home(); await tap('dial'); await use('windkey', 'dial', 40); await must('the clock is wound', (s) => s.conservatory.wound); await pic('awake');
  // something to climb
  await door(0); await pic('first'); await tap('benchh'); await pic('bench'); await tap('beans'); await tap('putty'); await must('from the bench', (s) => s.has.includes('beans') && s.has.includes('putty'));
  await door(3); await bed(); await use('beans', 'soil'); await must('too late to sow', (s) => s.conservatory.sown === -1);
  await door(0); await bed(); await use('beans', 'soil'); await must('sown', (s) => s.conservatory.sown === 0); await tap('middle'); await must('and dug up', (s) => s.has.includes('beans')); await use('beans', 'soil');
  await door(2); await pic('last'); await tap('bar'); if (!(await state()).has.includes('pole')) await tap('bar'); await must('the bar', (s) => s.has.includes('pole')); await bed(); await use('pole', 'soil'); await must('frozen earth', (s) => s.conservatory.pole === -1);
  await door(1); await bed(); await pic('shoot'); await use('pole', 'soil'); await must('it stands', (s) => s.conservatory.pole === 1); await reload('with the pole in the bed');
  await door(3); await pic('grown'); await tap('vineh', 40); await must('up in the roof', (s) => s.spot === 'dome'); await pic('dome'); await tap('cage', 40); await must('the almanac', (s) => s.conservatory.cage); await back();
  // water in a stone
  await leaf(0); await tap('lionh'); await pic('lion'); await tap('can'); await use('can', 'lion'); await must('a full can', (s) => s.has.includes('fullcan'));
  await leaf(2); await tap('acornh'); await use('fullcan', 'acorn'); await must('nothing pours in the frost', (s) => s.conservatory.water); await leaf(1); await use('fullcan', 'acorn'); await must('watered', (s) => s.conservatory.acorn === 1);
  await leaf(2); await pic('split'); await leaf(3); await pic('halves'); await tap('tin'); await must('the caps', (s) => s.has.includes('budcaps')); await reload('with the caps');
  if (arg('to') === 'lock') await finish('the first half of the conservatory is solved');
}
// a tree that has to be grown
await home(); await tap('lockh'); await pic('tree'); await leaf(0); await use('budcaps', 'bud0:0'); await must('capped', (s) => s.conservatory.tree[0].join() === '0'); await leaf(1); await tap('bud1:4');
await leaf(3); await must('not yet', (s) => !s.conservatory.lock); await pic('half'); await leaf(1); await tap('bud1:-4'); await leaf(2); await pic('caps'); await tap('bud2:4'); await leaf(3); await must('it opens', (s) => s.conservatory.lock); await pic('niche');
await tap('round'); await must('the bulb', (s) => s.has.includes('bulb')); await reload('with the bulb');
// four winters for a lily
await bed(); await use('bulb', 'soil'); await must('not tonight', (s) => s.conservatory.bulb === 1); await leaf(0); await use('bulb', 'soil'); await use('ember', 'soil'); await must('planted, and warm', (s) => s.conservatory.bulb === 2 && !s.has.includes('ember')); await pic('warm');
if (!(await c()).water) { await home(); await tap('lionh'); await use('can', 'lion'); }
await leaf(1); await bed(); await use('fullcan', 'soil'); await must('it hisses dry', (s) => !s.conservatory.wet && !s.conservatory.water); await tap('ember'); await must('the ember again', (s) => s.has.includes('ember')); await pic('dry');
await leaf(0); await bed(); await use('ember', 'soil'); await must('it stays buried a winter earlier', (s) => s.conservatory.ember[0] === 1 && s.conservatory.ember[1] === -1 && s.has.includes('ember')); await leaf(1); await bed();
await leaf(3); await home(); await tap('lionh'); await use('can', 'lion'); await leaf(1); await bed(); await use('fullcan', 'soil'); await must('wet', (s) => s.conservatory.wet); await reload('with a wet bed');
await home(); await tap('lionh'); await tap('spouth'); await use('putty', 'spout'); await must('the pipe is shut', (s) => s.conservatory.plug === 1); await pic('spout'); await leaf(2); await bed(); await pic('bud');
await leaf(3); await pic('ready'); await home(); await tap('vineh', 40); await pic('chain'); await tap('chain', 90); await must('it blooms', (s) => s.conservatory.bloom && s.has.includes('ember')); await pic('bloom');
await tap('pane', 40); await must('the pane', (s) => s.has.includes('springpane')); await reload('at the end');
await home(); await tap('hall'); await tap('hall', 60); for (let i = 0; i < 80 && !(await p.evaluate(() => (window as any).__nov.game?.s.at === 'hall')); i++) { await run(0.5); await p.waitForTimeout(300); } await must('back in the hall', (s) => s.at === 'hall');
await finish('the conservatory is solved from start to end');
