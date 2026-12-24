/**
 * Materials painted by the graphics card when the game starts: a recipe is a bit of GLSL that says, for a spot of a tile, its colour,
 * height, roughness and how metallic it is. It is drawn once into three textures (colour, normals, ao/rough/metal).
 */
import * as THREE from 'three';

const HEAD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTexel;
uniform float uBump;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n * 17.17 + 3.1)); }
// value noise and its sums, repeating every "per" cells
float vn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  float a = h1(mod(i, per)), b = h1(mod(i+vec2(1,0), per)), c = h1(mod(i+vec2(0,1), per)), d = h1(mod(i+vec2(1,1), per));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
float fbm(vec2 p, vec2 per){ float s = 0., a = .5; for(int i=0;i<6;i++){ s += a*vn(p, per); p *= 2.; per *= 2.; p += 0.; a *= .5; } return s; }
float ridge(vec2 p, vec2 per){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*(1.-abs(2.*vn(p, per)-1.)); p *= 2.; per *= 2.; a *= .5; } return s; }
// distance to the nearest of scattered points, repeating
vec3 cell(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); float d = 9., e = 9.; float id = 0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec2 c = mod(i+g, per); vec2 o = h2(c); float q = length(g+o-f); if(q<d){ e=d; d=q; id=h1(c+7.7);} else if(q<e) e=q; }
  return vec3(d, e, id); }
struct S { vec3 col; float h; float rough; float metal; float ao; };
vec3 hex(int c){ vec3 s = vec3(float((c>>16)&255), float((c>>8)&255), float(c&255))/255.; return pow(s, vec3(2.2)); }
`;
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const COLOR = `void main(){ S s = surf(vUv); gl_FragColor = vec4(clamp(s.col,0.,1.), 1.); }`;
const ORM = `void main(){ S s = surf(vUv); gl_FragColor = vec4(clamp(s.ao,0.,1.), clamp(s.rough,.03,1.), clamp(s.metal,0.,1.), 1.); }`;
const NORMAL = `void main(){ float e = uTexel; float a = surf(vUv).h; float b = surf(vUv+vec2(e,0.)).h; float c = surf(vUv+vec2(0.,e)).h;
  vec3 n = normalize(vec3((a-b)*uBump/e*.01, (a-c)*uBump/e*.01, 1.)); gl_FragColor = vec4(n*.5+.5, 1.); }`;

export interface Recipe {
  /** GLSL: `S surf(vec2 u)` */
  glsl: string;
  /** size of one repeat, in metres */
  tile: number;
  /** strength of the relief */
  bump?: number;
  size?: number;
}
export interface Maps { map: THREE.Texture; normalMap: THREE.Texture; orm: THREE.Texture }

export class MatGen {
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  constructor(private r: THREE.WebGLRenderer, private maxSize: number) {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }
  bake(rec: Recipe): Maps {
    const size = Math.min(rec.size ?? 1024, this.maxSize);
    const draw = (main: string, srgb: boolean) => {
      const rt = new THREE.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
      rt.texture.wrapS = rt.texture.wrapT = THREE.RepeatWrapping;
      rt.texture.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
      if (srgb) rt.texture.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: HEAD + rec.glsl + main, uniforms: { uTexel: { value: 1 / size }, uBump: { value: rec.bump ?? 1 } }, depthTest: false, depthWrite: false });
      this.quad.material = m;
      const old = this.r.getRenderTarget();
      this.r.setRenderTarget(rt);
      this.r.render(this.scene, this.cam);
      this.r.setRenderTarget(old);
      m.dispose();
      return rt.texture;
    };
    return { map: draw(COLOR, true), normalMap: draw(NORMAL, false), orm: draw(ORM, false) };
  }
}
