/**
 * The sea in the kitchen. Everything in the room knows how high it stands (`SEA.level`): what is under it is seen through it, gets its moving light, and is
 * wet for a while once it has gone. The surface itself is one sheet that mirrors the room from above and from below.
 */
import * as THREE from 'three';
import { TIME } from '../../gfx/fx.ts';
import type { Mats } from '../../gfx/mats.ts';
import { D, W } from './plan.ts';

const u = <T>(value: T) => ({ value });
/** level = height of the surface, wet = how high things are still wet, rough = how much it is stirred, holes = where air keeps it out (x, z, half the width, half the depth; below zero = round) */
export const SEA = {
  level: u(0.9), wet: u(1), rough: u(0), sun: u(1),
  holes: u([new THREE.Vector4(), new THREE.Vector4()]),
};
const NOISE = /* glsl */ `
float kh(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float kn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y); }`;
const DEEP = /* glsl */ `
/** how much of the way from the eye to p lies under water */
float underway(vec3 p){ float a = cameraPosition.y-kLevel, b = p.y-kLevel; float l = distance(cameraPosition, p); if(a<0. && b<0.) return l; if(a>=0. && b>=0.) return 0.; return l*(a<0. ? a/(a-b) : b/(b-a)); }
vec3 through(vec3 c, vec3 p){ float d = underway(p); vec3 t = exp(-d*vec3(.62,.17,.155)); return c*t + vec3(.010,.052,.056)*(1.-t)*(.35+.65*kSun); }`;
const HEAD = /* glsl */ `varying vec3 kWorld; uniform float kLevel, kWet, kTime, kSun; ${NOISE} ${DEEP}
float web(vec2 p){ float t = kTime*.55; vec2 q = p*3.1; q += vec2(kn(q*.7+t*.5), kn(q*.7-t*.45+9.))*1.5; float a = 1.-abs(2.*kn(q+t*.6)-1.), b = 1.-abs(2.*kn(q*1.35-t*.5+4.)-1.); return pow(a*b, 3.2); }`;

function soak(m: THREE.MeshStandardMaterial) {
  if (m.userData.soaked) return m;
  m.userData.soaked = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { kLevel: SEA.level, kWet: SEA.wet, kTime: TIME, kSun: SEA.sun });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kWorld;').replace('#include <project_vertex>', /* glsl */ `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix*q;
      #endif
      kWorld = (modelMatrix*q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `#include <roughnessmap_fragment>
        float kDamp = smoothstep(.03, -.05, kWorld.y - kWet - (kn(kWorld.xz*7.+kWorld.y*3.)-.5)*.09);
        diffuseColor.rgb *= 1.-.30*kDamp; roughnessFactor = mix(roughnessFactor, roughnessFactor*.42+.03, kDamp);`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        float kUnder = kLevel - kWorld.y;
        if(kUnder > 0.){ float kUp = .35+.65*clamp(dot(normal, viewMatrix[1].xyz)*(gl_FrontFacing?1.:1.), 0., 1.); outgoingLight *= exp(-kUnder*vec3(.42,.13,.11)); outgoingLight += diffuseColor.rgb*web(kWorld.xz + kWorld.y*vec2(.55,.35))*kUp*exp(-kUnder*.55)*vec3(.55,1.05,.95)*1.15*kSun; }
        outgoingLight = through(outgoingLight, kWorld);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'kitchen-sea';
  m.needsUpdate = true;
  return m;
}
const twins = new WeakMap<Mats, Map<THREE.Material, THREE.Material>>();
/** Tells everything under `o` about the sea. The house's own materials are left alone: the room gets copies. */
export function drench(o: THREE.Object3D, m: Mats) {
  let t = twins.get(m); if (!t) twins.set(m, (t = new Map()));
  const one = (a: THREE.Material): THREE.Material => {
    if (!(a as THREE.MeshStandardMaterial).isMeshStandardMaterial) return a;
    if (!m.owns(a)) return soak(a as THREE.MeshStandardMaterial);
    let c = t.get(a);
    if (!c) { c = a.clone(); t.set(a, c); soak(c as THREE.MeshStandardMaterial); }
    return c;
  };
  o.traverse((x) => { const q = x as THREE.Mesh; if (q.isMesh && !q.userData.hot) q.material = Array.isArray(q.material) ? q.material.map(one) : one(q.material); });
  return o;
}

