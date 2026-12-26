/** Puts the whole conservatory together, and dresses it as any of its four winters, going by what has been done. */
import * as THREE from 'three';
import { TIERS } from '../../core/engine.ts';
import type { House } from '../../game/place.ts';
import { halo } from '../../gfx/fx.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import { feel, vine, warm, YEARS, type Year } from '../../puzzles/winters.ts';
import { lilyIn } from '../../story/conservatory.ts';
import type { State } from '../../story/state.ts';
import { Aging } from './aging.ts';
import { buildBed } from './bed.ts';
import { buildBench } from './bench.ts';
import { buildDoors } from './doors.ts';
import { buildExtras, LAMPS, SNAIL, TURN } from './extras.ts';
import { leafShape } from './leaves.ts';
import { buildLily } from './lily.ts';
import { buildLion } from './lion.ts';
import { buildLock } from './lock.ts';
import { buildPlants } from './plants.ts';
import { DOORS, on } from './plan.ts';
import { buildShell, makeSkins } from './shell.ts';
import { Fall, Glazing, Outside } from './sky.ts';
import { buildVine } from './vine.ts';
import { LOOKS } from './winters.ts';

export type Room = Awaited<ReturnType<typeof buildRoom>>;
/** a flat pool of colored light on the floor in front of a door */
const pool = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vUv; uniform vec3 c; void main(){ vec2 p = vec2((vUv.x-.5)*2., vUv.y); float w = .55+.4*(1.-p.y); float a = smoothstep(w, w*.35, abs(p.x))*smoothstep(0.,1.,p.y)*p.y; gl_FragColor = vec4(c*a, 1.); }' })); m.rotation.x = -Math.PI / 2; return m; };

