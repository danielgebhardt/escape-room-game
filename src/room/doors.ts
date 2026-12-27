/** The inner door with the hall behind it, the front door, the speaking tube, and what stands about by the entrance. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../gfx/draw.ts';
import { Flame, halo, TIME } from '../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, piece, slab, strip, torus, tube, type P2, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { carve, egg, limb, melt, mirror, sculpt, slabbox, type Sdf } from '../gfx/sculpt.ts';
import { DOOR, FRONT, WALLS } from './plan.ts';

const RAISED: P2[] = [[0, 0.004], [0.01, 0.018], [0.022, 0.02], [0.03, 0.008], [0.04, 0.008], [0.046, 0]];

/** the knob that the Receptionist keeps, on its square shaft; looks along +z */
export function buildKnob(m: Mats): THREE.Group {
  const k = new Kit();
  k.box(m.steel, [0.011, 0.011, 0.05], [0, 0, -0.018], { bevel: 0.001 });
  k.lathe(m.brass, [[0, 0], [0.018, 0], [0.019, 0.004], [0.012, 0.01], [0.01, 0.024], [0.016, 0.032], [0.031, 0.042], [0.036, 0.055], [0.032, 0.068], [0.02, 0.076], [0, 0.078]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 48 });
  // a moth on the face of it
  for (const s of [-1, 1]) for (const [x, y, r, w, h] of [[0.0095, 0.004, 0.5, 0.01, 0.005], [0.007, -0.006, -0.6, 0.007, 0.0042]]) k.add(m.copper, ball(1, 14), { at: [s * x * 1.25, y * 1.25, 0.0772 - x * 0.12], rot: [0, 0, s * r], scale: [w * 1.25, h * 1.25, 0.003] });
  k.add(m.copper, ball(1, 12), { at: [0, -0.001, 0.0785], scale: [0.0028, 0.012, 0.003] });
  return k.build();
}

