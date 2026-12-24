/** Weather that has come in: rain, snow, leaves, petals, spray, and a rainbow. All move by themselves in small shaders; `on` goes from 0 to 1. */
import * as THREE from 'three';
import { TIME } from '../../gfx/fx.ts';
import { rnd, type V3 } from '../../gfx/geo.ts';

/** how hard the gale blows along the hall */
export const WIND = { value: 0 };
export interface Fall { obj: THREE.Object3D; on: (k: number) => void }
const LOOKS = { snow: 0, leaf: 1, petal: 2, foam: 3 } as const;
/** Bits that fall in a box and start again at the top. `out` pushes them away from the window. */
export function flakes(look: keyof typeof LOOKS, count: number, min: V3, max: V3, o: { fall: number; size: number; out?: number; blown?: number }): Fall {
  const p = new Float32Array(count * 3), s = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = rnd(); s[i * 2] = rnd(); s[i * 2 + 1] = rnd(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    defines: { LOOK: LOOKS[look] },
    vertexShader: /* glsl */ `attribute vec2 s; uniform float t, on, fall, size, push, blown, wind, px; uniform vec3 lo, hi; varying float a, r, turn;
void main(){ vec3 e = hi-lo; float w = wind*blown; vec3 q = position; q.y = fract(q.y - t*fall*(.6+.8*s.x)*(1.-.45*w)/e.y); float age = 1.-q.y; q.z = fract(q.z - t*w*(2.6+1.6*s.y)/e.z);
  vec3 p = lo+q*e; p.x += push*age*(.3+s.y) + sin(t*(.7+s.x)+s.y*40.)*.10; p.z += cos(t*(.6+s.y)+s.x*40.)*.10; p.y += sin(t*2.+s.x*30.)*.12*w; r = s.x; turn = t*(2.+5.*w)*(s.y-.35)+s.x*40.;
  vec4 v = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v; gl_PointSize = clamp(size*(.6+.8*s.y)*px/-v.z, 1., 60.); a = step(s.y, on)*smoothstep(0.,.08,q.y)*smoothstep(1.,.92,q.y)*smoothstep(0.,.04,q.z)*smoothstep(1.,.96,q.z)*smoothstep(.15,.5,-v.z); }`,
    fragmentShader: /* glsl */ `varying float a, r, turn; uniform vec3 light; void main(){ if(a<.01) discard; vec2 p = gl_PointCoord-.5; float c = cos(turn), n = sin(turn); p = mat2(c,-n,n,c)*p;
#if LOOK==0
  float d = smoothstep(.5,.1,length(p)); gl_FragColor = vec4(vec3(.8,.88,1.)*light*d, d*a*.9);
#elif LOOK==1
  p.y *= 1.5+.9*sin(turn*1.7+r*9.); float w = .23*sin(clamp(p.x+.5,0.,1.)*3.14); float d = smoothstep(.02,-.02,abs(p.y)-w); vec3 k = mix(vec3(.85,.20,.03), vec3(1.0,.62,.08), r)*(.6+.5*step(abs(p.y),.02)); gl_FragColor = vec4(k*light, d*a);
#elif LOOK==2
  p.y *= 1.4+.7*sin(turn*1.3); float d = smoothstep(.36,.30,length(p+vec2(0.,.05*abs(p.x)*4.))); gl_FragColor = vec4(mix(vec3(1.,.72,.78),vec3(1.,.93,.92),r)*light*1.1, d*a);
#else
  float d = smoothstep(.5,.0,length(p)); gl_FragColor = vec4(vec3(.6,.8,.8)*light*d, d*a*.5);
#endif
}`,
    uniforms: { t: TIME, on: { value: 0 }, fall: { value: o.fall }, size: { value: o.size }, push: { value: o.out ?? 0 }, blown: { value: o.blown ?? 1 }, wind: WIND, px: PX, lo: { value: new THREE.Vector3(...min) }, hi: { value: new THREE.Vector3(...max) }, light: { value: new THREE.Color(1, 1, 1) } },
    transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.visible = false;
  return { obj: m, on: (k) => { m.material.uniforms.on.value = k; m.visible = k > 0.005; } };
}
/** the height of the picture in pixels over the lens, so that bits keep their size on every screen */
export const PX = { value: 800 };
/** Slanting rain, as thin streaks. */
export function shower(count: number, min: V3, max: V3, out: number): Fall {
  const p = new Float32Array(count * 6), s = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) { const a = [rnd(), rnd(), rnd()]; for (let e = 0; e < 2; e++) { p.set(a, i * 6 + e * 3); s[i * 2 + e] = e; } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(s, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `attribute float e; uniform float t, on, push, wind; uniform vec3 lo, hi; varying float a; void main(){ vec3 q = position; float sp = 4.6+q.x*2.; q.y = fract(q.y-t*sp/(hi.y-lo.y)); vec3 p = lo+vec3(q.x,q.y,q.z)*(hi-lo); float age = 1.-q.y; p.x += push*(age+.0)*(.5+q.z*.6); p.z -= wind*age*1.6; p += vec3(-push*.05, .11, wind*.09)*e; a = step(fract(position.x*7.+position.z*13.),on)*.34*(1.-e*.8)*smoothstep(1.,.9,q.y); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying float a; void main(){ gl_FragColor = vec4(vec3(.62,.74,.84)*a,1.); }`,
    uniforms: { t: TIME, on: { value: 0 }, push: { value: out }, wind: WIND, lo: { value: new THREE.Vector3(...min) }, hi: { value: new THREE.Vector3(...max) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  m.frustumCulled = false; m.visible = false;
  return { obj: m, on: (k) => { m.material.uniforms.on.value = k; m.visible = k > 0.005; } };
}
/** A bow of colors from a to b, `top` high in the middle. */
export function rainbow(a: V3, b: V3, top: number, wide: number): Fall {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), n = 60, pos: number[] = [], uv: number[] = [], ix: number[] = [];
  const at = (k: number) => { const p = A.clone().lerp(B, k); p.y = A.y + (B.y - A.y) * k + Math.sin(Math.PI * Math.pow(k, 0.92)) * (top - Math.max(A.y, B.y) * 0.5); return p; };
  for (let i = 0; i <= n; i++) {
    const p = at(i / n), d = at(Math.min(1, i / n + 0.01)).sub(at(Math.max(0, i / n - 0.01))).normalize(), side = new THREE.Vector3(B.x - A.x, 0, B.z - A.z).normalize(), up = new THREE.Vector3().crossVectors(new THREE.Vector3().crossVectors(side, new THREE.Vector3(0, 1, 0)), d).normalize();
    for (const s of [-0.5, 0.5]) { const q = p.clone().addScaledVector(up, s * wide); pos.push(q.x, q.y, q.z); uv.push(i / n, s + 0.5); }
    if (i) { const o = i * 2; ix.push(o - 2, o - 1, o, o, o - 1, o + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    vertexShader: `varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `varying vec2 u; uniform float t, on; void main(){ float h = 1.-u.y; vec3 c = mix(vec3(1.,.16,.10), vec3(1.,.55,.10), smoothstep(.12,.34,h)); c = mix(c, vec3(.95,.90,.25), smoothstep(.32,.47,h)); c = mix(c, vec3(.25,.80,.35), smoothstep(.45,.61,h)); c = mix(c, vec3(.18,.45,.95), smoothstep(.60,.75,h)); c = mix(c, vec3(.50,.25,.85), smoothstep(.75,.92,h)); float e = smoothstep(0.,.25,h)*smoothstep(1.,.78,h); float w = .8+.2*sin(u.x*22.-t*1.6); gl_FragColor = vec4(c*e*w*on*.30*smoothstep(0.,.10,u.x)*smoothstep(1.,.9,u.x), 1.); }`,
    uniforms: { t: TIME, on: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  m.visible = false; m.renderOrder = 4;
  return { obj: m, on: (k) => { m.material.uniforms.on.value = k; m.visible = k > 0.005; } };
}
/** A stain on the floor with a ragged edge: a puddle, ice, snow, moss, foam. Grows with `on`. */
export function patch(size: [number, number], at: V3, mat: THREE.MeshPhysicalMaterialParameters, seed = 1): Fall & { mat: THREE.MeshPhysicalMaterial } {
  const N = 128, d = new Uint8Array(N * N * 4), hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 71.3) * 43758.5453; return v - Math.floor(v); };
  const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, y = (j / (N - 1)) * 2 - 1, r = Math.hypot(x, y), q = 1 - r + (noise(i / 14, j / 14) - 0.5) * 0.5 + (noise(i / 5, j / 5) - 0.5) * 0.2; const v = Math.max(0, Math.min(255, q * 255)); d.set([v, v, v, 255], (j * N + i) * 4); }
  const t = new THREE.DataTexture(d, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, alphaMap: t, ...mat });
  const top = m.opacity, level = { value: 0 };
  m.onBeforeCompile = (s) => { s.uniforms.level = level; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float level;\nvoid main() {').replace('#include <alphamap_fragment>', 'float edge = texture2D(alphaMap, vAlphaMapUv).g; diffuseColor.a *= smoothstep(1.-level, 1.-level+.10, edge+.02);'); };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(...size), m); o.rotation.x = -Math.PI / 2; o.position.set(...at); o.receiveShadow = true; o.visible = false; o.renderOrder = 1;
  return { obj: o, mat: m, on: (k) => { level.value = k; m.opacity = top * Math.min(1, k * 4); o.visible = k > 0.01; } };
}
