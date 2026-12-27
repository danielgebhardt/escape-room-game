/** What every room of the house has in common: walking about, looking, carrying, hints, the ledger, saving. A room is a class of its own on top of this. */
import * as THREE from 'three';
import { goOn } from '../core/lost.ts';
import { ambient, setScene, sfx } from '../core/audio.ts';
import type { Engine } from '../core/engine.ts';
import { cut, ease, moving, tween, wait } from '../core/tween.ts';
import { LIGHTNING, TIME } from '../gfx/fx.ts';
import { release } from '../gfx/discard.ts';
import type { V3 } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import { PLACES, type PlaceId } from '../story/book.ts';
import { BOOKS } from '../story/books.ts';
import { GREET, heed, hint } from '../story/hints.ts';
import { lot } from '../story/lots.ts';
import { carried, fresh, ITEMS, stale, write, type Item, type State } from '../story/state.ts';
import { finale } from '../ui/forms.ts';
import type { UI } from '../ui/ui.ts';
import type { Bounds, Spot } from './spots.ts';
import { drawIcons, Hand, itemModel, THINGS } from './things.ts';
import { Touch, type Hot } from './touch.ts';
import { View } from './view.ts';

/** What the house gives a room to work with. */
export interface House {
  e: Engine; m: Mats; ui: UI;
  /** leaves for another room: a blink of black, and there you are */
  travel(to: PlaceId): Promise<void>;
  /** to the title screen; `again` = by loading the page anew, for a choice that only takes hold then */
  quit(again?: boolean): void;
  restart(): void;
}
/** what is said when a thing is tried where it does nothing */
const NO = ['That does nothing, and I think we both knew it.', 'No. But I respect the attempt.', 'I have written that down as a mistake.', 'It does not belong there.', 'Those two have nothing to say to each other.'];

export abstract class Place {
  s: State = fresh();
  readonly view: View;
  readonly touch: Touch;
  readonly hand: Hand;
  readonly e: Engine;
  readonly m: Mats;
  readonly ui: UI;
  protected busy = 0;
  playing = false;
  protected lessonT = 0;
  private no = 0;
  /** what was tapped on the way here, to be done on arrival */
  private next: { hot: Hot; hit: THREE.Vector3 } | null = null;
  /** what is said when a thing is tried where it does nothing */
  protected noLines = NO;
  /** ends every listener of this room */
  protected readonly over = new AbortController();

  constructor(protected house: House, readonly id: PlaceId, readonly spots: Record<string, Spot>, bounds: Bounds) {
    const { e, m, ui } = house, signal = this.over.signal;
    this.e = e; this.m = m; this.ui = ui;
    this.view = new View(e, spots, bounds);
    this.touch = new Touch(e.renderer.domElement, e.camera, signal);
    this.hand = new Hand(e, m);
    const t = this.touch, v = this.view;
    t.spot = () => v.spot.id; t.free = () => this.free; t.selected = () => ui.selected;
    t.onLook = (dx, dy) => v.look(dx, dy); t.onBack = () => this.back();
    t.onNothing = (i) => { if (i) this.wrong(i); };
    v.onMove = () => { if (this.playing) heed(this.s, this.id, v.spot.id); this.chrome(); };
    // the second tap of a double tap comes too soon to be meant for what will be there
    t.ahead = () => this.playing && !this.busy && v.moving && v.gone > 0.35 && !ui.covered && !this.hand.item;
    t.onAhead = (hot, hit) => { this.next = { hot, hit }; };
    t.onTap = (x, y, met) => { if (this.playing) ui.ring(x, y, met); };
    t.world = e.scene; t.near = () => !v.away;
    t.floor = () => (v.still ? null : this.floor());
    t.leads = (to) => v.away || (!!to && to !== 'out' && !this.line().includes(to));
    ui.onBack = () => this.back();
    ui.onLedger = () => void ui.ledger(this.s, this.id);
    ui.onAsk = () => void this.ask();
    ui.onMenu = () => void ui.menu({ card: this.s.winding.shown ? () => void this.lastCard('Back to the room') : undefined, restart: () => house.restart(), quit: (again) => house.quit(again), quality: () => { this.keep(); goOn(); location.reload(); } });
    ui.onInspect = (i) => void this.inspect(i);
    ui.onSelect = (i) => { if (i && !this.s.said.includes('use')) { this.once('use'); ui.teach('Now tap where you want to use it. Tap it again to look at it closely.'); this.lessonT = 6; } };
    ui.onDrop = (i, x, y) => { ui.select(null); t.drop(x, y, i); };
    ui.onPutAway = () => void this.putAway();
    for (const i of ITEMS) ui.names[i] = THINGS[i].name;
    addEventListener('keydown', (k) => this.key(k), { signal });
    addEventListener('visibilitychange', () => { if (!this.playing) return; if (document.hidden) this.keep(); else this.behind(); }, { signal });
    addEventListener('pagehide', () => { if (this.playing) this.keep(); }, { signal });
    for (const t of ['storage', 'focus', 'pageshow']) addEventListener(t, () => this.behind(), { signal });
  }

