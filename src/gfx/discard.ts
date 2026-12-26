/** Gives back to the graphics card whatever a room put there. The materials all rooms share (`Mats`) stay. */
import * as THREE from 'three';
import type { Mats } from './mats.ts';

/** Lets go of one small thing that is drawn no more: its shapes and its pictures. What it was made of stays, so that the next one doesn't wait for the graphics card. */
export function release(o: THREE.Object3D, mats: Mats) {
  o.removeFromParent();
  o.traverse((q) => {
    const x = q as THREE.Mesh; x.geometry?.dispose();
    for (const m of x.material ? [x.material].flat() : []) if (!mats.owns(m)) for (const v of Object.values(m)) if ((v as THREE.Texture | null)?.isTexture && !mats.shows(v as THREE.Texture)) (v as THREE.Texture).dispose();
  });
}
export function discard(scene: THREE.Scene, mats: Mats) {
  const mat = new Set<THREE.Material>(), tex = new Set<THREE.Texture>();
  scene.traverse((o) => {
    const x = o as THREE.Mesh;
    x.geometry?.dispose();
    if (x.material) for (const m of Array.isArray(x.material) ? x.material : [x.material]) if (!mats.owns(m)) mat.add(m);
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    if ((o as THREE.Light).isLight) (o as THREE.Light).dispose();
  });
  for (const m of mat) {
    for (const v of Object.values(m)) if ((v as THREE.Texture | null)?.isTexture) tex.add(v as THREE.Texture);
    for (const u of Object.values((m as THREE.ShaderMaterial).uniforms ?? {})) if ((u?.value as THREE.Texture | null)?.isTexture) tex.add(u.value as THREE.Texture);
    m.dispose();
  }
  // pictures that a shared material shows too are left alone
  for (const t of tex) if (!mats.shows(t)) t.dispose();
  scene.environment = null; scene.clear();
}
