/** The things you carry: their models, names, pictures for the bar, and holding one up to look at it. */
import * as THREE from 'three';
import type { Engine } from '../core/engine.ts';
import { ease, tween } from '../core/tween.ts';
import { canvasTexture, card, FELL, paperGround, write } from '../gfx/draw.ts';
import { release } from '../gfx/discard.ts';
import { box, cyl, gear, Kit, piece, torus } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { SONG } from '../puzzles/bird.ts';
import { buildEgg } from '../room/bird.ts';
import { buildEmber } from '../room/cabinet.ts';
import { buildKnob } from '../room/doors.ts';
import { keyModel, keyTag } from '../room/picture.ts';
import { ticketModel } from '../room/reception.ts';
import type { Item, ReceivingItem } from '../story/state.ts';
import { CONSERVATORY_THINGS } from '../things/conservatory.ts';
import { HALL_THINGS } from '../things/hall.ts';
import { KITCHEN_THINGS } from '../things/kitchen.ts';
import { MODEL_THINGS } from '../things/model.ts';
import { NURSERY_THINGS } from '../things/nursery.ts';
import type { Thing } from '../things/thing.ts';
import { WINDING_THINGS } from '../things/winding.ts';

const OWN: Record<ReceivingItem, { name: string; line: string }> = {
  smallkey: { name: 'A small key', line: 'Small, plain and a little apologetic. It was made for glass, not for doors.' },
  ember: { name: 'An ember in a bottle', line: 'It has been burning in there for seven years. It is warm, and it seems pleased to be carried.' },
  windkey: { name: 'A winding key', line: 'A square socket, for winding machines. There is a tag on it, with something on each side.' },
  egg: { name: 'A brass egg', line: 'It is heavier than an egg should be. There is a seam around the middle.' },
  gear: { name: 'A copper gear', line: 'It was folded up in the egg like something about to hatch. It must be missing from somewhere.' },
  ticket: { name: 'A ticket', line: 'Number one. I have never been number one at anything, so I am trying not to bend it.' },
  knob: { name: 'A door handle', line: 'Brass, with a moth on the front and a square shaft at the back.' },
  note: { name: 'A note from the coat', line: '' },
  sheet: { name: 'A sheet of music', line: '' },
};
const REST: Record<Exclude<Item, ReceivingItem>, Thing> = { ...HALL_THINGS, ...KITCHEN_THINGS, ...CONSERVATORY_THINGS, ...MODEL_THINGS, ...NURSERY_THINGS, ...WINDING_THINGS };
export const THINGS: Record<Item, { name: string; line: string }> = { ...OWN, ...REST };
/** colors of the five bells, lowest first; the same ones are on the sheet and on the bird's tail */
export const TINT = [0x7fa0c8, 0x7fc0b0, 0xb8c878, 0xd8a860, 0xc87868];

