/** The round room itself: floor with the ring of stars, a wall that runs in a circle, windows, the door, and a roof on a hinge. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../../gfx/draw.ts';
import { LIGHTNING, TIME } from '../../gfx/fx.ts';
import { box, cyl, frame, Kit, limbs, rnd, slab, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { STARS } from '../../puzzles/watchers.ts';
import { CUPBOARD, CUT, DOOR, H, HOLE, hourAt, inward, PLAN, polar, PORTHOLE, POST, R, rad, RING, SHELF, TUBE, WINDOW } from './plan.ts';

/** a hole in the wall: how far to each side of its middle, and from where to where it is open there */
interface Gap { deg: number; half: number; lo: (u: number) => number; hi: (u: number) => number }
const round = (deg: number, y: number, r: number): Gap => ({ deg, half: r, lo: (u) => y - Math.sqrt(Math.max(0, r * r - u * u)), hi: (u) => y + Math.sqrt(Math.max(0, r * r - u * u)) });
const arch = (deg: number, w: number, h: number): Gap => ({ deg, half: w / 2, lo: () => -1, hi: (u) => h - w / 2 + Math.sqrt(Math.max(0, (w * w) / 4 - u * u)) });
const square = (deg: number, w: number, y0: number, y1: number): Gap => ({ deg, half: w / 2, lo: () => y0, hi: () => y1 });
const GAPS: Gap[] = [round(WINDOW.deg, WINDOW.y, WINDOW.r), round(PORTHOLE.deg, PORTHOLE.y, PORTHOLE.r), arch(HOLE.deg, HOLE.w, HOLE.h), square(CUPBOARD.deg, CUPBOARD.w, CUPBOARD.y - CUPBOARD.h / 2, CUPBOARD.y + CUPBOARD.h / 2), square(DOOR.deg, DOOR.w, -1, DOOR.h)];

