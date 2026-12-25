/** The rest of the nursery: the cradle, the stand under its sheet, the mirror, the stove, the horse, the kite, the moon, the firm's mail. */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { canvasTexture, card, paperGround, TYPE, write } from '../../gfx/draw.ts';
import { TIME } from '../../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, limbs, piece, slab, torus, tube, type P2, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { egg, limb, melt, sculpt, slabbox, type Sdf } from '../../gfx/sculpt.ts';
import { CRADLE, EAST, HORSE, KITE, MAIL, MIRROR, MOON, roof, STAND, STOVE, WEST } from './plan.ts';
import { enamel } from './shell.ts';

/** what only the mirror can see */
export const GLASS_LAYER = 6;

/** a small label on a string */
export const tie = (lines: string[], w = 0.13, h = 0.06) => card(canvasTexture(Math.round(w * 2600), Math.round(h * 2600), (x, a, b) => { paperGround(x, a, b, '#e6d9b6', '#c2aa78'); x.strokeStyle = 'rgba(90,30,20,.7)'; x.lineWidth = 3; x.strokeRect(6, 6, a - 12, b - 12); write(x, lines, a / 2, b / 2 + 2, (b * 0.62) / lines.length, { italic: true, max: a - 30 }); }), w, h, { rough: 1 });
export const linen = (m: Mats) => { const c = m.plain(0xb7ae9c, 0.96); c.side = THREE.DoubleSide; return c; };