export async function buildRoom(house: House, step: (k: number) => Promise<void>) {
  const { e, m } = house, scene = e.scene, max = TIERS[e.quality].tex;
  const aging = new Aging(), skins = makeSkins(e.renderer, m, aging, max);
  await step(0.25);
  const out = new Outside(), shell = buildShell(skins, m), glazing = new Glazing(shell.panes, aging.noise), fall = new Fall(); scene.add(out.mesh, shell.root, glazing.mesh, fall.mesh);
  await step(0.35);
  const doors = buildDoors(skins, m, aging.noise); scene.add(doors.root);
  const leafMat = aging.of(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide }), { snow: 0.7, wet: 0.5, dust: 0.3 }, true), bean = leafShape(0.78, 0.45, 9, 2.0);
  const bed = buildBed(skins, m), vines = buildVine(skins, m, leafMat, bean), lily = buildLily(skins, m); scene.add(bed.root, vines.root, lily.root);
  await step(0.45);
  const lock = buildLock(skins, m, leafMat, leafShape(0.46, 0.3, 4, 1.5)), bench = buildBench(skins, m); scene.add(lock.root, bench.root);
  await step(0.55);
  const lion = buildLion(skins, m), extras = buildExtras(skins, m); scene.add(lion.root, extras.root);
  await step(0.65);
  const plants = buildPlants(skins, m, leafMat); scene.add(plants.pots, ...plants.years);
  await step(0.75);
  const pools = YEARS.map((y) => { const p = pool(), g = new THREE.Group(); const w = on(DOORS[y], 0, 0.012, 0.98); g.position.set(...w); g.rotation.y = -(DOORS[y] * Math.PI) / 4; g.add(p); scene.add(g); return p; });
  // ---- light: the same few lamps in all winters, moved and colored
  const sun = spotLight(scene, 0xffffff, [0, 9, 0], [0, 0, 0], 0.5, 0.35, TIERS[e.quality].shadow, 2, 16), soft = new THREE.HemisphereLight(0xffffff, 0x000000, 0); scene.add(soft);
  const lamps = [0, 1, 2, 3].map(() => pointLight(scene, 0xffffff, [0, 2, 0], 5.5)), spark = pointLight(scene, 0xffffff, [0, 1, 0.6], 6), flare = halo([0, 1, 0.5], 1.6, 0xbfe0ff, 0); scene.add(flare);
  // a sheet over the eye, for the moment between two winters
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float e = length(v)*.45; gl_FragColor = vec4(c*(1.1-.5*e), smoothstep(0.,1.,k*1.5-.5*(1.-e)*(1.-k))); }' }));
  veil.frustumCulled = false; veil.renderOrder = 999; veil.visible = false; scene.add(veil);

  const env = YEARS.map(() => roomLight(e, [0, 1.9, 0.6], 64)), envs: (THREE.Texture | null)[] = [null, null, null, null];
  /** how awake the doors are (they wake one after another) */
  const wake = [0, 0, 0, 0];
  let tree = '';
  const nz = (y: Year): number => (LOOKS[y].sound.rain ? 1 : 0);

  /** Makes the room what it is in winter `y`. `here` = you are standing in it (and not only looking in through a door). */
  const dress = (s: State, y: Year, here: Year) => {
    const c = s.conservatory, L = LOOKS[y];
    aging.set(L.age); out.set(L.sky, L.moonAt); glazing.set(y, L.glass, L.amb, L.shine);
    const hole = c.plug >= 0 && y >= 2; glazing.u.hole.value = hole ? 1 : 0; fall.mesh.visible = hole; fall.u.rain.value = nz(y); fall.u.col.value.set(y === 2 ? 0xdde8f4 : 0x5a7078).multiplyScalar(y === 2 ? 0.5 : 0.35);
    sun.color.set(L.sun.color); sun.intensity = L.sun.power; sun.position.set(...L.sun.at); sun.target.position.set(...L.sun.to); sun.angle = L.sun.angle; sun.target.updateMatrixWorld(); sun.shadow.needsUpdate = true;
    soft.color.set(L.soft.sky); soft.groundColor.set(L.soft.ground); soft.intensity = L.soft.power;
    lamps.forEach((l, i) => { if (y === 0) { l.position.set(...LAMPS[i]); l.position.y -= 0.05; l.color.set(0xffbc7c); l.intensity = L.lamps; } else { const d = i as Year; l.position.set(...on(DOORS[d], 0, 1.3, 0.55)); l.color.set(LOOKS[d].tint); l.intensity = d === y ? 0 : L.lamps * wake[d]; } });
    extras.milk.emissiveIntensity = y === 0 ? 2.6 : 0; extras.glows.forEach((h) => (h.visible = y === 0));
    scene.environment = envs[y]; scene.environmentIntensity = L.env;
    YEARS.forEach((d) => { const u = doors.doors[d].glass.uniforms; u.wake.value = wake[d]; u.own.value = d === y ? 1 : 0; u.tint.value.set(LOOKS[d].tint); u.seen.value.set(L.sky.low).multiplyScalar(L.sky.power * 0.8); u.amb.value.set(L.amb).multiplyScalar(L.glass.light); (pools[d].material as THREE.ShaderMaterial).uniforms.c.value.set(LOOKS[d].tint).multiplyScalar(d === y ? 0 : 0.14 * wake[d]); });
    plants.years.forEach((g, i) => (g.visible = i === y));
    // the bed
    const v = vine(c.sown, c.pole, y), l = lilyIn(c, y), hot = warm(c.ember, y) && !c.bloom;
    vines.show(v); lily.show(l); bed.pole.visible = c.pole >= 0 && y >= c.pole; bed.newLabel.visible = y === 0 && c.bulb === 2; bed.oldLabel.visible = y > 0; bed.packet.visible = c.sown >= 0 && y >= c.sown;
    bed.ember.visible = hot; bed.snow.visible = y === 2 && c.plug >= 0 && !hot; bed.melt.visible = y === 2 && c.plug >= 0 && hot; bed.damp.visible = y === 1 && c.wet;
    bed.scorch.visible = y === 3 && c.chain;
    if (hot || y === 0 || y === 2) { spark.position.set(0.42, 0.62, 0.42); spark.color.set(0xff7a30); spark.intensity = hot ? 1.4 : 0; } else { spark.position.set(0.1, 1.75, -1.7); spark.color.set(y === 1 ? 0x9ab8f0 : 0xa8d8c8); spark.intensity = y === 1 ? 1.4 : 4; }
    lily.pane.visible = !c.pane;
    // the lock
    const key = JSON.stringify(c.tree); if (key !== tree) { tree = key; lock.draw(c.tree); }
    lock.trees.forEach((g, i) => (g.visible = i === y)); const f = feel(c.tree); lock.plates.forEach((p, i) => { const down = y === 3 && f.right[i]; p.g.position.y = p.y + (down ? 0.012 : 0); (p.lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = down ? 5 : 0; });
    lock.leaf.rotation.y = y === 3 && c.lock ? -1.9 : 0; lock.niche.visible = y === 3 && c.lock; lock.bulb.visible = c.bulb === 0;
    // the bench
    bench.now.visible = y === 0; bench.beans.visible = !c.beans; bench.lump.visible = !c.putty; bench.cupLater.visible = y > 0; bench.sprout.visible = y === 3; bench.junk.visible = y > 0; bench.table.rotation.z = y === 3 ? 0.055 : 0;
    // the lion and what stands about him
    const dry = c.plug >= 0;
    lion.pour.visible = y === 0; lion.water.visible = y === 0 || y === 3; lion.film.visible = y === 1 || y === 2; lion.frozen.visible = y === 2; lion.icicle.visible = y === 2 && !dry; lion.gush.visible = y === 3 && !dry; lion.plug.visible = dry && y >= c.plug;
    (lion.pour.material.uniforms.amb.value as THREE.Color).set(0xc8a888); (lion.gush.material.uniforms.amb.value as THREE.Color).set(0x5a7478);
    const split = c.acorn >= 0 && y >= 2; lion.whole.visible = !split; lion.full.visible = c.acorn >= 0 && y >= c.acorn && y < 2; lion.halves.forEach((h, i) => { h.visible = split; const t = i ? 1 : -1; h.position.set(y === 2 ? t * 0.017 : t * 0.075, y === 2 ? 0 : 0.012, 0); h.rotation.z = y === 2 ? -t * 0.06 : -t * 0.62; }); lion.core.visible = split && y === 2; lion.bulge.visible = split && y === 2; lion.tin.visible = split && !c.caps; lion.tin.position.set(0, y === 2 ? 0.14 : 0.03, y === 2 ? 0.055 : 0.03); lion.tin.rotation.set(y === 2 ? 1.2 : 0.16, 0.3, 0);
    lion.goodPot.visible = y < 2; lion.potWater.visible = y === 0; lion.potIce.visible = y === 1; lion.split.visible = y >= 2; lion.block.visible = y === 2;
    lion.can.visible = y === 0 && !c.can; lion.rusted.visible = y > 0 && !c.can;
    // the top of the roof, and the rest
    extras.almanac.visible = !c.cage; extras.cageDoor.rotation.y = c.cage && y === 3 ? 1.9 : 0; extras.loose.visible = hole && y === 3 && !c.chain; extras.hooked.visible = y === 3 && c.chain; extras.lady.rotation.y = TURN[y]; extras.snail.position.set(...SNAIL[y]); extras.fallen.visible = y === 2 && c.pole === -2;
    bed.hand.rotation.z = c.wound ? -(y * Math.PI) / 2 + Math.PI / 4 : 0;
    if (y === here) { e.exposure = L.exposure; e.bloom = L.bloom; }
  };
  const hidden: THREE.Object3D[] = [veil];
  /** draws what is seen through the doors to these winters */
  const peep = (s: State, list: readonly Year[]) => {
    const here = s.conservatory.year, r = e.renderer, old = r.getRenderTarget(), vis = hidden.map((o) => o.visible); hidden.forEach((o) => (o.visible = false));
    for (const y of list) { if (y === here) continue; dress(s, y, here); const p = on(DOORS[y], 0, 1.5, 0.35); doors.peep.position.set(...p); doors.peep.lookAt(0, 1.5, 0); doors.peep.updateMatrixWorld(); r.setRenderTarget(doors.doors[y].view); r.clear(); r.render(scene, doors.peep); }
    r.setRenderTarget(old); hidden.forEach((o, i) => (o.visible = vis[i])); dress(s, here, here);
  };
  /** what the room of these winters throws back; the slowest thing here, so only behind a veil */
  const reflect = (s: State, list: readonly Year[]) => { const here = s.conservatory.year; for (const y of list) { dress(s, y, here); scene.environment = envs[y]; env[y].reflect(hidden, envs[y] ? 1 : 2); envs[y] = scene.environment; } dress(s, here, here); };
  return { e, m, scene, skins, out, glazing, fall, doors, bed, vines, lily, lock, bench, lion, extras, plants, sun, soft, lamps, spark, flare, veil, wake, hidden, dress, peep, reflect, dispose: () => { env.forEach((x) => x.dispose()); doors.doors.forEach((d) => d.view.dispose()); aging.noise.dispose(); } };
}