function flat(pos: number[], nor: number[], uv: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
/** A stretch of the round wall from one angle to another (degrees, clockwise) with the gaps left out. `out` = it is seen from outside. */
function wall(a0: number, a1: number, y0: number, y1: number, r: number, out = false, gaps = GAPS): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], edges: number[] = [];
  for (let a = a0; a < a1; a += 3) edges.push(a);
  edges.push(a1);
  const mine = gaps.flatMap((g) => [g.deg, g.deg + 360].filter((d) => d > a0 && d < a1).map((d) => ({ ...g, deg: d, wide: (g.half / R) * 57.2958 })));
  for (const g of mine) for (let i = 0; i <= 24; i++) edges.push(g.deg - g.wide * Math.cos((i / 24) * Math.PI));
  edges.sort((a, b) => a - b);
  const put = (a: number, y: number) => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)), o = out ? 1 : -1; pos.push(s * r, y, -c * r); nor.push(s * o, 0, -c * o); uv.push(rad(a) * r, y); };
  for (let i = 0; i + 1 < edges.length; i++) {
    const a = edges[i], b = edges[i + 1];
    if (b - a < 1e-4) continue;
    const mid = (a + b) / 2, spans: [number, number, number, number][] = [];
    let la = y0, lb = y0;
    for (const g of mine.filter((q) => Math.abs(mid - q.deg) < q.wide).sort((p, q) => p.lo(0) - q.lo(0))) {
      const u = (x: number) => ((x - g.deg) / 57.2958) * R, cl = (v: number) => Math.max(y0, Math.min(y1, v));
      spans.push([la, lb, cl(g.lo(u(a))), cl(g.lo(u(b)))]); la = cl(g.hi(u(a))); lb = cl(g.hi(u(b)));
    }
    spans.push([la, lb, y1, y1]);
    for (const [p, q, s, t] of spans) {
      if (s - p < 1e-5 && t - q < 1e-5) continue;
      const v: [number, number][] = out ? [[b, q], [a, p], [a, s], [b, q], [a, s], [b, t]] : [[a, p], [b, q], [b, t], [a, p], [b, t], [a, s]];
      for (const [x, y] of v) put(x, y);
    }
  }
  return flat(pos, nor, uv);
}
/** a moulding along the wall; the profile is [out from the wall, height], from the bottom up */
function rail(a0: number, a1: number, prof: P2[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], n = Math.max(1, Math.round((a1 - a0) / 4));
  let run = 0;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [d0, h0] = prof[i], [d1, h1] = prof[i + 1], l = Math.hypot(d1 - d0, h1 - h0);
    if (l < 1e-7) continue;
    const no = (h1 - h0) / l, ny = -(d1 - d0) / l;
    const put = (a: number, d: number, y: number, w: number) => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)); pos.push(s * (R - d), y, -c * (R - d)); nor.push(-s * no, ny, c * no); uv.push(rad(a) * R, w + 0.31); };
    for (let k = 0; k < n; k++) { const a = a0 + ((a1 - a0) * k) / n, b = a0 + ((a1 - a0) * (k + 1)) / n; for (const [x, d, y, w] of [[a, d0, h0, run], [b, d0, h0, run], [b, d1, h1, run + l], [a, d0, h0, run], [b, d1, h1, run + l], [a, d1, h1, run + l]]) put(x, d, y, w); }
    run += l;
  }
  return flat(pos, nor, uv);
}
const SKIRT: P2[] = [[0.03, 0], [0.03, 0.14], [0.02, 0.16], [0.008, 0.18], [0, 0.18]];
const DADO: P2[] = [[0, 0.93], [0.02, 0.94], [0.036, 0.965], [0.036, 0.985], [0.024, 1.0], [0, 1.005]];
const TOP: P2[] = [[0, H - 0.2], [0.02, H - 0.19], [0.03, H - 0.15], [0.07, H - 0.1], [0.09, H - 0.04], [0.11, H - 0.03], [0.11, H], [-0.16, H]];
/** where the skirting and the dado run, leaving out the door and the hole */
function runs(a0: number, a1: number, gaps: Gap[]): [number, number][] {
  const l: [number, number][] = []; let a = a0;
  for (const g of gaps.flatMap((q) => [q.deg, q.deg + 360].map((d) => ({ d, w: ((q.half + 0.09) / R) * 57.2958 }))).filter((q) => q.d > a0 && q.d < a1).sort((p, q) => p.d - q.d)) { l.push([a, g.d - g.w]); a = g.d + g.w; }
  l.push([a, a1]);
  return l;
}
/** the wall between two angles, with panels below and stars on blue above */
function dress(k: Kit, m: Mats, blue: THREE.Material, a0: number, a1: number) {
  k.add(m.walnut, wall(a0, a1, 0, 0.96, R)); k.add(blue, wall(a0, a1, 0.96, H, R));
  for (const [a, b] of runs(a0, a1, [GAPS[2], GAPS[4]])) k.add(m.walnut, rail(a, b, SKIRT), { cast: false });
  for (const [a, b] of runs(a0, a1, [GAPS[3], GAPS[4]])) {
    k.add(m.walnut, rail(a, b, DADO), { cast: false });
    const n = Math.max(1, Math.round((b - a) / 11)), w = (b - a) / n;
    for (let i = 0; i < n; i++) { const c = a + w * (i + 0.5); if (Math.abs(((c - HOLE.deg + 540) % 360) - 180) < 9) continue; k.add(m.walnut, frame(rad(w) * R - 0.17, 0.52, [[0, 0.002], [0.006, 0.01], [0.014, 0.012], [0.02, 0.02], [0.03, 0.02], [0.036, 0.01], [0.04, 0]]), { at: polar(c, R - 0.012, 0.55), rot: inward(c), cast: false }); }
  }
  k.add(m.gold, rail(a0, a1, TOP), { cast: false });
}
/** a turned star with eight points */
export function star(r: number): THREE.Shape { const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, q = i % 2 ? r * 0.36 : i % 4 ? r * 0.66 : r; if (i) s.lineTo(Math.sin(a) * q, Math.cos(a) * q); else s.moveTo(0, q); } s.closePath(); return s; }

