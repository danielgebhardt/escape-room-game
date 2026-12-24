/** The wheel that tells the sea how high to stand. It turns a twelfth of the way round for every foot. */
import * as THREE from 'three';
import { canvasTexture, write } from '../../gfx/draw.ts';
import { ball, cyl, Kit, lathe, limbs, prof, torus } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { HELM } from './plan.ts';

/** how far the hand turns for a foot, and where zero is */
export const STEP = Math.PI / 6;
export const handAt = (feet: number) => (4 - feet) * STEP;
export function buildHelm(m: Mats) {
  const root = new THREE.Group(); root.position.set(...HELM); root.rotation.x = -0.32;
  const stand = new Kit(), [x, , z] = HELM;
  stand.lathe(m.brass, [[0, 0], [0.19, 0], null, [0.19, 0.02], [0.12, 0.035], null, [0.075, 0.05], [0.07, 0.3], null, [0.095, 0.31], [0.095, 0.36], null, [0.07, 0.37], [0.07, 0.72], null, [0.095, 0.73], [0.095, 0.79], null, [0.075, 0.8], [0.085, 0.95], [0.1, 1.0], [0, 1.02]], [x, 0, z - 0.1], { seg: 44 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; stand.add(m.oldbrass, cyl(0.014, 0.02, 6), { at: [x + Math.cos(a) * 0.155, 0.035, z - 0.1 + Math.sin(a) * 0.155] }); }
  stand.add(m.copper, limbs([x - 0.07, 0.34, z - 0.1], [x - 0.34, 0.34, z - 0.1], 0.038)); stand.add(m.copper, limbs([x - 0.34, 0.36, z - 0.1], [x - 0.34, -0.02, z - 0.1], 0.038)); stand.add(m.copper, ball(0.045, 18), { at: [x - 0.34, 0.34, z - 0.1] });
  const post = stand.build();
  // the dial stands still
  const back = new Kit(); back.lathe(m.brass, [[0, -0.05], [0.09, -0.05], [0.1, -0.03], [0.165, -0.012], [0.182, 0], [0.188, 0.01], [0.182, 0.016], [0.172, 0.01]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 60 }); root.add(back.build());
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.174, 60), new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0, map: canvasTexture(640, 640, (c, w) => {
    const g = c.createRadialGradient(300, 270, 40, 320, 320, 330); g.addColorStop(0, '#efe8d0'); g.addColorStop(1, '#c4b48c'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2);
    c.strokeStyle = '#241810'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 296, 0, 7); c.stroke();
    for (let i = 0; i <= 32; i++) { const a = -Math.PI / 2 - ((4 - i / 4) * Math.PI) / 6, big = i % 4 === 0; c.lineWidth = big ? 9 : 3; c.beginPath(); c.moveTo(Math.cos(a) * 292, Math.sin(a) * 292); c.lineTo(Math.cos(a) * (big ? 254 : 274), Math.sin(a) * (big ? 254 : 274)); c.stroke(); if (big) write(c, [String(i / 4)], Math.cos(a) * 212, Math.sin(a) * 212, 74, { color: i ? '#241810' : '#8a1c14' }); }
    write(c, ['FEET', 'OF SEA'], 0, 178, 36, { color: '#241810' }); c.strokeStyle = '#24605a'; c.lineWidth = 6; for (let r = 0; r < 2; r++) { c.beginPath(); for (let i = -80; i <= 80; i += 4) c.lineTo(i, 116 + r * 16 + Math.sin(i * 0.14) * 6); c.stroke(); }
  }) })); face.position.z = 0.0125; root.add(face);
  const wheel = new THREE.Group(); root.add(wheel);
  const k = new Kit(), R = 0.36;
  k.add(m.brass, torus(R, 0.019, 90, 14), { at: [0, 0, 0.055] }); k.add(m.brass, torus(0.215, 0.011, 70, 10), { at: [0, 0, 0.045] });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a); k.add(i ? m.brass : m.copper, limbs([c * 0.21, s * 0.21, 0.045], [c * R, s * R, 0.055], 0.0115)); const h = lathe(prof([[0, 0], [0.013, 0], [0.012, 0.012], [0.019, 0.04], [0.016, 0.075], [0.02, 0.09], [0.012, 0.102], [0, 0.104]]), 16); k.add(i ? m.mahogany : m.plain(0x8a1c14, 0.4), h, { at: [c * (R + 0.012), s * (R + 0.012), 0.055], rot: [0, 0, a - Math.PI / 2] }); }
  // the hand of the dial is part of the wheel
  k.add(m.plain(0x8a1c14, 0.4), limbs([0, 0, 0.022], [0, 0.128, 0.022], 0.007, 0.003), {}); k.add(m.brass, cyl(0.026, 0.02, 28), { at: [0, 0, 0.024], rot: [Math.PI / 2, 0, 0] }); k.add(m.brass, limbs([0, 0.128, 0.022], [0, 0.21, 0.044], 0.004)); wheel.add(k.build());
  const all = new THREE.Group(); all.add(post, root);
  return { root: all, tilt: root, wheel };
}

