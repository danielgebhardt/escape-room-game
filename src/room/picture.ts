/**
 * The painting over the hearth. It is a view of the console table and the window from where it hangs, taken from the real room with everything
 * as it ought to be, then turned into brushwork. Old varnish lies over it, and clears wherever the room agrees with it.
 */
import * as THREE from 'three';
import type { Engine } from '../core/engine.ts';
import { canvasTexture, card, write } from '../gfx/draw.ts';
import { cyl, Kit, lathe, piece, torus, tube } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { egg, limb, melt, mirror, sculpt } from '../gfx/sculpt.ts';
import { PAINTED, THINGS, type Table } from '../puzzles/painting.ts';
import type { Room } from './build.ts';
import { PIC } from './west.ts';

const W = 1280, H = Math.round((1280 * PIC.h) / PIC.w);
const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
// Kuwahara: each spot takes the colour of the calmest of the patches round it, which looks like strokes
const BRUSH = /* glsl */ `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float R;
vec3 tone(vec3 c){ c *= 1.5; c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.), vec3(1./2.2)); }
void main(){ vec3 best = vec3(0.); float low = 1e9; for(int s=0;s<8;s++){ float a = float(s)*.7854; vec2 d = vec2(cos(a),sin(a)), e = vec2(-d.y,d.x); vec3 m = vec3(0.), q = vec3(0.); float n = 0.;
  for(int i=0;i<4;i++) for(int j=-1;j<=1;j++){ vec2 o = (d*(float(i)+.3)/3. + e*float(j)*.3*float(i+1)/3.)*R; vec3 c = tone(texture2D(t, vUv+o*px).rgb); m += c; q += c*c; n += 1.; }
  m /= n; q = abs(q/n-m*m); float v = q.r+q.g+q.b; if(v<low){ low = v; best = m; } } gl_FragColor = vec4(best, 1.); }`;
const MIX = /* glsl */ `varying vec2 vUv; uniform sampler2D a, b; uniform float gone; uniform vec4 clear_; uniform vec4 spots[4];
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 c = mix(texture2D(a, vUv), texture2D(b, vUv), smoothstep(0.,1.,gone*1.6-n(vUv*9.)*.6)).rgb; c = pow(c, vec3(2.2));
  float cl = 0.; for(int i=0;i<4;i++){ vec2 d = (vUv-spots[i].xy)/spots[i].zw; float e = 1.-smoothstep(.72,1.12, length(d)+ (n(vUv*14.)-.5)*.25); cl = max(cl, e*clear_[i]); } cl = max(cl, gone);
  float g = dot(c, vec3(.3,.55,.15)); vec3 dull = mix(vec3(g), c, .42)*vec3(.80,.60,.30)*.62 + vec3(.022,.014,.005); dull *= .8+.3*n(vUv*vec2(5.,4.));
  c = mix(dull, c*1.25+vec3(.004), cl);
  float weave = .93+.07*sin(vUv.x*1700.)*sin(vUv.y*1100.); vec2 q = vUv*vec2(26.,17.); vec2 i = floor(q); float crack = 9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 k = vec2(x,y); vec2 o = vec2(h(i+k), h(i+k+9.)); crack = min(crack, abs(length(k+o-fract(q))-.55)); }
  c *= weave*(1.-.28*smoothstep(.018,.0,crack)*(1.-cl*.6)); gl_FragColor = vec4(c, 1.); }`;

