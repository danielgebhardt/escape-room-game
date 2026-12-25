/** The long room under the roof: floor, low walls, a ceiling painted as a night sky, the rafters, the stairs you came up by, the round window, the blue door. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, write } from '../../gfx/draw.ts';
import { TIME } from '../../gfx/fx.ts';
import { ball, box, clamp, cyl, frame, Kit, limbs, piece, shape, slab, strip, torus, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { SKIRT } from '../../room/shell.ts';
import { DOOR, HALF, KNEE, L, RIDGE, roof, ROUND, ROUNDR, SLOPE, STAIRS } from './plan.ts';

/** a white enamel sign with a dark border */
export const enamel = (lines: string[], w: number, h: number, o: { ink?: string; ground?: string; size?: number; italic?: number } = {}) => card(canvasTexture(Math.round(w * 2400), Math.round(h * 2400), (c, a, b) => {
  c.fillStyle = o.ground ?? '#efe6cf'; c.fillRect(0, 0, a, b); c.strokeStyle = o.ink ?? '#26343c'; c.lineWidth = Math.max(3, b * 0.03); c.strokeRect(b * 0.05, b * 0.05, a - b * 0.1, b * 0.9);
  const n = lines.length, s = o.size ?? (b * 0.62) / n; lines.forEach((l, i) => write(c, [l], a / 2, b / 2 + (i - (n - 1) / 2) * s * 1.12 + 2, s, { color: o.ink ?? '#26343c', italic: o.italic !== undefined && i >= o.italic, max: a - b * 0.24 }));
}), w, h, { rough: 0.3 });

