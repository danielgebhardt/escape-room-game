/** Puts the kitchen together: its parts, its water and its lights. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';
import { dust } from '../../gfx/fx.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import type { Mats } from '../../gfx/mats.ts';
import { keyModel } from '../../room/picture.ts';
import { buildCase } from './gravy.ts';
import { buildHelm } from './helm.ts';
import { buildHand, buildPans, buildRange } from './north.ts';
import { D, W, WINDOW } from './plan.ts';
import { buildShell } from './shell.ts';
import { buildSouth } from './south.ts';
import { stuff } from './stuff.ts';
import { buildTable } from './table.ts';
import { bubbles, drench, surface } from './water.ts';
import { buildWest } from './west.ts';

export async function buildKitchen(e: Engine, m: Mats, step: (k: number) => Promise<void>) {
  const scene = e.scene, t = stuff(e.renderer, e.tier.shadow >= 2048 ? 1024 : 512);
  await step(0.15);
  const shell = buildShell(m, t); await step(0.3);
  const range = buildRange(m), hand = buildHand(m); await step(0.42);
  const pans = buildPans(m); await step(0.5);
  const table = buildTable(m); await step(0.6);
  const west = buildWest(m, t), helm = buildHelm(m); await step(0.72);
  const gravy = buildCase(m); await step(0.8);
  const south = buildSouth(m); await step(0.88);
  // the player's own winding key, while it turns the Hand
  const winder = keyModel(m); winder.visible = false; hand.arbor.add(winder);
  const parts = new THREE.Group(); parts.add(shell.root, range.root, hand.root, pans.root, table.root, west.root, helm.root, gravy.root, south.root);
  drench(parts, m); scene.add(parts);

  const point = (c: number, at: number[], dist: number) => pointLight(scene, c, at, dist), S = e.tier.shadow;
  const lights = {
    sea: spotLight(scene, 0x7fe0cc, [-W / 2 - 3.6, WINDOW.y + 1.5, WINDOW.z + 0.1], [0.2, 0.25, WINDOW.z - 0.25], 0.26, 0.35, S / 2, 2.5, 13),
    lamp: spotLight(scene, 0xffc888, [0.5, 2.68, -0.72], [0.5, 0, -0.7], 1.22, 0.7, S, 0.25, 6),
    lampUp: point(0xffb870, [0.5, 2.62, -0.72], 6),
    north: point(0xffbc78, [1.84, 2.1, -D / 2 + 0.75], 6.5),
    south: point(0xffbc78, [-1.35, 1.98, D / 2 - 0.7], 6.5),
    bay: point(0x8fdccc, [-W / 2 + 0.5, WINDOW.y, WINDOW.z], 5),
    stairs: point(0xffcf98, [-2.35, 3.6, 5.2], 6),
    fire: point(0xff8038, [-1.15, 0.56, -1.96], 5),
    bell: point(0xffa850, [-W / 2 - 0.33, 0.5, -1.6], 2.6),
    cellar: point(0x74d8c0, [-W / 2 - 0.42, -0.7, -1.6], 2.6),
    candles: point(0xffb468, [0.5, 1.3, -0.6], 6),
    beacon: point(0xffc060, [W / 2 - 0.2, 1.1, 2.1], 2.4),
    carry: point(0xffd2a0, [0, 1.5, 0], 3.4),
  };
  scene.environmentIntensity = 1.25; scene.add(new THREE.HemisphereLight(0x7fb0a8, 0x3c3626, 0.42)); e.exposure = 1.45;
  const light = roomLight(e, [0.1, 1.95, 0.5]);
  const sea = surface(light.cam.renderTarget.texture, light.cam.position); scene.add(sea);
  const fizz = bubbles(140), swirl = bubbles(120); scene.add(fizz, swirl);
  const motes = dust(90, [-2.6, 1.2, -2], [2.8, 3.1, 2]); scene.add(motes);
  await step(0.95);
  return {
    shell, range, hand, pans, table, west, helm, gravy, south, winder, lights, sea, fizz, swirl,
    carryTo: (c: THREE.PerspectiveCamera) => { lights.carry.position.set(0.22, 0.2, 0.05).applyQuaternion(c.quaternion).add(c.position); },
    shadows: () => { lights.sea.shadow.needsUpdate = lights.lamp.shadow.needsUpdate = true; },
    reflect: (hide: THREE.Object3D[]) => light.reflect([sea, fizz, swirl, ...hide], 1),
    dispose: () => light.dispose(),
  };
}
export type Parts = Awaited<ReturnType<typeof buildKitchen>>;
