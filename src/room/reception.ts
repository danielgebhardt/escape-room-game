/** The Receptionist: a walnut cabinet with a face printed on three drums, a lid full of gears, and a drawer for people who have waited. */
import * as THREE from 'three';
import { canvasTexture, card, FELL, paperGround, write } from '../gfx/draw.ts';
import { ball, box, cyl, frame, gear, Kit, piece, slab, torus, type P2 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { COLS, GEARS, PEGS, ROWS } from '../puzzles/gears.ts';
import { RECEPTION } from './plan.ts';

export const PITCH = 0.027;
export const PLATE = { w: 0.5, h: 0.3, y: 0.83, z: 0.215 };
export const DRUM = { r: 0.112, h: 0.076, y: 1.258 };
/** where each gear lies in the lid, from its lower left corner, in metres */
export const TRAY: P2[] = [[0.08, 0.055], [0.435, 0.06], [0.25, 0.232], [0.2, 0.085], [0.095, 0.205], [0.405, 0.205], [0.325, 0.075]];
/** a peg's place on the plate, from the plate's middle */
export const pegXY = (i: number): P2 => [(PEGS[i].x - (COLS - 1) / 2) * PITCH, (PEGS[i].y - (ROWS - 1) / 2) * PITCH];

/** Four moods of one face, side by side; each drum shows a third of the height. */
function faces(): THREE.Texture {
  return canvasTexture(2048, 1024, (x) => {
    paperGround(x, 2048, 1024, '#eadcb8', '#d2ba88');
    const ink = '#22150c';
    for (let f = 0; f < 4; f++) {
      x.save(); x.translate(f * 512 + 256, 0);
      x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = 'round'; x.lineJoin = 'round';
      const line = (w: number, ...p: number[]) => { x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.stroke(); };
      // skin
      x.fillStyle = '#f0dcb8'; x.beginPath(); x.moveTo(-168, 330); x.bezierCurveTo(-190, 640, -120, 850, 0, 868); x.bezierCurveTo(120, 850, 190, 640, 168, 330); x.bezierCurveTo(150, 130, -150, 130, -168, 330); x.fill();
      x.strokeStyle = ink; x.lineWidth = 7; x.stroke();
      // hatching down the right side of the face
      for (let i = 0; i < 34; i++) { const y = 380 + i * 13, w = 168 - Math.max(0, y - 560) * 0.32; line(2.4, w - 8, y, w - 30, y + 8, w - 46 - (i % 3) * 8, y + 20); }
      // hair, piled up, and a pencil in it
      x.fillStyle = '#5a2a16'; x.beginPath(); x.moveTo(-186, 420); x.bezierCurveTo(-240, 200, -160, 84, -50, 96); x.bezierCurveTo(-90, 10, 90, 6, 56, 96); x.bezierCurveTo(170, 84, 240, 200, 186, 420); x.bezierCurveTo(170, 300, 120, 228, 0, 226); x.bezierCurveTo(-120, 228, -170, 300, -186, 420); x.fill(); x.stroke();
      for (let i = -9; i <= 9; i++) line(3, i * 9, 100, i * 17, 150, i * 19, 222 + Math.abs(i) * 7);
      for (let i = -3; i <= 3; i++) line(3, i * 13, 34, i * 20, 60, i * 14, 94);
      x.save(); x.translate(20, 70); x.rotate(-0.5); x.fillStyle = '#c89a34'; x.fillRect(-120, -7, 240, 14); x.lineWidth = 4; x.strokeRect(-120, -7, 240, 14); x.fillStyle = ink; x.beginPath(); x.moveTo(120, -7); x.lineTo(146, 0); x.lineTo(120, 7); x.fill(); x.restore();
      // brows and eyes: bored, asleep, outraged, pleased
      for (const s of [-1, 1]) {
        const ex = s * 78, ey = 344;
        if (f === 0) { line(9, ex - 40, 290, ex, 280, ex + 40, 290); x.fillStyle = '#fff6e0'; x.beginPath(); x.ellipse(ex, ey, 40, 22, 0, 0, 7); x.fill(); x.lineWidth = 5; x.stroke(); x.fillStyle = '#4a6a4a'; x.beginPath(); x.arc(ex + 12, ey + 2, 15, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.arc(ex + 12, ey + 2, 7, 0, 7); x.fill(); x.fillStyle = '#e2c49c'; x.beginPath(); x.ellipse(ex, ey - 6, 43, 22, 0, Math.PI, 0); x.fill(); line(8, ex - 43, ey - 4, ex, ey - 8, ex + 43, ey - 4); }
        if (f === 1) { line(8, ex - 40, 300, ex, 284, ex + 40, 300); line(9, ex - 40, ey, ex, ey + 28, ex + 40, ey); for (let i = -2; i <= 2; i++) line(4, ex + i * 15, ey + 14, ex + i * 17, ey + 22, ex + i * 19, ey + 30); }
        if (f === 2) { line(13, ex - s * 52, 322, ex, 292, ex + s * 44, 262); x.fillStyle = '#fff6e0'; x.beginPath(); x.ellipse(ex, ey, 42, 34, 0, 0, 7); x.fill(); x.lineWidth = 7; x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(ex, ey, 9, 0, 7); x.fill(); for (let i = 0; i < 6; i++) line(2, ex + Math.cos(i) * 40, ey + Math.sin(i) * 30, ex + Math.cos(i) * 24, ey + Math.sin(i) * 20, ex + Math.cos(i) * 16, ey + Math.sin(i) * 14); }
        if (f === 3) { line(9, ex - 42, 288, ex, 256, ex + 42, 288); x.fillStyle = '#fff6e0'; x.beginPath(); x.moveTo(ex - 42, ey + 8); x.quadraticCurveTo(ex, ey - 46, ex + 42, ey + 8); x.quadraticCurveTo(ex, ey - 4, ex - 42, ey + 8); x.fill(); x.lineWidth = 8; x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(ex, ey - 12, 9, 0, 7); x.fill(); line(3, ex + s * 48, ey, ex + s * 60, ey - 4, ex + s * 66, ey - 14); line(3, ex + s * 48, ey + 8, ex + s * 62, ey + 8, ex + s * 70, ey + 2); }
      }
      // nose, spectacles low upon it, cheeks
      const n = [0, 6, 0, 0][f];
      line(6, -8, 400, -26, 500, -34 + n, 540); line(6, -34 + n, 540, -30, 572, 0, 566, 26, 572, 30 + n, 540);
      x.lineWidth = 7; x.strokeStyle = '#8a6420';
      if (f !== 2) { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 74, 470, 52, 34, 0, 0, 7); x.stroke(); x.fillStyle = 'rgba(220,235,235,.35)'; x.fill(); } line(7, -24, 462, 0, 446, 24, 462); } else { x.save(); x.rotate(0.12); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 74 + 50, 440, 52, 34, 0, 0, 7); x.stroke(); } x.restore(); }
      x.strokeStyle = ink;
      if (f === 3) for (const s of [-1, 1]) { x.fillStyle = 'rgba(200,80,60,.35)'; x.beginPath(); x.arc(s * 104, 590, 34, 0, 7); x.fill(); line(4, s * 58, 560, s * 84, 600, s * 72, 650); }
      if (f === 2) for (const s of [-1, 1]) { x.fillStyle = 'rgba(200,60,40,.45)'; x.beginPath(); x.arc(s * 108, 580, 42, 0, 7); x.fill(); }
      // mouth
      x.fillStyle = '#9a3426';
      if (f === 0) { line(9, -52, 740, 0, 732, 52, 742); line(4, -22, 768, 0, 774, 22, 768); }
      if (f === 1) { x.beginPath(); x.ellipse(6, 744, 22, 17, 0, 0, 7); x.fill(); x.lineWidth = 6; x.stroke(); line(4, 30, 760, 42, 790, 34, 812); }
      if (f === 2) { x.beginPath(); x.moveTo(-66, 778); x.quadraticCurveTo(0, 676, 66, 778); x.quadraticCurveTo(0, 800, -66, 778); x.fill(); x.lineWidth = 8; x.stroke(); x.fillStyle = '#f6ecd0'; x.fillRect(-34, 728, 68, 16); }
      if (f === 3) { x.beginPath(); x.moveTo(-74, 712); x.quadraticCurveTo(0, 812, 74, 712); x.quadraticCurveTo(0, 744, -74, 712); x.fill(); x.lineWidth = 8; x.stroke(); }
      // collar with a cameo
      x.fillStyle = '#24323a'; x.beginPath(); x.moveTo(-256, 1024); x.lineTo(-256, 960); x.quadraticCurveTo(-110, 910, -88, 848); x.lineTo(88, 848); x.quadraticCurveTo(110, 910, 256, 960); x.lineTo(256, 1024); x.fill(); x.lineWidth = 6; x.stroke();
      x.fillStyle = '#f0e6cc'; for (let i = -4; i <= 4; i++) { x.beginPath(); x.arc(i * 21, 862, 14, 0, 7); x.fill(); x.lineWidth = 3; x.stroke(); }
      x.fillStyle = '#c08a5a'; x.beginPath(); x.ellipse(0, 930, 30, 38, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#f0e6cc'; x.beginPath(); x.ellipse(0, 930, 13, 22, 0, 0, 7); x.fill();
      x.restore();
    }
  });
}

