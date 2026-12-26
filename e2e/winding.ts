/**
 * Plays the last room in a real browser, from its door to the end.
 *   npx tsx e2e/winding.ts [--size=390x844] [--touch] [--shots=<dir>] [--from=page|--to=page: one half only] [--quick]
 */
import { ANSWER } from '../src/puzzles/gears.ts';
import { SCHEDULE } from '../src/puzzles/schedule.ts';
import { MARKS } from '../src/puzzles/signer.ts';
import { repairConservatory } from '../src/story/conservatory.ts';
import { arg, back, click, fail, finish, H, home, log, must, open, p, path_, pic, point, reload, run, settle, state, store, tap, TOUCH, use, W } from './kit.ts';

const DOOR = { v: 1, at: 'winding', time: 9000, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, hall: { seen: true, letter: true, gate: true, green: 3, ice: 4, model: 2, size: 3, pull: 2, panes: ['tide', 'spring'] }, kitchen: { seen: true, pane: true }, conservatory: repairConservatory({ seen: true, pane: true }), nursery: { up: true }, lots: ['letter', 'coat', 'reception', 'cabinet', 'h-gale', 'h-balloon', 'h-pot', 'h-shoes', ...SCHEDULE.map((l) => l.lot)], said: ['walk', 'back', 'hand', 'use', 'ember'] };
const press = async (sel: string) => { const l = p.locator(sel).last(); await l.scrollIntoViewIfNeeded(); if (TOUCH) await l.tap(); else await l.click(); await p.waitForTimeout(60); };
const names = SCHEDULE.map((l) => l.lot), KEPT = [0, 3, 5, 7, 9];

