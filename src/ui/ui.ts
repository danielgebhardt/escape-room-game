/** Everything on the screen that isn't the room: captions, what you carry, papers, the ledger, the butler's voice, the menu. */
import { quotes } from '../core/quotes.ts';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/special-elite/400.css';
import './style.css';
import { hush, rouse, sfx, volumes } from '../core/audio.ts';
import { forHand } from '../core/device.ts';
import { keepSettings, settings } from '../core/settings.ts';
import { GAME_NAME } from '../name.ts';
import type { Item, State } from '../story/state.ts';
import { PLACES, type PaperText, type PlaceId } from '../story/book.ts';
import { BOOKS } from '../story/books.ts';
import { LOT1 } from '../story/winding.ts';

type Kids = (Node | string)[];
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, o: { class?: string; id?: string; text?: string; label?: string; html?: string; click?: (e: MouseEvent) => void } = {}, ...kids: Kids): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (o.class) e.className = o.class;
  if (o.id) e.id = o.id;
  if (o.text !== undefined) e.textContent = quotes(o.text);
  if (o.html !== undefined) e.innerHTML = o.html;
  if (o.label) { e.setAttribute('aria-label', o.label); e.title = o.label; }
  if (o.click) e.addEventListener('click', o.click as EventListener);
  e.append(...kids);
  return e;
}
const svg = (d: string) => `<svg viewBox="0 0 24 24">${d}</svg>`;
const ICON = {
  book: svg('<path d="M4 5.5C6.5 4 9.500 4 12 5.800c2.500-1.800 5.500-1.800 8-.3v13c-2.500-1.500-5.500-1.500-8 .3-2.500-1.800-5.500-1.800-8-.3z"/><path d="M12 5.800v13"/>'),
  ask: svg('<path d="M8 9.200C8 6.700 9.800 5 12.100 5c2.300 0 4 1.500 4 3.700 0 3-4 3.100-4 6.100"/><path d="M12.100 18.700v.2" stroke-width="2.400"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  back: svg('<path d="M12 5v13M6 12.500l6 6 6-6"/>'),
};
/** how long a line stays: about as long as it takes to read */
export const readTime = (s: string) => 1.9 + s.length * 0.052;

const the = (p: PlaceId) => BOOKS[p].name.replace(/^The/, 'the');
export class UI {
  root = el('div', { id: 'ui' });
  private caption = el('div', { id: 'caption', class: 'gone' });
  private lesson = el('div', { id: 'lesson', class: 'gone' });
  private warning = el('div', { id: 'warning', class: 'gone' });
  private entry = el('div', { id: 'entry', class: 'gone' });
  private bar = el('div', { id: 'bar' });
  private nearer = el('button', { id: 'nearer', class: 'gone' });
  private tools = el('div', { id: 'tools', class: 'gone' });
  private back: HTMLButtonElement;
  private held = el('div', { id: 'held', class: 'gone' });
  private book: HTMLButtonElement;
  icons: Partial<Record<Item, string>> = {};
  names: Record<Item, string> = {} as Record<Item, string>;
  selected: Item | null = null;
  /** sheets, menus and the like that are open, the last on top, and what the phone's Back button does to each */
  private open: { back?: () => void }[] = [];
  /** false once this browser has refused to keep the game */
  keeps = true;
  onBack = () => {};
  onLedger = () => {};
  onAsk = () => {};
  onMenu = () => {};
  onInspect = (_i: Item) => {};
  onSelect = (_i: Item | null) => {};
  onDrop = (_i: Item, _x: number, _y: number) => {};
  onPutAway = () => {};

  constructor() {
    this.back = el('button', { id: 'back', class: 'gone', html: ICON.back + '<span>Step back</span>', click: () => this.onBack() });
    this.book = el('button', { class: 'round', label: 'The ledger', html: ICON.book, click: () => { this.book.classList.remove('new'); this.onLedger(); } });
    this.tools.append(this.book, el('button', { class: 'round', label: 'Ask the butler for a hint', html: ICON.ask, click: () => this.onAsk() }), el('button', { class: 'round', label: 'Menu', html: ICON.menu, click: () => this.onMenu() }));
    this.root.append(this.nearer, this.caption, this.lesson, this.entry, this.warning, this.held, this.bar, this.back, this.tools);
    document.body.append(this.root);
    document.body.classList.toggle('large', settings.text === 'large');
    // a finger's touch counts as asking for sound only once it lifts, on an iPhone and elsewhere
    for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => rouse(), true);
    document.addEventListener('visibilitychange', () => hush(document.hidden));
    this.taps();
  }
  /** A browser may swallow the click of a tap that comes right after a finger has swept over the screen, so on a touch screen a button answers when the finger lifts. */
  private taps() {
    let down: Element | null = null, since = -1000;
    const at = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest('button') ?? null;
    addEventListener('pointerdown', (e) => { down = e.pointerType === 'touch' && e.isPrimary ? at(e) : null; }, true);
    addEventListener('pointercancel', () => { down = null; }, true);
    addEventListener('pointerup', (e) => { const b = down; down = null; if (!b || at(e) !== b) return; (b as HTMLElement).click(); since = performance.now(); });
    // and the click that comes after all is not a second one
    addEventListener('click', (e) => { if (e.isTrusted && e.detail > 0 && performance.now() - since < 500) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  get covered() { return this.open.length > 0; }
  /** The phone's Back button, for whatever sheet is on top; false if none is. */
  goBack(): boolean { const t = this.open.at(-1); if (!t) return false; t.back?.(); return true; }
  show(on: { back: boolean; tools: boolean; bar: boolean }) { this.back.classList.toggle('gone', !on.back); this.tools.classList.toggle('gone', !on.tools); this.bar.classList.toggle('gone', !on.bar); }

  // ---- lines
  private lineT = 0;
  /** Where a finger has tapped: a ring that fades, brighter if there was something under it. */
  ring(x: number, y: number, met: boolean) {
    const r = el('i', { class: met ? 'tapped met' : 'tapped' }); r.style.left = `${x}px`; r.style.top = `${y}px`;
    r.addEventListener('animationend', () => r.remove()); this.root.append(r);
  }
  say(text: string, hold = readTime(text)) {
    if (!text) { this.caption.classList.add('gone'); return; }
    this.caption.textContent = quotes(text);
    this.caption.classList.remove('gone');
    clearTimeout(this.lineT);
    this.lineT = window.setTimeout(() => this.caption.classList.add('gone'), hold * 1000);
  }
  teach(text: string | null) { if (text) this.lesson.textContent = quotes(forHand(text)); this.lesson.classList.toggle('gone', !text); }
  /** something the player has to know about the game itself, not about the house */
  warn(text: string) { this.warning.textContent = quotes(text); this.warning.classList.remove('gone'); setTimeout(() => this.warning.classList.add('gone'), 14000); }
  private big = el('div', { id: 'count', class: 'gone' });
  private bigT = 0;
  /** a number shown large above a point of the screen, for a moment, since the finger is on the real one */
  count(n: number, x: number, y: number) { const b = this.big; if (!b.isConnected) this.root.append(b); b.textContent = String(n); b.style.left = `${x}px`; b.style.top = `${y}px`; b.classList.remove('gone'); clearTimeout(this.bigT); this.bigT = window.setTimeout(() => b.classList.add('gone'), 1100); }
  private entryT = 0;
  entered(name: string) {
    this.entry.textContent = quotes(`Entered in the ledger: ${name}`);
    this.entry.classList.remove('gone');
    this.book.classList.add('new');
    clearTimeout(this.entryT);
    this.entryT = window.setTimeout(() => this.entry.classList.add('gone'), 3200);
  }

  // ---- things you carry
  private shown: Item[] = [];
  carry(items: Item[], first = false) {
    if (this.selected && !items.includes(this.selected)) this.select(null);
    this.bar.replaceChildren(...items.map((i) => this.slot(i, !first && !this.shown.includes(i))));
    this.shown = [...items];
  }
  private slot(i: Item, fresh: boolean): HTMLElement {
    const b = el('button', { class: `item${fresh ? ' fresh' : ''}${this.selected === i ? ' on' : ''}`, label: this.names[i] });
    b.dataset.item = i;
    const img = el('img'); img.src = this.icons[i] ?? ''; img.alt = ''; img.draggable = false; b.append(img);
    let from: { x: number; y: number } | null = null, ghost: HTMLImageElement | null = null;
    b.addEventListener('pointerdown', (e) => { delete b.dataset.dragged; from = { x: e.clientX, y: e.clientY }; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', (e) => {
      if (!from) return;
      if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 12) { ghost = el('img', { id: 'ghost' }); ghost.src = img.src; this.root.append(ghost); b.style.opacity = '.35'; }
      if (ghost) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; }
    });
    const end = (e: PointerEvent) => {
      if (!from) return;
      from = null; b.style.opacity = '';
      if (!ghost) return;
      ghost.remove(); ghost = null;
      // let go over its own place it was a tap that slid; over any other button it goes back; only the room takes it
      const at = e.type === 'pointerup' ? document.elementFromPoint(e.clientX, e.clientY) : null;
      if (at && b.contains(at)) return;
      b.dataset.dragged = '1'; if (at?.tagName === 'CANVAS' && !this.overBar(e.clientX, e.clientY)) this.onDrop(i, e.clientX, e.clientY);
    };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    b.addEventListener('click', () => { if (b.dataset.dragged) { delete b.dataset.dragged; return; } if (this.selected === i) { this.onInspect(i); this.select(null); } else { sfx.tap(); this.select(i); } });
    return b;
  }
  /** between two of the things carried, or right beside them */
  private overBar(x: number, y: number) { return [...this.bar.children].some((c) => { const r = c.getBoundingClientRect(); return x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 14; }); }
  select(i: Item | null) {
    this.selected = i;
    for (const c of this.bar.children) c.classList.toggle('on', (c as HTMLElement).dataset.item === i);
    this.onSelect(i);
  }
  /** A button beside the way back that opens what is small here at reading size; null takes it away. */
  closer(text: string | null, open?: () => void) { this.nearer.classList.toggle('gone', !text); this.nearer.onclick = text ? () => open?.() : null; if (text) this.nearer.textContent = text; }
  /** whether a line is still being read */
  get speaking() { return !this.caption.classList.contains('gone'); }
  /** a thing held up: its name, a line about it, a way to put it down */
  holding(name: string | null, line = '') {
    this.held.classList.toggle('gone', !name);
    if (!name) return;
    this.held.replaceChildren(el('div', { class: 'what' }, el('b', { text: name }), quotes(line)), el('button', { text: 'Put it away', click: () => this.onPutAway() }));
  }

  // ---- sheets
  /** `close` = what a tap beside the sheet does; `back` = what the phone's Back button does, if not the same */
  veil(inner: HTMLElement, close?: () => void, back = close): () => void {
    const v = el('div', { class: 'veil' }, inner), me = { back }, out = inner.lastElementChild;
    // the way out of a long sheet is always in sight, on a strip of its own
    if (inner.classList.contains('paper') && out?.matches('button.close')) { const foot = el('div', { class: 'foot' }); out.replaceWith(foot); foot.append(out); }
    this.open.push(me);
    this.say('');
    const shut = () => { if (!v.isConnected || v.classList.contains('gone')) return; v.classList.add('gone'); this.open = this.open.filter((o) => o !== me); removeEventListener('keydown', key, true); setTimeout(() => v.remove(), 360); };
    const key = (e: KeyboardEvent) => { if (close && this.open.at(-1) === me && (e.key === 'Escape' || (inner.classList.contains('paper') && (e.key === 'Enter' || (e.key === ' ' && inner.scrollHeight <= inner.clientHeight + 4)) && !e.repeat && !v.contains(document.activeElement)))) { e.preventDefault(); e.stopImmediatePropagation(); close(); } else if (e.key === ' ' && this.open.at(-1) === me && !v.contains(document.activeElement)) { e.preventDefault(); inner.scrollBy({ top: inner.clientHeight * (e.shiftKey ? -0.8 : 0.8), behavior: 'smooth' }); } };
    addEventListener('keydown', key, true);
    // the tap that opened the sheet may still have its click to come: only one that began on the sheet counts
    let begun = false;
    v.addEventListener('pointerdown', () => { begun = true; }, true);
    v.addEventListener('click', (e) => { if (!begun && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
    if (close) v.addEventListener('click', (e) => { if (e.target === v) close(); });
    this.root.append(v);
    return shut;
  }
  paper(t: PaperText, hand = false, button = 'Put it away'): Promise<void> {
    return new Promise((done) => {
      sfx.paper();
      const p = el('div', { class: `paper${hand ? ' hand' : ''}` });
      if (t.title) p.append(el('h2', { text: t.title }), el('h3', { text: t.sub }));
      for (const l of t.body) p.append(l[0] === '-' ? el('p', { class: 'r', text: l.slice(1) }) : l[0] === '~' ? el('p', { class: 's', text: l.slice(1) }) : el('p', { text: l }));
      const end = () => { sfx.paper(); shut(); done(); };
      p.append(el('button', { class: 'close', text: button, click: end }));
      const shut = this.veil(p, end);
    });
  }
  /** a sheet that is a picture */
  picture(c: HTMLCanvasElement, line: string): Promise<void> {
    return new Promise((done) => {
      sfx.paper();
      const p = el('div', { class: 'paper' }); p.style.padding = '14px';
      c.style.cssText = 'display:block;margin:0 auto;max-width:100%;max-height:calc(100vh - 190px);max-height:calc(100dvh - 190px);width:auto;height:auto';
      const end = () => { sfx.paper(); shut(); done(); };
      p.append(c, el('p', { text: line }), el('button', { class: 'close', text: 'Put it away', click: end }));
      (p.children[1] as HTMLElement).style.cssText = 'margin:12px 14px 0;text-align:center';
      const shut = this.veil(p, end);
    });
  }
  /** The ledger, room by room in the order things were entered, open at the room you are in. A tap on a line says again what was said about it; what has been read can be read again. */
  ledger(s: State, at: PlaceId): Promise<void> {
    const ids = s.lots;
    return new Promise((done) => {
      sfx.paper();
      const p = el('div', { class: 'paper book' }, el('h2', { text: 'The Ledger' }), el('h3', { text: 'Contents of the house, honestly appraised' }));
      const t = el('table');
      const row = (n: string, name: Node | string, note: string, worth: string, say = '') => {
        const q = el('tr', {}, el('td', { text: n }), el('td', {}, name, el('i', { text: note })), el('td', { text: worth })); t.append(q);
        if (!say) return;
        const said = el('p', { class: 'said gone', text: say }), b = el('button', { class: 'more', text: String(q.children[1].firstChild!.textContent) }); b.setAttribute('aria-expanded', 'false');
        q.children[1].firstChild!.replaceWith(b); q.children[1].append(said); q.className = 'opens';
        const flip = () => { const on = said.classList.toggle('gone'); q.classList.toggle('open', !on); b.setAttribute('aria-expanded', String(!on)); sfx.tap(); };
        // the button is for keys; a finger or the mouse may tap anywhere on the line
        q.addEventListener('click', flip);
      };
      const blot = el('span', { class: 'blot', html: '<svg width="150" height="26" viewBox="0 0 150 26"><path fill="#1a120c" d="M8 14C2 6 20 3 34 6c14-6 30-3 44 0 18-4 38-4 52 2 16 1 18 10 4 13-14 5-34 2-48 2-18 3-34 3-50-1C20 24 10 21 8 14z"/><circle fill="#1a120c" cx="143" cy="22" r="2.200"/><circle fill="#1a120c" cx="4" cy="22" r="1.500"/></svg>' });
      if (s.winding.first) {
        row('1', LOT1.name, LOT1.note, LOT1.worth);
        if (s.winding.sign) { const g = el('div', { class: 'signed ink', html: `<svg viewBox="0 0 300 100"><path d="${s.winding.sign.replace(/[^ML0-9 ]/g, '')}"/></svg>` }); t.rows[0].cells[1].append(g); }
      } else row('1', blot, 'The first line was already here. Somebody spilled ink on it.', '');
      const here = PLACES.filter((q) => q === at || BOOKS[q].lots.some((l) => ids.includes(l.id)));
      let n = 2, start: HTMLElement | null = null;
      for (const q of here) {
        const lots = BOOKS[q].lots, mine = ids.flatMap((id) => lots.filter((l) => l.id === id));
        if (here.length > 1) { t.append(el('tr', { class: 'room' }, el('td', {}), el('td', { text: BOOKS[q].name }), el('td', { text: `${mine.length} of ${lots.length}` }))); if (q === at) start = t.lastChild as HTMLElement; }
        for (const l of mine) row(String(n++), l.name, l.note, l.worth, l.say);
        for (const f of BOOKS[q].papers ?? []) if (f.read(s)) t.append(el('tr', { class: 'sheet' }, el('td', {}), el('td', {}, el('button', { class: 'more', text: `Read again: ${f.name}`, click: () => void this.paper(f.text, f.hand) })), el('td', {})));
      }
      const all = BOOKS[at].lots, had = all.filter((l) => ids.includes(l.id)).length;
      p.append(t, el('p', { class: 'sum', text: had >= all.length ? `Everything in ${the(at)} has been entered.` : `${had} of ${all.length} things in ${the(at)}. Look at something to appraise it.` }), el('p', { class: 'sum', text: forHand('Tap a line to see what I said about it.') }));
      const end = () => { sfx.paper(); shut(); done(); };
      p.append(el('button', { class: 'close', text: 'Close the ledger', click: end }));
      const shut = this.veil(p, end);
      if (start) p.scrollTop = Math.max(0, (start as HTMLElement).getBoundingClientRect().top - p.getBoundingClientRect().top - 12);
    });
  }
  /** The voice in the tube. `next` gives a line, and whether there is more to be had. */
  voice(greeting: string, next: () => { line: string; more: boolean }): Promise<void> {
    return new Promise((done) => {
      const line = el('div', { class: 'line', text: greeting });
      const ask = el('button', { class: 'wide main', text: 'Give me a hint' }), bye = el('button', { class: 'wide', text: 'Thank you, that is all' });
      const c = el('div', { class: 'card voice' }, el('div', { class: 'who', text: 'Mr. Harrow, the late butler' }), line, el('div', { class: 'pair' }, bye, ask));
      const end = () => { shut(); done(); };
      ask.onclick = () => { const n = next(); line.textContent = quotes(forHand(n.line)); sfx.mutter(Math.min(16, Math.round(n.line.length / 9))); ask.textContent = 'Tell me more'; ask.classList.toggle('gone', !n.more); };
      bye.onclick = end;
      sfx.tube(); sfx.mutter(Math.min(12, Math.round(greeting.length / 9)));
      const shut = this.veil(c, end);
    });
  }
  /** A question on a sheet of its own. Yes only answers after a moment, so that a tap too many can't say it. */
  sure(title: string, text: string, yes: string, no: string): Promise<boolean> {
    return new Promise((done) => {
      const end = (v: boolean) => { shut(); done(v); };
      const y = el('button', { class: 'wide', text: yes, click: () => end(true) }); y.disabled = true; setTimeout(() => { y.disabled = false; }, 900);
      const shut = this.veil(el('div', { class: 'card ask' }, el('h2', { text: title }), el('p', { text }), el('button', { class: 'wide main', text: no, click: () => end(false) }), y), () => end(false));
    });
  }
  private startOver() { return this.sure('Start the game over?', 'A new game begins at the front door. This one is put aside, and until the new one is ten minutes old, you can go back to it from the title screen.', 'Yes, start over', 'No, keep playing'); }
  menu(o: { /** shows the card at the end again, in a game that is over */ card?: () => void; restart: () => void; quit: (again: boolean) => void; quality: () => void }): Promise<void> {
    return new Promise((done) => {
      const c = el('div', { class: 'card' }, el('h2', { text: 'A Pause' }));
      const step = (name: string, get: () => string, by: (d: number) => void) => {
        const v = el('b', { text: get() });
        const b = (t: string, d: number, l: string) => el('button', { text: t, label: l, click: () => { by(d); v.textContent = get(); keepSettings(); sfx.tap(); } });
        c.append(el('div', { class: 'row' }, el('span', { text: name }), el('span', { class: 'set' }, b('–', -1, `${name}: less`), v, b('+', 1, `${name}: more`))));
      };
      const vol = (k: 'sound' | 'music') => step(k === 'sound' ? 'Sound' : 'Music', () => (settings[k] ? String(settings[k]) : 'Off'), (d) => { settings[k] = Math.max(0, Math.min(10, settings[k] + d)); volumes(); });
      vol('sound'); vol('music');
      step('Brightness', () => ['Darkest', 'Darker', 'Normal', 'Brighter', 'Brightest'][settings.bright - 1], (d) => { settings.bright = Math.max(1, Math.min(5, settings.bright + d)); });
      const Q = ['auto', 'low', 'medium', 'high'] as const, QN = { auto: 'Automatic', low: 'Light', medium: 'Fine', high: 'Finest' };
      const was = settings.quality, light = settings.light, other = () => settings.quality !== was || (was === 'auto' && settings.light !== light);
      step('Picture', () => QN[settings.quality], (d) => { settings.quality = Q[(Q.indexOf(settings.quality) + d + 4) % 4]; settings.light = false; });
      step('Battery saver', () => (settings.saver ? 'On' : 'Off'), () => { settings.saver = !settings.saver; });
      step('Text', () => (settings.text === 'large' ? 'Large' : 'Normal'), () => { settings.text = settings.text === 'large' ? 'normal' : 'large'; document.body.classList.toggle('large', settings.text === 'large'); });
      if (document.documentElement.requestFullscreen) c.append(el('div', { class: 'row' }, el('span', { text: 'Full screen' }), el('span', { class: 'set' }, el('button', { text: 'Switch', click: () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => {}); } }))));
      c.append(el('p', { text: this.keeps ? 'Your game is saved after everything you do.' : 'This browser is not letting the game be saved. It will be lost when you close the page.' }));
      (c.lastChild as HTMLElement).style.cssText = 'color:var(--dim);font-size:.86em;text-align:center;margin:12px 0 4px';
      const end = () => { shut(); done(); if (other()) o.quality(); };
      if (o.card) c.append(el('button', { class: 'wide', text: 'See the closing card', click: () => { end(); if (!other()) o.card!(); } }));
      const again = el('button', { class: 'wide', text: 'Start the game over' });
      again.onclick = () => void this.startOver().then((yes) => { if (yes) { shut(); done(); o.restart(); } });
      c.append(again, el('button', { class: 'wide', text: 'Title screen', click: () => { shut(); done(); o.quit(other()); } }), el('div', { class: 'foot' }, el('button', { class: 'wide main', text: 'Back to the room', click: end })));
      const shut = this.veil(c, end);
    });
  }
  private passed = false;
  /** The game has gone on in another window; there is only one thing left to do in this one. */
  behind(go: () => void) {
    if (this.passed) return; this.passed = true;
    this.veil(el('div', { class: 'card ask' }, el('h2', { text: 'This game is open twice' }), el('p', { text: 'The game has gone on in another window since you were last in this one. Nothing is lost, but this window has to catch up first.' }), el('button', { class: 'wide main', text: 'Go on from there', click: go })));
  }
  title(o: { going: string | null; begin: () => void; resume: () => void; /** a game that was put aside, and how to go back to it */ before?: { going: string; back: () => void } | null; note?: string }) {
    const nav = el('nav');
    const t = el('div', { id: 'title' }, el('div', {}, el('h1', { text: GAME_NAME }), el('div', { class: 'sub', text: 'A puzzle in one house' })), nav);
    const shut = () => { t.classList.add('gone'); setTimeout(() => t.remove(), 950); };
    const pick = (f: () => void) => () => { sfx.tap(); shut(); f(); };
    if (o.going) {
      nav.append(el('button', { class: 'wide main', text: `Continue (${o.going})`, click: pick(o.resume) }));
      const n = el('button', { class: 'wide', text: 'Start over' });
      n.onclick = () => void this.startOver().then((yes) => { if (yes) pick(o.begin)(); });
      nav.append(n);
    } else nav.append(el('button', { class: 'wide main', text: 'Begin', click: pick(o.begin) }));
    if (o.before) nav.append(el('button', { class: 'wide', text: `The game before (${o.before.going})`, click: pick(o.before.back) }));
    if (o.note) nav.append(el('p', { text: o.note }));
    this.root.append(t);
  }
  /** the card at the end of what is built so far; `title` names what you leave behind */
  ending(o: { title: string; line: string; time: string; lots: string; hints: string; stay: () => void; again: () => void }) {
    const c = el('div', { class: 'card' }, el('h2', { text: o.title }));
    for (const [a, b] of [['Time in the room', o.time], ['Things appraised', o.lots], ['Hints from the butler', o.hints]]) c.append(el('div', { class: 'row sum' }, el('span', { text: a }), el('b', { text: b })));
    c.append(el('p', { text: o.line }));
    (c.lastChild as HTMLElement).style.cssText = 'text-align:center;margin:14px 0 6px;font-style:italic';
    const stay = () => { shut(); o.stay(); };
    c.append(el('button', { class: 'wide main', text: 'Look around a little longer', click: stay }), el('button', { class: 'wide', text: 'Start the game over', click: () => void this.startOver().then((yes) => { if (yes) { shut(); o.again(); } }) }));
    const shut = this.veil(c, undefined, stay);
  }
}
