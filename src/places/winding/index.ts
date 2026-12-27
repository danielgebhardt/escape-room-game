/** The Winding Room, played: a letter, a page that folds, a schedule, a machine that signs, a seal, the Mainspring, the first line of the ledger. */
import * as THREE from 'three';
import { loop, sfx } from '../../core/audio.ts';
import { ease, tween, wait } from '../../core/tween.ts';
import { Place, type House } from '../../game/place.ts';
import type { Drag } from '../../game/touch.ts';
import { TIME } from '../../gfx/fx.ts';
import { clamp, lerp, type V3 } from '../../gfx/geo.ts';
import { flat, folded, joins, N, STRIPS } from '../../puzzles/fold.ts';
import { enter, SCHEDULE } from '../../puzzles/schedule.ts';
import { LATE, MARKS, NOTCHES, pen, same } from '../../puzzles/signer.ts';
import type { PlaceId } from '../../story/book.ts';
import { BOOKS, BUILT } from '../../story/books.ts';
import { lot } from '../../story/lots.ts';
import type { Item, State } from '../../story/state.ts';
import { dawn, HER, LAST, ready, SLOANE } from '../../story/winding.ts';
import { appraise, contract, schedule, signature } from '../../ui/forms.ts';
import { buildWinding, type WindingScene } from './build.ts';
import { TOP } from './desk.ts';
import { badge, INTRO, margins, PAGEH } from './ink.ts';
import { CHAIR, CLOCKS, DESK, DIAL, DOOR, L, LECTERN, PAGE, PANES, SIGNER, SPRING, TUBE, W } from './plan.ts';
import { reach, SIGNER_AT, SWING } from './signer.ts';
import { BOUNDS, onDesk, onSigner, SPOTS } from './spots.ts';

const V = (v: V3) => new THREE.Vector3(...v);
const SWUNG = 2.5, NONE = 'Nothing of value';
/** how far the pendulums lean when nothing is going on: the weights stand beside their numbers */
const REST = 0.5;
/** ten past four */
const STOPPED = 250;

class Winding extends Place {
  /** how light it is, on its way to where the story is */
  private sky = -1;
  private hands = STOPPED;
  private folds = flat().map(Number);
  private drawing = false;
  /** somebody has seen enough of the pen */
  private hurry = false;

  constructor(house: House, readonly room: WindingScene) {
    super(house, 'winding', SPOTS, BOUNDS); this.roomy();
    this.noLines = ['That does nothing here, and I think we both knew it.', 'No. But I respect the attempt.', 'It does not belong there.', 'I have tried it. The room was very patient with me.'];
    this.ways(); this.hots();
    this.e.renderer.domElement.addEventListener('pointerdown', () => { if (this.drawing) this.hurry = true; }, { signal: this.over.signal });
  }

