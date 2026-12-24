/** The glasshouse: a stone foot, cast-iron columns, ribs that meet in a little dome, tiles, and every pane of glass between them. */
import * as THREE from 'three';
import { box, cyl, Kit, limbs, strip, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import { MatGen } from '../../gfx/matgen.ts';
import type { Mats } from '../../gfx/mats.ts';
import type { Aging } from './aging.ts';
import { ang, EAVES, R, RING, RINGY, roofAt, SIDE, side } from './plan.ts';
import type { Pane } from './sky.ts';

const RECIPES = {
  paint: { tile: 0.7, bump: 0.35, size: 512, glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*5., vec2(5.)); float br = fbm(u*vec2(4.,60.), vec2(4.,60.)); vec3 c = mix(hex(0xb9c4ae), hex(0xd6dcc6), a*.7+br*.3); return S(c, br*.1+a*.2, .42+a*.14, 0., 1.); }` },
  tiles: {
    tile: 1.2, bump: 0.8, size: 1024, glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*6.; vec2 id = floor(p); vec2 f = fract(p)-.5; vec2 cp = fract(p+.5)-.5; vec2 cid = floor(p+.5);
  float dia = abs(cp.x)+abs(cp.y); float inD = step(dia, .27); float e = mix(min(.5-max(abs(f.x),abs(f.y)), (dia-.27)*.7), (.27-dia)*.7, inD);
  float k = h1(mod(id,6.)+.3), kd = h1(mod(cid,6.)+3.7); float n = fbm(u*24., vec2(24.)), w = fbm(u*5., vec2(5.));
  vec3 c = mix(hex(0xc9bfa4), hex(0xa99d82), k*.6+n*.4); vec3 q = mod(id.x+id.y,2.) < .5 ? c : mix(hex(0x7d4f3a), hex(0x623a29), k*.5+n*.5); c = mix(q, mix(hex(0x1c2b26), hex(0x2b3d35), kd), inD);
  float g = smoothstep(.010,.024,e); c = mix(hex(0x4a4438)*.8, c, g); return S(c, g*.45+n*.05, mix(.9,.34+n*.2+w*.12,g), 0., mix(.6,1.,g)); }`,
  },
  limestone: { tile: 1.0, bump: 1.1, size: 1024, glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*5., vec2(5.)), b = fbm(u*34., vec2(34.)); float pit = smoothstep(.56,.72, fbm(u*44., vec2(44.))); vec3 c = mix(hex(0x9a947f), hex(0xbdb69f), a)*(.86+.22*b); return S(c*(1.-pit*.18), a*.25+b*.25-pit*.12, .82, 0., 1.-pit*.18); }` },
  earth: { tile: 0.5, bump: 1.7, size: 512, glsl: /* glsl */ `S surf(vec2 u){ vec3 k = cell(u*38., vec2(38.)); float a = fbm(u*8., vec2(8.)), b = fbm(u*60., vec2(60.)); float l = 1.-smoothstep(.0,.6,k.x); vec3 c = mix(hex(0x22160e), hex(0x4d3624), l*.6+b*.5)*(.7+.5*a); return S(c, l*.5+b*.3, .95, 0., .6+.4*l); }` },
  bark: { tile: 0.3, bump: 2.2, size: 512, glsl: /* glsl */ `S surf(vec2 u){ float w = fbm(u*vec2(3.,8.), vec2(3.,8.)); float r = ridge(vec2(u.x*3., u.y*14.)+vec2(0.,w), vec2(3.,14.)); float b = fbm(u*50., vec2(50.)); vec3 c = mix(hex(0x33261b), hex(0x7d6449), r*.8+b*.2); return S(c, r*.6+b*.12, .86, 0., .5+.5*r); }` },
};
export type Skins = Record<keyof typeof RECIPES | 'brass' | 'copper' | 'wood' | 'iron' | 'clay' | 'lead' | 'lime2' | 'board', THREE.MeshStandardMaterial>;
/** the room's own materials, all of which grow old */
export function makeSkins(r: THREE.WebGLRenderer, m: Mats, age: Aging, most: number): Skins {
  const gen = new MatGen(r, most), out = {} as Skins, K = { paint: { rust: 1, snow: 1, moss: 0.35, wet: 0.6, dust: 0.55 }, tiles: { snow: 0.85, moss: 0.65, wet: 1, dust: 0.75 }, limestone: { snow: 0.95, moss: 1, wet: 0.8, dust: 0.5 }, earth: { wet: 0.25, moss: 0.35, dust: 0 }, bark: { snow: 0.6, moss: 0.5, wet: 0.5, dust: 0 } };
  for (const [name, rec] of Object.entries(RECIPES) as [keyof typeof RECIPES, (typeof RECIPES)['paint']][]) {
    const t = gen.bake(rec), q = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, aoMap: t.orm, roughness: 1, metalness: 1, name });
    q.userData.tile = rec.tile; out[name] = age.of(q, K[name], true);
  }
  out.brass = age.of(m.brass, { rust: 0.35, snow: 0.5, moss: 0.2, wet: 0.3, dust: 1 }); out.copper = age.of(m.copper, { rust: 0, snow: 0.6, moss: 0.35, wet: 0.4, dust: 0.9 });
  out.copper.color.set(0x7c8c78); out.bark.color.setRGB(1.5, 1.42, 1.3);
  out.wood = age.of(m.oak, { snow: 0.95, moss: 0.7, wet: 0.7, dust: 0.9 }); out.iron = age.of(m.iron, { rust: 0.9, snow: 0.7, moss: 0.3, wet: 0.5, dust: 0.4 });
  const plain = (c: number, rough: number, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, roughnessMap: m.stone.roughnessMap, normalMap: m.stone.normalMap, normalScale: new THREE.Vector2(0.35, 0.35) });
  out.clay = age.of(plain(0x9a6448, 1), { snow: 0.9, moss: 0.9, wet: 0.7, dust: 0.6 }, true); out.lead = age.of(plain(0x6d7378, 0.8, 0.55), { snow: 0.9, moss: 0.7, wet: 0.7, dust: 0.5 }, true); out.board = age.of(plain(0x26352f, 1), { snow: 0.8, moss: 0.55, wet: 0.5, dust: 0.35 }, true); out.lime2 = age.of(plain(0xb9b29c, 1), { snow: 1, moss: 0.55, wet: 0.6, dust: 0.6 }, true);
  return out;
}

const FOOT = 0.56;
const SILL: P2[] = [[-0.09, 0.05], [-0.07, 0.075], [-0.02, 0.085], [0, 0.085], [0.012, 0.07], [0.012, 0]];
const SKIRT: P2[] = [[0, 0.1], [0.12, 0.1], [0.14, 0.085], [0.16, 0.06], [0.175, 0.05]];
const EAVE: P2[] = [[-0.11, 0], [-0.1, 0.045], [-0.05, 0.06], [-0.03, 0.09], [0.02, 0.1], [0.05, 0.12], [0.07, 0.12], [0.075, 0]];
/** half the width of the opening of a door */
export const GAP = 0.6;

export function buildShell(s: Skins, m: Mats): { root: THREE.Group; panes: Pane[] } {
  const k = new Kit(), panes: Pane[] = [], half = SIDE / 2;
  // the floor: one eight-sided sheet, and iron gratings round the bed for the warm air
  const oct = new THREE.CircleGeometry(R, 8, Math.PI / 8); { const u = oct.attributes.uv, p = oct.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i), p.getY(i)); }
  k.add(s.tiles, oct, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const ring = new THREE.RingGeometry(1.02, 1.3, 72, 1); { const u = ring.attributes.uv, p = ring.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i), p.getY(i)); }
  k.add(m.black, ring, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, 0], cast: false });
  for (const r of [1.025, 1.295]) k.add(s.iron, torus(r, 0.014, 96, 6), { rot: [Math.PI / 2, 0, 0], at: [0, 0.006, 0], cast: false });
  for (let i = 0; i < 88; i++) { const a = (i / 88) * Math.PI * 2; k.add(s.iron, box(0.27, 0.01, 0.017, 0), { at: [Math.cos(a) * 1.16, 0.008, Math.sin(a) * 1.16], rot: [0, -a, 0], cast: false }); }
  for (let i = 0; i < 8; i++) {
    const w = side(i), door = i % 2 === 1, hall = i === 4, open = door || hall;
    k.in(w.at, w.rot, () => {
      // the stone foot, with a gap for a door; a window's bars; the beam under the roof
      const runs: [number, number][] = open ? [[-half, -GAP - 0.08], [GAP + 0.08, half]] : [[-half, half]];
      for (const [a, b] of runs) {
        const len = b - a, mid = (a + b) / 2;
        k.box(s.limestone, [len, FOOT, 0.16], [mid, FOOT / 2, -0.03], { bevel: 0.004, cast: false }); k.add(s.limestone, strip(len, SKIRT), { at: [mid, 0, -0.05] }); k.add(s.limestone, strip(len, SILL), { at: [mid, FOOT + 0.012, 0] }); k.box(s.limestone, [len, 0.03, 0.15], [mid, FOOT, 0.01], { bevel: 0.004 });
        const n = open ? 1 : 4, step = len / n, y0 = FOOT + 0.02, y1 = EAVES - 0.12, arch = y1 - step / 2 - 0.02;
        for (let q = 0; q <= n; q++) if (open || (q > 0 && q < n)) k.box(s.paint, [0.03, y1 - y0, 0.045], [a + q * step + (open ? (q ? -0.015 : 0.015) : 0), (y0 + y1) / 2, 0], { bevel: 0.006 });
        for (const y of open ? [1.35] : [1.2, 1.82]) k.box(s.paint, [len, 0.022, 0.03], [mid, y, 0], { bevel: 0.004 });
        for (let q = 0; q < n; q++) {
          const c = a + (q + 0.5) * step, r = step / 2 - 0.012;
          k.add(s.paint, torus(r, 0.013, 22, 6, Math.PI), { at: [c, arch, 0], cast: false }); k.add(s.paint, torus(r * 0.36, 0.009, 20, 5), { at: [c, arch + r * 0.36, 0], cast: false });
          for (const sx of [-1, 1]) k.add(s.paint, torus(step * 0.085, 0.007, 14, 5), { at: [c + sx * (step / 2 - step * 0.1), y1 - step * 0.09, 0], cast: false });
        }
        const ys = open ? [y0, 1.35, y1] : [y0, 1.2, 1.82, y1];
        for (let q = 0; q < n; q++) for (let j = 0; j + 1 < ys.length; j++) {
          const x0 = a + q * step, x1 = x0 + step, f = (x: number, y: number): V3 => { const c = Math.cos(w.rot[1]), z = Math.sin(w.rot[1]); return [w.at[0] + x * c, y, w.at[2] - x * z]; };
          const id = i * 7 + q * 3 + j; panes.push({ a: f(x0, ys[j]), b: f(x1, ys[j]), c: f(x1, ys[j + 1]), d: f(x0, ys[j + 1]), broken: !hall && id % 11 === 4 ? 2 : id % 13 === 6 ? 3 : 9 });
        }
      }
      k.add(s.paint, strip(SIDE, EAVE), { at: [0, EAVES - 0.02, -0.02] }); k.box(s.paint, [SIDE, 0.16, 0.05], [0, EAVES - 0.05, -0.02], { bevel: 0.004 });
      // a comb of iron leaves along the gutter
      for (let q = 0; q < 13; q++) { const x = -half + ((q + 0.5) * SIDE) / 13; k.add(s.paint, cyl(0.011, 0.1, 6, 0.002), { at: [x, EAVES + 0.11, -0.05], cast: false }); k.add(s.paint, torus(0.034, 0.006, 12, 5), { at: [x, EAVES + 0.09, -0.05], cast: false }); }
    });
    // the column on the corner between this side and the next
    const ca = ang(i + 0.5), cx = Math.sin(ca) * (R - 0.045), cz = -Math.cos(ca) * (R - 0.045);
    k.in([cx, 0, cz], [0, -ca, 0], () => {
      k.lathe(s.limestone, [[0.17, 0], null, [0.17, 0.5], null, [0.15, 0.53], [0.15, 0.56], null, [0, 0.56]], [0, 0, 0], { seg: 8 });
      k.lathe(s.paint, [[0.085, 0.56], [0.09, 0.6], [0.075, 0.64], [0.06, 0.66], [0.052, 0.72], null, [0.045, 1.1], [0.043, 2.35], null, [0.062, 2.37], [0.062, 2.4], [0.046, 2.42], [0.048, 2.5], [0.085, 2.62], [0.1, 2.66], [0.1, 2.72], null, [0.05, 2.72]], [0, 0, 0], { seg: 20 });
      for (const y of [1.08, 1.7]) k.add(s.paint, torus(0.048, 0.011, 20, 8), { rot: [Math.PI / 2, 0, 0], at: [0, y, 0] });
      for (let q = 0; q < 8; q++) { const b = (q / 8) * Math.PI * 2; k.add(s.paint, tube([[Math.cos(b) * 0.05, 2.46, Math.sin(b) * 0.05], [Math.cos(b) * 0.085, 2.56, Math.sin(b) * 0.085], [Math.cos(b) * 0.115, 2.63, Math.sin(b) * 0.115], [Math.cos(b) * 0.1, 2.6, Math.sin(b) * 0.1]], 0.008, 10, 5), { cast: false }); }
      // brackets with a scroll, one along each side
      for (const t of [-1, 1]) k.in([0, 0, 0], [0, t * (Math.PI / 2 - Math.PI / 8), 0], () => {
        k.add(s.paint, tube([[0, 2.28, 0.05], [0, 2.5, 0.09], [0, 2.68, 0.24], [0, 2.75, 0.5]], 0.014, 18, 6)); const sp: V3[] = []; for (let q = 0; q <= 26; q++) { const b = q * 0.36, r = 0.085 * (1 - q / 30); sp.push([0, 2.64 + Math.sin(b) * r, 0.13 + Math.cos(b) * r]); } k.add(s.paint, tube(sp, 0.0075, 60, 5), { cast: false });
      });
    });
    // ribs, rings and bars of the roof, and its panes
    const rib: V3[] = []; for (let q = 0; q <= 10; q++) { const p = roofAt(i, 1, q / 10); rib.push(p); } k.add(s.paint, tube(rib, 0.032, 26, 8)); k.add(s.paint, tube(rib.map(([x, y, z]) => [x * 0.985, y - 0.055, z * 0.985] as V3), 0.012, 26, 5), { cast: false });
    for (const v of [0.36, 0.7]) k.add(s.paint, limbs(roofAt(i, 0, v), roofAt(i, 1, v), 0.017, 0.017, 6));
    for (const u of [0.25, 0.5, 0.75]) { const l: V3[] = []; for (let q = 0; q <= 8; q++) l.push(roofAt(i, u, q / 8)); k.add(s.paint, tube(l, 0.011, 18, 5)); }
    const vs = [0, 0.18, 0.36, 0.53, 0.7, 0.86, 1];
    for (let q = 0; q < 4; q++) for (let j = 0; j + 1 < vs.length; j++) { const id = i * 24 + q * 6 + j; panes.push({ a: roofAt(i, q / 4, vs[j]), b: roofAt(i, (q + 1) / 4, vs[j]), c: roofAt(i, (q + 1) / 4, vs[j + 1]), d: roofAt(i, q / 4, vs[j + 1]), up: 0.55 + j * 0.09, broken: (id * 7) % 31 === 3 ? 2 : (id * 11) % 37 === 5 ? 3 : 9 }); }
    // the little dome: a drum of small windows and a pointed hat
    const at = (q: number, r: number, y: number): V3 => { const b = ang(q); return [Math.sin(b) * r, y, -Math.cos(b) * r]; }, T = 5.02, hat = (v: number): P2 => [RING * (1 - v) ** 0.72, T + 0.72 * v ** 1.12];
    k.add(s.paint, limbs(at(i - 0.5, RING, RINGY), at(i + 0.5, RING, RINGY), 0.036, 0.036, 8)); k.add(s.paint, limbs(at(i - 0.5, RING, T), at(i + 0.5, RING, T), 0.026, 0.026, 8)); k.add(s.paint, limbs(at(i + 0.5, RING, RINGY), at(i + 0.5, RING, T), 0.02, 0.02, 8));
    // the gutter that runs round the top
    k.add(s.copper, limbs(at(i - 0.5, RING + 0.075, RINGY + 0.02), at(i + 0.5, RING + 0.075, RINGY + 0.02), 0.03, 0.03, 8));
    k.add(s.paint, limbs(at(i, RING * Math.cos(Math.PI / 8), RINGY), at(i, RING * Math.cos(Math.PI / 8), T), 0.01, 0.01, 6));
    const hr: V3[] = []; for (let q = 0; q <= 6; q++) { const [r, y] = hat(q / 6); hr.push(at(i + 0.5, Math.max(r, 0.02), y)); } k.add(s.paint, tube(hr, 0.017, 16, 6));
    panes.push({ a: at(i - 0.5, RING, RINGY), b: at(i + 0.5, RING, RINGY), c: at(i + 0.5, RING, T), d: at(i - 0.5, RING, T) });
    for (const [v0, v1] of [[0, 0.42], [0.42, 0.97]]) { const [r0, y0] = hat(v0), [r1, y1] = hat(v1); panes.push({ a: at(i - 0.5, r0, y0), b: at(i + 0.5, r0, y0), c: at(i + 0.5, r1, y1), d: at(i - 0.5, r1, y1), up: 0.8, top: i >= 2 && i <= 6 }); }
  }
  k.lathe(s.paint, [[0.035, 5.68], [0.06, 5.72], [0.06, 5.76], [0.03, 5.79], [0.025, 5.9], [0.045, 5.94], [0.02, 5.99], [0.008, 6.02], [0.007, 6.5], [0, 6.5]], [0, 0, 0], { seg: 18 });
  // the weathercock, a little to one side of north
  k.in([0, 6.3, 0], [0, 0.7, 0], () => {
    k.add(s.copper, limbs([-0.34, 0, 0], [0.36, 0, 0], 0.008, 0.008, 8)); k.add(s.copper, cyl(0.03, 0.07, 10, 0.001), { at: [0.39, 0, 0], rot: [0, 0, -Math.PI / 2] });
    const c = new THREE.Shape(); ([[-0.28, 0.02], [-0.3, 0.2], [-0.2, 0.28], [-0.14, 0.16], [-0.02, 0.11], [0.08, 0.17], [0.09, 0.27], [0.12, 0.31], [0.15, 0.27], [0.2, 0.25], [0.15, 0.22], [0.14, 0.1], [0.05, 0.02], [0.0, 0.0], [-0.1, 0.0]] as P2[]).forEach(([x, y], q) => (q ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    const g = new THREE.ExtrudeGeometry(c, { depth: 0.008, bevelEnabled: false }); k.add(s.copper, g, { at: [0, 0.01, -0.004] });
  });
  return { root: k.build(), panes };
}
