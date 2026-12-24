/** Every material in the house. `makeMats` paints them once at the start. */
import * as THREE from 'three';
import { MatGen, type Recipe } from './matgen.ts';

const wood = (dark: string, mid: string, light: string, gloss: number) => /* glsl */ `
S surf(vec2 u){
  float warp = fbm(u*vec2(2.,5.), vec2(2.,5.));
  float ring = fbm(vec2(u.x*2., u.y*18.) + vec2(0., warp*3.), vec2(2.,18.));
  float band = .5+.5*sin((u.y*11. + warp*2.2 + ring*.5)*6.2831);
  float fine = fbm(u*vec2(6.,180.), vec2(6.,180.));
  float pore = smoothstep(.62,.8, vn(u*vec2(24.,420.), vec2(24.,420.))) * smoothstep(.35,.7, ring);
  vec3 c = mix(${dark}, ${mid}, clamp(band*.6 + ring*.55,0.,1.));
  c = mix(c, ${light}, smoothstep(.45,.95, fine*.75+ring*.35)*.55);
  c *= 1. - pore*.5;
  float wear = fbm(u*3.+9., vec2(3.));
  return S(c, fine*.05 - pore*.12 + ring*.05, ${gloss.toFixed(2)} + fine*.14 + pore*.2 + smoothstep(.5,.75,wear)*.12, 0., 1.);
}`;

const metal = (base: string, patina: string, o: { rough: number; age: number; scratch?: number }) => /* glsl */ `
S surf(vec2 u){
  float cloud = fbm(u*4., vec2(4.));
  float spots = smoothstep(.56,.74, fbm(u*11.+3., vec2(11.)));
  float hair = vn(u*vec2(4.,700.), vec2(4.,700.))*.5 + vn(u*vec2(600.,5.), vec2(600.,5.))*.35;
  float age = clamp((smoothstep(.42,.72,cloud)*.7 + spots*.5)*${o.age.toFixed(2)}, 0., 1.);
  vec3 c = mix(${base}, ${patina}, age);
  c *= .93 + .12*hair;
  float finger = smoothstep(.5,.62, fbm(u*7.+20., vec2(7.)));
  return S(c, hair*.03*${(o.scratch ?? 1).toFixed(2)} - age*.12 - spots*.08, ${o.rough.toFixed(2)} + age*.34 + finger*.09 + hair*.05, 1. - age*.35, 1.);
}`;