  // ---------------------------------------------------------------- starting, stopping
  set(s: State) {
    const r = this.room, w = s.winding, d = r.desk; this.s = s; this.drawing = false;
    this.sky = dawn(w); r.light(this.sky); this.hands = STOPPED; r.shell.clock(this.hands);
    const t = w.clause ? flat() : w.tucked; this.folds = t.map(Number); d.fold(this.folds); d.ears(t); this.ink(); d.turner.rotation.y = w.clause ? Math.PI : 0;
    d.slip.visible = w.slip === 2; d.seal.visible = w.wax; d.blob.scale.setScalar(1); d.stamp.visible = w.breath === 3; d.stub.visible = !w.wax; d.pool.visible = false; d.fire.on = 0; d.spoon.rotation.set(0, 0, 0); d.spoon.position.set(0.5, TOP + 0.118, 0.14);
    r.signer.clean(); r.signer.roll(0); r.signer.set(w.set); r.signer.lean(REST, REST); r.signer.show(w.marks, w.slip === 0);
    r.spring.tighten(w.wound ? 1 : 0.08); r.spring.swing.rotation.z = w.breath === 3 ? SWUNG : 0; r.spring.key.visible = w.wound; r.spring.key.rotation.z = 0;
    r.f.mail.breath.visible = w.breath === 1; r.f.mail.can.visible = true; this.book();
    this.sounds(); r.sun.shadow.needsUpdate = true; r.reflect([this.hand.at], 2);
    super.set(s);
  }
  protected arrive(_from: PlaceId | 'new' | null) {
    const w = this.s.winding;
    // what the page asks about has been met on the way here
    for (const l of SCHEDULE) if (BUILT.includes(l.room) && !this.s.lots.includes(l.lot)) this.s.lots.push(l.lot);
    if (w.done && !w.shown) return void this.end_();
    if (w.seen) return;
    w.seen = true; this.keep();
    void this.act(async () => {
      this.say('So this is where the house is wound. It is nearly quiet up here, and the coil in the middle is turning very slowly.'); await wait(5);
      sfx.jam(); this.say('Somebody is knocking on the front door, a long way down.'); await wait(3);
      sfx.tube(); await wait(1); sfx.put(); this.say('And there is mail, in the basket behind me. I think I know who it is from.');
    });
  }
  protected live(dt: number): boolean {
    const r = this.room, w = this.s.winding, t = TIME.value, to = dawn(w);
    r.carryTo(this.e.camera);
    let on = this.drawing;
    if (Math.abs(this.sky - to) > 0.0005) { this.sky = this.sky < to ? Math.min(to, this.sky + dt * (w.done ? 0.07 : 0.035)) : to; r.light(this.sky); on = true; if (this.sky === to) { r.sun.shadow.needsUpdate = true; r.reflect([this.hand.at], 2); } }
    if (w.wound) this.hands += dt / 20;
    r.shell.clock(this.hands);
    const v = w.wound ? 0.32 : 0.035; r.spring.turner.rotation.z = Math.sin(t * v * 0.7) * 0.05; r.spring.wheel.rotation.z = -t * v * 0.25; r.spring.small.forEach((g, i) => (g.rotation.z = t * v * [0.9, 1.25][i]));
    return on;
  }
  protected dispose() { this.room.dispose(); }
  protected chrome() {
    super.chrome(); if (this.over.signal.aborted) return;
    const on = this.free && this.view.spot.id === 'page' && !this.s.winding.clause;
    this.ui.closer(on ? 'Read it up close' : null, () => void this.large());
  }
  /** the page at reading size: the same folds, with letters that are big enough on any screen */
  private async large() {
    if (!this.free || this.s.winding.clause) return;
    await contract(this.ui, { title: 'Pettigrew & Sloane', sub: 'Contract, page nine of ten', lines: STRIPS, margin: margins(), tucked: () => this.s.winding.tucked, fold: (i, on) => { void this.tuck(i, on); return this.s.winding.clause; } }); this.chrome();
  }

  // ---------------------------------------------------------------- how things look
  private ink() { const w = this.s.winding; this.room.desk.ink(w.names.map((n) => (n ? lot(n).name : null)), w.dry); }
  private book() {
    const w = this.s.winding, mine = this.s.lots.map(lot).map((l) => [l.name, l.worth] as [string, string]);
    this.room.f.book.write(mine.slice(-19), w.first ? 1 : 0, w.first ? NONE : '', w.sign);
  }
  private sounds() { const w = this.s.winding; loop('sea', 0.05); loop('wind', w.done ? 0.02 : 0.06); }

  // ---------------------------------------------------------------- the mail
  private async mail(i: Item | null) {
    if (i) return this.wrong(i);
    const w = this.s.winding;
    if (w.breath === 1) {
      w.breath = 2; this.room.f.mail.breath.visible = false; this.keep(); sfx.pick();
      return this.say('The held breath from the scale in the first room. The label has changed. It says "Yours now."');
    }
    await this.ui.paper(w.done ? LAST : SLOANE); this.look('w-tube', true);
    if (!w.letter) { w.letter = true; this.keep(); this.say('He is right about one thing. Their copy goes from eight to ten, and I was told about a nine. The page must be on the desk.'); }
  }