export function keyModel(m: Mats): THREE.Group {
  const k = new Kit();
  // a winding key: a square socket, a stem, a bow of two wings
  k.lathe(m.brass, [[0.0052, -0.03], [0.0085, -0.03], [0.0088, -0.028], [0.0085, -0.012], [0.0055, -0.008], [0.005, 0.012], [0.0085, 0.016], [0.0085, 0.02], [0.005, 0.024], [0, 0.026]], [0, 0, 0], { seg: 24 });
  k.box(m.black, [0.0068, 0.001, 0.0068], [0, -0.0298, 0], { bevel: 0 });
  for (const s of [-1, 1]) {
    k.add(m.brass, torus(0.0135, 0.0032, 30, 10), { at: [s * 0.0165, 0.034, 0], scale: [1.12, 0.9, 0.8] });
    k.add(m.brass, tube([[s * 0.003, 0.02, 0], [s * 0.006, 0.026, 0], [s * 0.004, 0.034, 0]], 0.0032, 10, 8));
  }
  k.add(m.brass, cyl(0.0042, 0.03, 12), { at: [0, 0.032, 0] });
  return k.build();
}
/** the brass tag that hangs from it */
export function keyTag(m: Mats): THREE.Group {
  const g = new THREE.Group();
  g.add(piece(m.brass, cyl(0.0165, 0.0014, 36), { rot: [Math.PI / 2, 0, 0] }), piece(m.brass, torus(0.004, 0.0009, 18, 6), { at: [0, 0.0195, 0] }));
  const side = (lines: string[], size: number) => { const c = card(canvasTexture(256, 256, (x) => { const q = x.createRadialGradient(110, 100, 10, 128, 128, 140); q.addColorStop(0, '#e0b868'); q.addColorStop(1, '#8f6a2c'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#3a240c'; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke(); write(x, lines, 128, 132, size, { color: '#2a1808', max: 176 }); }), 1, 1, { rough: 0.35, metal: 0.6 }); c.geometry = new THREE.CircleGeometry(0.0158, 36); return c; };
  const a = side(['No. 1'], 84), b = side(['Do not lose.', 'Do not explain.'], 34);
  a.position.z = 0.0009; b.position.z = -0.0009; b.rotation.y = Math.PI;
  g.add(a, b);
  return g;
}
/** the key with its ribbon and brass tag, hung round the marble gentleman's neck */
export function hungKey(m: Mats): THREE.Group {
  const g = new THREE.Group();
  const red = m.plain(0x8a1a18, 0.7);
  g.add(piece(red, tube([[-0.052, 0.213, -0.03], [-0.054, 0.2, 0.012], [-0.036, 0.168, 0.062], [-0.006, 0.132, 0.092], [0, 0.128, 0.094], [0.006, 0.132, 0.092], [0.036, 0.168, 0.062], [0.054, 0.2, 0.012], [0.052, 0.213, -0.03]], 0.0026, 60, 6)));
  const k = keyModel(m);
  k.rotation.set(-0.06, 0, Math.PI); k.position.set(0, 0.155, 0.1); k.scale.setScalar(1.15);
  g.add(k);
  const lift = new THREE.Group();
  g.position.y = 0.075; // the foot of the bust
  lift.add(g);
  return lift;
}

/** Ottoline, from behind: only ever in the painting. */
function figure(m: Mats): THREE.Group {
  const g = new THREE.Group(), k = new Kit();
  const dress = m.plain(0x1e2c3a, 0.8), skin = m.plain(0xc89a78, 0.6), hair = m.plain(0x8a8078, 0.7);
  k.add(dress, lathe([[0, 0], [0.32, 0], [0.3, 0.1], [0.23, 0.5], [0.15, 0.86], [0.105, 1.0], [0.115, 1.08], [0.14, 1.22], [0.13, 1.33], [0.06, 1.4], [0.045, 1.44]], 48));
  k.add(dress, sculpt(mirror(melt(0.03, limb([0.12, 1.33, 0], [0.19, 1.08, 0.02], 0.045, 0.04), limb([0.19, 1.08, 0.02], [0.1, 0.96, 0.14], 0.038, 0.03))), [-0.26, 0.9, -0.08], [0.26, 1.4, 0.2], 0.012));
  k.add(skin, sculpt(melt(0.02, limb([0, 1.4, 0], [0, 1.5, 0.005], 0.036, 0.034), egg([0, 1.56, 0.015], [0.066, 0.088, 0.08])), [-0.09, 1.36, -0.1], [0.09, 1.67, 0.12], 0.01));
  k.add(hair, sculpt(melt(0.02, egg([0, 1.585, -0.012], [0.08, 0.084, 0.084]), egg([0, 1.66, -0.045], [0.045, 0.04, 0.045])), [-0.1, 1.48, -0.13], [0.1, 1.72, 0.09], 0.01));
  g.add(k.build());
  return g;
}

export class Picture {
  private a = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
  private b = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
  private out: THREE.WebGLRenderTarget;
  private qs = new THREE.Scene();
  private qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private mix: THREE.ShaderMaterial;
  private cam: THREE.PerspectiveCamera;
  readonly material: THREE.MeshStandardMaterial;
  constructor(private e: Engine, private m: Mats, private room: Room) {
    this.quad.frustumCulled = false;
    this.qs.add(this.quad);
    this.out = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.out.texture.colorSpace = THREE.SRGBColorSpace;
    this.out.texture.anisotropy = 8;
    this.cam = new THREE.PerspectiveCamera(13.8, W / H, 0.5, 12);
    this.cam.position.set(-2.85, 1.62, 0.05);
    this.cam.lookAt(2.93, 1.4, 0.06);
    this.cam.updateMatrixWorld(true);
    // where the four things are in it, for the varnish
    const spot = (z: number, y: number, r: number) => { const p = new THREE.Vector3(2.93, y, z).project(this.cam); return new THREE.Vector4(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, r / 2.1, (r * 1.15) / 1.36); };
    const spots = [spot(0.2, 1.04, 0.2), spot(0.63, 1.08, 0.21), spot(-0.66, 1.08, 0.23), spot(-0.22, 1.1, 0.24)];
    this.mix = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: MIX, depthTest: false, depthWrite: false, uniforms: { a: { value: this.a.texture }, b: { value: this.b.texture }, gone: { value: 0 }, clear_: { value: new THREE.Vector4() }, spots: { value: spots } } });
    this.material = new THREE.MeshStandardMaterial({ map: this.out.texture, roughness: 0.42, metalness: 0, envMapIntensity: 0.7 });
    room.hearth.canvas.material = this.material;
  }
  /** Paints both versions: with her and the key, and after she has gone. `show` sets the table for the sitting; `relight` puts the lamps back. */
  paint(show: (t: Table) => void, relight: () => void) {
    const { e, room } = this, r = e.renderer;
    const her = figure(this.m), key = hungKey(this.m);
    her.position.set(2.42, 0, 0.93); her.rotation.y = Math.PI / 2 + 0.25;
    e.scene.add(her);
    room.console.bust.add(key);
    room.preset('end');
    show(PAINTED);
    // bolder hands than a real clock's: a painter would do the same
    const hands = [room.console.hour, room.console.minute];
    hands.forEach((h) => h.scale.set(2.4, 1, 1));
    room.lights.crown.intensity = 26;
    const hide = [room.window.rays, room.dust, room.console.candleGlow];
    hide.forEach((o) => (o.visible = false));
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const brush = (R: number) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: BRUSH, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, R: { value: R } } });
    const b1 = brush(4);
    const shot = (to: THREE.WebGLRenderTarget) => {
      room.shadows();
      r.setRenderTarget(rt); r.render(e.scene, this.cam);
      b1.uniforms.t.value = rt.texture; this.quad.material = b1;
      r.setRenderTarget(to); r.render(this.qs, this.qc);
    };
    shot(this.a);
    her.visible = false; key.visible = false;
    shot(this.b);
    hide.forEach((o) => (o.visible = true));
    hands.forEach((h) => h.scale.set(1, 1, 1));
    e.scene.remove(her); room.console.bust.remove(key);
    rt.dispose(); b1.dispose();
    r.setRenderTarget(null);
    relight();
  }
  /** `clear`: 0..1 for clock, globe, bust, candles; `gone`: 0..1 as she leaves the picture */
  show(clear: Record<(typeof THINGS)[number], number>, gone: number) {
    this.mix.uniforms.clear_.value.set(clear.clock, clear.globe, clear.bust, clear.candles);
    this.mix.uniforms.gone.value = gone;
    this.quad.material = this.mix;
    const r = this.e.renderer;
    r.setRenderTarget(this.out); r.render(this.qs, this.qc); r.setRenderTarget(null);
  }
}
