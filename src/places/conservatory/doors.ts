/** Four glass doors with a winter behind each, and one wooden door that leads back into the house. */
import * as THREE from 'three';
import { canvasTexture, card, write } from '../../gfx/draw.ts';
import { LIGHTNING, TIME } from '../../gfx/fx.ts';
import { box, cyl, frame, Kit, limbs, torus, tube, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { YEARS, type Year } from '../../puzzles/winters.ts';
import { DOORS, EAVES, side } from './plan.ts';
import type { Skins } from './shell.ts';

export const NAMES = ['First Winter', 'Second Winter', 'Last Winter', 'This Winter'] as const;
const W = 1.1, H = 2.2;
/** how a winter is seen through its door: the eye of the little camera stands in the doorway */
export const PEEP = { w: 288, h: 384, tan: 0.86 };
/** a small sign for each winter: a seed, a shoot, a crystal, a bolt */
export function emblem(x: CanvasRenderingContext2D, y: Year, cx: number, cy: number, r: number, color: string) {
  x.save(); x.translate(cx, cy); x.strokeStyle = x.fillStyle = color; x.lineWidth = r * 0.14; x.lineCap = x.lineJoin = 'round';
  const line = (...p: number[]) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i] * r, p[i + 1] * r); x.stroke(); };
  if (y === 0) { x.beginPath(); x.ellipse(0, 0.1 * r, r * 0.42, r * 0.62, 0, 0, 7); x.stroke(); line(0, -0.5, 0, -0.95); }
  if (y === 1) { line(0, 0.95, 0, -0.1); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0.1 * r); x.quadraticCurveTo(s * r * 0.15, -0.7 * r, s * r * 0.85, -0.75 * r); x.quadraticCurveTo(s * r * 0.8, 0.05 * r, 0, 0.1 * r); x.stroke(); } }
  if (y === 2) for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); line(0, 0, 0, -0.95); line(-0.25, -0.85, 0, -0.55, 0.25, -0.85); }
  if (y === 3) line(0.25, -0.95, -0.35, 0.1, 0.2, 0.02, -0.2, 0.95);
  x.restore();
}
const plate = (y: Year) => canvasTexture(768, 176, (x, w, h) => {
  x.fillStyle = '#20382c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9c48c'; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24); x.lineWidth = 2; x.strokeRect(22, 22, w - 44, h - 44);
  write(x, [NAMES[y]], w / 2, h / 2 + 4, 92, { color: '#f0e2b8', max: 480 }); emblem(x, y, 84, h / 2, 42, '#e6d096'); emblem(x, y, w - 84, h / 2, 42, '#e6d096');
});
const RAIL: P2[] = [[0, 0.004], [0.012, 0.016], [0.03, 0.018], [0.036, 0.006]];

