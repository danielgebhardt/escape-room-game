/** Pictures of the room in all directions, for its shine and for what is above the open roof. They are taken of each other, so nothing in them may be brighter than a flame. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';

export function probes(e: Engine, size: number) {
  const make = (n: number, mips = false) => new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: mips, minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter });
  const raw = { small: make(128), far: make(256), big: make(size) }, clean = { small: make(128, true), far: make(256), big: make(size) }, pm = new THREE.PMREMGenerator(e.renderer);
  const box = new THREE.Scene(), mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { t: { value: null } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; uniform samplerCube t; void main(){ vec3 c = textureCube(t, d).rgb; gl_FragColor = vec4(c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(9.)) : vec3(0.), 1.); }',
  });
  box.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mat));
  let env: THREE.WebGLRenderTarget | null = null;
  /** takes a picture from `at`, and gives it back without anything blinding in it */
  const take = (k: keyof typeof raw, at: number[], near: number) => {
    const c = new THREE.CubeCamera(near, 40, raw[k]); c.position.set(at[0], at[1], at[2]); c.update(e.renderer, e.scene);
    mat.uniforms.t.value = raw[k].texture; new THREE.CubeCamera(0.1, 5, clean[k]).update(e.renderer, box);
    return clean[k].texture;
  };
  return {
    take, above: clean.big.texture,
    /** lets the room light itself as it is now */
    reflect: (hide: THREE.Object3D[], at: number[]) => {
      const v = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false));
      const old = env; env = pm.fromCubemap(take('small', at, 0.1)); e.scene.environment = env.texture; old?.dispose(); hide.forEach((o, i) => (o.visible = v[i]));
    },
    dispose: () => { for (const s of [raw, clean]) for (const t of Object.values(s)) t.dispose(); mat.dispose(); pm.dispose(); env?.dispose(); },
  };
}
