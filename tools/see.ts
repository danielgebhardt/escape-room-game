/** Pictures of the game itself: npx tsx tools/see.ts <out dir> name=[room:]spot[|state json][|js to run] ... (needs `npx vite` on port 5199; SIZE=390x844 for a phone) */
import { chromium } from 'playwright';
import fs from 'node:fs';
const [out, ...list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const [w, h] = (process.env.SIZE ?? '1280x760').split('x').map(Number);
const b = await chromium.launch({ ...(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
p.on('console', (m) => { if (m.type() !== 'log' && !/GL Driver|vite|404/.test(m.text())) console.log(`[${m.type()}]`, m.text().slice(0, 600)); });
p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 600)));
await p.addInitScript(() => { try { if (!localStorage.getItem('nov.settings.v1')) localStorage.setItem('nov.settings.v1', JSON.stringify({ quality: 'medium', sound: 0, music: 0 })); } catch { /* none */ } });
await p.addInitScript('window.__name = (f) => f');
await p.goto('http://localhost:5199/');
await p.waitForFunction('window.__nov && document.getElementById("title")', null, { timeout: 150000 });
await p.evaluate(() => { const n = (window as any).__nov; n.manual = true; n.still(); document.getElementById('title')!.remove(); });
for (const s of list) {
  const at = s.indexOf('='), name = s.slice(0, at), [spot, state, js] = s.slice(at + 1).split('|');
  await p.evaluate(async ([sp, st, code]) => {
    const n = (window as any).__nov; let g = n.game;
    const run = async (t: number) => { for (let i = 0; i < t * 20; i++) { n.frame(0.05, false); await 0; await 0; await 0; await 0; } };
    n.run = run;
    const m = await import(/* @vite-ignore */ '/src/story/state.ts' as string);
    const f = m.fresh();
    const own = JSON.parse(st || '{}'), full = { ...f, ...own, said: ['walk', 'back', 'use', ...(own.said ?? [])], lots: ['letter', ...(own.lots ?? [])] };
    // a room's own part of the state may be given in part
    for (const k of ['hall', 'kitchen', 'conservatory', 'model', 'nursery', 'winding']) full[k] = { ...f[k], seen: true, ...own[k] };
    const [room, spot2] = sp.includes(':') ? sp.split(':') : ['receiving', sp];
    if (n.game.id !== room) { let on = false; void n.enter(room, full).then(() => { on = true; }, (e: Error) => { console.error(e.stack); on = true; }); while (!on) { n.frame(0.05, false); await new Promise((r) => setTimeout(r, 0)); } }
    g = n.game; full.at = room; g.begin(full, null);
    void g.view.go(spot2, { time: 0.01 }); await run(1.5);
    if (code) { await (0, eval)(`(async (g, n, run) => { ${code} })`)(g, n, run); }
    n.engine.fade = 1; n.frame(0.016, true); n.frame(0.016, true);
  }, [spot, state, js] as const);
  await p.waitForTimeout(450);
  await p.screenshot({ path: `${out}/${name}.jpg`, quality: 88, type: 'jpeg' });
}
await b.close();