export function buildCradle(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...CRADLE); g.rotation.y = EAST;
  // a cradle on two rockers, seen from the side; the head is on the left
  for (const x of [-0.27, 0.27]) { k.add(m.oak, tube([[x, 0.075, -0.31], [x, 0.03, -0.16], [x, 0.016, 0], [x, 0.03, 0.16], [x, 0.075, 0.31]], 0.016, 30, 8)); for (const z of [-0.13, 0.13]) k.add(m.oak, limbs([x, 0.03, z], [x, 0.24, z * 1.1], 0.013)); }
  const slope = 0.2;
  for (const s of [-1, 1]) k.add(m.oak, box(0.74, 0.27, 0.018, 0.006, 'x'), { at: [0, 0.355, s * 0.185], rot: [s * slope, 0, 0] });
  k.box(m.oak, [0.72, 0.018, 0.3], [0, 0.235, 0], { grain: 'x' });
  const end = (h: number) => { const s = new THREE.Shape(); s.moveTo(-0.155, 0); s.lineTo(0.155, 0); s.lineTo(0.215, h); s.quadraticCurveTo(0.12, h + 0.02, 0.1, h + 0.06); s.quadraticCurveTo(0, h + 0.13, -0.1, h + 0.06); s.quadraticCurveTo(-0.12, h + 0.02, -0.215, h); s.closePath(); return slab(s, 0.02, 0.004, 14, 'y'); };
  k.add(m.oak, end(0.36), { at: [-0.38, 0.23, 0], rot: [0, Math.PI / 2, 0] }); k.add(m.oak, end(0.25), { at: [0.36, 0.23, 0], rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) k.add(m.brass, ball(0.018, 16), { at: [s < 0 ? -0.37 : 0.37, s < 0 ? 0.7 : 0.59, 0] });
  const white = m.plain(0xcfc6b2, 0.95), blue = m.plain(0x2c4668, 0.95);
  // bedding: a pillow, and a quilt with the clock tucked in
  k.add(white, sculpt(melt(0.05, slabbox([-0.21, 0.4, 0], [0.1, 0.03, 0.135], 0.03)), [-0.35, 0.34, -0.17], [-0.08, 0.46, 0.17], 0.012));
  k.add(blue, sculpt(((x, y, z) => slabbox([0.12, 0.33, 0], [0.235, 0.05, 0.175], 0.045)(x, y, z) - 0.006 * Math.sin(x * 58) * Math.sin(z * 58)) as Sdf, [-0.14, 0.26, -0.2], [0.38, 0.42, 0.2], 0.01)); k.add(white, box(0.05, 0.014, 0.34, 0.006), { at: [-0.085, 0.386, 0] });
  g.add(k.build());
  const words = card(canvasTexture(520, 150, (x, a, b) => { x.fillStyle = '#d8cfba'; x.fillRect(0, 0, a, b); x.strokeStyle = '#8a2a2a'; x.setLineDash([7, 5]); x.lineWidth = 4; x.strokeRect(12, 12, a - 24, b - 24); write(x, ['Please do', 'not watch.'], a / 2, b / 2 + 3, 56, { italic: true, color: '#8a2a2a' }); }), 0.17, 0.05, { rough: 1 }); words.rotation.set(-1.35, 0, 0); words.position.set(-0.21, 0.4365, 0.06); g.add(words);
  // the clock: it lies on its back, propped on the pillow, with its face to whoever comes to look
  const clock = new THREE.Group(), c = new Kit(); clock.position.set(0.075, 0.475, 0.0); clock.rotation.x = -0.72;
  const s = new THREE.Shape(); s.moveTo(-0.1, -0.12); s.lineTo(0.1, -0.12); s.lineTo(0.1, 0.05); s.absarc(0, 0.05, 0.1, 0, Math.PI, false); s.closePath(); c.add(m.mahogany, slab(s, 0.075, 0.006, 24, 'y'), { at: [0, 0, -0.05] }); c.box(m.mahogany, [0.225, 0.022, 0.095], [0, -0.127, -0.012], { bevel: 0.006 });
  c.add(m.brass, torus(0.066, 0.006, 44, 9), { at: [0, -0.033, 0.026] }); clock.add(c.build());
  const face = card(canvasTexture(420, 420, (x, a) => { const q = a / 2; x.fillStyle = '#ece2c6'; x.fillRect(0, 0, a, a); x.fillStyle = '#2a1c10'; for (let i = 0; i < 60; i++) { x.save(); x.translate(q, q); x.rotate((i * Math.PI) / 30); x.fillRect(i % 5 ? -1 : -2.5, -q + 14, i % 5 ? 2 : 5, i % 15 ? (i % 5 ? 9 : 16) : 24); x.restore(); } for (let i = 1; i <= 12; i++) { const n = (i * Math.PI) / 6; write(x, [['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1]], q + Math.sin(n) * q * 0.7, q - Math.cos(n) * q * 0.7, 46); } x.strokeStyle = '#8a2a2a'; x.lineWidth = 3; x.beginPath(); x.arc(q, q + 34, 20, 0.25, Math.PI - 0.25); x.stroke(); for (const e of [-1, 1]) { x.beginPath(); x.arc(q + e * 34, q - 24, 11, 0.2, Math.PI - 0.2); x.stroke(); } }), 0.128, 0.128, { rough: 0.5 });
  face.geometry.dispose(); face.geometry = new THREE.CircleGeometry(0.064, 48); face.position.set(0, -0.033, 0.0265); clock.add(face);
  const hand = (l: number, w: number, z: number) => { const o = piece(m.black, box(w, l, 0.002, 0), { at: [0, l * 0.42, 0] }); o.position.set(0, -0.033, z); clock.add(o); return o; };
  const hour = hand(0.036, 0.0052, 0.029), min = hand(0.054, 0.0036, 0.0315); clock.add(piece(m.brass, ball(0.005, 12), { at: [0, -0.033, 0.032] }));
  // the little door above the dial, and the dark behind it
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.05), new THREE.MeshStandardMaterial({ color: 0x0a0605, roughness: 1 })); hole.position.set(0, 0.078, 0.0262); clock.add(hole);
  const flap = new THREE.Group(), fk = new Kit(); fk.box(m.walnut, [0.058, 0.052, 0.005], [0.029, 0, 0.0025], { bevel: 0.0015 }); fk.add(m.brass, ball(0.004, 10), { at: [0.05, 0, 0.007] }); flap.add(fk.build()); flap.position.set(-0.029, 0.078, 0.0265); clock.add(flap); g.add(clock);
  // the sheet, once it is over everything
  const lin = linen(m), drape: Sdf = (x, y, z) => { const low = Math.max(0, 0.62 - y), f = melt(0.09, slabbox([0.0, 0.475, 0], [0.37 + low * 0.1, 0.045, 0.225 + low * 0.12], 0.04), slabbox([0.075, 0.575, -0.05], [0.097, 0.045, 0.085], 0.045), slabbox([-0.36, 0.6, 0], [0.025, 0.05, 0.1], 0.03), slabbox([0, 0.3, 0], [0.375 + low * 0.12, 0.17, 0.215 + low * 0.18], 0.03))(x, y, z); return f + Math.min(1, low * 3.4) * 0.013 * Math.sin((Math.abs(x) > 0.38 ? z : x) * 44 + Math.sin(y * 13) * 0.9); };
  const over = piece(lin, sculpt(drape, [-0.56, 0.1, -0.42], [0.56, 0.78, 0.42], 0.0165)); over.visible = false; g.add(over);
  const set = (min_: number) => { min.rotation.z = -((min_ % 60) / 60) * Math.PI * 2; hour.rotation.z = -((min_ % 720) / 720) * Math.PI * 2; };
  return { g, clock, flap, over, set };
}

export function buildStand(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...STAND); g.rotation.y = 0.35;
  // what is under the sheet: a stand for a person, with nobody on it
  k.lathe(m.mahogany, [[0, 0], [0.2, 0], null, [0.205, 0.012], [0.19, 0.03], [0.06, 0.05], [0.026, 0.09], [0.024, 0.8], [0, 0.8]], [0, 0, 0], { seg: 40 });
  k.add(m.oak, sculpt(melt(0.05, slabbox([0, 1.1, 0], [0.085, 0.2, 0.05], 0.05), limb([-0.15, 1.28, 0], [0.15, 1.28, 0], 0.042)), [-0.23, 0.8, -0.13], [0.23, 1.36, 0.13], 0.013)); k.lathe(m.mahogany, [[0.0, 1.3], [0.032, 1.3], [0.028, 1.36], [0.04, 1.375], [0.04, 1.39], [0, 1.4]], [0, 0, 0], { seg: 26 });
  // the square hole between the shoulders
  k.box(m.brass, [0.056, 0.056, 0.008], [0, 1.2, 0.0985], { bevel: 0.002 }); k.box(m.black, [0.02, 0.02, 0.01], [0, 1.2, 0.0995], { bevel: 0 });
  for (const s of [-1, 1]) k.add(m.brass, ball(0.021, 16), { at: [s * 0.185, 1.28, 0] });
  g.add(k.build()); const t = tie(['Lot 1.'], 0.105, 0.056); t.position.set(0.075, 1.07, 0.112); t.rotation.z = -0.09; g.add(t, piece(m.plain(0x7a1a1e, 0.8), tube([[0.028, 1.2, 0.104], [0.05, 1.13, 0.112], [0.072, 1.093, 0.113]], 0.0014, 14, 5)));
  const shape: Sdf = (x, y, z) => { const low = Math.max(0, 1.38 - y), a = Math.atan2(x, z), f = melt(0.13, egg([0, 1.42, 0], [0.1, 0.11, 0.105]), limb([-0.17, 1.24, 0], [0.17, 1.24, 0], 0.045), ((X, Y, Z) => { const r = 0.115 + (1.3 - Y) * 0.155; return Math.max(Math.hypot(X / 1.35, Z) - r, Y - 1.27, -Y) * 0.8; }) as Sdf)(x, y, z); return f + Math.min(1, low * 1.5) * (0.006 + low * 0.013) * Math.sin(a * 11 + Math.sin(y * 4) * 0.8); };
  const sheet = piece(linen(m), sculpt(shape, [-0.62, 0.008, -0.48], [0.62, 1.62, 0.48], 0.022)); g.add(sheet);
  return { g, sheet };
}

/** A tall mirror on a foot. It faces the wall until somebody turns it; `me` is what stands before it, for its eyes only. */
export function buildMirror(m: Mats, scene: THREE.Scene) {
  const g = new THREE.Group(), k = new Kit(), w = 0.5, h = 1.18, y = 0.9, S = new THREE.Shape(); g.position.set(...MIRROR); g.rotation.y = WEST;
  void S; k.add(m.mahogany, frame(w, h, [[0, -0.012], [0, 0.012], [0.012, 0.024], [0.04, 0.02], [0.052, 0.006], [0.052, -0.022], [0, -0.022]]), { at: [0, y, 0] }); k.box(m.birch, [w + 0.06, h + 0.06, 0.01], [0, y, -0.022], { grain: 'y', bevel: 0.001 }); for (const q of [-0.4, 0, 0.4]) k.box(m.birch, [w + 0.03, 0.05, 0.014], [0, y + q, -0.031], { bevel: 0.003 });
  for (const s of [-1, 1]) { k.box(m.mahogany, [0.03, 1.15, 0.035], [s * (w / 2 + 0.075), 0.6, 0], { bevel: 0.006 }); k.box(m.mahogany, [0.045, 0.03, 0.34], [s * (w / 2 + 0.075), 0.03, 0], { bevel: 0.01, grain: 'z' }); k.add(m.brass, ball(0.02, 16), { at: [s * (w / 2 + 0.075), 1.19, 0] }); k.add(m.brass, cyl(0.012, 0.06, 16), { at: [s * (w / 2 + 0.05), y + 0.05, 0], rot: [0, 0, Math.PI / 2] }); }
  k.box(m.mahogany, [w + 0.15, 0.035, 0.03], [0, 0.12, 0], { grain: 'x' }); g.add(k.build());
  const slip = tie(['Turned round until', 'it apologizes.'], 0.19, 0.075); slip.position.set(0.02, y + 0.2, -0.0395); slip.rotation.set(0, Math.PI, -0.05); g.add(slip);
  const glass = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: 512, textureHeight: 1208, clipBias: 0.003, color: 0x737878 }); glass.position.set(0, y, 0.002); glass.visible = false; g.add(glass); const cams = glass as unknown as { getReflectionCamera(c: THREE.Camera): THREE.Camera }, own = cams.getReflectionCamera.bind(glass); cams.getReflectionCamera = (c) => { const q = own(c); q.layers.enable(GLASS_LAYER); return q; };
  // a coat like hers, and above the collar only a neck of brass: the glass ends there
  const me = new THREE.Group(), q = new Kit(), coat = m.cloth.clone(); coat.color.setRGB(1.7, 1.7, 1.75); coat.userData.tile = m.cloth.userData.tile;
  q.add(coat, sculpt(melt(0.06, slabbox([0, 1.12, 0], [0.13, 0.24, 0.07], 0.07), limb([-0.17, 1.33, 0], [0.17, 1.33, 0], 0.062), slabbox([0, 0.7, 0.01], [0.18, 0.32, 0.105], 0.07), limb([0.205, 1.31, 0], [0.245, 1.05, 0.03], 0.055, 0.047), limb([0.245, 1.05, 0.03], [0.225, 0.84, 0.13], 0.047, 0.04), limb([-0.205, 1.31, 0], [-0.245, 1.05, 0.03], 0.055, 0.047), limb([-0.245, 1.05, 0.03], [-0.225, 0.84, 0.13], 0.047, 0.04)), [-0.34, 0.36, -0.2], [0.34, 1.44, 0.22], 0.017));
  q.add(coat, sculpt(melt(0.015, limb([-0.075, 1.415, -0.02], [-0.02, 1.27, 0.125], 0.02, 0.017), limb([0.075, 1.415, -0.02], [0.02, 1.27, 0.125], 0.02, 0.017), limb([-0.075, 1.415, -0.02], [0.075, 1.415, -0.02], 0.02)), [-0.12, 1.22, -0.07], [0.12, 1.46, 0.16], 0.01));
  for (let i = 0; i < 4; i++) q.add(m.bone, cyl(0.011, 0.007, 18), { at: [0.012, 1.2 - i * 0.12, 0.146 + (i > 1 ? 0.03 : 0)], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) { q.add(m.plain(0x2a1c14, 0.62), sculpt(melt(0.02, slabbox([s * 0.222, 0.76, 0.145], [0.022, 0.05, 0.034], 0.018), limb([s * 0.222, 0.74, 0.145], [s * 0.215, 0.665, 0.16], 0.024, 0.015)), [s * 0.222 - 0.06, 0.62, 0.07], [s * 0.222 + 0.06, 0.86, 0.22], 0.01)); q.add(m.black, limbs([s * 0.085, 0.6, 0.0], [s * 0.085, 0.05, 0], 0.07, 0.056)); q.add(m.black, ball(1, 16), { at: [s * 0.09, 0.05, 0.05], scale: [0.055, 0.05, 0.12] }); }
  q.lathe(m.brass, [[0.044, 1.36], [0.043, 1.5], [0.05, 1.56], [0.075, 1.6]], [0, 0, 0], { seg: 34 }); for (let i = 0; i < 9; i++) q.add(m.brass, torus(0.0455, 0.0036, 34, 7), { at: [0, 1.4 + i * 0.0145, 0], rot: [Math.PI / 2, 0, 0] });
  me.add(q.build()); me.traverse((o) => { o.layers.set(GLASS_LAYER); o.castShadow = false; }); me.rotation.y = WEST; scene.add(me); me.visible = false;
  /** 0 = its face to the wall, 1 = turned round */
  const turn = (a: number) => { g.rotation.y = WEST + a * Math.PI; glass.visible = a > 0.02; me.visible = a > 0.5; };
  return { g, glass, me, turn };
}

export function buildStove(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...STOVE); g.rotation.y = WEST - 0.35; const top = roof(STOVE[0]) + 0.1;
  k.lathe(m.iron, [[0, 0.16], [0.16, 0.16], null, [0.19, 0.17], [0.2, 0.2], [0.185, 0.23], [0.2, 0.4], [0.19, 0.66], null, [0.215, 0.67], [0.22, 0.69], [0.2, 0.71], [0.12, 0.735], [0, 0.74]], [0, 0, 0], { seg: 44 });
  for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; k.add(m.iron, tube([[Math.sin(a) * 0.15, 0.19, Math.cos(a) * 0.15], [Math.sin(a) * 0.22, 0.13, Math.cos(a) * 0.22], [Math.sin(a) * 0.2, 0.06, Math.cos(a) * 0.2], [Math.sin(a) * 0.245, 0.012, Math.cos(a) * 0.245]], 0.018, 20, 8)); }
  k.add(m.iron, cyl(0.055, top - 0.72, 26), { at: [0, (top + 0.72) / 2, -0.06] }); for (const y of [0.78, 1.2]) k.add(m.iron, torus(0.058, 0.008, 30, 7), { at: [0, y, -0.06], rot: [Math.PI / 2, 0, 0] });
  // an opening with bars, ashes and lined paper behind it
  k.box(m.iron, [0.25, 0.23, 0.03], [0, 0.45, 0.183], { bevel: 0.01 }); k.box(m.black, [0.19, 0.165, 0.008], [0, 0.455, 0.197], { bevel: 0 }); for (let i = 0; i < 5; i++) k.add(m.iron, limbs([-0.076 + i * 0.038, 0.372, 0.206], [-0.076 + i * 0.038, 0.54, 0.206], 0.0055)); k.box(m.brass, [0.11, 0.022, 0.02], [0, 0.6, 0.2], { bevel: 0.005 }); k.box(m.stone, [0.62, 0.02, 0.62], [0, 0.01, 0.06], { bevel: 0.004 });
  g.add(k.build());
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.165), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float e = n(u*vec2(9.,7.)+vec2(0.,t*.05)), a = smoothstep(.62,.0,u.y+(e-.5)*.4), p = .8+.2*sin(t*1.7+e*9.); vec3 c = vec3(2.2,.62,.1)*a*smoothstep(.35,.75,e)*p + vec3(.10,.03,.01)*a; float lines = step(.86,fract(u.y*26.))*.4; float pap = smoothstep(.02,.0,abs(u.x-.62-(u.y-.3)*.4)-.12)*step(u.y,.52+.06*n(u*30.))*step(.12,u.y); c = mix(c, vec3(.36,.27,.16)*(1.-lines)*(1.-smoothstep(.34,.55,u.y)*.95), pap*.9); gl_FragColor = vec4(c,1.); }', uniforms: { t: TIME } })); glow.position.set(0, 0.455, 0.2025); g.add(glow);
  // a scrap that somebody pulled out again
  const scrap = card(canvasTexture(200, 150, (x, a, b) => { paperGround(x, a, b, '#d8c594', '#8a6a3a'); x.strokeStyle = 'rgba(50,60,110,.45)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 20 + i * 22); x.lineTo(a, 20 + i * 22); x.stroke(); } x.fillStyle = '#0c0806'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i / 40) * a, 0, 8 + Math.abs(Math.sin(i * 5)) * 26, 0, 7); x.fill(); } }), 0.12, 0.09, { rough: 1 }); scrap.rotation.set(-Math.PI / 2, 0, 0.5); scrap.position.set(0.12, 0.0225, 0.27); g.add(scrap);
  return { g };
}

export function buildHorse(m: Mats) {
  const g = new THREE.Group(), k = new Kit(), body = new THREE.Group(); g.position.set(...HORSE); g.rotation.y = EAST + 0.1; g.add(body);
  const gray = m.plain(0xb9ae98, 0.5), mane = m.plain(0x3a2a20, 0.95);
  const coat: Sdf = melt(0.05, egg([0, 0.52, 0], [0.24, 0.115, 0.1]), limb([0.17, 0.57, 0], [0.31, 0.79, 0], 0.075, 0.052), limb([0.31, 0.79, 0], [0.42, 0.72, 0], 0.05, 0.034), ...[[0.15, 0.27], [-0.16, -0.26]].flatMap(([a, b]) => [-1, 1].map((s) => limb([a, 0.46, s * 0.055], [b, 0.15, s * 0.09], 0.045, 0.02))));
  k.add(gray, sculpt(coat, [-0.34, 0.1, -0.15], [0.5, 0.89, 0.15], 0.0145));
  for (const s of [-1, 1]) { k.add(gray, ball(1, 10), { at: [0.295, 0.855, s * 0.026], scale: [0.011, 0.028, 0.009] }); k.add(m.black, ball(0.0085, 12), { at: [0.352, 0.795, s * 0.038] }); }
  for (let i = 0; i < 12; i++) { const a = i / 11; k.add(mane, ball(1, 9), { at: [0.268 - a * 0.13, 0.85 - a * 0.225, Math.sin(i * 5) * 0.012], scale: [0.03, 0.036, 0.016] }); } k.add(mane, tube([[-0.23, 0.56, 0], [-0.31, 0.55, 0.01], [-0.34, 0.42, 0.02], [-0.33, 0.3, 0.0]], 0.02, 22, 9));
  k.add(m.redleather, sculpt(((x, y, z) => Math.max(egg([0, 0.525, 0], [0.252, 0.128, 0.112])(x, y, z), Math.abs(x + 0.01) - 0.085 + 0.02 * z * z, 0.52 - y)) as Sdf, [-0.13, 0.5, -0.14], [0.12, 0.68, 0.14], 0.01)); k.add(m.redleather, torus(0.04, 0.005, 26, 6), { at: [0.388, 0.742, 0], rot: [0, Math.PI / 2 - 0.4, 0] });
  // rockers that lie across him, not along
  for (const x of [-0.26, 0.27]) k.add(m.mahogany, tube([[x, 0.17, -0.34], [x, 0.09, -0.2], [x, 0.065, 0], [x, 0.09, 0.2], [x, 0.17, 0.34]], 0.019, 34, 9)); for (const z of [-0.09, 0.09]) k.box(m.mahogany, [0.62, 0.028, 0.055], [0, 0.125, z], { bevel: 0.006, grain: 'x' });
  body.add(k.build()); const t = tie(['He prefers it.'], 0.15, 0.052); t.position.set(-0.02, 0.4, 0.13); t.rotation.x = -0.1; body.add(t, piece(mane, tube([[-0.02, 0.6, 0.095], [-0.02, 0.5, 0.125], [-0.02, 0.426, 0.13]], 0.0014, 14, 5)));
  return { g, body };
}

export function buildSmall(m: Mats) {
  // a kite of sheet lead, against the wall where it came down
  const kite = new THREE.Group(), k = new Kit(), lead = m.steel.clone(); lead.name = 'lead'; lead.color.setRGB(0.5, 0.53, 0.58); lead.roughness = 1.7; lead.userData.tile = m.steel.userData.tile; kite.position.set(...KITE); kite.rotation.set(0, WEST, 0);
  const s = new THREE.Shape(); ([[0, 0], [0.24, 0.42], [0, 0.68], [-0.24, 0.42]] as P2[]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  k.in([0, 0.012, 0.05], [-0.16, 0, 0.12], () => { k.add(lead, slab(s, 0.014, 0.003)); k.add(m.iron, limbs([0, 0.01, 0.018], [0, 0.67, 0.018], 0.007)); k.add(m.iron, limbs([-0.235, 0.42, 0.018], [0.235, 0.42, 0.018], 0.007)); for (const [x, y] of [[0.08, 0.3], [-0.09, 0.32], [0.09, 0.5], [-0.08, 0.5], [0.05, 0.16], [-0.05, 0.16]]) k.add(lead, ball(0.009, 10), { at: [x, y, 0.014], scale: [1, 1, 0.5] }); });
  const chain: V3[] = [[0.0, 0.02, 0.07], [0.09, 0.012, 0.16], [0.2, 0.012, 0.12], [0.3, 0.012, 0.2], [0.24, 0.012, 0.3]]; k.add(m.iron, tube(chain, 0.007, 50, 6)); for (const [x, , z] of chain.slice(1)) k.box(lead, [0.07, 0.012, 0.03], [x, 0.014, z], { bevel: 0.003, rot: [0, x * 9, 0] });
  k.box(m.stone, [0.02, 0.004, 0.02], [0, 0.002, 0.05]); kite.add(k.build()); const t = tie(['Flew once.', 'Straight down.'], 0.16, 0.08); t.position.set(-0.09, 0.4, 0.028); t.rotation.set(-0.16, 0, 0.2); kite.add(t);
  // a paper moon with a patch on its patch
  const moon = new THREE.Group(), R = 0.15, mc = canvasTexture(512, 512, (x, a) => { paperGround(x, a, a, '#efe2ba', '#cdb478'); x.strokeStyle = 'rgba(120,90,40,.5)'; x.lineWidth = 4; x.beginPath(); x.arc(160, 215, 26, 0.3, 2.8); x.stroke(); x.beginPath(); x.arc(150, 320, 50, -0.2, 1.1); x.stroke(); x.save(); x.translate(150, 130); x.rotate(0.3); x.fillStyle = '#8a4a3a'; x.fillRect(-42, -36, 84, 72); x.fillStyle = '#5c6c54'; x.fillRect(-6, -12, 38, 34); x.strokeStyle = '#efe2ba'; x.lineWidth = 4; x.setLineDash([9, 7]); x.strokeRect(-37, -31, 74, 62); x.strokeRect(-2, -8, 30, 26); x.restore(); });
  const ms = new THREE.Shape(); ms.absarc(0, 0, R, 0.95, -0.95 + Math.PI * 2, false); ms.absarc(0.082, 0, 0.1221, -1.527, 1.527 - Math.PI * 2, true); const mg = new THREE.ExtrudeGeometry(ms, { depth: 0.008, bevelEnabled: false, curveSegments: 40 }), mu = mg.attributes.uv, mp = mg.attributes.position; for (let i = 0; i < mu.count; i++) mu.setXY(i, 0.5 + mp.getX(i) / (2 * R), 0.5 + mp.getY(i) / (2 * R)); const mm = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ map: mc, roughness: 0.9, emissive: 0xffe0a0, emissiveMap: mc, emissiveIntensity: 0.12 })); mm.castShadow = true; moon.add(mm); moon.position.set(...MOON); const str = MOON[1] + 0.146; moon.add(piece(m.bone, limbs([-0.03, 0.146, 0.004], [-0.03, roof(MOON[0]) - str + 0.146, 0.004], 0.0014)));
  // a lantern on the tie beam
  const lamp = new THREE.Group(), q = new Kit(); lamp.position.set(0, 2.02, -0.98); q.add(m.brass, limbs([0, 0.2, 0], [0, 0.42, 0], 0.005)); q.lathe(m.brass, [[0.075, 0.1], [0.082, 0.1], [0.05, 0.16], [0.02, 0.18], [0.018, 0.2], [0, 0.2]], [0, 0, 0], { seg: 28 }); q.lathe(m.brass, [[0, -0.09], [0.05, -0.09], [0.08, -0.075], [0.078, -0.06], [0, -0.06]], [0, 0, 0], { seg: 28 }); for (let i = 0; i < 4; i++) q.add(m.brass, limbs([Math.sin(i * 1.571) * 0.076, -0.07, Math.cos(i * 1.571) * 0.076], [Math.sin(i * 1.571) * 0.076, 0.105, Math.cos(i * 1.571) * 0.076], 0.0045)); lamp.add(q.build());
  const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa850, emissiveIntensity: 1.5, roughness: 0.5, transparent: true, opacity: 0.9 })); pane.position.y = 0.02; lamp.add(pane);
  return { kite, moon, lamp };
}

