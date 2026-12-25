/** Puts the nursery together: the room under the roof, everything in it, and its lights. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';
import { dust, halo } from '../../gfx/fx.ts';
import { Kit } from '../../gfx/geo.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import type { Mats } from '../../gfx/mats.ts';
import { buildCase, buildLedgers } from './case.ts';
import { buildDrum } from './drum.ts';
import { buildCradle, buildHorse, buildMirror, buildPost, buildSmall, buildStand, buildStove } from './furniture.ts';
import { buildCounter, buildHer, buildMine } from './her.ts';
import { CASE, COUNTER, CRADLE, L, ROUND, SKETCH, SLOPE, STOVE, TABLE, TOP } from './plan.ts';
import { buildShell, sketches } from './shell.ts';
import { toyMats } from './toys.ts';
import { marbleModel } from '../../things/nursery.ts';
import type { Marble } from '../../story/nursery.ts';
import { keyModel } from '../../room/picture.ts';

export async function buildNursery(e: Engine, m: Mats, step: (k: number) => Promise<void>) {
  const scene = e.scene, shell = buildShell(m), t = toyMats(m); scene.add(shell.root); await step(0.25);
  const counter = buildCounter(m, t); scene.add(counter.g); await step(0.35);
  const her = buildHer(m), mine = buildMine(m); scene.add(her.g, mine.g); mine.g.visible = false; await step(0.5);
  const shelf = buildCase(m, t); scene.add(shelf.g, buildLedgers(m)); await step(0.62);
  const drum = buildDrum(m); scene.add(drum.g); await step(0.7);
  const cradle = buildCradle(m), stand = buildStand(m); scene.add(cradle.g, stand.g); await step(0.8);
  const mirror = buildMirror(m, scene), stove = buildStove(m), horse = buildHorse(m), small = buildSmall(m), mail = buildPost(m); scene.add(mirror.g, stove.g, horse.g, small.kite, small.moon, small.lamp, mail.g); await step(0.88);
  const art = sketches(m); art.position.set(SKETCH[0] - 0.016 * Math.sin(SLOPE), SKETCH[1] + 0.02, SKETCH[2]); { const s = 1, up = new THREE.Vector3(-s * Math.cos(SLOPE), Math.sin(SLOPE), 0), out = new THREE.Vector3(-s * Math.sin(SLOPE), -Math.cos(SLOPE), 0); art.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(out), up, out)); } scene.add(art);
  // things that are on their way from one place to another
  const loose = Object.fromEntries((['heed', 'use', 'time'] as Marble[]).map((k) => { const g = marbleModel(m, k); g.scale.setScalar(0.5); g.visible = false; scene.add(g); return [k, g]; })) as unknown as Record<Marble, THREE.Group>;
  const winder = keyModel(m); winder.visible = false; scene.add(winder);
  // a lamp on her counter
  const lamp = new THREE.Group(); { const k = new Kit(); k.lathe(m.brass, [[0, 0], [0.05, 0], null, [0.052, 0.006], [0.02, 0.018], [0.009, 0.03], [0.008, 0.16], [0.02, 0.17], [0, 0.17]], [0, 0, 0], { seg: 30 }); k.lathe(m.plain(0x1f4a3c, 0.3), [[0.028, 0.265], [0.085, 0.185], [0.087, 0.182], [0.084, 0.18], [0.027, 0.258]], [0, 0, 0], { seg: 34, cast: false }); lamp.add(k.build()); const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.1, 1.3) })); b.position.y = 0.195; lamp.add(b); lamp.position.set(COUNTER[0] - 0.53, TOP, COUNTER[2] - 0.15); scene.add(lamp); }
  scene.add(dust(110, [-1.5, 0.2, -6.1], [1.5, 2.2, -0.3]));

  // ---- lights
  const key = spotLight(scene, 0xffd6a0, [0.5, 2.32, -3.3], [COUNTER[0], 0.7, COUNTER[2] - 0.1], 0.62, 0.7, e.tier.shadow, 0.3, 4); key.intensity = 26;
  const pts = {
    hall: pointLight(scene, 0xffbe80, [0, 1.98, -1.06], 7), counter: pointLight(scene, 0xffc078, [COUNTER[0] - 0.53, TOP + 0.24, COUNTER[2] + 0.02], 2.6), stove: pointLight(scene, 0xff7a34, [STOVE[0] + 0.42, 0.42, STOVE[2] - 0.05], 2.6),
    case: pointLight(scene, 0xffd09a, [CASE[0] + 1.05, 1.42, CASE[2]], 3), drum: pointLight(scene, 0xffcc92, [TABLE[0] - 0.62, 1.42, TABLE[2] + 0.1], 2.4), window: pointLight(scene, 0x7f9fd8, [ROUND[0] + 0.1, 1.95, -L + 0.4], 4), cradle: pointLight(scene, 0xffcc92, [CRADLE[0] - 0.75, 1.45, CRADLE[2] + 0.1], 2.4), carry: pointLight(scene, 0xffd2a0, [0, 1.5, 0], 3),
  };
  const base = { hall: 5.5, counter: 1.1, stove: 2.2, case: 3.4, drum: 1.3, cradle: 1.6, window: 2.6, carry: 0.8 }; for (const k of Object.keys(base) as (keyof typeof base)[]) pts[k].intensity = base[k];
  const glow = halo([STOVE[0] + 0.26, 0.45, STOVE[2]], 0.7, 0xff6a20, 0.12); scene.add(glow, halo([0, 2.02, -0.98], 0.7, 0xffa860, 0.22));
  scene.environmentIntensity = 1.15; scene.add(new THREE.HemisphereLight(0x7f8fb8, 0x4a3420, 0.4)); e.exposure = 1.45;
  const back = roomLight(e, [0, 1.35, -3.2]);
  const carryTo = (cam: THREE.PerspectiveCamera) => { pts.carry.position.set(0.22, 0.2, 0.05).applyQuaternion(cam.quaternion).add(cam.position); };
  return { shell, counter, her, mine, shelf, drum, cradle, stand, mirror, stove, horse, small, mail, art, loose, winder, key, pts, base, carryTo, reflect: back.reflect, dispose: () => { back.dispose(); mirror.glass.dispose(); } };
}
export type NurseryScene = Awaited<ReturnType<typeof buildNursery>>;