function smallKey(m: Mats) {
  const k = new Kit();
  k.add(m.oldbrass, torus(0.0095, 0.0021, 30, 10), { at: [0, 0.021, 0], scale: [1.15, 1, 1] });
  k.add(m.oldbrass, cyl(0.0021, 0.034, 12), { at: [0, -0.004, 0] }); k.add(m.oldbrass, cyl(0.0034, 0.003, 14), { at: [0, 0.0105, 0] });
  for (const [y, w] of [[-0.018, 0.009], [-0.0125, 0.006]]) k.box(m.oldbrass, [w, 0.0036, 0.0022], [w / 2, y, 0], { bevel: 0.0004 });
  return k.build();
}
/** The sheet from behind the moth: where each note stands says which bell the bird should sing. */
export function sheetCanvas(): HTMLCanvasElement {
  return canvasTexture(900, 1180, (x, w, h) => {
    paperGround(x, w, h, '#eee1be', '#ccb27c');
    const ink = '#2a1a0e';
    write(x, ['Air for a Small Brass Bird'], w / 2, 120, 70, { font: FELL });
    write(x, ['What he is to sing. How you get him to is your own affair.'], w / 2, 190, 32, { italic: true });
    x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = 'round';
    const L = 120, R = w - 90, base = 770, gap = 92;
    // five wires, a bell at the head of each: big and low, small and high
    for (let i = 0; i < 5; i++) {
      const y = base - i * gap;
      x.lineWidth = 3; x.beginPath(); x.moveTo(L + 20, y); x.lineTo(R, y); x.stroke();
      const s = 1.2 - i * 0.12;
      x.fillStyle = `#${TINT[i].toString(16).padStart(6, '0')}`; x.beginPath(); x.moveTo(L - 34 * s, y + 26 * s); x.quadraticCurveTo(L - 22 * s, y + 8 * s, L - 22 * s, y - 12 * s); x.quadraticCurveTo(L - 16 * s, y - 32 * s, L, y - 34 * s); x.quadraticCurveTo(L + 16 * s, y - 32 * s, L + 22 * s, y - 12 * s); x.quadraticCurveTo(L + 22 * s, y + 8 * s, L + 34 * s, y + 26 * s); x.closePath(); x.fill(); x.fillStyle = '#fff8e2'; x.lineWidth = 1.5; for (let n = 0; n <= i; n++) { x.beginPath(); x.arc(L + (n - i / 2) * 11, y + 14 * s, 4.5, 0, 7); x.fill(); x.stroke(); } x.lineWidth = 3.5; x.stroke();
    }
    // the notes are feathers
    SONG.forEach((n, i) => {
      const cx = 268 + i * 128, y = base - n * gap;
      x.save(); x.translate(cx, y); x.rotate(0.35);
      x.fillStyle = `#${TINT[n].toString(16).padStart(6, '0')}`; x.beginPath(); x.moveTo(0, 54); x.bezierCurveTo(-46, 20, -40, -40, 0, -74); x.bezierCurveTo(40, -40, 46, 20, 0, 54); x.fill(); x.lineWidth = 4; x.stroke();
      x.lineWidth = 3; x.beginPath(); x.moveTo(0, 78); x.lineTo(0, -52); x.stroke();
      for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(0, 34 - k * 18); x.lineTo(-20 + k * 2, 14 - k * 18); x.moveTo(0, 34 - k * 18); x.lineTo(20 - k * 2, 14 - k * 18); x.stroke(); }
      x.restore();
    });
    // the perch he sits on, one place for each note
    const py = 930;
    x.lineWidth = 7; x.beginPath(); x.moveTo(200, py); x.lineTo(R - 10, py); x.stroke();
    for (let i = 0; i < 5; i++) { x.lineWidth = 6; x.beginPath(); x.moveTo(262 + i * 128, py - 13); x.lineTo(262 + i * 128, py + 13); x.stroke(); }
    x.lineWidth = 4; x.beginPath(); x.ellipse(262, py - 40, 22, 26, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(272, py - 74, 14, 0, 7); x.stroke(); x.beginPath(); x.moveTo(286, py - 76); x.lineTo(300, py - 72); x.lineTo(285, py - 68); x.stroke(); x.beginPath(); x.moveTo(243, py - 30); x.lineTo(216, py - 12); x.stroke();
    write(x, ['He answers every bell, but he is never in the same mood twice.', 'He moves along. So must you.'], w / 2, 1040, 36, { italic: true });
  }).image as HTMLCanvasElement;
}
export function itemModel(m: Mats, i: Item): THREE.Group {
  const g = new THREE.Group(), own = (REST as Partial<Record<Item, Thing>>)[i];
  if (own) { g.add(own.model(m)); return g; }
  if (i === 'smallkey') g.add(smallKey(m));
  if (i === 'ember') { const e = buildEmber(m); e.position.y = -0.036; g.add(e); }
  if (i === 'windkey') { const k = keyModel(m); k.position.y = -0.006; const t = keyTag(m); t.position.set(0.024, -0.016, 0.006); t.scale.setScalar(0.95); g.add(k, t, piece(m.plain(0x8a1a18, 0.7), torus(0.0125, 0.0011, 30, 6), { at: [0.0165, 0.0145, 0.004], rot: [0.3, 0.3, 0] })); }
  if (i === 'egg') { const e = buildEgg(m); e.top.name = 'top'; e.low.name = 'low'; g.add(e.g); }
  if (i === 'gear') { const k = new Kit(); k.add(m.copper, gear(24, 0.054, 0.009, { spokes: 5, hole: 0.0036, hub: 0.0108 }), { at: [0, 0, -0.0045] }); k.add(m.brass, torus(0.0062, 0.0014, 20, 6), { at: [0, 0, 0.0047] }); k.add(m.plain(0xb02a1c, 0.4), cyl(0.0036, 0.0016, 14), { at: [0, 0.0475, 0.0049], rot: [Math.PI / 2, 0, 0] }); g.add(k.build()); }
  if (i === 'ticket') g.add(ticketModel());
  if (i === 'knob') { const k = buildKnob(m); k.position.z = -0.03; g.add(k); }
  if (i === 'note') { const c = card(canvasTexture(256, 256, (x, w, h) => { paperGround(x, w, h, '#ecdfba', '#cbb27e'); x.strokeStyle = 'rgba(40,25,12,.75)'; x.lineWidth = 3; for (let l = 0; l < 8; l++) { x.beginPath(); for (let q = 0; q < 40; q++) x.lineTo(28 + q * 5, 40 + l * 24 + Math.sin(q * 1.7 + l * 3) * 4 + Math.sin(q * 0.6 + l) * 2); if (l === 7) x.lineTo(130, 212); x.stroke(); } }), 0.09, 0.09); g.add(c, piece(m.paper, box(0.09, 0.09, 0.0008, 0.0002), { at: [0, 0, -0.001] })); }
  if (i === 'sheet') { const t = new THREE.CanvasTexture(sheetCanvas()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; g.add(card(t, 0.08, 0.105), piece(m.paper, box(0.08, 0.105, 0.0008, 0.0002), { at: [0, 0, -0.001] })); }
  return g;
}
/** how each is turned for its picture, and how big it is held */
const POSES: Record<ReceivingItem, [number, number, number, number]> = { smallkey: [0, 0.35, -0.7, 1.5], ember: [0.25, 0.3, 0.12, 1], windkey: [0, 0.3, -0.35, 1.05], egg: [0.3, 0.4, 0.35, 1.6], gear: [-0.35, 0.45, 0, 0.68], ticket: [-0.3, 0.35, 0.18, 1.4], knob: [0.3, -0.5, 0, 0.85], note: [-0.2, 0.3, 0.12, 0.85], sheet: [-0.2, 0.3, 0.1, 0.8] };
const POSE = (i: Item) => (REST as Partial<Record<Item, Thing>>)[i]?.pose ?? POSES[i as ReceivingItem];

/** Draws every item once into a small picture. */
export function drawIcons(e: Engine, m: Mats, list: readonly Item[]): Record<Item, string> {
  const N = 168, r = e.renderer, out = {} as Record<Item, string>;
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(20, 1, 0.01, 5);
  c.position.set(0, 0, 0.3);
  s.environment = e.scene.environment; s.environmentIntensity = 2.4;
  const k = new THREE.DirectionalLight(0xffdcae, 5); k.position.set(0.4, 0.8, 0.9); const f = new THREE.DirectionalLight(0x9fc0ff, 1.6); f.position.set(-1, -0.1, 0.5); s.add(k, f);
  const a = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, samples: 4 }), b = new THREE.WebGLRenderTarget(N, N);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: a.texture } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ vec4 c = texture2D(t,u); vec3 v = c.rgb*1.1; v = (v*(2.51*v+.03))/(v*(2.43*v+.59)+.14); gl_FragColor = vec4(pow(clamp(v,0.,1.),vec3(1./2.2)), max(c.a, clamp(max(v.r,max(v.g,v.b))*1.5,0.,1.))); }' }));
  q.frustumCulled = false;
  const qs = new THREE.Scene(); qs.add(q);
  const px = new Uint8Array(N * N * 4), cv = document.createElement('canvas'); cv.width = cv.height = N;
  const x = cv.getContext('2d')!, col = new THREE.Color(), al = r.getClearAlpha(); r.getClearColor(col); r.setClearColor(0, 0);
  for (const i of list) {
    const g = itemModel(m, i), [rx, ry, rz, sc] = POSE(i);
    g.rotation.set(rx, ry, rz); g.scale.setScalar(sc * 0.98); s.add(g);
    r.setRenderTarget(a); r.clear(); r.render(s, c); r.setRenderTarget(b); r.clear(); r.render(qs, c);
    r.readRenderTargetPixels(b, 0, 0, N, N, px);
    const d = x.createImageData(N, N);
    for (let y = 0; y < N; y++) d.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
    x.putImageData(d, 0, 0);
    out[i] = cv.toDataURL('image/png');
    release(g, m);
  }
  r.setRenderTarget(null); r.setClearColor(col, al); a.dispose(); b.dispose();
  return out;
}