/** The surface. `room` is the picture of the room all around, taken from `from`. */
export function surface(room: THREE.CubeTexture | THREE.Texture, from: THREE.Vector3) {
  const g = new THREE.PlaneGeometry(W + 1.4, D + 6.4, 1, 1).rotateX(-Math.PI / 2).translate(-0.7, 0, 3);
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { room: { value: room }, from: { value: from }, kLevel: SEA.level, kTime: TIME, kSun: SEA.sun, rough: SEA.rough, holes: SEA.holes },
    vertexShader: `varying vec3 w; void main(){ vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: /* glsl */ `varying vec3 w; uniform samplerCube room; uniform vec3 from; uniform float kLevel, kTime, kSun, rough; uniform vec4 holes[2]; ${NOISE} ${DEEP}
float wave(vec2 p){ float t = kTime; return kn(p*1.7+vec2(t*.22,-t*.17))*.6 + kn(p*4.1+vec2(-t*.35,t*.28))*.25 + kn(p*9.3+vec2(t*.6,t*.5))*.09*(1.+rough*3.) + kn(p*21.-t*1.3)*.03*(1.+rough*7.); }
void main(){
  for(int i=0;i<2;i++){ vec4 h = holes[i]; if(h.z < 0. ? length((w.xz-h.xy)/h.zw) < 1. : h.z > 0. && abs(w.x-h.x) < h.z && abs(w.z-h.y) < h.w) discard; }
  float e = .012, a = wave(w.xz); vec2 s = vec2(wave(w.xz+vec2(e,0.))-a, wave(w.xz+vec2(0.,e))-a)/e;
  vec3 eye = cameraPosition-w; float far = length(eye); eye /= far;
  s *= .085*(1.+rough*1.6)/(1.+far*.08); vec3 n = normalize(vec3(-s.x, 1., -s.y)); bool below = eye.y < 0.; if(below) n = -n;
  float c = clamp(dot(n, eye), 0., 1.), f;
  if(below){ float k = 1.-1.77*(1.-c*c); f = k <= 0. ? 1. : .02+.98*pow(1.-sqrt(k), 5.); } else f = .025+.975*pow(1.-c, 5.);
  vec3 r = reflect(-eye, n); if(!below) r.y = abs(r.y); else r.y = -abs(r.y);
  // the walls are near, so the mirror picture has to be looked up where the ray meets them
  vec3 lo = vec3(${(-W / 2).toFixed(2)},-.0,${(-D / 2).toFixed(2)}), hi = vec3(${(W / 2).toFixed(2)},3.3,${(D / 2).toFixed(2)}); vec3 q = max((hi-w)/r, (lo-w)/r); float l = min(min(q.x,q.y),q.z); vec3 d = w+r*max(l,.05)-from;
  vec3 col = textureCube(room, d, rough*2.).rgb;
  if(below) col = col*exp(-l*vec3(.62,.17,.155)*.6) + vec3(.010,.052,.056)*.6;
  vec3 o = col*f; float al = f;
  // a skin of light where it is stirred, and the milk of the sea itself
  float foam = smoothstep(.62,.9, kn(w.xz*13.+kTime*.8)*(.55+.6*kn(w.xz*3.-kTime*.4)))*rough; o += vec3(.10,.15,.14)*foam; al = max(al, foam*.35);
  if(below){ vec3 t = exp(-far*vec3(.62,.17,.155)); o = o*t + vec3(.010,.052,.056)*(1.-t)*al; }
  gl_FragColor = vec4(o, al); }`,
  });
  const s = new THREE.Mesh(g, m);
  s.renderOrder = 3; s.frustumCulled = false; s.userData.noRay = true; s.name = 'sea';
  return s;
}
/** Bubbles that go up in a column. */
export function bubbles(n: number) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i * 3] = Math.random() - 0.5; a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random() - 0.5; s[i] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { kTime: TIME, kLevel: SEA.level, at: { value: new THREE.Vector3() }, wide: { value: 0.3 }, tall: { value: 1 }, on: { value: 0 } },
    vertexShader: /* glsl */ `attribute float s; uniform float kTime, kLevel, wide, tall, on; uniform vec3 at; varying float a; void main(){ float k = fract(position.y + kTime*(.35+.5*s)); vec3 p = at + vec3(position.x*wide*(.5+k) + sin(kTime*5.+s*40.)*.012, k*tall, position.z*wide*(.5+k)); vec4 q = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp((4.+s*11.)*1.5/-q.z, 1.5, 22.); a = on*step(p.y, kLevel-.005)*smoothstep(0.,.1,k)*step(s, on+.02); }`,
    fragmentShader: `varying float a; void main(){ vec2 q = gl_PointCoord-.5; float d = length(q)*2.; float r = smoothstep(1.,.86,d)*smoothstep(.55,.92,d) + smoothstep(.3,.0,length(q-vec2(-.16,-.18))*2.)*.9; gl_FragColor = vec4(vec3(.32,.55,.52)*r*a, 1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.noRay = true; m.visible = false;
  return m;
}
