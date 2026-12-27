/**
 * What differs from one device to the next: sound after the first tap, how fine the picture starts, words for a finger or a mouse, a trackpad, keys,
 * a screen that changes its size without a word, a game closed in the first moments of a room, and buttons on a short screen.
 *   npx tsx e2e/devices.ts [--touch --size=390x844 | --touch --size=375x553]
 */
import fs from 'node:fs';
import path from 'node:path';
import { DOOR, fail, finish, must, open, p, pic, press, reload, run, settle, state, TOUCH } from './kit.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
await p.addInitScript(`
  localStorage.setItem('nov.settings.v1', localStorage.getItem('test.settings') ?? JSON.stringify({ quality: 'low', sound: 5, music: 0 }));
  { const AC = window.AudioContext; window.__sounds = []; window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__sounds.push(this); } }; }
  if (sessionStorage.getItem('test.iphone')) { Object.defineProperty(navigator, 'userAgent', { get: () => ${JSON.stringify(IPHONE)} }); Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 2 }); }
  if (sessionStorage.getItem('test.ended')) { sessionStorage.removeItem('test.ended'); sessionStorage.setItem('nov.alive.v1', String(Date.now())); }`);
const lesson = () => p.evaluate(() => document.getElementById('lesson')!.textContent ?? '');
const ok = async (what: string, yes: boolean) => { if (!yes) await fail(what); };

// ---- the very first tap brings the sound, and the first words fit the hand
await open('Begin');
await ok('no sound after the first tap', await p.evaluate(async () => { const c = (window as any).__sounds[0] as AudioContext | undefined; for (let i = 0; i < 20 && c?.state !== 'running'; i++) await new Promise((r) => setTimeout(r, 100)); return c?.state === 'running'; }));
// an iPhone allows sound only when a finger is lifted: that has to be listened for as well
await ok('a finger that is lifted does not wake the sound', await p.evaluate(async () => { const c = (window as any).__sounds[0] as AudioContext; await c.suspend(); dispatchEvent(new Event('touchend')); for (let i = 0; i < 20 && c.state !== 'running'; i++) await new Promise((r) => setTimeout(r, 100)); return c.state === 'running'; }));
// closed while the letter is being read: it is there again
await run(45); await p.evaluate(() => (window as any).__nov.game.keep()); await open('Continue'); await ok('the letter is gone after closing', (await p.locator('.paper .close').count()) === 1);
if (TOUCH) await press('.paper .close'); else { await p.keyboard.press('Enter'); }
await p.waitForTimeout(400); await run(0.1); await settle(); await run(0.2);
await must('the letter is put down', (s) => s.lots.includes('letter') && s.spot === 'hub');
await ok(`the first lesson is "${await lesson()}"`, (await lesson()) === `Drag to look around. ${TOUCH ? 'Tap' : 'Click'} something to walk over to it.`); await pic('lesson');

// ---- closed before the first step: the lesson comes again
await p.evaluate(() => { const g = (window as any).__nov.game; g.s.time = 40; g.keep(); });
await reload('before the first step'); await run(0.2);
await ok(`after closing, the lesson is "${await lesson()}"`, /^Drag to look around/.test(await lesson()));

// ---- a screen that has changed its size without telling anybody
const wide = () => p.evaluate(() => (window as any).__nov.engine.renderer.domElement.clientWidth as number), was = await wide();
await p.evaluate(() => { const w = innerWidth; Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => w - 60 }); (window as any).__nov.manual = false; });
await p.waitForFunction((w) => (window as any).__nov.engine.renderer.domElement.clientWidth === w - 60, was, { timeout: 20000 });
await p.evaluate(() => { delete (window as any).innerWidth; (window as any).__nov.manual = true; });

