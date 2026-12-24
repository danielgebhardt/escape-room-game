/**
 * The renderer and its lens. The room is drawn in high dynamic range, then gets soft contact shadows (from depth), depth of field, a glow
 * round bright things, film-like colour and a little grain.
 */
import * as THREE from 'three';

export type Quality = 'low' | 'medium' | 'high';
interface Tier { dpr: number; samples: number; ao: boolean; dof: number; shadow: number; tex: number }
export const TIERS: Record<Quality, Tier> = {
  low: { dpr: 1, samples: 2, ao: false, dof: 0, shadow: 1024, tex: 512 },
  medium: { dpr: 1.5, samples: 4, ao: true, dof: 14, shadow: 1024, tex: 1024 },
  high: { dpr: 2, samples: 4, ao: true, dof: 26, shadow: 2048, tex: 2048 },
};

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const DEPTH = /* glsl */ `
uniform sampler2D tDepth; uniform float near, far; uniform vec2 px; uniform float tanY, aspect;
float viewZ(vec2 u){ float d = texture2D(tDepth, u).x; return near*far/(far-(far-near)*d); }
vec3 viewPos(vec2 u){ float z = viewZ(u); return vec3((u*2.-1.)*vec2(tanY*aspect, tanY)*z, -z); }`;
const AO = /* glsl */ `varying vec2 vUv; ${DEPTH}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
void main(){
  vec3 p = viewPos(vUv);
  if(-p.z > far*.95){ gl_FragColor = vec4(1.); return; }
  vec3 a = viewPos(vUv+vec2(px.x,0.))-p, b = p-viewPos(vUv-vec2(px.x,0.)), c = viewPos(vUv+vec2(0.,px.y))-p, d = p-viewPos(vUv-vec2(0.,px.y));
  vec3 n = normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(d.z)?c:d));
  float turn = ign(gl_FragCoord.xy)*6.2831; float occ = 0., wide = 0.;
  for(int i=0;i<N;i++){
    float t = (float(i)+.5)/float(N); float ang = turn + float(i)*2.39996;
    // two sizes at once: creases, and the soft dark under furniture
    float R = (i%2==0) ? .07 : .34; R = min(R, -p.z*.22);
    vec2 o = vec2(cos(ang), sin(ang))*sqrt(t)*R/(-p.z*tanY)*.5*vec2(1./aspect,1.);
    vec3 q = viewPos(clamp(vUv+o, vec2(.001), vec2(.999)))-p; float l = length(q);
    float w = 1.-smoothstep(R*.6, R*1.8, l);
    occ += max(0., dot(n,q)/max(l,1e-4) - .08)*w; wide += 1.;
  }
  gl_FragColor = vec4(clamp(1.-1.75*occ/wide,0.,1.), -p.z/40., 0., 1.);
}`;
const AOBLUR = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn; uniform vec2 dir;
void main(){ vec4 c = texture2D(tIn, vUv); float s = c.x, w = 1.; for(int i=-4;i<=4;i++){ if(i==0) continue; vec4 q = texture2D(tIn, vUv+dir*float(i)); float k = exp(-float(i*i)/9.)*max(0.,1.-abs(q.y-c.y)*40./(c.y*1.6+.02)); s += q.x*k; w += k; } gl_FragColor = vec4(s/w, c.y, 0., 1.); }`;
const COC = /* glsl */ `uniform float focus, sharp, soft; float coc(float z){ float d = (z-focus); float f = d<0. ? -d/max(focus*.55,.05) : d/max(focus*soft,.05); return clamp((f-sharp)*1.2, 0., 1.)*(d<0.?-1.:1.); }`;
const PRE = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn, tAo; uniform float useAo; ${DEPTH} ${COC}
void main(){ vec3 c = texture2D(tIn, vUv).rgb; if(useAo>.5){ float a = texture2D(tAo, vUv).x; c *= mix(a, 1., clamp(dot(c,vec3(.3333))*.5-.4,0.,1.)); } c = min(c, vec3(24.)); gl_FragColor = vec4(c, coc(viewZ(vUv))*.5+.5); }`;
const DOF = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn; uniform vec2 px; uniform float maxR;
void main(){ vec4 c = texture2D(tIn, vUv); float cc = abs(c.a*2.-1.); vec3 s = c.rgb; float w = 1.;
  for(int i=1;i<N;i++){ float t = sqrt(float(i)/float(N)); float a = float(i)*2.39996; vec2 o = vec2(cos(a),sin(a))*t*maxR; vec4 q = texture2D(tIn, vUv+o*px); float qc = q.a*2.-1.;
    float reach = qc < 0. ? abs(qc) : min(abs(qc), cc); float k = smoothstep(t-.12, t+.12, reach); s += q.rgb*k; w += k; }
  gl_FragColor = vec4(s/w, max(cc, smoothstep(1., float(N)*.35, w))); }`;
const DOWN = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn; uniform vec2 px; uniform float cut;
void main(){ vec3 s = vec3(0.); float ww = 0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 c = texture2D(tIn, vUv+vec2(x,y)*px*1.0).rgb; if(cut>0.){ float l = max(c.r,max(c.g,c.b)); c *= smoothstep(cut*.55, cut*1.6, l); float k = 1./(1.+l*.25); s += c*k; ww += k; } else { s += c; ww += 1.; } } gl_FragColor = vec4(s/ww, 1.); }`;
const UP = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn, tAdd; uniform vec2 px; uniform float k;
void main(){ vec3 s = vec3(0.); s += texture2D(tIn, vUv).rgb*4.; s += (texture2D(tIn, vUv+vec2(px.x,0.)).rgb+texture2D(tIn, vUv-vec2(px.x,0.)).rgb+texture2D(tIn, vUv+vec2(0.,px.y)).rgb+texture2D(tIn, vUv-vec2(0.,px.y)).rgb)*2.;
 s += texture2D(tIn, vUv+px).rgb+texture2D(tIn, vUv-px).rgb+texture2D(tIn, vUv+vec2(px.x,-px.y)).rgb+texture2D(tIn, vUv+vec2(-px.x,px.y)).rgb; gl_FragColor = vec4(texture2D(tAdd, vUv).rgb + s/16.*k, 1.); }`;
const OUT = /* glsl */ `varying vec2 vUv; uniform sampler2D tIn, tDof, tBloom; uniform float useDof, bloom, exposure, time, fade, flash, asp;
vec3 aces(vec3 v){ mat3 a = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777); mat3 b = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v = a*v; v = (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return clamp(b*v,0.,1.); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec4 c = texture2D(tIn, vUv); vec3 col = c.rgb;
  if(useDof>.5){ vec4 d = texture2D(tDof, vUv); col = mix(col, d.rgb, smoothstep(.04,.35,max(abs(c.a*2.-1.), d.a))); }
  col += texture2D(tBloom, vUv).rgb*bloom;
  vec2 q = (vUv-.5)*vec2(min(asp,1.6)/1.25, 1.); float vig = 1.-smoothstep(.32,1.02,length(q))*.62;
  col *= exposure*vig*(1.+flash); col = aces(col);
  // a little teal in the dark, a little gold in the light
  float l = dot(col, vec3(.25,.6,.15)); col = mix(col*vec3(.95,1.0,1.07)+vec3(.0,.0015,.004), col*vec3(1.03,1.0,.95), smoothstep(.0,.45,l));
  col = pow(max(col,0.), vec3(1./2.2)); col += (hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.022*(1.-l*.6);
  gl_FragColor = vec4(col*fade, 1.); }`;

type U = Record<string, THREE.IUniform>;
export class Engine {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.03, 40);
  quality: Quality;
  tier: Tier;
  exposure = 1;
  /** the player's own setting, on top of it */
  bright = 1;
  bloom = 0.5;
  /** what the lens is focused on, and how much stays sharp around it */
  focus = 3;
  sharp = 0.35;
  soft = 1.6;
  dofOn = 1;
  fade = 0;
  flash = 0;
  private time = 0;
  private rt!: THREE.WebGLRenderTarget;
  private ao!: THREE.WebGLRenderTarget;
  private ao2!: THREE.WebGLRenderTarget;
  private pre!: THREE.WebGLRenderTarget;
  private half!: THREE.WebGLRenderTarget;
  private dof!: THREE.WebGLRenderTarget;
  private mips: THREE.WebGLRenderTarget[] = [];
  private ups: THREE.WebGLRenderTarget[] = [];
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private qs = new THREE.Scene();
  private qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private m: Record<string, THREE.ShaderMaterial> = {};
  w = 1;
  h = 1;
  /** lowered by itself when frames come slowly */
  scale = 1;

  constructor(parent: HTMLElement, quality: Quality) {
    this.quality = quality;
    this.tier = { ...TIERS[quality] };
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }));
    r.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.info.autoReset = false;
    parent.appendChild(r.domElement);
    this.scene.background = new THREE.Color(0x000000);
    this.quad.frustumCulled = false;
    this.qs.add(this.quad);
    const mk = (name: string, fs: string, u: U, n = 0) => (this.m[name] = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, defines: n ? { N: n } : {} }));
    const depth = (): U => ({ tDepth: { value: null }, near: { value: 0.1 }, far: { value: 40 }, px: { value: new THREE.Vector2() }, tanY: { value: 1 }, aspect: { value: 1 } });
    const t = (): THREE.IUniform => ({ value: null });
    mk('ao', AO, depth(), quality === 'high' ? 18 : 10);
    mk('blur', AOBLUR, { tIn: t(), dir: { value: new THREE.Vector2() } });
    mk('pre', PRE, { ...depth(), tIn: t(), tAo: t(), useAo: { value: 0 }, focus: { value: 3 }, sharp: { value: 0.3 }, soft: { value: 1.5 } });
    mk('dof', DOF, { tIn: t(), px: { value: new THREE.Vector2() }, maxR: { value: 8 } }, Math.max(this.tier.dof, 1));
    mk('down', DOWN, { tIn: t(), px: { value: new THREE.Vector2() }, cut: { value: 0 } });
    mk('up', UP, { tIn: t(), tAdd: t(), px: { value: new THREE.Vector2() }, k: { value: 1 } });
    mk('out', OUT, { tIn: t(), tDof: t(), tBloom: t(), useDof: { value: 0 }, bloom: { value: 0.5 }, exposure: { value: 1 }, time: { value: 0 }, fade: { value: 1 }, flash: { value: 0 }, asp: { value: 1 } });
    this.resize();
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, this.tier.dpr) * this.scale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h);
    const W = Math.max(2, Math.floor(w * dpr)), H = Math.max(2, Math.floor(h * dpr));
    this.w = W; this.h = H;
    for (const r of [this.rt, this.ao, this.ao2, this.pre, this.half, this.dof, ...this.mips, ...this.ups]) r?.dispose();
    const hf = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;
    this.rt = new THREE.WebGLRenderTarget(W, H, { ...hf, depthBuffer: true, samples: this.tier.samples });
    this.rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.pre = new THREE.WebGLRenderTarget(W, H, hf);
    const W2 = Math.max(1, W >> 1), H2 = Math.max(1, H >> 1);
    this.ao = new THREE.WebGLRenderTarget(W2, H2, hf);
    this.ao2 = new THREE.WebGLRenderTarget(W2, H2, hf);
    this.half = new THREE.WebGLRenderTarget(W2, H2, hf);
    this.dof = new THREE.WebGLRenderTarget(W2, H2, hf);
    this.mips = []; this.ups = [];
    for (let i = 0, a = W2 >> 1, b = H2 >> 1; i < 5 && a > 3 && b > 3; i++, a >>= 1, b >>= 1) { this.mips.push(new THREE.WebGLRenderTarget(a, b, hf)); this.ups.push(new THREE.WebGLRenderTarget(a, b, hf)); }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private pass(name: string, target: THREE.WebGLRenderTarget | null, set: Record<string, unknown>) {
    const m = this.m[name];
    for (const [k, v] of Object.entries(set)) { const u = m.uniforms[k]; if (u.value instanceof THREE.Vector2) u.value.set(...(v as [number, number])); else u.value = v; }
    this.quad.material = m;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.qs, this.qc);
  }

  render(dt: number) {
    const r = this.renderer, c = this.camera;
    this.time += dt;
    r.info.reset();
    r.setRenderTarget(this.rt);
    r.render(this.scene, c);
    const dep = { tDepth: this.rt.depthTexture, near: c.near, far: c.far, px: [1 / this.w, 1 / this.h], tanY: Math.tan((c.fov * Math.PI) / 360), aspect: c.aspect };
    const W2 = this.ao.width, H2 = this.ao.height;
    if (this.tier.ao) {
      this.pass('ao', this.ao, dep);
      this.pass('blur', this.ao2, { tIn: this.ao.texture, dir: [1 / W2, 0] });
      this.pass('blur', this.ao, { tIn: this.ao2.texture, dir: [0, 1 / H2] });
    }
    const dof = this.tier.dof > 0 && this.dofOn > 0;
    this.pass('pre', this.pre, { ...dep, tIn: this.rt.texture, tAo: this.ao.texture, useAo: this.tier.ao ? 1 : 0, focus: this.focus, sharp: dof ? this.sharp : 99, soft: this.soft });
    if (dof) {
      const m = this.m.down.uniforms;
      m.cut.value = 0;
      // half size, keeping how blurred each spot is
      this.pass('copy' in this.m ? 'copy' : this.mkCopy(), this.half, { tIn: this.pre.texture });
      this.pass('dof', this.dof, { tIn: this.half.texture, px: [1 / W2, 1 / H2], maxR: H2 * 0.0145 * this.dofOn });
    }
    let src = this.pre.texture, sw = this.w, sh = this.h;
    this.mips.forEach((t, i) => { this.pass('down', t, { tIn: src, px: [1.5 / sw, 1.5 / sh], cut: i ? 0 : 1.1 }); src = t.texture; sw = t.width; sh = t.height; });
    let up = this.mips[this.mips.length - 1];
    for (let i = this.mips.length - 2; i >= 0; i--) { this.pass('up', this.ups[i], { tIn: up.texture, tAdd: this.mips[i].texture, px: [1 / up.width, 1 / up.height], k: 0.85 }); up = this.ups[i]; }
    this.pass('out', null, { tIn: this.pre.texture, tDof: this.dof.texture, tBloom: up.texture, useDof: dof ? 1 : 0, bloom: this.bloom * 0.35, exposure: this.exposure * this.bright, time: this.time % 10, fade: this.fade, flash: this.flash, asp: c.aspect });
  }
  private mkCopy() {
    this.m.copy = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `varying vec2 vUv; uniform sampler2D tIn; void main(){ gl_FragColor = texture2D(tIn, vUv); }`, uniforms: { tIn: { value: null } }, depthTest: false, depthWrite: false });
    return 'copy';
  }
}