const RECIPES = {
  walnut: { tile: 0.9, bump: 0.55, glsl: wood('hex(0x1a1009)', 'hex(0x432b1a)', 'hex(0x6e4c30)', 0.36) },
  mahogany: { tile: 0.8, bump: 0.5, glsl: wood('hex(0x1c0b06)', 'hex(0x4a2213)', 'hex(0x76412a)', 0.28) },
  oak: { tile: 1.0, bump: 0.9, glsl: wood('hex(0x2e1d10)', 'hex(0x6a4a2a)', 'hex(0x94703f)', 0.42) },
  birch: { tile: 0.9, bump: 0.25, glsl: wood('hex(0x9a8058)', 'hex(0xc4ab80)', 'hex(0xd8c49c)', 0.4) },
  ebony: { tile: 0.8, bump: 0.5, glsl: wood('hex(0x090706)', 'hex(0x17110e)', 'hex(0x2b211b)', 0.24) },
  floor: {
    tile: 2.0, bump: 1.6, size: 2048,
    glsl: /* glsl */ `
S surf(vec2 u){
  // boards along x, ten to the repeat, in staggered lengths
  float row = floor(u.y*12.); float fy = fract(u.y*12.);
  float off = h1(vec2(row, 3.))*.9; float bx = u.x*2. + off; float bid = mod(floor(bx), 2.); float fx = fract(bx);
  float id = h1(vec2(row*1.7+.3, bid*5.1+2.));
  vec2 g = u + vec2(floor(id*7.)/7., 0.);
  float warp = fbm(g*vec2(3.,8.)+id*4., vec2(3.,8.));
  float ring = fbm(vec2(g.x*3., g.y*36.) + vec2(0.,warp*3.), vec2(3.,36.));
  float fine = fbm(g*vec2(10.,300.), vec2(10.,300.));
  vec3 c = mix(hex(0x1d0f07), hex(0x5a361b), clamp(ring*1.1,0.,1.));
  c = mix(c, hex(0x8a5c30), smoothstep(.5,.95,fine*.8+ring*.3)*.5);
  c *= .62 + .62*id;
  float edge = min(min(fy, 1.-fy)*.166*1., min(fx,1.-fx)*1.);
  float gap = 1.-smoothstep(.0006,.0032, edge);
  float round_ = smoothstep(.0,.008, edge);
  float nail = 0.;
  { vec2 q = vec2(min(fx,1.-fx)*1. - .018, (abs(fy-.5)-.27)*.166); nail = 1.-smoothstep(.0022,.0032,length(q)); }
  c = mix(c, hex(0x080403), gap*.9); c = mix(c, hex(0x120b08), nail*.8);
  float worn = fbm(u*3.+5., vec2(3.));
  return S(c, round_*.5 + fine*.06 - gap*.4 - nail*.2 + (id-.5)*.05, .36 + fine*.2 + worn*.22 + gap*.3, 0., 1.-gap*.7);
}`,
  },
  wallpaper: {
    tile: 0.62, bump: 0.6,
    glsl: /* glsl */ `
float leaf(vec2 p, float a, float l, float w){ float s = sin(a), c = cos(a); p = mat2(c,-s,s,c)*p; p.y -= l*.5; float t = clamp(p.y/l+.5,0.,1.); float ww = w*sin(3.1416*pow(t,.8)); return max(abs(p.x)-ww, abs(p.y)-l*.5); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p-a, d = b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float arc(vec2 p, vec2 c, float r, float a0, float a1){ p -= c; float a = atan(p.y,p.x); if(a<a0) a += 6.2832; return a<=a1 ? abs(length(p)-r) : min(length(p-r*vec2(cos(a0),sin(a0))), length(p-r*vec2(cos(a1),sin(a1)))); }
// a tulip standing in two scrolls, inside a lattice of long curves
float motif(vec2 p){ p.x = abs(p.x);
  float d = leaf(p-vec2(0.,.00), 0., .20, .052);
  float side = max(length((p-vec2(.035,.075))*vec2(1.,.62))-.062, -(length((p-vec2(-.012,.095))*vec2(1.,.62))-.062)); d = min(d, side);
  d = min(d, length((p-vec2(0.,-.012))*vec2(1.,1.4))-.030);
  d = min(d, seg(p, vec2(0.,-.03), vec2(0.,-.21))-.0045);
  d = min(d, arc(p, vec2(.062,-.105), .062, 3.1416, 6.0)-.0052);
  d = min(d, arc(p, vec2(.093,-.10), .03, 6.0, 9.6)-.0048);
  d = min(d, length(p-vec2(.093,-.10))-.011);
  d = min(d, leaf(p-vec2(.012,-.17), -1.0, .10, .017));
  d = min(d, length(p-vec2(0.,.225))-.010); d = min(d, length(p-vec2(0.,.252))-.0065); d = min(d, length(p-vec2(0.,-.235))-.012);
  float v = .5*cos(p.y*6.2832); float og = abs(p.x-(.25+.135*sin(p.y*6.2832+1.5708)*1.))-.0032; d = min(d, og);
  d = max(d, -(abs(p.x)-.0028+step(p.y,.02)+step(.17,p.y)));
  return d; }
S surf(vec2 u){
  vec2 a = fract(u)-.5; vec2 b = fract(u+.5)-.5;
  float d = min(motif(a), motif(b));
  float m = 1.-smoothstep(-.002,.003,d);
  float thread = vn(u*vec2(340.,340.), vec2(340.)); float lin = .5+.5*sin(u.y*6.2831*150.);
  float stain = fbm(u*3., vec2(3.));
  vec3 bg = hex(0x24453d)*(.75+.5*stain); vec3 fg = hex(0x6f7a4c)*(.75+.45*stain);
  vec3 c = mix(bg, fg, m*.85) * (.86+.2*thread);
  return S(c, m*.22 + thread*.05 + lin*.03, mix(.82,.46,m) + thread*.08, m*.25, 1.);
}`,
  },
  plaster: {
    tile: 1.6, bump: 0.8,
    glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*5., vec2(5.)); float b = fbm(u*40., vec2(40.)); float cr = smoothstep(.93,.985, ridge(u*3.+a*.0, vec2(3.)));
  vec3 c = mix(hex(0x6d6250), hex(0x9a8d74), a) * (.9+.15*b); c = mix(c, hex(0x2e261c), cr*.35); return S(c, a*.25+b*.12-cr*.25, .86, 0., 1.); }`,
  },
  brass: { tile: 0.35, bump: 0.5, glsl: metal('hex(0xe2b35c)', 'hex(0x6b4520)', { rough: 0.2, age: 0.55 }) },
  oldbrass: { tile: 0.35, bump: 0.9, glsl: metal('hex(0xb48440)', 'hex(0x3a2714)', { rough: 0.32, age: 0.75 }) },
  copper: { tile: 0.35, bump: 0.6, glsl: metal('hex(0xd8794a)', 'hex(0x5a2a18)', { rough: 0.24, age: 0.7 }) },
  steel: { tile: 0.3, bump: 0.5, glsl: metal('hex(0xb9bcc0)', 'hex(0x56524e)', { rough: 0.24, age: 0.6 }) },
  iron: { tile: 0.4, bump: 1.6, glsl: metal('hex(0x34343a)', 'hex(0x17130f)', { rough: 0.5, age: 0.8, scratch: 2 }) },
  gold: { tile: 0.4, bump: 1.2, glsl: metal('hex(0xe8b552)', 'hex(0x7a3a18)', { rough: 0.3, age: 0.6, scratch: 2 }) },
  marble: {
    tile: 0.8, bump: 0.15,
    glsl: /* glsl */ `S surf(vec2 u){ float w = fbm(u*3., vec2(3.)); float v = ridge(u*2.+0., vec2(2.)); float vein = smoothstep(.80,.97, v*.8+w*.3); float cl = fbm(u*6.+4., vec2(6.));
  vec3 c = mix(hex(0xd9d2c4), hex(0xa8a196), cl*.7); c = mix(c, hex(0x5d5a58), vein*.55); return S(c, 0., .22+cl*.1, 0., 1.); }`,
  },
  darkmarble: {
    tile: 0.9, bump: 0.12,
    glsl: /* glsl */ `S surf(vec2 u){ float w = fbm(u*4., vec2(4.)); float v = ridge(u*3., vec2(3.)); float vein = smoothstep(.82,.99, v*.85+w*.28); float v2 = smoothstep(.9,1., ridge(u*5.+7., vec2(5.))*1.05);
  vec3 c = mix(hex(0x0d1613), hex(0x23382f), w); c = mix(c, hex(0xb9b49c), vein*.6); c = mix(c, hex(0x6a7a5a), v2*.35); return S(c, 0., .14+w*.08, 0., 1.); }`,
  },
  brick: {
    tile: 0.8, bump: 2.6,
    glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*vec2(4.,12.); float r = floor(p.y); p.x += .5*mod(r,2.); vec2 id = vec2(mod(floor(p.x),4.), r); vec2 f = fract(p);
  float n = fbm(u*20., vec2(20.)); float e = min(min(f.x,1.-f.x)*.2, min(f.y,1.-f.y)*.0667) + (n-.5)*.006; float b = smoothstep(.002,.008,e);
  float k = h1(id); vec3 c = mix(hex(0x4a2418), hex(0x71402a), k)*(.6+.7*n); c = mix(hex(0x2a2622), c, b); float soot = fbm(u*2., vec2(2.)); c *= mix(.25,.8,soot);
  return S(c, b*.5+n*.25, .92, 0., .5+.5*b); }`,
  },
  stone: {
    tile: 1.0, bump: 1.6,
    glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*6., vec2(6.)); float b = fbm(u*30., vec2(30.)); vec3 c = mix(hex(0x3b3834), hex(0x7a736a), a)*(.8+.35*b); return S(c, a*.4+b*.2, .8, 0., 1.); }`,
  },
  leather: {
    tile: 0.4, bump: 0.7,
    glsl: /* glsl */ `S surf(vec2 u){ vec3 k = cell(u*70., vec2(70.)); float cr = smoothstep(.0,.35, k.y-k.x); float a = fbm(u*5., vec2(5.)); vec3 c = mix(hex(0x1c2a1c), hex(0x33482c), a)*(.7+.35*cr); return S(c, cr*.16, .42+.18*(1.-cr)+a*.15, 0., 1.); }`,
  },
  redleather: {
    tile: 0.4, bump: 0.7,
    glsl: /* glsl */ `S surf(vec2 u){ vec3 k = cell(u*64., vec2(64.)); float cr = smoothstep(.0,.35, k.y-k.x); float a = fbm(u*5., vec2(5.)); vec3 c = mix(hex(0x2c0b09), hex(0x561a14), a)*(.7+.35*cr); return S(c, cr*.16, .4+.18*(1.-cr)+a*.15, 0., 1.); }`,
  },
  velvet: {
    tile: 0.5, bump: 0.5,
    glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*vec2(60.,8.), vec2(60.,8.)); float t = vn(u*300., vec2(300.)); vec3 c = mix(hex(0x2a0a10), hex(0x54141c), a)*(.8+.3*t); return S(c, t*.1+a*.1, .95, 0., 1.); }`,
  },
  cloth: {
    tile: 0.25, bump: 0.9,
    glsl: /* glsl */ `S surf(vec2 u){ vec2 p = u*90.; float w = .5+.5*sin(p.x*6.2831)*sin(p.y*6.2831); float a = fbm(u*6., vec2(6.)); vec3 c = mix(hex(0x1c1c22), hex(0x34333a), a)*(.75+.35*w); return S(c, w*.12, .95, 0., 1.); }`,
  },
  paper: {
    tile: 0.4, bump: 0.25,
    glsl: /* glsl */ `S surf(vec2 u){ float a = fbm(u*4., vec2(4.)); float b = fbm(u*60., vec2(60.)); vec3 c = mix(hex(0xb8a078), hex(0xe0d0aa), a*.8+b*.3); return S(c, b*.15, .9, 0., 1.); }`,
  },
} satisfies Record<string, Recipe>;