if (!TOUCH) {
  // ---- one sweep over a trackpad is one step back, however long it rolls on; sideways it is none
  const go = async (id: string) => { await p.evaluate((i) => void (window as any).__nov.game.view.go(i), id); await run(0.1); await settle(); }, spot = async () => (await state()).spot;
  const sweep = async (x: number, y: number) => {
    // two seconds of it, as a trackpad sends it: many small steps that never pause
    await p.evaluate(async ([x, y]) => { const N = (window as any).__nov, c = N.engine.renderer.domElement as HTMLElement; for (let i = 0; i < 40; i++) { c.dispatchEvent(new WheelEvent('wheel', { deltaX: x, deltaY: y, cancelable: true, bubbles: true })); for (let k = 0; k < 3; k++) { N.frame(0.05, false); await 0; await 0; } await new Promise((r) => setTimeout(r, 40)); } }, [x, y] as const);
    await run(0.2); await settle(); await p.waitForTimeout(300);
  };
  await go('moth'); await sweep(30, 4); await ok('a sweep to the side has led away', (await spot()) === 'moth');
  await sweep(0, 30); await ok(`one sweep has led from the moth to ${await spot()}`, (await spot()) === 'desk');
  await sweep(0, 30); await ok('a second sweep has led nowhere', (await spot()) === 'hub');
  await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'l', ctrlKey: true }))); await ok('Ctrl and L has opened the ledger', !(await p.evaluate(() => (window as any).__nov.ui.covered)));
}

// ---- an iPhone says it has two cores; that is no reason for a blurred picture, but running out of memory is
const tier = () => p.evaluate(() => (window as any).__nov.engine.tier.tex as number);
await p.evaluate(() => { localStorage.setItem('test.settings', JSON.stringify({ quality: 'auto', sound: 0, music: 0 })); sessionStorage.setItem('test.iphone', '1'); });
await open('Continue'); await ok(`an iPhone starts with textures of ${await tier()}`, (await tier()) === 1024);
if (TOUCH) { await p.evaluate(() => sessionStorage.setItem('test.ended', '1')); await open('Continue'); await ok('a page that ran out of memory starts just as heavy again', (await tier()) === 512); }

// ---- closed in the first moments of the hall: the mail comes all the same
await p.evaluate((DOOR) => { const n = (window as any).__nov, s = JSON.parse(JSON.stringify(n.game.s)); Object.assign(s, DOOR); s.hall.seen = true; n.game.playing = false; localStorage.setItem('test.settings', JSON.stringify({ quality: 'low', sound: 0, music: 0 })); localStorage.setItem('nov.save.v1', JSON.stringify(s)); }, DOOR);
await open('Continue'); await run(8); await settle();
await must('the mail has come', (s) => s.at === 'hall' && s.said.includes('h-mail'));
await ok('the mail cannot be seen', await p.evaluate(() => (window as any).__nov.game.room.f.mail.can.visible));

// ---- no button may lie over the small things that have to be tapped, nor over another button, however short the screen is
const game = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../tests/kept/nursery.json'), 'utf8'));
for (const [at, spot, name] of [['receiving', 'scale', 'curio'], ['receiving', 'gears', 'gear'], ['nursery', 'drum', 'card'], ['conservatory', 'lock', 'bud']]) {
  const l = await p.evaluate(async ([s, spot, name]) => {
    const N = (window as any).__nov, run = async (n: number) => { for (let i = 0; i < n; i++) { N.frame(0.05, false); await 0; await 0; await 0; await 0; } };
    let on = false; void N.enter(s.at, s).then(() => { on = true; }); while (!on) { N.frame(0.05, false); await new Promise((r) => setTimeout(r, 0)); }
    const g = N.game; g.begin(s, null); await run(20); void g.view.go(spot, { time: 0.01 }); await run(30); await new Promise((r) => setTimeout(r, 450));
    const top = (x: number, y: number) => document.elementFromPoint(x, y), things = g.touch.hots.filter((h: any) => h.id.startsWith(name) && (name === 'curio' || /\d$/.test(h.id))), hid: string[] = things.length ? [] : ['nothing at all'];
    for (const h of things) { const q = g.touch.where(h.id); if (!q || top(q.x, q.y)?.tagName !== 'CANVAS') hid.push(h.id); }
    for (const b of document.querySelectorAll<HTMLElement>('#almanac:not(.gone) button, #back, #tools button')) {
      const r = b.getBoundingClientRect(), at = [[0.5, 0.5], [0.04, 0.5], [0.96, 0.5], [0.5, 0.06], [0.5, 0.94]].map(([x, y]) => top(r.x + r.width * x, r.y + r.height * y)?.closest('button'));
      if (at.some((q) => q !== b)) hid.push(`the button ${b.title || b.ariaLabel || b.textContent}`);
    }
    return hid;
  }, [{ ...game, at, ...(at === 'receiving' ? { layout: {}, face: false, ticket: 'slot', knob: false, fitted: false, door: false } : {}) }, spot, name] as const);
  await run(0.1); await pic(spot); await ok(`at ${spot} something lies over ${l.join(', ')}`, !l.length);
}
await finish('every device is served');
