/**
 * What stands between a player and a lost game: Start over, the phone's Back button, leaving in the middle of something, and the ledger.
 *   npx tsx e2e/keeping.ts [--size=390x844] [--touch] [--shots=<dir>]
 */
import { ANSWER } from '../src/puzzles/gears.ts';
import { SCHEDULE } from '../src/puzzles/schedule.ts';
import { back, click, fail, finish, log, must, open, p, pic, run, settle, state, store, tap } from './kit.ts';

const DOOR = {
  v: 1, at: 'model', time: 9000, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] },
  painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, hall: { seen: true, letter: true, gate: true, green: 3, ice: 4, model: 2, size: 3, pull: 2, panes: ['tide', 'spring'] },
  model: { seen: true, wound: true, moved: true, cup: 1 }, kitchen: { seen: true, pane: true }, nursery: { up: true }, lots: ['letter', 'coat', 'reception', 'cabinet', ...SCHEDULE.map((l) => l.lot)], said: ['walk', 'back', 'hand', 'use', 'ember'],
};
await store(DOOR);
const sheets = () => p.evaluate(() => document.querySelectorAll('.veil:not(.gone)').length);
const kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('nov.save.v1') ?? '{}').time as number);
const phoneBack = async () => { await p.evaluate(() => history.back()); await p.waitForTimeout(250); await run(1.5); await settle(); };
const is = (what: string, ok: boolean) => { if (!ok) return fail(what); log(what); };
/** everything that can be pressed on the sheet on top lies on the screen */
const fits = async (what: string) => { const bad = await p.evaluate(() => [...[...document.querySelectorAll('.veil:not(.gone)')].at(-1)!.querySelectorAll<HTMLElement>('.close, .wide.main')].map((b) => b.getBoundingClientRect()).filter((r) => r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || r.height < 38).length); await is(`${what}: its button is on the screen`, !bad); };

// ---- a tap too many on Start over loses nothing
await open('Continue');
await must('up in the model room', (s) => s.at === 'model');
await p.evaluate(() => (window as any).__nov.ui.onMenu()); await p.waitForTimeout(300); await fits('the menu'); await pic('menu');
const again = p.locator('.card button', { hasText: 'Start the game over' }), at = (await again.boundingBox())!;
for (let i = 0; i < 3; i++) await p.mouse.click(at.x + at.width / 2, at.y + at.height / 2, { delay: 10 });
await p.waitForTimeout(400); await is('it asks first', (await sheets()) >= 1 && (await kept()) >= 9000);
if ((await sheets()) < 2) { await click('Start the game over'); await p.waitForTimeout(900); } await pic('sure'); await fits('the question'); await click('No, keep playing'); await is('back to the menu', (await sheets()) === 1);

// ---- the phone's Back button closes what is on top, steps back, and opens the menu in the middle of the room
await phoneBack(); await is('Back closes the menu', (await sheets()) === 0);
await tap('cupboard'); await must('at the cupboard', (s) => s.spot === 'cupboard'); await phoneBack(); await must('Back steps away', (s) => s.spot === 'west'); await phoneBack(); await must('and once more', (s) => s.spot === 'hub');
await phoneBack(); await is('and opens the menu where there is nothing to step back from', (await sheets()) === 1); await phoneBack(); await is('and closes it again', (await sheets()) === 0);

// ---- leaving in the middle of something
await tap('cupboard');
await p.evaluate(() => { const g = (window as any).__nov.game; g.s.model.at.dancer = -1; g.s.model.small = false; g.s.model.cup = 1; g.set(g.s); void g.openCupboard('cupkey'); });
await run(0.5); await pic('key-in-the-lock'); await run(0.4); await pic('key-turned');
await p.evaluate(() => { const n = (window as any).__nov; n.game.pause(); n.house.quit(false); }); await run(3); await p.waitForTimeout(400);
{ const l = p.locator('#title button', { hasText: 'Continue' }); await l.click(); await p.waitForTimeout(600); await run(1); await settle(); }
await must('the cupboard stands open after all', (s) => s.model.cup === 2 && s.free);
await is('and its doors too', await p.evaluate(() => Math.abs((window as any).__nov.game.r.cupboard.big.getObjectByName('right').rotation.y) > 0.5));
await is('no key is left over', await p.evaluate(() => { let n = 0; (window as any).__nov.game.r.cupboard.big.getObjectByName('right').traverse((o: any) => { if (o.isMesh) n++; }); return n < 12; }));

// ---- papers can be read again where they were, and in the ledger
await tap('cupboard'); await tap('w:cupboard'); await p.waitForTimeout(300); await fits('the paper'); await pic('paper'); await click('Put it away'); await must('three figures', (s) => s.model.box);
await run(6); await settle(); if ((await state()).spot !== 'cupboard') await tap('cupboard'); await tap('w:cupboard'); await p.waitForTimeout(300); await is('the sheet can be read again', (await sheets()) === 1); await click('Put it away'); await back();
await p.evaluate(() => (window as any).__nov.ui.onLedger()); await p.waitForTimeout(300); await fits('the ledger'); await pic('ledger');
const row = p.locator('.paper.book tr.opens').last(); await row.scrollIntoViewIfNeeded(); await row.click(); await is('a line opens', (await p.locator('.paper.book tr.open .said:not(.gone)').count()) === 1); await pic('ledger-open');
await p.locator('.paper.book tr.sheet button').last().click(); await p.waitForTimeout(300); await is('a paper on top of the ledger', (await sheets()) === 2); await phoneBack(); await is('Back puts the paper away first', (await sheets()) === 1); await phoneBack(); await is('and then the ledger', (await sheets()) === 0);

// ---- starting over puts the game aside, and it can be brought back
await p.evaluate(() => (window as any).__nov.ui.onMenu()); await p.waitForTimeout(300); await click('Start the game over'); await p.waitForTimeout(1000); await click('Yes, start over');
for (let i = 0; i < 40 && (await p.evaluate(() => (window as any).__nov.game?.id)) !== 'receiving'; i++) { await run(0.5); await p.waitForTimeout(300); }
await run(4); await settle(); if (await sheets()) await phoneBack(); await must('a new game', (s) => s.at === 'receiving' && s.time < 60);
await p.evaluate(() => { const g = (window as any).__nov.game; g.s.pocket = true; g.keep(); }); await open('The game before');
for (let i = 0; i < 40 && (await p.evaluate(() => (window as any).__nov.game?.id)) !== 'model'; i++) { await run(0.5); await p.waitForTimeout(300); }
await run(1); await settle(); await must('the old game is back, with nothing undone', (s) => s.at === 'model' && s.time >= 9000 && s.model.box && s.nursery.up && s.kitchen.pane);
await is('and is the one that is kept', (await kept()) >= 9000);
await finish('nothing is lost');