/** the firm's mail, which finds you everywhere */
export function buildPost(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...MAIL); g.rotation.y = Math.PI; const top = roof(MAIL[0]) - MAIL[1] + 0.06;
  k.add(m.brass, cyl(0.055, top - 0.33, 28), { at: [0, (top + 0.33) / 2, 0.07] }); for (const y of [0.36, 0.7]) k.add(m.brass, torus(0.057, 0.008, 34, 8), { at: [0, y, 0.07], rot: [Math.PI / 2, 0, 0] }); k.lathe(m.brass, [[0.06, 0.01], [0.084, -0.05], [0.082, -0.055], [0.075, -0.05], [0.05, 0]], [0, 0.34, 0.07]);
  k.box(m.walnut, [0.36, 0.022, 0.24], [0, -0.13, 0.12]); for (const x of [-0.14, 0.14]) k.box(m.walnut, [0.03, 0.14, 0.16], [x, -0.2, 0.08]);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.add(m.oldbrass, limbs([Math.cos(a) * 0.1, -0.117, 0.12 + Math.sin(a) * 0.07], [Math.cos(a) * 0.14, -0.02, 0.12 + Math.sin(a) * 0.1], 0.0018, 0.0018, 5)); } for (const [y, s] of [[-0.02, 1], [-0.07, 0.86]]) k.add(m.oldbrass, torus(0.14 * s, 0.003, 44, 6), { at: [0, y, 0.12], rot: [Math.PI / 2, 0, 0], scale: [1, 0.72, 1] });
  g.add(k.build()); const s = enamel(['MAIL', 'It finds you. It always will.'], 0.24, 0.08, { italic: 1, size: 66 }); s.position.set(0, 0.15, 0.016); g.add(s);
  const can = new THREE.Group(), c = new Kit(); c.add(m.copper, cyl(0.03, 0.15, 24), { rot: [0, 0, Math.PI / 2] }); for (const x of [-0.07, 0.07]) c.add(m.leather, cyl(0.034, 0.018, 24), { at: [x, 0, 0], rot: [0, 0, Math.PI / 2] }); can.add(c.build());
  const l = card(canvasTexture(160, 60, (x, a, b) => { paperGround(x, a, b); x.font = `26px ${TYPE}`; x.fillStyle = '#2a1c10'; x.textAlign = 'center'; x.fillText('THE APPRAISER', a / 2, 38, 146); }), 0.08, 0.03); l.position.set(0, 0.005, 0.0312); can.add(l); can.position.set(0.01, -0.075, 0.13); can.rotation.set(-0.35, 0.3, 0.12); g.add(can);
  return { g, can };
}
