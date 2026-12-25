/** Floor with its drain, tiled walls, the vault, the stairs down from the hall, the round window under the sea, and the ship's lamps. */
import * as THREE from 'three';
import { canvasTexture, card, write } from '../../gfx/draw.ts';
import { halo, TIME } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, lathe, limbs, piece, prof, slab, strip, torus, tube, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { paneModel } from '../../things/pane.ts';
import { D, DRAIN, FT, LARDER, SHAFT, SPRING, STAIRS, vault, W, WALLS, WINDOW } from './plan.ts';
import type { Stuff } from './stuff.ts';
import { SEA } from './water.ts';

type Hole = [x0: number, x1: number, y0: number, y1: number];
function plane(k: Kit, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z = 0) {
  if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4) return;
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0), u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, x0 + u.getX(i) * (x1 - x0), y0 + u.getY(i) * (y1 - y0));
  k.add(m, g, { at: [(x0 + x1) / 2, (y0 + y1) / 2, z] });
}
export function holed(k: Kit, m: THREE.Material, r: Hole, holes: Hole[], z = 0) {
  const xs = [...new Set([r[0], r[1], ...holes.flatMap((h) => [h[0], h[1]])])].filter((x) => x >= r[0] && x <= r[1]).sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    let y = r[2];
    for (const h of holes.filter((q) => q[0] < xs[i + 1] - 1e-6 && q[1] > xs[i] + 1e-6).sort((p, q) => p[2] - q[2])) { if (h[2] > y) plane(k, m, xs[i], xs[i + 1], y, Math.min(h[2], r[3]), z); y = Math.max(y, h[3]); }
    if (y < r[3]) plane(k, m, xs[i], xs[i + 1], y, r[3], z);
  }
}
const LEDGE: P2[] = [[-0.03, 0], [-0.026, 0.016], [-0.012, 0.026], [0.012, 0.026], [0.024, 0.014], [0.028, 0]];
const SKIRT: P2[] = [[0, 0.02], [0.11, 0.02], [0.125, 0.012], [0.13, 0]];