  // ---------------------------------------------------------------- what a room must bring
  /** Puts the room as a state says it is, without a sound. Call super.set(s) last. */
  set(s: State): void {
    this.s = s; this.next = null; this.hand.drop(); this.hand.k = 0; this.view.held = 0; this.ui.holding(null); this.touch.held = null;
    this.ui.select(null); s.has = carried(s); this.pictures(s.has); this.ui.carry(s.has, true);
  }
  /** Every frame, after the eye has moved. Says whether anything is moving, so that a still room can be drawn less often. */
  protected abstract live(dt: number): boolean;
  /** The first moments in the room: from another room, at the very start (`new`), or carrying on from the title (null). */
  protected abstract arrive(from: PlaceId | 'new' | null): void;
  /** Shows something carried that is for reading; says whether it was. */
  protected async read(_i: Item): Promise<boolean> { return false; }
  /** a tap on the thing held up */
  protected poke(_i: Item) {}
  /** Lets go of whatever the room holds that a sweep of the scene doesn't find. */
  protected dispose() {}

  // ---------------------------------------------------------------- the frame of the game
  get free() { return this.playing && !this.busy && !this.view.moving && !this.ui.covered && !this.hand.item; }
  protected async act(f: () => Promise<unknown>) { this.busy++; this.chrome(); try { await f(); } finally { this.busy--; this.chrome(); } }
  protected chrome() {
    if (this.over.signal.aborted) return; // the next room has the buttons now
    const on = this.playing && !this.hand.item;
    this.ui.show({ back: on && !this.busy && !this.view.moving && this.view.spot.id !== 'hub', tools: on, bar: on });
  }
  keep() { this.s.has = carried(this.s); this.pictures(this.s.has); this.ui.carry(this.s.has);
    const ok = write(this.s); if (ok === 'stale') return this.behind();
    if (!ok && this.ui.keeps) this.ui.warn('This browser is not letting the game be saved. You can go on playing, but the game will be lost when you close the page.'); this.ui.keeps = ok;
  }
  /** The game has gone on in another window. This one must not write its older state over that, so all it can do is catch up. */
  private behind() { if (this.playing && stale()) this.ui.behind(() => { goOn(); location.reload(); }); }
  protected once(id: string) { if (this.s.said.includes(id)) return false; this.s.said.push(id); return true; }
  protected say(t: string) { this.ui.say(t); }
  protected teach(t: string | null, hold = 6) { this.ui.teach(t); this.lessonT = t ? hold : 0; }
  /** Looks at a thing: says its line, and enters it in the ledger the first time. */
  protected look(id: string, quiet = false) {
    const l = lot(id), first = !this.s.lots.includes(id);
    if (first) { this.s.lots.push(id); this.keep(); this.ui.entered(l.name); sfx.pen(); }
    if (l.say && (!quiet || first)) this.say(l.say);
    return first;
  }
  /** The card at the very end. The time on it stopped when the page was signed; what was appraised since then counts. */
  protected lastCard(close: string) {
    const s = this.s, m = Math.max(1, Math.round(s.winding.ended / 60)), n = Object.entries(s.hints).filter(([k]) => k !== 'greet').reduce((a, [, v]) => a + v, 0), all = PLACES.flatMap((p) => BOOKS[p].lots); sfx.great();
    return finale(this.ui, { title: 'Nothing of Value', line: 'Everything in the house shall remain with the house.', sign: s.winding.sign, close, rows: [['Time in the house', m < 60 ? `${m} minute${m === 1 ? '' : 's'}` : `${Math.floor(m / 60)} h ${m % 60} min`], ['Things appraised', `${all.filter((l) => s.lots.includes(l.id)).length} of ${all.length}`], ['Hints from the butler', n ? String(n) : 'None']] });
  }
  protected wrong(_i: Item) { this.ui.select(null); sfx.soft(); this.say(this.noLines[this.no++ % this.noLines.length]); }
  /** Lets the player turn round and go anywhere from wherever they stand, but for the close work. Turned away, you stand in the middle of the room. */
  protected roomy() { const [x, , z] = this.spots.hub.at; this.view.round = [x - 0.25, x + 0.25, z - 0.25, z + 0.25]; this.view.close = 14; }
  /** where you stand, and every spot that stepping back leads to from there */
  private line() { const l = [this.view.spot.id]; for (let s = this.view.spot; s.id !== 'hub' && l.length < 9; ) { s = this.spots[s.back ?? 'hub']; l.push(s.id); } return l; }
  /** the open spot that stepping back leads to */
  private floor() { return this.line().find((i) => this.spots[i].free) ?? 'hub'; }
  protected async walk(id: string, first?: string) {
    if (id === this.view.spot.id) { this.view.centre(); return; }
    if (!this.s.said.includes('walk')) { this.once('walk'); this.teach(null); }
    const a = this.view.spot.at, b = this.spots[id].at;
    if (Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2]) > 1) { sfx.step(); setTimeout(() => sfx.step(), 480); }
    this.ui.say('');
    await this.view.go(id);
    if (first && !this.s.lots.includes(first)) this.look(first);
    if (!this.s.said.includes('back')) { this.once('back'); this.teach(!this.view.still ? 'Drag to look around from here, or tap "Step back."' : 'Tap "Step back" to move away again.', 5); }
  }
  /** Does what was tapped on the way, if nothing else has begun meanwhile. */
  private follow() {
    const { hot, hit } = this.next!; this.next = null;
    if (this.free && hot.on() && this.touch.reaches(hot)) hot.tap!(this.ui.selected, hit);
  }
  back() {
    if (this.hand.item) { void this.putAway(); return; }
    if (!this.free || this.view.spot.id === 'hub') return;
    if (this.ui.selected) this.ui.select(null);
    const s = this.view.spot, to = s.back ?? 'hub';
    if (this.spots[to].free) { sfx.step(); void this.view.go(to, { faceTo: new THREE.Vector3(...s.to) }); } else void this.view.go(to);
  }
  private key(k: KeyboardEvent) {
    if (!this.playing || this.ui.covered || k.ctrlKey || k.metaKey || k.altKey) return;
    if (k.key === 'Escape' || k.key === 'Backspace') { k.preventDefault(); if (this.ui.selected) this.ui.select(null); else this.back(); return; }
    const d = { ArrowLeft: [60, 0], a: [60, 0], ArrowRight: [-60, 0], d: [-60, 0], ArrowUp: [0, 40], w: [0, 40], ArrowDown: [0, -40], s: [0, -40] }[k.key];
    if (d && this.free) this.view.look(d[0], d[1]);
    if (k.key === 'l') this.ui.onLedger();
    if (k.key === 'h') void this.ask();
    const n = Number(k.key);
    if (n >= 1 && n <= this.s.has.length && this.free) this.ui.select(this.ui.selected === this.s.has[n - 1] ? null : this.s.has[n - 1]);
  }
  /** draws the little pictures of things carried, once each */
  private pictures(list: readonly Item[]) { const l = list.filter((i) => !this.ui.icons[i]); if (l.length) Object.assign(this.ui.icons, drawIcons(this.e, this.m, l)); }

  // ---------------------------------------------------------------- starting, stopping
  begin(s: State, from: PlaceId | 'new' | null) { setScene(this.id); this.set(s); s.at = this.id; this.playing = true; this.keep(); this.arrive(from); this.chrome(); }
  /** Something was going on when the room was left. Nothing of it goes on, so the room is in between two states, and has to be built anew before it is played again. */
  broken = false;
  private stop() { if (cut() || this.busy) this.broken = true; LIGHTNING.value = 0; }
  /** The phone's Back button. */
  phoneBack() {
    if (this.ui.goBack()) return;
    if (this.hand.item) { void this.putAway(); return; }
    if (this.ui.selected) { this.ui.select(null); return; }
    if (this.free && this.view.spot.id !== 'hub') this.back(); else if (this.free) this.ui.onMenu();
  }
  /** back to the first screen: the room stays as it is behind it */
  pause() { this.playing = false; this.next = null; this.stop(); this.keep(); this.ui.say(''); this.teach(null); this.ui.select(null); if (this.hand.item) { this.hand.drop(); this.view.held = 0; this.touch.held = null; this.ui.holding(null); } this.chrome(); }
  /** On the way to another room: nothing here answers any more. */
  depart() { this.keep(); this.playing = false; this.chrome(); }
  /** Leaves the room for good; the next visit builds it anew. */
  end() { this.playing = false; cut(); LIGHTNING.value = 0; this.chrome(); this.over.abort(); this.ui.closer(null); this.dispose(); }

  tick(dt: number): boolean {
    TIME.value += dt;
    if (this.playing) this.s.time += dt;
    if (this.lessonT > 0 && (this.lessonT -= dt) <= 0) this.ui.teach(null);
    this.view.tick(dt); if (this.next && !this.view.moving) this.follow(); this.touch.tick(dt); this.hand.tick(TIME.value);
    if (this.ui.covered !== this.hidden) { this.hidden = this.ui.covered; this.chrome(); }
    // rung for in the middle of something: he waits for its last line to be read, but not for long, and not once the player goes on with something else
    if (this.rung > 0) { this.rung -= dt; if (this.free) { if ((this.waited += dt) > 3.5 || !this.ui.speaking) void this.ask(); } else if (this.waited) this.rung = 0; }
    const live = this.live(dt);
    ambient(dt);
    return live || moving() || !this.view.settled || !!this.hand.item;
  }

  // ---------------------------------------------------------------- hints, and things in the hand
  /** seconds for which the butler still remembers being rung for while something was going on */
  private rung = 0;
  /** and for how long the player has been free again since */
  private waited = 0;
  /** a sheet lay over the room a moment ago */
  private hidden = false;
  async ask() {
    if (this.ui.covered || !this.playing) return;
    if (this.busy) { this.rung = 12; this.waited = 0; sfx.tap(); return; }
    this.rung = 0;
    if (this.hand.item) await this.putAway();
    this.ui.teach(null);
    if (this.id === 'receiving' && !this.s.lots.includes('tube')) { this.s.lots.push('tube'); this.keep(); }
    const n = this.s.hints.greet ?? 0; this.s.hints.greet = n + 1;
    await this.ui.voice(GREET[n ? 1 + ((n - 1) % (GREET.length - 1)) : 0], () => {
      const h = hint(this.s, this.id);
      if (!h.id) return { line: h.line, more: false };
      this.s.hints[h.id] = (this.s.hints[h.id] ?? 0) + 1; this.keep();
      return { line: h.line, more: h.more };
    });
    this.keep();
  }
  protected async inspect(i: Item) {
    if (!this.free || (await this.read(i))) return;
    sfx.pick(); this.ui.say(''); this.ui.teach(null);
    this.hand.take(i); this.chrome(); this.ui.holding(THINGS[i].name, THINGS[i].line);
    this.touch.held = { drag: (dx, dy) => this.hand.turn(dx, dy), tap: () => { if (!this.busy) this.poke(i); } };
    await tween(0.45, (k) => { this.hand.k = k; this.view.held = k; }, ease.out);
  }
  /** A key goes into its lock, turns, and is gone. `at` is the keyhole on `o`, and it looks along z. */
  protected async turnKey(i: Item, o: THREE.Object3D, at: V3) {
    const g = new THREE.Group(), k = itemModel(this.m, i); k.rotation.set(Math.PI / 2, 0, 0);
    // two fifths of it go in, whatever its length
    const b = new THREE.Box3().setFromObject(k), into = -b.min.z - (b.max.z - b.min.z) * 0.4; g.add(k); g.position.set(...at); o.add(g);
    await tween(0.45, (q) => { k.position.z = into + 0.1 * (1 - q); }); sfx.key(); await wait(0.15);
    await tween(0.45, (q) => { g.rotation.z = -Math.PI / 2 * q; }); await wait(0.25); release(g, this.m);
  }
  protected async putAway() {
    if (!this.hand.item || this.busy) return;
    this.touch.held = null; this.ui.holding(null); sfx.soft();
    await this.act(() => tween(0.3, (k) => { this.hand.k = 1 - k; this.view.held = 1 - k; }));
    this.hand.drop(); this.chrome();
  }
  /** A box that can be tapped from the middle of the room (or from any free spot given). */
  protected area(id: string, size: V3, at: V3, tap: (i: Item | null) => void, on?: () => boolean, rot?: V3, spots: string[] = ['hub']) { return this.touch.add(id, this.e.scene, size, at, { at: spots, tap, on, rot }); }
}
