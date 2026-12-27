/** What the runs through the rooms have in common: a page with the built game in it, its clock, fingers, and what is checked. Needs `npm run build` first. */
import { chromium, type CDPSession } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ANSWER } from '../src/puzzles/gears.ts';

export const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
export const [W, H] = (arg('size') ?? '1280x760').split('x').map(Number), TOUCH = process.argv.includes('--touch'), SHOTS = arg('shots'), QUICK = process.argv.includes('--quick');
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const root = path.resolve(import.meta.dirname, '../dist');
const server = http.createServer((q, r) => { const f = path.join(root, new URL(q.url!, 'http://x').pathname.replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f)); });
await new Promise<void>((r) => server.listen(0, r));
const URL_ = `http://localhost:${(server.address() as { port: number }).port}/`;

const own = '/opt/pw-browsers/chromium';
const b = await chromium.launch({ ...(fs.existsSync(own) ? { executablePath: own } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: TOUCH, isMobile: TOUCH, serviceWorkers: 'block' });
export const p = await ctx.newPage();
p.setDefaultTimeout(process.env.CI ? 45000 : 6000); // GitHub's machines draw in software, and the first picture takes them a while
export const errors: string[] = [];
p.on('pageerror', (e) => errors.push(String(e.stack ?? e)));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await p.addInitScript('window.__name = (f) => f; if (!localStorage.getItem("nov.settings.v1")) localStorage.setItem("nov.settings.v1", JSON.stringify({ quality: "low", sound: 0, music: 0 }));');
let cdp: CDPSession | null = null;
if (TOUCH) cdp = await ctx.newCDPSession(p);

const t0 = Date.now();
export const log = (s: string) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`);
let shot = 0;
export async function done(code: number) { await b.close(); server.close(); process.exit(code); }
let failing = false;
export async function fail(why: string): Promise<never> {
  if (failing) process.exit(1); failing = true; // the browser itself is gone
  console.error(`FAILED: ${why}`); for (const e of errors) console.error(e.slice(0, 800));
  console.error(await p.evaluate(() => { const g = (window as any).__nov?.game; return g ? JSON.stringify({ spot: g.view.spot.id, free: g.free, busy: g.busy, s: g.s, caption: document.getElementById('caption')?.textContent }) : 'no game'; }));
  fs.mkdirSync('shots', { recursive: true }); await p.evaluate(() => (window as any).__nov?.frame(0.016, true)); await p.screenshot({ path: `shots/failed-${W}.png`, timeout: 60000 });
  return (await done(1)) as never;
}
export const state = () => p.evaluate(() => { const g = (window as any).__nov.game; return { ...g.s, spot: g.view.spot.id as string, free: g.free as boolean }; });
/** lets the game's clock run */
export const run = (s: number) => p.evaluate(async (t) => { const n = (window as any).__nov; for (let i = 0; i < t * 20; i++) { n.frame(0.05, false); for (let k = 0; k < 6; k++) await 0; } }, s);
/** lets it run until nothing is going on */
export async function settle(most = 30) { for (let i = 0; i < most * 2; i++) { await run(0.5); if (!(await p.evaluate(() => !!(window as any).__nov.game))) { await p.waitForTimeout(400); continue; } if (await p.evaluate(() => { const n = (window as any).__nov; return !!n.game?.free || n.ui.covered || !!n.game?.hand.item; })) return; } await fail('the game never came to rest'); }
export async function pic(name: string) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => { const n = (window as any).__nov; n.engine.fade = 1; n.frame(0.016, true); }); await p.waitForTimeout(400); await p.screenshot({ path: `${SHOTS}/${String(++shot).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 85, timeout: 60000 }); }
export const seen = (id: string) => p.evaluate((i) => (window as any).__nov.game.touch.where(i) as { x: number; y: number } | null, id);
export async function where(id: string) { const q = await p.evaluate((i) => (window as any).__nov.game.touch.where(i), id); return (q as { x: number; y: number } | null) ?? fail(`${id} is not on the screen`); }
export async function point(x: number, y: number) { if (TOUCH) await p.touchscreen.tap(x, y); else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); } }
/** taps a thing in the room, and checks that this very thing is what lies under the finger */
export async function tap(id: string, most = 30) {
  for (let i = 0; i < 12 && !(await seen(id)); i++) { await drag(W * 0.8, H * 0.45, -W * 0.6, 0); await run(0.6); }
  let q = await where(id);
  const over = () => p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [q.x, q.y] as const);
  // look towards it if it isn't in view, or lies under a button, as a player would
  // (a finger that lands right beside a button presses the button)
  const near = () => p.evaluate(([x, y, r]) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => { const e = document.elementFromPoint(x + a, y + b); return !!e && e.tagName !== 'CANVAS'; }), [q.x, q.y, TOUCH ? 14 : 0] as const);
  for (let i = 0; i < 14 && (q.x < 20 || q.x > W - 20 || q.y < 10 || q.y > H - 10 || (await near())); i++) { await drag(W / 2, H * 0.4, Math.max(-W * 0.4, Math.min(W * 0.4, W / 2 - q.x)), Math.max(-120, Math.min(120, H / 2 - q.y))); await run(0.6); q = await where(id); }
  const hit = await p.evaluate(([x, y]) => (window as any).__nov.game.touch.under(x, y, 0)?.hot.id, [q.x, q.y] as const);
  const el = await over();
  if (hit !== id) await fail(`${id} lies behind ${hit} at ${Math.round(q.x)},${Math.round(q.y)}`);
  if (el !== 'CANVAS') await fail(`${id} is covered by a button (${el}) at ${Math.round(q.x)},${Math.round(q.y)}`);
  await point(q.x, q.y); await run(0.1); await settle(most);
}
export async function drag(x: number, y: number, dx: number, dy: number, steps = 12) { await path_(Array.from({ length: steps + 1 }, (_, i) => [x + (dx * i) / steps, y + (dy * i) / steps])); }
export async function path_(pts: number[][]) {
  if (cdp) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
    for (const [x, y] of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y); await p.mouse.up(); }
}
export async function item(i: string) { const l = p.locator(`#bar [data-item="${i}"]`); if (!(await l.count())) await fail(`${i} is not among the things carried`); if (TOUCH) await l.tap(); else await l.click(); await run(0.1); }
export async function use(i: string, on: string, most = 30) { await item(i); await tap(on, most); }
/** a button of the page, with whatever this run has: a mouse's click right after a finger's tap is taken for the same tap */
export async function press(css: string) { const l = p.locator(css); if (TOUCH) await l.tap(); else await l.click(); }
export async function click(text: string) { const l = p.locator('button', { hasText: text }).last(); if (TOUCH) await l.tap(); else await l.click(); await p.waitForTimeout(380); await run(0.1); await settle(); }
export async function back() { await click('Step back'); }
export async function home() { for (let i = 0; i < 4 && (await state()).spot !== 'hub'; i++) await back(); }
export async function must(what: string, ok: (s: any) => boolean) { const s = await state(); if (!ok(s)) await fail(what); log(what); }
/** the title, then on or anew */
export async function open(button: string) {
  await p.goto(URL_, { timeout: 60000 });
  await p.waitForFunction('window.__nov && document.querySelector("#title button")', null, { timeout: 120000 });
  await p.evaluate(() => { (window as any).__nov.manual = true; });
  await run(0.2); await pic('title');
  const l = p.locator('#title button', { hasText: button }); if (TOUCH) await l.tap(); else await l.click();
  await p.waitForTimeout(500); await run(0.5); await settle();
}
/** the pairs of weathers seen are a set, and so are the flags of the gravy boat: their order means nothing; and one clock in the nursery goes on by itself */
const flat = (x: any) => JSON.stringify(x?.pairs ? { ...x, pairs: [...x.pairs].sort() } : x?.cloth !== undefined ? { ...x, clock: 0 } : x?.flags ? { ...x, flags: [...x.flags].sort() } : x);
/** closes the page and carries on from what was kept */
export async function reload(what: string) { if (QUICK) return; const a = await state(); await open('Continue'); const c = await state(); for (const k of Object.keys(c).filter((q) => !['time', 'spot', 'free', 'v'].includes(q))) if (flat((a as any)[k]) !== flat((c as any)[k])) await fail(`${what}: ${k} was ${JSON.stringify((a as any)[k])}, is ${JSON.stringify((c as any)[k])}`); log(`carried on: ${what}`); }

/** Begins from a stored game instead of the very start. `--with=<file>`: from the game another run kept with `--keep=<file>`, at this one's door (`tools/house.ts` plays the whole house like that). */
export const store = (own_: { at?: string; [k: string]: unknown }) => { const f = arg('with'), kept = f ? JSON.parse(fs.readFileSync(f, 'utf8')) : null, s = kept ? { ...kept, at: own_.at ?? kept.at } : own_; return p.addInitScript(`if (!localStorage.getItem('nov.save.v1')) localStorage.setItem('nov.save.v1', ${JSON.stringify(JSON.stringify(s))});`); };
/** a game at the door of the hall, with the first room behind it */
export const DOOR = { v: 1, at: 'hall', time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
export async function finish(what: string) { const k = arg('keep'); if (k) fs.writeFileSync(k, (await p.evaluate(() => { (window as any).__nov.game.keep(); return localStorage.getItem('nov.save.v1'); })) ?? ''); if (errors.length) await fail('there were errors on the page'); log(`${what} at ${W}x${H}${TOUCH ? ' by touch' : ''}`); await done(0); }
process.on('unhandledRejection', (e) => void fail(String(e).slice(0, 700)));
process.on('uncaughtException', (e) => void fail(String(e).slice(0, 700)));
