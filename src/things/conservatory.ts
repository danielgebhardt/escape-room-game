/** Things carried that come from this room: names, lines and models. */
import * as THREE from 'three';
import { canvasTexture, card, paperGround, write } from '../gfx/draw.ts';
import { ball, box, cyl, Kit, limbs, torus, tube } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import type { ConservatoryItem } from '../story/conservatory.ts';
import { pane } from './pane.ts';
import type { Thing } from './thing.ts';

/** a paper packet with a bean stalk that has rungs */
export function beansModel(m: Mats): THREE.Group {
  const g = new THREE.Group();
  const front = canvasTexture(320, 448, (x, w, h) => {
    paperGround(x, w, h, '#e6dcb4', '#b9a26a');
    x.strokeStyle = '#3c5a2c'; x.lineWidth = 5; x.strokeRect(16, 16, w - 32, h - 32);
    write(x, ['LADDER', 'BEANS'], w / 2, 78, 50, { color: '#2f4a22', lead: 0.95 });
    x.lineWidth = 7; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(w / 2 + s * 30 + Math.sin(i * 0.5 + s) * 7, 372 - i * 5.6); x.stroke(); }
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w / 2 - 28, 344 - i * 42); x.lineTo(w / 2 + 28, 338 - i * 42); x.stroke(); x.fillStyle = '#5d8a3c'; x.beginPath(); x.ellipse(w / 2 + (i % 2 ? 54 : -54), 330 - i * 42, 26, 13, i % 2 ? -0.5 : 0.5, 0, 7); x.fill(); }
    write(x, ['Climb anything'], w / 2, 408, 27, { italic: true, color: '#3a2a16' });
  });
  const c = card(front, 0.066, 0.092); c.position.z = 0.0045;
  const k = new Kit(); k.add(m.paper, box(0.066, 0.092, 0.008, 0.003)); k.add(m.paper, box(0.066, 0.012, 0.009, 0.002), { at: [0, 0.043, 0] });
  g.add(k.build(), c);
  return g;
}
export function canModel(m: Mats, full: boolean): THREE.Group {
  const k = new Kit(), z = m.plain(0x4f7a62, 0.42, 0.25);
  k.lathe(z, [[0, -0.034], [0.028, -0.034], null, [0.029, -0.031], [0.0275, 0.012], null, [0.0255, 0.012], [0.026, -0.03]], [-0.006, 0, 0], { seg: 40 });
  for (const y of [-0.03, 0.011]) k.add(m.brass, torus(0.0284, 0.0012, 40, 6), { at: [-0.006, y, 0], rot: [Math.PI / 2, 0, 0] });
  k.add(z, tube([[0.018, -0.02, 0], [0.034, -0.01, 0], [0.05, 0.018, 0]], 0.0042, 20, 10));
  k.add(m.brass, cyl(0.0045, 0.012, 20, 0.0115), { at: [0.053, 0.0235, 0], rot: [0, 0, -0.5] });
  k.add(z, tube([[-0.03, -0.022, 0], [-0.052, -0.012, 0], [-0.05, 0.022, 0], [-0.022, 0.038, 0], [0.008, 0.03, 0], [0.018, 0.012, 0]], 0.0026, 36, 8));
  const g = k.build();
  if (full) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.0265, 36), new THREE.MeshPhysicalMaterial({ color: 0x3f6a76, roughness: 0.02, clearcoat: 1, envMapIntensity: 3 })); w.rotation.x = -Math.PI / 2; w.position.set(-0.006, 0.007, 0); g.add(w); }
  return g;
}
/** one brass cap, like a thimble */
export function capModel(m: Mats, s = 1): THREE.Group {
  const k = new Kit();
  k.lathe(m.brass, [[0.0095, 0], null, [0.0105, 0.0006], [0.0104, 0.003], null, [0.0088, 0.0032], [0.0082, 0.012], [0.0055, 0.0172], [0, 0.019]], [0, 0, 0], { seg: 26 });
  k.add(m.brass, torus(0.0022, 0.0007, 14, 6), { at: [0, 0.0208, 0] });
  const g = k.build(); g.scale.setScalar(s); return g;
}
export function tinModel(m: Mats): THREE.Group {
  const k = new Kit();
  k.lathe(m.steel, [[0, -0.014], [0.036, -0.014], null, [0.037, -0.012], [0.037, 0.006], null, [0.0345, 0.006], [0.0345, -0.01], [0, -0.01]], [0, 0, 0], { seg: 44 });
  const g = k.build();
  [[0, 0], [0.018, 0.006], [-0.017, 0.008], [0.004, -0.02], [-0.012, -0.013], [0.007, 0.021]].forEach(([x, z], i) => { const c = capModel(m, 0.92); c.position.set(x, -0.008, z); c.rotation.set(0.15 * Math.sin(i * 3), i, 0.15 * Math.cos(i * 5)); g.add(c); });
  return g;
}
export function bulbModel(m: Mats, tag = true): THREE.Group {
  const k = new Kit(), skin = m.plain(0xa9814e, 0.62), old = m.plain(0x6e4a28, 0.8);
  k.lathe(skin, [[0, -0.024], [0.012, -0.022], [0.024, -0.008], [0.0245, 0.004], [0.016, 0.018], [0.006, 0.03], [0.002, 0.042], [0, 0.043]], [0, 0, 0], { seg: 28 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, r = (h: number) => (h < 0 ? 0.0246 : 0.0246 - h * 0.45); k.add(old, tube([[Math.cos(a) * 0.012, -0.022, Math.sin(a) * 0.012], [Math.cos(a) * r(-0.01), -0.006, Math.sin(a) * r(-0.01)], [Math.cos(a) * 0.0175, 0.0165, Math.sin(a) * 0.0175], [Math.cos(a) * 0.004, 0.034, Math.sin(a) * 0.004]], 0.0007, 14, 4)); }
  for (let i = 0; i < 12; i++) { const a = i * 2.4; k.add(m.bone, tube([[Math.cos(a) * 0.007, -0.022, Math.sin(a) * 0.007], [Math.cos(a) * 0.011, -0.031, Math.sin(a) * 0.011], [Math.cos(a + 0.5) * 0.013, -0.038 - (i % 3) * 0.003, Math.sin(a + 0.5) * 0.013]], 0.0006, 8, 4)); }
  const g = k.build();
  if (tag) {
    const t = card(canvasTexture(420, 250, (x, w, h) => { paperGround(x, w, h, '#eadfb8', '#c2aa70'); write(x, ['Four-Winter Lily'], w / 2, 42, 44, { color: '#24451f' }); write(x, ['A warm bed, then a wet one,', 'then a hard one, then a shock.', 'In that order. So did I.  O.'], w / 2, 146, 33, { italic: true, color: '#24451f', lead: 1.35 }); }), 0.062, 0.037);
    t.position.set(0.004, -0.004, 0.032); t.rotation.set(-0.12, -0.1, 0.06); g.add(t, piece2(m));
  }
  return g;
}
const piece2 = (m: Mats) => new Kit().add(m.plain(0x7a5a34, 0.9), tube([[0, 0.034, 0.003], [-0.018, 0.024, 0.024], [-0.024, 0.01, 0.031]], 0.0006, 16, 5)).build();
export function puttyModel(m: Mats): THREE.Group {
  const k = new Kit(), p = m.plain(0xc9b48c, 0.6);
  k.add(p, ball(1, 26), { scale: [0.034, 0.024, 0.029] }); k.add(p, ball(1, 20), { at: [0.016, 0.012, 0.008], scale: [0.02, 0.015, 0.017] }); k.add(p, ball(1, 20), { at: [-0.018, 0.008, -0.004], scale: [0.018, 0.017, 0.02] });
  return k.build();
}
function poleModel(): THREE.Group {
  const k = new Kit(), iron = new THREE.MeshStandardMaterial({ color: 0x5f4334, roughness: 0.7, metalness: 0.45 });
  k.add(iron, limbs([0, -0.058, 0], [0, 0.058, 0], 0.0024, 0.0024, 10)); for (const y of [-0.04, 0, 0.04]) k.add(iron, box(0.011, 0.0022, 0.0032, 0.0004), { at: [0, y, 0] });
  k.add(iron, cyl(0.0036, 0.008, 12, 0.0006), { at: [0, 0.061, 0] });
  return k.build();
}
export const CONSERVATORY_THINGS: Record<ConservatoryItem, Thing> = {
  beans: { name: 'A packet of ladder beans', line: '"A shoot in one winter, a stem in two, a ladder in three. They will climb anything, provided it is there when they look."', pose: [-0.15, 0.35, 0.12, 0.95], model: beansModel },
  pole: { name: 'An iron glazing bar', line: 'It is about four meters long. I am carrying it by not thinking about that.', pose: [0.2, 0.3, -0.7, 0.85], model: poleModel },
  can: { name: 'A watering can', line: 'It is empty, and very light. It is the right size for somebody with small hands. I find it comfortable.', pose: [0.35, 0.5, 0, 0.92], model: (m) => canModel(m, false) },
  fullcan: { name: 'A full watering can', line: 'It is full to the brim. I have not spilled any, and I would like that noted.', pose: [0.45, 0.5, 0, 0.92], model: (m) => canModel(m, true) },
  budcaps: { name: 'A tin of bud caps', line: 'Small brass caps. The lid says "For buds. A bud that sleeps a winter under a cap wakes up and does the opposite. I know the feeling. O."', pose: [0.75, 0.3, 0, 1.2], model: tinModel },
  bulb: { name: 'A lily bulb', line: 'The tag says: "Four-Winter Lily. A warm bed, then a wet one, then a hard one, then a shock. In that order. So did I. O."', pose: [0.1, 0.15, 0, 1.15], model: (m) => bulbModel(m) },
  putty: { name: 'A lump of putty', line: 'Glazier’s putty. It is soft now and will be stone by next year. It stops up anything that leaks.', pose: [0.4, 0.3, 0.1, 1.2], model: puttyModel },
  springpane: pane('A pale green pane', 'A round pane of glass that smells of April. Something in it is about to happen.', 0xb4d490, 0x2c4a14),
};