  // ---------------------------------------------------------------- the page
  private async tuck(i: number, on: boolean) {
    const w = this.s.winding, d = this.room.desk, had = joins(w.tucked); if (w.clause) return;
    // pulling at a corner lets out every line that is tucked away in that place
    if (on) w.tucked[i] = true; else for (let k = i; k >= 0 && w.tucked[k]; k--) w.tucked[k] = false;
    const from = [...this.folds], to = w.tucked.map(Number), whole = folded(w.tucked); if (whole) w.clause = true; this.keep();
    d.ears(w.tucked); sfx.paper();
    await this.act(async () => {
      await tween(0.38, (k) => { this.folds = from.map((a, n) => lerp(a, to[n], k)); d.fold(this.folds); });
      if (!whole) { if (joins(w.tucked) > had) sfx.tick(1.6); return; }
      await wait(0.4); sfx.flutter(); sfx.right(); this.say('"Whatever the Appraiser enters in the ledger as being of no value shall remain with the house."'); await wait(6);
      this.say('It was there all along. And there is something on the back.'); await wait(1.4);
      const open = [...this.folds]; d.ears(flat()); sfx.paper(); await tween(0.9, (k) => { this.folds = open.map((a) => a * (1 - k)); d.fold(this.folds); });
      sfx.paper(); await tween(1.3, (k) => { d.turner.rotation.y = Math.PI * k; }); this.room.sun.shadow.needsUpdate = true; await wait(1.2);
      this.say('Clause nine. She has left lines for names, and every one of them says what a thing did for somebody.');
    });
  }
  private async smooth(i: Item | null) {
    if (i) return this.wrong(i);
    const w = this.s.winding, d = this.room.desk; if (w.clause) return void this.page(null);
    if (!w.tucked.includes(true)) return this.say('"Contract, page nine of ten." It is folded so often that every line has a crease above it and below it.');
    const from = [...this.folds]; w.tucked = flat(); this.keep(); d.ears(w.tucked); sfx.paper();
    await this.act(() => tween(0.5, (k) => { this.folds = from.map((a) => a * (1 - k)); d.fold(this.folds); }));
  }
  private async page(i: Item | null) {
    const w = this.s.winding;
    if (i === 'slip') return void this.paste();
    if (i === 'breath') return void this.seal();
    if (i === 'ember') { this.ui.select(null); sfx.soft(); return this.say('That is the only page of its kind. I am not going to hold a flame to it.'); }
    if (i) return this.wrong(i);
      const lines = SCHEDULE.map((l) => {
      const c = document.createElement('canvas'); c.width = c.height = 126; badge(c.getContext('2d')!, l.room, 63, 63, 58);
      return { text: l.text, badge: c, choices: this.s.lots.map(lot).filter((q) => BOOKS[l.room].lots.includes(q)).map((q) => ({ id: q.id, name: q.name, note: q.note })) };
    });
    const was = ready(w);
    await schedule(this.ui, {
      title: 'Clause Nine', sub: INTRO, lines, names: () => w.names, dry: () => w.dry,
      enter: (n, id) => {
        const r = enter({ names: w.names, dry: w.dry }, n, id); w.names = r.f.names; w.dry = r.f.dry; this.keep(); this.ink();
        if (ready(w)) { sfx.great(); return 'All of the ink has dried. Every name is right.'; }
        if (r.dried) { sfx.right(); return 'Some of the names have dried, and they are here to stay.'; }
        return w.names.every((q, k) => q || w.dry[k]) ? 'The ink stays wet. Something in here is not right yet.' : 'The ink is still wet.';
      },
    });
    if (!was && ready(w)) this.say(w.slip === 1 ? 'The names are in. Below them there is a place for a signature, and I happen to have one.' : 'The names are in. Below them it says "Countersigned, O. Vane," and there is nothing there.');
    else if (ready(w)) this.say(w.slip < 2 ? 'The place for the countersignature is still empty.' : !w.wax ? 'All that is missing is the seal. There is a stub of red wax in the spoon.' : w.breath < 3 ? 'The wax is soft. "Sealed with her breath," it says.' : 'Named, countersigned and sealed. I can still hear it: "Sign it with your own name."');
  }
  private async paste() {
    const w = this.s.winding, d = this.room.desk; this.ui.select(null);
    if (!w.clause) { sfx.soft(); return this.say('This side of the page has no room for a signature.'); }
    if (!ready(w)) { sfx.soft(); return this.say('She would not have signed a form with empty lines in it, and neither should I. The names come first.'); }
    await this.act(async () => {
      if (this.view.spot.id !== 'page') await this.view.go('page');
      w.slip = 2; w.breath = 1; this.keep(); d.slip.visible = true; const z = d.slip.position.z;
      await tween(0.6, (k) => { d.slip.position.z = z - 0.12 * (1 - k); }, ease.in); d.slip.position.z = z; sfx.put(); sfx.right();
      this.say('Countersigned, O. Vane. It is on there for good now.'); await wait(3);
      sfx.tube(); await wait(1); sfx.put(); this.room.f.mail.breath.visible = true; this.say('Something small has just arrived in the basket by the door. It landed very softly.');
    });
  }
  private async melt(i: Item | null) {
    const w = this.s.winding, d = this.room.desk;
    if (i && i !== 'ember') return this.wrong(i);
    if (!i) {
      if (this.look('w-spoon')) return;
      return this.say(w.wax ? 'The spoon is empty. There is a little red left at the edge.' : this.s.has.includes('ember') ? 'The burner under the spoon is not lit, and the wax is hard.' : 'The burner under the spoon is not lit. I left my ember in the hall, on the bracket.');
    }
    this.ui.select(null);
    if (w.wax) { sfx.soft(); return this.say('There is no wax left to melt.'); }
    if (w.slip !== 2) { sfx.soft(); return this.say('The wax would melt, and then I would be standing here with nothing to seal. The page is not ready for it.'); }
    await this.act(async () => {
      if (this.view.spot.id !== 'spoon') await this.view.go('spoon');
      w.wax = true; this.keep(); sfx.fire(); await tween(0.6, (k) => { d.fire.on = k; }); this.say('The ember is happy to help. The wax goes soft, and then it gives up entirely.');
      d.pool.visible = true; await tween(2.4, (k) => { d.stub.scale.setScalar(1 - k); d.pool.scale.setScalar(Math.max(0.01, k)); }); d.stub.visible = false; d.stub.scale.setScalar(1); await tween(0.4, (k) => { d.fire.on = 1 - k; });
      await this.view.go('page');
      // over to the page, and pour
      const p0 = d.spoon.position.clone(), p1 = new THREE.Vector3(0.19, PAGE.y - PAGEH + 0.2, PAGE.z + 0.07);
      await tween(0.9, (k) => { d.spoon.position.lerpVectors(p0, p1, k); d.spoon.position.y += Math.sin(k * Math.PI) * 0.06; }); await tween(0.4, (k) => { d.spoon.rotation.x = -k; });
      d.pool.visible = false; d.seal.visible = true; d.stamp.visible = false; sfx.soft(); await tween(1.1, (k) => { d.blob.scale.setScalar(Math.max(0.02, k)); }, ease.out);
      await tween(0.3, (k) => { d.spoon.rotation.x = -(1 - k); }); await tween(0.8, (k) => { d.spoon.position.lerpVectors(p1, p0, k); }); d.spoon.position.copy(p0); sfx.put();
      this.say('The wax is on the page, and it is still soft. "Sealed with her breath," it says beside it.');
    });
  }
  private async seal() {
    const w = this.s.winding, d = this.room.desk; this.ui.select(null);
    if (!w.wax) { sfx.soft(); return this.say('There is no wax on the page yet. I would only be letting it out for nothing.'); }
    await this.act(async () => {
      if (this.view.spot.id !== 'page') await this.view.go('page');
      w.breath = 3; this.keep(); sfx.cork(); await wait(0.6); loop('wind', 0.16); sfx.shimmer(); this.sounds(); await wait(1.2);
      this.ui.say(HER, 8); d.stamp.visible = true; await tween(2.2, (k) => { d.stamp.scale.set(1, 1, Math.max(0.01, k)); d.stamp.position.z = -0.006 * (1 - k); }); await wait(5.8);
      sfx.right(); this.say('The wax has set. There is a moth in it, and I did not put it there.'); await wait(3.2);
      await this.view.go('spring'); await wait(0.4); sfx.gear(); await tween(0.9, (k) => { this.room.spring.swing.rotation.z = SWUNG * k; }, ease.back); sfx.put();
      this.say('The brass cover on the Mainspring has swung aside. There is a square shaft behind it.');
    });
  }

