/** The round bed in the middle: its stone rim with the winter clock, the earth, the pole, and what lies in it or on it. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, write } from '../../gfx/draw.ts';
import { halo } from '../../gfx/fx.ts';
import { ball, cyl, Kit, limbs, reseed, rnd, torus } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { beansModel } from '../../things/conservatory.ts';
import { emblem } from './doors.ts';
import { BED, EMBER, LABEL, PACKET, POLE } from './plan.ts';
import type { Skins } from './shell.ts';

const wobble = (x: number, z: number) => 0.02 * Math.sin(x * 7 + 1) * Math.cos(z * 6) + 0.012 * Math.sin(x * 17 + z * 13);
/** an uneven round sheet; `f` gives the height at x, z */
function sheet(r: number, f: (x: number, z: number, d: number) => number, rings = 16, seg = 56): THREE.BufferGeometry {
  const pos: number[] = [0, f(0, 0, 0), 0], uv: number[] = [0, 0], idx: number[] = [];
  for (let i = 1; i <= rings; i++) for (let k = 0; k < seg; k++) { const d = i / rings, a = (k / seg) * Math.PI * 2, x = Math.cos(a) * r * d, z = Math.sin(a) * r * d; pos.push(x, f(x, z, d), z); uv.push(x, z); }
  for (let k = 0; k < seg; k++) idx.push(0, 1 + ((k + 1) % seg), 1 + k);
  for (let i = 0; i < rings - 1; i++) for (let k = 0; k < seg; k++) { const a = 1 + i * seg + k, b = 1 + i * seg + ((k + 1) % seg); idx.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** the plant label: the same words, new or six years old */
const labelFace = (old: boolean) => canvasTexture(420, 180, (x, w, h) => {
  x.fillStyle = old ? '#7d7058' : '#dcc89a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(60,40,20,${old ? 0.16 : 0.05})`; x.fillRect(0, Math.sin(i * 77) * h * 0.5 + h / 2, w, 1 + (i % 3)); }
  write(x, ['Lily. Four winters.', 'Planted by me.'], w / 2, h / 2, 50, { italic: true, color: old ? '#2c2418' : '#2a1c10', lead: 1.25 }); if (old) { x.fillStyle = 'rgba(125,112,88,.32)'; x.fillRect(0, 0, w, h); }
});
export function buildBed(s: Skins, m: Mats) {
  reseed(77);
  const root = new THREE.Group(), k = new Kit();
  k.lathe(s.limestone, [[1.02, 0], null, [1.02, 0.05], [0.99, 0.07], [0.95, 0.09], null, [0.94, 0.32], null, [0.96, 0.34], [1.0, 0.37], [1.01, 0.4], [1.0, 0.43], [0.97, 0.445], null, [0.84, 0.445], [0.81, 0.435], [0.8, 0.41], null, [0.8, 0.25]], [0, 0, 0], { seg: 72 });
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.24) continue; k.box(s.limestone, [0.17, 0.17, 0.02], [Math.cos(a) * 0.945, 0.205, Math.sin(a) * 0.945], { rot: [0, Math.PI / 2 - a, 0], bevel: 0.006 }); k.add(s.limestone, torus(0.05, 0.011, 18, 6), { at: [Math.cos(a) * 0.957, 0.205, Math.sin(a) * 0.957], rot: [0, Math.PI / 2 - a, 0] }); }
  k.add(s.earth, sheet(0.83, (x, z, d) => BED.earth + wobble(x, z) * (1 - d * d) + 0.02 * (1 - d) - d ** 8 * 0.02));
  for (let i = 0; i < 60; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.76; k.add(s.earth, ball(1, 7), { at: [Math.cos(a) * r, BED.earth + 0.01 + wobble(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r], scale: [0.012 + rnd() * 0.018, 0.01 + rnd() * 0.01, 0.012 + rnd() * 0.016], rot: [0, a, 0] }); }
  // the winter clock, let into the rim
  const clock = new THREE.Group(); clock.position.set(0, 0.31, 1.13); clock.rotation.x = -0.5; root.add(clock);
  const c = new Kit(); c.lathe(m.brass, [[0, -0.05], [0.13, -0.05], null, [0.15, -0.03], [0.156, 0], [0.15, 0.012], [0.138, 0.016], [0.13, 0.01], null, [0, 0.01]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 64 }); c.box(s.limestone, [0.38, 0.36, 0.2], [0, -0.01, -0.125], { bevel: 0.016 });
  clock.add(c.build());
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.128, 48), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: canvasTexture(512, 512, (x, w) => {
    x.fillStyle = '#e8dfc2'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.strokeStyle = '#3a2a18'; x.lineWidth = 5; for (const r of [246, 150]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; x.lineWidth = i % 7 ? 3 : 9; x.beginPath(); x.moveTo(Math.sin(a) * 246, -Math.cos(a) * 246); x.lineTo(Math.sin(a) * (i % 7 ? 230 : 214), -Math.cos(a) * (i % 7 ? 230 : 214)); x.stroke(); }
    for (const y of [0, 1, 2, 3] as const) { const a = (y / 4) * Math.PI * 2 - Math.PI / 4; emblem(x, y, Math.sin(a) * 196, -Math.cos(a) * 196, 34, '#24452f'); }
    x.fillStyle = '#6a5230'; x.font = `italic 30px ${FELL}`; x.textAlign = 'center'; x.fillText('O. Vane, in no hurry', 0, 96);
  }) })); face.position.z = 0.0115; clock.add(face);
  const hand = new THREE.Group(); hand.position.z = 0.017; const hk = new Kit(); hk.box(m.black, [0.007, 0.1, 0.002], [0, 0.04, 0], { bevel: 0.0005 }); hk.add(m.black, torus(0.011, 0.0025, 18, 6), { at: [0, 0.094, 0] }); hk.add(m.black, cyl(0.004, 0.02, 8, 0.0005), { at: [0, 0.113, 0] }); hand.add(hk.build()); clock.add(hand);
  const arbor = new THREE.Group(); arbor.position.z = 0.02; const ak = new Kit(); ak.add(m.brass, cyl(0.019, 0.008, 24), { rot: [Math.PI / 2, 0, 0] }); ak.box(m.steel, [0.0125, 0.0125, 0.03], [0, 0, 0.016], { bevel: 0.0012 }); arbor.add(ak.build()); clock.add(arbor);
  // the pole that came down from the roof
  const pk = new Kit(); pk.add(s.iron, limbs([0, POLE.foot, 0], [0, POLE.top, 0], 0.018, 0.018, 10)); pk.add(s.iron, cyl(0.018, 0.09, 10, 0.002), { at: [0, POLE.top + 0.045, 0] }); for (let y = 0.8; y < POLE.top; y += 0.65) pk.box(s.iron, [0.07, 0.014, 0.02], [0, y, 0], { bevel: 0.002 });
  const pole = pk.build(); root.add(pole);
  // the plant label, as it was written and as it has weathered
  const label = (old: boolean) => { const g = new THREE.Group(), q = new Kit(); q.box(old ? s.bark : m.birch, [0.024, 0.16, 0.007], [0, 0.0, -0.005], { bevel: 0.002 }); q.box(old ? s.bark : m.birch, [0.2, 0.086, 0.007], [0, 0.115, -0.005], { bevel: 0.003 }); const f = card(labelFace(old), 0.192, 0.08); f.position.set(0, 0.115, 0.0002); g.add(q.build(), f); g.position.set(LABEL[0], LABEL[1], LABEL[2]); g.rotation.set(-0.35, 0.22, old ? 0.07 : 0); root.add(g); return g; };
  const newLabel = label(false), oldLabel = label(true);
  // the packet the beans came in, stuck on a stick beside them, the way gardeners do
  const packet = new THREE.Group(); { const q = new Kit(), b = beansModel(m); q.box(m.birch, [0.009, 0.24, 0.009], [0, 0.03, -0.012], { bevel: 0.002 }); b.scale.setScalar(1.7); b.position.y = 0.13; packet.add(q.build(), b); packet.position.set(...PACKET); packet.rotation.set(-0.3, -0.2, 0.05); root.add(packet); }
  // the ember, seen through a crack in the earth
  const ember = new THREE.Group(); ember.position.set(EMBER[0], EMBER[1] + 0.012, EMBER[2]); root.add(ember);
  const ek = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 0.698; ek.add(s.earth, ball(1, 9), { at: [Math.cos(a) * 0.06, 0.004, Math.sin(a) * 0.055], scale: [0.034, 0.02, 0.028], rot: [0, a, 0] }); } ember.add(ek.build());
  const coal = new THREE.Mesh(new THREE.CircleGeometry(0.05, 22), new THREE.MeshStandardMaterial({ color: 0x220800, emissive: 0xff5a14, emissiveIntensity: 5, roughness: 1 })); coal.rotation.x = -Math.PI / 2; coal.position.y = 0.006; ember.add(coal);
  const glow = halo([0, 0.05, 0], 0.7, 0xff6a20, 0.2); ember.add(glow);
  // snow that fell through the roof: whole, or with a ring melted out of it
  const snow = new THREE.Mesh(sheet(0.86, (x, z, d) => BED.earth + 0.02 + 0.085 * (1 - d ** 5) + wobble(x * 0.7 + 2, z * 0.7) * 0.9), m.plain(0xaebccb, 0.85)); snow.receiveShadow = true; root.add(snow);
  const melt = new THREE.Mesh(sheet(0.86, (x, z, d) => BED.earth - 0.05 + 0.125 * THREE.MathUtils.smoothstep(Math.hypot(x - EMBER[0] * 0.5, z - EMBER[2] * 0.6), 0.36, 0.62) * (1 - d ** 6 * 0.6) + wobble(x, z) * 0.6, 20, 64), m.plain(0xaebccb, 0.85)); melt.receiveShadow = true; root.add(melt);
  // what lightning leaves
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(0.4, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(256, 256, (x, w) => { x.translate(w / 2, w / 2); for (let i = 0; i < 40; i++) { x.rotate(0.77); x.strokeStyle = `rgba(4,3,2,${0.2 + (i % 5) * 0.13})`; x.lineWidth = 2 + (i % 4); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(14, 40, (i % 7) * 4 - 12, 60 + (i % 6) * 11); x.stroke(); } const g = x.createRadialGradient(0, 0, 6, 0, 0, 80); g.addColorStop(0, 'rgba(3,2,1,.9)'); g.addColorStop(1, 'rgba(3,2,1,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill(); }) })); scorch.rotation.x = -Math.PI / 2; scorch.position.y = BED.earth + 0.052; root.add(scorch);
  // wet earth, for the winter it is watered
  const damp = new THREE.Mesh(sheet(0.79, (x, z, d) => BED.earth + 0.004 + wobble(x, z) * (1 - d * d) + 0.02 * (1 - d)), new THREE.MeshPhysicalMaterial({ color: 0x0c0704, roughness: 0.12, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false })); damp.receiveShadow = true; root.add(damp);
  root.add(k.build());
  return { root, clock, hand, arbor, pole, newLabel, oldLabel, packet, ember, coal, glow, snow, melt, scorch, damp };
}
