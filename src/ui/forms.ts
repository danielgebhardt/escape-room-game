/** The sheets of the last room that are filled in: a schedule, a price, a signature; and the card at the very end. */
import { sfx } from '../core/audio.ts';
import { quotes } from '../core/quotes.ts';
import { el, type UI } from './ui.ts';

export interface Entry { id: string; name: string; note: string }
export interface Blank { text: string; badge: HTMLCanvasElement; choices: Entry[] }
/** The schedule at reading size. `enter` writes a name in and gives back how things stand, with a line to say about it. */
export function schedule(ui: UI, o: { title: string; sub: string; lines: Blank[]; names: () => (string | null)[]; dry: () => boolean[]; enter: (i: number, id: string) => string }): Promise<void> {
  return new Promise((done) => {
    sfx.paper();
    const p = el('div', { class: 'paper sched' }, el('h2', { text: o.title }), el('h3', { text: o.sub })), note = el('p', { class: 'sum' });
    let open = -1;
    const list = el('div'), draw = () => {
      const names = o.names(), dry = o.dry();
      list.replaceChildren(...o.lines.map((l, i) => {
        const n = names[i], label = n ? l.choices.find((c) => c.id === n)?.name ?? n : 'Write a name';
        const b = el('button', { class: `name${n ? '' : ' none'}${dry[i] ? ' dry' : ''}`, text: label, click: () => { if (dry[i]) return; open = open === i ? -1 : i; sfx.tap(); draw(); if (open === i) list.children[i].scrollIntoView({ block: 'nearest' }); } }); b.dataset.line = String(i);
        const row = el('div', { class: 'blank' }, l.badge, el('div', {}, el('p', { text: l.text }), b));
        if (open === i) row.append(el('div', { class: 'choices' }, ...l.choices.map((c) => { const q = el('button', { class: c.id === n ? 'on' : '', click: () => { open = -1; sfx.pen(); note.textContent = quotes(o.enter(i, c.id)); draw(); } }, el('b', { text: c.name }), el('i', { text: c.note })); q.dataset.lot = c.id; return q; })));
        return row;
      }));
    };
    draw();
    const end = () => { sfx.paper(); shut(); done(); };
    p.append(list, note, el('button', { class: 'close', text: 'Back to the page', click: end }));
    const shut = ui.veil(p, end);
  });
}
/** What Lot 1 is worth. `take` says why not, or null if the ink accepts it. Gives whether it was filled in. */
export function appraise(ui: UI, o: { name: string; note: string; choices: string[]; take: (w: string) => string | null }): Promise<boolean> {
  return new Promise((done) => {
    sfx.paper();
    const line = el('p', { class: 'sum', text: 'What is it worth?' }), end = (ok: boolean) => { shut(); done(ok); };
    const p = el('div', { class: 'paper worth' }, el('h2', { text: 'Lot 1' }), el('h3', { text: o.name }), el('p', { text: o.note }), line, ...o.choices.map((c) => el('button', { class: 'name', text: c, click: (e) => { const no = o.take(c); sfx.pen(); if (!no) return end(true); (e.currentTarget as HTMLElement).classList.add('ran'); line.textContent = quotes(no); } })), el('button', { class: 'close', text: 'Not yet', click: () => end(false) }));
    const shut = ui.veil(p, () => end(false));
  });
}
/** A sheet to sign on: gives the path of the pen on a field 300 by 100, or null. */
export function signature(ui: UI): Promise<string | null> {
  return new Promise((done) => {
    sfx.paper();
    const c = el('canvas', { class: 'pad' }); c.width = 1200; c.height = 400;
    const x = c.getContext('2d')!; let d = '', way = 0, last: [number, number] | null = null;
    const clean = () => { d = ''; way = 0; x.clearRect(0, 0, 1200, 400); x.strokeStyle = '#8a6a3a88'; x.lineWidth = 3; x.setLineDash([6, 12]); x.beginPath(); x.moveTo(60, 312); x.lineTo(1140, 312); x.stroke(); x.setLineDash([]); x.strokeStyle = '#1d1a3a'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; ok.disabled = true; };
    const at = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [Math.max(0, Math.min(300, Math.round(((e.clientX - r.left) / r.width) * 300))), Math.max(0, Math.min(100, Math.round(((e.clientY - r.top) / r.height) * 100)))]; };
    const to = (q: [number, number]) => { if (!last || d.length > 8900 || (q[0] === last[0] && q[1] === last[1])) return; d += `L${q[0]} ${q[1]}`; way += Math.hypot(q[0] - last[0], q[1] - last[1]); x.beginPath(); x.moveTo(last[0] * 4, last[1] * 4); x.lineTo(q[0] * 4, q[1] * 4); x.stroke(); last = q; if (way > 50) ok.disabled = false; };
    c.addEventListener('pointerdown', (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); last = at(e); if (d.length < 8900) d += `M${last[0]} ${last[1]}`; sfx.pen(); });
    c.addEventListener('pointermove', (e) => { if (last) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) to(at(q)); });
    for (const n of ['pointerup', 'pointercancel'] as const) c.addEventListener(n, () => { last = null; });
    const end = (s: string | null) => { shut(); done(s); };
    const ok = el('button', { class: 'close', text: 'That is my name', click: () => end(d) }); 
    const p = el('div', { class: 'paper sign' }, el('h2', { text: 'Signed' }), el('h3', { text: 'by the Appraiser, with a finger or the mouse' }), c, el('div', { class: 'pair' }, el('button', { class: 'close', text: 'Start again', click: () => { sfx.paper(); clean(); } }), ok), el('button', { class: 'close plain', text: 'Not yet', click: () => end(null) }));
    clean();
    // a stroke that ends beside the sheet must not close it
    const shut = ui.veil(p, undefined, () => end(null));
  });
}
/** the last card; `close` is what its button says */
export function finale(ui: UI, o: { title: string; line: string; rows: [string, string][]; sign: string; close: string }): Promise<void> {
  return new Promise((done) => {
    const c = el('div', { class: 'card' }, el('h2', { text: o.title }));
    const s = el('div', { class: 'signed', html: `<svg viewBox="0 0 300 100"><path d="${o.sign.replace(/[^ML0-9 ]/g, '')}"/></svg>` });
    c.append(el('p', { class: 'mid', text: o.line }), s, el('p', { class: 'mid small', text: 'The Appraiser' }), ...o.rows.map(([a, b]) => el('div', { class: 'row sum' }, el('span', { text: a }), el('b', { text: b }))));
    const end = () => { shut(); done(); };
    c.append(el('button', { class: 'wide main', text: o.close, click: end }));
    const shut = ui.veil(c, end);
  });
}