/** The moon over a black sea with rain in front of it, seen to the north. */
function storm(r: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */ `varying vec2 p; uniform float t, bolt, r;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
void main(){ vec2 q = p/r; float cl = fbm(q*vec2(1.5,2.4)+vec2(t*.03,0.)), c2 = fbm(q*vec2(4.,6.)+vec2(t*.06,3.));
  float moon = length(q-vec2(.18,.34)); vec3 c = mix(vec3(.008,.016,.03), vec3(.06,.1,.16), cl*c2*2.);
  float open = smoothstep(.66,.3,cl); c += vec3(.5,.66,.9)*exp(-moon*3.2)*(.3+.6*open); c += vec3(1.5,1.6,1.7)*smoothstep(.2,.17,moon)*(.35+.65*open);
  float sea = smoothstep(.02,-.02,q.y+.38); vec3 w = vec3(.005,.012,.02) + vec3(.4,.52,.66)*exp(-abs(q.x-.18)*4.)*pow(n(vec2(q.x*26., 12./(abs(q.y+.38)+.06)-t*1.4)),3.)*.9; c = mix(c, w, sea);
  float drop = smoothstep(.93,1.,n(vec2(q.x*40.+q.y*4., q.y*3.+t*7.)))*.1; vec2 g = q*9.; g.y += t*(.3+.5*h(vec2(floor(g.x),2.))); vec2 f = fract(g)-.5; float bead = smoothstep(.13,.02,length(f*vec2(1.,.8)))*step(.62,h(floor(g))); c += drop*vec3(.6,.7,.8) + bead*vec3(.09,.12,.15);
  c += vec3(.6,.7,1.)*bolt*(cl*.8+.1); gl_FragColor = vec4(c*1.5, 1.); }`,
    uniforms: { t: TIME, bolt: LIGHTNING, r: { value: r } },
  }));
  return m;
}
function porthole(k: Kit, m: Mats, deg: number, y: number, r: number) {
  k.in(polar(deg, R, y), inward(deg), () => {
    k.add(m.brass, torus(r + 0.02, 0.03, 48, 10), { at: [0, 0, 0.01], scale: [1, 1, 0.8] });
    k.add(m.walnut, torus(r + 0.075, 0.034, 48, 8), { at: [0, 0, 0.0], scale: [1, 1, 0.7] });
    // the reveal, and glazing bars in the shape of a star
    k.add(m.walnut, new THREE.CylinderGeometry(r, r, 0.13, 40, 1, true).rotateX(Math.PI / 2).scale(-1, 1, 1), { at: [0, 0, -0.06], cast: false });
    for (let i = 0; i < 4; i++) k.box(m.walnut, [r * 2, 0.018, 0.022], [0, 0, -0.07], { rot: [0, 0, (i * Math.PI) / 4], bevel: 0.004, cast: false });
    k.add(m.walnut, torus(r * 0.42, 0.011, 32, 6), { at: [0, 0, -0.07], cast: false });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(m.brass, cyl(0.011, 0.01, 10), { at: [Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02), 0.034], rot: [Math.PI / 2, 0, 0], cast: false }); }
  });
}

