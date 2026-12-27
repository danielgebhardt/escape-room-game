/** The sheets of the last room that are filled in: a schedule, a price, a signature; and the card at the very end. */
import { sfx } from '../core/audio.ts';
import { forHand } from '../core/device.ts';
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
/** Keys go on from where they were after a sheet has been drawn again. */
const refocus = (p: HTMLElement, l: string[]) => { for (const q of l) { const b = q && p.querySelector<HTMLElement>(q); if (b) return b.focus({ preventScroll: true }); } };
/** The contract at reading size. A tap on a line folds it away behind the one above it, as on the page itself; the corner that is left lets it out again. `fold` does it, and says whether the page is as it should be. */
export function contract(ui: UI, o: { title: string; sub: string; lines: readonly string[]; margin: HTMLCanvasElement[]; tucked: () => boolean[]; fold: (i: number, on: boolean) => boolean }): Promise<void> {
  return new Promise((done) => {
    sfx.paper();
    const list = el('div', { class: 'folds' }), p = el('div', { class: 'paper contract' }, el('h2', { text: o.title }), el('h3', { text: o.sub }), list);
    const end = () => { sfx.paper(); shut(); done(); };
    let at = -1;
    const act = (i: number, on: boolean) => { at = i; if (o.fold(i, on)) { draw(); setTimeout(end, 700); } else draw(); };
    const draw = () => {
      const t = o.tucked(), had = p.contains(document.activeElement); list.replaceChildren();
      o.lines.forEach((l, i) => {
        if (!t[i]) { const b = el('button', { class: 'fold', click: () => act(i, true) }, o.margin[i], el('span', { text: l })); b.dataset.line = String(i); list.append(b); return; }
        if (t[i + 1]) return;
        // the corner of the last of them stands for all the lines that are folded away here
        let n = 1; while (t[i - n]) n++;
        const c = el('button', { class: 'corner', text: String(n), label: n > 1 ? `Let out ${n} lines` : 'Let out a line', click: () => act(i, false) }); c.dataset.corner = String(i); list.append(el('div', { class: 'crease' }, c));
      });
      if (had) refocus(p, at < 0 ? [] : [`[data-line="${at}"]`, `[data-corner="${at}"]`, '.fold']);
    };
    draw();
    p.append(el('p', { class: 'sum', text: forHand('Tap a line to fold it away. Tap a corner to let it out again.') }), el('button', { class: 'close', text: 'Back to the page', click: end }));
    const shut = ui.veil(p, end);
  });
}
export interface Sitter { id: string; name: string; sign: HTMLCanvasElement; /** can be moved */ loose: boolean }
/** The long table from above, with every card at reading size: the far side on the left, the near side on the right, and those who stand across from each other in one row. */
export function seating(ui: UI, o: { sitters: Sitter[]; at: (id: string) => number; pick: (id: string) => string; put: (id: string, at: number) => string; done: () => boolean }): Promise<void> {
  return new Promise((done) => {
    sfx.paper();
    let held: string | null = null;
    const table = el('div', { class: 'seats' }), tray = el('div', { class: 'tray' }), note = el('p', { class: 'sum', text: forHand('Tap a card, and then a place.') });
    const p = el('div', { class: 'paper seating' }, el('h2', { text: 'The table from above' }), el('div', { class: 'both' }, table, el('div', {}, tray, note)));
    const end = () => { sfx.paper(); shut(); done(); };
    const face = (s: Sitter) => [s.sign, el('span', { text: s.name })];
    const tap = (s: Sitter | undefined, at: number) => {
      if (o.done()) return;
      last = at >= 0 ? `[data-seat="${at}"]` : `[data-guest="${s!.id}"]`;
      let line = '';
      if (held && at >= 0 && s?.id !== held) { line = o.put(held, at); held = null; }
      else if (s?.loose) { held = held === s.id ? null : s.id; line = o.pick(s.id); }
      else if (s) line = o.pick(s.id);
      note.textContent = quotes(line || forHand('Tap a card, and then a place.')); draw(); if (o.done()) setTimeout(end, 700);
    };
    let last = '';
    const draw = () => {
      const had = p.contains(document.activeElement);
      table.replaceChildren(el('b', { text: 'Far side' }), el('b', { text: 'Near side' }));
      for (let r = 0; r < 6; r++) for (const at of [r, r + 6]) {
        const s = o.sitters.find((q) => o.at(q.id) === at), b = el('button', { class: `seat${s ? (s.loose ? ' loose' : '') : ' empty'}${s && s.id === held ? ' on' : ''}`, label: s ? s.name : 'An empty place', click: () => tap(s, at) }, ...(s ? face(s) : [])); b.dataset.seat = String(at); table.append(b);
      }
      const off = o.sitters.filter((q) => o.at(q.id) < 0);
      tray.replaceChildren(...off.map((s) => { const b = el('button', { class: `seat loose${s.id === held ? ' on' : ''}`, click: () => tap(s, -1) }, ...face(s)); b.dataset.guest = s.id; return b; }));
      if (had) refocus(p, [last, '.tray .seat', '.seat']);
    };
    draw();
    p.append(el('button', { class: 'close', text: 'Back to the table', click: end }));
    const shut = ui.veil(p, end);
    // on a short screen the cards need all the room there is, and what is said about them must stay in sight
    if (matchMedia('(orientation: portrait) and (max-height: 640px)').matches) p.querySelector('.foot')?.prepend(note);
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
