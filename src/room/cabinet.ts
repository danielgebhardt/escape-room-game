/** The cabinet of curiosities: glass doors, a shelf with six labelled things, and the scale with the sealed weight. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, write } from '../gfx/draw.ts';
import { TIME } from '../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, lathe, limbs, piece, rnd, slab, torus, tube, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { carve, egg, limb, melt, rough, sculpt, sph } from '../gfx/sculpt.ts';
import { CURIOS, STOP, type Curio } from '../puzzles/scale.ts';
import { CABINET } from './plan.ts';

export const BENCH = 0.9;
export const SHELF = 1.52;
/** where the pan hangs level, and how far a pan goes down at the end of the scale */
export const PAN: V3 = [0.2, BENCH + 0.235, 0.26];
/** the needle's swing for one mark on the arc, and the beam's */
export const NEEDLE = 0.185;
export const LEAN = 0.028;
export const CARDS: Record<Curio, string[]> = {
  stone: ['A STONE', 'that has been lied to'],
  breath: ['A HELD BREATH', 'Not mine yet.'],
  word: ['SOMEBODY’S LAST WORD', 'Had, by all accounts.'],
  wishbone: ['HALF A WISHBONE', 'The half that lost.'],
  thimble: ['A THIMBLE OF MIDNIGHT', 'Do not spill.'],
  apology: ['AN APOLOGY', 'Never opened.'],
};

