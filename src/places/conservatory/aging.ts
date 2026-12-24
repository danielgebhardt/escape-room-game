/** Seven years in one set of numbers: paint that rusts, stone that grows moss, snow and puddles on whatever faces up. Every material of the room reads the same uniforms, so going from one winter to another costs nothing. */
import * as THREE from 'three';

/** Four kinds of cloudy noise in one picture; every value is equally common, so that 0.3 of rust covers 0.3 of the iron. */
function clouds(): THREE.DataTexture {
  const N = 256, d = new Uint8Array(N * N * 4), hash = (x: number, y: number, s: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x: number, y: number, per: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), q = (a: number, b: number) => hash(((a % per) + per) % per, ((b % per) + per) % per, s); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  const v = new Float32Array(N * N), o = new Uint32Array(N * N);
  for (let c = 0; c < 4; c++) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, a = 0.5, p = c === 3 ? 16 : 4; for (let k = 0; k < 5; k++) { s += a * vn((x / N) * p, (y / N) * p, p, c * 9 + k); a *= 0.55; p *= 2; } v[y * N + x] = s; o[y * N + x] = y * N + x; }
    const r = Array.from(o).sort((a, b) => v[a] - v[b]);
    r.forEach((i, n) => { d[i * 4 + c] = (n / r.length) * 255; });
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
export interface Age { rust: number; dust: number; snow: number; wet: number; moss: number }
export class Aging {
  readonly noise = clouds();
  readonly u = { uNz: { value: this.noise }, uRust: { value: 0 }, uDust: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uMoss: { value: 0 } };
  set(a: Age) { this.u.uRust.value = a.rust; this.u.uDust.value = a.dust; this.u.uSnow.value = a.snow; this.u.uWet.value = a.wet; this.u.uMoss.value = a.moss; }
  /** A material that grows old. The numbers say how much of each it takes on (0 = none, 1 = all). */
  of<T extends THREE.MeshStandardMaterial>(base: T, k: Partial<Age>, own = false): T {
    const m = own ? base : (base.clone() as T), K = { value: new THREE.Vector4(k.rust ?? 0, k.snow ?? 0, k.moss ?? 0, k.wet ?? 0) }, D = { value: k.dust ?? 0.6 };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u, { uK: K, uKd: D });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.); vec3 nn = objectNormal;
  #ifdef USE_INSTANCING
    q = instanceMatrix*q; nn = mat3(instanceMatrix)*nn;
  #endif
  vWp = (modelMatrix*q).xyz; vWn = normalize(mat3(modelMatrix)*nn); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp; varying vec3 vWn; uniform sampler2D uNz; uniform float uRust, uDust, uSnow, uWet, uMoss, uKd; uniform vec4 uK;`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
  float aFlat = 0.;
  { vec3 an = normalize(vWn), aw = abs(an); vec2 ap = aw.y > max(aw.x, aw.z) ? vWp.xz : aw.x > aw.z ? vWp.zy : vWp.xy;
    vec4 n1 = texture2D(uNz, ap*.52+.11), n2 = texture2D(uNz, ap*2.7+.37); float blot = n1.r*.5+n2.r*.5, up = an.y;
    float gd = uDust*uKd*(.35+.65*smoothstep(.25,.8,n1.b)); diffuseColor.rgb *= mix(vec3(1.), vec3(.52,.47,.40), gd); roughnessFactor = mix(roughnessFactor, .85, gd*.6);
    float ru = smoothstep(-.09, .07, blot + (n2.g-.5)*.22 - (1.-uRust))*step(.001,uRust)*uK.x; vec3 rc = mix(vec3(.045,.018,.010), vec3(.27,.095,.032), n2.b*n2.b); rc = mix(rc, vec3(.38,.17,.06), smoothstep(.75,1.,n2.g)*.5);
    diffuseColor.rgb = mix(diffuseColor.rgb, rc, ru); roughnessFactor = mix(roughnessFactor, .9, ru); metalnessFactor *= 1.-ru;
    float mo = smoothstep(-.12,.12, n1.g*.7+n2.r*.3 - (1.-uMoss*(.62+.3*up)))*uK.z*step(.001,uMoss); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.018,.036,.008), vec3(.095,.135,.026), n2.g*n2.a), mo); roughnessFactor = mix(roughnessFactor, .97, mo); metalnessFactor *= 1.-mo;
    float damp = uWet*uK.w; diffuseColor.rgb *= 1.-.38*damp; roughnessFactor *= 1.-.45*damp; float pud = damp*smoothstep(.9,.98,up)*smoothstep(.60,.68,n1.b*.85+n2.b*.15); diffuseColor.rgb *= 1.-.55*pud; roughnessFactor = mix(roughnessFactor, .025, pud);
    float sn = smoothstep(.28,.62, up*.85 + (blot-.5)*.75)*smoothstep(-.1,.1, uSnow*uK.y - (1.-n1.a*.4-blot*.6))*step(.001,uSnow); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60,.66,.76)*(.86+.14*n2.g), sn); roughnessFactor = mix(roughnessFactor, .82, sn); metalnessFactor *= 1.-sn;
    aFlat = clamp(sn*.9 + pud + mo*.3, 0., 1.); }`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize(mix(normal, nonPerturbedNormal, aFlat));');
    };
    m.customProgramCacheKey = () => 'aging';
    return m;
  }
}
