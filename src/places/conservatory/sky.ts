/** What lies outside the glass, and the glass itself: a garden wall, bare trees, and four different skies. */
import * as THREE from 'three';
import { LIGHTNING, TIME } from '../../gfx/fx.ts';
import type { V3 } from '../../gfx/geo.ts';

const NOISE = /* glsl */ `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }`;
export interface Sky { top: number; low: number; ground: number; moon: number; stars: number; snow: number; rain: number; cloud: number; power: number }
export class Outside {
  readonly u = { t: TIME, bolt: LIGHTNING, top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, ground: { value: new THREE.Color() }, k: { value: new THREE.Vector4() }, cloud: { value: 0 }, moonAt: { value: new THREE.Vector3() } };
  readonly mesh: THREE.Mesh;
  constructor() {
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */ `varying vec3 d; uniform float t, bolt, cloud; uniform vec3 top, low, ground, moonAt; uniform vec4 k; ${NOISE}
float trees(float a, float s, float hgt){ float b = .35+.65*n(vec2(a*s, 3.)); float twig = fbm(vec2(a*s*9., 1.7)); return hgt*(b*.75+twig*.6*b); }
void main(){ vec3 v = normalize(d); float el = v.y, a = atan(v.z, v.x)*3.;
  float cl = fbm(v.xz/(abs(el)+.35)*2.2 + vec2(t*.012, 0.)); vec3 c = mix(low, top, pow(clamp(el*1.35,0.,1.),.62));
  c = mix(c, c*(.35+1.3*cl), cloud); c += vec3(.75,.85,1.2)*bolt*(cl*1.6+.2);
  vec2 sp = v.xz/(el+.9)*46.; vec2 si = floor(sp); float st = h(si); vec2 so = fract(sp)-.5; c += k.y*vec3(.9,.95,1.1)*step(.93,st)*smoothstep(.16,.0,length(so-(vec2(h(si+3.),h(si+9.))-.5)*.6))*smoothstep(.02,.3,el)*(.5+.5*sin(t*(1.+st*3.)+st*90.));
  float md = acos(clamp(dot(v, normalize(moonAt)),-1.,1.)); c += k.x*(vec3(1.5,1.55,1.6)*smoothstep(.040,.036,md)*(.8+.3*n(v.xy*60.)) + vec3(.22,.3,.42)*exp(-md*7.));
  // two rows of trees behind a wall, the far ones paler
  float t1 = trees(a, 2.3, .30), t2 = trees(a+5., 1.4, .42); vec3 far = mix(low, ground, .5)*.62, near = mix(low*.35, ground*.12, .6);
  c = mix(c, far, smoothstep(.006,-.006, el-t1*.62-.02)*.86); c = mix(c, near, smoothstep(.006,-.006, el-t2*.42*smoothstep(.35,.6,n(vec2(a*1.1,8.)))-.015));
  float wall = .055+.004*step(.5,fract(a*7.)); vec3 brick = near*1.5*(.7+.5*n(vec2(a*60.,el*260.))); c = mix(c, brick, smoothstep(.002,-.002, el-wall)); c = mix(c, ground, k.z*smoothstep(.003,-.001, abs(el-wall-.004)-.004));
  vec3 g = ground*(.55+.5*n(vec2(a*9., 1./(abs(el)+.04)))+ .25*n(vec2(a*50., 3./(abs(el)+.03)))); c = mix(c, g, smoothstep(.002,-.004, el+.005));
  // weather between here and there
  float s = 0.; for(int i=0;i<3;i++){ float f = float(i); vec2 q = vec2(a*(14.+f*11.)+sin(t*.4+f)*.3+f*3.1, el*(34.+f*24.)+t*(1.5+f*.6)); vec2 id = floor(q); vec2 o = fract(q)-.5-(vec2(h(id),h(id+5.))-.5)*.7; s += smoothstep(.17,.03,length(o*vec2(1.,1.)))*step(.45,h(id+2.)); }
  c = mix(c, vec3(max(low.r,max(low.g,low.b)))*1.35+ground*.35, clamp(s,0.,1.)*k.z*.8);
  float r = smoothstep(.93,1., n(vec2(a*70.+el*14., el*5.+t*11.)))*.5 + smoothstep(.95,1., n(vec2(a*130.+el*20., el*8.+t*16.)))*.35; c += r*k.w*(low*1.6+.02);
  gl_FragColor = vec4(c, 1.); }`,
    }));
    this.mesh.name = 'outside'; this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
  }
  set(s: Sky, moonAt: V3) { this.u.top.value.set(s.top).multiplyScalar(s.power); this.u.low.value.set(s.low).multiplyScalar(s.power); this.u.ground.value.set(s.ground).multiplyScalar(s.power); this.u.k.value.set(s.moon, s.stars, s.snow, s.rain); this.u.cloud.value = s.cloud; this.u.moonAt.value.set(...moonAt); }
}

