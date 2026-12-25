/**
 * Plays the whole house in one game: every part starts from the save that the part before it left behind. Needs `npm run build` first.
 *   npx tsx e2e/house.ts [--size=390x844] [--touch] [--quick] [--start=<part>] [--dir=<where the saves go>]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
/** the parts in order; rooms that have no run yet are stepped over by the hall's own */
const PARTS: [string, string, string[]][] = [
  ['receiving', 'play', []], ['hall1', 'hall', ['--to=wings']], ['kitchen', 'kitchen', []], ['conservatory', 'conservatory', []], ['hall2', 'hall', ['--from=wings', '--to=model']],
  ['model', 'model', []], ['hall3', 'hall', ['--from=gate']], ['nursery', 'nursery', []], ['winding', 'winding', []],
];
const dir = arg('dir') ?? 'shots/house', pass = process.argv.slice(2).filter((a) => !/^--(start|dir)=/.test(a)); fs.mkdirSync(dir, { recursive: true });
let last = '', on = !arg('start');
for (const [name, file, extra] of PARTS) {
  const keep = path.join(dir, `${name}.json`), run = path.join(import.meta.dirname, `${file}.ts`);
  if (!on && name !== arg('start')) { if (fs.existsSync(keep)) last = keep; continue; }
  on = true;
  if (!fs.existsSync(run)) { console.log(`-- ${name}: no run for it yet`); continue; }
  const r = spawnSync('npx', ['tsx', run, ...extra, ...pass, `--keep=${keep}`, ...(last ? [`--with=${last}`] : [])], { encoding: 'utf8' });
  console.log(`-- ${name}: ${(r.stdout.trim().split('\n').at(-1) ?? '')}`);
  if (r.status) { console.log(r.stdout.slice(-1500), r.stderr.slice(-3000)); process.exit(1); }
  last = keep;
}
console.log('the whole house, from the first letter to the last');
