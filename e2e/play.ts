/**
 * Plays the whole room in a real browser, with real taps and drags, from the title to the end card. Needs `npm run build` first.
 *   npx tsx e2e/play.ts [--size=1280x760|390x844|844x390] [--touch] [--shots=<dir>] [--from=reception|--to=reception: one half only] [--quick: never closes and reopens the page]
 * The game's clock is stepped by hand without drawing, so a run takes about a minute even without a graphics card.
 */
import { chromium, type CDPSession } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const [W, H] = (arg('size') ?? '1280x760').split('x').map(Number), TOUCH = process.argv.includes('--touch'), SHOTS = arg('shots'), QUICK = process.argv.includes('--quick');
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const root = path.resolve(import.meta.dirname, '../dist');
const server = http.createServer((q, r) => { const f = path.join(root, new URL(q.url!, 'http://x').pathname.replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f)); });
await new Promise<void>((r) => server.listen(0, r));
const URL_ = `http://localhost:${(server.address() as { port: number }).port}/`;

const own = '/opt/pw-browsers/chromium';
const b = await chromium.launch({ ...(fs.existsSync(own) ? { executablePath: own } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: TOUCH, isMobile: TOUCH, serviceWorkers: 'block' });
const p = await ctx.newPage();
p.setDefaultTimeout(6000);
const errors: string[] = [];
p.on('pageerror', (e) => errors.push(String(e.stack ?? e)));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await p.addInitScript('window.__name = (f) => f; if (!localStorage.getItem("nov.settings.v1")) localStorage.setItem("nov.settings.v1", JSON.stringify({ quality: "low", sound: 0, music: 0 }));');
let cdp: CDPSession | null = null;
if (TOUCH) cdp = await ctx.newCDPSession(p);

const t0 = Date.now();
const log = (s: string) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`);
let shot = 0;
async function done(code: number) { await b.close(); server.close(); process.exit(code); }
async function fail(why: string): Promise<never> {
  console.error(`FAILED: ${why}`); for (const e of errors) console.error(e.slice(0, 800));
  console.error(await p.evaluate(() => { const g = (window as any).__nov?.game; return g ? JSON.stringify({ spot: g.view.spot.id, free: g.free, busy: g.busy, s: g.s, caption: document.getElementById('caption')?.textContent }) : 'no game'; }));
  fs.mkdirSync('shots', { recursive: true }); await p.evaluate(() => (window as any).__nov?.frame(0.016, true)); await p.screenshot({ path: `shots/failed-${W}.png`, timeout: 60000 });
  return (await done(1)) as never;
}
const state = () => p.evaluate(() => { const g = (window as any).__nov.game; return { ...g.s, spot: g.view.spot.id as string, free: g.free as boolean }; });
/** lets the game's clock run */
const run = (s: number) => p.evaluate(async (t) => { const n = (window as any).__nov; for (let i = 0; i < t * 20; i++) { n.frame(0.05, false); for (let k = 0; k < 6; k++) await 0; } }, s);
/** lets it run until nothing is going on */
async function settle(most = 30) { for (let i = 0; i < most * 2; i++) { await run(0.5); if (await p.evaluate(() => { const n = (window as any).__nov; return n.game.free || n.ui.covered || !!n.game.hand.item; })) return; } await fail('the game never came to rest'); }
async function pic(name: string) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => { const n = (window as any).__nov; n.engine.fade = 1; n.frame(0.016, true); }); await p.waitForTimeout(400); await p.screenshot({ path: `${SHOTS}/${String(++shot).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 85, timeout: 60000 }); }
const seen = (id: string) => p.evaluate((i) => (window as any).__nov.game.touch.where(i) as { x: number; y: number } | null, id);
async function where(id: string) { const q = await p.evaluate((i) => (window as any).__nov.game.touch.where(i), id); return (q as { x: number; y: number } | null) ?? fail(`${id} is not on the screen`); }
async function point(x: number, y: number) { if (TOUCH) await p.touchscreen.tap(x, y); else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); } }
/** taps a thing in the room, and checks that this very thing is what lies under the finger */
async function tap(id: string, most = 30) {
  for (let i = 0; i < 12 && !(await seen(id)); i++) { await drag(W * 0.8, H * 0.45, -W * 0.6, 0); await run(0.6); }
  let q = await where(id);
  const over = () => p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [q.x, q.y] as const);
  // look towards it if it isn't in view, or lies under a button, as a player would
  for (let i = 0; i < 14 && (q.x < 20 || q.x > W - 20 || q.y < 10 || q.y > H - 10 || (await over()) !== 'CANVAS'); i++) { await drag(W / 2, H * 0.4, Math.max(-W * 0.4, Math.min(W * 0.4, W / 2 - q.x)), Math.max(-120, Math.min(120, H / 2 - q.y))); await run(0.6); q = await where(id); }
  const hit = await p.evaluate(([x, y]) => (window as any).__nov.game.touch.under(x, y, 0)?.hot.id, [q.x, q.y] as const);
  const el = await over();
  if (hit !== id) await fail(`${id} lies behind ${hit} at ${Math.round(q.x)},${Math.round(q.y)}`);
  if (el !== 'CANVAS') await fail(`${id} is covered by a button (${el}) at ${Math.round(q.x)},${Math.round(q.y)}`);
  await point(q.x, q.y); await run(0.1); await settle(most);
}
async function drag(x: number, y: number, dx: number, dy: number, steps = 12) { await path_(Array.from({ length: steps + 1 }, (_, i) => [x + (dx * i) / steps, y + (dy * i) / steps])); }
async function path_(pts: number[][]) {
  if (cdp) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
    for (const [x, y] of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y); await p.mouse.up(); }
}
async function item(i: string) { const l = p.locator(`#bar [data-item="${i}"]`); if (!(await l.count())) await fail(`${i} is not among the things carried`); if (TOUCH) await l.tap(); else await l.click(); await run(0.1); }
async function use(i: string, on: string, most = 30) { await item(i); await tap(on, most); }
async function click(text: string) { const l = p.locator('button', { hasText: text }).last(); if (TOUCH) await l.tap(); else await l.click(); await p.waitForTimeout(380); await run(0.1); await settle(); }
async function back() { await click('Step back'); }
async function home() { for (let i = 0; i < 4 && (await state()).spot !== 'hub'; i++) await back(); }
async function must(what: string, ok: (s: any) => boolean) { const s = await state(); if (!ok(s)) await fail(what); log(what); }
/** the title, then on or anew */
async function open(button: string) {
  await p.goto(URL_, { timeout: 60000 });
  await p.waitForFunction('window.__nov && document.querySelector("#title button")', null, { timeout: 120000 });
  await p.evaluate(() => { (window as any).__nov.manual = true; });
  await run(0.2); await pic('title');
  const l = p.locator('#title button', { hasText: button }); if (TOUCH) await l.tap(); else await l.click();
  await p.waitForTimeout(500); await run(0.5); await settle();
}
/** closes the page and carries on from what was kept */
async function reload(what: string) { if (QUICK) return; const a = await state(); await open('Continue'); const c = await state(); for (const k of ['has', 'pan', 'table', 'struck', 'layout', 'moth', 'painted', 'song', 'face', 'ticket', 'door', 'lots']) if (JSON.stringify((a as any)[k]) !== JSON.stringify((c as any)[k])) await fail(`${what}: ${k} was ${JSON.stringify((a as any)[k])}, is ${JSON.stringify((c as any)[k])}`); log(`carried on: ${what}`); }