export const signs = {
  serving: (n: string) => canvasTexture(192, 160, (x, w, h) => { x.fillStyle = '#f2e6c6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, h / 2 - 2, w, 4); write(x, [n], w / 2, h / 2 + 8, 150, { color: '#1c120a' }); }),
  label: (l: string[], w = 512, h = 128, size = 44, bg = '#b08a44', ink = '#24160a') => canvasTexture(w, h, (x) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg); g.addColorStop(1, '#8a6a30'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = ink; x.lineWidth = 3; x.strokeRect(6, 6, w - 12, h - 12); write(x, l, w / 2, h / 2 + 3, size, { color: ink, max: w - 36 }); }),
};

export function buildReception(m: Mats) {
  const root = new THREE.Group();
  root.position.set(...RECEPTION);
  root.rotation.y = 0.34; // looks towards the front door
  const k = new Kit();
  // pedestal
  k.box(m.walnut, [0.74, 0.07, 0.58], [0, 0.035, 0], { bevel: 0.012 });
  k.box(m.walnut, [0.7, 0.035, 0.54], [0, 0.085, 0], { bevel: 0.012 });
  k.box(m.walnut, [0.62, 0.55, 0.36], [0, 0.375, -0.04]);
  for (const s of [-1, 1]) {
    for (const z of [-0.235, 0.14]) k.lathe(m.mahogany, [[0.03, 0.1], [0.032, 0.115], [0.022, 0.13], [0.026, 0.3], [0.024, 0.5], [0.018, 0.56], [0.03, 0.585], [0.032, 0.6], [0.028, 0.62]], [s * 0.305, 0, z], { seg: 22 });
    k.add(m.walnut, frame(0.22, 0.38, [[0, 0.002], [0.006, 0.012], [0.018, 0.013], [0.024, 0.004], [0.028, 0]]), { at: [s * 0.31, 0.36, -0.05], rot: [0, s * Math.PI / 2, 0] });
  }
  k.box(m.walnut, [0.72, 0.04, 0.46], [0, 0.64, -0.04], { bevel: 0.012 });
  k.add(m.brass, frame(0.66, 0.41, [[0, 0], [0.002, 0.004], [0.008, 0.004], [0.01, 0]]), { at: [0, 0.661, -0.035], rot: [-Math.PI / 2, 0, 0], cast: false });
  // the body, with an opening for the plate and one for the face
  const bw = 0.6, y0 = 0.66, y1 = 1.44, bz = -0.03, bd = 0.42;
  for (const s of [-1, 1]) k.box(m.walnut, [0.03, y1 - y0, bd], [s * (bw / 2 - 0.015), (y0 + y1) / 2, bz]);
  k.box(m.walnut, [bw, y1 - y0, 0.02], [0, (y0 + y1) / 2, bz - bd / 2 + 0.01]);
  k.box(m.walnut, [bw - 0.05, 0.024, 0.05], [0, y0 + 0.012, 0.155]);
  k.box(m.walnut, [bw, 0.1, 0.03], [0, 1.062, 0.167], { bevel: 0.004 }); // the strip with the number
  k.box(m.walnut, [bw, 0.07, 0.03], [0, y1 - 0.03, 0.167], { bevel: 0.004 });
  for (const s of [-1, 1]) { k.box(m.walnut, [0.17, 0.3, 0.03], [s * (bw / 2 - 0.085), DRUM.y, 0.167], { bevel: 0.004, grain: 'y' }); k.box(m.walnut, [0.045, 0.36, 0.03], [s * (bw / 2 - 0.0225), PLATE.y, 0.167], { bevel: 0.004, grain: 'y' }); }
  k.box(m.black, [bw - 0.06, 0.29, 0.01], [0, DRUM.y, -0.02], { bevel: 0 });
  k.add(m.brass, frame(0.255, DRUM.h * 3 + 0.006, [[0, -0.02], [0, 0.004], [0.004, 0.008], [0.012, 0.009], [0.018, 0.004], [0.02, 0]]), { at: [0, DRUM.y, 0.182] });
  // columns either side of the face
  for (const s of [-1, 1]) k.lathe(m.brass, [[0.017, 0], [0.017, 0.012], [0.011, 0.02], [0.011, 0.225], [0.017, 0.232], [0.017, 0.246]], [s * 0.215, DRUM.y - 0.123, 0.192], { seg: 20 });
  // top: a stepped cornice, a dome, a bell nobody has rung in years
  k.box(m.mahogany, [bw + 0.05, 0.03, bd + 0.06], [0, y1 + 0.015, bz], { bevel: 0.01 });
  k.box(m.mahogany, [bw - 0.02, 0.035, bd], [0, y1 + 0.045, bz], { bevel: 0.012 });
  k.lathe(m.oldbrass, [[0.17, 0], [0.17, 0.01], [0.155, 0.016], [0.15, 0.03], [0.13, 0.066], [0.09, 0.094], [0.04, 0.108], [0.02, 0.112], [0.016, 0.125], [0.024, 0.14], [0.012, 0.158], [0, 0.164]], [0, y1 + 0.062, bz], { seg: 56 });
  for (const s of [-1, 1]) k.lathe(m.brass, [[0, 0], [0.02, 0], [0.014, 0.012], [0.026, 0.035], [0.018, 0.055], [0.006, 0.068], [0, 0.082]], [s * 0.26, y1 + 0.03, bz + 0.17], { seg: 20 });
  k.box(m.black, [0.52, 0.32, 0.006], [0, PLATE.y, 0.12], { bevel: 0 });
  root.add(k.build());

  // the square shaft for the key, in a sunburst above the face
  const arbor = new THREE.Group();
  arbor.position.set(0, y1 - 0.029, 0.184);
  const ak = new Kit();
  for (let i = 0; i < 16; i++) ak.add(m.brass, slab((() => { const q = new THREE.Shape(); const l = i % 2 ? 0.03 : 0.04; q.moveTo(-0.0045, 0.014); q.lineTo(0, l); q.lineTo(0.0045, 0.014); q.closePath(); return q; })(), 0.003, 0.0006), { rot: [0, 0, (i / 16) * 6.283] });
  ak.lathe(m.brass, [[0, 0], [0.018, 0], [0.018, 0.004], [0.015, 0.006], [0.011, 0.004]], [0, 0, 0], { rot: [Math.PI / 2, 0, 0], seg: 30 });
  ak.box(m.steel, [0.0095, 0.0095, 0.02], [0, 0, 0.008], { bevel: 0.0008 });
  arbor.add(ak.build());
  root.add(arbor);

  // the plate with its pegs
  const plate = new THREE.Group();
  plate.position.set(0, PLATE.y, 0.135);
  const pk = new Kit();
  pk.box(m.oldbrass, [PLATE.w, PLATE.h, 0.01], [0, 0, 0], { bevel: 0.002 });
  for (const s of [-1, 1]) for (const t of [-1, 1]) pk.add(m.brass, cyl(0.006, 0.004, 16), { at: [s * 0.239, t * 0.139, 0.006], rot: [Math.PI / 2, 0, 0] });
  plate.add(pk.build());
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0042, 12), m.black, PEGS.length);
  const M = new THREE.Matrix4();
  PEGS.forEach((_, i) => { const [x, y] = pegXY(i); holes.setMatrixAt(i, M.makeTranslation(x, y, 0.0054)); });
  holes.userData.noRay = true;
  plate.add(holes);
  // the three shafts of the drums: a ring of brass and a little picture of which part of the face each one turns
  const icons = ['eyes', 'nose', 'mouth'];
  PEGS.forEach((p, i) => {
    if (p.drum === undefined) return;
    const [x, y] = pegXY(i);
    const t = canvasTexture(128, 128, (c) => {
      c.fillStyle = '#efe2c0'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#2a1a0c'; c.lineWidth = 6; c.stroke(); c.lineWidth = 7; c.lineCap = 'round';
      if (icons[p.drum!] === 'eyes') for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 27, 34, 17, 10, 0, 0, 7); c.stroke(); c.fillStyle = '#2a1a0c'; c.beginPath(); c.arc(64 + s * 27, 34, 5, 0, 7); c.fill(); }
      if (icons[p.drum!] === 'nose') { c.beginPath(); c.moveTo(66, 14); c.quadraticCurveTo(44, 44, 52, 46); c.quadraticCurveTo(66, 54, 80, 44); c.stroke(); }
      if (icons[p.drum!] === 'mouth') { c.beginPath(); c.moveTo(32, 26); c.quadraticCurveTo(64, 60, 96, 26); c.stroke(); }
    });
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.0122, 28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }));
    d.position.set(x, y, 0.0058); d.userData.noRay = true; plate.add(d);
    plate.add(piece(m.steel, cyl(0.0036, 0.022, 14), { at: [x, y, 0.014], rot: [Math.PI / 2, 0, 0] }));
  });
  root.add(plate);
  const spring = new THREE.Group();
  { const [x, y] = pegXY(PEGS.findIndex((p) => p.spring)); spring.position.set(x, y, 0.0085); spring.add(piece(m.steel, gear(12, PITCH, 0.009, { spokes: 0, hole: 0.002 }))); spring.add(piece(m.plain(0x8a1a18, 0.4), cyl(0.009, 0.004, 20), { at: [0, 0, 0.0105], rot: [Math.PI / 2, 0, 0] })); spring.add(piece(m.brass, box(0.014, 0.0025, 0.002, 0.0005), { at: [0, 0, 0.013] })); plate.add(spring); }

  // the lid, hinged at its foot, gears bedded in its inside
  const lid = new THREE.Group();
  lid.position.set(0, PLATE.y - PLATE.h / 2 - 0.006, 0.196);
  const lk = new Kit();
  lk.box(m.walnut, [PLATE.w + 0.004, PLATE.h + 0.022, 0.016], [0, (PLATE.h + 0.022) / 2, 0.012], { bevel: 0.004 });
  lk.add(m.walnut, frame(0.36, 0.18, [[0, 0.002], [0.006, 0.012], [0.018, 0.013], [0.024, 0.004], [0.028, 0]]), { at: [0, PLATE.h / 2 + 0.011, 0.02] });
  lk.box(m.velvet, [PLATE.w - 0.012, PLATE.h, 0.004], [0, PLATE.h / 2 + 0.01, 0.002], { bevel: 0 });
  for (const s of [-1, 1]) lk.add(m.brass, cyl(0.006, 0.07, 14), { at: [s * 0.17, 0, 0.006], rot: [0, 0, Math.PI / 2] });
  lid.add(lk.build());
  const bed = m.plain(0x17070a, 1);
  TRAY.forEach(([x, y], i) => { const g = piece(bed, gear(GEARS[i].r * 12, GEARS[i].r * PITCH + 0.0015, 0.0008, { spokes: 0, hole: 0.001 }), { cast: false }); g.position.set(-(x - PLATE.w / 2), y + 0.01, -0.0002); g.rotation.y = Math.PI; lid.add(g); });
  const lunch = card(signs.label(['Out to Lunch'], 512, 150, 60), 0.2, 0.058, { rough: 0.35, metal: 0.7 });
  lunch.position.set(0, PLATE.h / 2 + 0.011, 0.0215);
  lid.add(lunch);
  root.add(lid);

  // the gears: `plate` space when on a peg, `lid` space when at rest
  const mats = [m.brass, m.brass, m.copper, m.copper, m.steel, m.steel, m.copper];
  const gears = GEARS.map((g) => {
    const o = new THREE.Group();
    const spin = new THREE.Group();
    const r = g.r * PITCH;
    spin.add(piece(mats[g.id], gear(g.r * 12, r, 0.009, { spokes: g.r === 1 ? 0 : g.r === 2 ? 5 : 6, hole: 0.0036, hub: Math.max(0.009, r * 0.2) })));
    spin.add(piece(m.brass, torus(0.0062, 0.0014, 20, 6), { at: [0, 0, 0.0092] }));
    // one tooth is marked, so that you can count turns
    spin.add(piece(m.plain(0xb02a1c, 0.4), cyl(g.r === 1 ? 0.0026 : 0.0036, 0.0016, 14), { at: [0, r * (g.r === 1 ? 0.66 : 0.88), 0.0094], rot: [Math.PI / 2, 0, 0] }));
    o.add(spin);
    o.userData.spin = spin;
    return o;
  });

  // the face
  const tex = faces();
  const drums = [0, 1, 2].map((i) => {
    const g = new THREE.CylinderGeometry(DRUM.r, DRUM.r, DRUM.h - 0.002, 72, 1, true);
    const uv = g.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j), 1 - (i + 1 - uv.getY(j)) / 3);
    const d = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
    const o = new THREE.Group();
    o.position.set(0, DRUM.y + (1 - i) * DRUM.h, 0.055);
    // u = 0 is at +z; put the middle of the first face there
    d.rotation.y = -Math.PI / 4;
    d.receiveShadow = true;
    o.add(d);
    for (const s of [-1, 1]) o.add(piece(m.brass, cyl(DRUM.r + 0.0008, 0.0024, 72, DRUM.r + 0.0008, 0.0004), { at: [0, (s * DRUM.h) / 2 - s * 0.001, 0], cast: false }));
    root.add(o);
    return o;
  });
  // shutters over it
  const shutters = [-1, 1].map((s) => {
    const o = new THREE.Group();
    o.position.set(s * 0.128, DRUM.y, 0.196);
    const q = new Kit(), h = DRUM.h * 3 + 0.004;
    q.in([-s * 0.064, 0, 0], [0, 0, 0], () => { q.box(m.mahogany, [0.126, h, 0.008], [0, 0, 0], { bevel: 0.002, grain: 'y' }); for (let i = 0; i < 9; i++) q.box(m.mahogany, [0.096, 0.017, 0.004], [0, -h / 2 + 0.028 + i * 0.0215, 0.005], { rot: [0.5, 0, 0], bevel: 0.001 }); q.add(m.brass, ball(0.005, 12), { at: [-s * 0.052, 0, 0.009] }); });
    o.add(q.build()); root.add(o);
    return o;
  });

  // the strip: tickets, the number, the slot
  const strip = new THREE.Group();
  strip.position.set(0, 1.062, 0.183);
  const put = (t: THREE.Texture, w: number, h: number, x: number, y: number, z = 0.0012) => { const c = card(t, w, h, { rough: 0.4, metal: 0.55 }); c.position.set(x, y, z); strip.add(c); return c; };
  put(signs.label(['NOW SERVING'], 384, 64, 38), 0.11, 0.018, 0, 0.031);
  put(signs.label(['TAKE A NUMBER'], 384, 64, 38), 0.105, 0.0175, -0.2, 0.031);
  put(signs.label(['PRESENT NUMBER'], 384, 64, 38), 0.105, 0.0175, 0.2, 0.031);
  const number = card(signs.serving('0'), 0.05, 0.0417, { rough: 0.6 });
  number.position.set(0, -0.007, 0.0015);
  strip.add(number);
  const sk = new Kit();
  sk.add(m.brass, frame(0.05, 0.0417, [[0, 0], [0, 0.005], [0.003, 0.006], [0.007, 0.004], [0.008, 0]]), { at: [0, -0.007, 0], cast: false });
  for (const s of [-1, 1]) { sk.box(m.brass, [0.082, 0.03, 0.006], [s * 0.2, -0.008, 0.001], { bevel: 0.002 }); sk.box(m.black, [0.058, 0.0035, 0.002], [s * 0.2, -0.006, 0.0042], { bevel: 0 }); }
  strip.add(sk.build());
  const slot = new THREE.Group(); slot.position.set(0.2, -0.006, 0.004); strip.add(slot);
  const ticket = new THREE.Group();
  ticket.position.set(-0.2, -0.0065, 0.005);
  const tk = ticketModel();
  tk.rotation.x = Math.PI / 2 - 0.35; tk.position.z = 0.012;
  ticket.add(tk);
  strip.add(ticket);
  root.add(strip);

  // the drawer in the pedestal
  const drawer = new THREE.Group();
  drawer.position.set(0, 0.36, 0.142);
  const dk = new Kit();
  dk.box(m.walnut, [0.44, 0.17, 0.018], [0, 0, 0.008], { bevel: 0.004 });
  dk.add(m.walnut, frame(0.35, 0.08, [[0, 0.002], [0.006, 0.01], [0.016, 0.011], [0.022, 0.003], [0.026, 0]]), { at: [0, 0, 0.017] });
  dk.box(m.oak, [0.41, 0.008, 0.34], [0, -0.066, -0.17]); for (const s of [-1, 1]) dk.box(m.oak, [0.01, 0.13, 0.34], [s * 0.2, -0.005, -0.17]); dk.box(m.oak, [0.4, 0.13, 0.01], [0, -0.005, -0.335]);
  dk.box(m.velvet, [0.39, 0.02, 0.32], [0, -0.055, -0.17], { bevel: 0.004 });
  drawer.add(dk.build());
  const thanks = card(signs.label(['Thank you for waiting.'], 512, 110, 46), 0.2, 0.043, { rough: 0.35, metal: 0.7 });
  thanks.position.set(0, 0, 0.0185); drawer.add(thanks);
  const held = card(canvasTexture(512, 256, (x, w, h) => { paperGround(x, w, h, '#efe3c2', '#cdb684'); write(x, ['We have been', 'holding your place.'], w / 2, 104, 54, { max: w - 50 }); }), 0.17, 0.085);
  held.position.set(0.098, -0.036, -0.13); held.rotation.set(-1.25, 0, -0.12); drawer.add(held);
  root.add(drawer);
  root.updateMatrixWorld(true);
  return { root, lunch, arbor, plate, spring, lid, gears, drums, shutters, strip, number, ticket, slot, drawer };
}

export function ticketModel(): THREE.Mesh {
  const t = canvasTexture(384, 224, (x, w, h) => { paperGround(x, w, h, '#ecdfba', '#d0b884'); x.strokeStyle = '#7a1f18'; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24); write(x, ['ADMIT, IN DUE COURSE,'], w / 2, 48, 27, { color: '#3a1a10', font: FELL }); write(x, ['No. 1'], w / 2, 112, 84, { color: '#7a1f18' }); write(x, ['Please do not wind the staff.'], w / 2, 178, 24, { italic: true, color: '#3a1a10' }); });
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.0303, 0.0006), [0, 0, 0, 0, 1, 2].map((i) => new THREE.MeshStandardMaterial(i ? { map: t, roughness: 0.9 } : { color: 0xd8c8a0, roughness: 0.9 })));
  c.castShadow = true;
  return c;
}
