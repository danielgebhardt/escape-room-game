/** Everything that is written or drawn in ink in here: her three marks, both sides of the page, the first page of the ledger. */
import { canvasTexture, FELL, paperGround, write } from '../../gfx/draw.ts';
import { quotes } from '../../core/quotes.ts';
import { kept, N, STRIPS } from '../../puzzles/fold.ts';
import { SCHEDULE } from '../../puzzles/schedule.ts';
import { MARKS, pen, type Setting } from '../../puzzles/signer.ts';
import type { PlaceId } from '../../story/book.ts';
import { PAGE } from './plan.ts';

type Ctx = CanvasRenderingContext2D;
export const HAND = 'italic';
/** one line of the machine, from `a` to `b` of its way */
export function draw(x: Ctx, s: Setting, cx: number, cy: number, w: number, h: number, a = 0, b = 1) {
  const n = Math.ceil((b - a) * 720); if (n < 1) return;
  x.beginPath(); for (let i = 0; i <= n; i++) { const [u, v] = pen(s, a + ((b - a) * i) / n); x.lineTo(cx + (u * w) / 2, cy - (v * h) / 2); } x.stroke();
}
/** her whole signature in a box: O and V side by side, the knot under them */
export function monogram(x: Ctx, cx: number, cy: number, h: number, color: string, upto = 3) {
  x.save(); x.strokeStyle = color; x.lineWidth = Math.max(1.6, h * 0.03); x.lineCap = x.lineJoin = 'round'; const u = h * 0.5;
  if (upto > 0) draw(x, MARKS[0], cx - u * 0.6, cy - h * 0.2, u, u); if (upto > 1) draw(x, MARKS[1], cx + u * 0.6, cy - h * 0.2, u, u); if (upto > 2) draw(x, MARKS[2], cx, cy + h * 0.3, u * 2.1, h * 0.3);
  x.restore();
}