/** the game as it stands before the last machine */
const HALFWAY = { v: 1, time: 900, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, turn: 0, tilt: 0, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
process.on('unhandledRejection', (e) => void fail(String(e).slice(0, 700)));
process.on('uncaughtException', (e) => void fail(String(e).slice(0, 700)));
if (arg('from') === 'reception') {
  await p.addInitScript(`if (!localStorage.getItem('nov.save.v1')) localStorage.setItem('nov.save.v1', ${JSON.stringify(JSON.stringify(HALFWAY))});`);
  await open('Continue');
} else {
await open('Begin');
await click('Put the letter down'); await run(6); await settle();
await must('begun, in the middle of the room', (s) => s.spot === 'hub' && s.lots.includes('letter'));
await pic('hub');
// a hint, only when asked for
await p.locator('button[aria-label="Ask the butler for a hint"]').click(); await p.waitForTimeout(300);
for (let i = 0; i < 3; i++) await p.locator('.voice .main').click();
if (!/pocket/i.test((await p.locator('.voice .line').textContent()) ?? '')) await fail('the third hint does not say what to do');
await click('Thank you, that is all');
// the coat
await tap('coat'); await tap('pocket'); await run(1); await settle(); await click('Put it away');
await must('the coat has given up its key', (s) => s.has.includes('smallkey') && s.has.includes('note'));
await home();
// the cabinet
await tap('cabinet'); await tap('cablock'); await use('smallkey', 'cablock');
await must('the cabinet is open', (s) => s.cabinet && s.spot === 'scale');
await tap('curio-stone'); await run(2); await tap('curio-stone');
await pic('scale');
for (const c of ['breath', 'word', 'wishbone', 'apology']) await tap(`curio-${c}`);
await run(8); await settle();
await must('the scale is level', (s) => s.scale);
await tap('ember'); await must('a flame to carry', (s) => s.has.includes('ember'));
await reload('after the scale'); await home();
// the lamp and the wire
await tap('desk'); await use('ember', 'lamp');
await must('the lamp is lit', (s) => s.lamp && s.spot === 'moth');
await pic('wire');
for (let i = 0; i < 40 && !(await state()).moth; i++) {
  const s = await state(), q = await where('wire'), e = ((((0 - s.turn) % 360) + 540) % 360) - 180, y = Math.max(-H * 0.25, Math.min(H * 0.25, s.tilt / 0.24));
  await drag(q.x, q.y, Math.max(-W * 0.3, Math.min(W * 0.3, e / 0.42 + Math.sign(e))), y, 14); await run(0.4);
}
await settle(); await must('the moth has flown', (s) => s.moth && s.spot === 'niche');
await tap('sheet'); await click('Put it away'); await must('the sheet of music', (s) => s.has.includes('sheet'));
await home();
// the hearth
await tap('hearth'); await use('ember', 'logs'); await must('the fire burns', (s) => s.fire && s.spot === 'painting');
await pic('painting'); await home();
// the table by the window
await tap('table');
for (const [id, k, goal] of [['globe', 'globe', 20], ['bust', 'bust', 45]] as const) for (let i = 0; i < 24; i++) {
  const s = await state(), e = ((((goal - s.table[k]) % 360) + 540) % 360) - 180; if (Math.abs(e) < 6) break;
  const q = await where(id), dx = Math.max(-150, Math.min(150, e / (k === 'globe' ? 0.52 : 0.55)));
  await drag(q.x, q.y, Math.abs(dx) < 14 ? Math.sign(dx) * 14 : dx, 0, 30); await run(1.2); await settle();
}
await must('globe and bust are turned', (s) => Math.abs(s.table.globe - 20) < 14 && s.table.bust === 45);
await reload('with half the table set'); await home(); await tap('table');
await tap('candles'); await use('ember', 'candle0'); await tap('candle1'); await tap('candle1'); await tap('candle2'); await tap('candle3');
await must('three candles', (s) => s.table.candles.join() === 'true,false,true,true,false');
await back(); await tap('clock');
{
  const at = await p.evaluate(() => { const g = (window as any).__nov.game, T = g.touch, h = T.hots.find((x: any) => x.id === 'dial'), c = T.where('dial'), r = 0.07; const o = h.mesh.position.clone(); h.mesh.position.x += r; const q = T.where('dial'); h.mesh.position.copy(o); h.mesh.updateWorldMatrix(true, false); return { ...c, r: Math.hypot(q.x - c.x, q.y - c.y) }; });
  const s = await state(), from = s.table.clock, by = 250 - from, pts: number[][] = [], n = Math.ceil(Math.abs(by) / 2);
  for (let i = 0; i <= n; i++) { const a = (((from + (by * i) / n) % 60) / 60) * Math.PI * 2; pts.push([at.x + Math.sin(a) * at.r, at.y - Math.cos(a) * at.r]); }
  await path_(pts); await run(0.3); await settle(40);
}
await must('the painting agrees with the room', (s) => s.painted && s.table.clock === 250);
await run(2); await settle(); await pic('key');
await tap('hungkey'); await must('the winding key', (s) => s.has.includes('windkey'));
await home();
// the bird
await tap('bird'); await use('windkey', 'birdshaft'); await must('the bird is wound', (s) => s.bird);
for (const i of [2, 0, 3, 3, 1]) await tap(`bell${i}`);
await run(9); await settle(); await must('the wrong song sends him back', (s) => !s.song && s.struck.length === 0);
for (const i of [2, 4]) await tap(`bell${i}`); await run(3); await settle();
await pic('bird');
await reload('in the middle of the song'); await home(); await tap('bird');
for (const i of [1, 0, 2]) await tap(`bell${i}`);
await run(9); await settle(); await must('the song', (s) => s.song);
await tap('egg'); await item('egg'); await item('egg'); await run(1);
for (let i = 0; i < 4; i++) { await point(W / 2, H * 0.42); await run(1.4); }
await must('the egg is open', (s) => s.eggOpen); await click('Put it away');
await home();
if (arg('to') === 'reception') { if (errors.length) await fail('there were errors on the page'); log(`the first half is solved at ${W}x${H}${TOUCH ? ' by touch' : ''}`); await done(0); }
}
// the Receptionist
await tap('reception'); await use('windkey', 'sun', 40); await must('she is wound', (s) => s.staff && s.spot === 'gears');
await use('gear', 'bed'); await must('seven gears', (s) => s.gear);
async function put(id: number, peg: number) {
  const a = await where(`gear${id}`);
  const z = await p.evaluate(([pg, lift]) => { const g = (window as any).__nov.game, q = g.room.reception, x = ((pg % 17) - 8) * 0.027, y = (Math.floor(pg / 17) - 4.5) * 0.027 - lift; const h = g.touch.hots.find((k: any) => k.id === 'plate'), o = h.mesh.position.clone(); h.mesh.position.set(x, y, 0.03); const w = g.touch.where('plate'); h.mesh.position.copy(o); h.mesh.updateWorldMatrix(true, false); void q; return w; }, [peg, TOUCH ? 0.035 : 0] as const);
  await drag(a.x, a.y, z.x - a.x, z.y - a.y, 16); await run(0.5); await settle(40);
}
await put(5, 2 * 17 + 10); await must('a big gear on a peg', (s) => s.layout[2 * 17 + 10] === 5);
{ const a = await where('gear5'); await drag(a.x, a.y, -W * 0.02, H * 0.36); await run(0.6); } await must('and off again', (s) => Object.keys(s.layout).length === 0);
for (const [g, x, y] of [[0, 1, 7], [2, 4, 7], [1, 7, 7], [3, 10, 7], [4, 10, 2]]) await put(g, y * 17 + x);
await must('five gears in place', (s) => Object.keys(s.layout).length === 5); await pic('gears');
await reload('with five gears in place'); await home(); await tap('reception'); await tap('lid');
await put(6, 5 * 17 + 14); await run(10); await settle(40);
await must('her face comes together', (s) => s.face); await pic('face');
if ((await state()).spot === 'gears') await back();
await tap('ticket'); await use('ticket', 'slot', 40); await must('the ticket is accepted', (s) => s.ticket === 'given' && s.spot === 'till'); await pic('drawer');
await tap('handle'); await must('the door handle', (s) => s.has.includes('knob'));
await home();
// the inner door
await tap('door'); await use('knob', 'hole'); await must('the handle fits', (s) => s.fitted); await tap('hole', 60); await run(2); await p.waitForTimeout(300);
await must('the door is open', (s) => s.door);
if (!(await p.locator('.card', { hasText: 'The Receiving Room is behind you' }).count())) await fail('no end card');
await pic('end'); await click('Look around a little longer'); await must('and the room is still there', (s) => s.free);
await reload('after the end');
if (errors.length) await fail('there were errors on the page');
log(`solved from start to end at ${W}x${H}${TOUCH ? ' by touch' : ''}`);
await done(0);
