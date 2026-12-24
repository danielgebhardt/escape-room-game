/** Pictures of the room without playing: npx tsx tools/shot.ts <out dir> name=px,py,pz:lx,ly,lz:fov[:light] ... (needs `npx vite` on port 5199) */
import { chromium } from 'playwright';
import fs from 'node:fs';
const [out, ...list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const [w, h] = (process.env.SIZE ?? '1280x760').split('x').map(Number);
const b = await chromium.launch({ ...(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
p.on('console', (m) => console.log(m.type() === 'log' ? '' : '[' + m.type() + ']', m.text().slice(0, 900)));
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:5199/tools/peek.html?q=${process.env.Q ?? 'medium'}`);
await p.waitForFunction('window.peek', null, { timeout: 120000 });
for (const s of list) {
  const [name, rest] = s.split('=');
  const [pos, look, fov, light] = rest.split(':');
  const t = Date.now();
  const url = (await p.evaluate(([a, c, f, l, o]) => (window as any).peek.shot(a, c, f, l, o), [pos.split(',').map(Number), look.split(',').map(Number), Number(fov), light ?? 'start', JSON.parse(process.env.O ?? '{}')] as const)) as string;
  fs.writeFileSync(`${out}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  console.log(name, Date.now() - t, 'ms');
}
await b.close();