export function curioModel(m: Mats, c: Curio): THREE.Group {
  const k = new Kit();
  if (c === 'stone') {
    // it frowns, slightly
    const f = carve(0.006, rough(melt(0.02, egg([0, 0.034, 0], [0.05, 0.036, 0.04]), egg([-0.018, 0.045, 0.004], [0.03, 0.026, 0.03])), 0.0016, 90),
      limb([-0.022, 0.05, 0.043], [-0.008, 0.045, 0.047], 0.0035), limb([0.022, 0.05, 0.038], [0.008, 0.045, 0.045], 0.0035), limb([-0.012, 0.022, 0.044], [0, 0.026, 0.047], 0.0028), limb([0, 0.026, 0.047], [0.012, 0.022, 0.044], 0.0028));
    k.add(m.plain(0x9c9486, 0.92), sculpt(f, [-0.062, -0.006, -0.05], [0.062, 0.084, 0.056], 0.0035));
  } else if (c === 'word') {
    // a small horn, stopped with red wax
    k.add(m.brass, lathe([[0.005, 0], [0.006, 0.02], [0.009, 0.045], [0.017, 0.068], [0.034, 0.082], [0.036, 0.084], [0.033, 0.0835], [0.016, 0.071]], 32), { at: [-0.035, 0.03, 0], rot: [0, 0, -Math.PI / 2 + 0.24] });
    k.add(m.plain(0x8a1a18, 0.35), sculpt(melt(0.01, egg([0, 0, 0], [0.012, 0.027, 0.027]), sph([0.005, -0.02, 0.012], 0.01)), [-0.02, -0.035, -0.032], [0.022, 0.032, 0.034], 0.0035), { at: [0.044, 0.045, 0] });
    k.add(m.brass, limbs([-0.03, 0.03, 0], [-0.03, 0.004, 0], 0.003)); k.add(m.brass, cyl(0.017, 0.004, 20), { at: [-0.03, 0.002, 0] });
    k.add(m.brass, limbs([0.02, 0.028, 0], [0.02, 0.004, 0], 0.003)); k.add(m.brass, cyl(0.012, 0.004, 20), { at: [0.02, 0.002, 0] });
  } else if (c === 'wishbone') {
    k.add(m.redleather, sculpt(melt(0.01, egg([0, 0.011, 0], [0.042, 0.011, 0.032])), [-0.05, -0.004, -0.04], [0.05, 0.026, 0.04], 0.004));
    k.add(m.bone, tube([[-0.024, 0.031, 0.006], [-0.012, 0.03, 0.013], [0.004, 0.029, 0.012], [0.018, 0.029, 0.0], [0.028, 0.03, -0.012]], 0.0032, 30, 8));
    k.add(m.bone, ball(0.0058, 12), { at: [0.03, 0.03, -0.014], scale: [1, 0.8, 1.2] });
    k.add(m.bone, new THREE.ConeGeometry(0.0034, 0.007, 7), { at: [-0.027, 0.0312, 0.0035], rot: [0, 0, Math.PI / 2 - 0.5] });
  } else if (c === 'thimble') {
    k.lathe(m.steel, [[0.0145, 0.05], [0.0165, 0.05], [0.0175, 0.047], [0.0165, 0.044], [0.0115, 0.0], [0.0, 0.0]].reverse() as [number, number][], [0, 0.0, 0], { seg: 32 });
    k.lathe(m.steel, [[0.0165, 0.05], [0.0145, 0.05], [0.0138, 0.043]], [0, 0, 0], { seg: 32 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + r * 0.2, y = 0.008 + r * 0.0085, q = 0.0118 + (y / 0.044) * 0.005; k.add(m.black, ball(0.0011, 5), { at: [Math.cos(a) * q, y, Math.sin(a) * q], cast: false }); }
  } else if (c === 'apology') {
    k.in([0, 0.041, 0], [-0.16, 0, 0], () => {
      k.add(m.paper, box(0.108, 0.076, 0.006, 0.0012), {});
      k.add(m.plain(0x8a7550, 0.95), limbs([-0.053, 0.037, 0.0034], [0, -0.003, 0.0044], 0.0005, 0.0005, 5)); k.add(m.plain(0x8a7550, 0.95), limbs([0.053, 0.037, 0.0034], [0, -0.003, 0.0044], 0.0005, 0.0005, 5));
      k.add(m.plain(0x8a1a18, 0.35), sculpt(melt(0.006, egg([0, 0, 0], [0.0125, 0.012, 0.0035]), sph([0.008, 0.007, 0], 0.0035), sph([-0.009, -0.004, 0], 0.004)), [-0.018, -0.018, -0.008], [0.018, 0.018, 0.008], 0.002), { at: [0, -0.002, 0.0045] });
    });
    k.add(m.brass, tube([[-0.03, 0.001, 0.016], [-0.03, 0.002, -0.03], [-0.03, 0.045, -0.02]], 0.0014, 16, 5)); k.add(m.brass, tube([[0.03, 0.001, 0.016], [0.03, 0.002, -0.03], [0.03, 0.045, -0.02]], 0.0014, 16, 5)); k.add(m.brass, limbs([-0.03, 0.001, 0.016], [0.03, 0.001, 0.016], 0.0014, 0.0014, 5));
  }
  const g = k.build();
  if (c === 'thimble') {
    const night = new THREE.Mesh(new THREE.CircleGeometry(0.0142, 28), new THREE.MeshBasicMaterial({ map: canvasTexture(128, 128, (x) => { x.fillStyle = '#04061a'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(200,215,255,${Math.random()})`; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } }) }));
    night.rotation.x = -Math.PI / 2; night.position.y = 0.0465; g.add(night);
  }
  if (c === 'breath') {
    // a stoppered bottle that would rather leave; a ribbon keeps it
    const b = new Kit(), Y = 0.045;
    b.lathe(m.bluebottle, [[0, Y], [0.012, Y + 0.001], [0.026, Y + 0.01], [0.031, Y + 0.026], [0.026, Y + 0.042], [0.011, Y + 0.053], [0.0085, Y + 0.06], [0.0085, Y + 0.074], [0.0115, Y + 0.076], [0.0115, Y + 0.079]], [0, 0, 0], { seg: 36, cast: false });
    b.lathe(m.oak, [[0.0075, Y + 0.07], [0.0085, Y + 0.084], [0.007, Y + 0.088], [0, Y + 0.088]], [0, 0, 0], { seg: 14 });
    b.add(m.plain(0x8a1a18, 0.6), torus(0.0092, 0.0016, 20, 6), { at: [0, Y + 0.064, 0], rot: [Math.PI / 2, 0, 0] });
    b.add(m.plain(0x8a1a18, 0.6), tube([[0.009, Y + 0.064, 0.002], [0.022, Y + 0.052, 0.012], [0.03, Y + 0.01, 0.01], [0.018, 0.02, 0.008], [0.004, 0.006, 0.002]], 0.0011, 30, 5));
    b.add(m.iron, cyl(0.011, 0.007, 18), { at: [0, 0.0035, 0] });
    g.add(b.build());
    const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.0225, 24, 18), new THREE.ShaderMaterial({
      vertexShader: `varying vec3 p; varying vec3 n; varying vec3 v; void main(){ p = position*44.; n = normalMatrix*normal; vec4 q = modelViewMatrix*vec4(position,1.); v = -normalize(q.xyz); gl_Position = projectionMatrix*q; }`,
      fragmentShader: `varying vec3 p; varying vec3 n; varying vec3 v; uniform float t; void main(){ float a = sin(p.x*2.1+t*.7+sin(p.y*2.6-t*.9)*1.6)*sin(p.y*2.2+t*.5+sin(p.z*2.4+t*.6)*1.4); float b = smoothstep(.25,1.,abs(a)); float f = pow(abs(dot(normalize(n),v)),1.6); gl_FragColor = vec4(vec3(.35,.75,1.)*(b*.9+.12)*f*(.75+.25*sin(t*1.1)), 1.); }`,
      uniforms: { t: TIME }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    wisp.position.y = Y + 0.027; wisp.userData.noRay = true;
    g.add(wisp);
  }
  return g;
}

export function buildCabinet(m: Mats) {
  const root = new THREE.Group();
  root.position.set(...CABINET);
  const w = 1.3, d = 0.46, TOP = 2.22, k = new Kit();
  // base
  k.box(m.mahogany, [w + 0.06, 0.08, d + 0.03], [0, 0.04, d / 2 + 0.02], { bevel: 0.01 });
  k.box(m.mahogany, [w, BENCH - 0.1, d], [0, 0.08 + (BENCH - 0.1) / 2 - 0.02, d / 2 + 0.013]);
  k.box(m.mahogany, [w + 0.07, 0.035, d + 0.05], [0, BENCH - 0.0175, d / 2 + 0.02], { bevel: 0.01 });
  for (const s of [-1, 1]) {
    k.box(m.mahogany, [w / 2 - 0.05, 0.64, 0.016], [s * (w / 4), 0.45, d + 0.018], { bevel: 0.004, grain: 'y' });
    k.add(m.mahogany, frame(w / 2 - 0.23, 0.46, [[0, 0.002], [0.006, 0.012], [0.02, 0.014], [0.026, 0.004], [0.03, 0]]), { at: [s * (w / 4), 0.45, d + 0.026] });
    k.add(m.brass, ball(0.012, 14), { at: [s * 0.045, 0.5, d + 0.036] });
    k.add(m.brass, cyl(0.005, 0.02, 10), { at: [s * 0.045, 0.5, d + 0.026], rot: [Math.PI / 2, 0, 0] });
  }
  // upper case
  for (const s of [-1, 1]) k.box(m.mahogany, [0.04, TOP - BENCH, d - 0.05], [s * (w / 2 - 0.02), (TOP + BENCH) / 2, d / 2 - 0.01]);
  k.box(m.velvet, [w - 0.06, TOP - BENCH, 0.01], [0, (TOP + BENCH) / 2, 0.02], { bevel: 0, grain: 'x' });
  k.box(m.mahogany, [w, 0.05, d - 0.05], [0, TOP - 0.025, d / 2 - 0.01]);
  k.box(m.mahogany, [w + 0.08, 0.05, d + 0.03], [0, TOP + 0.02, d / 2], { bevel: 0.016 });
  k.box(m.mahogany, [w + 0.02, 0.05, d], [0, TOP + 0.06, d / 2 - 0.005], { bevel: 0.01 });
  // a broken pediment
  for (const s of [-1, 1]) k.add(m.mahogany, slab((() => { const q = new THREE.Shape(); q.moveTo(s * 0.62, 0); q.lineTo(s * 0.62, 0.035); q.bezierCurveTo(s * 0.4, 0.06, s * 0.28, 0.2, s * 0.13, 0.2); q.bezierCurveTo(s * 0.09, 0.2, s * 0.08, 0.15, s * 0.12, 0.14); q.lineTo(s * 0.12, 0); q.closePath(); return q; })(), 0.05, 0.006), { at: [0, TOP + 0.085, d - 0.08] });
  k.lathe(m.gold, [[0, 0], [0.035, 0], [0.03, 0.02], [0.016, 0.03], [0.04, 0.06], [0.045, 0.085], [0.03, 0.115], [0.01, 0.135], [0.014, 0.15], [0, 0.17]], [0, TOP + 0.085, d - 0.055]);
  k.box(m.mahogany, [w - 0.07, 0.022, 0.24], [0, SHELF - 0.011, 0.145], { bevel: 0.003 });
  k.add(m.brass, cyl(0.004, w - 0.08, 8), { at: [0, SHELF + 0.018, 0.262], rot: [0, 0, Math.PI / 2], cast: false });
  k.box(m.mahogany, [w - 0.07, 0.022, 0.24], [0, 1.86, 0.145], { bevel: 0.003 });
  // things on the top shelf that nobody asks about
  k.add(m.bone, sculpt(carve(0.006, melt(0.016, egg([0, 0.05, 0], [0.036, 0.034, 0.046]), limb([0, 0.036, 0.03], [0, 0.026, 0.088], 0.014, 0.006)), sph([0.021, 0.05, 0.034], 0.011), sph([-0.021, 0.05, 0.034], 0.011)), [-0.05, 0.004, -0.06], [0.05, 0.095, 0.105], 0.0045), { at: [-0.48, 1.86, 0.13], rot: [0, 0.5, 0], scale: 1.1 });
  for (let i = 0; i < 5; i++) { const x = -0.3 + i * 0.075, h = 0.09 + rnd() * 0.07; k.lathe(m.bluebottle, [[0, 0], [0.02, 0], [0.022, 0.006], [0.022, h * 0.7], [0.009, h * 0.85], [0.009, h], [0.012, h + 0.003]], [x, 1.871, 0.13], { seg: 18, cast: false }); k.lathe(m.oak, [[0.008, h - 0.004], [0.009, h + 0.012], [0, h + 0.013]], [x, 1.871, 0.13], { seg: 10 }); k.lathe(m.plain([0x6a2a1a, 0x2a4a3a, 0x7a6a2a, 0x3a2a5a, 0x6a5a4a][i], 0.6), [[0, 0.004], [0.019, 0.004], [0.019, h * 0.45], [0, h * 0.45]], [x, 1.871, 0.13], { seg: 16 }); }
  k.add(m.stone, sculpt(rough(egg([0, 0.05, 0], [0.07, 0.05, 0.05]), 0.004, 55), [-0.08, -0.004, -0.06], [0.08, 0.11, 0.06], 0.006), { at: [0.17, 1.868, 0.13] });
  k.add(m.copper, torus(0.05, 0.004, 30, 6), { at: [0.36, 1.93, 0.13], rot: [0, 0.4, 0] }); k.add(m.copper, torus(0.05, 0.004, 30, 6), { at: [0.36, 1.93, 0.13], rot: [0, 1.9, 0] }); k.add(m.copper, torus(0.05, 0.004, 30, 6), { at: [0.36, 1.93, 0.13], rot: [1.5, 0, 0] }); k.add(m.gold, ball(0.018), { at: [0.36, 1.93, 0.13] }); k.lathe(m.mahogany, [[0, 0], [0.03, 0], [0.03, 0.008], [0.006, 0.012], [0.006, 0.02]], [0.36, 1.871, 0.13]);
  k.lathe(m.pearl, [[0, 0], [0.028, 0.004], [0.04, 0.03], [0.034, 0.06], [0.02, 0.085], [0.006, 0.105], [0, 0.11]], [0.51, 1.872, 0.13], { seg: 28 });
  root.add(k.build());

  // doors
  const doors: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(), dw = w / 2 - 0.004, dh = TOP - BENCH - 0.055, q = new Kit();
    g.position.set((s * w) / 2, BENCH + dh / 2 + 0.004, d - 0.022);
    q.in([-s * dw / 2, 0, 0], [0, 0, 0], () => {
      for (const e of [-1, 1]) { q.box(m.mahogany, [0.045, dh, 0.024], [e * (dw / 2 - 0.0225), 0, 0]); q.box(m.mahogany, [dw, 0.05, 0.024], [0, e * (dh / 2 - 0.025), 0]); }
      // gothic bars
      for (const e of [-1, 1]) q.add(m.mahogany, tube([[e * (dw / 2 - 0.04), -dh / 2 + 0.04, 0], [e * (dw / 2 - 0.05), dh * 0.12, 0], [e * 0.13, dh * 0.33, 0], [0, dh / 2 - 0.05, 0]], 0.006, 50, 6));
      q.add(m.mahogany, tube([[0, -dh / 2 + 0.04, 0], [0, dh * 0.05, 0], [0.001, dh / 2 - 0.05, 0]], 0.006, 20, 6));
      q.add(m.brass, cyl(0.011, 0.004, 20), { at: [-s * (dw / 2 - 0.022), -0.06, 0.013], rot: [Math.PI / 2, 0, 0] });
    });
    g.add(q.build());
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.09, dh - 0.1), m.glass);
    pane.position.set((-s * dw) / 2, 0, 0); pane.userData.noRay = true;
    g.add(pane);
    doors.push(g);
    root.add(g);
  }
  const lock = piece(m.black, new THREE.CapsuleGeometry(0.0022, 0.007, 4, 8), { at: [0, 0, 0.0028] });
  lock.position.set(-w / 2 + 0.026, -0.06, 0.0135);
  doors[1].add(lock);

  // labels and the six things
  const curios = {} as Record<Curio, THREE.Group>, home = {} as Record<Curio, THREE.Vector3>;
  CURIOS.forEach((c, i) => {
    const x = -0.5 + i * 0.2;
    const [a, b] = CARDS[c];
    const l = card(canvasTexture(448, 208, (g, W, H) => { paperGround(g, W, H, '#e4d6b2', '#c2a878'); g.strokeStyle = '#5a4020'; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16); write(g, a.length > 14 ? a.split(/ (?=LAST|OF)/) : [a], W / 2, a.length > 14 ? 74 : 78, 46, { max: W - 50, lead: 0.98 }); write(g, [b], W / 2, 158, 38, { max: W - 40, italic: true }); }), 0.168, 0.078);
    l.position.set(x, SHELF - 0.055, 0.268); l.rotation.x = -0.12;
    root.add(l);
    root.add(piece(m.brass, box(0.174, 0.084, 0.003, 0.001), { at: [x, SHELF - 0.055, 0.265], rot: [-0.12, 0, 0] }));
    const g = new THREE.Group();
    g.add(curioModel(m, c));
    g.userData.mid = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
    g.position.set(x, SHELF, 0.15);
    curios[c] = g; home[c] = g.position.clone();
    root.add(g);
  });

  // the scale
  const sc = new THREE.Group();
  sc.position.set(0, BENCH, 0.24);
  const s = new Kit();
  s.box(m.mahogany, [0.62, 0.012, 0.25], [0, 0.006, 0], { bevel: 0.004 });
  s.box(m.mahogany, [0.58, 0.062, 0.01], [0, 0.042, -0.105]); for (const e of [-1, 1]) s.box(m.mahogany, [0.1 + 0.08, 0.062, 0.21], [e * 0.2, 0.042, 0]);
  s.box(m.mahogany, [0.62, 0.014, 0.25], [0, 0.079, 0], { bevel: 0.004 });
  s.lathe(m.brass, [[0, 0], [0.045, 0], [0.046, 0.006], [0.03, 0.014], [0.014, 0.03], [0.011, 0.05], [0.016, 0.06], [0.0095, 0.075], [0.0085, 0.25], [0.014, 0.262], [0.014, 0.275], [0.009, 0.285], [0.008, 0.33], [0, 0.335]], [0, 0.086, 0]);
  // the arc the pointer reads on
  const AY = 0.38, AR = 0.125;
  const arc = canvasTexture(1024, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.translate(W / 2, H * 0.98);
    g.fillStyle = '#e8d9b0'; g.beginPath(); g.arc(0, 0, 480, Math.PI * 1.1, Math.PI * 1.9); g.arc(0, 0, 350, Math.PI * 1.9, Math.PI * 1.1, true); g.closePath(); g.fill();
    // past the last mark
    for (const e of [-1, 1]) { const a = -Math.PI / 2 + e * NEEDLE * 6.3, z = -Math.PI / 2 + e * Math.PI * 0.4; g.fillStyle = '#3a2414'; g.beginPath(); g.arc(0, 0, 480, Math.min(a, z), Math.max(a, z)); g.arc(0, 0, 350, Math.max(a, z), Math.min(a, z), true); g.closePath(); g.fill(); }
    g.beginPath(); g.arc(0, 0, 480, Math.PI * 1.1, Math.PI * 1.9); g.arc(0, 0, 350, Math.PI * 1.9, Math.PI * 1.1, true); g.closePath(); g.strokeStyle = '#2a1a0c'; g.lineWidth = 6; g.stroke();
    for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * 0.0925 * 2; g.save(); g.rotate(a + Math.PI / 2); g.fillStyle = i ? '#2a1a0c' : '#9a1f18'; const big = i % 2 === 0; g.fillRect(big ? -4 : -2.5, -474, big ? 8 : 5, big ? 48 : 34); g.font = `700 74px "IM Fell English", serif`; g.textAlign = 'center'; if (big) g.fillText(String(Math.abs(i)), 0, -366); g.restore(); }
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.135), new THREE.MeshStandardMaterial({ map: arc, transparent: true, alphaTest: 0.5, roughness: 0.5, side: THREE.DoubleSide }));
  plate.position.set(0, AY + 0.0655, -0.012); sc.add(plate);
  s.add(m.brass, torus(AR + 0.0025, 0.0035, 50, 6, Math.PI * 0.8), { at: [0, AY, -0.012], rot: [0, 0, Math.PI * 0.1] });
  // the pegs that stop it
  for (const e of [-1, 1]) { const a = e * (NEEDLE * STOP + 0.045); s.add(m.brass, cyl(0.0034, 0.022, 12), { at: [Math.sin(a) * 0.103, AY + Math.cos(a) * 0.103, -0.003], rot: [Math.PI / 2, 0, 0] }); }
  sc.add(s.build());
  const beam = new THREE.Group();
  beam.position.set(0, AY - 0.005, 0.012);
  const b = new Kit();
  b.add(m.brass, slab((() => { const q = new THREE.Shape(); q.moveTo(-0.205, 0.004); q.bezierCurveTo(-0.12, 0.012, -0.05, 0.022, 0, 0.024); q.bezierCurveTo(0.05, 0.022, 0.12, 0.012, 0.205, 0.004); q.lineTo(0.205, -0.004); q.bezierCurveTo(0.1, -0.006, 0.05, -0.012, 0, -0.014); q.bezierCurveTo(-0.05, -0.012, -0.1, -0.006, -0.205, -0.004); q.closePath(); return q; })(), 0.007, 0.0015), { at: [0, 0, -0.0035] });
  b.add(m.brass, cyl(0.012, 0.02, 20), { rot: [Math.PI / 2, 0, 0] });
  for (const e of [-1, 1]) b.add(m.brass, torus(0.008, 0.0022, 20, 6), { at: [e * 0.2, -0.004, 0] });
  beam.add(b.build());
  sc.add(beam);
  // the needle is geared up: it swings much further than the beam
  const needle = new THREE.Group();
  needle.position.set(0, AY, 0.0);
  needle.add(piece(m.plain(0xb8281c, 0.4), slab((() => { const q = new THREE.Shape(); q.moveTo(-0.005, 0); q.lineTo(-0.0022, 0.112); q.lineTo(0, 0.123); q.lineTo(0.0022, 0.112); q.lineTo(0.005, 0); q.closePath(); return q; })(), 0.002, 0), { at: [0, 0, -0.004] }));
  sc.add(needle);
  const mkPan = (x: number) => {
    const g = new THREE.Group(); g.position.set(x, AY - 0.012, 0.012);
    const q = new Kit(), drop = 0.135 + 0.01;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + Math.PI / 6 + (x > 0 ? 0 : 0); q.add(m.brass, limbs([0, -0.012, 0], [Math.cos(a) * 0.078, -drop, Math.sin(a) * 0.078], 0.0011, 0.0011, 5)); }
    q.add(m.brass, torus(0.005, 0.0014, 14, 5), { at: [0, -0.008, 0] });
    q.lathe(m.brass, [[0, -0.014], [0.03, -0.0135], [0.064, -0.008], [0.082, 0.002], [0.084, 0.003], [0.083, 0.0045], [0.063, -0.0055], [0.03, -0.0112], [0, -0.0118]], [0, -drop, 0], { seg: 48 });
    g.add(q.build()); sc.add(g);
    return g;
  };
  const left = mkPan(-0.2), right = mkPan(0.2);
  const iron = new Kit();
  iron.lathe(m.iron, [[0, 0], [0.036, 0], null, [0.038, 0.004], [0.038, 0.04], [0.034, 0.046], [0.014, 0.05], [0.011, 0.056], [0.017, 0.064], [0.014, 0.074], [0, 0.077]], [0, -0.1565, 0]);
  iron.add(m.plain(0x8a1a18, 0.35), cyl(0.014, 0.004, 20), { at: [0, -0.13, 0.038], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; iron.add(m.steel, torus(0.0046, 0.0012, 10, 5), { at: [Math.cos(a) * 0.052, -0.146 + Math.abs(Math.sin(a * 2)) * 0.006, Math.sin(a) * 0.052], rot: [i % 2 ? 0.3 : 1.4, -a, 0.2], scale: [1, 1.6, 1], cast: false }); }
  left.add(iron.build());
  // the drawer in its foot
  const drawer = new THREE.Group();
  const dr = new Kit();
  dr.box(m.mahogany, [0.216, 0.056, 0.012], [0, 0.042, 0.114], { bevel: 0.003 }); dr.box(m.oak, [0.2, 0.006, 0.19], [0, 0.018, 0.01]); for (const e of [-1, 1]) dr.box(m.oak, [0.006, 0.04, 0.19], [e * 0.1, 0.036, 0.01]);
  dr.box(m.velvet, [0.186, 0.004, 0.18], [0, 0.0225, 0.01], { bevel: 0 });
  dr.add(m.brass, torus(0.013, 0.0022, 24, 6), { at: [0, 0.036, 0.125], rot: [0.35, 0, 0] }); dr.add(m.brass, ball(0.004, 10), { at: [0, 0.048, 0.121] });
  drawer.add(dr.build()); sc.add(drawer);
  root.add(sc);
  root.updateMatrixWorld(true);
  return { root, doors, lock, curios, home, scale: sc, beam, needle, left, right, drawer };
}

/** a glass bottle with a coal in it that never goes out */
export function buildEmber(m: Mats) {
  const g = new THREE.Group(), k = new Kit();
  k.lathe(m.glass, [[0, 0], [0.017, 0], [0.02, 0.003], [0.02, 0.03], [0.012, 0.042], [0.009, 0.046], [0.009, 0.056], [0.0115, 0.058]], [0, 0, 0], { seg: 28, cast: false });
  k.lathe(m.brass, [[0.0095, 0.05], [0.0125, 0.05], [0.0125, 0.06], [0.009, 0.066], [0.004, 0.068], [0.003, 0.074], [0, 0.076]], [0, 0, 0], { seg: 20 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(m.brass, tube([[Math.cos(a) * 0.018, 0.0, Math.sin(a) * 0.018], [Math.cos(a) * 0.0215, 0.016, Math.sin(a) * 0.0215], [Math.cos(a) * 0.0215, 0.03, Math.sin(a) * 0.0215], [Math.cos(a) * 0.012, 0.05, Math.sin(a) * 0.012]], 0.0011, 16, 5)); }
  k.add(m.brass, torus(0.0205, 0.0013, 30, 5), { at: [0, 0.016, 0], rot: [Math.PI / 2, 0, 0] });
  g.add(k.build());
  const hot = new THREE.MeshStandardMaterial({ color: 0x200a04, emissive: 0xff5a18, emissiveIntensity: 3.2, roughness: 1 });
  const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.0085, 1), hot); c.position.y = 0.0105; c.scale.set(1, 0.85, 1.1);
  g.add(c);
  return g;
}