export function buildDoors(m: Mats) {
  const root = new THREE.Group();
  const wall = WALLS.n;
  root.position.set(...wall.at);
  const k = new Kit(), { x, w, h } = DOOR;
  // casing and pediment
  const casing: P2[] = [[0, -0.24], [0, 0.03], [0.012, 0.042], [0.03, 0.044], [0.05, 0.036], [0.1, 0.05], [0.13, 0.07], [0.15, 0.07], [0.158, 0.05], [0.16, 0]];
  k.add(m.mahogany, frame(w, h * 2, casing, true), { at: [x, 0, 0] });
  k.add(m.mahogany, strip(w + 0.5, [[0, 0], [0.004, 0.06], [0.03, 0.07], [0.05, 0.1], [0.1, 0.115], [0.11, 0.15], [0.135, 0.155], [0.14, 0]]), { at: [x, h + 0.15, 0] });
  k.add(m.mahogany, slab((() => { const q = new THREE.Shape(); q.moveTo(-0.78, 0); q.bezierCurveTo(-0.5, 0.03, -0.35, 0.24, -0.12, 0.25); q.bezierCurveTo(-0.08, 0.1, 0.08, 0.1, 0.12, 0.25); q.bezierCurveTo(0.35, 0.24, 0.5, 0.03, 0.78, 0); q.closePath(); return q; })(), 0.07, 0.01), { at: [x, h + 0.29, 0] });
  // a brass moth in the middle
  for (const s of [-1, 1]) {
    const wing = (p: P2[]) => { const q = new THREE.Shape(); q.moveTo(0, 0); q.bezierCurveTo(p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1]); q.bezierCurveTo(p[3][0], p[3][1], p[4][0], p[4][1], 0, 0); return q; };
    k.add(m.brass, slab(wing([[0.05, 0.1], [0.13, 0.13], [0.17, 0.11], [0.18, 0.04], [0.09, -0.02]]), 0.012, 0.003, 16), { at: [x + s * 0.008, h + 0.43, 0.085], rot: [0, s < 0 ? Math.PI : 0, 0], scale: 1 });
    k.add(m.brass, slab(wing([[0.06, 0.0], [0.1, -0.02], [0.1, -0.07], [0.09, -0.12], [0.03, -0.09]]), 0.012, 0.003, 16), { at: [x + s * 0.008, h + 0.43, 0.082], rot: [0, s < 0 ? Math.PI : 0, 0] });
    k.add(m.brass, tube([[x + s * 0.005, h + 0.48, 0.1], [x + s * 0.02, h + 0.53, 0.1], [x + s * 0.05, h + 0.55, 0.1]], 0.003, 14, 6));
  }
  k.add(m.brass, ball(1, 18), { at: [x, h + 0.42, 0.098], scale: [0.014, 0.065, 0.014] });
  root.add(k.build());
  // the leaf, hinged on the left
  const leaf = new THREE.Group();
  leaf.position.set(x - w / 2 + 0.004, 0, -0.05);
  const d = new Kit(), lw = w - 0.008;
  d.in([lw / 2, 0, 0], [0, 0, 0], () => {
    d.box(m.mahogany, [lw, h - 0.01, 0.05], [0, h / 2, -0.01], { bevel: 0.004, grain: 'y' });
    for (const s of [-1, 1]) {
      d.add(m.mahogany, frame(0.29, 0.86, RAISED), { at: [s * 0.245, 1.72, 0.015] });
      d.box(m.mahogany, [0.24, 0.81, 0.014], [s * 0.245, 1.72, 0.018], { bevel: 0.006, grain: 'y' });
      d.add(m.mahogany, frame(0.29, 0.62, RAISED), { at: [s * 0.245, 0.5, 0.015] });
      d.box(m.mahogany, [0.24, 0.57, 0.014], [s * 0.245, 0.5, 0.018], { bevel: 0.006, grain: 'y' });
      d.add(m.gold, frame(0.2, 0.77, [[0, 0], [0.002, 0.003], [0.006, 0.003], [0.008, 0]]), { at: [s * 0.245, 1.72, 0.025], cast: false });
    }
    // lock rail: a long brass plate with the square hole
    d.box(m.mahogany, [lw - 0.1, 0.16, 0.016], [0, 1.04, 0.018], { bevel: 0.006, grain: 'x' });
    d.box(m.brass, [0.085, 0.27, 0.007], [lw / 2 - 0.085, 1.04, 0.029], { bevel: 0.0025 });
    d.add(m.brass, frame(0.06, 0.24, [[0, 0], [0.002, 0.003], [0.004, 0.003], [0.006, 0]]), { at: [lw / 2 - 0.085, 1.04, 0.0325], cast: false });
    for (const s of [-1, 1]) d.add(m.oldbrass, ball(0.005, 10), { at: [lw / 2 - 0.085, 1.04 + s * 0.123, 0.0325], scale: [1, 1, 0.4] });
    d.lathe(m.brass, [[0.012, 0], [0.024, 0], [0.024, 0.004], [0.018, 0.008], [0.012, 0.006]], [lw / 2 - 0.085, 1.055, 0.032], { rot: [Math.PI / 2, 0, 0], seg: 32 });
    d.box(m.black, [0.0135, 0.0135, 0.004], [lw / 2 - 0.085, 1.055, 0.0322], { bevel: 0 });
    for (const y of [0.3, 1.2, 2.1]) d.add(m.brass, cyl(0.009, 0.12, 14), { at: [-lw / 2, y, 0.018] });
  });
  leaf.add(d.build());
  root.add(leaf);
  const knobAt: V3 = [lw - 0.085, 1.055, 0.034];

  // what waits behind: a glimpse of a long hall, each window with a sky of its own
  const hall = new THREE.Group();
  hall.position.set(x, 0, -0.3);
  const q = new Kit(), HW = 2.6, HL = 15, HH = 3.3;
  q.box(m.floor, [HW, 0.02, HL], [0, -0.01, -HL / 2], { bevel: 0, grain: 'x' });
  q.box(m.plaster, [HW, 0.02, HL], [0, HH, -HL / 2], { bevel: 0 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const z = -i * 2.5; q.box(m.walnut, [0.06, HH, 0.95], [s * HW / 2, HH / 2, z - 0.4], { bevel: 0.005 }); q.box(m.walnut, [0.06, 0.6, 1.6], [s * HW / 2, 0.3, z - 1.65], { bevel: 0 }); q.box(m.walnut, [0.06, 0.5, 1.6], [s * HW / 2, HH - 0.25, z - 1.65], { bevel: 0 }); q.box(m.walnut, [0.05, HH - 1, 0.04], [s * HW / 2, HH / 2, z - 1.65]); q.box(m.walnut, [0.05, 0.04, 1.6], [s * HW / 2, 1.75, z - 1.65]); q.box(m.mahogany, [0.16, HH, 0.16], [s * (HW / 2 - 0.05), HH / 2, z - 0.4], { bevel: 0.02 }); }
  }
  for (let i = 0; i < 7; i++) q.box(m.mahogany, [HW, 0.18, 0.16], [0, HH - 0.08, -i * 2.5 - 0.4], { bevel: 0.015 });
  q.box(m.walnut, [HW, HH, 0.05], [0, HH / 2, -HL], { bevel: 0 });
  q.box(m.mahogany, [1.1, 2.3, 0.06], [0, 1.15, -HL + 0.05]);
  // a wall behind this room's wall, so that nothing outside shows
  q.box(m.black, [HW / 2 - 0.5, HH, 0.02], [-HW / 4 - 0.33, HH / 2, 0.02], { bevel: 0 }); q.box(m.black, [HW / 2 - 0.5, HH, 0.02], [HW / 4 + 0.33, HH / 2, 0.02], { bevel: 0 }); q.box(m.black, [HW, HH - h, 0.02], [0, (HH + h) / 2, 0.02], { bevel: 0 });
  q.box(m.velvet, [1.1, 0.012, HL], [0, 0.008, -HL / 2], { bevel: 0, grain: 'z' });
  hall.add(q.build());
  hall.traverse((o) => { o.castShadow = false; });
  // skies: snow, noon, dusk, green deep water, a yellow fog, dawn
  const skies = [0xbfd4ea, 0xffe2a0, 0xff7a48, 0x3fc0a8, 0xe0c060, 0xffb0b8, 0x8fa8ff, 0xffffff, 0x80d0ff, 0xffa060];
  const suns: THREE.PointLight[] = [];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const c = skies[i * 2 + (s < 0 ? 0 : 1)], z = -i * 2.5 - 1.65;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, HH - 1.1), new THREE.ShaderMaterial({
      vertexShader: `varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 u; uniform vec3 c; uniform float t, k; float h(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float cl = n(u*vec2(3.,4.)+t*.05+k)*.6+n(u*vec2(7.,9.)+k-t*.04)*.4; vec3 col = c*(.55+.9*u.y)*(.7+.6*cl); vec2 g = u*vec2(22.,26.)+vec2(sin(t*.4+k)*.6, t*(1.2+k*.1)); col += step(.93,h(floor(g)))*smoothstep(.4,.1,length(fract(g)-.5))*.8*step(mod(k,3.),.5); gl_FragColor = vec4(col*1.7,1.); }`,
      uniforms: { c: { value: new THREE.Color(c) }, t: TIME, k: { value: i * 2 + (s < 0 ? 0 : 1) } },
    }));
    p.position.set(s * (HW / 2 + 0.05), 1.7, z); p.rotation.y = -s * Math.PI / 2;
    hall.add(p);
    const pool = halo([s * 0.75, 0.9, z], 2.6, c, 0.1); hall.add(pool);
  }
  hall.visible = false;
  root.add(hall);

  // notice beside the door
  const sign = card(canvasTexture(720, 512, (c, a, b) => {
    paperGround(c, a, b, '#e8dcb8', '#c8ae7c'); c.strokeStyle = '#3a2412'; c.lineWidth = 5; c.strokeRect(18, 18, a - 36, b - 36); c.lineWidth = 2; c.strokeRect(28, 28, a - 56, b - 56);
    write(c, ['NOTICE'], a / 2, 86, 66, { font: FELL }); write(c, ['Visitors are received', 'by the Receptionist.'], a / 2, 208, 54); write(c, ['There are no exceptions.'], a / 2, 326, 46, { italic: true }); write(c, ['(This means you.)'], a / 2, 400, 40, { italic: true });
  }), 0.3, 0.213);
  sign.position.set(DOOR.x - 0.96, 1.52, 0.022);
  root.add(sign);
  root.add(piece(m.brass, frame(0.3, 0.213, [[-0.004, 0.02], [-0.002, 0.028], [0.008, 0.03], [0.014, 0.02], [0.016, 0]]), { at: [sign.position.x, sign.position.y, 0] }));

  // the speaking tube
  const tubeG = new THREE.Group();
  tubeG.position.set(1.36, 1.42, 0);
  const t = new Kit();
  t.lathe(m.brass, [[0, 0], [0.045, 0], [0.046, 0.005], [0.036, 0.01], [0.03, 0.012]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 40 });
  t.add(m.brass, tube([[0, 1.62, 0.028], [0, 0.4, 0.028], [0, 0.13, 0.028], [0, 0.05, 0.03], [0, 0.0, 0.045], [0, -0.012, 0.075]], 0.014, 60, 14));
  t.lathe(m.brass, [[0.013, 0], [0.015, 0.012], [0.024, 0.026], [0.037, 0.036], [0.038, 0.039], [0.034, 0.038], [0.02, 0.028], [0.0, 0.02]], [0, -0.014, 0.078], { rot: [Math.PI / 2 + 0.25, 0, 0], seg: 36 });
  for (const y of [0.35, 0.95, 1.5]) t.add(m.brass, torus(0.017, 0.004, 20, 8), { at: [0, y, 0.028], rot: [Math.PI / 2, 0, 0] });
  tubeG.add(t.build());
  const staff = card(canvasTexture(300, 90, (c, a, b) => { c.fillStyle = '#f0e8d4'; c.fillRect(0, 0, a, b); c.strokeStyle = '#26303a'; c.lineWidth = 5; c.strokeRect(6, 6, a - 12, b - 12); write(c, ['The Late Butler'], a / 2, b / 2 + 2, 38, { color: '#26303a', max: a - 30 }); }), 0.11, 0.033, { rough: 0.3 });
  staff.position.set(0, -0.09, 0.006); tubeG.add(staff);
  const plug = piece(m.black, cyl(0.01, 0.01, 12), { at: [0, -0.02, 0.09] }); tubeG.add(plug);
  root.add(tubeG);
  return { root, leaf, hall, suns, sign, tube: tubeG, knobAt };
}

