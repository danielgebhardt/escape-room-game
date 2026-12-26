/**
 * Pokes about in one room at random for a while: every tap must come to rest, nothing may throw, and what is kept must come back the same.
 *   npx tsx e2e/monkey.ts --room=hall [--seed=1] [--taps=150] [--state='{"hall":{…}}']
 */
import { arg, errors, fail, finish, open, p, run, state, store } from './kit.ts';
import { ANSWER } from '../src/puzzles/gears.ts';

const room = arg('room') ?? 'hall', taps = Number(arg('taps') ?? 150); let seed = Number(arg('seed') ?? 1);
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const more = JSON.parse(arg('state') ?? '{}');
await store({ v: 1, at: room, time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: [], said: ['walk', 'back', 'hand', 'use', 'ember'], ...more });
await open('Continue');
const count: Record<string, number> = {};
for (let n = 0; n < taps; n++) {
  const r = [rnd(), rnd(), rnd()];
  // what can be tapped from here, by the same rules a finger goes by; now and then something from the pockets, or a step back
  const did = await p.evaluate(([a, b, c]) => {
    const N = (window as any).__nov, g = N.game, ui = N.ui;
    const btn = [...document.querySelectorAll<HTMLElement>('.card button, .paper button, .sheet button, dialog button')].filter((x) => x.offsetParent && !/start|title screen|game before/i.test(x.textContent ?? ''));
    if (ui.covered) { btn.at(-1)?.click(); return `card: ${btn.at(-1)?.textContent ?? '?'}`; }
    if (g.hand.item) { g.back(); return 'put away'; }
    if (!g.free) return 'busy';
    if (a < 0.08) { g.back(); return 'back'; }
    // no waiting for luck to walk to the far corner
    if (a < 0.2 && g.view.spot.id !== 'ice') { const all = Object.keys(g.spots).filter((k) => !['ice', 'mooring'].includes(k)), to = g.spots.cords && c < 0.35 ? 'cords' : all[Math.floor(c * all.length)]; void g.view.go(to); return `to ${to}`; }
    const has = g.s.has, item = b < 0.35 && has.length ? has[Math.floor((b / 0.35) * has.length)] : null;
    // now and then turned away from what is here, and off to something else in the room
    const t = g.touch, floor = t.floor(), off = !!floor && !g.view.spot.free && b > 0.6; if (off) { g.view.wantTurn = g.view.turn = 1 + c * 4; }
    const l = t.hots.filter((h: any) => (off ? h.at.includes(floor) && t.leads(h.to?.()) : h.at.includes(g.view.spot.id)) && h.on() && h.tap && h.id !== '@in'); if (!l.length) { g.back(); return 'nothing here'; }
    const h = l[Math.floor(c * l.length)]; if (item) ui.select(item); h.tap(item, h.mesh.getWorldPosition(g.view.at?.clone?.() ?? h.mesh.position.clone())); return `${g.view.spot.id}/${h.id}${item ? ` + ${item}` : ''}`;
  }, r as [number, number, number]);
  count[did] = (count[did] ?? 0) + 1;
  if (did.startsWith('card')) await p.waitForTimeout(120);
  let rest = false; for (let i = 0; i < 160 && !rest; i++) { await run(0.5); rest = await p.evaluate(() => { const N = (window as any).__nov; return !!N.game && !N.game.pump && (N.game.free || N.ui.covered || !!N.game.hand.item); }); if (!rest && i > 60) await p.waitForTimeout(50); }
  if (!rest) await fail(`it never came to rest after ${did}`);
  if (errors.length) await fail(`an error after ${did}`);
  // a kept game must be one that the loader does not have to mend
  const bad = await p.evaluate((room) => { const g = (window as any).__nov.game, k = JSON.parse(localStorage.getItem('nov.save.v1')!), f = (x: any) => JSON.stringify({ ...x[room], pairs: 0, mind: 0, clock: 0 }); return f(k) === f(g.s) ? null : `${f(k)} / ${f(g.s)}`; }, room);
  if (bad) await fail(`not kept after ${did}: ${bad}`);
}
const s = await state(); console.log(JSON.stringify({ at: s.at, hall: s.hall, kitchen: s.kitchen, conservatory: s.conservatory, model: s.model, has: s.has })); console.log(`${Object.keys(count).length} different things done`);
await finish('nothing broke');
