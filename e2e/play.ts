/**
 * Plays the whole room in a real browser, with real taps and drags, from the title to the door of the next room. Needs `npm run build` first.
 *   npx tsx e2e/play.ts [--size=1280x760|390x844|844x390] [--touch] [--shots=<dir>] [--from=reception|--to=reception: one half only] [--quick: never closes and reopens the page]
 * The game's clock is stepped by hand without drawing, so a run takes about a minute even without a graphics card.
 */
import { arg, back, click, drag, fail, finish, H, home, item, must, open, p, path_, pic, point, reload, run, settle, state, store, tap, TOUCH, use, W, where } from './kit.ts';

/** the game as it stands before the last machine */
const HALFWAY = { v: 1, time: 900, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, turn: 0, tilt: 0, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
if (arg('from') === 'reception') {
  await store(HALFWAY);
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
await tap('place-stone'); await run(2); await tap('curio-stone');
// a thing that changes nothing you can see: the scale says why
await run(5); await tap('place-wishbone'); await run(5); await must('the pointer is at its peg, and says so', () => true);
if (!/against its peg/.test((await p.locator('#caption').textContent()) ?? '')) await fail('nothing was said about the peg');
await tap('scaledial'); await must('close to the dial', (s) => s.spot === 'dial'); await pic('dial'); await tap('scaledial'); await back(); await tap('curio-wishbone');
await pic('scale');
for (const c of ['breath', 'word', 'wishbone', 'apology']) await tap(`place-${c}`);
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
if (arg('to') === 'reception') await finish('the first half is solved');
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
await tap('door'); await use('knob', 'hole'); await must('the handle fits', (s) => s.fitted); await tap('hole', 60);
for (let i = 0; i < 40 && !(await p.evaluate(() => (window as any).__nov.game?.s.at === 'hall' && (window as any).__nov.game.free)); i++) { await p.waitForTimeout(250); await run(1); }
await must('the door leads into the house', (s) => s.door && s.at === 'hall'); await pic('hall');
await reload('beyond the door'); await tap('@in');
for (let i = 0; i < 40 && !(await p.evaluate(() => (window as any).__nov.game?.s.at === 'receiving' && (window as any).__nov.game.free)); i++) { await p.waitForTimeout(250); await run(1); }
await must('and back again', (s) => s.at === 'receiving');
await finish('solved from start to end');
