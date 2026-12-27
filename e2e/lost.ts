/**
 * The phone takes the graphics card away while the game is in the background: every room must come back looking as it did, with the game going on.
 * `--with=<file>` a kept game (else one just begun), `--rooms=hall,kitchen`, `--rooms=again` for a card that is lost again and again; `--shots=<dir>` keeps the pictures.
 */
import { arg, done, errors, fail, log, p, pic, run, settle, state, store, open } from './kit.ts';

const from = arg('with'), rooms = (arg('rooms') ?? 'receiving').split(',');
if (from) store({}); else store({ v: 1, at: 'receiving', time: 100, pocket: true });
/** how light the picture is, in a grid of 12 by 12 */
const look = () => p.evaluate(() => {
  const n = (window as any).__nov, g = n.engine.renderer.getContext() as WebGL2RenderingContext; n.engine.fade = 1; n.frame(0.001, true);
  const w = g.drawingBufferWidth, h = g.drawingBufferHeight, d = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, d);
  const o = new Array(144).fill(0), c = new Array(144).fill(0);
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { const i = Math.floor((y / h) * 12) * 12 + Math.floor((x / w) * 12), q = (y * w + x) * 4; o[i] += d[q] + d[q + 1] + d[q + 2]; c[i]++; }
  return o.map((v, i) => v / c[i] / 3);
});
const ready = () => p.waitForFunction('window.__nov && window.__nov.game && (document.querySelector("#load.gone"))', null, { timeout: 120000 });
/** hides the page, loses the card, gives it back, and comes back to the page */
const away = async (hidden = true) => {
  await p.evaluate((hide) => {
    (window as any).old = true;
    const show = (v: boolean) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); };
    if (hide) show(true);
    const x = (window as any).__nov.engine.renderer.getContext().getExtension('WEBGL_lose_context'); x.loseContext();
    setTimeout(() => x.restoreContext(), 200); if (hide) setTimeout(() => show(false), 600);
  }, hidden);
  await p.waitForFunction('!window.old', null, { timeout: 20000 }); await ready();
};
await open('Continue');
for (const id of rooms.filter((r) => r !== 'again')) {
  await p.evaluate(async (i) => { const n = (window as any).__nov; if (n.game.id !== i) { const s = n.game.s; await n.enter(i, s); n.game.begin(s, null); } }, id); await settle();
  // once more from what is kept, so that both pictures are of a game carried on
  await p.evaluate(() => (window as any).__nov.game.keep()); await open('Continue'); await run(2); await settle();
  const a = await look(), s = await state(); await pic(`${id}-before`);
  await away();
  if (await p.locator('#title').count()) await fail(`${id}: the first screen is in the way`);
  await p.evaluate(() => { (window as any).__nov.manual = true; }); await run(2.5); await settle();
  const b = await look(), t = await state(); await pic(`${id}-after`);
  const off = Math.max(...a.map((v, i) => Math.abs(v - b[i]))), mean = a.reduce((q, v, i) => q + Math.abs(v - b[i]), 0) / 144;
  if (t.at !== id || t.has.join() !== s.has.join() || t.time < s.time - 1) await fail(`${id}: the game did not go on where it was`);
  if (off > 30 || mean > 4) await fail(`${id}: the picture is another one (${mean.toFixed(1)} on the whole, ${off.toFixed(1)} at most)`);
  log(`${id} looks as it did (${mean.toFixed(1)}, ${off.toFixed(1)}) and goes on`);
}
if (rooms.includes('again')) {
  // with somebody looking on, it tries three times, then asks
  for (let i = 0; i < 3; i++) { await away(false); await p.evaluate(() => { (window as any).__nov.manual = true; }); log(`lost while playing, ${i + 1}`); }
  await p.evaluate(() => (window as any).__nov.engine.renderer.getContext().getExtension('WEBGL_lose_context').loseContext());
  await p.locator('#load', { hasText: /(Tap|Click) to go on/ }).click(); await p.waitForFunction('!window.__nov', null, { timeout: 5000 }).catch(() => null); await ready(); log('after three times it waits for a tap');
}
const bad = errors.filter((e) => !/context|WebGL/i.test(e)); if (bad.length) await fail(bad.join('\n'));
log('the picture comes back'); await done(0);