/** A thing in your hand, in front of the eye. */
export class Hand {
  readonly at = new THREE.Group();
  private spin = new THREE.Group();
  item: Item | null = null;
  model: THREE.Group | null = null;
  k = 0;
  constructor(private e: Engine, private m: Mats) { this.at.add(this.spin); this.at.visible = false; e.scene.add(this.at); }
  take(i: Item) {
    if (this.model) release(this.model, this.m);
    this.item = i; this.model = itemModel(this.m, i);
    this.model.traverse((o) => { o.castShadow = false; });
    this.spin.rotation.set(0, 0, 0);
    const [rx, ry, rz, s] = POSE(i);
    this.spin.quaternion.setFromEuler(new THREE.Euler(rx, ry, rz)); this.spin.scale.setScalar(s);
    this.spin.add(this.model);
    this.at.visible = true;
  }
  drop() { if (this.model) release(this.model, this.m); this.model = null; this.item = null; this.at.visible = false; }
  turn(dx: number, dy: number) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(dy * 0.009, dx * 0.009, 0));
    this.spin.quaternion.premultiply(q);
  }
  /** Turns the thing back to how it was when it was picked up. */
  upright() {
    const a = this.spin.quaternion.clone(), [x, y, z] = POSE(this.item!), b = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
    return a.angleTo(b) < 0.02 ? Promise.resolve() : tween(0.35, (k) => { this.spin.quaternion.slerpQuaternions(a, b, k); }, ease.io);
  }
  tick(t: number) {
    if (!this.item) return;
    const c = this.e.camera, d = 0.42, h = 2 * d * Math.tan((c.fov * Math.PI) / 360), s = (Math.min(h * 0.72, h * c.aspect * 0.85) / 0.105);
    this.at.position.set(0, h * (0.07 - (1 - this.k) * 0.8) + Math.sin(t * 1.3) * h * 0.006, -d).applyQuaternion(c.quaternion).add(c.position);
    this.at.quaternion.copy(c.quaternion); this.at.scale.setScalar(s);
  }
}
