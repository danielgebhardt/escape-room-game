/** The Mainspring: a coil of blue steel in a brass drum, on a stand, with a shutter over the shaft that winds it. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, write } from '../../gfx/draw.ts';
import { box, cyl, gear, Kit, lerp, limbs, torus } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { keyModel, keyTag } from '../../room/picture.ts';
import { RADIUS, SPRING } from './plan.ts';

const TURNS = 11, N = 640, DEEP = 0.17, THICK = 0.0045;
/** Lays the coil: 0 = run down, all of it out against the drum; 1 = wound tight round the shaft. */
function lay(g: THREE.BufferGeometry, tight: number) {
  const p = g.attributes.position as THREE.BufferAttribute, nn = g.attributes.normal as THREE.BufferAttribute;
  const v = (i: number, k: number, x: number, y: number, z: number, a: number, b: number, c: number) => { const q = i * 8 + k; p.setXYZ(q, x, y, z); nn.setXYZ(q, a, b, c); };
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = u * TURNS * Math.PI * 2 + tight * 4, e = lerp(0.36, 1.5, tight), r = lerp(0.075, RADIUS - 0.045, Math.pow(u, e)) * (1 + 0.012 * Math.sin(a * 0.37 + u * 9) * (1 - u)), c = Math.cos(a), s = Math.sin(a), o = r + THICK / 2, n = r - THICK / 2, z = DEEP / 2;
    v(i, 0, c * o, s * o, z, c, s, 0); v(i, 1, c * o, s * o, -z, c, s, 0); v(i, 2, c * n, s * n, z, -c, -s, 0); v(i, 3, c * n, s * n, -z, -c, -s, 0); v(i, 4, c * o, s * o, z, 0, 0, 1); v(i, 5, c * n, s * n, z, 0, 0, 1); v(i, 6, c * o, s * o, -z, 0, 0, -1); v(i, 7, c * n, s * n, -z, 0, 0, -1);
  }
  p.needsUpdate = nn.needsUpdate = true;
}
export function buildSpring(m: Mats) {
  const root = new THREE.Group(), k = new Kit(); root.position.set(...SPRING);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 24), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * 24), 3));
  const ix: number[] = []; for (let i = 0; i < N; i++) for (const [a, b] of [[0, 1], [3, 2], [5, 4], [6, 7]]) { const p = i * 8, q = p + 8; ix.push(p + a, p + b, q + a, q + a, p + b, q + b); } g.setIndex(ix); lay(g, 0.08);
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x2c4a86, roughness: 0.24, metalness: 1, clearcoat: 0.5, clearcoatRoughness: 0.15, iridescence: 0.5, iridescenceIOR: 1.8, side: THREE.DoubleSide, envMapIntensity: 1.5 });
  const coil = new THREE.Mesh(g, blue); coil.castShadow = coil.receiveShadow = true; coil.frustumCulled = false; const turner = new THREE.Group(); turner.add(coil); root.add(turner);
  // the drum: two rings and what holds them apart
  for (const z of [-0.11, 0.11]) { k.add(m.brass, torus(RADIUS + 0.02, 0.022, 90, 12), { at: [0, 0, z] }); k.add(m.oldbrass, torus(RADIUS + 0.055, 0.008, 90, 8), { at: [0, 0, z] }); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; k.add(m.brass, cyl(0.009, 0.22, 10), { at: [Math.cos(a) * (RADIUS + 0.02), Math.sin(a) * (RADIUS + 0.02), 0], rot: [Math.PI / 2, 0, 0] }); }
  // the bridge in front and the wheel behind
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 3, r = RADIUS + 0.02; k.add(m.brass, limbs([Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.135], [Math.cos(a) * r, Math.sin(a) * r, 0.125], 0.017, 0.012)); k.add(m.brass, cyl(0.022, 0.03, 18), { at: [Math.cos(a) * r, Math.sin(a) * r, 0.128], rot: [Math.PI / 2, 0, 0] }); }
  k.lathe(m.brass, [[0, 0.0], [0.125, 0.0], null, [0.125, 0.02], [0.11, 0.03], [0.105, 0.024], [0, 0.024]], [0, 0, 0.125], { rot: [Math.PI / 2, 0, 0], seg: 60 });
  k.box(m.steel, [0.026, 0.026, 0.05], [0, 0, 0.168], { bevel: 0.002 }); k.add(m.steel, cyl(0.03, 0.4, 20), { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.06] });
  const wheel = new THREE.Group(); { const w = new Kit(); w.add(m.oldbrass, gear(48, RADIUS + 0.11, 0.03, { spokes: 6, hub: 0.12, hole: 0.03, rim: 0.07 }), { at: [0, 0, -0.03] }); wheel.add(w.build()); } wheel.position.z = -0.2; root.add(wheel);
  // a smaller train going down into the floor
  const small: THREE.Group[] = []; for (const [x, y, r, t] of [[0.5, -0.76, 0.2, 14], [-0.42, -0.86, 0.13, 10]]) { const w = new Kit(); w.add(m.brass, gear(t, r, 0.024, { spokes: 5, hub: 0.04, hole: 0.012, rim: 0.03 })); const q = new THREE.Group(); q.add(w.build()); q.position.set(x, y, -0.215); root.add(q); small.push(q); k.add(m.steel, cyl(0.012, 0.12, 12), { at: [x, y, -0.2], rot: [Math.PI / 2, 0, 0] }); }
  // the stand
  const H = SPRING[1];
  for (const z of [-0.17, 0.17]) { for (const s of [-1, 1]) { k.add(m.iron, limbs([s * 0.34, -0.55, z * 0.8], [s * 0.62, -H + 0.09, z * 1.5], 0.024, 0.034)); k.add(m.iron, limbs([s * 0.62, -H + 0.09, z * 1.5], [0, -0.68, z * 0.75], 0.012)); } }
  for (const s of [-1, 1]) k.box(m.iron, [0.16, 0.09, 0.72], [s * 0.62, -H + 0.045, 0], { bevel: 0.02 }); k.box(m.walnut, [1.6, 0.05, 0.9], [0, -H + 0.015, 0], { grain: 'x', bevel: 0.012 });
  // pipes and wires that go from here to everything else
  for (let i = 0; i < 7; i++) { const x = -0.36 + i * 0.12; k.add(i % 2 ? m.copper : m.brass, cyl(0.011, 0.5, 10), { at: [x, -H + 0.28, -0.36] }); k.add(m.brass, cyl(0.018, 0.02, 12), { at: [x, -H + 0.05, -0.36] }); }
  k.box(m.iron, [0.9, 0.03, 0.05], [0, -H + 0.53, -0.36], { bevel: 0.006 });
  root.add(k.build());
  // how much is left in it
  const dial = new THREE.Group(); dial.position.set(0, RADIUS + 0.16, 0.12); { const q = new Kit(); q.lathe(m.brass, [[0, -0.01], [0.115, -0.01], [0.12, 0], [0.115, 0.018], [0.104, 0.02], [0.1, 0.008], [0, 0.008]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 60 }); q.add(m.brass, cyl(0.02, 0.1, 16), { at: [0, -0.13, -0.01] }); dial.add(q.build()); }
  const face = card(canvasTexture(512, 512, (x, w) => { x.fillStyle = '#ece2c8'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.strokeStyle = '#26343c'; x.lineWidth = 5; for (let i = 0; i <= 20; i++) { const a = -Math.PI * 1.2 + (i / 20) * Math.PI * 1.4, l = i % 5 ? 14 : 32; x.beginPath(); x.moveTo(Math.cos(a) * 214, Math.sin(a) * 214); x.lineTo(Math.cos(a) * (214 - l), Math.sin(a) * (214 - l)); x.stroke(); } x.strokeStyle = '#a02418'; x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 226, -Math.PI * 1.2, -Math.PI * 1.02); x.stroke(); write(x, ['WOUND'], 118, 20, 40); write(x, ['DOWN'], -118, 20, 40); write(x, ['The Mainspring'], 0, 118, 48, { italic: true }); }), 0.2, 0.2, { rough: 0.4 });
  face.geometry.dispose(); face.geometry = new THREE.CircleGeometry(0.1, 48); face.position.z = 0.009; dial.add(face);
  const needle = new THREE.Group(); needle.add(new Kit().add(m.black, box(0.006, 0.082, 0.002, 0.0005), { at: [0, 0.03, 0] }).add(m.black, cyl(0.009, 0.006, 18), { rot: [Math.PI / 2, 0, 0] }).build()); needle.position.z = 0.014; dial.add(needle); root.add(dial);
  // the shutter
  const shutter = new THREE.Group(); { const q = new Kit(); q.lathe(m.brass, [[0, 0], [0.086, 0], [0.09, 0.004], [0.086, 0.01], [0.07, 0.012], [0, 0.012]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 50 }); shutter.add(q.build()); }
  const word = card(canvasTexture(512, 512, (x, w, h) => { x.fillStyle = '#b48a44'; x.fillRect(0, 0, w, h); write(x, ['PROPERTY OF', '', '(to be settled)'], w / 2, h / 2, 64, { color: '#1d1408', font: FELL }); x.strokeStyle = '#1d1408'; x.lineWidth = 4; x.beginPath(); x.moveTo(110, 256); x.lineTo(402, 256); x.stroke(); }), 0.132, 0.132, { rough: 0.35, metal: 0.85 });
  word.geometry.dispose(); word.geometry = new THREE.CircleGeometry(0.066, 48); word.position.z = 0.0125; shutter.add(word); shutter.position.set(0, 0, 0.198); const swing = new THREE.Group(); swing.position.set(0, 0.105, 0); shutter.position.y = -0.105; swing.add(shutter); root.add(swing);
  // key No. 1, once it is in for good
  const key = new THREE.Group(); { const q = keyModel(m), t = keyTag(m); q.rotation.x = -Math.PI / 2; q.scale.setScalar(2.5); q.position.z = 0.075; t.scale.setScalar(2.2); t.position.set(0.03, -0.02, 0.17); key.add(q, t); } key.position.z = 0.17; key.visible = false; root.add(key);
  return { root, turner, wheel, small, needle, swing, key, coil, tighten: (t: number) => { lay(g, t); needle.rotation.z = lerp(Math.PI * 0.64, -Math.PI * 0.62, t); } };
}
