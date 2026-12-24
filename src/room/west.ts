/** The hearth with the painting over it, the bookcase, and the panel with the pearl moth. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, write } from '../gfx/draw.ts';
import { Flame, halo } from '../gfx/fx.ts';
import { ball, box, cyl, frame, Kit, lerp, limbs, piece, rnd, slab, torus, tube, type P2, type V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { D, H, HEARTH, MOTH, W } from './plan.ts';
import { MOTHHOLE } from './shell.ts';

export const BREAST = 0.3;
export const PIC = { w: 1.36, h: 0.88, y: 2.14 };

export function buildHearth(m: Mats) {
  const root = new THREE.Group();
  root.position.set(-W / 2, 0, HEARTH.z);
  root.rotation.y = Math.PI / 2; // local x runs north, z out into the room
  const k = new Kit(), w = HEARTH.w, h = HEARTH.h, B = 1.9;
  // chimney breast
  for (const s of [-1, 1]) k.box(m.wallpaper, [(B - w) / 2 - 0.012, H, BREAST], [s * (w / 2 + (B - w) / 4 + 0.006), H / 2, BREAST / 2], { bevel: 0, grain: 'x' });
  k.box(m.wallpaper, [w, H - h, BREAST], [0, h + (H - h) / 2, BREAST / 2], { bevel: 0, grain: 'x' });
  const z = BREAST;
  // surround: dark marble slips, pilasters, frieze and shelf
  for (const s of [-1, 1]) {
    k.box(m.darkmarble, [0.14, h + 0.06, 0.03], [s * (w / 2 + 0.05), (h + 0.06) / 2, z + 0.012]);
    k.box(m.mahogany, [0.24, 1.12, 0.07], [s * (w / 2 + 0.235), 0.56, z + 0.035], { bevel: 0.006 });
    k.box(m.mahogany, [0.28, 0.14, 0.1], [s * (w / 2 + 0.235), 0.07, z + 0.05], { bevel: 0.008 });
    k.add(m.mahogany, frame(0.1, 0.66, [[0, 0], [0.004, 0.012], [0.014, 0.014], [0.02, 0.004], [0.024, 0]]), { at: [s * (w / 2 + 0.235), 0.56, z + 0.07] });
    k.add(m.gold, torus(0.032, 0.006, 32, 8), { at: [s * (w / 2 + 0.235), 1.02, z + 0.072] });
    k.add(m.gold, ball(0.015), { at: [s * (w / 2 + 0.235), 1.02, z + 0.07], scale: [1, 1, 0.5] });
    // a scrolled bracket under the shelf
    k.add(m.mahogany, slab((() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.bezierCurveTo(0.02, 0.05, 0.1, 0.06, 0.12, 0.13); q.lineTo(0, 0.13); q.closePath(); return q; })(), 0.12, 0.004), { at: [s * (w / 2 + 0.235) - 0.06, 1.08, z + 0.06], rot: [0, -Math.PI / 2, 0], scale: [1, 1, -1] });
  }
  k.box(m.darkmarble, [w + 0.24, 0.12, 0.03], [0, h + 0.05, z + 0.0125]);
  k.box(m.mahogany, [B - 0.1, 0.24, 0.06], [0, 1.09, z + 0.03]);
  k.add(m.mahogany, frame(w * 0.86, 0.1, [[0, 0], [0.004, 0.012], [0.014, 0.014], [0.02, 0.004], [0.024, 0]]), { at: [0, 1.09, z + 0.06] });
  k.box(m.mahogany, [B + 0.04, 0.028, 0.17], [0, 1.215, z + 0.08], { bevel: 0.008 });
  k.box(m.mahogany, [B + 0.14, 0.036, 0.235], [0, 1.247, z + 0.11], { bevel: 0.012 });
  // firebox
  const d = 0.46;
  k.box(m.brick, [w + 0.1, h + 0.1, 0.02], [0, h / 2, z - d], { bevel: 0, grain: 'x' });
  for (const s of [-1, 1]) k.box(m.brick, [0.02, h, d], [s * (w / 2 + 0.0), h / 2, z - d / 2], { bevel: 0, grain: 'z' });
  k.box(m.brick, [w, 0.02, d], [0, h + 0.005, z - d / 2], { bevel: 0, grain: 'x' });
  k.box(m.stone, [w, 0.03, d], [0, 0.012, z - d / 2], { bevel: 0 });
  k.box(m.darkmarble, [B, 0.035, 0.42], [0, 0.017, z + 0.2], { bevel: 0.008 });
  // grate and logs
  for (let i = 0; i < 9; i++) k.add(m.iron, cyl(0.007, 0.26, 8), { at: [-0.28 + i * 0.07, 0.13, z - 0.22], rot: [Math.PI / 2, 0, 0] });
  for (const zz of [z - 0.1, z - 0.34]) k.add(m.iron, cyl(0.009, 0.64, 10), { at: [0, 0.13, zz], rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) {
    k.add(m.iron, tube([[s * 0.32, 0.02, z - 0.02], [s * 0.32, 0.1, z - 0.05], [s * 0.32, 0.13, z - 0.1], [s * 0.32, 0.13, z - 0.34]], 0.011, 24, 8));
    k.lathe(m.oldbrass, [[0.02, 0.02], [0.012, 0.05], [0.014, 0.18], [0.024, 0.2], [0.012, 0.225], [0.026, 0.25], [0.02, 0.28], [0, 0.29]], [s * 0.32, 0, z - 0.02], { seg: 18 });
  }
  const bark = m.oak;
  const log = (a: V3, b: V3, r: number) => k.add(bark, limbs(a, b, r), {});
  log([-0.27, 0.185, z - 0.26], [0.27, 0.185, z - 0.29], 0.05); log([-0.25, 0.18, z - 0.14], [0.26, 0.185, z - 0.15], 0.042); log([-0.2, 0.262, z - 0.25], [0.2, 0.25, z - 0.15], 0.042); log([0.17, 0.33, z - 0.24], [-0.14, 0.325, z - 0.17], 0.033);
  // fender, tongs
  k.add(m.brass, tube([[-0.62, 0.2, z + 0.03], [-0.62, 0.2, z + 0.3], [-0.55, 0.2, z + 0.37], [0.55, 0.2, z + 0.37], [0.62, 0.2, z + 0.3], [0.62, 0.2, z + 0.03]], 0.009, 90, 8));
  k.add(m.brass, tube([[-0.62, 0.05, z + 0.03], [-0.62, 0.05, z + 0.3], [-0.55, 0.05, z + 0.37], [0.55, 0.05, z + 0.37], [0.62, 0.05, z + 0.3], [0.62, 0.05, z + 0.03]], 0.006, 90, 8));
  for (let i = 0; i < 23; i++) k.add(m.brass, cyl(0.0035, 0.15, 6), { at: [-0.55 + i * 0.05, 0.125, z + 0.37] });
  k.lathe(m.iron, [[0, 0.035], [0.09, 0.035], null, [0.09, 0.05], [0.02, 0.06], [0.012, 0.1], [0.01, 0.62], [0.018, 0.64], [0.01, 0.66], [0, 0.67]], [0.86, 0, z + 0.16]);
  for (const [i, x] of [-0.05, 0.0, 0.05].entries()) k.add(m.iron, cyl(0.005, 0.5, 8), { at: [0.86 + x, 0.33, z + 0.19 + (i % 2) * 0.03], rot: [0.03, 0, x * 0.4] });
  k.add(m.iron, torus(0.05, 0.005, 24, 6), { at: [0.86, 0.56, z + 0.17], rot: [Math.PI / 2, 0, 0] });
  // on the shelf: two vases and a snuffed candle
  for (const s of [-1, 1]) k.lathe(m.darkmarble, [[0, 0], [0.04, 0], null, [0.042, 0.01], [0.03, 0.02], [0.025, 0.035], [0.05, 0.07], [0.062, 0.12], [0.052, 0.17], [0.026, 0.2], [0.022, 0.22], [0.036, 0.24], [0.03, 0.242]], [s * 0.85, 1.265, z + 0.11]);
  root.add(k.build());

  // the fire itself
  const fire = new THREE.Group();
  const flames: Flame[] = [];
  for (const [x, y, zz, ww, hh] of [[-0.17, 0.17, z - 0.22, 0.34, 0.34], [0.03, 0.18, z - 0.25, 0.46, 0.5], [0.2, 0.17, z - 0.22, 0.34, 0.36], [-0.07, 0.17, z - 0.13, 0.3, 0.27], [0.12, 0.17, z - 0.12, 0.28, 0.24], [-0.25, 0.15, z - 0.15, 0.2, 0.19], [0.28, 0.15, z - 0.16, 0.2, 0.18], [-0.02, 0.17, z - 0.18, 0.36, 0.38]]) {
    const f = new Flame([x, y, zz], ww, hh); f.on = 0; flames.push(f); fire.add(f);
  }
  const coal = new THREE.MeshStandardMaterial({ color: 0x120a08, roughness: 0.95, emissive: 0xff4a10, emissiveIntensity: 0 });
  const coals = new Kit();
  for (let i = 0; i < 34; i++) { const s = 0.016 + rnd() * 0.022; coals.add(coal, new THREE.DodecahedronGeometry(s, 0), { at: [lerp(-0.27, 0.27, rnd()), 0.145 + rnd() * 0.03, z - 0.1 - rnd() * 0.24], rot: [rnd() * 6, rnd() * 6, 0] }); }
  fire.add(coals.build());
  const glow = halo([0, 0.36, z - 0.08], 1.5, 0xff6a20, 0);
  fire.add(glow);
  root.add(fire);

  // the painting
  const pic = new THREE.Group();
  pic.position.set(0, PIC.y, z);
  const profile: P2[] = [[0, 0.018], [0.008, 0.026], [0.02, 0.024], [0.026, 0.034], [0.05, 0.04], [0.075, 0.058], [0.095, 0.075], [0.112, 0.078], [0.122, 0.066], [0.13, 0.05], [0.135, 0]];
  const f = new Kit();
  f.add(m.gold, frame(PIC.w, PIC.h, profile));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    f.in([sx * (PIC.w / 2 + 0.066), sy * (PIC.h / 2 + 0.066), 0.062], [0, 0, Math.atan2(sy, sx)], () => {
      for (let i = -2; i <= 2; i++) f.add(m.gold, ball(0.03, 10), { at: [Math.cos(i * 0.5) * 0.04, Math.sin(i * 0.5) * 0.04, 0], rot: [0, 0, i * 0.5], scale: [1.5, 0.42, 0.5] });
      f.add(m.gold, ball(0.022, 12), { scale: [1, 1, 0.8] });
    });
  }
  for (let i = 0; i < 40; i++) for (const s of [-1, 1]) f.add(m.gold, ball(0.0065, 6), { at: [lerp(-PIC.w / 2, PIC.w / 2, (i + 0.5) / 40), s * (PIC.h / 2 + 0.036), 0.038], cast: false });
  pic.add(f.build());
  const plate = card(canvasTexture(512, 96, (x, a, b) => { x.fillStyle = '#b98f48'; x.fillRect(0, 0, a, b); x.strokeStyle = '#5a3c14'; x.lineWidth = 4; x.strokeRect(8, 8, a - 16, b - 16); write(x, ['The Receiving Room, As It Should Be'], a / 2, b / 2 + 2, 32, { max: a - 50, color: '#2a1808' }); }), 0.3, 0.056, { rough: 0.35, metal: 0.8 });
  plate.position.set(0, -PIC.h / 2 - 0.066, 0.083);
  pic.add(plate);
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(PIC.w, PIC.h), m.black);
  canvas.position.z = 0.014;
  canvas.receiveShadow = true;
  pic.add(canvas);
  root.add(pic);
  return { root, fire, flames, coal, glow, pic, canvas };
}

/** The outline of a moth as strokes in a square of about -1..1; also what the wire sculpture is bent from. */
export function mothStrokes(): P2[][] {
  const out: P2[][] = [];
  const curve = (pts: P2[], closed = false, n = 26) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, 'centripetal');
    out.push(c.getPoints(n).map((p) => [p.x, p.y] as P2));
  };
  for (const s of [-1, 1]) {
    curve([[s * 0.06, 0.2], [s * 0.3, 0.46], [s * 0.66, 0.68], [s * 0.94, 0.7], [s * 0.96, 0.52], [s * 0.82, 0.24], [s * 0.6, 0.02], [s * 0.34, -0.03], [s * 0.07, 0.02]], false, 44); // forewing
    curve([[s * 0.07, 0.0], [s * 0.34, -0.06], [s * 0.56, -0.12], [s * 0.66, -0.34], [s * 0.54, -0.58], [s * 0.4, -0.5], [s * 0.3, -0.72], [s * 0.18, -0.42], [s * 0.06, -0.14]], false, 44); // hind wing
    curve([[s * 0.1, 0.16], [s * 0.4, 0.36], [s * 0.8, 0.55]], false, 14); // veins
    curve([[s * 0.1, 0.08], [s * 0.4, 0.17], [s * 0.74, 0.27]], false, 14);
    curve([[s * 0.1, -0.05], [s * 0.3, -0.24], [s * 0.44, -0.45]], false, 14);
    curve([[s * 0.03, 0.3], [s * 0.1, 0.48], [s * 0.26, 0.62], [s * 0.32, 0.58]], false, 16); // feeler
    const e: P2[] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; e.push([s * 0.58 + Math.cos(a) * 0.09, 0.4 + Math.sin(a) * 0.09]); } curve(e, true, 24);
  }
  curve([[0, 0.34], [0.06, 0.26], [0.065, 0.12], [0.05, -0.1], [0.045, -0.3], [0, -0.42], [-0.045, -0.3], [-0.05, -0.1], [-0.065, 0.12], [-0.06, 0.26]], true, 50); // body
  curve([[0.05, 0.1], [0, 0.07], [-0.05, 0.1]], false, 6); curve([[0.048, -0.06], [0, -0.09], [-0.048, -0.06]], false, 6); curve([[0.045, -0.2], [0, -0.23], [-0.045, -0.2]], false, 6);
  // tilted a little, so that its mirror image is plainly not the same
  const a = -0.3, c = Math.cos(a), n = Math.sin(a);
  return out.map((l) => l.map(([x, y]) => [x * c - y * n, x * n + y * c] as P2));
}
export const MOTHSIZE = 0.285;

