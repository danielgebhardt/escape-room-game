/** The west wall: a lead lion with a tap in him, his basin, the copper pipe from the roof, the stone acorn, and two pots that were once alike. */
import * as THREE from 'three';
import { TIME } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, limbs, torus, tube, type V3 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { carve, egg, limb, melt, mirror, sculpt, type Sdf } from '../../gfx/sculpt.ts';
import { canModel, puttyModel, tinModel } from '../../things/conservatory.ts';
import { EAVES, on, RING, RINGY, roof, side } from './plan.ts';
import type { Skins } from './shell.ts';

/** falling water: a thin rope of it, brighter where it breaks */
export function stream(pts: V3[], r: number): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(tube(pts, r, 26, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: TIME, amb: { value: new THREE.Color(0.5, 0.6, 0.7) } },
    vertexShader: 'varying vec2 vUv; varying vec3 n, v; uniform float t; void main(){ vUv = uv; vec3 p = position + normal*sin(uv.x*50.-t*22.)*.0016; vec4 q = modelViewMatrix*vec4(p,1.); v = -q.xyz; n = normalMatrix*normal; gl_Position = projectionMatrix*q; }',
    fragmentShader: 'varying vec2 vUv; varying vec3 n, v; uniform float t; uniform vec3 amb; void main(){ float f = pow(1.-abs(dot(normalize(n),normalize(v))),1.6); float s = .5+.5*sin(vUv.x*70.-t*30.+vUv.y*60.); gl_FragColor = vec4(amb*(.5+1.3*f+.5*s*s), .28+.5*f+.18*s); }' }));
  return m;
}
/** a lock of a mane: a tube that runs out to a point */
function curl(pts: V3[], r: number): THREE.BufferGeometry { const seg = 14, side = 8, g = tube(pts, r, seg, side), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const c = new THREE.Vector3(), k = Math.min(1, 1.12 - (i / seg) ** 1.6) * (i === seg ? 0.05 : 1); for (let j = 0; j < side; j++) c.add(new THREE.Vector3().fromBufferAttribute(p, i * (side + 1) + j)); c.divideScalar(side); for (let j = 0; j <= side; j++) { const q = i * (side + 1) + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, c.y + (p.getY(q) - c.y) * k, c.z + (p.getZ(q) - c.z) * k); } } g.computeVertexNormals(); return g; }
export function buildLion(s: Skins, m: Mats) {
  const root = new THREE.Group(), w = side(6); root.position.set(...w.at); root.rotation.set(...w.rot);
  const k = new Kit();
  // a stone slab, and a half-round basin on a foot
  k.box(s.limestone, [0.78, 1.36, 0.1], [0, 0.72, 0.09], { bevel: 0.012 }); k.box(s.limestone, [0.9, 0.08, 0.16], [0, 1.43, 0.1], { bevel: 0.016 }); k.add(s.limestone, cyl(0.36, 0.09, 40), { at: [0, 1.44, 0.07], rot: [Math.PI / 2, 0, 0] });
  k.lathe(s.limestone, [[0, 0], [0.24, 0], [0.24, 0.05], [0.15, 0.1], [0.13, 0.24], [0.2, 0.3], [0.38, 0.38], [0.45, 0.5], [0.46, 0.56], [0.44, 0.58], null, [0.4, 0.58], [0.38, 0.5], [0.25, 0.42], [0, 0.4]], [0, 0, 0.3], { seg: 56 });
  // the pipe: from the gutter at the top down the roof and the wall, to a mouth over the basin
  const top: V3[] = [], q0 = on(6, 0, 0, 0); void q0; for (let i = 0; i <= 8; i++) { const [r, y] = roof(1 - i / 8); top.push([0.66 + 0.02 * i * 0, y - 0.075, 3.3 - (r * Math.cos(Math.PI / 8) - 0.05)]); } void RING; void RINGY;
  top[0][0] = 0.3; top[1][0] = 0.5;
  k.add(s.copper, tube([...top, [0.66, EAVES - 0.35, 0.08], [0.66, 2.0, 0.1], [0.66, 1.3, 0.1]], 0.024, 90, 10)); k.add(s.copper, tube([[0.66, 1.32, 0.1], [0.66, 1.02, 0.1], [0.62, 0.92, 0.16], [0.52, 0.86, 0.24], [0.428, 0.778, 0.298]], 0.027, 34, 12));
  for (const y of [1.3, 1.95, 2.55]) { k.add(s.copper, torus(0.027, 0.008, 22, 7), { at: [0.66, y, 0.1], rot: [Math.PI / 2, 0, 0] }); k.box(s.iron, [0.09, 0.02, 0.05], [0.66, y - 0.03, 0.06], { bevel: 0.003 }); }
  const D: V3 = [0.425, 0.775, 0.3]; k.add(s.copper, torus(0.028, 0.006, 22, 7), { at: D, rot: [0.75 - Math.PI, 0, 0.62] });
  // the acorn's pillar
  k.lathe(s.limestone, [[0, 0], [0.17, 0], null, [0.17, 0.06], [0.13, 0.09], [0.115, 0.13], [0.11, 0.5], [0.13, 0.55], [0.16, 0.57], null, [0.16, 0.62], null, [0, 0.62]], [-0.86, 0, 0.42], { seg: 8 });
  root.add(k.build());
  // ---- the lion
  const face: Sdf = carve(0.012, melt(0.035, egg([0, 0, 0], [0.12, 0.125, 0.07]), egg([0, -0.055, 0.055], [0.062, 0.05, 0.05]), mirror(egg([0.034, -0.045, 0.085], [0.034, 0.027, 0.028])), mirror(egg([0.05, 0.056, 0.058], [0.04, 0.016, 0.026], -0.38)), limb([0, 0.05, 0.06], [0, -0.02, 0.105], 0.02, 0.026), mirror(egg([0.102, 0.112, 0.02], [0.036, 0.038, 0.024])), egg([0, -0.115, 0.05], [0.036, 0.024, 0.03])), egg([0, -0.083, 0.1], [0.03, 0.017, 0.045]), mirror(egg([0.047, 0.024, 0.082], [0.02, 0.012, 0.022], -0.25)));
  const L = new Kit(); L.add(s.lead, sculpt(face, [-0.16, -0.16, -0.05], [0.16, 0.17, 0.16], 0.0075));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 15 + r * 2; i++) { const a = (i / (15 + r * 2)) * 6.283 + r * 0.2, R = 0.128 + r * 0.026, l = 0.1 + 0.03 * Math.sin(i * 2.7 + r) + (Math.sin(a) < -0.3 ? 0.03 : 0), z = 0.05 - r * 0.02; L.add(s.lead, curl([[Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05), z], [Math.cos(a + 0.05) * (R + l * 0.35), Math.sin(a + 0.05) * (R + l * 0.35), z + 0.012], [Math.cos(a + 0.2) * (R + l * 0.75), Math.sin(a + 0.2) * (R + l * 0.75), z - 0.005], [Math.cos(a + 0.42) * (R + l), Math.sin(a + 0.42) * (R + l), 0.004]], 0.027 - r * 0.002)); }
  L.add(m.brass, tube([[0, -0.083, 0.08], [0, -0.083, 0.13], [0, -0.1, 0.15]], 0.011, 12, 10)); L.box(m.brass, [0.05, 0.012, 0.012], [0, -0.05, 0.135], { bevel: 0.003 }); L.add(m.brass, cyl(0.005, 0.03, 10), { at: [0, -0.066, 0.13] });
  const lion = L.build(); lion.position.set(0, 1.12, 0.17); lion.scale.setScalar(1.12); root.add(lion);
  const mouth: V3 = [0, 1.005, 0.34];
  const pour = stream([mouth, [0, 0.9, 0.37], [0, 0.7, 0.385], [0, 0.528, 0.39]], 0.011); root.add(pour);
  const gush = stream([[D[0], D[1], D[2]], [D[0] - 0.05, D[1] - 0.04, D[2] + 0.02], [D[0] - 0.085, D[1] - 0.14, D[2] + 0.03], [D[0] - 0.095, 0.528, D[2] + 0.035]], 0.02); root.add(gush);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.395, 44), new THREE.MeshPhysicalMaterial({ color: 0x16302f, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.525, 0.3); root.add(water);
  const ice = new THREE.MeshPhysicalMaterial({ color: 0xbfd8e6, roughness: 0.16, transparent: true, opacity: 0.82, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.6 });
  const film = new THREE.Mesh(new THREE.CircleGeometry(0.395, 44), new THREE.MeshPhysicalMaterial({ color: 0x71858f, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.6 })); film.rotation.x = -Math.PI / 2; film.position.set(0, 0.53, 0.3); root.add(film);
  const drip = (p: V3, l: number, r: number): [THREE.BufferGeometry, V3] => [limbs([0, 0, 0], [0, -l, 0], r, 0.001, 9), p];
  const frozen = new THREE.Group(); { const q = new Kit(); q.add(ice, tube([mouth, [0, 0.9, 0.368], [0.01, 0.72, 0.385], [0, 0.53, 0.39]], 0.024, 20, 9)); for (const [g, p] of [drip([0.03, 1.0, 0.33], 0.2, 0.014), drip([-0.03, 1.01, 0.33], 0.13, 0.012), drip([-0.2, 1.4, 0.18], 0.22, 0.014), drip([-0.28, 1.4, 0.18], 0.13, 0.011), drip([0.15, 1.4, 0.18], 0.17, 0.013), drip([0.31, 1.4, 0.18], 0.25, 0.015), drip([0.05, 1.4, 0.18], 0.09, 0.01)]) q.add(ice, g, { at: p }); q.add(ice, ball(1, 20), { at: [0, 0.545, 0.36], scale: [0.2, 0.05, 0.16] }); frozen.add(q.build()); } root.add(frozen);
  const icicle = new THREE.Group(); { const q = new Kit(); for (const [g, p] of [drip([D[0], D[1], D[2]], 0.2, 0.017), drip([D[0] + 0.02, D[1] + 0.01, D[2] - 0.01], 0.12, 0.012)]) q.add(ice, g, { at: p }); icicle.add(q.build()); } root.add(icicle);
  // what stops the pipe: fresh, and as hard as the stone
  const plug = puttyModel(m); plug.scale.setScalar(1.25); plug.position.set(D[0] - 0.005, D[1] - 0.008, D[2] + 0.004); root.add(plug);
  // ---- the acorn: whole; split round a heart of ice; in halves
  const A: V3 = [-0.86, 0.62, 0.42], nut = (half: number): THREE.Group => { const q = new Kit(), arc = half ? Math.PI : Math.PI * 2;
    q.lathe(s.lime2, [[0, 0], [0.03, 0.004], [0.075, 0.03], [0.115, 0.085], [0.128, 0.15], [0.122, 0.21]], [0, 0, 0], { seg: 40 }); void arc;
    q.lathe(s.lime2, [[0.12, 0.2], [0.148, 0.205], [0.156, 0.225], [0.146, 0.26], [0.11, 0.3], [0.06, 0.325], [0.03, 0.33], null, [0.022, 0.33], [0.02, 0.29]], [0, 0, 0], { seg: 40 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 18 - r * 3; i++) { const a = (i / (18 - r * 3)) * 6.283 + r * 0.2, R = [0.152, 0.138, 0.11, 0.074][r], y = [0.232, 0.266, 0.297, 0.32][r]; q.add(s.lime2, ball(1, 7), { at: [Math.cos(a) * R, y, Math.sin(a) * R], scale: [0.021, 0.011, 0.021] }); }
    if (!half) q.add(m.black, cyl(0.021, 0.004, 20), { at: [0, 0.3315, 0] }); return q.build(); };
  const acorn = new THREE.Group(); acorn.position.set(...A); root.add(acorn);
  const whole = nut(0); acorn.add(whole);
  const full = new THREE.Mesh(new THREE.CircleGeometry(0.02, 18), new THREE.MeshPhysicalMaterial({ color: 0x27454c, roughness: 0.02, clearcoat: 1 })); full.rotation.x = -Math.PI / 2; full.position.y = 0.3345; acorn.add(full);
  // halves: the same stone cut by a plane on each side
  const halves = [-1, 1].map((t) => { const g = nut(1), plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0); void plane; g.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; const p = q.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getX(i) * t < 0) p.setX(i, 0.004 * t * Math.sin(p.getY(i) * 90)); p.needsUpdate = true; });
    const q = new Kit(); const sh = new THREE.Shape(); ([[0, 0], [0.03, 0.004], [0.075, 0.03], [0.115, 0.085], [0.128, 0.15], [0.122, 0.2], [0.15, 0.215], [0.146, 0.26], [0.11, 0.3], [0.03, 0.33], [0, 0.33]] as [number, number][]).forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); for (const [a, b] of [[-0.03, 0.33], [-0.11, 0.3], [-0.146, 0.26], [-0.15, 0.215], [-0.122, 0.2], [-0.128, 0.15], [-0.115, 0.085], [-0.075, 0.03], [-0.03, 0.004]]) sh.lineTo(a, b); sh.closePath(); const hole = new THREE.Path(); hole.absellipse(0, 0.16, 0.078, 0.095, 0, 6.283, true); sh.holes.push(hole);
    const face = new THREE.ShapeGeometry(sh, 24); q.add(s.lime2, face, { rot: [0, -t * Math.PI / 2, 0], at: [0.001 * t, 0, 0] }); const bowl = new THREE.SphereGeometry(1, 24, 16, 0, Math.PI); q.add(m.plain(0x4a4438, 0.95), bowl, { at: [0, 0.16, 0], rot: [0, t * Math.PI / 2, 0], scale: [0.078, 0.095, 0.07] }); g.add(q.build()); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh && (x.material as THREE.Material).name !== '') void 0; }); acorn.add(g); return g; });
  const core = new THREE.Mesh(ball(1, 24), ice); core.scale.set(0.074, 0.093, 0.07); core.position.y = 0.16; acorn.add(core); const bulge = new THREE.Mesh(ball(1, 20), ice); bulge.scale.set(0.03, 0.035, 0.03); bulge.position.y = 0.345; acorn.add(bulge);
  const tin = tinModel(m); acorn.add(tin);
  // ---- the pots, and the can under the lion
  const pot = (x: number, z: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g); return g; }, P: [number, number][] = [[0, 0], [0.085, 0], [0.12, 0.2], [0.136, 0.2], [0.14, 0.255], [0.122, 0.255], [0.105, 0.04]];
  const made = (rot = 0, y = 0) => { const q = new Kit(); q.lathe(s.clay, [P[0], P[1], null, P[2], null, P[3], P[4], null, P[5], P[6]], [0, y, 0], { rot: [rot, 0, 0], seg: 36 }); return q.build(); };
  const wetPot = pot(0.62, 0.62), dryPot = pot(0.96, 0.5); dryPot.add(made(Math.PI, 0.256));
  const goodPot = made(); wetPot.add(goodPot); const potWater = new THREE.Mesh(new THREE.CircleGeometry(0.118, 30), water.material); potWater.rotation.x = -Math.PI / 2; potWater.position.y = 0.235; wetPot.add(potWater); const potIce = new THREE.Mesh(new THREE.CircleGeometry(0.118, 30), film.material); potIce.rotation.x = -Math.PI / 2; potIce.position.y = 0.238; wetPot.add(potIce);
  const split = new THREE.Group(); wetPot.add(split); { for (let i = 0; i < 3; i++) { const q = new Kit(), g = new THREE.LatheGeometry([[0.07, 0.01], [0.085, 0.004], [0.12, 0.2], [0.136, 0.2], [0.14, 0.255], [0.122, 0.255], [0.09, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 14, 0, 1.85); q.add(s.clay, g); const b = q.build(), a = 0.93 + i * 2.094; b.rotation.y = i * 2.094; b.position.set(Math.sin(a) * 0.03, 0, Math.cos(a) * 0.03); b.rotation.order = 'YXZ'; split.add(b); } }
  const block = new THREE.Mesh(cyl(0.085, 0.25, 26, 0.12), ice); block.position.y = 0.135; split.add(block);
  const can = canModel(m, false); can.scale.setScalar(4.2); can.position.set(-0.2, 0.145, 0.86); can.rotation.y = -0.5; root.add(can);
  const rusted = canModel(m, false); rusted.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh) q.material = s.iron; }); rusted.scale.setScalar(4.2); rusted.position.set(-0.2, 0.118, 0.8); rusted.rotation.set(Math.PI / 2 - 0.1, 0.35, 0.3); root.add(rusted);
  void box;
  return { root, pour, gush, water, film, frozen, icicle, plug, acorn, whole, full, halves, core, bulge, tin, wetPot, dryPot, goodPot, potWater, potIce, split, block, can, rusted, mouth, nose: D };
}