export interface Pane { a: V3; b: V3; c: V3; d: V3; /** lies under the sky: snow stays on it */ up?: number; /** the winter from which it is broken */ broken?: number; /** one of the panes in the very top, which only ice can break */ top?: boolean }
export interface GlassLook { frost: number; grime: number; snow: number; wet: number; mist: number; light: number }
/** All panes in one mesh. Frost grows in from their edges, dirt collects there, rain runs down them, and broken ones keep their splinters. */
export class Glazing {
  readonly u: Record<string, THREE.IUniform>;
  readonly mesh: THREE.Mesh;
  constructor(panes: Pane[], noise: THREE.Texture) {
    const pos: number[] = [], uv: number[] = [], dim: number[] = [], info: number[] = [], L = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    panes.forEach((p, i) => {
      const w = (L(p.a, p.b) + L(p.d, p.c)) / 2, h = (L(p.a, p.d) + L(p.b, p.c)) / 2;
      for (const [v, x, y] of [[p.a, 0, 0], [p.b, 1, 0], [p.c, 1, 1], [p.a, 0, 0], [p.c, 1, 1], [p.d, 0, 1]] as [V3, number, number][]) { pos.push(...v); uv.push(x, y); dim.push(w, h); info.push(p.broken ?? 9, ((i * 0.618) % 1) + 0.01, p.up ?? 0, p.top ? 1 : 0); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('dim', new THREE.Float32BufferAttribute(dim, 2)); g.setAttribute('info', new THREE.Float32BufferAttribute(info, 4));
    g.computeVertexNormals();
    this.u = { t: TIME, bolt: LIGHTNING, uNz: { value: noise }, year: { value: 3 }, hole: { value: 0 }, k: { value: new THREE.Vector4() }, mist: { value: 0 }, amb: { value: new THREE.Color() }, shine: { value: new THREE.Color() } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 dim; attribute vec4 info; varying vec2 vUv, vD; varying vec4 vI; varying vec3 wp, wn; void main(){ vUv = uv; vD = dim; vI = info; wp = (modelMatrix*vec4(position,1.)).xyz; wn = normal; gl_Position = projectionMatrix*viewMatrix*vec4(wp,1.); }',
      fragmentShader: /* glsl */ `varying vec2 vUv, vD; varying vec4 vI; varying vec3 wp, wn; uniform sampler2D uNz; uniform float t, bolt, year, hole, mist; uniform vec4 k; uniform vec3 amb, shine;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
void main(){ vec2 p = vUv*vD; float id = vI.y; vec2 q = p + vec2(id*7.3, id*3.1); float e = min(min(p.x, vD.x-p.x), min(p.y, vD.y-p.y));
  vec4 n1 = texture2D(uNz, q*1.1), n2 = texture2D(uNz, q*4.7);
  float gone = max(step(vI.x, year+.5), vI.w*step(.5,hole));
  if(gone > .5){ vec2 c = (vUv-.5-vec2(sin(id*40.),cos(id*31.))*.08); float a = atan(c.y,c.x), r = length(c*vec2(1.,1.)); float z = abs(fract(a*1.75+id*9.)-.5)*2.; float edge = .30+.17*z*(.5+.5*sin(a*3.+id*50.))+.05*n1.r+vI.w*.08; if(r < edge) discard; }
  // ferns of frost
  float fern = abs(sin(n1.g*21.+q.y*9.))*.5+n2.r*.5; float reach = k.x*(.34+.25*n1.r)*min(vD.x,vD.y)*2.1; float fr = k.x*smoothstep(reach, reach*.15, e + (fern-.5)*.10)*(.45+.55*fern); fr = max(fr, smoothstep(.82,1.,k.x)*(.30+.25*n1.r));
  float gr = k.y*(smoothstep(.10,.0,e)*.55 + .42*smoothstep(.45,.95,n1.b) + .16);
  float sn = k.z*vI.z*smoothstep(.12,.30, n1.a*.55+n2.g*.12 + (1.-vUv.y)*.25);
  vec3 V = normalize(cameraPosition-wp), N = normalize(wn); float f = pow(1.-abs(dot(V,N)), 4.);
  vec3 c = vec3(0.); float a = .035;
  c = mix(c, amb*vec3(.88,.96,1.08), fr); a = max(a, fr*.86);
  c = mix(c, amb*vec3(.20,.22,.13), gr*(1.-fr)); a = max(a, gr*.8);
  c = mix(c, amb*vec3(.72,.84,1.05)*(.75+.35*n1.g), sn); a = max(a, sn*.96);
  a = max(a, mist*(.10+.25*smoothstep(.16,0.,e))); c += mist*amb*.25*smoothstep(.2,0.,e);
  float run = 0.; if(k.w > .01){ vec2 w = q*vec2(34.,9.); w.y += t*(1.1+h(vec2(floor(w.x),1.))*1.6); vec2 i = floor(w); float r = h(i); vec2 o = fract(w)-.5; o.x += (r-.5)*.6+sin(w.y*2.+r*6.)*.08; run = smoothstep(.2,.02,length(o*vec2(1.,.5)))*step(.62,r) + .5*smoothstep(.09,.0,abs(o.x))*step(0.,o.y)*step(.62,r)*(1.-o.y*2.); run *= k.w; }
  c += run*(amb*.55+shine*.5); a = max(a, run*.35);
  c += shine*(f*.55+.02) + bolt*vec3(.5,.6,.8)*(.05+.5*fr+.3*run); a = max(a, f*.35);
  gl_FragColor = vec4(c, clamp(a,0.,1.)); }`,
    }));
    this.mesh.name = 'glazing'; this.mesh.renderOrder = 2;
  }
  set(y: number, l: GlassLook, amb: number, shine: number) { this.u.year.value = y; (this.u.k.value as THREE.Vector4).set(l.frost, l.grime, l.snow, l.wet); this.u.mist.value = l.mist; (this.u.amb.value as THREE.Color).set(amb).multiplyScalar(l.light); (this.u.shine.value as THREE.Color).set(shine).multiplyScalar(0.35); }
}

/** Snow or rain that comes in where the roof is open. */
export class Fall {
  readonly mesh: THREE.Points;
  readonly u = { t: TIME, rain: { value: 0 }, col: { value: new THREE.Color(1, 1, 1) } };
  constructor() {
    const N = 420, s = new Float32Array(N * 3), p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) s[i] = (Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s.map(Math.abs), 3));
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `attribute vec3 s; uniform float t, rain; varying float a; varying float rr; void main(){ float sp = mix(.16+.1*s.z, 1.5+.6*s.z, rain); float f = fract(s.y+t*sp); float an = s.x*6.283 + (1.-rain)*sin(t*.5+s.z*20.)*.5; float r = sqrt(s.z)*(.5+.25*f);
  vec3 q = vec3(cos(an)*r, 5.35-f*5.0, sin(an)*r+.12); vec4 m = modelViewMatrix*vec4(q,1.); gl_Position = projectionMatrix*m; gl_PointSize = clamp(mix(15.,26.,rain)/-m.z, 1.5, mix(9.,18.,rain)); a = smoothstep(0.,.06,f)*smoothstep(1.,.95,f)*smoothstep(.2,.7,-m.z); rr = rain; }`,
      fragmentShader: `varying float a, rr; uniform vec3 col; void main(){ vec2 p = gl_PointCoord-.5; float d = mix(smoothstep(.5,.12,length(p)), smoothstep(.05,.0,abs(p.x))*smoothstep(.5,.1,abs(p.y)), rr); gl_FragColor = vec4(col*d*a, 1.); }`,
    }));
    this.mesh.frustumCulled = false;
  }
}