export function buildMothPanel(m: Mats) {
  const root = new THREE.Group();
  root.position.set(...MOTH);
  root.rotation.y = Math.PI / 2; // local x runs north
  const k = new Kit(), S = MOTHHOLE, d = 0.24;
  k.add(m.gold, frame(S, S, [[0, -0.02], [0, 0.012], [0.008, 0.02], [0.02, 0.018], [0.03, 0.03], [0.045, 0.032], [0.052, 0.022], [0.056, 0]]));
  // the hollow behind
  k.box(m.velvet, [S, S, 0.01], [0, 0, -d], { bevel: 0 });
  for (const s of [-1, 1]) { k.box(m.ebony, [0.012, S, d], [s * (S / 2), 0, -d / 2], { bevel: 0 }); k.box(m.ebony, [S, 0.012, d], [0, s * (S / 2), -d / 2], { bevel: 0 }); }
  k.box(m.ebony, [S, 0.014, d - 0.04], [0, -0.13, -d / 2 - 0.02]);
  root.add(k.build());
  // the panel slides up into the wall
  const panel = new THREE.Group();
  const p = new Kit();
  p.box(m.birch, [S - 0.004, S - 0.004, 0.016], [0, 0, -0.012], { grain: 'y', bevel: 0.001 });
  p.add(m.ebony, frame(S - 0.09, S - 0.09, [[0, -0.0036], [0.004, -0.0034], [0.008, -0.0036]]), { cast: false });
  root.add(panel);
  panel.add(p.build());
  const pearl = new Kit();
  // each strand of pearl lies in a dark groove
  for (const s of mothStrokes()) pearl.add(m.black, tube(s.map(([x, y]) => [x * MOTHSIZE, y * MOTHSIZE, -0.0095] as V3), 0.0068, s.length * 2, 6)).add(m.pearl, tube(s.map(([x, y]) => [x * MOTHSIZE, y * MOTHSIZE, -0.0045] as V3), 0.0042, s.length * 2, 6), { scale: [1, 1, 1] });
  const inlay = pearl.build();
  inlay.traverse((o) => (o.castShadow = false));
  panel.add(inlay);
  return { root, panel, inlay };
}