/** where the umbrellas and your lantern stand, along the wall by the front door */
const UMB = 0.3, LAN = -1.46;

export function buildEntry(m: Mats) {
  const root = new THREE.Group();
  const wall = WALLS.s;
  root.position.set(...wall.at); root.rotation.set(...wall.rot); // local x runs west
  const k = new Kit(), { w, h } = FRONT, x = -FRONT.x;
  k.add(m.walnut, frame(w, h * 2, [[0, -0.2], [0, 0.03], [0.012, 0.04], [0.05, 0.036], [0.1, 0.055], [0.115, 0.05], [0.12, 0]], true), { at: [x, 0, 0] });
  k.box(m.oak, [w, h, 0.05], [x, h / 2, -0.06], { bevel: 0, grain: 'y' });
  for (let i = 0; i < 6; i++) k.box(m.oak, [w / 6 - 0.004, h - 0.01, 0.014], [x - w / 2 + (i + 0.5) * (w / 6), h / 2, -0.03], { bevel: 0.004, grain: 'y' });
  for (const y of [0.35, 1.15, 1.95]) { k.box(m.iron, [w - 0.06, 0.055, 0.01], [x, y, -0.018], { bevel: 0.003 }); for (let i = 0; i < 7; i++) k.add(m.iron, ball(0.012, 10), { at: [x - 0.42 + i * 0.14, y, -0.013], scale: [1, 1, 0.6] }); }
  // bolts, and a handle that is only a plate: the handle is on the outside
  for (const y of [0.75, 1.62]) { k.add(m.iron, cyl(0.011, 0.2, 12), { at: [x - 0.42, y, 0.0], rot: [0, 0, Math.PI / 2] }); k.box(m.iron, [0.05, 0.05, 0.02], [x - 0.36, y, -0.006]); k.box(m.iron, [0.03, 0.05, 0.03], [x - w / 2 - 0.02, y, 0.03]); }
  k.box(m.iron, [0.09, 0.22, 0.008], [x - 0.38, 1.05 - 0.12, -0.015], { bevel: 0.003 });
  // coat rail
  const cx = -2.15;
  k.box(m.walnut, [1.0, 0.12, 0.025], [cx, 1.78, 0.014], { bevel: 0.008 });
  for (let i = 0; i < 4; i++) k.add(m.brass, tube([[cx - 0.36 + i * 0.24, 1.79, 0.02], [cx - 0.36 + i * 0.24, 1.76, 0.07], [cx - 0.36 + i * 0.24, 1.78, 0.095], [cx - 0.36 + i * 0.24, 1.815, 0.1]], 0.006, 20, 8));
  // six scratches in the wood
  for (let i = 0; i < 6; i++) k.box(m.plain(0xa08050, 0.9), [0.0018, 0.028, 0.001], [cx + 0.42 + i * 0.007, 1.775 + (i % 2) * 0.002, 0.0268], { bevel: 0, rot: [0, 0, 0.12], cast: false });
  // umbrella stand
  k.lathe(m.copper, [[0, 0], [0.11, 0], null, [0.112, 0.015], [0.1, 0.03], [0.095, 0.3], [0.11, 0.5], [0.118, 0.51], [0.11, 0.515], [0.1, 0.5], [0.086, 0.3], [0.088, 0.04], [0, 0.03]], [UMB, 0, 0.2]);
  const um = (dx: number, dz: number, tilt: V3, mat: THREE.Material) => k.in([UMB + dx, 0.05, 0.2 + dz], tilt, () => { k.lathe(mat, [[0.002, 0], [0.012, 0.05], [0.026, 0.3], [0.022, 0.52], [0.008, 0.6]], [0, 0, 0], { seg: 9 }); k.add(m.walnut, cyl(0.007, 0.28, 10), { at: [0, 0.7, 0] }); k.add(m.walnut, torus(0.032, 0.0075, 20, 8, Math.PI), { at: [0.032, 0.84, 0] }); });
  um(0.03, 0.02, [0.06, 0.4, -0.08], m.plain(0x14161c, 0.8)); um(-0.04, 0, [-0.03, 1.9, 0.1], m.plain(0x3a1418, 0.8)); um(0, -0.04, [0.08, 3, 0.03], m.plain(0x1c2c22, 0.8));
  // mat
  root.add(k.build());
  const mat = card(canvasTexture(640, 360, (c, a, b) => { c.fillStyle = '#6a5230'; c.fillRect(0, 0, a, b); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${30 + Math.random() * 110},${20 + Math.random() * 80},${10 + Math.random() * 30},.35)`; c.fillRect(Math.random() * a, Math.random() * b, 2, 5); } c.strokeStyle = '#2a1c0e'; c.lineWidth = 12; c.strokeRect(20, 20, a - 40, b - 40); write(c, ['WELL?'], a / 2, b / 2 + 8, 150, { color: '#22160a' }); }), 0.86, 0.48, { rough: 1 });
  mat.rotation.set(-Math.PI / 2, 0, 0); mat.position.set(x, 0.012, 0.42); root.add(mat);

  // the coat
  const coat = new THREE.Group();
  coat.position.set(cx - 0.12, 0, 0);
  const fold = (f: Sdf): Sdf => (a, b, c) => f(a, b, c) + (1.6 - b) * 0.009 * Math.sin(a * 46 + Math.sin(b * 4) * 1.2) * (c > 0.02 ? 1 : 0.3);
  const body = fold(melt(0.05, mirror(limb([0.02, 1.68, 0.075], [0.16, 1.6, 0.075], 0.055, 0.05)), slabbox([0, 1.22, 0.085], [0.175, 0.42, 0.055], 0.05), slabbox([0, 0.86, 0.09], [0.21, 0.16, 0.06], 0.05)));
  const arms = mirror(melt(0.03, limb([0.18, 1.6, 0.075], [0.245, 1.32, 0.085], 0.05, 0.046), limb([0.245, 1.32, 0.085], [0.235, 1.04, 0.12], 0.046, 0.042)));
  const collar = mirror(limb([0.045, 1.72, 0.06], [0.09, 1.54, 0.145], 0.02, 0.026));
  const g = sculpt(carve(0.01, melt(0.02, body, arms, collar), slabbox([0.0, 1.14, 0.165], [0.0035, 0.4, 0.05], 0.002)), [-0.33, 0.66, -0.01], [0.33, 1.8, 0.2], 0.0125);
  const ck = new Kit();
  ck.add(m.cloth, g);
  for (let i = 0; i < 4; i++) ck.add(m.bone, cyl(0.011, 0.005, 16), { at: [-0.035, 1.42 - i * 0.12, 0.146 + i * 0.002], rot: [Math.PI / 2, 0, 0] });
  coat.add(ck.build());
  // the pocket, a little open
  const pocket = new THREE.Group();
  pocket.position.set(0.115, 1.02, 0.146);
  const pk = new Kit();
  pk.box(m.cloth, [0.13, 0.13, 0.014], [0, -0.05, 0], { bevel: 0.006 }); pk.box(m.cloth, [0.138, 0.038, 0.018], [0, 0.022, 0.004], { bevel: 0.007 }); pk.box(m.black, [0.112, 0.004, 0.012], [0, 0.043, 0.002], { bevel: 0.001 });
  pocket.add(pk.build());
  const note = card(canvasTexture(128, 128, (c, a, b) => paperGround(c, a, b, '#e8dcb8', '#c8b080')), 0.062, 0.07); note.position.set(0.016, 0.06, 0.0); note.rotation.z = 0.2; pocket.add(note);
  const glint = halo([0.016, 0.072, 0.02], 0.17, 0xffe2a4, 0); pocket.add(glint);
  coat.add(pocket);
  root.add(coat);

  // a small table with your lantern on it
  const lant = new THREE.Group();
  lant.position.set(LAN, 0, 0.3);
  const lk = new Kit(), T = 0.72;
  lk.lathe(m.walnut, [[0, 0], [0.13, 0], null, [0.13, 0.02], [0.05, 0.05], [0.022, 0.1], [0.03, 0.3], [0.02, 0.5], [0.05, 0.66], [0.16, 0.69], [0.19, T - 0.012], [0.19, T], null, [0, T]], [0, 0, 0], { seg: 40 });
  lk.lathe(m.iron, [[0, 0], [0.062, 0], null, [0.064, 0.012], [0.056, 0.03], [0.03, 0.034], null, [0, 0.034]], [0, T, 0]);
  lk.lathe(m.iron, [[0.066, 0.2], [0.068, 0.206], [0.04, 0.235], [0.026, 0.25], [0.03, 0.262], [0.012, 0.275], [0, 0.278]], [0, T, 0]);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; lk.add(m.iron, cyl(0.004, 0.18, 8), { at: [Math.cos(a) * 0.058, T + 0.116, Math.sin(a) * 0.058] }); }
  for (const y of [0.075, 0.16]) lk.add(m.iron, torus(0.06, 0.0028, 40, 6), { at: [0, T + y, 0], rot: [Math.PI / 2, 0, 0] });
  lk.add(m.iron, torus(0.07, 0.0035, 30, 6, Math.PI), { at: [0, T + 0.262, 0], rot: [0, 0.6, 0] });
  lk.lathe(m.glass, [[0.03, 0.035], [0.048, 0.07], [0.05, 0.12], [0.038, 0.17], [0.034, 0.2]], [0, T, 0], { cast: false });
  lant.add(lk.build());
  const flame = new Flame([0, T + 0.045, 0], 0.038, 0.09);
  const glow = halo([0, T + 0.09, 0], 0.9, 0xff9a40, 0.16);
  lant.add(flame, glow);
  root.add(lant);
  return { root, coat, pocket, note, glint, mat, lantern: lant, flame, glow, umbrella: [UMB, 0.3, 0.2] as V3, coatX: cx - 0.12 };
}
export { box, limbs, egg };