export interface Door { root: THREE.Group; leaf: THREE.Group; glass: THREE.ShaderMaterial; view: THREE.WebGLRenderTarget }
export function buildDoors(s: Skins, m: Mats, noise: THREE.Texture): { root: THREE.Group; doors: Door[]; house: THREE.Group; peep: THREE.PerspectiveCamera } {
  const root = new THREE.Group(), doors: Door[] = [];
  for (const y of YEARS) {
    const w = side(DOORS[y]), g = new THREE.Group(); g.position.set(...w.at); g.rotation.set(...w.rot); root.add(g);
    const k = new Kit();
    // jambs, a lintel and the plate over it
    for (const t of [-1, 1]) { k.box(s.paint, [0.09, EAVES - 0.1, 0.13], [t * (W / 2 + 0.05), (EAVES - 0.1) / 2, 0], { bevel: 0.01 }); k.lathe(s.paint, [[0.03, 0], [0.034, 0.06], [0.02, 0.1], [0.018, 2.1], [0.034, 2.14], [0.036, 2.22], [0, 2.22]], [t * (W / 2 + 0.05), 0, 0.075], { seg: 14 }); }
    k.box(s.paint, [W + 0.2, 0.07, 0.15], [0, H + 0.06, 0.01], { bevel: 0.01 }); k.box(s.limestone, [W + 0.24, 0.05, 0.3], [0, 0.0, 0.02], { bevel: 0.012 });
    k.box(s.brass, [0.98, 0.25, 0.02], [0, H + 0.27, 0.05], { bevel: 0.006 });
    for (const t of [-1, 1]) k.add(s.paint, tube([[t * 0.52, H + 0.1, 0.03], [t * 0.6, H + 0.22, 0.03], [t * 0.5, H + 0.42, 0.03], [t * 0.3, H + 0.45, 0.03], [t * 0.2, H + 0.42, 0.03]], 0.011, 22, 6));
    g.add(k.build());
    const c = card(plate(y), 0.93, 0.213, { rough: 0.35 }); c.position.set(0, H + 0.27, 0.0615); g.add(c);
    // the leaf turns on its left side
    const leaf = new THREE.Group(); leaf.position.set(-W / 2, 0, 0); g.add(leaf);
    const l = new Kit(), X = W / 2;
    for (const x of [0.045, W - 0.045]) l.box(s.paint, [0.08, H - 0.06, 0.045], [x, H / 2 + 0.03, 0], { bevel: 0.008 });
    for (const [yy, h] of [[0.12, 0.16], [0.62, 0.08], [H - 0.03, 0.08]]) l.box(s.paint, [W - 0.1, h, 0.045], [X, yy, 0], { bevel: 0.008 });
    l.box(s.paint, [W - 0.14, 0.4, 0.014], [X, 0.38, 0], { bevel: 0.002 }); l.add(s.paint, frame(W - 0.3, 0.28, RAIL), { at: [X, 0.39, 0.007] });
    l.add(s.paint, torus(0.1, 0.009, 30, 6), { at: [X, 0.39, 0.014], cast: false }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; l.add(s.paint, torus(0.045, 0.006, 18, 5), { at: [X + Math.cos(a) * 0.053, 0.39 + Math.sin(a) * 0.053, 0.014], cast: false }); }
    l.box(s.paint, [0.02, H - 0.72, 0.022], [X, (H + 0.63) / 2 - 0.02, 0.006], { bevel: 0.004 }); for (const yy of [1.13, 1.65]) l.box(s.paint, [W - 0.1, 0.02, 0.022], [X, yy, 0.006], { bevel: 0.004 });
    for (const x of [0.29, 0.81]) l.add(s.paint, torus(0.235, 0.011, 26, 6, Math.PI), { at: [x, 1.86, 0.006], cast: false });
    l.box(s.brass, [0.05, 0.2, 0.01], [W - 0.05, 1.04, 0.027], { bevel: 0.004 }); l.lathe(s.brass, [[0, 0], [0.012, 0], [0.011, 0.02], [0.026, 0.034], [0.03, 0.05], [0.02, 0.064], [0, 0.068]], [W - 0.05, 1.07, 0.03], { rot: [Math.PI / 2, 0, 0], seg: 24 });
    for (const yy of [0.3, 1.1, 1.95]) l.add(s.brass, cyl(0.013, 0.09, 12), { at: [0.0, yy, 0.028] });
    leaf.add(l.build());
    const view = new THREE.WebGLRenderTarget(PEEP.w, PEEP.h, { type: THREE.HalfFloatType, samples: 2 });
    const glass = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { t: TIME, bolt: LIGHTNING, view: { value: view.texture }, uNz: { value: noise }, wake: { value: 0 }, own: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, seen: { value: new THREE.Color(0, 0, 0) }, eye: { value: new THREE.Vector3() }, frost: { value: 0 }, amb: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 lp; varying vec2 vUv; uniform vec3 eye; varying vec3 le; void main(){ vUv = uv; lp = position; le = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */ `varying vec3 lp, le; varying vec2 vUv; uniform sampler2D view, uNz; uniform float t, bolt, wake, own, frost; uniform vec3 tint, seen, amb;
void main(){ vec3 d = normalize(lp-le); vec4 n = texture2D(uNz, lp.xy*.9), n2 = texture2D(uNz, lp.xy*3.7);
  // as if the other room began right behind the pane; three meters in is where most of it stands
  vec2 q = lp.xy - vec2(0., 1.5) + d.xy/max(-d.z,.2)*2.6; vec2 u = q/(2.6*${PEEP.tan.toFixed(2)})*vec2(${(PEEP.h / PEEP.w).toFixed(4)},1.)*.5+.5; u += (n.rg-.5)*.006;
  vec3 c = texture2D(view, clamp(u, .004, .996)).rgb; vec2 o = abs(u-.5)*2.; c *= 1.-.6*smoothstep(.9,1.25,max(o.x,o.y));
  vec3 mist = tint*(.16+.22*n.r); vec2 e2 = min(vUv, 1.-vUv)*vec2(1.0,1.6); float e = min(e2.x,e2.y); float edge = smoothstep(.13,.0,e+(n2.r-.5)*.05);
  c = mix(c*1.12 + mist*.10, mist*1.25, edge*.55); c += tint*.05*(.5+.5*sin(t*1.3+lp.y*3.))*edge;
  vec3 asleep = amb*(.10+.13*n.r)+amb*.5*edge*n2.g; c = mix(asleep, c, wake);
  // the door of the winter you are in shows only the garden
  c = mix(c, seen*(.55+.5*n.r)+amb*.45*edge+vec3(.5,.6,.8)*bolt*.3, own);
  gl_FragColor = vec4(c, 1.); }`,
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.68).translate(0, (H + 0.63) / 2 - 0.02, 0), glass); p.position.x = X; leaf.add(p);
    doors.push({ root: g, leaf, glass, view });
  }
  // the door to the hall, which was made for a house
  const w = side(4), house = new THREE.Group(); house.position.set(...w.at); house.rotation.set(...w.rot); root.add(house);
  const k = new Kit();
  k.box(m.walnut, [1.02, 2.14, 0.05], [0, 1.08, 0], { bevel: 0.004 }); for (const t of [-1, 1]) k.box(m.walnut, [0.12, 2.3, 0.16], [t * 0.57, 1.15, 0.01], { bevel: 0.012 }); k.box(m.walnut, [1.34, 0.16, 0.2], [0, 2.3, 0.02], { bevel: 0.014 }); k.box(m.walnut, [1.44, 0.05, 0.25], [0, 2.4, 0.03], { bevel: 0.014 });
  k.box(s.limestone, [1.3, 0.05, 0.34], [0, 0, 0.04], { bevel: 0.012 }); k.box(m.walnut, [1.2, 0.3, 0.05], [0, 2.56, -0.01], { bevel: 0.01 });
  for (const [x, y, ww, hh] of [[-0.24, 1.55, 0.3, 0.86], [0.24, 1.55, 0.3, 0.86], [-0.24, 0.55, 0.3, 0.62], [0.24, 0.55, 0.3, 0.62]]) { k.add(m.walnut, frame(ww, hh, [[0, 0.002], [0.008, 0.016], [0.022, 0.02], [0.034, 0.012], [0.04, 0]]), { at: [x, y, 0.025] }); k.add(m.gold, frame(ww - 0.02, hh - 0.02, [[0, 0.002], [0.004, 0.005], [0.008, 0.002]]), { at: [x, y, 0.026], cast: false }); }
  k.box(m.brass, [0.07, 0.24, 0.008], [0.43, 1.05, 0.03], { bevel: 0.003 }); k.lathe(m.brass, [[0, 0], [0.012, 0], [0.011, 0.024], [0.028, 0.038], [0.032, 0.054], [0.022, 0.07], [0, 0.074]], [0.43, 1.09, 0.032], { rot: [Math.PI / 2, 0, 0], seg: 28 });
  k.add(m.brass, limbs([-0.5, 1.8, 0.03], [-0.5, 1.95, 0.03], 0.012)); k.add(m.brass, limbs([-0.5, 0.3, 0.03], [-0.5, 0.45, 0.03], 0.012));
  house.add(k.build());
  const sign = card(canvasTexture(512, 128, (x, ww, h) => { x.fillStyle = '#caa45a'; x.fillRect(0, 0, ww, h); x.strokeStyle = '#4a3212'; x.lineWidth = 5; x.strokeRect(9, 9, ww - 18, h - 18); write(x, ['To the House'], ww / 2, h / 2 + 3, 72, { color: '#2e1d0a' }); }), 0.42, 0.105, { rough: 0.35, metal: 0.6 }); sign.position.set(0, 2.55, 0.02); house.add(sign);
  void box;
  return { root, doors, house, peep: new THREE.PerspectiveCamera((Math.atan(PEEP.tan) * 360) / Math.PI, PEEP.w / PEEP.h, 0.05, 40) };
}
