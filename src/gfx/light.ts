/** Lights for a room, and what the room itself throws back. */
import * as THREE from 'three';
import type { Engine } from '../core/engine.ts';

/** A lamp that throws shadows. Shadows are drawn only when `needsUpdate` is set, so set it whenever something moves. */
export function spotLight(scene: THREE.Scene, color: number, at: number[], to: number[], angle: number, pen: number, size: number, near: number, far: number) {
  const l = new THREE.SpotLight(color, 0, 0, angle, pen, 2);
  l.position.set(at[0], at[1], at[2]); l.target.position.set(to[0], to[1], to[2]);
  l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.012; l.shadow.radius = 2.5; l.shadow.autoUpdate = false;
  scene.add(l, l.target);
  return l;
}
export const pointLight = (scene: THREE.Scene, color: number, at: number[], dist: number) => { const l = new THREE.PointLight(color, 0, dist, 1.8); l.position.set(at[0], at[1], at[2]); scene.add(l); return l; };

/** The room seen in all directions from `at`, used for shine and for soft light. Call `reflect` after the light has changed (it takes a moment, so not every frame). */
export function roomLight(e: Engine, at: [number, number, number], size = 128) {
  const cube = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.CubeCamera(0.1, 40, cube), pm = new THREE.PMREMGenerator(e.renderer), scene = e.scene;
  cam.position.set(...at);
  let env: THREE.WebGLRenderTarget | null = null;
  const reflect = (hide: THREE.Object3D[] = [], times = 1) => {
    const vis = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    for (let i = 0; i < times; i++) { cam.update(e.renderer, scene); const old = env; env = pm.fromCubemap(cube.texture); scene.environment = env.texture; old?.dispose(); }
    hide.forEach((o, i) => (o.visible = vis[i]));
  };
  return { cam, reflect, dispose: () => { cube.dispose(); pm.dispose(); env?.dispose(); } };
}
