/** Out of the window: the night sea, frozen flat, and a mooring post with a lamp. It lies far under the house, where nothing else is. */
import * as THREE from 'three';
import { Flame, halo, TIME } from '../../gfx/fx.ts';
import { ball, box, cyl, Kit, limbs, torus, tube } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { keyShape } from '../../things/keys.ts';
import { flakes } from './air.ts';
import { SEA } from './plan.ts';

const NOISE = `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }`;
const MOON = 'normalize(vec3(.12,.42,-1.))';
export function buildSea(m: Mats) {
  const root = new THREE.Group(); root.position.set(...SEA);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: TIME },
    vertexShader: `varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 d; uniform float t; ${NOISE} void main(){ vec3 v = normalize(d); vec3 mo = ${MOON}; float a = acos(clamp(dot(v,mo),-1.,1.)); vec2 s = vec2(atan(v.x,-v.z), v.y)*vec2(2.,3.); float c = fbm(s*1.4+vec2(t*.012,0.)); vec3 k = mix(vec3(.012,.026,.05), vec3(.07,.12,.18), c*c*1.6)*(1.+exp(-max(v.y,0.)*5.)*.9); k += vec3(.35,.48,.6)*exp(-a*5.)*.8 + vec3(2.6,2.7,2.5)*smoothstep(.062,.056,a); vec2 sg = vec2(atan(v.x,-v.z)*55.,v.y*62.); k += step(.988,h(floor(sg)))*smoothstep(.2,.04,length(fract(sg)-.5))*smoothstep(.55,.35,c)*step(.05,v.y)*1.2; gl_FragColor = vec4(k,1.); }` }));
  root.add(sky);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(30, 60), new THREE.ShaderMaterial({ uniforms: { t: TIME },
    vertexShader: `varying vec3 w; void main(){ vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `varying vec3 w; uniform float t; ${NOISE}
float crack(vec2 p){ float a = 1.; for(int i=0;i<3;i++){ vec2 q = p+vec2(n(p*1.3+float(i)*7.),n(p*1.3+9.+float(i)*3.))*1.1; vec2 c = floor(q), f = fract(q); float d1 = 9., d2 = 9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o = vec2(x,y); vec2 r = o+vec2(h(c+o),h(c+o+31.))-f; float d = dot(r,r); if(d<d1){ d2 = d1; d1 = d; } else if(d<d2) d2 = d; } a = min(a, smoothstep(.0,.03+.02*float(i),sqrt(d2)-sqrt(d1))+float(i)*.28); p = p*2.3+4.; } return a; }
void main(){ vec2 p = w.xz; vec3 v = normalize(w-cameraPosition); float far = length(p-cameraPosition.xz); float cr = crack(p*.42); float snow = smoothstep(.47,.66,fbm(p*.55+3.)+.10*n(p*9.)); vec3 deep = mix(vec3(.008,.045,.06), vec3(.03,.13,.15), fbm(p*.8)); vec3 c = deep; c += vec3(.16,.27,.3)*(1.-cr); vec2 b = floor(p*7.); c += vec3(.2,.3,.32)*step(.93,h(b))*smoothstep(.32,.2,length(fract(p*7.)-.5))*(1.-snow);
  vec3 nn = normalize(vec3((n(p*5.)-.5)*.10,1.,(n(p*5.+9.)-.5)*.10)); vec3 r = reflect(v,nn); vec3 mo = ${MOON}; float g = pow(max(dot(r,mo),0.),60.); float fr = pow(1.-max(-v.y,0.),4.); c = mix(c, vec3(.07,.13,.19), fr*.8); c += vec3(1.6,1.7,1.6)*g*(1.-snow);
  vec3 s = vec3(.22,.29,.40)*(.7+.5*fbm(p*3.)); s += vec3(.4)*step(.985,h(floor(p*60.)))*smoothstep(6.,1.,far); vec3 l = vec3(.75,0.,-6.6)+vec3(0.,0.,0.); float lamp = 1./(1.+dot(p-l.xz,p-l.xz)*1.6); s += vec3(1.1,.55,.2)*lamp*.6; c += vec3(1.,.5,.18)*lamp*.35; float win = 1./(1.+dot(p-vec2(0.,2.1),p-vec2(0.,2.1))*.9); s += vec3(1.,.6,.3)*win*.35; c += vec3(1.,.6,.3)*win*.12; c = mix(c,s,snow); c = mix(c, vec3(.06,.10,.15), smoothstep(9.,28.,far)); gl_FragColor = vec4(c,1.); }` }));
  ice.rotation.x = -Math.PI / 2; root.add(ice);
  // the post
  const k = new Kit(), P: [number, number, number] = [0.75, 0, -6.6];
  k.in(P, [0.03, 0, -0.045], () => {
    k.add(m.oak, cyl(0.075, 1.5, 14, 0.066), { at: [0, 0.72, 0] }); k.add(m.iron, cyl(0.078, 0.04, 18), { at: [0, 1.44, 0] }); for (const y of [0.4, 0.95]) k.add(m.plain(0x8c7a58, 0.95), torus(0.077, 0.012, 26, 8), { at: [0, y, 0], rot: [Math.PI / 2 + 0.05, 0, 0] });
    k.add(m.iron, tube([[0.02, 1.46, 0], [0.02, 1.86, 0], [0.12, 1.98, 0], [0.24, 1.94, 0], [0.26, 1.86, 0]], 0.011, 34, 8)); k.add(m.iron, tube([[0, 1.2, 0.07], [0, 1.19, 0.11], [0, 1.2, 0.125], [0, 1.222, 0.13]], 0.005, 16, 7));
    k.lathe(m.brass, [[0, 0.19], [0.012, 0.18], [0.07, 0.13], [0.075, 0.125], null, [0.06, 0.12], [0, 0.12]], [0.26, 1.66, 0], { seg: 8 }); k.lathe(m.brass, [[0, 0], [0.06, 0], [0.06, 0.012], [0, 0.014]], [0.26, 1.66, 0], { seg: 8 }); for (let i = 0; i < 4; i++) k.add(m.brass, limbs([0.26 + Math.cos(i * 1.571) * 0.055, 1.67, Math.sin(i * 1.571) * 0.055], [0.26 + Math.cos(i * 1.571) * 0.06, 1.785, Math.sin(i * 1.571) * 0.06], 0.004, 0.004, 6));
  });
  // snow heaped at its foot, some floes, and a boat that isn't going anywhere
  for (const [x, z, s] of [[0.75, -6.55, 0.4], [-2.5, -8.6, 0.75]]) k.add(m.plain(0x8ea6cc, 0.95), ball(1, 20), { at: [x, -0.02, z], scale: [s, s * 0.22, s * 0.8], cast: false });
  k.in([-2.4, 0.05, -9.2], [0.06, 0.7, 0.16], () => { const hull = new THREE.SphereGeometry(1, 26, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); k.add(m.oak, hull, { at: [0, 0.34, 0], scale: [0.5, 0.42, 1.35] }); k.add(m.walnut, torus(1, 0.03, 50, 6), { at: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0], scale: [0.5, 1.35, 1] }); for (const z of [-0.5, 0.35]) k.box(m.oak, [0.86, 0.03, 0.18], [0, 0.3, z]); k.add(m.oak, limbs([-0.2, 0.36, 0.9], [0.35, 0.4, -0.9], 0.018)); });
  // the window you climbed out of, in a wall that is otherwise not there
  k.in([0, 0, 2.6], [0, Math.PI, 0], () => { k.box(m.stone, [3.2, 0.9, 0.3], [0, 0.42, -0.1], { bevel: 0.05 }); for (const s of [-1, 1]) k.box(m.stone, [0.85, 1.7, 0.3], [s * 1.1, 1.6, -0.1], { bevel: 0.05 }); k.box(m.stone, [3.0, 0.6, 0.3], [0, 2.7, -0.1], { bevel: 0.05 }); k.box(m.walnut, [1.36, 0.05, 0.2], [0, 0.9, 0.06]); for (const s of [-1, 1]) k.box(m.walnut, [0.05, 1.6, 0.1], [s * 0.65, 1.7, 0.02]); k.box(m.walnut, [1.3, 0.05, 0.08], [0, 1.98, 0.02]); k.box(m.walnut, [0.025, 0.46, 0.05], [0, 2.22, 0.02]); });
  root.add(k.build());
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.ShaderMaterial({ vertexShader: `varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 u; void main(){ float p = step(.33,fract(u.x*3.))*step(.12,fract(u.y*1.2)); vec3 c = mix(vec3(.55,.26,.09), vec3(1.7,1.0,.45), exp(-length((u-vec2(.55,.72))*vec2(2.,2.6))*2.)); c *= mix(.5,1.,p); gl_FragColor = vec4(c,1.); }` }));
  glow.position.set(0, 1.7, 2.66); glow.rotation.y = Math.PI; root.add(glow);
  const lamp = new Flame([P[0] + 0.33, 1.69, P[2]], 0.035, 0.07); root.add(lamp, halo([P[0] + 0.33, 1.73, P[2]], 1.2, 0xffa850, 0.4), halo([0, 1.7, 2.4], 3.4, 0xffa050, 0.1));
  const key = new THREE.Group(); key.add(keyShape(m.steel, [[0, 0.007], [0.006, 0.014], [0.012, 0.007], [0.018, 0.012]])); key.children[0].position.y = -0.045; key.scale.setScalar(1.7); key.position.set(P[0] + 0.055, 1.215, P[2] + 0.158); root.add(key);
  const fall = flakes('snow', 700, [-7, -0.1, -11], [7, 6, 3], { fall: 0.6, size: 0.014, blown: 0 }); root.add(fall.obj); fall.obj.position.set(0, 0, 0);
  // the flakes are placed in the world, not in this group
  const u = (fall.obj as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>).material.uniforms; u.lo.value.add(root.position); u.hi.value.add(root.position);
  void box;
  root.visible = false;
  return { root, key, show: (on: boolean) => { root.visible = on; fall.on(on ? 1 : 0); } };
}
