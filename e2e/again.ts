/**
 * What must hold when things don't go in the order they were meant to: a game that is open twice, a full storage, a page closed at a bad moment,
 * something solved before anybody looks, a second finger; and the sheets that show small things at reading size.
 *   npx tsx e2e/again.ts [--part=twice,full,memory,letter,butler,scale,gear,tide,lily,toys,figures,names,contract,seating] [--touch --size=375x553] [--shots=<dir>]
 */
import type { Page } from 'playwright';
import { kept as stays } from '../src/puzzles/fold.ts';
import { ANSWER as AUDIENCE } from '../src/story/model.ts';
import { ANSWER, LOOSE } from '../src/puzzles/seating.ts';
import { SOLD } from '../src/story/nursery.ts';
import { arg, DOOR, errors, fail, finish, H, home, item, log, must, open, p, pic, point, press, run, settle, state, tap, TOUCH, W, where } from './kit.ts';

const parts = arg('part')?.split(','), part = (n: string) => !parts || parts.includes(n);
const ok = async (what: string, yes: boolean) => { if (!yes) await fail(what); log(what); };
const kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('nov.save.v1') ?? 'null'));
const caption = () => p.evaluate(() => document.getElementById('caption')?.textContent ?? '');
/** nothing is kept any more, and the page that is open keeps nothing more */
const forget = () => p.evaluate(() => { const n = (window as any).__nov; if (n.game) n.game.playing = false; for (const k of Object.keys(localStorage)) if (k !== 'nov.settings.v1') localStorage.removeItem(k); });
/** goes on with this game, whatever was kept before */
const from = async (s: object) => {
  if (await p.evaluate(() => !!(window as any).__nov)) { await forget(); await p.evaluate((t) => localStorage.setItem('nov.save.v1', t), JSON.stringify(s)); }
  else await p.addInitScript(`if (!sessionStorage.getItem('test.on')) { sessionStorage.setItem('test.on', '1'); localStorage.setItem('nov.save.v1', ${JSON.stringify(JSON.stringify(s))}); }`);
  await open('Continue');
};
/** the first room, at some point in it */
const FIRST = { v: 1, at: 'receiving', time: 700, pocket: true, cabinet: true, pan: [], lots: ['letter', 'coat', 'reception', 'cabinet', 'scale'], said: ['walk', 'back', 'hand', 'use', 'breath', 'pegged', 'card:breath', 'card:word', 'card:wishbone', 'card:apology'] };
const HOUSE = { ...DOOR, said: ['walk', 'back', 'hand', 'use', 'ember'], hall: { seen: true, letter: true, gate: true, green: 3, ice: 4, model: 2, size: 3, pull: 2, panes: ['tide', 'spring'] }, kitchen: { seen: true, pane: true } };
/** everything on the sheet that can be pressed: inside the screen once it is scrolled to, and big enough for a finger */
const small = (css: string) => p.evaluate((q) => [...document.querySelectorAll<HTMLElement>(q)].map((b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return r.width < 40 || r.height < 40 || r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 ? `${b.textContent} ${Math.round(r.width)}x${Math.round(r.height)}` : ''; }).filter(Boolean), css);
/** the button for reading size, against everything else that floats over the room */
const alone = async () => { const l = await p.evaluate(() => { const a = document.getElementById('nearer')!.getBoundingClientRect(), hid = [...document.querySelectorAll<HTMLElement>('#back, #tools button, #bar [data-item], #entry, #lesson, #caption')].filter((e) => !e.closest('.gone')).filter((e) => { const b = e.getBoundingClientRect(); return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).map((e) => e.id || e.title || e.dataset.item || e.tagName); return a.left < 0 || a.right > innerWidth ? [...hid, 'the edge of the screen'] : hid; }); await ok(`over the button for reading size: ${l.join(', ') || 'nothing'}`, !l.length); };
const push = async (css: string) => { const l = p.locator(css).last(); await l.scrollIntoViewIfNeeded(); await press(css); await p.waitForTimeout(TOUCH ? 420 : 60); await run(0.1); };

if (part('twice')) {
  await from({ ...FIRST, time: 700 });
  // another window goes on with the game, and then this one is looked at again, and closed
  const q: Page = await p.context().newPage(); q.on('pageerror', (e) => errors.push(String(e)));
  await q.goto(p.url()); await q.waitForFunction('window.__nov && document.querySelector("#title button")', null, { timeout: 120000 });
  await q.locator('#title button', { hasText: 'Continue' }).click(); await q.waitForFunction('!!window.__nov.game?.playing', null, { timeout: 60000 });
  await q.evaluate(() => { const n = (window as any).__nov; n.manual = true; n.game.s.scale = true; n.game.s.lamp = true; n.game.s.time = 900; n.game.keep(); });
  await p.bringToFront(); await p.evaluate(() => (window as any).__nov.game.keep()); await p.waitForTimeout(300);
  await ok('the older window has not written over the newer game', (await kept()).lamp === true);
  await ok('and it says so', await p.evaluate(() => /open twice/.test(document.querySelector('.veil:not(.gone)')?.textContent ?? ''))); await pic('twice');
  await q.evaluate(() => { (window as any).__nov.game.s.moth = true; (window as any).__nov.game.keep(); });
  await press('.veil:not(.gone) .main');
  // the other one goes on even while this one builds its room again
  await p.waitForFunction('performance.now() < 60000 && window.__nov && !window.__nov.game && !document.querySelector(".veil")', null, { timeout: 60000, polling: 20 });
  await q.evaluate(() => { (window as any).__nov.game.s.sheet = true; (window as any).__nov.game.keep(); }); await q.close();
  await p.waitForFunction('!!window.__nov?.game?.playing', null, { timeout: 120000 }); await p.evaluate(() => { (window as any).__nov.manual = true; });
  await must('it has caught up', (s) => s.lamp && s.moth && s.sheet); await ok('and the newest game is the one that is kept', (await kept()).sheet === true);
}
if (part('full')) {
  await from({ ...FIRST, time: 5000, lamp: true, scale: true });
  await p.evaluate(() => { const n = (window as any).__nov; n.game.keep(); n.game.playing = false; let x = 'x'.repeat(1 << 20); while (x) { try { localStorage.setItem('test.full', (localStorage.getItem('test.full') ?? '') + x); } catch { x = x.slice(x.length >> 1 || 1); if (x.length < 8) break; } } });
  await p.goto(p.url()); await p.waitForFunction('window.__nov && document.querySelector("#title button")', null, { timeout: 120000 }); await p.evaluate(() => { (window as any).__nov.manual = true; });
  await push('#title button:has-text("Start over")'); await p.waitForTimeout(400);
  // whatever it asks is answered with yes
  for (let i = 0; i < 2 && (await p.locator('.veil:not(.gone) button', { hasText: /start/i }).count()); i++) { await p.waitForTimeout(700); const l = p.locator('.veil:not(.gone) button', { hasText: /start/i }).last(); if (TOUCH) await l.tap(); else await l.click(); await p.waitForTimeout(600); }
  await run(2); await p.waitForTimeout(500); await pic('full');
  await ok('with no room left, the old game is not given up', (await kept())?.lamp === true); await ok('and the title says why', /room|full|space/i.test(await p.evaluate(() => document.getElementById('title')?.textContent ?? '')));
  await p.evaluate(() => localStorage.removeItem('test.full'));
}
if (part('memory')) {
  // nothing can be kept: the title screen goes on with what was played, not with what was kept long ago
  await from(FIRST); await p.evaluate(() => { const n = (window as any).__nov; (window as any).__put = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; n.game.s.lamp = true; n.game.s.time = 1500; n.game.keep(); n.ui.onMenu(); });
  await p.waitForTimeout(500); await push('.veil:not(.gone) button:has-text("Title screen")'); await run(3); await p.waitForTimeout(600); await push('#title button:has-text("Continue")'); await run(3); await settle(); await must('the game goes on from memory', (s) => s.lamp && s.time >= 1500);
  await p.evaluate(() => { Storage.prototype.setItem = (window as any).__put; });
}
if (part('butler')) {
  // rung for in the middle of something, he lets its last line be read
  await from(FIRST); await run(2); await p.evaluate(() => { const g = (window as any).__nov.game; g.busy++; void g.ask(); g.say('The last line of something that has just happened.'); g.busy--; g.chrome(); });
  await run(0.5); await ok('he waits for the line', (await p.evaluate(() => !(window as any).__nov.ui.covered && !document.getElementById('caption')!.classList.contains('gone'))));
  await run(4); await ok('and then he answers', await p.evaluate(() => (window as any).__nov.ui.covered));
}
if (part('letter')) {
  if (await p.evaluate(() => !!(window as any).__nov)) await forget();
  await open('Begin'); await run(40);
  await ok('the letter is up', (await p.locator('.paper .close').count()) === 1); await ok('Back is held from the start', await p.evaluate(() => !!history.state?.nov));
  await press('.paper .close'); await p.waitForTimeout(400); await run(0.2); await settle(); await must('it is put down', (s) => s.lots.includes('letter') && !s.pocket);
  await p.evaluate(() => { (window as any).__nov.game.s.time = 12; }); await open('Continue'); await must('and goes on from there', (s) => s.lots.includes('letter'));
}
if (part('scale')) {
  await from(FIRST); await tap('cabinet'); await tap('cabfront'); await settle();
  await p.evaluate(() => { const g = (window as any).__nov.game; for (const c of ['breath', 'word', 'wishbone', 'apology']) g.weighOne(c); g.ui.onLedger?.(); });
  if (!(await p.evaluate(() => (window as any).__nov.ui.covered))) await press('#tools button:nth-child(1)');
  await ok('the ledger is open while the scale settles', await p.evaluate(() => (window as any).__nov.ui.covered)); await run(12);
  await ok('nothing happens behind it', !(await state()).scale);
  await press('.veil:not(.gone) .close'); await p.waitForTimeout(400); await run(6); await settle(); await must('it lets go once it can be seen', (s) => s.scale);
}
if (part('gear') && TOUCH) {
  await from({ ...FIRST, scale: true, lamp: true, moth: true, sheet: true, fire: true, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { [2 * 17 + 10]: 5 }, said: [...FIRST.said, 'ember'] });
  await p.evaluate(() => void (window as any).__nov.game.view.go('gears')); await run(3); await settle(); await must('at the gears', (s) => s.spot === 'gears' && Object.keys(s.layout).length === 1);
  const a = await where('gear5'), cdp = await p.context().newCDPSession(p), send = (type: string, l: number[][]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
  await send('touchStart', [[a.x, a.y]]); for (let i = 1; i <= 10; i++) await send('touchMove', [[a.x, a.y + (i * H) / 40]]);
  await send('touchStart', [[a.x, a.y + H / 4], [W * 0.2, H * 0.3]]); await run(0.2); await send('touchEnd', []); await run(0.8);
  await must('a second finger puts the gear back on its peg', (s) => s.layout[2 * 17 + 10] === 5);
}
const COOK = { ...HOUSE, at: 'kitchen', hall: { ...HOUSE.hall, panes: [], gate: false, size: 0, model: 0 }, lots: ['letter', 'coat', 'k_sea', 'k_wheel'] };
if (part('tide')) {
  await from({ ...COOK, kitchen: { seen: true, tide: 5 } }); await tap('helm');
  // the page is closed at the very moment the sea has gone down a foot, before the pan has rung
  await p.evaluate(async () => { const n = (window as any).__nov, g = n.game; const c = g.e.camera, a = Math.PI / 2, v = g.r.helm.tilt.localToWorld(c.position.clone().set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.055)).project(c); (window as any).__at = [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; });
  const [x, y] = await p.evaluate(() => (window as any).__at as number[]); await point(x, y);
  for (let i = 0; i < 80 && (await state()).kitchen.tide === 5; i++) await run(0.05);
  await open('Continue'); await must('four feet, and the note that goes with it', (s) => s.kitchen.tide === 4 && s.kitchen.rang.length === 1);
}
if (part('lily')) {
  await from({ ...HOUSE, at: 'conservatory', hall: { ...HOUSE.hall, panes: ['tide'], gate: false, size: 0, model: 0 }, conservatory: { seen: true, year: 3, wound: true, beans: true, sown: 0, pole: 1, cage: true, can: true, acorn: 1, caps: true, tree: [[0], [-4], [4]], lock: true, bulb: 2, ember: [1, -1, 0, 0], wet: true, putty: true, plug: 1, chain: true, bloom: false } });
  await run(30); await settle(60); await must('the lightning finds the chain also after the game was closed', (s) => s.conservatory.bloom);
}
if (part('toys')) {
  await from({ ...HOUSE, at: 'nursery', nursery: { seen: true, counter: SOLD } }); await run(3); await settle();
  await tap('@counter'); await tap('head'); await item('windkey'); await tap('post', 90); await run(10); await settle(60);
  await must('she sells what already stands there', (s) => s.nursery.wound && s.nursery.sold && s.nursery.letter === 1); await pic('sold');
}
const LAST = { ...HOUSE, at: 'winding', nursery: { up: true } };
if (part('figures')) {
  await from({ ...HOUSE, at: 'model', hall: { ...HOUSE.hall, gate: false, panes: ['tide', 'spring'] }, model: { seen: true, wound: true, moved: true, cup: 2, box: true, small: false, thimble: 2, at: AUDIENCE } });
  await run(20); await settle(60); await must('five who were content when the page was closed are still content', (s) => s.model.eye); await pic('figures');
}
if (part('names')) {
  await from({ ...LAST, lots: ['letter', 'coat', 'no such entry'], winding: { seen: true, letter: true, clause: true, names: ['no such entry', null, null, null, null, null] } });
  await must('a game with a name nobody knows can be opened', (s) => s.at === 'winding' && !s.lots.includes('no such entry') && s.winding.names[0] === null);
}
if (part('contract')) {
  await from({ ...LAST, winding: { seen: true, letter: true } }); await run(10); await settle(); await home(); await tap('@page');
  await ok('the page can be read up close', await p.locator('#nearer:not(.gone)').isVisible()); await p.waitForTimeout(500); await alone(); await pic('page'); await press('#nearer'); await p.waitForTimeout(700); await pic('contract');
  await ok('letters big enough to read', (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.fold span')!).fontSize))) >= 15);
  { const l = await small('.fold, .contract .close'); await ok(`too small, or cut off: ${l.join('; ') || 'nothing'}`, !l.length); }
  // a wrong line folded, let out again, and then the right ones
  await push('[data-line="0"]'); await must('folded in the room as well', (s) => s.winding.tucked[0]); await push('[data-corner="0"]'); await must('and let out again', (s) => !s.winding.tucked[0]);
  if (!TOUCH) { await p.locator('[data-line="1"]').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); await must('with the Enter key as well, twice', (s) => !s.winding.tucked[1]); await ok('and the sheet stays', (await p.locator('.veil:not(.gone) .contract').count()) === 1); }
  const lines = await p.locator('[data-line]').count();
  for (let i = 0; i < lines - 1; i++) if (stays(i) < 0) { await push(`[data-line="${i}"]`); if (i === 4) await pic('folded'); }
  await p.waitForTimeout(1200); await run(6); await settle(60); await must('the clause is found', (s) => s.winding.clause); await ok('the sheet is gone', (await p.locator('.veil:not(.gone) .contract').count()) === 0 && !(await p.locator('#nearer:not(.gone)').count()));
}
if (part('seating')) {
  await from({ ...COOK, kitchen: { seen: true, tide: 5, cork: true, cupboard: true, paper: true, cards: 'laid' } }); await run(2); await settle(); await tap('table');
  await ok('the table can be seen from above', await p.locator('#nearer:not(.gone)').isVisible()); await p.waitForTimeout(500); await alone(); await pic('table'); await press('#nearer'); await p.waitForTimeout(700); await pic('seating');
  { const l = await small('.seat, .seating .close'); await ok(`too small, or cut off: ${l.join('; ') || 'nothing'}`, !l.length); }
  await push('[data-guest="honor"]'); await push('[data-seat="0"]'); await must('a place that is taken stays taken', (s) => s.kitchen.seats.honor === -1); await ok(`it says ${JSON.stringify(await caption())}`, true);
  for (const g of LOOSE) { await push(`[data-guest="${g}"]`); if (g === 'bishop') { await ok('what the card says can be read', await p.locator('.seating .sum', { hasText: 'Elsewhere' }).isVisible()); await pic('card'); } await push(`[data-seat="${ANSWER[g]}"]`); if (g === 'grubb') await pic('half'); }
  await p.waitForTimeout(1200); await run(6); await settle(60); await must('all are content', (s) => LOOSE.every((g) => s.kitchen.seats[g] === ANSWER[g])); await ok('and the sheet is gone', (await p.locator('.veil:not(.gone) .seating').count()) === 0);
  await tap('dome'); await must('the ladle', (s) => s.kitchen.ladle !== 'dome');
}
await finish('nothing is lost when things go out of order');
