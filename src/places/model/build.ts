/** Puts the Model Room together: the room, the model of it on the table, and everything that stands in both at once. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';
import { dust, Flame, halo } from '../../gfx/fx.ts';
import { box, cyl, Kit, limbs, piece, torus, tube, type V3 } from '../../gfx/geo.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import type { Mats } from '../../gfx/mats.ts';
import { FIGURES, type Figure } from '../../puzzles/watchers.ts';
import { buildWatcher, EYE, type Watcher } from '../../things/audience.ts';
import { buildCheese, buildDollLamp, buildGreatKey, buildStairKey, buildThimble } from '../../things/model.ts';
import { buildHand, buildMouse } from './creature.ts';
import { buildBench, buildCarrier, buildCupboardDoors, buildDish, buildLamp, buildTable, buildTin, buildWardrobe } from './furniture.ts';
import { buildHouse, toy } from './house.ts';
import { ATTIC, CUPBOARD, FRONT, H, inward, KEYWALL, LAMP, polar, POST, R, rad, ROOMS, S, TABLE, WARDROBE } from './plan.ts';
import { buildShell } from './shell.ts';

/** One thing in two sizes: `big` in the room, `small` in the attic of the model. Both are always in the same place. */
export interface Twin { big: THREE.Object3D; small: THREE.Object3D; set(f: (o: THREE.Object3D) => void): void }
/** how far the roof lifts, and how far the wardrobe's and the cupboard's doors swing */
export const ROOF = -3.0, SWING = 1.95;
/** a spot on or before the wall, `x` to the right as one faces it */
export const byWall = (deg: number, r: number, y: number, x = 0): V3 => { const p = polar(deg, r, y), a = rad(deg); return [p[0] - Math.cos(a) * -x, y, p[2] + Math.sin(a) * x]; };