  // ---------------------------------------------------------------- the signing machine
  private notch(y: number) { return clamp(Math.round(1 + (reach(1) - (y - SIGNER_AT.pivot) / Math.cos(SWING * REST)) / (reach(1) - reach(2))), 1, NOTCHES); }
  private weigh(side: 0 | 1, n: number) { const t = this.s.winding.set, k = side ? 'up' : 'across'; if (t[k] === n) return false; t[k] = n; this.room.signer.set(t); sfx.notch(); return true; }
  /** how high a weight stands */
  private high(side: 0 | 1) { const t = this.s.winding.set; return SIGNER_AT.pivot + reach(side ? t.up : t.across) * Math.cos(SWING * REST); }
  /** the weight follows the finger from wherever that took hold of it, and its number stands clear of the thumb */
  private slide(side: 0 | 1): Drag {
    const x = SIGNER[0] - 0.05, plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -x), p = new THREE.Vector3(), y0 = this.high(side); let off: number | null = null;
    return { move: (_x, _y, ray) => { if (!ray.intersectPlane(plane, p)) return; off ??= y0 - p.y; this.weigh(side, this.notch(p.y + off)); this.count(side); }, end: () => this.keep() };
  }
  private count(side: 0 | 1) { const t = this.s.winding.set, q = this.touch.where(side ? 'up' : 'across'); if (q) this.ui.count(side ? t.up : t.across, q.x, q.y); }
  private async pull() {
    const w = this.s.winding, g = this.room.signer, set = { ...w.set }; if (this.drawing) return;
    await this.act(async () => {
      this.drawing = true; this.hurry = false; g.clean(); this.look('w-signer', true); sfx.notch(); void tween(0.3, (k) => { g.push.position.y = SIGNER_AT.base + 0.002 - 0.008 * Math.sin(k * Math.PI); });
      const [u0, v0] = pen(set, 0); await tween(0.35, (k) => g.lean(lerp(REST, u0, k), lerp(REST, v0, k)));
      let a = 0, beat = [0, 0];
      // a tap on the way, and it is done at once
      for (let i = 0; i < 20 && a < 1; i++) await tween(this.hurry ? 0.01 : 0.32, (q) => {
        const k = this.hurry ? 1 : (i + q) / 20, [u, v] = pen(set, k); g.lean(u, v); if (k > a) { g.line(set, a, k); a = k; }
        [set.across, set.up].forEach((n, q) => { const b = Math.floor(k * n * 2 - (q ? set.late / 4 : 0)); if (b !== beat[q]) { beat[q] = b; if (!this.hurry) sfx.tick(q ? 0.7 : 1.1); } });
      }, ease.lin);
      await tween(0.35, (k) => g.lean(lerp(u0, REST, k), lerp(v0, REST, k))); this.drawing = false;
      const hit = MARKS.findIndex((q) => same(q, set)), next = hit >= 0 && hit === w.marks;
      if (next) {
        w.marks++; this.keep(); await wait(0.4); sfx.right(); g.show(w.marks, w.slip === 0);
        this.say(w.marks === 1 ? 'That is the first of the three. The machine has copied it onto the slip below.' : w.marks === 2 ? 'That is the second one, and it has gone onto the slip next to the first.' : 'And there is the third. The slip has the whole signature on it now.'); await wait(1.6);
      } else for (let i = 0; i < 6 && !(this.hurry && i > 1); i++) await wait(0.3); // long enough to compare it with the plate
      sfx.slide(0.9); await tween(0.9, (k) => { g.roll(k); g.wipe(k); }, ease.lin); g.clean(); if (!next) g.line(set, 0, 1, true); await tween(0.4, (k) => g.roll(1 - k)); g.roll(0);
      if (next) return;
      if (hit >= 0 && w.marks === MARKS.length) this.say('Very neat. The slip already has that one.');
      else if (hit >= 0 && hit < w.marks) this.say('That is one of hers, but it is on the slip already.');
      else if (hit > w.marks) this.say('That is one of hers. But she signed from the top left, and another one comes before it.');
      else if (this.once('w-wrong')) this.say('A roller has wiped it away, all but a gray trace. The machine is particular about her handwriting.');
    });
    this.keep();
  }
  private takeSlip() {
    const w = this.s.winding; if (w.marks < MARKS.length) return this.say(w.marks ? 'The slip is not finished. The plate above shows what is still missing.' : 'A blank slip of gummed paper. The machine is holding on to it.');
    w.slip = 1; this.room.signer.show(3, false); this.keep(); sfx.pick(); this.say('Ottoline Vane’s signature, in her own hand. More or less.');
  }

  // ---------------------------------------------------------------- the Mainspring
  private async wind(i: Item | null) {
    const w = this.s.winding, g = this.room.spring;
    if (w.wound) { if (i) return this.wrong(i); return this.say('It is wound, and the key is staying where it is. It looks at home there.'); }
    if (w.breath !== 3) { this.ui.select(null); sfx.soft(); return this.say(i === 'windkey' ? 'There is a brass cover over the shaft, and it will not move. "Property of (to be settled)."' : 'A brass cover sits over the middle of the spring. It says "Property of," and below that, "to be settled."'); }
    if (i !== 'windkey') { if (i) return this.wrong(i); return this.say('A square shaft. I have been carrying a key around all night that is just that size.'); }
    this.ui.select(null);
    await this.act(async () => {
      if (this.view.spot.id !== 'spring') await this.view.go('spring');
      w.wound = true; this.keep(); const z = g.key.position.z; g.key.visible = true; await tween(0.6, (k) => { g.key.position.z = z + 0.2 * (1 - k); }); g.key.position.z = z; sfx.key(); await wait(0.7);
      this.say('It fits. It always has.');
      for (let n = 0; n < 5; n++) { sfx.wind(); await tween(1.15, (k) => { g.key.rotation.z = -Math.PI * (n + k); g.tighten(lerp(0.08, 1, (n + k) / 5)); }); await wait(0.12); }
      g.key.rotation.z = 0; sfx.bolt(); await wait(0.6); this.look('w-spring', true); sfx.great();
      void this.view.go('clock'); await wait(1.2); const h = this.hands; await tween(2, (k) => { this.hands = h + k * 1.5; }); sfx.ding();
      this.say('The great clock has started. It is eleven past four, for the first time in seven years.'); await wait(4.6);
      await this.view.go('hub', { faceTo: V([LECTERN[0], 1.3, LECTERN[2]]) }); this.say('Something is moving on the first page of my ledger.');
    });
  }

  // ---------------------------------------------------------------- the first line
  private async lot1(i: Item | null) {
    if (i) return this.wrong(i);
    const w = this.s.winding;
    if (w.done) { await this.lastCard('Back to the room'); return this.say('Lot 1, the Appraiser. Nothing of value. It is the nicest thing anybody has ever written about me, and I wrote it.'); }
    if (!w.wound) { if (!this.look('w-lectern')) this.say('There is ink all over the first line. It was like that when I got the book.'); return; }
    if (!w.first) {
      if (this.once('w-blot')) await this.act(async () => {
        sfx.shimmer(); this.say('The ink is lifting off the page.'); const mine = this.s.lots.map(lot).map((l) => [l.name, l.worth] as [string, string]).slice(-19);
        let last = -1; await tween(3, (k) => { const q = Math.round(k * 24) / 24; if (q !== last) { last = q; this.room.f.book.write(mine, q, '', ''); } }); await wait(0.8); this.say('Lot 1: The Appraiser. One of one. Made by O. Vane.'); await wait(4.2);
      });
      const ok = await appraise(this.ui, { name: 'The Appraiser', note: 'One of one. Made by O. Vane, who could not be prouder.', choices: ['600 pounds', '11 pence, for parts', 'Not for sale', 'As agreed', NONE], take: (c) => c === NONE ? null : /\d/.test(c) ? 'The ink runs off the page. A thing with a price can be sold, and this one is not going on a cart.' : 'The ink will not hold. The firm would argue about that, and clause nine only knows one answer.' });
      if (!ok) { this.room.f.book.write(this.s.lots.map(lot).map((l) => [l.name, l.worth] as [string, string]).slice(-19), 1, '', ''); return; }
      w.first = true; this.keep(); this.book(); sfx.right();
      await this.act(async () => { this.say('"Nothing of value." So I shall remain with the house. That is how it is written.'); await wait(4.4); });
    }
    const path = await signature(this.ui); if (!path) return this.say('It is my name. I can take a moment over it.');
    w.sign = path; w.done = true; w.ended = this.s.time; this.keep(); this.book(); sfx.pen();
    await this.end_();
  }
  /** How it ends. Whoever leaves in the middle sees it again. */
  private async end_() {
    const s = this.s;
    await this.act(async () => {
      await wait(1.2); sfx.great(); this.sounds(); await wait(1); await this.view.go('clock', { time: 2.4 }); this.say('Outside, it is getting light.'); await wait(6.5);
      this.look('w-view', true); sfx.tube(); await wait(1); sfx.put(); this.say('One more for the basket. It came up slowly.'); await wait(2.6); await this.view.go('tube');
      await this.ui.paper(LAST); await wait(0.6); await this.view.go('hub', { faceTo: V([0, 2, -L]) });
      sfx.tube(); sfx.mutter(10); this.say('"Breakfast is at seven," says Mr. Harrow.'); await wait(3.6); this.say('I looked for a reason to say no, as I usually do. I could not find one.'); await wait(6);
    });
    await this.lastCard('Stay for the morning');
    s.winding.shown = true; this.keep();
    this.say('I think I will stay and look around for a while. There is no hurry any more.');
  }

  // ---------------------------------------------------------------- what can be tapped
  private ways() {
    const a = (id: string, size: V3, at: V3, spot: string, lot?: string) => { const h = this.area(id, size, at, () => { void this.walk(spot, lot); }); h.to = () => spot; h.clear = id.startsWith('@view'); };
    a('@spring', [1.4, 1.9, 0.5], [0, 1.4, SPRING[2]], 'spring', 'w-spring'); a('@clock', [3.4, 1.4, 0.05], [0, DIAL.y + 1.0, -L], 'clock', 'w-clock'); a('@clock2', [3.4, 2.4, 0.02], [0, DIAL.y - 0.3, -L - 0.03], 'clock', 'w-clock');
    a('@desk', [0.8, 0.95, 1.5], [DESK[0], 0.45, DESK[2]], 'desk'); a('@page', [0.12, 0.62, 0.5], [DESK[0] + PAGE.z, 1.26, DESK[2]], 'page', 'w-contract'); a('@signer', [0.55, 2.05, 1.2], [SIGNER[0], 1.02, SIGNER[2]], 'signer', 'w-signer');
    a('@tube', [0.42, 1.5, 0.5], [TUBE[0] + 0.14, 1.4, TUBE[2]], 'tube'); a('@ledger', [0.7, 0.42, 0.75], [LECTERN[0], 1.06, LECTERN[2]], 'ledger'); a('@stand', [0.3, 0.85, 0.3], [LECTERN[0], 0.42, LECTERN[2]], 'ledger');
    a('@clocks', [1.7, 0.5, 0.25], [CLOCKS[0], CLOCKS[1] + 0.1, L - 0.1], 'clocks', 'w-clocks'); a('@plan', [0.5, 0.7, 0.05], [0.05, 1.5, L - 0.02], 'plan', 'w-plan'); a('@hook', [0.3, 0.4, 0.16], [DOOR.x - DOOR.w / 2 - 0.34, 1.5, L - 0.06], 'hook', 'w-hook');
    a('@chair', [0.55, 1.05, 0.55], [CHAIR[0], 0.5, CHAIR[2]], 'chair', 'w-chair'); a('@jar', [0.3, 0.32, 0.75], [W - 0.14, 0.98, 1.92], 'jar', 'w-springs');
    PANES.forEach((p, i) => a(`@view${i}`, [0.1, 1.5, 0.85], [p.side * W, 1.7, p.z], `view${i}`));
    this.area('@door', [DOOR.w, DOOR.h, 0.1], [DOOR.x, DOOR.h / 2, L], () => { void this.act(async () => { sfx.creak(); await wait(0.3); }).then(() => this.house.travel('nursery')); }, () => BUILT.includes('nursery'));
  }
  private hots() {
    const t = this.touch, T = this.e.scene, r = this.room, d = r.desk;
    const add = (id: string, size: V3, at: V3, spots: string[], tap: (i: Item | null) => void, o: { on?: () => boolean; first?: boolean; parent?: THREE.Object3D; rot?: V3; drag?: () => Drag } = {}) => t.add(id, o.parent ?? T, size, at, { at: spots, tap, on: o.on, first: o.first, rot: o.rot, drag: o.drag && (() => o.drag!()) });
    const see = (id: string, size: V3, at: V3, spots: string[], lot: string) => add(id, size, at, spots, (i) => { if (i) this.wrong(i); else this.look(lot); });
    const w = () => this.s.winding, go = (spot: string, f: (i: Item | null) => unknown) => (i: Item | null) => { if (i) f(i); else void this.walk(spot); };
    // the desk
    add('paper', [0.06, 0.62, 0.46], [DESK[0] + PAGE.z, 1.22, DESK[2]], ['desk'], (i) => { if (i) void this.page(i); else void this.walk('page', 'w-contract'); }, { on: () => true });
    add('spoon', [0.22, 0.24, 0.34], onDesk([0.56, TOP + 0.09, 0.14]), ['desk', 'page'], go('spoon', (i) => void this.melt(i))); add('wax', [0.2, 0.24, 0.3], onDesk([0.54, TOP + 0.09, 0.14]), ['spoon'], (i) => void this.melt(i));
    see('cups', [0.2, 0.12, 0.32], onDesk([-0.24, TOP + 0.05, 0.22]), ['desk'], 'w-cup'); add('lamp', [0.16, 0.36, 0.16], onDesk([-0.55, TOP + 0.18, -0.08]), ['desk'], (i) => { if (i) this.wrong(i); else this.say('A lamp, lit and trimmed. Somebody has kept the oil topped up for seven years.'); });
    for (let i = 0; i < N; i++) {
      add(`strip${i}`, [PAGE.w, PAGE.line * 0.96, 0.012], [0, -PAGE.line / 2, 0], ['page'], (it) => { if (it) void this.page(it); else void this.tuck(i, true); }, { parent: d.strips[i].g, on: () => !w().clause && !w().tucked[i] });
      add(`ear${i}`, [0.075, 0.05, 0.02], [0.012, 0, 0.004], ['page'], () => void this.tuck(i, false), { parent: d.strips[i].ear, first: true, on: () => !w().clause && w().tucked[i] && !w().tucked[i + 1] });
    }
    add('head', [PAGE.w, PAGE.head, 0.012], [0, -PAGE.head / 2, 0], ['page'], (i) => void this.smooth(i), { parent: d.lines, on: () => !w().clause }); add('back', [PAGE.w, PAGEH, 0.02], [0, -PAGEH / 2, 0], ['page'], (i) => void this.page(i), { parent: d.turner, on: () => w().clause });
    // the machine
    for (const side of [0, 1] as const) { const x = (side ? 1 : -1) * SIGNER_AT.x; add(side ? 'up' : 'across', [0.16, 0.56, 0.32], onSigner([x, SIGNER_AT.pivot + 0.24, 0.04]), ['signer'], (i) => { if (i) this.wrong(i); }, { drag: () => this.slide(side) }).tap = (i, hit) => { if (i) return this.wrong(i); const t = w().set, n = side ? t.up : t.across; if (!this.weigh(side, clamp(n + (hit.y > this.high(side) ? -1 : 1), 1, NOTCHES))) sfx.soft(); this.count(side); this.keep(); }; }
    add('late', [0.06, 0.22, 0.22], onSigner([0, SIGNER_AT.dial, -0.09]), ['signer'], (i) => { if (i) return this.wrong(i); const q = w().set; q.late = (q.late + 1) % LATE.length; r.signer.set(q); sfx.notch(); this.keep(); });
    add('push', [0.16, 0.1, 0.18], onSigner([0, SIGNER_AT.base + 0.02, 0.13]), ['signer'], (i) => { if (i) this.wrong(i); else void this.pull(); }, { first: true });
    add('slip', [0.05, 0.11, 0.19], onSigner([0, SIGNER_AT.slip, -0.09]), ['signer', 'plate'], (i) => { if (i) this.wrong(i); else if (w().slip) this.say('The slot for the slip is empty.'); else this.takeSlip(); });
    add('plate', [0.04, 0.17, 0.3], onSigner([0, SIGNER_AT.plate, -0.1]), ['signer', 'plate'], (i) => { if (i) this.wrong(i); else if (this.view.spot.id !== 'plate') void this.walk('plate', 'w-signer'); else this.say('"For Correspondence." Under that is her signature: an O, a V, and a long knot below them.'); });
    add('sheet', [0.04, 0.32, 0.32], onSigner([0, SIGNER_AT.sheet.y, -0.09]), ['signer', 'plate'], (i) => { if (i) this.wrong(i); else this.say('A sheet of paper, and a pen on two rails. One rail goes from side to side, and the other goes up and down.'); });
    // the Mainspring
    add('shaft', [0.26, 0.26, 0.2], [0, SPRING[1], SPRING[2] + 0.19], ['spring', 'shaft'], (i) => void this.wind(i), { first: true }); see('coil', [1.3, 1.3, 0.2], SPRING, ['spring'], 'w-spring'); add('gauge', [0.26, 0.26, 0.06], [0, SPRING[1] + 0.76, SPRING[2] + 0.12], ['spring'], (i) => { if (i) this.wrong(i); else this.say(w().wound ? 'The needle points straight at "Wound."' : 'A gauge with "Wound" at one end and "Down" at the other. The needle is well into the red.'); }, { first: true });
    // the rest
    add('mail', [0.42, 0.34, 0.42], [TUBE[0] + 0.14, TUBE[1] - 0.04, TUBE[2]], ['tube'], (i) => void this.mail(i)); see('pipe', [0.2, 0.9, 0.2], [TUBE[0] + 0.07, 1.75, TUBE[2]], ['tube'], 'w-tube');
    add('book', [0.6, 0.5, 0.6], [LECTERN[0], 1.06, LECTERN[2]], ['ledger'], (i) => void this.lot1(i));
    see('clocks', [1.7, 0.5, 0.25], [CLOCKS[0], CLOCKS[1] + 0.1, L - 0.1], ['clocks'], 'w-clocks'); see('plan', [0.5, 0.7, 0.05], [0.05, 1.5, L - 0.02], ['plan', 'clocks'], 'w-plan'); see('hook', [0.3, 0.4, 0.16], [DOOR.x - DOOR.w / 2 - 0.34, 1.5, L - 0.06], ['hook'], 'w-hook');
    see('chair', [0.55, 1.05, 0.55], [CHAIR[0], 0.5, CHAIR[2]], ['chair'], 'w-chair'); see('springs', [0.3, 0.32, 0.75], [W - 0.14, 0.98, 1.92], ['jar'], 'w-springs'); see('dial', [3.3, 3.3, 0.05], [0, DIAL.y, -L], ['clock'], 'w-clock');
    PANES.forEach((p, i) => add(`view${i}`, [0.1, 1.5, 0.85], [p.side * W, 1.7, p.z], [`view${i}`], (it) => { if (it) this.wrong(it); else if (w().done) this.look('w-view'); else this.say(dawn(w()) < 0.4 ? 'It is dark out there. I can hear the sea, a long way down.' : 'There is a line of light along the edge of the sea. It was not there before.'); }));
  }
}
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> { const r = await buildWinding(house.e, house.m, step); await step(0.92); return new Winding(house, r); }