export function buildShell(m: Mats) {
  const blue = m.plaster.clone(); blue.color.setRGB(0.15, 0.38, 1.25); blue.userData.tile = m.plaster.userData.tile;
  const slate = m.plain(0x2e3238, 0.8);
  // ---- what the model shows as well
  const k = new Kit();
  { const g = new THREE.CircleGeometry(R + 0.02, 64), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 * R, u.getY(i) * 2 * R); k.add(m.floor, g, { rot: [-Math.PI / 2, 0, 0], cast: false }); }
  const [c0, c1] = CUT;
  dress(k, m, blue, c1, 360 + c0);
  // gold stars painted on the blue, thicker toward the top
  for (let i = 0; i < 90; i++) { const a = c1 + 4 + rnd() * (360 - (c1 - c0) - 8), y = 1.12 + Math.sqrt(rnd()) * 1.34, q = a % 360; if (Math.abs(((q - WINDOW.deg + 540) % 360) - 180) < 11 && Math.abs(y - WINDOW.y) < 0.6) continue; if (Math.abs(q - PORTHOLE.deg) < 8 && Math.abs(y - PORTHOLE.y) < 0.4) continue; k.add(m.gold, new THREE.ShapeGeometry(star(0.016 + rnd() * 0.022)), { at: polar(a, R - 0.006, y), rot: [0, inward(a)[1], 0], cast: false }); }
  // the ring
  for (const r of [RING.r - 0.31, RING.r + 0.31]) k.add(m.brass, new THREE.RingGeometry(r - 0.012, r + 0.012, 96), { at: [RING.x, 0.004, RING.z], rot: [-Math.PI / 2, 0, 0], cast: false });
  for (let h = 0; h < 12; h++) {
    const p = hourAt(h), rot: V3 = [-Math.PI / 2, 0, 0];
    if (STARS.includes(h)) {
      k.add(m.ebony, cyl(0.275, 0.006, 48, 0.275, 0.001), { at: [p[0], 0.003, p[2]], cast: false });
      k.add(m.brass, torus(0.275, 0.005, 48, 6), { at: [p[0], 0.005, p[2]], rot, cast: false });
      k.in([p[0], 0.007, p[2]], [0, -rad(h * 30), 0], () => k.add(m.brass, slab(star(0.235), 0.004, 0.001), { rot, cast: false }));
    } else k.add(m.brass, cyl(0.03, 0.006, 20, 0.03, 0.001), { at: [p[0], 0.003, p[2]], cast: false });
    if (h) for (const r of [RING.r - 0.31, RING.r + 0.31]) { const q = hourAt(h + 0.5, r); k.box(m.brass, [0.012, 0.004, 0.09], [q[0], 0.004, q[2]], { rot: [0, -rad(h * 30 + 15), 0], bevel: 0, cast: false }); }
  }
  // an arrow at twelve, toward the table
  { const p = hourAt(0, RING.r + 0.12); const s = new THREE.Shape(); s.moveTo(0, 0.12); s.lineTo(0.07, 0); s.lineTo(0, 0.03); s.lineTo(-0.07, 0); s.closePath(); k.add(m.brass, slab(s, 0.004, 0.001), { at: [p[0], 0.004, p[2]], rot: [-Math.PI / 2, 0, 0], cast: false }); }
  porthole(k, m, WINDOW.deg, WINDOW.y, WINDOW.r); porthole(k, m, PORTHOLE.deg, PORTHOLE.y, PORTHOLE.r);
  // the hole: gnawed wood round a dark way in
  k.in(polar(HOLE.deg, R, 0), inward(HOLE.deg), () => {
    const w = HOLE.w / 2, top = HOLE.h - w, N = 40, rim: V3[] = [];
    for (let i = 0; i <= N; i++) { const a = Math.PI - (i / N) * Math.PI, j = 0.012 * Math.sin(i * 2.7) + 0.008 * Math.sin(i * 5.1); rim.push([Math.cos(a) * (w + j), top + Math.sin(a) * (w + j), 0.0]); }
    const all: V3[] = [[-w, 0, 0], [-w - 0.008, top * 0.5, 0], ...rim, [w + 0.006, top * 0.5, 0], [w, 0, 0]];
    k.add(m.oak, tube(all, 0.026, 120, 7), { cast: false });
    for (let i = 0; i < 26; i++) { const p = all[2 + Math.floor((i / 26) * N)]; k.add(m.birch, limbs([p[0] * 0.97, p[1], 0.02], [p[0] * 0.88, top + (p[1] - top) * 0.88, 0.012], 0.012, 0.004, 5), { cast: false }); }
    const deep = m.plain(0x0c0806, 0.95), tun = new THREE.CylinderGeometry(w + 0.01, w * 0.8, 0.7, 24, 1, true, 0, Math.PI * 2).rotateX(Math.PI / 2).scale(-1, 1, 1);
    k.add(deep, tun, { at: [0, top, -0.35], cast: false }); k.box(deep, [HOLE.w + 0.02, 0.02, 0.7], [0, -0.012, -0.35], { cast: false }); k.box(deep, [HOLE.w + 0.1, HOLE.h + 0.1, 0.02], [0, HOLE.h / 2, -0.7], { cast: false });
    for (const s of [-1, 1]) k.box(deep, [0.02, top + 0.05, 0.7], [s * (w + 0.01), top / 2, -0.35], { cast: false });
  });
  // the cupboard behind the wardrobe: a niche with two shelves
  k.in(polar(CUPBOARD.deg, R, CUPBOARD.y), inward(CUPBOARD.deg), () => {
    const { w, h } = CUPBOARD, d = 0.34;
    k.box(m.oak, [w + 0.04, h + 0.04, 0.02], [0, 0, -d]); for (const s of [-1, 1]) k.box(m.oak, [0.02, h, d], [s * (w / 2 + 0.005), 0, -d / 2]);
    k.box(m.oak, [w, 0.02, d], [0, -h / 2 - 0.005, -d / 2]); k.box(m.oak, [w, 0.02, d], [0, h / 2 + 0.005, -d / 2]);
    k.add(m.walnut, frame(w, h, [[0, 0.03], [0.05, 0.03], [0.062, 0.02], [0.07, 0]]), { cast: false });
  });
  // the high shelf over the hole
  k.in(polar(SHELF.deg, R - 0.17, SHELF.y), inward(SHELF.deg), () => {
    k.box(m.walnut, [SHELF.w, 0.035, 0.3], [0, 0, 0.02], { bevel: 0.008 });
    for (const s of [-1, 1]) k.add(m.brass, tube([[s * 0.45, -0.02, 0.12], [s * 0.45, -0.05, 0.02], [s * 0.45, -0.24, -0.12]], 0.012, 20, 8));
    // toys: blocks, a ball, a drum, a horse on wheels
    const c = [m.plain(0x9a3428, 0.5), m.plain(0x2f5a78, 0.5), m.plain(0xc09a3a, 0.5), m.plain(0x4c6a3c, 0.5)];
    for (const [i, [x, y, r]] of ([[-0.5, 0.065, 0.2], [-0.4, 0.065, -0.3], [-0.46, 0.16, 0.5]] as V3[]).entries()) k.box(c[i], [0.092, 0.092, 0.092], [x, y, 0.02], { rot: [0, r, 0], bevel: 0.006 });
    k.add(c[0], new THREE.SphereGeometry(0.075, 24, 16), { at: [-0.23, 0.093, 0.04] }); k.add(c[2], torus(0.0755, 0.006, 32, 6), { at: [-0.23, 0.093, 0.04], rot: [1.2, 0.4, 0] });
    k.lathe(c[1], [[0, 0], [0.085, 0], null, [0.085, 0.12], null, [0, 0.12]], [0.47, 0.018, 0]); for (const y of [0.026, 0.13]) k.add(m.gold, torus(0.086, 0.007, 30, 6), { at: [0.47, y, 0], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.314; k.add(m.bone, limbs([0.47 + Math.cos(a) * 0.087, 0.03, Math.sin(a) * 0.087], [0.47 + Math.cos(b) * 0.087, 0.127, Math.sin(b) * 0.087], 0.002, 0.002, 4), { cast: false }); }
    k.in([0.23, 0.018, 0.02], [0, 0.5, 0], () => {
      k.box(m.oak, [0.2, 0.012, 0.07], [0, 0.04, 0]); for (const x of [-0.07, 0.07]) for (const z of [-0.042, 0.042]) k.add(c[0], cyl(0.024, 0.01, 18), { at: [x, 0.024, z], rot: [Math.PI / 2, 0, 0] });
      k.box(m.bone, [0.13, 0.05, 0.045], [0, 0.125, 0], { bevel: 0.02 }); for (const x of [-0.05, 0.05]) for (const z of [-0.013, 0.013]) k.box(m.bone, [0.014, 0.07, 0.013], [x, 0.076, z], { bevel: 0.004 });
      k.box(m.bone, [0.034, 0.08, 0.03], [0.068, 0.175, 0], { rot: [0, 0, -0.45], bevel: 0.01 }); k.box(m.bone, [0.062, 0.03, 0.026], [0.1, 0.205, 0], { rot: [0, 0, -0.35], bevel: 0.01 }); k.box(c[0], [0.02, 0.09, 0.012], [0.045, 0.18, 0], { rot: [0, 0, -0.45] }); k.add(c[0], limbs([-0.065, 0.14, 0], [-0.1, 0.08, 0], 0.01, 0.004, 6));
    });
  });
  // the plan of the house, framed
  k.in(polar(PLAN.deg, R - 0.03, PLAN.y), inward(PLAN.deg), () => { k.add(m.walnut, frame(0.8, 0.56, [[-0.004, 0.012], [0.01, 0.026], [0.035, 0.026], [0.045, 0.012], [0.05, 0]])); k.box(m.black, [0.8, 0.56, 0.006], [0, 0, 0], { cast: false }); });
  const room = k.build();
  { const p = card(planPicture(), 0.79, 0.55); p.position.set(...polar(PLAN.deg, R - 0.036, PLAN.y)); p.rotation.y = inward(PLAN.deg)[1]; p.translateZ(0.002); room.add(p); }
  for (const w of [WINDOW, PORTHOLE]) { const s = storm(w.r); s.position.set(...polar(w.deg, R + 0.11, w.y)); s.rotation.y = inward(w.deg)[1]; room.add(s); }

  // ---- the stretch of wall the model leaves out, with the door and the two tubes
  const q = new Kit();
  dress(q, m, blue, c0, c1);
  for (let i = 0; i < 40; i++) { const a = c0 + 3 + rnd() * (c1 - c0 - 6), y = 1.12 + Math.sqrt(rnd()) * 1.34; if (Math.abs(a - DOOR.deg) < 13 && y < 2.4) continue; q.add(m.gold, new THREE.ShapeGeometry(star(0.016 + rnd() * 0.022)), { at: polar(a, R - 0.006, y), rot: inward(a), cast: false }); }
  q.in(polar(DOOR.deg, R - 0.04, 0), inward(DOOR.deg), () => {
    const { w, h } = DOOR;
    q.add(m.walnut, frame(w, h * 2, [[0, 0.02], [0.01, 0.045], [0.03, 0.05], [0.05, 0.07], [0.09, 0.07], [0.105, 0.05], [0.12, 0]], true), { at: [0, 0, -0.02] });
    q.box(m.oak, [w, h, 0.05], [0, h / 2, -0.03]);
    for (const [y, t] of [[0.55, 0.72], [1.5, 0.92]]) { for (const s of [-1, 1]) { q.add(m.oak, frame(0.3, t, [[0, 0.004], [0.01, 0.014], [0.02, 0.016], [0.034, 0.004], [0.036, 0]]), { at: [s * 0.21, y, -0.005], cast: false }); q.box(m.oak, [0.26, t - 0.05, 0.02], [s * 0.21, y, -0.004], { bevel: 0.008 }); } }
    q.add(m.brass, cyl(0.034, 0.012, 24), { at: [0.4, 1.03, 0.0], rot: [Math.PI / 2, 0, 0] }); q.lathe(m.brass, [[0, 0], [0.012, 0], [0.011, 0.025], [0.026, 0.04], [0.031, 0.056], [0.022, 0.072], [0, 0.076]], [0.4, 1.03, 0.002], { rot: [Math.PI / 2, 0, 0], seg: 24 });
  });
  // the speaking tube
  q.in(polar(TUBE.deg, R, TUBE.y), inward(TUBE.deg), () => {
    q.box(m.walnut, [0.2, 0.34, 0.03], [0, 0, 0.012], { bevel: 0.01 }); q.add(m.brass, tube([[0, 0.9, 0.05], [0, 0.3, 0.05], [0, 0.12, 0.055], [0, 0.03, 0.085], [0, 0.0, 0.13]], 0.019, 40, 12));
    q.lathe(m.brass, [[0.019, 0], [0.024, 0.012], [0.05, 0.05], [0.062, 0.062], null, [0.058, 0.064], [0.045, 0.05], [0.018, 0.012]], [0, 0, 0.125], { rot: [Math.PI / 2 - 0.15, 0, 0], seg: 32 }); for (const y of [0.2, 0.7]) q.add(m.brass, torus(0.024, 0.006, 24, 6), { at: [0, y, 0.05], rot: [Math.PI / 2, 0, 0] });
    q.box(m.brass, [0.12, 0.035, 0.004], [0, -0.13, 0.03], { bevel: 0.001 });
  });
  // the firm's pneumatic post: a glass pipe with a brass basket under it
  q.in(polar(POST.deg, R, POST.y), inward(POST.deg), () => {
    q.box(m.walnut, [0.26, 0.62, 0.03], [0, 0, 0.012], { bevel: 0.01 }); q.add(m.glass, new THREE.CylinderGeometry(0.05, 0.05, 1.15, 24, 1, true), { at: [0, 0.78, 0.1], cast: false });
    for (const y of [0.22, 0.75, 1.28]) q.add(m.brass, torus(0.053, 0.009, 28, 8), { at: [0, y, 0.1], rot: [Math.PI / 2, 0, 0] });
    q.lathe(m.brass, [[0.05, 0], [0.056, 0.01], [0.058, 0.05], [0.052, 0.06]], [0, 0.17, 0.1]);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; q.add(m.brass, tube([[Math.cos(a) * 0.075, 0.02, 0.1 + Math.sin(a) * 0.075], [Math.cos(a) * 0.07, -0.12, 0.1 + Math.sin(a) * 0.07], [Math.cos(a) * 0.02, -0.19, 0.1 + Math.sin(a) * 0.02]], 0.0035, 16, 5)); }
    for (const [y, r] of [[0.02, 0.075], [-0.07, 0.0735]]) q.add(m.brass, torus(r, 0.0045, 32, 6), { at: [0, y, 0.1], rot: [Math.PI / 2, 0, 0] });
    q.add(m.brass, cyl(0.022, 0.012, 18), { at: [0, -0.19, 0.1] });
  });
  const front = q.build();
  { const p = card(canvasTexture(256, 72, (x, w, h) => { x.fillStyle = '#c9a050'; x.fillRect(0, 0, w, h); write(x, ['The Butler'], w / 2, h / 2 + 2, 42, { font: FELL, color: '#2a1a0a' }); }), 0.115, 0.032, { metal: 0.4, rough: 0.5 }); p.position.set(...polar(TUBE.deg, R - 0.034, TUBE.y - 0.13)); p.rotation.y = inward(TUBE.deg)[1]; front.add(p); }

  // ---- the roof, on a hinge to the north
  const f = new Kit(), rise = 1.25, RO = R + 0.1;
  { const g = new THREE.ConeGeometry(RO, rise, 48, 1, true).scale(-1, 1, 1), n = g.toNonIndexed(), u = n.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 3.4, u.getX(i) * 20.7); n.computeVertexNormals(); f.add(m.oak, n, { at: [0, rise / 2, 0], cast: false }); }
  f.add(slate, new THREE.ConeGeometry(RO + 0.08, rise + 0.06, 24, 1, true), { at: [0, rise / 2 + 0.06, 0], cast: false });
  for (let i = 0; i < 12; i++) { const a = i * 30 + 15; f.add(m.walnut, limbs(polar(a, RO - 0.08, 0.04), polar(a, 0.2, rise - 0.12), 0.06, 0.045, 6), { cast: false }); }
  f.add(m.walnut, torus(RO - 0.06, 0.07, 64, 6), { rot: [Math.PI / 2, 0, 0], cast: false }); f.add(m.walnut, torus(1.75, 0.045, 48, 6), { at: [0, rise * 0.45, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  f.add(m.brass, cyl(0.24, 0.06, 32), { at: [0, rise - 0.12, 0], cast: false }); f.add(m.brass, cyl(0.07, 0.2, 20), { at: [0, rise - 0.22, 0], cast: false });
  const roof = new THREE.Group(), lid = f.build(); lid.position.set(0, 0, RO); roof.add(lid); roof.position.set(0, H + 0.01, -RO);

  // ---- the model's outer skin
  const o = new Kit(), skin = wall(c1, 360 + c0, -0.12, H, R + 0.15, true, []);
  o.add(m.plain(0x8c8474, 0.85), skin); o.add(slate, new THREE.RingGeometry(R, R + 0.17, 64), { at: [0, -0.12, 0], rot: [Math.PI / 2, 0, 0], cast: false }); o.add(m.oak, cyl(R + 0.16, 0.1, 64), { at: [0, -0.06, 0] });
  for (const a of [c0, c1]) o.box(m.walnut, [0.16, H + 0.02, 0.05], polar(a, R + 0.07, H / 2), { rot: [0, -rad(a) + Math.PI / 2, 0], bevel: 0.01 });
  // the shutter that closes the open side of the little attic, and runs round to the back
  const sh = new Kit(), RS = R + 0.2, paneMat = new THREE.MeshStandardMaterial({ color: 0x100c08, emissive: 0xffa848, emissiveIntensity: 0.55, roughness: 0.4 });
  sh.add(m.plain(0x8c8474, 0.85), wall(c0 - 2, c1 + 2, -0.1, H, RS, true, []));
  for (const y of [0.0, 1.05, H - 0.1]) sh.add(m.birch, tube(Array.from({ length: 25 }, (_, i) => polar(c0 - 2 + ((c1 - c0 + 4) * i) / 24, RS + 0.01, y)), 0.05, 72, 6), { cast: false });
  for (let i = 0; i < 5; i++) { const a = 180 + (i - 2) * 24; sh.in(polar(a, RS + 0.02, 1.78), [0, Math.PI - rad(a), 0], () => { sh.add(paneMat, new THREE.CircleGeometry(0.34, 28), { cast: false }); sh.add(m.birch, torus(0.36, 0.05, 36, 6), { cast: false }); sh.box(m.birch, [0.68, 0.05, 0.04], [0, 0, 0.01], { bevel: 0, cast: false }); sh.box(m.birch, [0.05, 0.68, 0.04], [0, 0, 0.01], { bevel: 0, cast: false }); }); }
  return { room, front, roof, skin: o.build(), shut: sh.build() };
}

/** The house in section, as the model shows it. */
function planPicture() {
  return canvasTexture(1024, 713, (x, w, h) => {
    x.fillStyle = '#1d3b5c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${150 + Math.random() * 80},${180 + Math.random() * 60},220,${Math.random() * 0.05})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    x.strokeStyle = 'rgba(214,230,244,.16)'; x.lineWidth = 1; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 26, 0); x.lineTo(i * 26, h); x.moveTo(0, i * 26); x.lineTo(w, i * 26); x.stroke(); }
    x.strokeStyle = '#dbe8f2'; x.lineWidth = 4; const r = (a: number, b: number, c: number, d: number) => x.strokeRect(a, b, c, d);
    r(172, 296, 250, 132); r(422, 296, 150, 132); r(572, 296, 250, 132); r(330, 440, 336, 122); r(322, 160, 350, 124);
    x.beginPath(); x.moveTo(300, 160); x.lineTo(497, 84); x.lineTo(694, 160); x.closePath(); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(90, 578); x.lineTo(934, 578); x.stroke();
    x.lineWidth = 3; r(452, 230, 90, 40); r(476, 206, 42, 24);
    write(x, ['Receiving'], 297, 366, 34, { color: '#dbe8f2', italic: true }); write(x, ['Hall'], 497, 366, 34, { color: '#dbe8f2', italic: true }); write(x, ['Conservatory'], 697, 366, 34, { color: '#dbe8f2', italic: true }); write(x, ['Kitchen'], 497, 504, 34, { color: '#dbe8f2', italic: true });
    write(x, ['This room'], 392, 214, 26, { color: '#dbe8f2', italic: true });
    write(x, ['THE HOUSE'], 160, 70, 44, { color: '#dbe8f2', font: FELL }); write(x, ['One inch to the foot'], 160, 112, 28, { color: '#dbe8f2', italic: true });
    x.save(); x.translate(806, 634); x.rotate(-0.05); write(x, ['See also: Inch,', 'who is not to scale.'], 0, 0, 34, { color: '#f0e2a0', italic: true }); x.restore();
  });
}
void paperGround; void box;