if (arg('from') === 'page') await store({ ...DOOR, winding: { seen: true, letter: true, clause: true, names, dry: names.map(() => true), marks: 3, slip: 1 } });
else await store(DOOR);
await open('Continue'); await run(14); await settle(); await pic('room');
if (arg('from') !== 'page') {
  await must('up in the last room', (s) => s.winding.seen);
  await tap('@tube'); await tap('mail'); await pic('letter'); await click('Put it away'); await must('the letter is read', (s) => s.winding.letter);
  await home(); await tap('@page'); await pic('page');
  await tap('strip1'); await tap('strip3'); await pic('two'); await must('two lines are tucked away', (s) => s.winding.tucked[1] && s.winding.tucked[3]);
  await tap('ear3'); await must('a corner pulls a line out again', (s) => !s.winding.tucked[3] && s.winding.tucked[1]);
  await tap('strip2'); await tap('ear2'); await must('or two at once', (s) => !s.winding.tucked[1] && !s.winding.tucked[2]);
  await tap('strip4'); await tap('head'); await must('the heading smooths it all out', (s) => !s.winding.tucked.includes(true)); await reload('with a flat page'); await home(); await tap('@page');
  for (const i of [10, 8, 6, 4, 2, 1]) { if (i === 10) continue; await tap(`strip${i}`, 40); if (i === 2) await pic('nearly'); }
  await must('the clause is found', (s) => s.winding.clause && s.winding.tucked.every((q: boolean, i: number) => i === 10 || q !== KEPT.includes(i))); await pic('clause');
  await tap('back'); await pic('schedule'); await press('[data-line="0"]'); await pic('choices');
  await press('.choices [data-lot="coat"]'); await must('a wrong name stays wet', (s) => s.winding.names[0] === 'coat' && !s.winding.dry[0]);
  for (const [i, n] of names.entries()) { await press(`[data-line="${i}"]`); await press(`.choices [data-lot="${n}"]`); }
  await pic('named'); await click('Back to the page'); await must('every name has dried', (s) => s.winding.dry.every(Boolean)); await pic('dry'); await reload('with the names in');
  await home(); await tap('@signer'); await pic('machine'); await tap('plate'); await must('close to the plate', (s) => s.spot === 'plate'); await pic('plate'); await back();
  await tap('push', 60); await must('a wrong line is wiped away', (s) => s.winding.marks === 0); await tap('slip'); await must('and the slip stays', (s) => s.winding.slip === 0);
  // every weight by taps beside it, the dial by turning it round
  for (const [n, m] of MARKS.entries()) {
    for (const side of ['across', 'up'] as const) {
      // a tap above the weight moves it up by one mark, below it down
      for (let i = 0; i < 6; i++) {
        const now = (await state()).winding.set[side]; if (now === m[side]) break;
        const at = await p.evaluate(([q, up]) => { const g = (window as any).__nov.game, o = g.room.signer.arms[q === 'up' ? 1 : 0].bob, b = o.getWorldPosition(o.position.clone()).project(g.e.camera); return { x: ((b.x + 1) / 2) * innerWidth, y: ((1 - b.y) / 2) * innerHeight + (up ? -24 : 24) }; }, [side, m[side] < now] as const);
        await point(at.x, at.y); await run(0.3); await settle();
      }
    }
    for (let i = 0; i < 6 && (await state()).winding.set.late !== m.late; i++) await tap('late');
    await must(`set for mark ${n + 1}`, (s) => s.winding.set.across === m.across && s.winding.set.up === m.up && s.winding.set.late === m.late);
    if (n === 2) { await p.evaluate(() => { const g = (window as any).__nov.game; g.touch.hots.find((h: any) => h.id === 'push').tap(null); }); await run(5); await pic('drawing'); await settle(40); } else await tap('push', 60);
    await must(`mark ${n + 1} is on the slip`, (s) => s.winding.marks === n + 1);
  }
  await pic('marks'); await tap('slip'); await must('her signature', (s) => s.has.includes('slip'));
}
if (arg('to') === 'page') await finish('the first half of the last room is solved');
await reload('with her signature'); await home(); await tap('@page'); await use('slip', 'back', 60); await must('countersigned', (s) => s.winding.slip === 2 && s.winding.breath === 1); await pic('countersigned');
await home(); await tap('@desk'); await tap('spoon'); await tap('wax'); await use('ember', 'wax', 60); await must('the wax is poured', (s) => s.winding.wax); await pic('wax'); await reload('with soft wax');
await home(); await tap('@tube'); await pic('basket'); await tap('mail'); await must('the held breath', (s) => s.has.includes('breath'));
await home(); await tap('@spring'); await use('windkey', 'shaft'); await must('the cover is still shut', (s) => !s.winding.wound);
await home(); await tap('@page'); await use('breath', 'back', 60); await must('sealed', (s) => s.winding.breath === 3); await pic('shaft'); await reload('with the seal on it');
await home(); await tap('@page'); await pic('sealed'); await home(); await tap('@spring'); await use('windkey', 'shaft', 60); await must('wound, and the key stays', (s) => s.winding.wound && !s.has.includes('windkey')); await pic('wound'); await reload('with the spring wound');
await home(); await tap('@ledger'); await tap('book', 40); await pic('worth');
await click('600 pounds'); await must('a price does not hold', (s) => !s.winding.first); await click('Nothing of value'); await must('the first line is filled in', (s) => s.winding.first); await run(6);
await p.waitForSelector('.pad'); await click('Not yet'); await must('not yet', (s) => !s.winding.done); await reload('with a line to sign'); await home(); await tap('@ledger'); await tap('book', 40);
const b = (await p.locator('.pad').boundingBox())!; if (b.x < 0 || b.x + b.width > W || b.y + b.height > H) await fail('the sheet to sign on does not fit');
await path_(Array.from({ length: 40 }, (_, i) => [b.x + b.width * (0.12 + i * 0.018), b.y + b.height * (0.5 + 0.28 * Math.sin(i * 0.9))])); await pic('signing');
await press('.sign .close:not(.plain):not([disabled]):has-text("That is my name")'); await p.waitForTimeout(400); await run(3); await must('signed', (s) => s.winding.done && s.winding.sign.length > 40);
await settle(40); await pic('last-letter'); await click('Put it away'); await settle(40); await run(1); await pic('the-end');
await click('Stay for the morning'); await run(3); await pic('morning'); await reload('after the end'); await run(1); await pic('afterwards');
// the last card can be seen again, from the menu and at the ledger, and its time has stopped
const shows = async (what: string) => { const t = await p.evaluate(() => document.querySelector('.card .signed')?.parentElement?.textContent ?? ''), m = Math.round((await state()).winding.ended / 60), says = m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; if (!t.includes(`Time in the house${says}`)) await fail(`${what}: no card, or the wrong time on it: ${t}`); log(what); };
await run(90); await press('button[aria-label="Menu"]'); await pic('menu'); await click('See the closing card'); await shows('the card from the menu'); await pic('card-again'); await click('Back to the room'); await must('and back in the room', (s) => s.free && s.time > s.winding.ended + 80);
await home(); await tap('@ledger'); await tap('book'); await shows('the card at the ledger'); await click('Back to the room');
await pic('signed'); await back(); await tap('@view1'); await tap('view1'); await finish('the last room is solved, from its door to the end');
