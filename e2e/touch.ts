/**
 * What a finger is told: a ring where it lands, a tap made on the way that is done on arrival, and edges of a close view that lead away only where
 * the thing itself is seen. Also the slip under the barometer in the hall. `--part=touch|slip`, `--size=390x844 --touch`, `--shots=<dir>`.
 */
import { ANSWER } from '../src/puzzles/gears.ts';
import { PAIRS } from '../src/puzzles/weather.ts';
import { TOUCH, W, arg, done, errors, fail, log, open, p, pic, point, run, seen, settle, store, tap } from './kit.ts';

/** at the door of the hall, as in `hall.ts` */
const DOOR = { v: 1, at: 'hall', time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
const slip = arg('part') === 'slip';
const said = () => p.locator('#caption').textContent();
const spot = () => p.evaluate(() => (window as any).__nov.game.view.spot.id as string);
const go = async (id: string) => { await p.evaluate((q) => { void (window as any).__nov.game.view.go(q, { time: 0.01 }); }, id); await run(0.4); await settle(); };
const far = { v: 1, at: 'receiving', time: 100, pocket: true, said: ['walk', 'back', 'hand', 'use', 'drag', 'ember'] };

if (!slip) {
  if (!TOUCH) await fail('this one is for a finger: --touch');
  await store(far); await open('Continue');
  // a ring is gone again in half a second, so they are counted as they come
  await p.evaluate(() => { const n = { met: 0, faint: 0 }; (window as any).rings = n; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((q) => { const c = (q as HTMLElement).classList; if (c?.contains('tapped')) n[c.contains('met') ? 'met' : 'faint']++; }))).observe(document.getElementById('ui')!, { childList: true }); });
  const rings = () => p.evaluate(() => ({ ...(window as any).rings }) as { met: number; faint: number });
  // on the way to the table, a tap on the clock
  const table = async (after: number) => {
    await go('hub'); for (let i = 0; i < 12; i++) { const q = await seen('table'); if (q && q.x > 30 && q.x < W - 30) break; await p.evaluate(() => (window as any).__nov.game.view.look(-120, 0)); await run(0.5); }
    const q = (await seen('table')) ?? (await fail('no table')), n = (await rings()).met; await point(q.x, q.y);
    if ((await rings()).met !== n + 1) await fail('no ring where the finger was');
    await run(after); if (!(await p.evaluate(() => (window as any).__nov.game.view.moving))) await fail('the walk is over too soon');
    const c = (await seen('clock')) ?? (await fail('no clock')); await point(c.x, c.y); await run(3); await settle(); return spot();
  };
  let at = await table(0.2); if (at !== 'table') await fail(`the second tap of a double tap went on to ${at}`); log('a double tap only walks there');
  at = await table(0.6); if (at !== 'clock') await fail(`a tap on the way was lost, at ${at}`); log('a tap on the way is done on arrival');
  // at the edge of a close view: what leads away has to be seen
  /** points that a view's own things leave free, and whether something farther off can be tapped there */
  const edges = () => p.evaluate(() => {
    const t = (window as any).__nov.game.touch, near = t.near, here = t.spot(), l: [number, number, boolean][] = [];
    for (let y = 60; y < innerHeight - 150; y += 15) for (let x = 15; x < innerWidth; x += 15) {
      if (document.elementFromPoint(x, y)?.tagName !== 'CANVAS') continue;
      t.near = () => false; const u = t.under(x, y, 18); t.near = near; if (u && !u.hot.at.includes(here)) l.push([x, y, !!t.under(x, y, 18)]);
    }
    return l;
  });
  const away: [number, number, boolean][] = []; for (const s of ['window', 'table', 'bird', 'reception', 'hearth']) { await go(s); away.push(...(await edges())); }
  if (!away.some((q) => q[2])) await fail('nothing leads away any more'); log(`${away.filter((q) => q[2]).length} of ${away.length} points at the edges still lead away`);
  const bare = (await edges()).find((q) => !q[2]);
  if (bare) { await point(bare[0], bare[1]); const faint = (await rings()).faint; await run(2); await settle(); if ((await spot()) !== 'hearth') await fail('bare wall led away'); if (!faint) await fail('no faint ring on bare wall'); log('bare wall leads nowhere, and says so'); }
}
if (slip) {
  await store({ ...DOOR, hall: { seen: true, letter: true, pull: 2, pairs: PAIRS.filter((q) => q !== 'rain+snow') } });
  await open('Continue'); if (await seen('slip')) { await go('glass'); if (await p.evaluate(() => (window as any).__nov.game.touch.hots.find((h: any) => h.id === 'slip').on())) await fail('the slip is there too early'); }
  await go('cords'); await tap('cord0'); await run(5); await settle();
  await tap('cord2', 60); await run(1); await settle(60); if (!/slip of paper/.test((await said()) ?? '')) await fail(`no slip: ${await said()}`);
  if ((await spot()) !== 'glass') await fail('not at the barometer'); await pic('glass'); await tap('slip'); await p.locator('.paper button', { hasText: 'Put it away' }).click(); await run(1); await settle(); log('the barometer gives its slip');
  await open('Continue'); await p.evaluate(() => { (window as any).__nov.ui.onLedger(); }); if (!(await p.locator('.sheet button', { hasText: 'barometer' }).count())) await fail('the slip is not in the ledger'); log('it can be read again');
}
if (errors.length) await fail(errors.join('\n')); log('done'); await done(0);
