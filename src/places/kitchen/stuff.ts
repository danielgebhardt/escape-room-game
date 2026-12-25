/** Materials that only the kitchen has: glazed tiles, flagstones, limewashed brick, and tin that has been painted. Baked once, kept for the next visit. */
import * as THREE from 'three';
import { MatGen, type Recipe } from '../../gfx/matgen.ts';

const RECIPES = {
  tile: { tile: 0.6, bump: 1.1, glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*vec2(4.,8.); float r = floor(p.y); p.x += .5*mod(r,2.); vec2 id = vec2(mod(floor(p.x),4.), r), f = fract(p); float e = min(min(f.x,1.-f.x)*.15, min(f.y,1.-f.y)*.075);
    float b = smoothstep(.0012,.0045,e), k = h1(id+3.), st = fbm(u*3., vec2(3.)), fine = fbm(u*22., vec2(22.)); float craze = smoothstep(.955,.99, ridge(u*9.+k*3., vec2(9.)));
    vec3 c = mix(hex(0xb9b69c), hex(0xd8d6c2), k)*(.82+.25*st); c = mix(c, hex(0x5d7f70), smoothstep(.5,.8,st)*.35); c = mix(c, hex(0x54503c), craze*.45); c = mix(hex(0x35382f), c, b);
    float pillow = smoothstep(.0,.02,e); return S(c, pillow*.5+(k-.5)*.12+fine*.02, mix(.9,.12+.1*fine+craze*.2,b), 0., .55+.45*b); }` },
  green: { tile: 0.6, bump: 1.1, glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*vec2(4.,8.); float r = floor(p.y); p.x += .5*mod(r,2.); vec2 id = vec2(mod(floor(p.x),4.), r), f = fract(p); float e = min(min(f.x,1.-f.x)*.15, min(f.y,1.-f.y)*.075);
    float b = smoothstep(.0012,.0045,e), k = h1(id+3.), st = fbm(u*3., vec2(3.)), fine = fbm(u*22., vec2(22.));
    vec3 c = mix(hex(0x123c34), hex(0x2a6354), k)*(.75+.4*st); c = mix(hex(0x20241e), c, b); return S(c, smoothstep(.0,.02,e)*.5+(k-.5)*.12+fine*.02, mix(.9,.1+.1*fine,b), 0., .55+.45*b); }` },
  flags: { tile: 2.4, bump: 2.2, size: 2048, glsl: /* glsl */ `S surf(vec2 u){ float r = floor(u.y*4.), fy = fract(u.y*4.); float n = 3.+mod(r,2.); float x = u.x*n + h1(vec2(r,1.))*.7; float id = mod(floor(x),n); float fx = fract(x); float wob = (fbm(u*24., vec2(24.))-.5)*.012; float e = min(min(fx,1.-fx)/n, min(fy,1.-fy)/4.)+wob;
    float b = smoothstep(.003,.010,e), k = h1(vec2(id*3.+1.,r*7.+2.)), a = fbm(u*8.+k, vec2(8.)), fine = fbm(u*60., vec2(60.)); vec3 c = mix(hex(0x383b38), hex(0x6d6f66), a*.7+k*.35)*(.75+.4*fine); c = mix(c, hex(0x2c4438), smoothstep(.52,.75,fbm(u*5.+4., vec2(5.)))*.5); c = mix(hex(0x0f110f), c, b);
    return S(c, b*.4+a*.16+fine*.1+(k-.5)*.1, .5+.35*fine-.1*k, 0., .45+.55*b); }` },
  lime: { tile: 0.9, bump: 2.0, glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*vec2(4.,12.); float r = floor(p.y); p.x += .5*mod(r,2.); vec2 f = fract(p); float n = fbm(u*18., vec2(18.)); float e = min(min(f.x,1.-f.x)*.225, min(f.y,1.-f.y)*.075)+(n-.5)*.012; float b = smoothstep(.0,.012,e);
    float st = fbm(u*3., vec2(3.)), k = h1(vec2(mod(floor(p.x),4.),r)); vec3 c = mix(hex(0x8f8a78), hex(0xb5b09c), n)*(.8+.3*st); float bare = smoothstep(.62,.7,fbm(u*4.+7., vec2(4.))+k*.08); c = mix(c, mix(hex(0x55382a),hex(0x7a5240),n), bare*.7); c = mix(c, hex(0x46604f), smoothstep(.55,.8,st)*.3); c *= .72+.28*b; return S(c, b*.4+n*.3-bare*.12, .9, 0., .6+.4*b); }` },
} satisfies Record<string, Recipe>;
export type Stuff = Record<keyof typeof RECIPES, THREE.MeshStandardMaterial>;
let kept: Record<string, ReturnType<MatGen['bake']>> | null = null;
export function stuff(r: THREE.WebGLRenderer, size: number): Stuff {
  if (!kept) { const g = new MatGen(r, size); kept = Object.fromEntries(Object.entries(RECIPES).map(([k, v]) => [k, g.bake(v as Recipe)])); }
  const o: Record<string, THREE.MeshStandardMaterial> = {};
  for (const [k, v] of Object.entries(RECIPES)) { const t = kept[k]; o[k] = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, aoMap: t.orm, roughness: 1, metalness: 1, name: k }); o[k].userData.tile = v.tile; }
  return o as Stuff;
}
