/** Puts the whole room together, and its lights. */
import * as THREE from 'three';
import type { Engine } from '../core/engine.ts';
import { dust } from '../gfx/fx.ts';
import type { Mats } from '../gfx/mats.ts';
import { buildBird } from './bird.ts';
import { buildCabinet } from './cabinet.ts';
import { buildChair, buildChandelier, buildPictures } from './decor.ts';
import { buildDesk } from './desk.ts';
import { buildDoors, buildEntry } from './doors.ts';
import { buildConsole, buildWindow } from './east.ts';
import { LAMP, W } from './plan.ts';
import { buildReception } from './reception.ts';
import { buildRug, buildShell } from './shell.ts';
import { buildHearth, buildMothPanel, buildShelf } from './west.ts';

/** how far the Receptionist's lid falls open */
export const LID_OPEN = 2.18;
export interface Lights {
  moon: THREE.SpotLight; lamp: THREE.SpotLight; lampFill: THREE.PointLight; fire: THREE.SpotLight; fireFill: THREE.PointLight; candles: THREE.PointLight; lantern: THREE.PointLight; crown: THREE.PointLight; carry: THREE.PointLight; hall: THREE.PointLight;
}
/** `step` is told how far along the building is, and may take a breath */
export async function buildScene(e: Engine, m: Mats, step: (k: number) => Promise<void> = async () => {}) {
  const scene = e.scene;
  const shell = buildShell(m);
  scene.add(shell, buildRug());
  const window_ = buildWindow(m);
  const console_ = buildConsole(m);
  await step(0.2);
  const hearth = buildHearth(m), moth = buildMothPanel(m), shelf = buildShelf(m), desk = buildDesk(m);
  await step(0.35);
  const bird = buildBird(m);
  await step(0.45);
  const cabinet = buildCabinet(m);
  await step(0.6);
  const reception = buildReception(m), doors = buildDoors(m);
  await step(0.7);
  const entry = buildEntry(m);
  await step(0.8);
  const chair = buildChair(m), chandelier = buildChandelier(m), pictures = buildPictures(m);
  chair.position.set(2.45, 0, 1.75); chair.rotation.y = -2.35;
  scene.add(window_.root, window_.rays, console_.root, hearth.root, moth.root, shelf.root, desk.root, bird.root, cabinet.root, reception.root, doors.root, entry.root, chair, chandelier.root, pictures.root);
  const motes = dust(160, [-2.2, 0.2, -1.6], [2.8, 2.9, 1.8]);
  scene.add(motes);

  const spot = (color: number, at: number[], to: number[], angle: number, pen: number, size: number, near: number, far: number) => {
    const l = new THREE.SpotLight(color, 0, 0, angle, pen, 2);
    l.position.set(at[0], at[1], at[2]); l.target.position.set(to[0], to[1], to[2]);
    l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.012; l.shadow.radius = 2.5; l.shadow.autoUpdate = false;
    scene.add(l, l.target);
    return l;
  };
  const point = (color: number, at: number[], dist: number) => { const l = new THREE.PointLight(color, 0, dist, 1.8); l.position.set(at[0], at[1], at[2]); scene.add(l); return l; };
  const S = e.tier.shadow;
  const L: Lights = {
    moon: spot(0x9fc0ee, [8.4, 5.55, -0.75], [-0.6, 0, 0.15], 0.24, 0.25, S, 4.2, 14),
    lamp: spot(0xffbe7c, LAMP, [-W / 2, LAMP[1] + 0.02, LAMP[2]], 0.46, 0.55, 2048, 0.12, 4),
    lampFill: point(0xffb068, [LAMP[0] + 0.02, LAMP[1] + 0.12, LAMP[2] - 0.06], 5),
    fire: spot(0xff9048, [-W / 2 + 0.1, 0.32, -0.1], [1, 0.75, -0.1], 1.25, 0.6, S / 2, 0.3, 8),
    fireFill: point(0xff9450, [-W / 2 + 0.16, 0.5, -0.1], 4.5),
    candles: point(0xffb468, [W / 2 - 0.55, 1.36, -0.22], 5),
    lantern: point(0xffbd80, [1.4, 1.05, 2.36], 8),
    crown: point(0xffc07a, [0, 2.75, 0], 9),
    carry: point(0xffd2a0, [0, 1.5, 0], 3.2),
    hall: point(0xffd8b0, [0.45, 2.4, -5.2], 9),
  };
  L.lamp.shadow.radius = 1; L.lamp.shadow.normalBias = 0.002; L.lamp.shadow.bias = -0.0006;
  // what the room itself throws back: a picture of it in all directions, used for shine and for soft light
  const cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.CubeCamera(0.1, 30, cube);
  cam.position.set(0.25, 1.65, 0.35);
  const pm = new THREE.PMREMGenerator(e.renderer);
  let env: THREE.WebGLRenderTarget | null = null;
  const reflect = (hide: THREE.Object3D[] = [], times = 2) => {
    const vis = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    for (let i = 0; i < times; i++) {
      cam.update(e.renderer, scene);
      const old = env;
      env = pm.fromCubemap(cube.texture);
      scene.environment = env.texture;
      old?.dispose();
    }
    hide.forEach((o, i) => (o.visible = vis[i]));
  };
  const shadows = () => { for (const l of [L.moon, L.lamp, L.fire]) l.shadow.needsUpdate = true; };
  scene.environmentIntensity = 1.3; scene.add(new THREE.HemisphereLight(0x6f8cb8, 0x4a3420, 0.4)); e.exposure = 1.5;
  /** for tools/peek.ts: the room at some point of the game */
  const preset = (name: string) => {
    L.moon.intensity = 420; L.carry.intensity = 1.2; L.lantern.intensity = 26;
    const lit = name === 'lit' || name === 'end';
    L.lamp.intensity = lit ? 8 : 0; L.lampFill.intensity = lit ? 1.5 : 0; L.fire.intensity = lit ? 45 : 0; L.fireFill.intensity = lit ? 3.5 : 0; L.candles.intensity = lit ? 2 : 0; L.crown.intensity = name === 'end' ? 14 : 0;
    for (const f of console_.flames) f.on = lit ? 1 : 0;
    (console_.candleGlow.material as THREE.ShaderMaterial).uniforms.power.value = lit ? 0.12 : 0;
    desk.flame.on = lit ? 1 : 0; desk.glow.material.uniforms.power.value = lit ? 0.12 : 0;
    for (const f of hearth.flames) f.on = lit ? 1 : 0; hearth.coal.emissiveIntensity = lit ? 2.2 : 0; hearth.glow.material.uniforms.power.value = lit ? 0.14 : 0;
    for (const f of chandelier.flames) f.on = name === 'end' ? 1 : 0;
    shadows();
    reflect();
  };
  /** the light you carry: a little above and to the right of your eyes */
  const carryTo = (c: THREE.PerspectiveCamera) => { L.carry.position.set(0.22, 0.2, 0.05).applyQuaternion(c.quaternion).add(c.position); };
  /** parts opened and set right, for pictures */
  const open = () => {
    reception.lid.rotation.x = LID_OPEN; reception.shutters.forEach((s, i) => (s.rotation.y = i ? 2.1 : -2.1));
    cabinet.doors[0].rotation.y = -1.9; cabinet.doors[1].rotation.y = 1.9;
    shadows();
  };
  return { dust: motes, open, carryTo, shell, hearth, moth, shelf, desk, bird, cabinet, reception, doors, entry, chair, chandelier, pictures, window: window_, console: console_, lights: L, reflect, shadows, preset };
}
export type Room = Awaited<ReturnType<typeof buildScene>>;
