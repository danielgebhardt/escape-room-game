/** Flames, glows, the storm outside the window, dust in the light. All are small shaders that add light and cast nothing. */
import * as THREE from 'three';
import { rnd, type V3 } from './geo.ts';

export const TIME = { value: 0 };
export const LIGHTNING = { value: 0 };

const flameGeo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
const FLAME = /* glsl */ `varying vec2 vUv; uniform float t, seed, on, warm; uniform vec3 tint;
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(i.x+i.y*57.,i.x+1.+i.y*57.,i.x+(i.y+1.)*57.,i.x+1.+(i.y+1.)*57.))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
void main(){ vec2 p = vUv*2.-1.; p.y = vUv.y; float y = p.y;
  float sway = (n(vec2(seed*9., t*1.7))-.5)*.5*y*y + (n(vec2(y*3.-t*4., seed*5.+t))-.5)*.22*y;
  float hgt = .82 + .16*n(vec2(t*6., seed*3.)); y /= mix(.02, hgt, on); if(y>1.) discard;
  float w = .34*pow(y+.02,.42)*pow(max(1.-y,0.),.72)*1.5; float d = abs(p.x-sway)/max(w,.001);
  float body = smoothstep(1.,.35,d); float core = smoothstep(.75,.0,d)*smoothstep(0.,.25,y)*smoothstep(1.,.35,y);
  vec3 c = mix(vec3(1.,.30,.05), vec3(1.,.72,.30), core)*body*1.5 + vec3(1.,.85,.5)*core*2.2; c += vec3(.10,.22,1.)*smoothstep(.22,.0,y)*body*1.3;
  c = mix(dot(c,vec3(.4))*tint*1.6, c, warm); gl_FragColor = vec4(c*on, body*on); }`;
const BILL = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; vec4 o = modelMatrix*vec4(0.,0.,0.,1.); float sx = length(modelMatrix[0].xyz), sy = length(modelMatrix[1].xyz);
  vec3 f = cameraPosition-o.xyz; f.y *= .0; f = normalize(f); vec3 r = normalize(cross(vec3(0.,1.,0.), f)); vec3 w = o.xyz + r*position.x*sx + vec3(0.,1.,0.)*position.y*sy + f*.004; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`;

/** A flame that faces the camera. `on` goes from 0 to 1. */
export class Flame extends THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  constructor(at: V3, w: number, h: number, tint?: number) {
    super(flameGeo, new THREE.ShaderMaterial({ vertexShader: BILL, fragmentShader: FLAME, uniforms: { t: TIME, seed: { value: rnd() * 20 }, on: { value: 1 }, warm: { value: tint === undefined ? 1 : 0 }, tint: { value: new THREE.Color(tint ?? 0xffffff) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.position.set(...at);
    this.scale.set(w, h, 1);
    this.userData.noRay = true;
  }
  get on() { return this.material.uniforms.on.value as number; }
  set on(v: number) { this.material.uniforms.on.value = v; this.visible = v > 0.01; }
}

/** A soft round glow in the air. */
export function halo(at: V3, size: number, color: number, power = 1): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; vec4 o = viewMatrix*modelMatrix*vec4(0.,0.,0.,1.); o.xy += position.xy*length(modelMatrix[0].xyz); gl_Position = projectionMatrix*o; }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform vec3 color; uniform float power; void main(){ float d = length(vUv-.5)*2.; float a = pow(max(1.-d,0.),2.6); gl_FragColor = vec4(color*a*power, 1.); }`,
    uniforms: { color: { value: new THREE.Color(color) }, power: { value: power } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  m.position.set(...at);
  m.scale.setScalar(size);
  m.userData.noRay = true;
  return m;
}

