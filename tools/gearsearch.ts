/** Counts the right answers on a full pegboard for random places of the spring and the drums. npx tsx tools/gearsearch.ts <seed> <seconds> [x,y x,y x,y x,y] */
type G = { x: number; y: number; r: number; p: number };
const W = 16, H = 9; // pegs 0..W, 0..H
let seed = Number(process.argv[2] ?? 1);
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const ri = (n: number) => Math.floor(rnd() * n);
const VEC: Record<number, [number, number][]> = {};
for (let d = 2; d <= 6; d++) { VEC[d] = []; for (let x = -d; x <= d; x++) for (let y = -d; y <= d; y++) if (Math.hypot(x, y) === d) VEC[d].push([x, y]); }
const inside = (x: number, y: number, r: number) => x - r >= -1 && y - r >= -1 && x + r <= W + 1 && y + r <= H + 1;
export function count(sp: number[], dr: number[][]) {
  // drums all carry size 2 (the only size there are three of); idlers from S S L L
  const drums: G[] = dr.map(([x, y]) => ({ x, y, r: 2, p: 0 }));
  for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) { const d = Math.hypot(dr[i][0] - dr[j][0], dr[i][1] - dr[j][1]); if (i !== j && d < 4.02) return null; }
  for (const d of drums) if (Math.hypot(d.x - sp[0], d.y - sp[1]) < 3.3 || !inside(d.x, d.y, 2)) return null;
  const sols = new Map<string, number>(); const seen = new Set<string>();
  let trap = 0;
  const rec = (idl: G[], left: [number, number]) => {
    const key = idl.map((g) => `${g.x},${g.y},${g.r}`).sort().join(' ');
    if (seen.has(key)) return;
    seen.add(key);
    // motion
    const all: G[] = [{ x: sp[0], y: sp[1], r: 1, p: 1 }, ...idl, ...drums];
    const sgn = all.map(() => 0); sgn[0] = 1;
    const q = [0]; let jam = false;
    while (q.length) { const k = q.shift()!; for (let j = 0; j < all.length; j++) if (j !== k) { const d = Math.hypot(all[k].x - all[j].x, all[k].y - all[j].y); if (Math.abs(d - all[k].r - all[j].r) < 0.02) { if (!sgn[j]) { sgn[j] = -sgn[k]; q.push(j); } else if (sgn[j] === sgn[k]) jam = true; } } }
    const ds = sgn.slice(-3);
    if (!jam && ds.every((s) => s)) { if (ds.every((s) => s === ds[0])) { sols.set(key, idl.length); return; } trap++; }
    if (jam) return;
    const live = all.filter((_, i) => sgn[i]);
    for (const r of [1, 3]) { const li = r === 1 ? 0 : 1; if (!left[li]) continue;
      for (const g of live) for (const [dx, dy] of VEC[g.r + r]) { const x = g.x + dx, y = g.y + dy; if (!inside(x, y, r)) continue;
        if (dr.some(([a, b]) => a === x && b === y)) continue;
        if (all.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r - 0.02)) continue;
        rec([...idl, { x, y, r, p: 0 }], [left[0] - (li ? 0 : 1), left[1] - (li ? 1 : 0)]); } }
  };
  rec([], [2, 2]);
  const min = Math.min(...sols.values());
  return { n: sols.size, min, atMin: [...sols.values()].filter((v) => v === min).length, trap, states: seen.size, ex: [...sols].filter(([, v]) => v === min).slice(0, 6).map(([k]) => k) };
}
if (process.argv[4]) { const p = process.argv.slice(4).map((s) => s.split(',').map(Number)); console.log(count(p[0], p.slice(1))); }
else {
  const t0 = Date.now(); const out: string[] = [];
  while (Date.now() - t0 < Number(process.argv[3] ?? 40) * 1000) {
    const sp = [1 + ri(3), 1 + ri(8)];
    const dr = [0, 1, 2].map(() => [4 + ri(11), 2 + ri(6)]).sort((a, b) => a[0] - b[0]);
    if (dr[2][0] - dr[0][0] < 7) continue;
    const c = count(sp, dr);
    if (!c || !c.n || c.n > 14 || c.trap < 4) continue;
    out.push(`${c.n} min ${c.min}x${c.atMin} trap ${c.trap} st ${c.states} | ${sp} ${dr.join(' ')} | ${c.ex[0]}`);
  }
  console.log(out.sort((a, b) => Number(/trap (\d+)/.exec(b)![1]) - Number(/trap (\d+)/.exec(a)![1])).slice(0, 14).join('\n'));
}