const S = 2600;
const pw = Math.round(PAGE.w * S), headH = Math.round(PAGE.head * S), lineH = Math.round(PAGE.line * S);
export const PAGEH = PAGE.head + PAGE.line * N;
/** the moth of the margin, whole: as wide as the margin and as high as the five kept lines */
function moth(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.round(pw * 0.23); c.height = lineH * 5; const x = c.getContext('2d')!, w = c.width, h = c.height;
  x.strokeStyle = x.fillStyle = '#5a1f18'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const s of [-1, 1]) {
    x.save(); x.translate(w / 2, 0); x.scale(s, 1);
    x.beginPath(); x.moveTo(6, h * 0.26); x.bezierCurveTo(20, h * 0.1, w * 0.4, h * 0.02, w * 0.46, h * 0.12); x.bezierCurveTo(w * 0.47, h * 0.34, w * 0.3, h * 0.52, 8, h * 0.54); x.stroke();
    x.beginPath(); x.moveTo(8, h * 0.54); x.bezierCurveTo(w * 0.26, h * 0.52, w * 0.4, h * 0.66, w * 0.34, h * 0.82); x.bezierCurveTo(w * 0.24, h * 0.96, w * 0.08, h * 0.8, 6, h * 0.66); x.stroke();
    x.beginPath(); x.ellipse(w * 0.28, h * 0.24, w * 0.075, h * 0.06, 0.4, 0, 7); x.stroke(); x.beginPath(); x.ellipse(w * 0.28, h * 0.24, w * 0.03, h * 0.026, 0.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(w * 0.21, h * 0.72, w * 0.045, h * 0.04, 0, 0, 7); x.fill();
    x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(9, h * (0.3 + i * 0.05)); x.quadraticCurveTo(w * 0.2, h * (0.3 + i * 0.05), w * (0.4 - i * 0.03), h * (0.17 + i * 0.1)); x.stroke(); }
    x.lineWidth = 4; x.beginPath(); x.moveTo(3, h * 0.2); x.quadraticCurveTo(w * 0.05, h * 0.08, w * 0.2, h * 0.015); x.stroke(); x.restore();
  }
  x.beginPath(); x.ellipse(w / 2, h * 0.47, w * 0.045, h * 0.28, 0, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2, h * 0.19, w * 0.045, 0, 7); x.fill();
  return c;
}
/** the piece of the moth that stands beside a line: a sixth of it beside each kept line, and beside the others only what runs on from there */
function beside(x: Ctx, mo: HTMLCanvasElement, i: number, mx: number, y: number) {
  const k = kept(i), above = STRIPS.slice(0, i).filter((_, n) => kept(n) >= 0).length;
  if (k >= 0) x.drawImage(mo, 0, k * lineH, mo.width, lineH, mx, y, mo.width, lineH); else x.drawImage(mo, 0, Math.min(Math.max(0, above * lineH - 1), mo.height - 1), mo.width, 1, mx, y, mo.width, lineH);
}
/** the margin line by line, for the page at reading size */
export function margins(): HTMLCanvasElement[] {
  const mo = moth(); return STRIPS.map((_, i) => { const c = document.createElement('canvas'); c.width = mo.width; c.height = lineH; beside(c.getContext('2d')!, mo, i, 0, 0); return c; });
}
/** the front: the firm's text, and a moth that has been pulled much too long */
export const front = () => canvasTexture(pw, headH + lineH * N, (x, w, h) => {
  paperGround(x, w, h, '#e2d3ae', '#b89c68');
  write(x, ['PETTIGREW & SLOANE'], w * 0.6, headH * 0.36, 46, {}); write(x, ['Contract, page nine of ten'], w * 0.6, headH * 0.74, 36, { italic: true });
  const mo = moth(), mx = w * 0.025;
  for (let i = 0; i < N; i++) {
    const y = headH + i * lineH;
    beside(x, mo, i, mx, y);
    x.font = `46px ${FELL}, serif`; x.fillStyle = '#2a1c10'; x.textAlign = 'left'; x.textBaseline = 'middle'; const t = quotes(STRIPS[i]), wide = x.measureText(t).width, room = w * 0.71; if (wide > room) x.font = `${Math.floor((46 * room) / wide)}px ${FELL}, serif`; x.fillText(t, w * 0.27, y + lineH / 2);
    const g = x.createLinearGradient(0, y - 7, 0, y + 7); g.addColorStop(0, 'rgba(70,45,15,0)'); g.addColorStop(0.45, 'rgba(70,45,15,.42)'); g.addColorStop(0.55, 'rgba(255,245,215,.5)'); g.addColorStop(1, 'rgba(255,245,215,0)'); x.fillStyle = g; x.fillRect(0, y - 7, w, 14);
  }
});
/** the small picture in front of a line of the schedule: which room it is about */
export function badge(x: Ctx, room: PlaceId, cx: number, cy: number, r: number, color = '#5a1f18') {
  x.save(); x.translate(cx, cy); x.scale(r / 20, r / 20); x.strokeStyle = x.fillStyle = color; x.lineWidth = 2.4; x.lineCap = x.lineJoin = 'round';
  x.beginPath(); x.arc(0, 0, 19, 0, 7); x.stroke(); x.beginPath();
  if (room === 'receiving') { x.arc(0, 4, 8, Math.PI, 0); x.moveTo(-11, 5); x.lineTo(11, 5); x.moveTo(0, -4); x.lineTo(0, -7); x.stroke(); }
  else if (room === 'hall') { x.arc(-4, 1, 5, Math.PI * 0.6, Math.PI * 1.6); x.arc(2, -3, 6, Math.PI * 1.1, Math.PI * 1.95); x.arc(8, 2, 4, Math.PI * 1.5, Math.PI * 0.5); x.closePath(); x.stroke(); for (const a of [-5, 1, 7]) { x.beginPath(); x.moveTo(a, 9); x.lineTo(a - 2, 13); x.stroke(); } }
  else if (room === 'kitchen') { x.arc(0, 1, 9, 0, Math.PI); x.closePath(); x.moveTo(-13, 1); x.lineTo(13, 1); x.moveTo(-3, -4); x.quadraticCurveTo(-6, -8, -3, -12); x.moveTo(4, -4); x.quadraticCurveTo(1, -8, 4, -12); x.stroke(); }
  else if (room === 'conservatory') { x.moveTo(0, 13); x.quadraticCurveTo(1, 0, 0, -4); x.moveTo(0, 3); x.quadraticCurveTo(10, 3, 11, -7); x.quadraticCurveTo(2, -7, 0, 3); x.moveTo(0, 0); x.quadraticCurveTo(-9, 0, -10, -9); x.quadraticCurveTo(-2, -9, 0, 0); x.stroke(); }
  else if (room === 'model') { x.moveTo(-10, 11); x.lineTo(-10, -2); x.lineTo(0, -11); x.lineTo(10, -2); x.lineTo(10, 11); x.closePath(); x.moveTo(-4, 11); x.lineTo(-4, 5); x.lineTo(0, 1); x.lineTo(4, 5); x.lineTo(4, 11); x.stroke(); }
  else { x.arc(0, 1, 12, Math.PI * 0.12, Math.PI * 0.88); x.moveTo(-9, 5); x.lineTo(-7, -5); x.lineTo(6, -5); x.lineTo(9, 5); x.moveTo(6, -5); x.quadraticCurveTo(8, -12, 12, -9); x.stroke(); }
  x.restore();
}
export const wrap = (x: Ctx, t: string, max: number) => { const l: string[] = []; let q = ''; for (const w of t.split(' ')) { const n = q ? `${q} ${w}` : w; if (x.measureText(n).width > max && q) { l.push(q); q = w; } else q = n; } l.push(q); return l; };
export const INTRO = 'Whatever the Appraiser enters in the ledger as being of no value shall remain with the house, and so shall all the rest of it, for the sake of these:';
/** the back: clause nine, with its schedule. `names` = what is written in, `dry` = what has dried. */
export function back(x: Ctx, w: number, h: number, names: (string | null)[], dry: boolean[]) {
  paperGround(x, w, h, '#e2d3ae', '#b89c68');
  write(x, ['CLAUSE NINE'], w / 2, 58, 60, {}); x.font = `italic 33px ${FELL}, serif`;
  const intro = wrap(x, INTRO, w - 120); intro.forEach((l, i) => write(x, [l], w / 2, 112 + i * 38, 33, { italic: true }));
  const y0 = 200, step = (h - 430) / (SCHEDULE.length + 1); x.textBaseline = 'middle';
  for (let i = 0; i <= SCHEDULE.length; i++) {
    const y = y0 + i * step, l = SCHEDULE[i];
    x.strokeStyle = 'rgba(60,35,15,.55)'; x.lineWidth = 2; x.setLineDash([3, 7]); x.beginPath(); x.moveTo(120, y + step * 0.86); x.lineTo(w - 50, y + step * 0.86); x.stroke(); x.setLineDash([]);
    if (!l) { x.fillStyle = '#1a120c'; x.beginPath(); x.ellipse(w * 0.45, y + step * 0.5, w * 0.27, step * 0.26, 0.02, 0, 7); x.fill(); for (const [a, b, r] of [[0.2, 0.3, 9], [0.76, 0.72, 13], [0.8, 0.34, 6], [0.13, 0.62, 6]]) { x.beginPath(); x.arc(w * a, y + step * b, r, 0, 7); x.fill(); } continue; }
    badge(x, l.room, 66, y + step * 0.5, 34); x.textAlign = 'left'; x.fillStyle = '#2a1c10'; x.font = `32px ${FELL}, serif`; wrap(x, l.text, w - 175).slice(0, 2).forEach((t, k) => x.fillText(quotes(t), 120, y + 20 + k * 33));
    const n = names[i]; if (n) { x.font = `italic 42px ${FELL}, serif`; x.fillStyle = dry[i] ? '#1d1a3a' : '#5a6a9a'; x.fillText(quotes(n), 150, y + step * 0.68, w - 210); }
  }
  const y = h - 150; write(x, ['Countersigned,'], w * 0.22, y - 40, 32, { italic: true }); write(x, ['O. Vane'], w * 0.22, y, 32, { italic: true }); x.strokeStyle = 'rgba(60,35,15,.6)'; x.lineWidth = 2; x.setLineDash([3, 7]); x.strokeRect(w * 0.36, y - 82, w * 0.3, 150); x.setLineDash([]);
  x.beginPath(); x.arc(w * 0.83, y - 14, 72, 0, 7); x.setLineDash([3, 7]); x.stroke(); x.setLineDash([]); write(x, ['Sealed with', 'her breath'], w * 0.83, y - 14, 27, { italic: true, color: 'rgba(60,35,15,.75)' });
  write(x, ['Good for as long as the Mainspring runs. The Appraiser signs in the ledger.'], w / 2, h - 34, 28, { italic: true, max: w - 90 });
}
export const BACK: [number, number] = [pw, headH + lineH * N];
/** where on the back the slip and the seal go, as parts of the page's width and height */
export const SLIP_AT: [number, number] = [0.51, 1 - (150 + 7) / (headH + lineH * N)], SEAL_AT: [number, number] = [0.83, 1 - (150 + 14) / (headH + lineH * N)];
