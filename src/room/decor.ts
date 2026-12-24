/** The armchair, the chandelier, small pictures: things that make it a room. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround } from '../gfx/draw.ts';
import { Flame, halo } from '../gfx/fx.ts';
import { ball, cyl, frame, Kit, torus, tube, type P2 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { limb, melt, mirror, sculpt, slabbox } from '../gfx/sculpt.ts';
import { D, H, W } from './plan.ts';

export function buildChair(m: Mats): THREE.Group {
  const g = new THREE.Group();
  const k = new Kit();
  const back = melt(0.05, slabbox([0, 0.78, -0.25], [0.32, 0.42, 0.075], 0.07), mirror(slabbox([0.31, 0.84, -0.15], [0.045, 0.28, 0.14], 0.045)));
  const arms = mirror(melt(0.03, slabbox([0.35, 0.42, 0.08], [0.06, 0.2, 0.3], 0.05), limb([0.355, 0.62, -0.18], [0.355, 0.62, 0.34], 0.07)));
  const seat = slabbox([0, 0.3, 0.04], [0.33, 0.1, 0.33], 0.04);
  const tuft = (x: number, y: number) => { let d = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const q = Math.hypot(x - (i - 2) * 0.12 - (j % 2 ? 0.06 : 0), y - 0.55 - j * 0.14); d += 0.014 * Math.exp(-((q / 0.034) ** 2)); } return d; };
  const f = melt(0.02, back, arms, seat);
  k.add(m.redleather, sculpt((x, y, z) => f(x, y, z) + (z > -0.24 && z < -0.1 && Math.abs(x) < 0.28 ? tuft(x, y) : 0), [-0.45, 0.17, -0.36], [0.45, 1.24, 0.44], 0.0165));
  k.add(m.redleather, sculpt((x, y, z) => slabbox([0, 0.455, 0.06], [0.275, 0.07, 0.29], 0.055)(x, y, z) + 0.022 * Math.exp(-((x / 0.17) ** 2) - (((z - 0.03) / 0.17) ** 2)) * (y > 0.45 ? 1 : 0), [-0.3, 0.37, -0.25], [0.3, 0.55, 0.38], 0.0165));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.12 + (j % 2 ? 0.06 : 0), y = 0.55 + j * 0.14; if (Math.abs(x) < 0.27) k.add(m.brass, ball(0.008, 10), { at: [x, y, -0.186], scale: [1, 1, 0.5] }); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.add(m.brass, ball(0.006, 8), { at: [s * 0.355 + Math.cos((i / 8) * Math.PI) * 0.06, 0.62 + Math.sin((i / 8) * Math.PI) * 0.06, 0.408], scale: [1, 1, 0.5] });
  for (const x of [-0.3, 0.3]) for (const z of [-0.24, 0.3]) k.lathe(m.mahogany, [[0.014, 0], [0.018, 0.02], [0.022, 0.08], [0.035, 0.14], [0.036, 0.22]], [x, 0, z], { seg: 16 });
  g.add(k.build());
  return g;
}

export function buildChandelier(m: Mats) {
  const root = new THREE.Group();
  root.position.set(0.1, H - 0.1, 0.1);
  const k = new Kit(), drop = -0.95;
  k.lathe(m.brass, [[0, 0], [0.07, 0], [0.066, -0.02], [0.03, -0.04], [0.01, -0.05]].reverse() as P2[], [0, 0.0, 0]);
  for (let i = 0; i < 17; i++) k.add(m.oldbrass, torus(0.012, 0.0028, 14, 6), { at: [0, -0.06 - i * 0.036, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: [0.8, 1.6, 1] });
  k.lathe(m.brass, [[0, -0.14], [0.012, -0.13], [0.03, -0.1], [0.05, -0.05], [0.03, 0], [0.018, 0.03], [0.03, 0.07], [0.016, 0.12], [0.012, 0.22], [0.024, 0.25], [0.008, 0.28], [0, 0.29]], [0, drop, 0]);
  const flames: Flame[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = 0.42;
    k.add(m.brass, tube([[c * 0.02, drop + 0.02, s * 0.02], [c * 0.14, drop - 0.09, s * 0.14], [c * 0.3, drop - 0.08, s * 0.3], [c * r, drop - 0.0, s * r], [c * r, drop + 0.05, s * r]], 0.0075, 30, 8));
    k.lathe(m.brass, [[0, 0.04], [0.008, 0.042], [0.04, 0.056], [0.042, 0.06], [0.014, 0.06], [0.014, 0.085]], [c * r, drop, s * r], { seg: 18 });
    k.lathe(m.wax, [[0.0115, 0.07], [0.0115, 0.18], [0.004, 0.183]], [c * r, drop, s * r], { seg: 12 });
    const f = new Flame([c * r, drop + 0.182, s * r], 0.04, 0.075); f.on = 0; flames.push(f); root.add(f);
  }
  const glow = halo([0, drop + 0.2, 0], 2.4, 0xffa850, 0); root.add(glow);
  root.add(k.build());
  return { root, flames, glow };
}

/** Three cut-paper portraits of people in the trade. */
export function buildPictures(m: Mats) {
  const root = new THREE.Group();
  const oval = (px: number, py: number, w: number, wall: 'n' | 'e', kind: number) => {
    const g = new THREE.Group();
    const pic = card(canvasTexture(256, 320, (c, a, b) => {
      paperGround(c, a, b, '#e6dab8', '#bfa678'); c.fillStyle = '#16100c'; c.beginPath();
      if (kind === 0) { c.moveTo(70, 320); c.bezierCurveTo(70, 250, 110, 250, 120, 225); c.bezierCurveTo(84, 214, 80, 160, 88, 130); c.bezierCurveTo(94, 84, 150, 76, 176, 110); c.lineTo(182, 138); c.lineTo(196, 160); c.lineTo(182, 166); c.lineTo(184, 186); c.bezierCurveTo(180, 206, 160, 204, 154, 208); c.bezierCurveTo(152, 250, 210, 246, 214, 320); }
      if (kind === 1) { c.moveTo(50, 320); c.bezierCurveTo(60, 250, 106, 250, 110, 214); c.bezierCurveTo(70, 200, 74, 130, 96, 110); c.lineTo(92, 58); c.lineTo(166, 54); c.lineTo(168, 106); c.lineTo(178, 138); c.lineTo(192, 160); c.lineTo(176, 168); c.lineTo(214, 176); c.lineTo(178, 186); c.bezierCurveTo(172, 208, 156, 208, 152, 212); c.bezierCurveTo(152, 250, 208, 252, 216, 320); }
      if (kind === 2) { c.moveTo(60, 320); c.bezierCurveTo(70, 262, 112, 262, 116, 226); c.bezierCurveTo(70, 220, 60, 130, 104, 96); c.bezierCurveTo(90, 60, 130, 50, 136, 80); c.bezierCurveTo(176, 84, 178, 116, 174, 128); c.lineTo(188, 154); c.lineTo(174, 160); c.lineTo(176, 180); c.bezierCurveTo(170, 206, 154, 202, 150, 210); c.bezierCurveTo(152, 252, 206, 262, 212, 320); }
      c.fill();
    }), w, w * 1.25);
    const k = new Kit();
    k.add(m.ebony, frame(w, w * 1.25, [[-0.004, 0.012], [0, 0.02], [0.012, 0.022], [0.024, 0.014], [0.028, 0]]));
    pic.position.z = 0.011; g.add(pic, k.build());
    if (wall === 'n') g.position.set(px, py, -D / 2); else { g.position.set(W / 2, py, px); g.rotation.y = -Math.PI / 2; }
    root.add(g);
    return g;
  };
  const list = [oval(-0.98, 2.12, 0.2, 'n', 0), oval(-0.62, 2.2, 0.17, 'n', 1), oval(1.95, 1.7, 0.2, 'e', 2)];
  void cyl;
  return { root, list };
}