/** the sky somebody painted on the ceiling: every star by hand, no two alike */
function starry(): THREE.Material {
  const t = canvasTexture(1024, 1024, (x, w, h) => {
    x.fillStyle = '#16233f'; x.fillRect(0, 0, w, h); let q = 11; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${20 + r() * 34},${36 + r() * 40},${74 + r() * 60},${0.05 + r() * 0.12})`; const a = r() * w, b = r() * h, l = 40 + r() * 120; for (const [dx, dy] of [[0, 0], [-w, 0], [0, -h]]) { x.save(); x.translate(a + dx, b + dy); x.rotate(0.3 + r() * 0.3); x.fillRect(-l / 2, -5, l, 6 + r() * 12); x.restore(); } }
    for (let i = 0; i < 46; i++) { const a = 40 + r() * (w - 80), b = 40 + r() * (h - 80), s = 7 + r() * r() * 26; x.save(); x.translate(a, b); x.rotate(r() * 6); x.fillStyle = r() < 0.8 ? '#c9a24a' : '#b9b28c'; x.beginPath(); for (let k = 0; k < 10; k++) { const e = (k % 2 ? 0.42 : 1) * s * (0.88 + r() * 0.24); x.lineTo(Math.sin((k * Math.PI) / 5) * e, -Math.cos((k * Math.PI) / 5) * e); } x.fill(); x.restore(); }
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(210,190,130,${0.3 + r() * 0.5})`; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2, 0, 7); x.fill(); }
    // damp has come through in places
    for (let i = 0; i < 7; i++) { const a = r() * w, b = r() * h, s = 50 + r() * 110, g = x.createRadialGradient(a, b, s * 0.4, a, b, s); g.addColorStop(0, 'rgba(120,104,80,.10)'); g.addColorStop(0.85, 'rgba(140,116,80,.2)'); g.addColorStop(1, 'rgba(120,104,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, name: 'sky' });
}
/** rain on a round window, and the road far below; `lamp` = somebody is coming up it */
function rainy(): THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(new THREE.CircleGeometry(ROUNDR + 0.01, 56), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 p; varying vec3 w; void main(){ p = position.xy; vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }',
    fragmentShader: /* glsl */ `varying vec2 p; varying vec3 w; uniform float t, lamp;
float h(vec2 a){ a = fract(a*vec2(123.34,456.21)); a += dot(a,a+45.32); return fract(a.x*a.y); }
float n(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 a){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*n(a); a=a*2.03+7.1; k*=.5; } return s; }
vec3 drops(vec2 a, float s, float sp){ a *= s; float col = floor(a.x); a.y += t*sp*(.4+.6*h(vec2(col,3.))) + h(vec2(col,9.))*20.; vec2 id = floor(a), f = fract(a)-.5; float r = h(id+.5);
  vec2 q = f-vec2((r-.5)*.6, sin((t*.6+r*9.)*(.5+r))*.25); q.y *= .75; float d = length(q), on = step(.45,r); float k = smoothstep(.16*r+.05,.02,d)*on; return vec3(q*k*9., k + smoothstep(.06,0.,abs(f.x-(r-.5)*.6))*step(0.,f.y)*(.5-f.y)*on*.5); }
void main(){ vec3 d = normalize(w-cameraPosition), a = drops(p, 16., .8), b = drops(p+3.3, 34., .3), c = drops(p+7.7, 62., .05); vec2 ref = a.xy+b.xy*.6+c.xy*.35; float wet = clamp(a.z+b.z+c.z,0.,1.);
  vec2 s = d.xy/max(-d.z,.2) + ref*.16; float cl = fbm(s*vec2(2.,3.6)+vec2(t*.015,0.)), e = fbm(s*vec2(5.,7.)+vec2(t*.04,3.));
  vec3 col = mix(vec3(.012,.022,.045), vec3(.10,.16,.25), cl*e*2.2+smoothstep(-.1,.5,s.y)*.2);
  // hills, and a road that winds up between them
  float hill = -.06+.05*n(vec2(s.x*2.2,1.)), low = smoothstep(.01,-.01,s.y-hill); col = mix(col, vec3(.008,.014,.018)*(1.+e), low);
  float near = clamp((hill-s.y)*3.,0.,1.), road = -.05+.16*sin(s.y*17.)*(.3+near); col += vec3(.05,.07,.09)*smoothstep(.012+.05*near,.0,abs(s.x-road))*low*.8;
  float y = -.13-.018*sin(t*.05); vec2 l = s-vec2(-.05+.16*sin(y*17.)*(.3+(hill-y)*3.), y); col += lamp*(vec3(1.6,.95,.4)*exp(-length(l)*150.)*3. + vec3(.7,.36,.1)*exp(-length(l)*26.)*.3);
  col += wet*vec3(.03,.042,.055)+max(ref.y,0.)*vec3(.07,.1,.13)*wet; gl_FragColor = vec4(col*1.7, 1.); }`,
    uniforms: { t: TIME, lamp: { value: 0 } },
  }));
  return m;
}
export function buildShell(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), sky = starry(), cream = m.plain(0x9c9078, 0.7);
  const fg = new THREE.PlaneGeometry(HALF * 2, L), u = fg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * L, u.getX(i) * HALF * 2);
  k.add(m.floor, fg, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -L / 2], cast: false });
  // the two slopes, and the beams under them
  const wide = Math.hypot(HALF, RIDGE - KNEE);
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(L, wide), v = g.attributes.uv; for (let i = 0; i < v.count; i++) v.setXY(i, (v.getX(i) * L) / 1.9 + (s > 0 ? 0.37 : 0), (v.getY(i) * wide) / 1.9);
    const q = new THREE.Mesh(g, sky), up = new THREE.Vector3(-s * Math.cos(SLOPE), Math.sin(SLOPE), 0), into = new THREE.Vector3(-s * Math.sin(SLOPE), -Math.cos(SLOPE), 0);
    q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(into), up, into)); q.position.set((s * HALF) / 2, (KNEE + RIDGE) / 2, -L / 2); q.receiveShadow = true; root.add(q);
    for (let i = 0; i < 8; i++) { const z = -0.12 - i * ((L - 0.24) / 7); k.add(m.oak, box(wide, 0.1, 0.075, 0.008, 'x'), { at: [(s * HALF) / 2 - s * 0.03, (KNEE + RIDGE) / 2 - 0.045, z], rot: [0, 0, -s * SLOPE], cast: false }); }
    // the low wall: boards, painted cream a long time ago
    k.in([s * HALF, 0, -L / 2], [0, -s * Math.PI / 2, 0], () => { const n = 46; for (let i = 0; i < n; i++) k.add(cream, box(L / n - 0.003, KNEE, 0.02, 0.004, 'y'), { at: [-L / 2 + (i + 0.5) * (L / n), KNEE / 2, 0.004], cast: false }); k.add(m.oak, strip(L, SKIRT), { at: [0, 0, 0.012], cast: false }); k.add(m.oak, box(L, 0.07, 0.1, 0.01, 'x'), { at: [0, KNEE - 0.02, 0.04], cast: false }); });
  }
  k.add(m.oak, box(0.12, 0.16, L, 0.012, 'z'), { at: [0, RIDGE - 0.07, -L / 2], cast: false });
  for (const z of [-0.98, -3.68]) k.add(m.oak, box(1.36, 0.1, 0.09, 0.01, 'x'), { at: [0, 2.44, z], cast: false });
  // the two ends, boarded up to the roof
  const gable = (z: number, turn: number, cut: (x: number) => [number, number][], round = false) => k.in([0, 0, z], [0, turn, 0], () => {
    const n = 34, w = (HALF * 2) / n;
    for (let i = 0; i < n; i++) {
      const x = -HALF + (i + 0.5) * w, top = roof(x) + 0.05, d = x - ROUND[0], R = ROUNDR + 0.05, half = w / 2 - 0.0015;
      // a board that meets the round window is cut along its edge
      if (round && Math.abs(d) - half < R) { for (const s of [-1, 1]) { const arc = Array.from({ length: 9 }, (_, q) => { const e = clamp(d - half + (q / 8) * half * 2, -R, R); return [x - half + (q / 8) * half * 2, ROUND[1] + s * Math.sqrt(Math.max(0, R * R - e * e))] as P2; }); k.add(cream, slab(shape(s < 0 ? [[x - half, 0], [x + half, 0], ...arc.reverse()] : [...arc, [x + half, top], [x - half, top]]), 0.02, 0.002, 6, 'y'), { at: [0, 0, -0.01], cast: false }); } continue; }
      let y = 0; for (const [a, b] of [...cut(x), [top, top] as [number, number]]) { if (a > y + 0.01) k.add(cream, box(w - 0.003, a - y, 0.02, 0.004, 'y'), { at: [x, (a + y) / 2, 0], cast: false }); y = Math.max(y, b); }
    }
  });
  gable(-L, 0, (x) => (Math.abs(x - DOOR.x) < DOOR.w / 2 + 0.02 ? [[0, DOOR.h]] : []), true);
  gable(0, Math.PI, (x) => (Math.abs(-x - STAIRS.x) < STAIRS.w / 2 ? [[0, STAIRS.h]] : []));
  // the round window
  k.in([ROUND[0], ROUND[1], -L], [0, 0, 0], () => {
    k.add(m.oak, new THREE.LatheGeometry(([[ROUNDR, -0.12], [ROUNDR, 0.03], [ROUNDR + 0.02, 0.045], [ROUNDR + 0.05, 0.035], [ROUNDR + 0.075, 0.045], [ROUNDR + 0.09, 0.012]] as P2[]).reverse().map(([a, b]) => new THREE.Vector2(a, b)), 64), { rot: [Math.PI / 2, 0, 0], cast: false });
    for (const a of [0, Math.PI / 2]) k.add(m.oak, box(ROUNDR * 2, 0.024, 0.03, 0.005, 'x'), { rot: [0, 0, a], at: [0, 0, -0.03], cast: false }); k.add(m.oak, torus(ROUNDR * 0.52, 0.012, 48, 8), { at: [0, 0, -0.03], cast: false }); k.add(m.brass, cyl(0.02, 0.02, 20), { at: [0, 0, -0.01], rot: [Math.PI / 2, 0, 0], cast: false });
  });
  const pane = rainy(); pane.position.set(ROUND[0], ROUND[1], -L - 0.05); root.add(pane);
  // the head of the stairs: a rail, and warm dark below
  k.in([STAIRS.x, 0, 0], [0, Math.PI, 0], () => {
    k.add(m.oak, frame(STAIRS.w, STAIRS.h * 2, [[0, -0.1], [0, 0.03], [0.012, 0.04], [0.07, 0.034], [0.09, 0.02], [0.092, 0]], true), { cast: false });
    for (let i = 0; i < 9; i++) { k.box(m.oak, [STAIRS.w, 0.035, 0.27], [0, -0.02 - i * 0.19, -0.14 - i * 0.24], { bevel: 0.006, grain: 'x' }); k.box(m.velvet, [0.5, 0.012, 0.275], [0, 0.003 - i * 0.19, -0.14 - i * 0.24], { bevel: 0 }); }
    for (const s of [-1, 1]) k.box(cream, [0.02, 4, 2.6], [s * STAIRS.w / 2, 0.4, -1.32], { bevel: 0 }); k.box(cream, [STAIRS.w, 4, 0.02], [0, 0, -2.4], { bevel: 0 }); k.add(m.mahogany, limbs([0.38, 0.9, -0.05], [0.38, -0.8, -2.2], 0.022)); k.box(m.black, [STAIRS.w, 0.02, 2.5], [0, 2.02, -1.25], { bevel: 0 });
  });
  root.add(k.build());
  // the blue door
  const blue = m.plain(0x27466e, 0.42), d = new THREE.Group(), leaf = new THREE.Group(), q = new Kit(), f = new Kit(); d.position.set(DOOR.x, 0, -L);
  f.add(m.oak, frame(DOOR.w, DOOR.h * 2, [[0, -0.1], [0, 0.026], [0.012, 0.036], [0.05, 0.03], [0.07, 0.018], [0.072, 0]], true)); d.add(f.build());
  q.in([DOOR.w / 2, 0, 0], [0, 0, 0], () => {
    q.box(blue, [DOOR.w - 0.008, DOOR.h - 0.018, 0.036], [0, DOOR.h / 2 + 0.006, 0], { bevel: 0.004 });
    for (const [y, h] of [[1.2, 0.68], [0.42, 0.52]]) q.add(blue, frame(0.38, h, [[0, 0.002], [0.01, 0.014], [0.022, 0.016], [0.03, 0.005], [0.036, 0]]), { at: [0, y, 0.018] });
    q.box(m.steel, [0.055, 0.15, 0.008], [-DOOR.w / 2 + 0.06, 0.9, 0.021], { bevel: 0.002 }); q.add(m.black, cyl(0.008, 0.003, 16), { at: [-DOOR.w / 2 + 0.06, 0.885, 0.026], rot: [Math.PI / 2, 0, 0] }); q.box(m.black, [0.0055, 0.024, 0.003], [-DOOR.w / 2 + 0.06, 0.87, 0.026], { bevel: 0 });
    q.lathe(m.steel, [[0, 0], [0.016, 0], [0.01, 0.01], [0.009, 0.022], [0.026, 0.036], [0.028, 0.05], [0.014, 0.062], [0, 0.064]], [-DOOR.w / 2 + 0.06, 0.945, 0.024], { rot: [Math.PI / 2, 0, 0], seg: 28 });
    for (const y of [0.3, 1.38]) q.box(m.iron, [0.2, 0.03, 0.006], [DOOR.w / 2 - 0.1, y, 0.02], { bevel: 0.002 });
  });
  // hinged on the right
  q.group.position.x = -DOOR.w; leaf.position.set(DOOR.w / 2, 0, -0.03); leaf.add(q.build());
  const plate = enamel(['WINDING ROOM'], 0.26, 0.06, { size: 60 }); plate.position.set(-DOOR.w / 2, 1.24, 0.026); leaf.add(plate); d.add(leaf);
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w + 0.3, DOOR.h + 0.2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float d = length((u-vec2(.5,.62))*vec2(1.,1.5)); float k = .78+.12*sin(t*1.3)+.1*sin(t*2.9+1.); float s = step(.0, u.y-.0); vec3 c = mix(vec3(1.5,.86,.36), vec3(.10,.05,.025), smoothstep(.02,.62,d)); float st = smoothstep(.02,.0,abs(fract(u.y*7.)-.5)-.44)*step(u.y,.44); gl_FragColor = vec4(c*k*(1.-.5*st)*s, 1.); }', uniforms: { t: TIME } }));
  beyond.position.set(0, DOOR.h / 2, -0.4); d.add(beyond); root.add(d);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w - 0.02, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.8, 0.7) })); crack.position.set(0, 0.007, 0.001); d.add(crack);
  // a round rag rug, and a long runner to her counter
  root.add(rug());
  // things pinned up, all of the same hand
  return { root, pane, leaf, crack };
}
function rug(): THREE.Mesh {
  const t = canvasTexture(1024, 1024, (x, w) => { const c = w / 2, col = ['#6d2430', '#c2a878', '#27405c', '#8c5a2c', '#b9a27a', '#33503c', '#7a2a30', '#1f2c46']; x.fillStyle = '#1f2c46'; x.fillRect(0, 0, w, w); for (let r = c - 6, i = 0; r > 0; r -= 15, i++) { x.fillStyle = col[(i * 5 + ((i / 3) | 0)) % col.length]; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(10,8,8,.5)'; x.lineWidth = 2; x.stroke(); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 2; const n = Math.floor(r * 0.55); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; x.beginPath(); x.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); x.lineTo(c + Math.cos(a + 0.05) * (r - 14), c + Math.sin(a + 0.05) * (r - 14)); x.stroke(); } } });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.98, 72), new THREE.MeshPhysicalMaterial({ map: t, roughness: 1, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x8a7a6a) })); m.rotation.x = -Math.PI / 2; m.position.set(-0.08, 0.006, -3.05); m.receiveShadow = true; return m;
}
/** six drawings of the same hand, pinned to a slope */
export function sketches(m: Mats): THREE.Group {
  const g = new THREE.Group(), notes = ['Too heavy.', 'Too clever.', 'Too sad.', 'Drops things.', 'Will not let go.', ''];
  const finger = (x: CanvasRenderingContext2D, a: number, b: number, l: number, an: number, w: number) => { x.save(); x.translate(a, b); x.rotate(an); let y = 0; for (let i = 0; i < 3; i++) { const q = l * [0.42, 0.33, 0.25][i]; x.beginPath(); x.roundRect(-w / 2, y - q + 2, w, q - 4, w * 0.42); x.stroke(); x.beginPath(); x.arc(0, y, w * 0.2, 0, 7); x.stroke(); y -= q; w *= 0.88; } x.restore(); };
  notes.forEach((n, i) => {
    const c = card(canvasTexture(320, 400, (x, w, h) => {
      paperGround(x, w, h, '#e6d9b6', '#bfa676'); x.strokeStyle = 'rgba(40,28,20,.85)'; x.lineWidth = 2.6; x.lineCap = 'round';
      const big = [1.12, 1, 0.92, 1, 1.02, 1][i]; x.save(); x.translate(w / 2, 232); x.scale(big, big); x.beginPath(); x.roundRect(-46, -40, 92, 92, 24); x.stroke(); x.beginPath(); x.roundRect(-27, 56, 54, 40, 6); x.stroke(); for (let q = 0; q < 5; q++) { x.beginPath(); x.moveTo(-27, 62 + q * 7); x.lineTo(27, 62 + q * 7); x.stroke(); }
      const sp = [0.12, 0.2, 0.05, 0.3, -0.05, 0.14][i]; for (let f = 0; f < 4; f++) finger(x, -34 + f * 22.5, -44 + Math.abs(f - 1.4) * 4, [70, 84, 80, 60][f], (f - 1.5) * sp, 19); finger(x, 44, 12, 66, 0.95 + sp * 0.4, 20); x.beginPath(); x.arc(0, 4, 19, 0, 7); x.stroke(); for (let q = 0; q < 8; q++) { x.save(); x.translate(0, 4); x.rotate(q * 0.785); x.strokeRect(-3, -25, 6, 6); x.restore(); } x.restore();
      x.strokeStyle = 'rgba(40,28,20,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(20, 232); x.lineTo(w - 20, 232); x.moveTo(w / 2, 40); x.lineTo(w / 2, 340); x.stroke();
      write(x, [`${i + 1}.`], 34, 34, 34, { italic: true }); if (n) write(x, [n], w / 2, 368, 36, { italic: true });
    }), 0.2, 0.25, { rough: 1 });
    c.position.set(-0.245 + (i % 3) * 0.245 + Math.sin(i * 5) * 0.012, i < 3 ? 0.15 : -0.15, 0.006 + i * 0.0008); c.rotation.z = Math.sin(i * 7.3) * 0.07; g.add(c, piece(m.brass, ball(0.006, 10), { at: [c.position.x, c.position.y + 0.112, 0.01] }));
  });
  return g;
}
