/** The rest of the room: the stand with the ledger, the tube, seven clocks, a chair, a plan, a hook, a jar. */
import * as THREE from 'three';
import { quotes } from '../../core/quotes.ts';
import { canvasTexture, card, FELL, paperGround, TYPE, write } from '../../gfx/draw.ts';
import { ball, box, cyl, frame, Kit, limbs, shape, slab, strip, torus, tube, type P2 } from '../../gfx/geo.ts';
import type { Mats } from '../../gfx/mats.ts';
import { curioModel } from '../../room/cabinet.ts';
import { CHAIR, CLOCKS, DOOR, L, LECTERN, TUBE, W } from './plan.ts';

export const SLOPE = 0.5, BOOK: [number, number] = [0.56, 0.36];
function lectern(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...LECTERN); g.rotation.y = -Math.PI / 2 - 0.35;
  k.lathe(m.mahogany, [[0, 0], [0.24, 0], [0.24, 0.04], [0.2, 0.06], [0.1, 0.09], [0.055, 0.14], [0.05, 0.3], [0.075, 0.36], [0.05, 0.42], [0.042, 0.8], [0.07, 0.9], [0.09, 0.96], [0, 0.96]], [0, 0, 0], { seg: 40 });
  const book = new THREE.Group(); book.position.set(0, 1.06, 0); book.rotation.x = -Math.PI / 2 + SLOPE; g.add(book);
  const b = new Kit(); b.box(m.mahogany, [0.72, 0.5, 0.03], [0, 0, -0.03], { grain: 'x', bevel: 0.008 }); b.box(m.mahogany, [0.72, 0.035, 0.05], [0, -0.235, 0.0], { grain: 'x', bevel: 0.01 }); b.box(m.leather, [BOOK[0] + 0.03, BOOK[1] + 0.03, 0.012], [0, 0.0, -0.008], { bevel: 0.004 });
  for (const s of [-1, 1]) b.box(m.pages, [BOOK[0] / 2 - 0.004, BOOK[1], 0.02], [s * BOOK[0] / 4, 0, 0.006], { bevel: 0.003 }); b.box(m.velvet, [0.01, BOOK[1] + 0.08, 0.002], [0.01, -0.03, 0.018], { bevel: 0 }); book.add(b.build());
  const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 900; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const pages = new THREE.Mesh(new THREE.PlaneGeometry(...BOOK), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); pages.position.z = 0.0175; pages.receiveShadow = true; book.add(pages);
  /** `lift` = how much of the blot has gone; the rows are what you wrote yourself */
  const write_ = (rows: [string, string][], lift: number, worth: string, sign: string) => {
    const x = cv.getContext('2d')!, w = cv.width, h = cv.height; paperGround(x, w, h, '#e9ddbf', '#cbb487'); const sh = x.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0); sh.addColorStop(0, 'rgba(50,30,10,0)'); sh.addColorStop(0.5, 'rgba(50,30,10,.6)'); sh.addColorStop(1, 'rgba(50,30,10,0)'); x.fillStyle = sh; x.fillRect(w / 2 - 90, 0, 180, h);
    write(x, ['The Ledger'], w / 4, 60, 58, {}); x.textBaseline = 'middle';
    x.strokeStyle = 'rgba(120,60,40,.35)'; x.lineWidth = 2; for (const o of [0, w / 2]) for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(o + 50, 150 + i * 60); x.lineTo(o + w / 2 - 50, 150 + i * 60); x.stroke(); }
    const ink = '#1d1a3a'; x.fillStyle = ink;
    x.save(); x.beginPath(); x.rect(50, 88, 600, 120); x.clip(); x.globalAlpha = lift; x.textAlign = 'left'; x.font = `40px ${FELL}, serif`; x.fillText('Lot 1', 60, 128); x.font = `italic 40px ${FELL}, serif`; x.fillText('The Appraiser.', 170, 128); x.font = `italic 29px ${FELL}, serif`; x.fillText('One of one. Made by O. Vane, who could not be prouder.', 60, 180, 590); x.restore();
    if (lift < 1) { x.globalAlpha = 1 - lift; x.fillStyle = '#120d10'; const q = 1 + lift * 0.25; x.beginPath(); x.ellipse(330, 128, 210 * q, 36 * q, 0.02, 0, 7); x.fill(); for (const [a, b, r] of [[96, 110, 26], [560, 150, 24], [600, 96, 11], [70, 170, 9], [420, 180, 10], [250, 86, 15]]) { x.beginPath(); x.arc(a, b, r * q, 0, 7); x.fill(); } x.globalAlpha = 1; }
    x.fillStyle = ink; if (worth) { x.textAlign = 'right'; x.font = `italic 40px ${FELL}, serif`; x.fillText(worth, w / 2 - 60, 240); }
    rows.slice(0, 19).forEach(([a, b], i) => { const o = i < 8 ? 0 : w / 2, y = i < 8 ? 308 + i * 60 : 128 + (i - 8) * 60; x.font = `italic 31px ${FELL}, serif`; x.textAlign = 'left'; x.fillText(quotes(a), o + 60, y, 330); x.textAlign = 'right'; x.fillText(quotes(b), o + w / 2 - 56, y, 230); });
    if (sign) { x.save(); x.translate(w * 0.62, h - 200); x.scale(1.4, 1.4); x.lineWidth = 3; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = ink; x.stroke(new Path2D(sign)); x.restore(); }
    t.needsUpdate = true;
  };
  g.add(k.build());
  return { g, book, write: write_ };
}
/** the tube with its basket, a can for letters, and room for a bottle */
function post(m: Mats) {
  const g = new THREE.Group(), k = new Kit(); g.position.set(...TUBE); g.rotation.y = Math.PI / 2;
  k.add(m.brass, cyl(0.055, 1.8, 28), { at: [0, 1.24, 0.07] }); for (const y of [0.36, 1.0, 1.7]) k.add(m.brass, torus(0.057, 0.008, 34, 8), { at: [0, y, 0.07], rot: [Math.PI / 2, 0, 0] }); k.add(m.brass, torus(0.16, 0.055, 30, 14, Math.PI / 2), { at: [0, 2.14, -0.09], rot: [0, -Math.PI / 2, 0] });
  k.lathe(m.brass, [[0.05, 0], [0.075, -0.05], [0.082, -0.055], [0.084, -0.05], [0.06, 0.01]].reverse() as P2[], [0, 0.34, 0.07]);
  k.box(m.walnut, [0.36, 0.022, 0.24], [0, -0.13, 0.12]); for (const x of [-0.14, 0.14]) k.box(m.walnut, [0.03, 0.14, 0.16], [x, -0.2, 0.08]);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.add(m.oldbrass, limbs([Math.cos(a) * 0.1, -0.117, 0.12 + Math.sin(a) * 0.07], [Math.cos(a) * 0.14, -0.02, 0.12 + Math.sin(a) * 0.1], 0.0018, 0.0018, 5)); } for (const [y, s] of [[-0.02, 1], [-0.07, 0.86]]) k.add(m.oldbrass, torus(0.14 * s, 0.003, 44, 6), { at: [0, y, 0.12], rot: [Math.PI / 2, 0, 0], scale: [1, 0.72, 1] });
  g.add(k.build());
  const can = new THREE.Group(), c = new Kit(); c.add(m.copper, cyl(0.03, 0.15, 24), { rot: [0, 0, Math.PI / 2] }); for (const x of [-0.07, 0.07]) c.add(m.leather, cyl(0.034, 0.018, 24), { at: [x, 0, 0], rot: [0, 0, Math.PI / 2] }); can.add(c.build());
  const l = card(canvasTexture(160, 60, (x, a, b) => { paperGround(x, a, b); x.font = `26px ${TYPE}`; x.fillStyle = '#2a1c10'; x.textAlign = 'center'; x.fillText('THE APPRAISER', a / 2, 38, 146); }), 0.08, 0.03); l.position.set(0, 0.005, 0.0312); can.add(l); can.position.set(-0.02, -0.075, 0.12); can.rotation.set(-0.35, 0.3, 0.12); g.add(can);
  const breath = new THREE.Group(); breath.add(curioModel(m, 'breath')); breath.position.set(0.05, -0.115, 0.15); breath.scale.setScalar(1.1); g.add(breath);
  return { g, can, breath };
}
export function buildFurniture(m: Mats) {
  const root = new THREE.Group(), k = new Kit(), book = lectern(m), mail = post(m); root.add(book.g, mail.g);
  // seven clocks on a shelf, all stopped at ten past four
  k.in(CLOCKS, [0, Math.PI, 0], () => {
    k.box(m.oak, [1.6, 0.035, 0.2], [0, -0.02, 0.1], { grain: 'x', bevel: 0.008 }); for (const s of [-0.6, 0.6]) k.add(m.iron, tube([[s, -0.04, 0.17], [s, -0.12, 0.09], [s, -0.22, 0.01]], 0.007, 16, 7));
    for (let i = 0; i < 7; i++) { const x = -0.66 + i * 0.22, h = [0.2, 0.26, 0.17, 0.3, 0.19, 0.24, 0.16][i], w = 0.13 + (i % 3) * 0.014, mat = [m.walnut, m.mahogany, m.brass, m.ebony, m.oak, m.walnut, m.brass][i]; if (i % 3 === 2) k.add(mat, cyl(w / 2, 0.08, 36), { at: [x, w / 2 + 0.012, 0.1], rot: [Math.PI / 2, 0, 0] }); else { k.box(mat, [w, h, 0.09], [x, h / 2, 0.1], { bevel: 0.012 }); k.box(mat, [w + 0.024, 0.018, 0.11], [x, 0.009, 0.1], { bevel: 0.005 }); } }
  });
  for (let i = 0; i < 7; i++) {
    const x = -0.66 + i * 0.22, h = [0.2, 0.26, 0.17, 0.3, 0.19, 0.24, 0.16][i], w = 0.13 + (i % 3) * 0.014, y = i % 3 === 2 ? w / 2 + 0.012 : h - w / 2 + 0.005;
    const f = card(canvasTexture(200, 200, (c, a) => { c.fillStyle = '#e9e0c6'; c.fillRect(0, 0, a, a); c.translate(a / 2, a / 2); c.strokeStyle = '#1c1a18'; c.lineCap = 'round'; for (let q = 0; q < 12; q++) { c.lineWidth = 5; c.beginPath(); c.moveTo(Math.sin(q * 0.5236) * 78, -Math.cos(q * 0.5236) * 78); c.lineTo(Math.sin(q * 0.5236) * 90, -Math.cos(q * 0.5236) * 90); c.stroke(); } for (const [an, l, wd] of [[(250 / 720) * Math.PI * 2, 44, 9], [Math.PI / 3, 70, 5]]) { c.lineWidth = wd; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(an) * l, -Math.cos(an) * l); c.stroke(); } }), w * 0.82, w * 0.82, { rough: 0.4 });
    f.geometry.dispose(); f.geometry = new THREE.CircleGeometry(w * 0.4, 36); f.position.set(CLOCKS[0] - x, CLOCKS[1] + y, CLOCKS[2] - 0.147); f.rotation.y = Math.PI; root.add(f);
    const y2 = card(canvasTexture(180, 60, (c, a, b) => { paperGround(c, a, b, '#e2d3ae', '#c0a470'); write(c, [['the first', 'the second', 'the third', 'the fourth', 'the fifth', 'the sixth', 'tonight'][i]], a / 2, b / 2, 34, { italic: true, max: a - 14 }); }), 0.1, 0.033); y2.position.set(CLOCKS[0] - x, CLOCKS[1] - 0.022, CLOCKS[2] - 0.203); y2.rotation.y = Math.PI; root.add(y2);
  }
  // the plan of something the size of a person
  const plan = card(canvasTexture(700, 960, (c, a, b) => {
    c.fillStyle = '#1d3a5c'; c.fillRect(0, 0, a, b); c.strokeStyle = 'rgba(190,215,235,.16)'; c.lineWidth = 1; for (let i = 0; i < a; i += 35) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, b); c.stroke(); } for (let i = 0; i < b; i += 35) { c.beginPath(); c.moveTo(0, i); c.lineTo(a, i); c.stroke(); }
    c.strokeStyle = c.fillStyle = '#d5e4ee'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.translate(a / 2, 0); c.beginPath(); c.ellipse(0, 150, 52, 66, 0, 0, 7); c.stroke(); c.strokeRect(-20, 214, 40, 30);
    c.beginPath(); c.moveTo(-108, 262); c.quadraticCurveTo(0, 232, 108, 262); c.lineTo(84, 470); c.lineTo(66, 540); c.lineTo(-66, 540); c.lineTo(-84, 470); c.closePath(); c.stroke();
    for (const s of [-1, 1]) { for (const [x0, y0, x1, y1] of [[104, 280, 142, 420], [142, 420, 150, 560], [40, 548, 46, 712], [46, 712, 44, 868]]) { c.beginPath(); c.moveTo(s * x0, y0); c.lineTo(s * x1, y1); c.stroke(); c.beginPath(); c.arc(s * x0, y0, 13, 0, 7); c.stroke(); } c.beginPath(); c.arc(s * 142, 420, 13, 0, 7); c.stroke(); for (let q = 0; q < 4; q++) { c.beginPath(); c.moveTo(s * (140 + q * 7), 568); c.lineTo(s * (138 + q * 9), 606); c.stroke(); } c.beginPath(); c.moveTo(s * 44, 868); c.lineTo(s * 84, 880); c.stroke(); }
    c.beginPath(); c.arc(0, 330, 42, 0, 7); c.stroke(); c.strokeRect(-11, 319, 22, 22); c.setLineDash([6, 8]); c.beginPath(); c.moveTo(42, 330); c.lineTo(210, 300); c.moveTo(166, 590); c.lineTo(230, 640); c.stroke(); c.setLineDash([]);
    const n = (t: string, x: number, y: number, s = 26) => { c.save(); c.font = `italic ${s}px ${FELL}, serif`; c.textAlign = 'center'; c.fillText(t, x, y); c.restore(); }; n('No. 1', -236, 80, 44); n('one key only', 246, 288); n('must be able', 262, 672); n('to hold a pen', 262, 702); n('knees: see jar', -236, 720); n('O. V.', 250, 920, 36);
  }), 0.5, 0.686, { rough: 0.95 }); plan.position.set(0.12, 1.62, L - 0.012); plan.rotation.y = Math.PI; root.add(plan); plan.position.x = 0.05; plan.position.y = 1.5;
  for (const [x, y] of [[-0.23, 0.33], [0.23, 0.33], [-0.23, -0.33], [0.23, -0.33]]) k.add(m.brass, cyl(0.007, 0.01, 12), { at: [plan.position.x + x, plan.position.y + y, L - 0.018], rot: [Math.PI / 2, 0, 0] });
  // a hook with a number by the door
  k.in([DOOR.x - DOOR.w / 2 - 0.34, 1.5, L], [0, Math.PI, 0], () => { k.box(m.oak, [0.2, 0.26, 0.02], [0, 0, 0.01], { bevel: 0.006 }); k.add(m.brass, tube([[0, 0.02, 0.02], [0, 0.0, 0.07], [0, 0.035, 0.1], [0, 0.06, 0.1]], 0.007, 24, 8)); k.add(m.brass, ball(0.011, 14), { at: [0, 0.066, 0.1] }); });
  const no = card(canvasTexture(160, 160, (c, a) => { c.fillStyle = '#ece2c8'; c.fillRect(0, 0, a, a); write(c, ['1'], a / 2, a / 2 + 6, 130, {}); }), 0.066, 0.066, { rough: 0.3 }); no.geometry.dispose(); no.geometry = new THREE.CircleGeometry(0.033, 30); no.position.set(DOOR.x - DOOR.w / 2 - 0.34, 1.575, L - 0.0215); no.rotation.y = Math.PI; root.add(no);
  // her chair, with a shawl over the back
  k.in(CHAIR, [0, -Math.PI / 2 - 0.35, 0], () => {
    k.box(m.oak, [0.44, 0.03, 0.42], [0, 0.45, 0], { grain: 'x', bevel: 0.01 }); for (const x of [-0.19, 0.19]) { k.add(m.oak, limbs([x, 0, 0.18], [x * 0.95, 0.44, 0.17], 0.016)); k.add(m.oak, limbs([x, 0, -0.2], [x * 0.95, 0.96, -0.24], 0.017)); k.add(m.oak, limbs([x, 0.18, 0.18], [x, 0.18, -0.2], 0.01)); }
    for (const y of [0.62, 0.76, 0.9]) k.box(m.oak, [0.37, 0.06, 0.016], [0, y, -0.225], { grain: 'x', bevel: 0.006 });
    const wool = m.plain(0x6a2a34, 1), drape: P2[] = [[-0.23, 0.99], [0.23, 0.99], [0.25, 0.6], [0.17, 0.52], [0.09, 0.57], [0, 0.44], [-0.1, 0.55], [-0.19, 0.5], [-0.25, 0.62]]; k.add(wool, slab(shape(drape), 0.012, 0.005), { at: [0, 0, -0.205] }); k.add(wool, slab(shape(drape.map(([x, y]) => [x, y + 0.1])), 0.012, 0.005), { at: [0, -0.1, -0.262] }); k.box(wool, [0.46, 0.02, 0.08], [0, 0.985, -0.232], { bevel: 0.009 }); for (let i = 0; i < 16; i++) k.add(wool, limbs([-0.2 + i * 0.026, 0.56 - 0.03 * Math.sin(i * 1.3), -0.198], [-0.2 + i * 0.026, 0.45, -0.196], 0.0025, 0.0025, 4));
  });
  // a rug, a low shelf with a jar on it, rolls of paper
  k.box(m.oak, [0.7, 0.03, 0.24], [W - 0.13, 0.86, -0.0 + 1.9], { bevel: 0.008, grain: 'x', rot: [0, Math.PI / 2, 0] }); for (const z of [1.65, 2.15]) k.box(m.iron, [0.22, 0.02, 0.02], [W - 0.12, 0.835, z]);
  k.lathe(m.glass, [[0, 0], [0.055, 0], [0.06, 0.008], [0.06, 0.12], [0.045, 0.14], [0.045, 0.155]], [W - 0.13, 0.877, 1.86], { seg: 34, cast: false }); k.add(m.oak, cyl(0.045, 0.03, 24), { at: [W - 0.13, 1.036, 1.86] });
  for (let i = 0; i < 9; i++) k.add(m.steel, tube(Array.from({ length: 26 }, (_, q) => [Math.cos(q * 0.9) * 0.011, q * 0.0018, Math.sin(q * 0.9) * 0.011] as [number, number, number]), 0.0014, 90, 5), { at: [W - 0.13 + Math.cos(i * 2.2) * 0.03, 0.885 + (i % 3) * 0.033, 1.86 + Math.sin(i * 2.2) * 0.03], rot: [i * 0.7, i, 0.6] });
  for (let i = 0; i < 4; i++) k.add(m.paper, cyl(0.022, 0.42, 16), { at: [W - 0.2 + (i % 2) * 0.05, 0.9 + Math.floor(i / 2) * 0.042, 2.12 + (i % 2) * 0.004], rot: [Math.PI / 2, 0, 0.06 * i] });
  const jar = card(canvasTexture(300, 160, (c, a, b) => { paperGround(c, a, b); write(c, ['Spares,', 'for knees'], a / 2, b / 2, 56, { italic: true }); }), 0.075, 0.04); jar.position.set(W - 0.192, 0.94, 1.86); jar.rotation.y = -Math.PI / 2; root.add(jar);
  void box; void frame; void strip;
  root.add(k.build());
  return { root, book, mail };
}
