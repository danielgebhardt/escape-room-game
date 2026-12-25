/** Puts the Winding Room together, with its lights: lamps at first, and then the morning through the great clock. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';
import { dust, halo } from '../../gfx/fx.ts';
import { clamp, lerp } from '../../gfx/geo.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import type { Mats } from '../../gfx/mats.ts';
import { buildDesk, TOP } from './desk.ts';
import { buildFurniture } from './furniture.ts';
import { DIAL, L, PANES, SPRING, W } from './plan.ts';
import { buildShell } from './shell.ts';
import { buildSigner } from './signer.ts';
import { DAWN } from './sky.ts';
import { onDesk } from './spots.ts';
import { buildSpring } from './spring.ts';

const three = (a: number, b: number, c: number, d: number, k: number, out: THREE.Color, t = new THREE.Color()) => { const [x, y, q] = k < 0.4 ? [a, b, k / 0.4] : k < 0.8 ? [b, c, (k - 0.4) / 0.4] : [c, d, (k - 0.8) / 0.2]; return out.setHex(x).lerp(t.setHex(y), q); };
export async function buildWinding(e: Engine, m: Mats, step: (k: number) => Promise<void>) {
  const scene = e.scene, shell = buildShell(m); scene.add(shell.root); await step(0.3);
  const spring = buildSpring(m); scene.add(spring.root); await step(0.45);
  const desk = buildDesk(m); scene.add(desk.root); await step(0.55);
  const signer = buildSigner(m); scene.add(signer.root); await step(0.7);
  const f = buildFurniture(m); scene.add(f.root); await step(0.8);
  scene.add(dust(170, [-W + 0.2, 0.2, -L + 0.3], [W - 0.2, 3.6, L - 0.3]));
  // ---- lights
  const sun = spotLight(scene, 0x90a8d8, [0.3, DIAL.y + 1.25, -L - 2.3], [0, 0.75, 1.2], 0.62, 0.35, e.tier.shadow, 1.2, 11);
  const dial = pointLight(scene, 0x90a8d8, [0, DIAL.y, -L + 0.75], 7), panes = PANES.map((p) => pointLight(scene, 0x90a8d8, [p.side * (W - 0.35), 1.7, p.z], 4.2));
  const [lx, , lz] = onDesk([-0.55, TOP + 0.24, -0.02]), lamp = pointLight(scene, 0xffb060, [lx, TOP + 0.26, lz], 5), hang = pointLight(scene, 0xffbe80, [0, 3.1, 0.7], 8), bench = pointLight(scene, 0xffc890, [0.95, 1.75, SIGN_Z + 0.5], 4.5), carry = pointLight(scene, 0xffd2a0, [0, 1.5, 0], 3.2);
  { const k = new THREE.Group(); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.5, 6), m.black); cord.position.set(0, 3.95, 0.7); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f3a34, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide })); shade.position.set(0, 3.2, 0.7); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.6) })); bulb.position.set(0, 3.13, 0.7); k.add(cord, shade, bulb, halo([0, 3.12, 0.7], 0.8, 0xffb060, 0.4)); scene.add(k); }
  const hemi = new THREE.HemisphereLight(0x7f8fb0, 0x3a2c20, 0.4); scene.add(hemi);
  const env = roomLight(e, [0, 1.7, 0.6]); scene.environmentIntensity = 1.1; e.exposure = 1.4;
  const c = new THREE.Color();
  /** Lights the room for this moment of the morning. */
  const light = (k: number) => {
    DAWN.value = k; const day = clamp((k - 0.12) / 0.88);
    three(0x7d93c8, 0xb08aa0, 0xffa262, 0xffcf90, k, c); sun.color.copy(c); dial.color.copy(c); sun.intensity = lerp(30, 360, day * day); dial.intensity = lerp(2.2, 10, day);
    three(0x6f88c0, 0xa88ba8, 0xf0a880, 0xffe4c4, k, c); panes.forEach((p) => { p.color.copy(c); p.intensity = lerp(0.7, 2.6, day); });
    e.exposure = lerp(1.4, 1.12, day); desk.lampGlow.material.uniforms.power.value = lerp(0.35, 0.1, day); lamp.intensity = lerp(3.0, 0.25, day); hang.intensity = lerp(8, 1.2, day); bench.intensity = lerp(5, 0.4, day); carry.intensity = lerp(1.7, 0.6, day);
    three(0x7f8fb0, 0x9a90a8, 0xd8a890, 0xf0dcc8, k, c); hemi.color.copy(c); hemi.intensity = lerp(0.36, 0.85, day);
  };
  const carryTo = (cam: THREE.PerspectiveCamera) => { carry.position.set(0.22, 0.2, 0.05).applyQuaternion(cam.quaternion).add(cam.position); };
  void SPRING;
  return { shell, spring, desk, signer, f, sun, light, lamp, carryTo, reflect: env.reflect, dispose: env.dispose };
}
const SIGN_Z = -0.72;
export type WindingScene = Awaited<ReturnType<typeof buildWinding>>;