const TITLES = ['Doors I Have Known', 'On Being Late', 'A Field Guide to Minor Regrets', 'Vane on Hinges', 'The Polite Haunting', 'Tides, and How to Refuse Them', 'Seven Uses for a Held Breath', 'The Lesser Locks', 'What the Butler Heard', 'Moths: A Defense', 'Debt', 'More Debt', 'Clocks and Other Liars', 'Notes on Weather I Own', 'The Unhelpful Key'];
export function buildShelf(m: Mats) {
  const root = new THREE.Group();
  root.position.set(-W / 2, 0, -D / 2 + 0.98);
  root.rotation.y = Math.PI / 2;
  const w = 1.46, h = 2.62, d = 0.32, k = new Kit();
  for (const s of [-1, 1]) k.box(m.walnut, [0.045, h, d], [s * (w / 2), h / 2, d / 2 + 0.012]);
  k.box(m.walnut, [w, h, 0.02], [0, h / 2, 0.02], { bevel: 0 });
  k.box(m.walnut, [w + 0.14, 0.05, d + 0.07], [0, h + 0.02, d / 2 + 0.03], { bevel: 0.012 });
  k.box(m.walnut, [w + 0.08, 0.1, d + 0.035], [0, 0.05, d / 2 + 0.02], { bevel: 0.008 });
  k.box(m.walnut, [0.036, h - 0.12, d - 0.02], [0, h / 2 + 0.04, d / 2]);
  const levels = [0.12, 0.54, 0.9, 1.25, 1.6, 1.94, 2.28];
  const cols = [0x4a1f1a, 0x24382c, 0x26304a, 0x5a4522, 0x3a2430, 0x2c2a26, 0x6a5a3a, 0x3c1512, 0x1d2c30];
  const leathers = cols.map((c) => m.plain(c, 0.55));
  const gilt = m.plain(0xc09a4a, 0.35, 0.9);
  let spine = 0;
  const titled: THREE.Mesh[] = [];
  for (const [li, y] of levels.entries()) {
    k.box(m.walnut, [w, 0.026, d - 0.01], [0, y - 0.013, d / 2 + 0.005]);
    for (const half of [-1, 1]) {
      let x = half < 0 ? -w / 2 + 0.03 : 0.024;
      const end = half < 0 ? -0.024 : w / 2 - 0.03;
      const gap = (levels[li + 1] ?? h) - y - 0.05;
      while (x < end - 0.02) {
        if (rnd() < 0.06) { x += 0.05 + rnd() * 0.09; continue; }
        const t = 0.018 + rnd() * 0.032, hh = Math.min(gap, 0.2 + rnd() * 0.11), dd = 0.16 + rnd() * 0.06, mat = leathers[Math.floor(rnd() * leathers.length)];
        if (x + t > end) break;
        const lean = rnd() < 0.08 ? 0.12 : 0, z = d - 0.05 - rnd() * 0.02;
        k.add(mat, box(t, hh, dd, 0.0025), { at: [x + t / 2 + lean * hh * 0.5, y + hh / 2, z - dd / 2], rot: [0, 0, -lean] });
        k.add(m.pages, new THREE.BoxGeometry(t * 0.8, 0.002, dd * 0.9), { at: [x + t / 2, y + hh + 0.0005, z - dd / 2 - 0.004], cast: false });
        if (!lean) for (const q of [0.14, 0.2, 0.84]) k.add(gilt, new THREE.BoxGeometry(t * 1.01, 0.0022, 0.002), { at: [x + t / 2, y + hh * q, z + 0.0002], cast: false });
        if (t > 0.036 && !lean && y > 0.8 && y < 1.9 && spine < TITLES.length) {
          const title = TITLES[spine++];
          const c = card(canvasTexture(512, 80, (g, a, b) => { g.clearRect(0, 0, a, b); write(g, [title], a / 2, b / 2 + 3, 46, { max: a - 20, color: '#d9b565', font: FELL }); }), hh * 0.6, t * 0.86);
          (c.material as THREE.MeshStandardMaterial).transparent = true;
          (c.material as THREE.MeshStandardMaterial).depthWrite = false;
          c.rotation.z = Math.PI / 2; c.position.set(x + t / 2, y + hh * 0.52, z + 0.0012);
          c.castShadow = false;
          titled.push(c); root.add(c);
        }
        x += t + 0.0015 + lean * 0.09;
      }
    }
  }
  root.add(k.build());
  return { root, titled };
}
export { piece };
