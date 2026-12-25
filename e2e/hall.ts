/**
 * Plays the Hall of Other Weather in a real browser, from the door of the first room to the gate at its end. The other rooms are stepped over.
 *   npx tsx e2e/hall.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=wings|gate] [--to=wings|model] [--quick]
 */
import { repairModel } from '../src/story/model.ts';
import { ANSWER } from '../src/puzzles/gears.ts';
import { repairKitchen } from '../src/story/kitchen.ts';
import { repairConservatory } from '../src/story/conservatory.ts';
import { arg, back, click, finish, home, must, open, p, pic, reload, run, settle, state, store, tap, use } from './kit.ts';

const DOOR = { v: 1, at: 'hall', time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
/** the conservatory, when it has given what it has to give */
const GROWN = repairConservatory({ seen: true, pane: true });
const COOKED = repairKitchen({ seen: true, pane: true });
const cord = async (...l: string[]) => { for (const w of l) { await tap(`cord${['rain', 'gale', 'snow', 'noon'].indexOf(w) >= 0 ? ['rain', 'gale', 'snow', 'noon'].indexOf(w) : (await state()).hall.panes.indexOf(w) + 4}`, 60); await run(0.5); await settle(60); } };
const far = async () => { await home(); await tap('@floor'); await tap('@far'); };
const cords = async () => { await home(); await tap('@cords'); };
/** a room beyond an open door isn't part of this run: in, and straight out again */
const wing = async (id: string) => {
  const at = (w: string) => p.evaluate((x) => { const g = (window as any).__nov.game; return !!g && g.s.at === x && g.free; }, w);
  for (let i = 0; i < 60 && !(await at(id)); i++) { await run(0.5); await p.waitForTimeout(300); }
  await must(`in the ${id}`, (s) => s.at === id); await p.evaluate(() => { void (window as any).__nov.game.house.travel('hall'); });
  for (let i = 0; i < 60 && !(await at('hall')); i++) { await run(0.5); await p.waitForTimeout(300); }
  await must('and in the hall again', (s) => s.at === 'hall');
};
/** nor is one that hasn't been built yet */
const noWing = async () => { await p.waitForTimeout(300); if (await p.locator('.card', { hasText: 'Look around a little longer' }).count()) await click('Look around a little longer'); };

if (arg('from') === 'wings' || arg('from') === 'gate') {
  await store({ ...DOOR, hall: { seen: true, letter: true, open: ['gale'], pairs: ['rain+snow'], bracket: false, ice: 4, pull: 2, green: 3, balloon: { at: 0, up: false } }, kitchen: COOKED, conservatory: GROWN });
  await open('Continue');
} else {
  await store(DOOR); await open('Continue'); await run(8); await settle(); await must('in the hall', (s) => s.at === 'hall' && s.hall.seen);
  await pic('hall');
  await tap('@post'); await tap('mail'); await pic('mail'); await click('Put it away'); await must('the mail is read', (s) => s.hall.letter);
  // the cords, and the oldest window shutting itself
  await cords(); await cord('gale'); await must('the gale has no pull', (s) => s.hall.open.length === 0);
  await cord('rain', 'snow'); await pic('rain-snow'); await cord('noon'); await must('two at a time', (s) => s.hall.open.join() === 'snow,noon' && s.hall.pairs.length === 2);
  // a key of ice, with everything that spoils it
  await home(); await tap('@case'); await tap('mold'); await must('the mold', (s) => s.has.includes('mold'));
  await home(); await tap('@wrain'); await use('mold', 'win0'); await must('a shut window gives no rain', (s) => s.hall.ice === 1);
  await cords(); await cord('rain'); await home(); await tap('@wrain'); await use('mold', 'win0'); await must('the mold is full', (s) => s.hall.ice === 2);
  await cords(); await cord('snow', 'noon'); await home(); await tap('@wsnow'); await use('moldwater', 'win2', 40); await must('noon across the hall keeps it from freezing', (s) => s.hall.ice === 2);
  await cords(); await cord('noon'); await must('noon is shut, snow stays', (s) => s.hall.open.join() === 'snow'); await home(); await tap('@wsnow'); await use('moldwater', 'win2', 40); await must('so does the ember', (s) => s.hall.ice === 2);
  await home(); await tap('@bracket'); await use('ember', 'ring'); await must('the ember is left behind', (s) => s.hall.bracket && !s.has.includes('ember')); await pic('bracket');
  await home(); await tap('@wsnow'); await use('moldwater', 'win2', 40); await must('a key of ice', (s) => s.has.includes('icekey'));
  await reload('with a key of ice'); await cords(); await cord('noon'); await must('noon melts it', (s) => s.hall.ice === 1); await cord('noon', 'rain');
  await home(); await use('mold', 'wet0', 40); await must('the rain on the floor is as good as the window', (s) => s.hall.ice === 2); await home(); await tap('@wsnow'); await use('moldwater', 'win2', 40); await must('another key of ice', (s) => s.hall.ice === 3);
  await home(); await tap('@kitchen'); await tap('kdoor'); await use('icekey', 'klock', 40); await must('the kitchen is open', (s) => s.hall.ice === 4); await wing('kitchen'); await pic('kitchen');
  await home(); await tap('@bracket'); await tap('ring'); await must('the ember again', (s) => s.has.includes('ember'));
  // the end of the rainbow
  await home(); await tap('@pot'); await tap('pot'); await must('nothing in the pot', (s) => s.hall.pull === 0);
  await cords(); await cord('snow', 'noon'); await must('sun and rain', (s) => s.hall.open.join() === 'rain,noon'); await pic('rainbow');
  await home(); await tap('@pot'); await pic('pot'); await tap('pot'); await must('a cord pull', (s) => s.has.includes('pull'));
  await cords(); await use('pull', 'cord1'); await must('the gale has a cord again', (s) => s.hall.pull === 2);
  // the balloon
  await cord('gale'); await must('up, and as far as the arch', (s) => s.hall.balloon.at === 1 && s.hall.balloon.up); await pic('arch');
  await cord('noon'); await must('down, and under it', (s) => s.hall.balloon.at === 2 && !s.hall.balloon.up);
  await reload('with the balloon at the gate'); await home(); await tap('@reel'); await tap('crank', 40); await must('wound home', (s) => s.hall.balloon.at === 0);
  await cords(); await cord('noon', 'noon'); await must('up and down again', (s) => s.hall.balloon.at === 2); await cord('noon'); await must('over the gate', (s) => s.hall.balloon.at === 3); await pic('landing');
  await cord('noon'); await must('it has the key', (s) => s.hall.green === 1); await home(); await tap('@reel'); await tap('crank', 60); await must('the green key', (s) => s.has.includes('greenkey'));
  await back(); await tap('@garden'); await tap('gdoor'); await use('greenkey', 'glock', 40); await must('the conservatory is open', (s) => s.hall.green === 3); await wing('conservatory');
  if (arg('to') === 'wings') await finish('the first half of the hall is solved');
  // what the wings would have given
  await p.evaluate(([cooked, grown]) => { const g = (window as any).__nov.game; Object.assign(g.s.kitchen, cooked); Object.assign(g.s.conservatory, grown); g.keep(); }, [COOKED, GROWN] as const);
}
if (arg('from') !== 'gate') {
  await far(); await pic('far'); await tap('@east'); await use('tidepane', 'win5', 40); await must('the sea is back', (s) => s.hall.panes.join() === ',tide');
  await back(); await tap('@west'); await use('springpane', 'win4', 40); await must('and April', (s) => s.hall.panes.join() === 'spring,tide'); await reload('with both windows whole');
  // a door that grows
  await cords(); if ((await state()).hall.open.includes('gale')) await cord('gale'); if (!(await state()).hall.open.includes('rain')) await cord('rain');
  await cord('spring'); await must('the door has grown', (s) => s.hall.size === 1 && s.hall.wet); await pic('grown'); await cord('spring', 'spring', 'spring', 'spring'); await must('and grown up', (s) => s.hall.size === 3);
  // a walk on the sea
  await cord('tide', 'snow'); await must('the sea is frozen', (s) => s.hall.open.join() === 'tide,snow'); await far(); await tap('@east'); await pic('frozen'); await tap('win5', 40); await must('out on the ice', (s) => s.spot === 'ice'); await pic('ice');
  await tap('@mooring'); await pic('post'); await tap('seakey'); await must('the key', (s) => s.has.includes('modelkey')); await back(); await back(); await must('and in again', (s) => s.spot === 'east');
  await back(); await tap('@little'); await use('modelkey', 'modeldoor'); await must('the door is swollen', (s) => s.hall.model === 1);
  await cords(); await cord('noon'); await must('dry', (s) => !s.hall.wet); await far(); await tap('@little'); await use('modelkey', 'modeldoor', 40); await must('the Model Room is open', (s) => s.hall.model === 2); await wing('model');
  if (arg('to') === 'model') await finish('the third door is open');
  await p.evaluate((solved) => { const g = (window as any).__nov.game; g.s.model = solved; g.keep(); }, repairModel({ key: true }));
}
// the gate
await home(); await far(); await tap('@gate'); await use('stairkey', 'gate', 40); await must('the gate is open', (s) => s.hall.gate); await noWing(); await pic('stairs');
await reload('at the end'); await finish('the hall is solved from start to end');