const BEAM = `varying vec3 n, v; varying float u; void main(){ u = position.z; vec4 q = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-q.xyz); gl_Position = projectionMatrix*q; }`;
/** the light of a pair of eyes: a thin cone along z, one metre long, and the pool where it falls on the floor */
function beams() {
  const g = new THREE.CylinderGeometry(0.085, 0.04, 1, 20, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  const cone = new THREE.ShaderMaterial({ vertexShader: BEAM, fragmentShader: `varying vec3 n, v; varying float u; uniform float power; void main(){ float e = pow(abs(dot(normalize(n),normalize(v))),1.6); gl_FragColor = vec4(vec3(1.,.8,.45)*e*(1.-u*.55)*power, 1.); }`, uniforms: { power: { value: 0.24 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const pool = new THREE.ShaderMaterial({ vertexShader: `varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 p; uniform float power; void main(){ float d = length(p); gl_FragColor = vec4(vec3(1.,.78,.42)*(smoothstep(1.,.2,d)*.8+smoothstep(.12,.0,abs(d-.86))*.5)*power, 1.); }`, uniforms: { power: { value: 0.55 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  return { beam: () => new THREE.Mesh(g, cone), pool: () => { const o = new THREE.Mesh(new THREE.CircleGeometry(1, 32), pool); o.rotation.x = -Math.PI / 2; o.scale.setScalar(0.25); return o; } };
}

export async function buildScene(e: Engine, m: Mats, step: (k: number) => Promise<void>) {
  const scene = e.scene, mini = new THREE.Group();
  mini.position.set(...ATTIC); mini.scale.setScalar(S); scene.add(mini);
  const twins: Twin[] = [];
  const twin = (big: THREE.Object3D, small: THREE.Object3D = big.clone(true)): Twin => { scene.add(big); mini.add(small); const t = { big, small, set: (f: (o: THREE.Object3D) => void) => { f(big); f(small); } }; twins.push(t); return t; };

  const shell = buildShell(m);
  scene.add(shell.room, shell.front); mini.add(shell.room.clone(true), shell.skin, shell.shut);
  const roof = twin(shell.roof);
  await step(0.3);
  const house = buildHouse(m); scene.add(house.body, house.shaft, ...house.leaves);
  await step(0.4);
  const table = buildTable(m); twin(table);
  { // the model in the model, standing open, and the one inside that
    const l = house.leaves.map((x) => { const c = x.clone(true); c.rotation.y = (x.name === 'left' ? -1 : 1) * 2.5; return c; });
    mini.add(toy([house.body, ...l])); const again = toy([shell.room, shell.skin]); again.position.set(...ATTIC); again.scale.setScalar(S); mini.add(again);
  }
  await step(0.48);
  const bench = buildBench(m), tin = buildTin(m); tin.position.set(0, 0.079, 0); tin.name = 'tin'; bench.box.add(tin); bench.lids.forEach((l, i) => (l.name = `lid${i}`));
  const benches = twin(bench.root);
  const wardrobe = twin(buildWardrobe(m)), cupboard = twin(buildCupboardDoors(m)), dish = twin(buildDish(m));
  await step(0.55);
  // the lamp: its flame is a small program of its own, so each size gets one
  const lb = buildLamp(m), flame = lb.getObjectByName('flame') as Flame; flame.removeFromParent();
  const ls = lb.clone(true), flame2 = new Flame([0, LAMP[1] - 0.07, 0], 0.09, 0.16); lb.add(flame); ls.add(flame2);
  const lamp = twin(lb, ls), glow = (lb.getObjectByName('glow') as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material;
  // scrapes on the boards where the wardrobe goes
  { const k = new Kit(), pale = m.plain(0xa98a62, 0.8); for (const [r, o] of [[2.72, 0], [2.69, 2], [3.05, 1]]) for (let i = 0; i < 3; i++) { const a0 = WARDROBE.from + 9 + o + i * 1.3, a1 = WARDROBE.to + 8 - o * 2 - i * 3; k.add(pale, tube(Array.from({ length: 14 }, (_, j) => polar(a0 + ((a1 - a0) * j) / 13, r + i * 0.014 + Math.sin(j * 1.7) * 0.004, 0.0015)), 0.0045 - i * 0.001, 40, 4), { scale: [1, 0.4, 1], cast: false }); } twin(k.build()); }
  // the great key on its hooks, and the clean wood where it hung
  const kp = byWall(KEYWALL.deg, R - 0.06, KEYWALL.y), greatKey = twin(buildGreatKey(m)); greatKey.set((o) => { o.position.set(...kp); o.rotation.set(0, inward(KEYWALL.deg)[1], 0); });
  { const k = new Kit(); k.in(polar(KEYWALL.deg, R, KEYWALL.y), inward(KEYWALL.deg), () => { for (const x of [-0.075, 0.075]) { k.add(m.oldbrass, tube([[x, 0.115, 0], [x, 0.095, 0.05], [x, 0.09, 0.1], [x, 0.125, 0.115]], 0.011, 16, 8)); k.add(m.oldbrass, cyl(0.03, 0.01, 16), { at: [x, 0.115, 0.005], rot: [Math.PI / 2, 0, 0] }); } }); twin(k.build()); }
  const ghost = (() => { const o = buildGreatKey(m), pale = new THREE.MeshStandardMaterial({ color: 0xb8ccec, roughness: 0.9, transparent: true, opacity: 0.3, depthWrite: false }); o.traverse((x) => { const q = x as THREE.Mesh; if (q.isMesh) { q.material = pale; q.castShadow = q.receiveShadow = false; } }); o.scale.z = 0.02; o.position.set(...byWall(KEYWALL.deg, R - 0.012, KEYWALL.y)); o.rotation.y = inward(KEYWALL.deg)[1]; return twin(o); })();
  await step(0.62);
  // ---- the figures, their eyes and what the eyes fall on
  const B = beams(), figures = {} as Record<Figure, Twin & { w: Watcher; beam: Twin; pool: Twin }>;
  for (const f of FIGURES) { const w = buildWatcher(m, f); figures[f] = Object.assign(twin(w.g), { w, beam: twin(B.beam(), B.beam()), pool: twin(B.pool(), B.pool()) }); await step(0.65); }
  const thimble = twin(buildThimble(m)), cheese = twin(buildCheese(m));
  const lying = twin(buildStairKey(m)), glint = halo([0, 0.03, 0], 0.5, 0xffd890, 0.35); lying.big.add(glint); const glint2 = glint.clone(); glint2.scale.setScalar(0.26); glint2.position.set(0, 0, 0.02);
  await step(0.72);
  // ---- Inch, three times: running about in the model, and at dinner in both sizes
  const runner = buildMouse(m, false, buildStairKey(m)); runner.g.scale.setScalar(S); scene.add(runner.g);
  await step(0.78);
  const eater = buildMouse(m, true, buildStairKey(m)); eater.key.name = 'key'; eater.key.add(glint2); const inch = twin(eater.g);
  const hand = buildHand(m); hand.visible = false; scene.add(hand);
  await step(0.84);
  const lamps = [0, 1].map(() => { const o = buildDollLamp(m); o.add(halo([0, 0.011, 0], 0.13, 0xffb050, 0.5)); scene.add(o); return o; });
  const carrier = buildCarrier(m); carrier.position.set(...byWall(POST.deg, R - 0.1, POST.y - 0.08)); scene.add(carrier);
  // the audience's paper, propped up in the cupboard
  const sheet = twin(piece(m.paper, box(0.2, 0.27, 0.002, 0.0005))); sheet.set((o) => { o.position.set(...byWall(CUPBOARD.deg, R + 0.27, CUPBOARD.y - CUPBOARD.h / 2 + 0.14, 0.1)); o.rotation.set(-0.12, inward(CUPBOARD.deg)[1], 0.05, 'YXZ'); });
  scene.add(dust(110, [-2.4, 0.2, -2.2], [2.4, 2.6, 2.2]));

  // ---------------------------------------------------------------- light
  // glass a little less than clear: a perfect mirror beside a flame would outshine everything in the pictures taken of the room
  const pane = m.glass.clone(); pane.roughness = 0.24; scene.traverse((o) => { const x = o as THREE.Mesh; if (x.material === m.glass) x.material = pane; });
  const Q = e.tier.shadow, spot = (c: number, at: V3, to: V3, a: number, pen: number, size: number, near: number, far: number) => spotLight(scene, c, at, to, a, pen, size, near, far);
  const L = {
    moon: spot(0x9fc0ee, [-1.5, 4.7, -8.2], [0.35, 0, 0.9], 0.12, 0.3, Q / 2, 4, 14),
    lamp: spot(0xffc080, [LAMP[0] - 0.25, LAMP[1] + 0.75, LAMP[2] - 0.15], [0.75, 0, 0.75], 1.12, 0.5, Q, 0.4, 7),
    model: spot(0xffd8a8, [0.75, 2.95, 0.35], [0, 0.98, TABLE.z], 0.4, 0.55, Q, 1, 4.2),
    near: pointLight(scene, 0xffa850, [LAMP[0], LAMP[1] + 0.02, LAMP[2]], 7),
    fill: pointLight(scene, 0xffc890, [0.9, 2.4, 1.2], 8),
    mini: pointLight(scene, 0xffb060, [ATTIC[0] + LAMP[0] * S, ATTIC[1] + LAMP[1] * S, ATTIC[2] + LAMP[2] * S], 0.7),
    carry: pointLight(scene, 0xffd2a0, [0, 1.5, 0], 3.2),
    doll0: new THREE.SpotLight(0xffb458, 0, 1.6, 0.3, 0.45, 2), doll1: new THREE.SpotLight(0xffb458, 0, 1.6, 0.3, 0.45, 2),
  };
  for (const l of [L.doll0, L.doll1]) scene.add(l, l.target);
  L.model.shadow.normalBias = 0.002; L.model.shadow.bias = -0.0004; L.model.shadow.radius = 1.6;
  scene.environmentIntensity = 1.2; const sky = new THREE.HemisphereLight(0x6f8cb8, 0x4a3420, 0.4); scene.add(sky); e.exposure = 1.5;
  /** puts the light of a doll's lamp before the room it stands in, so that it falls into no other */
  const shine = (i: number, room: keyof typeof ROOMS) => { const l = i ? L.doll1 : L.doll0, b = ROOMS[room]; l.position.set(b.at[0], b.at[1] + b.h * 0.75, FRONT + 0.34); l.target.position.set(b.at[0], b.at[1] + b.h * 0.42, b.at[2] - 0.05); l.angle = Math.atan((Math.min(b.w * 0.5, 0.17)) / 0.42); };
  const throwback = roomLight(e, [0.1, 1.5, 0.6]);
  // what is above the open roof: this same room, seen from the attic of the model
  const above = new THREE.WebGLCubeRenderTarget(e.quality === 'low' ? 512 : 768, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(0.05, 30, above);
  // and above that one, once more: seen from so far below that it is only a ring of light
  const further = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), eye2 = new THREE.CubeCamera(4.3, 30, further);
  eye.position.set(0, 0.5, TABLE.z + 0.12); eye2.position.set(0, -4, 0);
  const hidden = [mini, table, house.body, house.shaft, ...house.leaves, runner.g, ...lamps, hand, lying.big, ...FIGURES.flatMap((f) => [figures[f].big, figures[f].beam.big, figures[f].pool.big])];
  const lookUp = (hide: THREE.Object3D[]) => {
    const l = [...hidden, ...hide], v = l.map((o) => o.visible), old = scene.background, r = roof.big.rotation.x; l.forEach((o) => (o.visible = false)); roof.big.rotation.x = ROOF; scene.background = new THREE.Color(0x05070b);
    eye2.update(e.renderer, scene); scene.background = further.texture; eye.update(e.renderer, scene); l.forEach((o, i) => (o.visible = v[i])); roof.big.rotation.x = r; scene.background = old;
  };
  const shadows = () => { for (const l of [L.moon, L.lamp, L.model]) l.shadow.needsUpdate = true; };
  const carryTo = (c: THREE.PerspectiveCamera) => { L.carry.position.set(0.22, 0.2, 0.05).applyQuaternion(c.quaternion).add(c.position); };
  return { mini, shell, roof, house, bench, benches, tin, wardrobe, cupboard, dish, lamp, flames: [flame, flame2], glow, greatKey, ghost, figures, thimble, cheese, lying, glint, runner, eater, inch, hand, lamps, carrier, sheet, lights: L, sky, shine, reflect: throwback.reflect, above, lookUp, shadows, carryTo, dispose: () => { throwback.dispose(); above.dispose(); further.dispose(); } };
}
export type Scene = Awaited<ReturnType<typeof buildScene>>;
export { CUPBOARD, EYE, H }; void limbs; void torus;
