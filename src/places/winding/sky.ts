/** The morning: one sky for the windows and for the great clock face, from the last of the night (0) to the sun on the water (1). */
import * as THREE from 'three';
import { TIME } from '../../gfx/fx.ts';

/** how far the night has gone; the room eases it along */
export const DAWN = { value: 0 };
const NOISE = /* glsl */ `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 four(vec3 a, vec3 b, vec3 c, vec3 d, float k){ return k<.4 ? mix(a,b,k/.4) : k<.8 ? mix(b,c,(k-.4)/.4) : mix(c,d,(k-.8)/.2); }
// az: how far from where the sun comes up, 0 to 1; y: how high
vec3 heaven(float az, float y, float k){ float up = clamp(y*1.6,0.,1.);
  vec3 low = four(vec3(.035,.06,.12), vec3(.34,.20,.26), vec3(1.5,.62,.28), vec3(3.0,1.9,.95), k), mid = four(vec3(.018,.035,.085), vec3(.12,.13,.27), vec3(.62,.42,.46), vec3(1.3,1.15,1.1), k), top = four(vec3(.008,.016,.045), vec3(.035,.06,.16), vec3(.16,.24,.44), vec3(.42,.66,1.05), k);
  low = mix(low, mix(mid, top, .3), az*.8); vec3 c = mix(low, mid, smoothstep(0.,.35,up)); return mix(c, top, smoothstep(.25,1.,up)); }`;
const VS = /* glsl */ `varying vec3 wp; varying vec2 lp; void main(){ lp = position.xy; vec4 q = modelMatrix*vec4(position,1.); wp = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`;

/** the view from a window: sky, a far line of cloud, the sea */
export function view(w: number, h: number): THREE.Mesh {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { t: TIME, k: DAWN }, vertexShader: VS, fragmentShader: /* glsl */ `varying vec3 wp; varying vec2 lp; uniform float t, k; ${NOISE}
void main(){ vec3 v = normalize(wp-cameraPosition); float a = atan(v.x,-v.z); float az = abs(a)/3.1416; float y = v.y+.06; vec3 c = heaven(az, max(y,0.), k);
  float cl = smoothstep(.45,.8,fbm(vec2(a*2.2+t*.004, y*9.+3.)))*smoothstep(.0,.08,y)*smoothstep(.75,.15,y); vec3 lit = four(vec3(.03,.045,.09), vec3(.42,.22,.27), vec3(1.7,.75,.42), vec3(3.2,2.3,1.6), k); c = mix(c, lit, cl*.55);
  c += vec3(1.)*step(.985,h(floor(vec2(a,y)*70.)))*smoothstep(.3,.05,length(fract(vec2(a,y)*70.)-.5))*(1.-smoothstep(.0,.45,k))*step(0.,y)*(1.-cl);
  if(y<0.){ float d = 1./(-y+.02); vec3 r = heaven(az, .05+.25*n(vec2(a*d*2.4, d*1.7+t*.35)), k); float w = n(vec2(a*d*1.6, d*1.2+t*.45))*.6+n(vec2(a*d*4.2+t*.2, d*3.-t*.7))*.4; c = r*(.28+.5*w)+vec3(.0,.012,.02); c += lit*pow(w,5.)*1.6*exp(-az*3.); c = mix(c, heaven(az,.0,k), exp(y*30.)*.7); }
  gl_FragColor = vec4(c,1.); }` }));
}
/** the glass of the clock: milk white, with the morning behind it, and the numbers the wrong way round */
export function opal(r: number, marks: THREE.Texture): THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial> {
  return new THREE.Mesh(new THREE.CircleGeometry(r, 96), new THREE.ShaderMaterial({ uniforms: { k: DAWN, marks: { value: marks }, r: { value: r }, t: TIME }, vertexShader: VS, fragmentShader: /* glsl */ `varying vec3 wp; varying vec2 lp; uniform float k, r, t; uniform sampler2D marks; ${NOISE}
void main(){ vec2 p = lp/r; vec3 c = heaven(abs(p.x)*.12, .02+.42*(p.y+1.)*.5, k); float sy = mix(-1.5,-.12,smoothstep(.35,1.,k)); float d = length(p-vec2(.16,sy)); c += four(vec3(.0), vec3(.25,.10,.05), vec3(2.2,.9,.3), vec3(5.5,3.8,2.), k)*exp(-d*2.6);
  c *= .78+.3*fbm(p*3.)+.12*fbm(p*22.); c = c*.85+vec3(.010,.016,.03); float ink = texture2D(marks, p*.5+.5).a; c *= 1.-ink*.985; float dist = length(p); c *= 1.-.5*smoothstep(.8,1.,dist); gl_FragColor = vec4(c,1.); }` }));
}