export type MatName = keyof typeof RECIPES;
type Std = THREE.MeshStandardMaterial;
export type Mats = Record<MatName, Std> & {
  glass: THREE.MeshPhysicalMaterial; pearl: THREE.MeshPhysicalMaterial; black: Std; wax: Std; pages: Std; bone: Std; bluebottle: THREE.MeshPhysicalMaterial;
  /** a plain material with a colour of its own (kept by colour and gloss) */
  plain: (color: number, rough?: number, metal?: number) => Std;
  /** whether a material, or a texture, belongs to the whole house */
  owns: (m: THREE.Material) => boolean;
  shows: (t: THREE.Texture) => boolean;
};
export const tileOf = (m: THREE.Material) => (m.userData.tile as number | undefined) ?? 1;

export function makeMats(r: THREE.WebGLRenderer, maxSize: number): Mats {
  const gen = new MatGen(r, maxSize);
  const out: Record<string, unknown> = {};
  for (const [name, rec] of Object.entries(RECIPES) as [MatName, Recipe][]) {
    const t = gen.bake(rec);
    const fancy = name === 'velvet';
    const o = { map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, aoMap: t.orm, roughness: 1, metalness: 1, name };
    const m = fancy ? new THREE.MeshPhysicalMaterial({ ...o, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0x8a3038), side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial(o);
    m.userData.tile = rec.tile;
    out[name] = m;
  }
  const plains = new Map<string, Std>();
  const mats = out as Mats;
  mats.plain = (color, rough = 0.7, metal = 0) => {
    const k = `${color},${rough},${metal}`;
    let m = plains.get(k);
    if (!m) plains.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, name: 'plain' })));
    return m;
  };
  // glass is drawn as a thin shine over what is behind it (real refraction costs a second pass of the whole room)
  mats.glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeee8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.13, envMapIntensity: 2.4, depthWrite: false, name: 'glass', specularIntensity: 1 });
  mats.bluebottle = new THREE.MeshPhysicalMaterial({ color: 0x5aa4b8, roughness: 0.08, transparent: true, opacity: 0.42, envMapIntensity: 2, depthWrite: false, name: 'bottle' });
  mats.pearl = new THREE.MeshPhysicalMaterial({ color: 0xd8dcd8, envMapIntensity: 0.6, roughness: 0.24, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, clearcoat: 0.6, clearcoatRoughness: 0.1, name: 'pearl' });
  const all = () => [...(Object.values(mats) as unknown[]).filter((m): m is THREE.Material => !!(m as THREE.Material | null)?.isMaterial), ...plains.values()];
  mats.owns = (m) => all().includes(m);
  mats.shows = (t) => all().some((m) => Object.values(m).includes(t));
  mats.black = mats.plain(0x050505, 0.9);
  mats.wax = mats.plain(0xe8dcc0, 0.45);
  mats.bone = mats.plain(0xd8cbb0, 0.5);
  mats.pages = mats.plain(0xb8a47c, 0.95);
  return mats;
}
