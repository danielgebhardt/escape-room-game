/** What else is in the room: four lamps, the birdcage and the weathercock's chain, the stone lady, a bar that fell, and a snail. */
import * as THREE from 'three';
import { canvasTexture, card, write } from '../../gfx/draw.ts';
import { halo } from '../../gfx/fx.ts';
import { ball, cyl, Kit, limbs, reseed, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { carve, egg, limb, melt, mirror, sculpt, type Sdf } from '../../gfx/sculpt.ts';
import type { Year } from '../../puzzles/winters.ts';
import { CAGE, HOOK, on, POLE, roof } from './plan.ts';
import type { Skins } from './shell.ts';

export const LAMPS: V3[] = [0, 2, 4, 6].map((i) => on(i, 0, 2.72, 1.05));
const STATUE: V3 = [1.14, 0, -2.72];
/** the way she faces in each winter: from the wall to the room */
export const TURN: Record<Year, number> = { 0: Math.PI - 0.4, 1: Math.PI * 0.62, 2: Math.PI * 0.27, 3: -0.32 };
/** where the snail has got to */
export const SNAIL: Record<Year, V3> = { 0: [-1.16, 0.86, -3.28], 1: [-1.02, 1.12, -3.28], 2: [-0.92, 1.36, -3.28], 3: [-0.84, 1.58, -3.28] };
export function buildExtras(s: Skins, m: Mats) {
  reseed(61);
  const root = new THREE.Group();
  // ---- lamps: milk glass on chains
  const milk = new THREE.MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.35, emissive: 0xffb35a, emissiveIntensity: 0 }), glows: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [], globes: THREE.Mesh[] = [], k = new Kit();
  LAMPS.forEach(([x, y, z]) => {
    const r = Math.hypot(x, z), top = (() => { for (let v = 0; v <= 1; v += 0.02) { const [q, h] = roof(v); if (q * Math.cos(Math.PI / 8) < r) return h; } return 4; })();
    k.add(s.brass, limbs([x, y + 0.2, z], [x, top - 0.03, z], 0.005, 0.005, 6)); k.lathe(s.brass, [[0, 0.21], [0.02, 0.2], [0.055, 0.15], [0.07, 0.125], [0.072, 0.11], null, [0.06, 0.11], [0, 0.12]], [x, y, z], { seg: 26 }); k.lathe(s.brass, [[0, -0.17], [0.012, -0.165], [0.02, -0.15], [0.028, -0.135], [0, -0.13]], [x, y, z], { seg: 18 });
    const g = new THREE.Mesh(ball(0.135, 28), milk); g.position.set(x, y, z); root.add(g); globes.push(g);
    const h = halo([x, y, z], 0.95, 0xffa850, 0.2); root.add(h); glows.push(h);
  });
  // ---- the birdcage
  const cage = new THREE.Group(); cage.position.set(...CAGE); root.add(cage);
  const c = new Kit(), wire = 0.0032, CR = 0.125; c.add(s.brass, cyl(CR + 0.01, 0.016, 36), { at: [0, -0.16, 0] });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; if (i > 2 && i < 6) continue; c.add(s.brass, tube([[Math.cos(a) * CR, -0.15, Math.sin(a) * CR], [Math.cos(a) * CR, 0.04, Math.sin(a) * CR], [Math.cos(a) * CR * 0.8, 0.12, Math.sin(a) * CR * 0.8], [Math.cos(a) * 0.012, 0.18, Math.sin(a) * 0.012]], wire, 14, 5)); }
  for (const y of [-0.08, 0.04]) c.add(s.brass, torus(CR, wire * 1.2, 40, 5, 6.283 - 1.2), { at: [0, y, 0], rot: [Math.PI / 2, 0, 2.05] });
  c.add(s.brass, torus(0.02, 0.004, 18, 6), { at: [0, 0.2, 0] }); c.add(s.brass, tube([[0, 0.22, 0], [-0.1, 0.32, -0.02], [-0.3, 0.4, -0.06]], 0.004, 14, 5)); c.add(m.oak, cyl(0.005, 0.2, 8), { at: [0, -0.02, 0], rot: [0, 0, Math.PI / 2] }); cage.add(c.build());
  const cageDoor = new THREE.Group(); cageDoor.position.set(Math.cos(0.7) * CR, 0, Math.sin(0.7) * CR); cage.add(cageDoor);
  { const q = new Kit(), w: V3[] = [3, 4, 5].map((i) => { const a = (i / 18) * 6.283; return [Math.cos(a) * CR - cageDoor.position.x, 0, Math.sin(a) * CR - cageDoor.position.z]; }); for (const p of w) q.add(s.brass, limbs([p[0], -0.145, p[2]], [p[0], 0.12, p[2]], wire, wire, 5)); for (const y of [-0.14, -0.02, 0.115]) q.add(s.brass, tube([[0, y, 0], w[0], w[1], w[2]].map((p, i) => (i ? [p[0] as number, y, (p as V3)[2]] : p) as V3), wire, 10, 5)); cageDoor.add(q.build()); }
  // the almanac in it: four thin brass leaves on a ring
  const almanac = new THREE.Group(); { const q = new Kit(); for (let i = 0; i < 4; i++) q.in([0, 0, 0], [0, (i - 1.5) * 0.34, 0], () => q.box(i % 2 ? m.gold : m.brass, [0.075, 0.1, 0.0025], [0.04, 0, 0], { bevel: 0.0008 })); q.add(m.brass, cyl(0.007, 0.115, 14)); almanac.add(q.build()); } almanac.position.set(0, -0.09, 0.02); almanac.rotation.set(0.1, -0.9, 0); cage.add(almanac);
  // ---- the chain: loose, or hooked onto the pole
  const links = (pts: V3[]) => { const v = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = Math.floor(v.getLength() / 0.034), g = new THREE.InstancedMesh(torus(0.013, 0.0042, 14, 6), m.steel, n), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0); for (let i = 0; i < n; i++) { const t = v.getPointAt(i / n), d = v.getTangentAt(i / n); q.setFromUnitVectors(X, d).multiply(new THREE.Quaternion().setFromAxisAngle(X, i % 2 ? Math.PI / 2 : 0)); g.setMatrixAt(i, new THREE.Matrix4().compose(t, q, new THREE.Vector3(1.55, 1, 1))); } g.castShadow = true; return g; };
  const loose = new THREE.Group(), LEN = 0.92; loose.position.set(HOOK[0], HOOK[1] + 0.62, HOOK[2]); { loose.add(links([[0, 0, 0], [0, -LEN * 0.5, 0], [0, -LEN, 0]])); const q = new Kit(); q.add(s.iron, tube([[0, -LEN, 0], [0, -LEN - 0.04, 0], [0.028, -LEN - 0.075, 0], [0.05, -LEN - 0.045, 0], [0.045, -LEN - 0.02, 0]], 0.006, 18, 7)); loose.add(q.build()); } root.add(loose);
  const hooked = new THREE.Group(); hooked.add(links([[HOOK[0], HOOK[1] + 0.62, HOOK[2]], [HOOK[0] + 0.05, HOOK[1] + 0.12, HOOK[2] - 0.02], [-0.08, POLE.top - 0.03, 0.08], [0, POLE.top + 0.01, 0.022]])); root.add(hooked);
  // ---- Patience: a veiled lady with something in her hands
  const lady = new THREE.Group(); lady.position.set(...STATUE); root.add(lady);
  const folds: Sdf = (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), v = Math.max(0, Math.min(1, (0.92 - y) / 0.9)); const f = 0.115 + 0.075 * v ** 1.4, w = (0.012 * Math.sin(a * 9 + y * 3) + 0.006 * Math.sin(a * 17 - y * 5)) * v; return Math.max((r - f - w) * 0.8, y - 0.92, -y); };
  const body: Sdf = melt(0.05, folds, egg([0, 0.82, 0], [0.135, 0.17, 0.095]), mirror(limb([0.125, 0.9, 0], [0.165, 0.7, 0.05], 0.05, 0.042)), mirror(limb([0.165, 0.7, 0.05], [0.035, 0.7, 0.17], 0.042, 0.03)), limb([0, 0.95, 0], [0, 1.06, 0.01], 0.045, 0.042));
  // a cloth over her hair that falls to the shoulders, open around the face
  const cloth: Sdf = carve(0.012, melt(0.045, egg([0, 1.15, -0.012], [0.1, 0.122, 0.104]), mirror(limb([0.07, 1.1, -0.03], [0.1, 0.96, -0.01], 0.036, 0.04)), egg([0, 0.99, -0.06], [0.12, 0.13, 0.05])), egg([0, 1.13, 0.1], [0.066, 0.1, 0.085]));
  const head: Sdf = melt(0.012, carve(0.012, egg([0, 1.138, 0.02], [0.066, 0.092, 0.074]), mirror(egg([0.027, 1.146, 0.098], [0.02, 0.012, 0.018], -0.12))), mirror(egg([0.026, 1.142, 0.078], [0.0145, 0.0085, 0.009])), limb([0, 1.152, 0.09], [0, 1.121, 0.104], 0.0055, 0.0085), egg([0, 1.099, 0.09], [0.017, 0.0045, 0.009]), egg([0, 1.0905, 0.0885], [0.014, 0.005, 0.009]), egg([0, 1.067, 0.076], [0.02, 0.014, 0.016]));
  const face: Sdf = melt(0.006, melt(0.03, body, cloth), head);
  { const q = new Kit(); q.add(s.lime2, sculpt(face, [-0.25, -0.01, -0.22], [0.25, 1.0, 0.24], 0.0125), { at: [0, 0.52, 0] }); q.add(s.lime2, sculpt(face, [-0.16, 0.965, -0.15], [0.16, 1.3, 0.14], 0.0052), { at: [0, 0.52, 0] }); q.add(s.lime2, sculpt(melt(0.02, egg([-0.014, 0, 0], [0.022, 0.03, 0.02], 0.3), egg([0.014, 0, 0], [0.022, 0.03, 0.02], -0.3), egg([0, 0.022, 0], [0.012, 0.024, 0.012])), [-0.06, -0.05, -0.05], [0.06, 0.07, 0.05], 0.006), { at: [0, 1.255, 0.185] }); const g = q.build(); lady.add(g); }
  const p = new Kit(); p.lathe(s.limestone, [[0.24, 0], null, [0.24, 0.07], [0.215, 0.1], null, [0.2, 0.12], [0.2, 0.42], null, [0.215, 0.44], [0.235, 0.48], null, [0.235, 0.52], null, [0, 0.52]], [STATUE[0], 0, STATUE[2]], { seg: 32 }); root.add(p.build());
  const base = card(canvasTexture(320, 90, (x, w, h) => { x.fillStyle = '#8f8a76'; x.fillRect(0, 0, w, h); write(x, ['PATIENCE'], w / 2, h / 2 + 2, 58, { color: '#3a372c' }); }), 0.21, 0.058, { rough: 0.9 }); base.position.set(STATUE[0] - 0.072, 0.28, STATUE[2] + 0.1925); base.rotation.y = -0.36; root.add(base);
  // ---- the bar that came down from the roof
  const fallen = new THREE.Group(); { const q = new Kit(); q.add(s.iron, limbs([0, 0.022, -2.25], [0, 0.022, 2.25], 0.018, 0.018, 10)); for (let z = -1.95; z < 2.2; z += 0.65) q.box(s.iron, [0.07, 0.02, 0.014], [0, 0.024, z], { bevel: 0.002 }); q.add(s.iron, cyl(0.018, 0.09, 10, 0.002), { at: [0, 0.022, 2.29], rot: [Math.PI / 2, 0, 0] }); fallen.add(q.build()); } fallen.position.set(-1.72, 0, 0.1); fallen.rotation.y = 0.1; root.add(fallen);
  // ---- a snail on the outside of the glass
  const snail = new THREE.Group(); { const q = new Kit(), shell = m.plain(0x9a6a3c, 0.4), skin = m.plain(0x8a8068, 0.35); for (let i = 0; i < 26; i++) { const a = i * 0.42, r = 0.02 * (1 - i / 30); q.add(i % 5 ? shell : m.plain(0x5e3a1c, 0.4), ball(1, 9), { at: [Math.cos(a) * r, Math.sin(a) * r, -0.012 + i * 0.0005], scale: 0.0125 * (1 - i / 36) }); } q.add(skin, limbs([-0.03, -0.022, 0.006], [0.042, -0.02, 0.006], 0.004, 0.0075, 9)); for (const t of [-1, 1]) q.add(skin, limbs([0.045, -0.018, 0.005], [0.06, -0.004 + t * 0.005, 0.002 + t * 0.004], 0.0016, 0.0012, 5)); snail.add(q.build()); } snail.rotation.z = 1.1; root.add(snail);
  root.add(k.build());
  return { root, milk, glows, globes, cage, cageDoor, almanac, loose, hooked, lady, fallen, snail };
}