/** The storm, seen through wet glass: sky, moon behind clouds, a black sea, rain on the pane, now and then lightning. */
export function stormGlass(w: number, h: number): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec3 wp; varying vec2 lp; void main(){ lp = position.xy; vec4 q = modelMatrix*vec4(position,1.); wp = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: /* glsl */ `varying vec3 wp; varying vec2 lp; uniform float t, bolt;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 drops(vec2 p, float s, float sp){ p *= s; float col = floor(p.x); p.y += t*sp*(.4+.6*h(vec2(col,3.))) + h(vec2(col,9.))*20.; vec2 id = floor(p); vec2 f = fract(p)-.5; float r = h(id+.5);
  vec2 c = vec2((r-.5)*.6, sin((t*.6+r*9.)*(.5+r))*.25); vec2 q = f-c; q.y *= .75; float d = length(q); float a = smoothstep(.16*r+.05,.02,d)*step(.45,r);
  float trail = smoothstep(.06,.0,abs(f.x-c.x))*step(c.y,f.y)*(.5-f.y)*step(.45,r); return vec3(q*a*9., a+trail*.5); }
void main(){ vec3 d = normalize(wp-cameraPosition); vec3 a = drops(lp, 14., .9), b = drops(lp+3.3, 30., .35), c = drops(lp+7.7, 58., .05);
  vec2 ref = a.xy+b.xy*.6+c.xy*.35; float wet = clamp(a.z+b.z+c.z,0.,1.);
  vec2 s = vec2(d.z, d.y)/max(d.x,.2) + ref*.25 + (n(lp*7.+vec2(0.,t*.3))-.5)*.02;
  float cl = fbm(s*vec2(1.6,2.6)+vec2(t*.02,0.)); float cl2 = fbm(s*vec2(4.,6.)+vec2(t*.05,3.));
  float moon = length(s-vec2(-.24,.44)); vec3 sky = mix(vec3(.006,.011,.02), vec3(.05,.085,.13), cl*cl2*1.9);
  float open = smoothstep(.62,.30,cl); sky += vec3(.55,.68,.85)*exp(-moon*5.)*(.25+.6*open); sky += vec3(1.5,1.6,1.7)*smoothstep(.062,.055,moon)*(.25+.75*open);
  sky += vec3(.7,.8,1.1)*bolt*(cl*cl2*3.+.15);
  float sea = smoothstep(.01,-.01,s.y+.03); vec3 w = vec3(.004,.009,.014)*(1.+n(vec2(s.x*40.,18./(abs(s.y)+.05)+t))*1.4) + vec3(.35,.45,.55)*exp(-abs(s.x+.24)*7.)*pow(n(vec2(s.x*50.,26./(abs(s.y+.03)+.03)-t*1.5)),4.)*.8 + bolt*.06;
  vec3 col = mix(sky, w, sea); col += wet*vec3(.02,.028,.036)+ max(ref.y,0.)*vec3(.05,.07,.09)*wet; float rain = smoothstep(.965,1.,n(vec2(s.x*90.+s.y*9., s.y*3.+t*9.)))*.05; col += rain;
  gl_FragColor = vec4(col*1.6, 1.); }`,
    uniforms: { t: TIME, bolt: LIGHTNING },
  }));
  m.name = 'storm';
  return m;
}

/** A slanted shaft of light with dust turning in it, made of a few see-through sheets. */
export function shaft(from: THREE.Vector3[], dir: THREE.Vector3, len: number, color: number, power: number): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const pos: number[] = [], uv: number[] = [];
  // sheets across the window, each pushed along the light's way
  const [a, b, c, d] = from, N = 9;
  const L = (p: THREE.Vector3, q: THREE.Vector3, t: number) => p.clone().lerp(q, t);
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    for (const [p, q] of [[L(a, b, t), L(d, c, t)], [L(a, d, t), L(b, c, t)]]) {
      const p2 = p.clone().addScaledVector(dir, len), q2 = q.clone().addScaledVector(dir, len);
      for (const [v, u, w] of [[p, 0, 0], [q, 1, 0], [q2, 1, 1], [p, 0, 0], [q2, 1, 1], [p2, 0, 1]] as [THREE.Vector3, number, number][]) { pos.push(v.x, v.y, v.z); uv.push(u, w); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; varying vec3 wp; void main(){ vUv = uv; wp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 wp; uniform vec3 color; uniform float power, t, bolt;
float h(vec3 p){ p = fract(p*.3183+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ float e = smoothstep(0.,.12,vUv.x)*smoothstep(1.,.88,vUv.x)*smoothstep(1.,.35,vUv.y); float d = .55+.45*n(wp*3.+vec3(t*.06,-t*.03,0.)); float near = smoothstep(.2,1.1,length(wp-cameraPosition)); gl_FragColor = vec4(color*e*d*near*power*(1.+bolt*7.), 1.); }`,
    uniforms: { color: { value: new THREE.Color(color) }, power: { value: power }, t: TIME, bolt: LIGHTNING }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  m.frustumCulled = false;
  m.userData.noRay = true;
  return m;
}

/** Slow specks of dust, bright where the moon falls. */
export function dust(n: number, min: V3, max: V3): THREE.Points {
  const p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = min[k] + rnd() * (max[k] - min[k]); s[i] = rnd(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `attribute float s; uniform float t; varying float a; void main(){ vec3 p = position + vec3(sin(t*.11+s*40.), sin(t*.07+s*70.), cos(t*.09+s*55.))*.22; vec4 q = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp((2.+s*3.)*1.6/-q.z, 1., 5.); a = (.35+.65*sin(t*.5+s*90.)*sin(t*.5+s*90.))*smoothstep(.25,.8,-q.z); }`,
    fragmentShader: `varying float a; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(.5,.52,.5)*a*smoothstep(.5,.1,d)*.22, 1.); }`,
    uniforms: { t: TIME }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  m.frustumCulled = false;
  m.userData.noRay = true;
  return m;
}