export function buildShell(m: Mats, t: Stuff) {
  const root = new THREE.Group(), k = new Kit();
  // the floor, laid on its back, with a hole for the drain
  const { x: dx, z: dz, s: ds, deep: deep_ } = DRAIN;
  k.in([0, 0, 0], [-Math.PI / 2, 0, 0], () => holed(k, t.flags, [-W / 2, W / 2, -D / 2, D / 2], [[dx - ds / 2, dx + ds / 2, -dz - ds / 2, -dz + ds / 2]]));
  for (const [ax, az, ry] of [[0, -ds / 2, 0], [0, ds / 2, Math.PI], [-ds / 2, 0, Math.PI / 2], [ds / 2, 0, -Math.PI / 2]]) k.in([dx + ax, 0, dz + az], [0, ry, 0], () => plane(k, t.flags, -ds / 2, ds / 2, -deep_, 0));
  k.in([dx, -deep_, dz], [-Math.PI / 2, 0, 0], () => plane(k, t.flags, -ds / 2, ds / 2, -ds / 2, ds / 2));
  k.box(m.iron, [ds + 0.05, 0.012, 0.03], [dx, 0.005, dz - ds / 2 - 0.01]); k.box(m.iron, [ds + 0.05, 0.012, 0.03], [dx, 0.005, dz + ds / 2 + 0.01]); k.box(m.iron, [0.03, 0.012, ds], [dx - ds / 2 - 0.01, 0.005, dz]); k.box(m.iron, [0.03, 0.012, ds], [dx + ds / 2 + 0.01, 0.005, dz]);

  const holes: Record<string, Hole[]> = {
    n: [[LARDER.x - LARDER.w / 2, LARDER.x + LARDER.w / 2, LARDER.y - LARDER.h / 2, LARDER.y + LARDER.h / 2]], e: [],
    s: [[-STAIRS.x - STAIRS.w / 2, -STAIRS.x + STAIRS.w / 2, 0, STAIRS.h]],
    w: [[-WINDOW.z - WINDOW.r, -WINDOW.z + WINDOW.r, WINDOW.y - WINDOW.r, WINDOW.y + WINDOW.r], [-SHAFT.z - SHAFT.w / 2, -SHAFT.z + SHAFT.w / 2, 0, SHAFT.top]],
  };
  const BAND = 1.5;
  for (const [name, wall] of Object.entries(WALLS)) {
    const L = wall.len / 2, hs = holes[name];
    k.in(wall.at, wall.rot, () => {
      holed(k, t.tile, [-L, L, 0.13, BAND - 0.075], hs); holed(k, t.green, [-L, L, BAND - 0.075, BAND + 0.075], hs); holed(k, t.tile, [-L, L, BAND + 0.075, 2.36], hs);
      holed(k, t.green, [-L, L, 0, 0.13], hs, 0.001);
      holed(k, t.lime, [-L, L, 2.36, SPRING], hs);
      const cuts = hs.filter((h) => h[2] < 0.1).sort((a, b) => a[0] - b[0]); const runs: [number, number][] = []; let x = -L;
      for (const c of cuts) { runs.push([x, c[0]]); x = c[1]; } runs.push([x, L]);
      for (const [a, b] of runs) k.add(t.green, strip(b - a, SKIRT), { at: [(a + b) / 2, 0, 0], cast: false });
      k.add(m.stone, strip(wall.len, LEDGE), { at: [0, 2.38, 0], cast: false });
    });
  }
  // the vault: a flat arch from north to south, with three ribs, and its two ends
  const N = 26, pos: number[] = [], uv: number[] = [], nor: number[] = [];
  let run = 0;
  const pt = (i: number): P2 => { const a = Math.PI - (i / N) * Math.PI; return [Math.cos(a) * D / 2, vault(Math.cos(a) * D / 2)]; };
  for (let i = 0; i < N; i++) {
    const [z0, y0] = pt(i), [z1, y1] = pt(i + 1), l = Math.hypot(z1 - z0, y1 - y0), nz = (y1 - y0) / l, ny = -(z1 - z0) / l;
    for (const [x, y, z, a, b] of [[-W / 2, y0, z0, 0, run], [W / 2, y1, z1, W, run + l], [W / 2, y0, z0, W, run], [-W / 2, y0, z0, 0, run], [-W / 2, y1, z1, 0, run + l], [W / 2, y1, z1, W, run + l]]) { pos.push(x, y, z); uv.push(a, b); nor.push(0, ny, nz); }
    run += l;
  }
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); vg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  { const p = vg.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Q = new THREE.Vector3(); for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); Q.fromBufferAttribute(vg.attributes.normal, i); if (B.clone().sub(A).cross(C.clone().sub(A)).dot(Q) < 0) for (const at of [vg.attributes.position, vg.attributes.uv]) for (let c = 0; c < at.itemSize; c++) { const v = at.getComponent(i + 1, c); at.setComponent(i + 1, c, at.getComponent(i + 2, c)); at.setComponent(i + 2, c, v); } } }
  k.add(t.lime, vg, { cast: false });
  for (const x of [-1.8, 0, 1.8]) for (let i = 0; i < N; i += 2) { const [z0, y0] = pt(i), [z1, y1] = pt(i + 2), l = Math.hypot(z1 - z0, y1 - y0); k.add(m.stone, box(0.2, 0.1, l + 0.015, 0.006, 'z'), { at: [x, (y0 + y1) / 2 - 0.02, (z0 + z1) / 2], rot: [-Math.atan2(y1 - y0, z1 - z0), 0, 0], cast: false }); }
  for (const x of [-1.8, 0, 1.8]) for (const s of [-1, 1]) k.add(m.stone, slab((() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(0.14, 0); q.lineTo(0.14, -0.05); q.quadraticCurveTo(0.03, -0.1, 0, -0.24); q.closePath(); return q; })(), 0.22, 0.004), { at: [x + (s < 0 ? 0.11 : -0.11), SPRING + 0.03, s * D / 2], rot: [0, s < 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
  for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(-D / 2, SPRING); for (let i = 1; i < 24; i++) { const z = -D / 2 + (i / 24) * D; q.lineTo(z, vault(z)); } q.lineTo(D / 2, SPRING); q.closePath(); const g = new THREE.ShapeGeometry(q); k.add(t.lime, g, { at: [s * W / 2, 0, 0], rot: [0, -s * Math.PI / 2, 0], cast: false }); }

  // the stairs up to the hall
  k.in([STAIRS.x, 0, D / 2], [0, Math.PI, 0], () => {
    const w = STAIRS.w, n = 13, rise = 0.196, go = 0.24;
    for (let i = 0; i < n; i++) k.box(m.stone, [w, rise * (i + 1), go + 0.02], [0, (rise * (i + 1)) / 2, -0.2 - i * go], { bevel: 0.008, grain: 'x' });
    for (const s of [-1, 1]) k.in([s * w / 2, 0, 0], [0, -s * Math.PI / 2, 0], () => plane(k, t.lime, s < 0 ? 0 : -4.4, s < 0 ? 4.4 : 0, 0, 5));
    // a sloping ceiling, and the door at the top
    k.add(t.lime, new THREE.PlaneGeometry(w, 5.2), { at: [0, 2.2 + 1.55, -2.0], rot: [Math.PI / 2 + 0.66, 0, 0], cast: false });
    plane(k, t.lime, -w / 2, w / 2, 2.4, 5, -3.5);
    k.box(m.stone, [w, 0.1, 0.5], [0, n * rise - 0.05, -3.4], { bevel: 0 });
    k.box(m.oak, [0.86, 1.95, 0.05], [0, n * rise + 0.975, -3.46], { grain: 'y' });
    for (const y of [0.35, 1.55]) k.box(m.iron, [0.7, 0.05, 0.012], [-0.06, n * rise + y, -3.43]);
    k.add(m.iron, torus(0.05, 0.008, 24, 8), { at: [0.3, n * rise + 0.95, -3.42] });
    // the arch round the opening
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(m.stone, [i % 2 ? 0.17 : 0.23, 0.36, 0.06], [s * (w / 2 + (i % 2 ? 0.085 : 0.115)), 0.18 + i * 0.365, 0.012], { bevel: 0.01 });
    for (let i = 0; i < 7; i++) k.box(m.stone, [(w + 0.44) / 7 - 0.006, i === 3 ? 0.34 : 0.27, i === 3 ? 0.1 : 0.06], [-(w + 0.44) / 2 + (i + 0.5) * (w + 0.44) / 7, 1.96 + (i === 3 ? 0.155 : 0.12), 0.012], { bevel: 0.01 });
    k.add(m.iron, tube([[w / 2 - 0.05, 0.9, -0.1], [w / 2 - 0.05, 0.98, -0.25], [w / 2 - 0.05, 3.1, -2.9]], 0.014, 30, 8));
  });
  const above = halo([STAIRS.x, 3.8, D / 2 + 3.0], 1.6, 0xffc070, 0.12); root.add(above);

  // the round window
  const win = new THREE.Group(); win.position.set(-W / 2, WINDOW.y, WINDOW.z); win.rotation.y = Math.PI / 2;
  const b = new Kit(), R = WINDOW.r;
  { const q = new THREE.Shape(); q.moveTo(-R, -R); q.lineTo(R, -R); q.lineTo(R, R); q.lineTo(-R, R); q.closePath(); const h = new THREE.Path(); h.absarc(0, 0, R - 0.06, 0, Math.PI * 2, true); q.holes.push(h); const g = new THREE.ShapeGeometry(q, 40), uvs = g.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i), uvs.getY(i) + WINDOW.y); b.add(t.tile, g, {}); }
  b.lathe(m.brass, [[R + 0.05, -0.01], [R + 0.05, 0.02], [R + 0.03, 0.045], [R - 0.02, 0.055], [R - 0.06, 0.05], [R - 0.075, 0.03], null, [R - 0.075, -0.12]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 72 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; b.add(m.oldbrass, cyl(0.015, 0.02, 6), { at: [Math.cos(a) * (R - 0.012), Math.sin(a) * (R - 0.012), 0.056], rot: [Math.PI / 2, a, 0] }); }
  for (const s of [-1, 1]) b.add(m.brass, limbs([s * 0.18, -Math.sqrt((R - 0.07) ** 2 - 0.0324), 0.0], [s * 0.18, Math.sqrt((R - 0.07) ** 2 - 0.0324), 0.0], 0.013), {});
  win.add(b.build());
  const pane = new THREE.Mesh(new THREE.CircleGeometry(R - 0.07, 64), deep()); pane.position.z = -0.06; win.add(pane);
  root.add(win);

  // lamps in brass cages
  const lamps: THREE.MeshStandardMaterial[] = [], glows: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  const lamp = (x: number, y: number, z: number, hang: number) => {
    const q = new Kit(), mat = new THREE.MeshStandardMaterial({ color: 0x3a2a14, emissive: 0xffb45c, emissiveIntensity: 3.2, roughness: 0.5 });
    q.lathe(m.brass, [[0.012, 0.16], [0.03, 0.15], [0.075, 0.105], [0.082, 0.09], null, [0.082, 0.078], [0.06, 0.078]], [0, 0, 0]); q.lathe(m.brass, [[0, -0.115], [0.03, -0.112], [0.05, -0.095], [0.05, -0.088], [0, -0.088]], [0, 0, 0]);
    q.lathe(m.glass, [[0.045, -0.09], [0.066, -0.05], [0.07, 0.03], [0.06, 0.08]], [0, 0, 0], { cast: false });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); q.add(m.oldbrass, tube([[c * 0.048, -0.095, s * 0.048], [c * 0.078, -0.045, s * 0.078], [c * 0.083, 0.03, s * 0.083], [c * 0.074, 0.085, s * 0.074]], 0.004, 14, 6), { cast: false }); }
    q.add(m.oldbrass, torus(0.083, 0.004, 40, 6), { rot: [Math.PI / 2, 0, 0], cast: false });
    if (hang) q.add(m.iron, cyl(0.007, hang, 8), { at: [0, 0.15 + hang / 2, 0], cast: false });
    else q.add(m.brass, tube([[0, 0.15, 0], [0, 0.21, 0.02], [0, 0.22, 0.1], [0, 0.17, 0.16]], 0.011, 20, 8));
    const g = new THREE.Group(); g.position.set(x, y, z); g.add(q.build(), piece(mat, lathe(prof([[0, -0.05], [0.022, -0.045], [0.03, -0.01], [0.022, 0.035], [0, 0.05]]), 16), { cast: false }));
    const h = halo([0, 0, 0], 0.9, 0xffa850, 0.16); g.add(h); lamps.push(mat); glows.push(h); root.add(g); return g;
  };
  lamp(0.5, 2.74, -0.72, 0.55);
  const wl = lamp(1.84, 2.26, -D / 2 + 0.17, 0); wl.rotation.y = Math.PI;
  lamp(-1.35, 2.06, D / 2 - 0.17, 0);

  // the grate, and what lies under it
  const grate = new THREE.Group(); grate.position.set(dx, 0, dz - ds / 2);
  const g = new Kit(); g.box(m.iron, [ds - 0.01, 0.016, 0.03], [0, 0, 0.017]); g.box(m.iron, [ds - 0.01, 0.016, 0.03], [0, 0, ds - 0.017]);
  for (let i = 0; i < 9; i++) g.box(m.iron, [0.018, 0.014, ds - 0.03], [-ds / 2 + 0.025 + (i * (ds - 0.05)) / 8, 0, ds / 2]);
  g.box(m.iron, [ds - 0.02, 0.01, 0.014], [0, -0.006, ds / 2]); g.add(m.iron, torus(0.032, 0.005, 24, 6), { at: [0, 0.013, ds - 0.1], rot: [1.25, 0, 0] });
  grate.add(g.build()); root.add(grate);
  const glass = paneModel(m, 0x5fa39a, 0x0c3a3c); glass.position.set(dx + 0.03, -deep_ + 0.045, dz - 0.09); glass.rotation.set(-Math.PI / 2 + 0.22, 0, 0.5); glass.scale.setScalar(2.1); root.add(glass);
  const sand = new Kit(); sand.add(m.plain(0x8a7a58, 0.95), ball(0.2, 20), { at: [dx, -deep_ - 0.01, dz], scale: [1.35, 0.14, 1.3] }); for (let i = 0; i < 7; i++) sand.add(m.plain(0xb8ab90, 0.7), ball(0.012, 8), { at: [dx - 0.18 + i * 0.055, -deep_ + 0.018, dz + 0.12 * Math.sin(i * 2.2)], scale: [1.4, 0.5, 1] }); root.add(sand.build());

  // tide marks on the wall beside the window, a foot at a time
  const marks = card(canvasTexture(128, 1024, (x, w, h) => { x.fillStyle = '#b99a58'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1a0c'; for (let i = 0; i <= 80; i++) { const y = h - (i / 80) * h; x.fillRect(w - (i % 10 ? 26 : 60), y - 2, i % 10 ? 26 : 60, i % 10 ? 3 : 5); } for (let i = 1; i <= 8; i++) write(x, [String(i)], 36, h - (i / 8) * h + (i === 8 ? 34 : 0), 58, { color: '#2a1a0c' }); }), 0.1, FT * 8, { rough: 0.4, metal: 0.6 });
  marks.position.set(-W / 2 + 0.012, FT * 4, -0.62); marks.rotation.y = Math.PI / 2; root.add(marks);
  root.add(k.build());
  return { root, grate, glass, lamps, glows, pane };
}

/** The sea outside: green distance, weed that leans with the swell, fish that pass, and now and then something large. */
function deep() {
  return new THREE.ShaderMaterial({
    uniforms: { t: TIME, sun: SEA.sun },
    vertexShader: `varying vec3 w; varying vec2 l; void main(){ l = position.xy; vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: /* glsl */ `varying vec3 w; varying vec2 l; uniform float t, sun;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fish(vec2 p, float s, float wag){ p /= s; p.y += sin(p.x*3.+wag)*.05*(1.-p.x); float b = length(p*vec2(1.,2.5+p.x*.6))-.5; vec2 q = p-vec2(-.62,0.); float tail = max(abs(q.y)-.30*clamp(-q.x*2.6+.18,0.,1.), abs(q.x)-.2); return min(b, tail); }
void main(){ vec3 d = normalize(w-cameraPosition); vec2 s = vec2(-d.z, d.y)/max(-d.x,.15);
  float up = clamp(s.y*.8+.5,0.,1.); vec3 c = mix(vec3(.004,.026,.034), vec3(.05,.26,.25), up*up)*(.75+.5*n(s*1.5+t*.04));
  float ray = n(vec2(s.x*3.2+s.y*1.1+t*.06, t*.09))*n(vec2(s.x*7.+s.y*2.2-t*.05, 3.)); c += vec3(.10,.30,.26)*ray*up*1.1;
  // weed, near and far
  for(int i=0;i<3;i++){ float f = float(i), z = 1.7-f*.45; vec2 q = s*z+vec2(f*3.7,.12*f); float sw = sin(t*.5+q.y*2.+f)*.10*(q.y+1.1); float x = q.x*4.5+sw*4.5; float id = floor(x); float hgt = -.95+1.15*h(vec2(id,f))+.0; float wd = .5-abs(fract(x)-.5+.12*sin(q.y*14.+id*3.)); float a = step(.42,h(vec2(id,f+9.)))*smoothstep(.30,.36,wd)*smoothstep(hgt+.02,hgt-.05,q.y); c = mix(c, vec3(.004,.03,.026)*(1.+f*1.5)+vec3(.0,.03,.03)*f, a*.92); }
  // a shoal
  for(int i=0;i<7;i++){ float f = float(i); float sp = .05+.012*f; vec2 p = s - vec2(mod(t*sp + f*.41, 3.4)-1.7, .18+.13*sin(f*2.4)+.05*sin(t*.4+f)); float k = fish(p, .07+.012*mod(f,3.), t*7.+f); c = mix(c, vec3(.02,.09,.09)+vec3(.10,.22,.20)*smoothstep(.0,-.3,k)*smoothstep(-.05,.05,p.y), smoothstep(.06,-.04,k)*.9); }
  // the large one
  { float T = mod(t+24., 88.); vec2 p = s - vec2(3.6-T*.17, .05+.08*sin(t*.2)); p.x = -p.x; float k = fish(p, 1.15, t*1.1); vec3 b = vec3(.006,.035,.04); vec2 e = p-vec2(.38,.05); float ring = length(e); b = mix(b, vec3(.05,.11,.10), smoothstep(.055,.045,ring)); b = mix(b, vec3(.0), smoothstep(.028,.022,ring)); b += vec3(.35,.5,.45)*smoothstep(.010,.004,length(e-vec2(.01,.012))); c = mix(c, b, smoothstep(.03,-.03,k)*.95); }
  for(int i=0;i<3;i++){ float f = float(i); vec2 q = s*(9.+f*7.)+vec2(t*.12+f*4.,-t*.05); vec2 id = floor(q); vec2 g = fract(q)-.5-(vec2(h(id),h(id+3.))-.5)*.7; c += vec3(.14,.28,.25)*smoothstep(.05,.0,length(g))*step(.7,h(id+7.)); }
  float r = length(l)/.53; c *= 1.-.45*pow(r,4.); c += vec3(.02,.035,.035)*smoothstep(.55,1.,n(l*9.+2.))*.3;
  gl_FragColor = vec4(c*(.55+1.15*sun), 1.); }`,
  });
}
