/** The Nursery of Unfinished Things, played: a small appraiser, what she charges, and the three things that kept falling out of her. */
import * as THREE from 'three';
import { loop, sfx } from '../../core/audio.ts';
import { ease, tween, wait } from '../../core/tween.ts';
import { Place, type House } from '../../game/place.ts';
import { TIME } from '../../gfx/fx.ts';
import { clamp, lerp, type V3 } from '../../gfx/geo.ts';
import { COLS, HOLDS, MOST, SHELF } from '../../puzzles/cabinet.ts';
import { PIECES, price, reckon, sold, soldAt, toyAt } from '../../puzzles/pricing.ts';
import { PACE, struck } from '../../puzzles/watched.ts';
import { bumps, swap } from '../../puzzles/zoetrope.ts';
import type { PlaceId } from '../../story/book.ts';
import { BOOKS as STORY, BUILT } from '../../story/books.ts';
import { allSet, LEDGERS, MARBLES, pence, POSTED2, YOU, type Marble, type Near } from '../../story/nursery.ts';
import type { Item, State } from '../../story/state.ts';
import { buildNursery, type NurseryScene } from './build.ts';
import { ROLL, TAG } from './case.ts';
import { place } from './drum.ts';
import { CHESTY, SLOT } from './her.ts';
import { BOOKS, CASE, CELL, COUNTER, CRADLE, DOOR, EAST, from, HORSE, KITE, L, MAIL, MIRROR, MOON, PEGS, PEGZ, ROUND, ROUNDR, SHE, SKETCH, SLOPE, STAIRS, STAND, STEP, STOVE, TABLE, TABLEH, TOP, WEST } from './plan.ts';
import { BOUNDS, cell, cellSpot, SPOTS } from './spots.ts';
import { BASE, TALL } from './toys.ts';

const V = (v: V3 | number[]) => new THREE.Vector3(v[0], v[1], v[2]);
const at = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const ITEM: Record<Marble, Item> = { heed: 'heedmarble', use: 'usemarble', time: 'timemarble' };
const KIND: Partial<Record<Item, Marble>> = { heedmarble: 'heed', usemarble: 'use', timemarble: 'time' };
/** what she says about a thing that is held out to her: what it costs, and the line */
const OFFERS: Partial<Record<Item, [number, string]>> = {
  ember: [4, '"Four pence," she says. That is for the bottle. She has not noticed the fire in it.'], windkey: [9, '"Nine pence," she says, and she gives it back to me very carefully.'],
  dustsheet: [1, '"One penny," she says. She holds on to a corner of it a little longer than she needs to.'], towerkey: [0, '"Nothing," she says, and pushes it back to me.'],
};
/** where the one lamp that moves goes, and how bright it is there */
const LAMPS: Record<string, [V3, number]> = { cradle: [[CRADLE[0] - 0.75, 1.45, CRADLE[2] + 0.1], 1.6], mirror: [[MIRROR[0] - 0.42, 1.5, MIRROR[2] + 0.5], 3.2], kite: [[KITE[0] + 0.9, 1.2, KITE[2] + 0.3], 1.8], ledgers: [[-1.15, 1.35, BOOKS[2] + 0.3], 1.5], horse: [[HORSE[0] - 0.9, 1.5, HORSE[2] - 0.5], 1.8], sketches: [[0.75, 1.75, SKETCH[2] - 0.35], 1.3], stand: [[STAND[0] + 0.7, 1.7, STAND[2] + 1], 1.2], door: [[0.7, 1.7, -5.3], 1], lock: [[0.7, 1.4, -5.6], 0.7] };
const CELLS = SHELF.map((_, i) => cellSpot(i));

class Nursery extends Place {
  /** a piece picked on the counter, or a card on the rack: tap another to change them over */
  private pick: { row: number; place: number } | null = null;
  private card: number | null = null;
  private counts = 0;
  /** the little door of the clock in the cradle */
  private flap = 0;
  private flapTo = 0;
  private watched = true;
  private tickT = 0;
  private castNow = true;
  private envDue = 0;
  /** where she looks: at you, or at something */
  private gaze: THREE.Vector3 | null = null;
  private blink = 3;
  /** how far she is awake */
  private awake = 0;
  private rock = 0;

  constructor(house: House, readonly room: NurseryScene) {
    super(house, 'nursery', SPOTS, BOUNDS); this.roomy();
    this.ways(); this.hots();
    this.noLines = ['That does nothing here. The toys looked hopeful for a moment.', 'No. But I respect the attempt.', 'It does not belong there.', 'I have tried it. Eighteen toys are pretending that they did not see.'];
  }

  // ---------------------------------------------------------------- starting, stopping
  set(s: State) {
    const r = this.room, n = s.nursery; this.s = s; this.pick = null; this.card = null; this.gaze = null; this.rock = 0;
    this.shelve(); this.tags();
    r.her.chest(n.sold ? 1 : 0); for (const k of MARBLES) { const g = r.her.marbles[k]; g.visible = n.marbles[k] === 2; g.position.x = SLOT[k]; r.loose[k].visible = false; }
    this.awake = n.wound ? 1 : 0; r.her.lids(this.awake); r.her.key.visible = !n.key; r.counter.till.set(n.key ? 0 : n.priced ? YOU.stuff + YOU.turns : null);
    r.mine.g.visible = false; r.winder.visible = false;
    n.strip.forEach((c, i) => this.lay(c, i)); r.drum.show(n.strip[0]);
    for (let i = 0; i < SHELF.length; i++) { r.shelf.door(i, n.opened.includes(i) ? 1 : 0, i === HOLDS); r.shelf.tag(i, n.tags[i], n.opened.includes(i)); }
    r.stand.sheet.visible = n.cloth === 0; r.cradle.over.visible = n.cloth === 2; r.cradle.over.scale.setScalar(1); r.cradle.set(n.clock); this.flap = this.flapTo = 0; r.cradle.flap.rotation.y = 0; this.watched = true;
    r.mirror.turn(n.mirror ? 1 : 0); r.mail.can.visible = n.letter > 0; r.shell.pane.material.uniforms.lamp.value = n.letter === 2 ? 1 : 0; r.shell.leaf.rotation.y = n.up ? 1.3 : 0; r.horse.body.rotation.x = 0;
    loop('works', n.wound ? 0.012 : 0);
    r.key.shadow.needsUpdate = true; this.castNow = true; r.reflect([this.hand.at, r.mirror.glass], 2);
    super.set(s);
  }
  protected arrive(from_: PlaceId | 'new' | null) {
    const n = this.s.nursery;
    if (from_ === 'winding') { void this.view.go('hub', { time: 0.01, faceTo: V([-0.6, 1.4, 0]) }); return; }
    if (n.seen) return;
    n.seen = true; this.keep();
    void this.act(async () => { this.say('A long room under the roof, full of toys that nobody finished. Somebody small is sitting behind a counter at the far end.'); await wait(3); });
  }
  protected live(dt: number): boolean {
    const r = this.room, t = TIME.value, n = this.s.nursery, c = this.e.camera; let busy = false;
    r.carryTo(c); r.pts.stove.intensity = r.base.stove * (0.9 + 0.1 * Math.sin(t * 5.3) * Math.sin(t * 2.1)); r.pts.hall.intensity = r.base.hall * (0.97 + 0.03 * Math.sin(t * 6.1));
    r.small.moon.rotation.y = -0.25 + Math.sin(t * 0.4) * 0.35;
    // she follows you with her eyes, and now and then she blinks
    const head = r.her.head, to = (this.gaze ?? c.position).clone().sub(V(at(SHE, [0, 1.24, 0]))), yaw = Math.atan2(to.x, to.z), nod = Math.atan2(to.y, Math.hypot(to.x, to.z)), k = 1 - Math.exp(-dt * 5), a = this.awake, front = Math.abs(yaw) < 1.5;
    head.rotation.order = 'YXZ'; head.rotation.y = lerp(head.rotation.y, a * (front ? clamp(yaw, -0.75, 0.75) * 0.75 : 0), k); head.rotation.x = lerp(head.rotation.x, lerp(0.24, -clamp(nod, -0.7, 0.4) * 0.7, a), k); head.rotation.z = lerp(head.rotation.z, a ? Math.sin(t * 0.31) * 0.02 : 0.05, k);
    for (const e of r.her.eyes) { e.globe.rotation.y = lerp(e.globe.rotation.y, a * (front ? clamp(yaw - head.rotation.y, -0.35, 0.35) : 0), k * 1.5); e.globe.rotation.x = lerp(e.globe.rotation.x, a * clamp(-nod - head.rotation.x, -0.3, 0.3), k * 1.5); }
    if (a === 1) { this.blink -= dt; if (this.blink < 0.16) r.her.lids(Math.abs(this.blink - 0.08) / 0.08); if (this.blink < 0) { this.blink = 2.4 + Math.random() * 4; r.her.lids(1); } }
    // the clock in the cradle runs only while nobody looks at it
    if (n.cloth !== 2 && this.playing) {
      const p = r.cradle.clock.getWorldPosition(new THREE.Vector3()), f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), seen = f.intersectsSphere(new THREE.Sphere(p, 0.09));
      if (!seen) { const b = n.clock + dt * PACE; if (struck(n.clock, b)) { this.flapTo = this.flap = 1; sfx.pan(); } n.clock = b % 720; r.cradle.set(n.clock); }
      else if (!this.watched && this.flapTo) { this.flapTo = 0; sfx.notch(); if (this.view.spot.id === 'cradle' && this.once('n-shut')) setTimeout(() => { if (this.playing) this.say('The little door above the dial was open. It shut as soon as I looked.'); }, 300); }
      this.watched = seen; if (this.flap !== this.flapTo) { this.flap = this.flapTo ? 1 : Math.max(0, this.flap - dt * 6); busy = true; }
      r.cradle.flap.rotation.y = -1.7 * this.flap;
    }
    if (n.cloth === 2 && this.view.spot.id === 'cradle' && (this.tickT -= dt) < 0) { this.tickT = 0.5; sfx.tick(0.5); }
    if (this.rock > 0) { this.rock = Math.max(0, this.rock - dt * 0.28); r.horse.body.rotation.x = Math.sin(t * 4.2) * 0.13 * this.rock; busy = true; this.castNow = true; }
    if (this.castNow) { r.key.shadow.needsUpdate = true; this.castNow = false; }
    if (this.envDue > 0 && !this.view.moving && !this.busy && (this.envDue -= dt) <= 0) r.reflect([this.hand.at, r.mirror.glass], 1);
    if (r.mirror.me.visible) r.mirror.me.position.set(Math.min(c.position.x, MIRROR[0] - 0.45), 0, c.position.z);
    // one lamp goes along to whatever is far from the others
    { const w = LAMPS[this.view.spot.id] ?? LAMPS.cradle, l = r.pts.cradle, there = l.position.distanceTo(V(w[0])) < 0.01, q = 1 - Math.exp(-dt * 9); l.intensity = lerp(l.intensity, there ? w[1] : 0, q); if (!there && l.intensity < 0.1) l.position.set(...w[0]); }
    return busy;
  }
  protected dispose() { this.room.dispose(); }

  // ---------------------------------------------------------------- how things look
  private spotOf(row: number, p: number): V3 { return [PEGS[p], STEP + 0.02 + BASE[row], PEGZ]; }
  private shelve() { this.s.nursery.counter.forEach((r, row) => r.forEach((i, p) => { const g = this.room.counter.pieces[row][i]; g.position.set(...this.spotOf(row, p)); g.rotation.y = 0; })); }
  /** the prices on the three stands */
  private tags() { const n = this.s.nursery; this.room.counter.stands.forEach((q, p) => { q.now.set(n.wound ? price(toyAt(n.counter, p)) : null); q.lamp.material.emissiveIntensity = n.wound && soldAt(n.counter, p) ? 2.4 : 0; }); }
  private lay(card: number, i: number, lift = 0) { this.room.drum.cards[card].position.set(...place(i, lift)); }
  private near(w: Near) { if (this.s.nursery.near !== w) { this.s.nursery.near = w; this.keep(); } }
  /** a marble comes rolling, and goes into your pocket */
  private async roll(m: Marble, path: V3[]) {
    const g = this.room.loose[m], c = new THREE.CatmullRomCurve3(path.map(V)); g.visible = true; let p = 0;
    await tween(1.1, (k) => { g.position.copy(c.getPoint(k)); g.rotation.z -= (k - p) * 14; p = k; }, ease.out); await wait(0.5);
    const a = g.position.clone(), s = g.scale.x; await tween(0.45, (k) => { const e = this.e.camera, b = V([0, -0.16, -0.3]).applyQuaternion(e.quaternion).add(e.position); g.position.copy(a).lerp(b, k); g.scale.setScalar(s * (1 - 0.5 * k)); }, ease.in); g.visible = false; g.scale.setScalar(s); sfx.pick();
  }

  // ---------------------------------------------------------------- the small appraiser
  private async wind() {
    const n = this.s.nursery, r = this.room, w = r.winder; this.ui.select(null);
    await this.act(async () => {
      if (this.view.spot.id !== 'nape') await this.view.go('nape');
      const p = V(at(SHE, [0, 1.02, -0.155])); w.visible = true; w.rotation.set(-Math.PI / 2, 0, 0); p.z += 0.018; w.position.copy(p).add(V([0, 0, -0.12]));
      await tween(0.5, (k) => { w.position.z = p.z - 0.12 * (1 - k); }); sfx.gear(); await wait(0.2);
      for (let i = 0; i < 3; i++) { sfx.wind(); await tween(0.95, (k) => { w.rotation.y = -(i + k) * Math.PI; }); await wait(0.12); }
      // the toys may have been put together before anybody was there to count them
      const won = sold(n.counter); n.wound = true; if (won) { n.sold = true; n.letter = Math.max(1, n.letter); } this.keep(); await tween(0.35, (k) => { w.position.z = p.z - 0.14 * k; }); w.visible = false; sfx.pick();
      this.say('Something in her has started to tick.'); loop('works', 0.012); await wait(0.9); await this.view.go('counter');
      await tween(0.5, (k) => { r.her.lids(k * 0.35); }); await wait(0.35); await tween(0.2, (k) => { r.her.lids(0.35 * (1 - k)); }); await tween(0.5, (k) => { r.her.lids(k); this.awake = k; }); this.awake = 1; this.blink = 2;
      this.say('"Good evening," she says. "All prices are in pence." Then she begins to count.'); await wait(2.6); await this.view.go('toys');
      for (let i = 0; i < 3; i++) await this.count(i, 1); this.gaze = null;
      if (won) await this.unbutton();
    });
  }
  /** She reads a toy from the top down, and her number goes up as she does. */
  private async count(p: number, slow: number) {
    const n = this.s.nursery, { stands, till, pieces, spins } = this.room.counter, q = stands[p], toy = toyAt(n.counter, p); let v = 0; this.gaze = V(at(COUNTER, [PEGS[p], 0.62, PEGZ])); q.now.set(0); till.set(0); q.lamp.material.emissiveIntensity = 0; await wait(0.3 * slow);
    for (const [row, w] of reckon(toy).entries()) {
      const i = n.counter[row][p], g = pieces[row][i], y = g.position.y; v += w.stuff; q.now.set(v); till.set(v); if (w.stuff) sfx.notch(); else sfx.soft();
      await tween(0.3 * slow, (k) => { g.position.y = y + Math.sin(k * Math.PI) * (w.stuff ? 0.012 : 0.003); }); await wait(0.2 * slow);
      for (const s of spins[row][i]) { v++; q.now.set(v); till.set(v); sfx.tick(); const a = s.g.rotation[s.axis]; await tween(0.26 * slow, (k) => { s.g.rotation[s.axis] = a + k * Math.PI * 2; }, ease.lin); s.g.rotation[s.axis] = a; }
    }
    q.lamp.material.emissiveIntensity = soldAt(n.counter, p) ? 2.4 : 0; if (soldAt(n.counter, p)) sfx.pan(); this.say(`${pence(v)} she says.`); await wait(0.75 * slow); this.castNow = true;
  }
  private async piece(row: number, p: number, item: Item | null) {
    const n = this.s.nursery, r = this.room.counter; if (item) return this.wrong(item);
    if (n.sold) { sfx.soft(); return this.say('All three are sold. She has already written the receipts.'); }
    const g = r.pieces[row][n.counter[row][p]], home = V(this.spotOf(row, p)), up = home.clone().add(V([0, 0.012, 0.055]));
    if (this.pick && this.pick.row === row && this.pick.place === p) { this.pick = null; sfx.soft(); return void tween(0.18, (k) => { g.position.copy(up).lerp(home, k); }); }
    if (!this.pick || this.pick.row !== row) {
      if (this.pick) { const o = this.pick, q = r.pieces[o.row][n.counter[o.row][o.place]], h = V(this.spotOf(o.row, o.place)), a = q.position.clone(); void tween(0.18, (k) => { q.position.copy(a).lerp(h, k); }); if (this.once('n-rows')) this.say('A head only fits where a head was. The same goes for the bodies and the feet.'); }
      this.pick = { row, place: p }; sfx.pick(); if (this.once('n-pick')) this.teach('Tap the same piece of another toy to change them over.'); return void tween(0.18, (k) => { g.position.copy(home).lerp(up, k); });
    }
    const o = this.pick.place, h = r.pieces[row][n.counter[row][o]], hh = V(this.spotOf(row, o)), a = h.position.clone(); this.pick = null; this.say(''); this.teach(null);
    const c = n.counter[row]; [c[o], c[p]] = [c[p], c[o]]; const won = n.wound && sold(n.counter); if (won) { n.sold = true; n.letter = Math.max(1, n.letter); } this.keep(); this.look('n-toys', true);
    await this.act(async () => {
      sfx.put(); await tween(0.42, (k) => { const e = Math.sin(k * Math.PI); h.position.copy(a).lerp(home, k); h.position.z += 0.05 * e; g.position.copy(home).lerp(hh, k); g.position.z -= 0.0 * e; g.position.y += 0.02 * e; }); this.shelve(); sfx.soft(); this.castNow = true;
      if (!n.wound) { if (this.once('n-asleep')) this.say('The two plates on each stand have not changed. Whoever does the counting here has her eyes shut.'); return; }
      const slow = this.counts++ < 3 ? 1 : 0.55; await this.count(Math.min(o, p), slow); await this.count(Math.max(o, p), slow); this.gaze = null;
      if (won) await this.unbutton();
    });
  }
  private async unbutton() {
    const r = this.room; await wait(0.4); sfx.right(); this.say('All three lamps are lit, and all three toys are sold. She writes three receipts, and then she thinks for a while.'); await this.view.go('counter'); const pen = r.her.pen, y = pen.rotation.z; await tween(1.6, (k) => { pen.rotation.z = y + Math.sin(k * 40) * 0.12 * (1 - k); }, ease.lin); await wait(1.2);
    await this.view.go('chest'); sfx.soft(); await tween(1.5, (k) => { r.her.chest(k); }); sfx.gear(); this.say('She has unbuttoned her coat. There is a little door in her chest, and behind it are three empty places.'); await wait(3.4);
    sfx.tube(); await wait(0.8); const can = r.mail.can, q = can.position.y; can.visible = true; await tween(0.3, (k) => { can.position.y = q + 0.3 * (1 - k); }, ease.in); sfx.put(); this.say('Something has dropped into a mail basket by the stairs.');
  }
  private async offer(i: Item) {
    const m = KIND[i], n = this.s.nursery; this.ui.select(null);
    if (!n.wound) { if (i === 'windkey') return this.wind(); sfx.soft(); return this.say('She does not look at it. Her eyes are shut.'); }
    if (m && n.sold) return void this.walk('chest');
    const [v, line] = m ? [3, '"Three pence," she says. Then she looks at it again, as if she had left something out.'] : OFFERS[i] ?? [9, '"Nine pence," she says. She seems to say that about most of the things that I carry.'];
    this.room.counter.till.set(v); sfx.notch(); this.say(line as string); await wait(4); if (!this.busy) this.room.counter.till.set(n.key ? 0 : n.priced ? YOU.stuff + YOU.turns : null);
  }
  private talk(i: Item | null) {
    const n = this.s.nursery; if (i) return void this.offer(i);
    if (!n.wound) { void this.walk('nape', 'n-she').then(() => { if (this.once('n-post')) this.say('Her eyes are shut. There is a small square post between her shoulders.'); }); return; }
    if (this.look('n-she')) return;
    sfx.soft(); const l = n.key ? ['"Thank you for coming," she says. "We are always open."', '"I have one question," she says. "What does it cost to stay?"', 'She is writing something in her notebook. When I lean over to look, she covers it with her hand.']
      : n.priced ? ['"The key is for sale," she says. "The price is on the tag."', 'She has gone back to looking at my gloves.'] : n.sold ? ['"There is something missing," she says, and points at the little door in her chest.', '"I know what everything costs," she says. "That was the first thing that worked."'] : ['"Three customers," she says. "Each of them will pay exactly what is on the plate."', '"I begin at the head," she says. "First what a piece is made of, and then whatever turns on it."'];
    this.say(l[(this.talked++) % l.length]);
  }
  private talked = 0;

  // ---------------------------------------------------------------- her marbles, and your price
  private async socket(slot: Marble, i: Item | null) {
    const n = this.s.nursery, g = this.room.her.marbles, m = i ? KIND[i] : undefined; if (i && !m) return this.wrong(i); this.ui.select(null);
    if (!m) { const what = { heed: 'an eye', use: 'a spoon', time: 'a leaf' }[slot]; sfx.soft(); return this.say(n.marbles[slot] === 2 ? 'It sits there as if it had never been anywhere else.' : `A round, empty place. The picture above it is ${what}.`); }
    if (n.marbles[slot] === 2) return this.wrong(i!);
    const o = g[m];
    if (m !== slot) return void this.act(async () => { o.visible = true; o.position.x = SLOT[slot]; const z = o.position.z; await tween(0.4, (k) => { o.position.z = z + 0.08 * (1 - k); }); sfx.soft(); await wait(0.7); await tween(0.5, (k) => { o.position.z = z + 0.08 * k; o.rotation.z = -k * 3; }); o.rotation.z = 0; o.position.z = z; o.visible = false; o.position.x = SLOT[m]; sfx.pick(); this.say('It rolls out again and into my hand. It does not belong under that picture.'); });
    await this.act(async () => {
      n.marbles[m] = 2; const all = allSet(n); if (all) n.priced = true; this.keep(); o.visible = true; o.position.x = SLOT[m]; const z = o.position.z; await tween(0.5, (k) => { o.position.z = z + 0.1 * (1 - k); o.rotation.z = (1 - k) * 4; }); o.rotation.z = 0; sfx.gear(); await wait(0.25); sfx.shimmer(); await wait(0.7); await this.view.go('counter');
      const [p, a, b] = { heed: [1, 'She looks at the toy that she sold for 14 pence. "One of its ears is on crooked," she says. "I like that one."', ''], use: [0, 'She looks at the toy that she sold for 16 pence. "Somebody could play with it," she says, and stops, as if she had not known that.', ''], time: [2, 'She looks at the toy that she sold for 11 pence. "It has been waiting here for seven years," she says.', '"That is not in the price," she says. She crosses something out.'] }[m] as [number, string, string];
      this.gaze = V(at(COUNTER, [PEGS[p], 0.6, PEGZ])); this.say(a); await wait(4.2); if (b) { this.gaze = V(at(COUNTER, [-0.17, TOP, -0.15])); this.say(b); await wait(3); } this.gaze = null;
      if (all) await this.appraise(); else await this.view.go('chest');
    });
  }
  /** She looks at you, and counts. */
  private async appraise() {
    const { till } = this.room.counter; await wait(0.6); this.say('Then she looks at me.'); await wait(1.8); till.set(0); await wait(0.5); sfx.notch(); till.set(YOU.stuff); this.say('"Nine pence," she says. That must be for the buttons.'); await wait(3); this.say('She has not finished. She is still counting.');
    for (let i = 1; i <= YOU.turns; i++) { till.set(YOU.stuff + i); sfx.tick(0.8); await wait(i < 6 ? 0.34 : i < 14 ? 0.17 : 0.07); } await wait(0.8);
    this.say(`${pence(YOU.stuff + YOU.turns)} she says. It must be my watch. I do not own a watch.`); await wait(4.6); this.say('"I did not charge for the coat," she says. "It is the same as mine."'); await wait(3);
  }
  private async holdOut(i: Item | null) {
    const n = this.s.nursery, r = this.room, { g, cuff } = r.mine; if (i) return void this.offer(i);
    if (!n.wound) { sfx.soft(); return this.say('Her hand is lying open on the counter. It is made of brass rods, and it is cold.'); }
    const palm = at(SHE, [0.118, TOP + 0.045, 0.345]), put = (k: number) => { g.position.set(palm[0], palm[1] + 0.09 * (1 - k), palm[2] + 0.3 * (1 - k)); g.rotation.set(0.42 * (1 - k * 0.25), -0.12, 0); };
    if (n.priced && !n.key) return void this.act(() => this.free_(palm, put));
    await this.act(async () => {
      cuff.position.z = 0.076; g.visible = true; await tween(0.7, put); sfx.soft(); await wait(0.3); r.counter.till.set(n.key ? 0 : 1); sfx.tick(); this.say(n.key ? 'She holds on to it for a moment. It still costs nothing.' : '"One penny," she says. That is for the glove.'); await wait(2.2); await tween(0.5, (k) => put(1 - k)); g.visible = false; if (!n.key) r.counter.till.set(null);
    });
  }
  private async free_(palm: V3, put: (k: number) => void) {
    const n = this.s.nursery, r = this.room, { g, cuff } = r.mine, { till } = r.counter, rt = r.her.right, a = rt.position.clone(), q = rt.rotation.clone(); void palm;
    this.gaze = V(palm); cuff.position.z = 0.076; g.visible = true; await tween(0.9, put); sfx.soft(); await wait(0.5); till.set(1); sfx.tick(); this.say('"One penny," she says. That is for the glove. She does not let go.'); await wait(2.8);
    const b = V([0.06, TOP + 0.075, 0.42]); await tween(0.8, (k) => { rt.position.copy(a).lerp(b, k); rt.rotation.y = lerp(q.y, -0.9, k); }); sfx.soft(); await tween(0.9, (k) => { cuff.position.z = lerp(0.076, 0.053, k); rt.position.z = b.z - 0.02 * k; }); this.say('She turns back the edge of my glove, only a little, and lays one finger there.'); await wait(3.2);
    till.set(0); sfx.right(); await wait(1); this.say('"Nothing," she says.'); await wait(2.8);
    await tween(0.8, (k) => { rt.position.copy(b).lerp(a, k); rt.rotation.y = lerp(-0.9, q.y, k); cuff.position.z = lerp(0.053, 0.076, k); put(1 - k); }); g.visible = false; await this.view.go('counter');
    this.gaze = V(at(COUNTER, [-0.17, TOP, -0.15])); this.say('She picks up her pen to write that down, and then she stops. "I would have to write: nothing of value," she says.'); await wait(5); this.gaze = null; this.say('She closes the notebook.'); await wait(2);
    n.key = true; r.her.key.visible = false; this.keep(); sfx.great(); this.say('She lifts the ribbon over her head and puts the key into my hand. "That was the price," she says.'); this.castNow = true; await wait(3);
  }

  // ---------------------------------------------------------------- the drum
  private async slip(i: number, item: Item | null) {
    const n = this.s.nursery, d = this.room.drum; if (item) return this.wrong(item);
    if (n.marbles.heed) { sfx.soft(); return this.say('I would not change a thing. It is a good story, and it goes on for exactly as long as somebody turns the crank.'); }
    if (this.card === null) { this.card = i; sfx.paper(); if (this.once('n-card')) this.teach('Tap another picture to change them over.'); return void tween(0.16, (k) => this.lay(n.strip[i], i, 0.024 * k)); }
    const a = this.card; this.card = null; if (a === i) { sfx.soft(); return void tween(0.16, (k) => this.lay(n.strip[i], i, 0.024 * (1 - k))); }
    this.teach(null); const x = d.cards[n.strip[a]], y = d.cards[n.strip[i]], pa = V(place(a, 0.024)), pb = V(place(i)); n.strip = swap(n.strip, a, i); this.keep();
    await this.act(async () => { await tween(0.36, (k) => { const e = Math.sin(k * Math.PI); x.position.copy(pa).lerp(pb, k); x.position.z += 0.03 * e; y.position.copy(pb).lerp(V(place(a)), k); y.position.z += 0.012 * e; }); n.strip.forEach((c, q) => this.lay(c, q)); sfx.soft(); d.show(n.strip[0]); });
  }
  private async crank(item: Item | null) {
    const n = this.s.nursery, d = this.room.drum; if (item) return this.wrong(item); this.card = null; n.strip.forEach((c, q) => this.lay(c, q));
    const j = bumps(n.strip), won = !j.length && !n.marbles.heed; this.say(''); this.teach(null); if (won) { n.marbles.heed = 1; }
    await this.act(async () => {
      sfx.whirr(); const a0 = d.drum.rotation.y, c0 = d.crank.rotation.x; let step = -1; const rounds = won ? 3 : 2, total = rounds * 8, mat = d.lens.material as THREE.MeshStandardMaterial; void tween(0.3, (k) => { mat.emissiveIntensity = 0.5 * k; });
      await tween(total * 0.27, (k) => {
        const f = k * total, i = Math.min(total - 1, Math.floor(f)), q = i % 8; d.crank.rotation.x = c0 - f * 1.1; d.drum.rotation.y = a0 + (f * Math.PI) / 4;
        if (i !== step) { if (step >= 0) { const b = step % 8; this.lay(n.strip[b], b); if (j.includes(b)) { sfx.notch(); sfx.soft(); } else sfx.tick(0.5); } step = i; d.show(n.strip[q]); }
        const u = f - i, hop = Math.sin(Math.min(1, u * 1.4) * Math.PI), jolt = i > 0 && j.includes((q + 7) % 8) ? Math.max(0, 1 - u * 1.8) : 0; this.lay(n.strip[q], q, 0.016 * hop);
        d.drum.position.x = jolt * Math.sin(u * 60) * 0.006; d.lens.rotation.z = jolt * Math.sin(u * 40) * 0.1;
      }, ease.lin); n.strip.forEach((c, q) => this.lay(c, q)); d.drum.position.x = 0; d.lens.rotation.z = 0; void tween(0.5, (k) => { mat.emissiveIntensity = 0.5 * (1 - k); }); d.show(n.strip[0]);
      if (!won) return this.say(j.length ? (j.length === 1 ? 'It jumps in one place.' : `It jumps in ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][j.length]} places.`) : 'They say hello, and hello, and hello. I could watch this for a while.');
      sfx.right(); this.say('It runs. Two people say hello, over and over, and neither of them gets tired of it.'); await wait(1.8);
      const T = (p: V3) => from(TABLE, EAST, p); await this.roll('heed', [T([-0.02, 1.02, -0.05]), T([-0.1, TABLEH + 0.04, 0.02]), T([-0.2, TABLEH + 0.035, 0.12]), T([-0.27, TABLEH + 0.035, 0.27])]); this.keep(); this.say('A blue marble has rolled out from under the drum. There is an eye in it.');
    });
  }

  // ---------------------------------------------------------------- the case
  private rolling = 0;
  private spin(i: number, d: 0 | 1, by: number) {
    const n = this.s.nursery; if (n.opened.includes(i)) { sfx.soft(); return; } const v = n.tags[i], t = Math.floor(v / 10), u = v % 10, top = Math.floor(MOST / 10) + 1;
    n.tags[i] = d ? t * 10 + ((u + by + 10) % 10) : ((t + by + top) % top) * 10 + u; sfx.notch(); this.keep(); const r = this.room.shelf, now = n.tags[i], mine = ++this.rolling;
    void tween(0.14, (k) => { if (mine === this.rolling) r.tag(i, now, false, d ? [0, by * (1 - k)] : [by * (1 - k), 0]); else r.tag(n.tags[i] === now ? i : i, n.tags[i], false); });
  }
  private async tryDoor(i: number, item: Item | null) {
    const n = this.s.nursery, r = this.room.shelf; if (item) return this.wrong(item);
    if (n.opened.includes(i)) return this.say(i === HOLDS ? 'It has given up its marble, and there is nothing else in it. Both of its sides are worn smooth, where two hands would go.' : 'The note says: "Not this one either." It is my handwriting, more or less.');
    if (n.tags[i] !== price(SHELF[i])) { sfx.jam(); return void this.act(async () => { await tween(0.3, (k) => r.door(i, Math.abs(Math.sin(k * 12)) * 0.03 * (1 - k), true)); r.door(i, 0); this.say(n.tags[i] ? `The little door does not open for that price.${n.wound ? ' It may want the one that she would ask.' : ''}` : 'It is locked. There are two little rollers under it, with numbers on them.'); }); }
    n.opened.push(i); const won = i === HOLDS; if (won) n.marbles.use = Math.max(1, n.marbles.use); r.tag(i, n.tags[i], true);
    await this.act(async () => {
      sfx.gear(); await wait(0.2); sfx.creak(); await tween(0.8, (k) => r.door(i, k, won)); this.castNow = true;
      if (!won) { this.keep(); return this.say('The price is right, and there is nothing in it. A note says: "Not this one either." It is my handwriting, more or less.'); }
      const [x, y] = cell(i), W = (p: V3) => from(CASE, WEST, [x + p[0], y + CELL.ledge + p[1], p[2]]); await this.roll('use', [W([-0.05, 0.02, -0.05]), W([0.04, 0.02, 0.04]), W([0.05, 0.02, 0.1])]); this.look('n-worn', true); this.keep(); sfx.right(); this.say('A red marble was behind it, and that was all the case had to hide. This toy is worn smooth on both sides, by hands of my size.');
    });
  }

  // ---------------------------------------------------------------- the cradle, the sheet, the mirror, the door
  private async cradle(i: Item | null) {
    const n = this.s.nursery, r = this.room.cradle; if (i && i !== 'dustsheet') return this.wrong(i); this.ui.select(null);
    if (!i) { if (n.cloth === 2) return this.say('It is ticking under there. I am not looking.'); if (!this.look('n-cradle', true)) { const h = Math.floor(n.clock / 60) || 12, m = Math.floor(n.clock % 60); this.say(`It has stopped at ${h}:${String(m).padStart(2, '0')}. ${this.once('n-time') ? 'I would not like to be stared at in bed, either.' : 'It is not ticking.'}`); } return; }
    await this.act(async () => {
      n.cloth = 2; this.keep(); r.over.visible = true; sfx.paper(); await tween(0.8, (k) => { r.over.position.y = 0.5 * (1 - k); r.over.scale.set(0.9 + 0.1 * k, 1.25 - 0.25 * k, 0.9 + 0.1 * k); }, ease.out); sfx.soft(); this.flapTo = this.flap = 0; this.look('n-cradle', true); this.say('I have tucked it in. I will look at something else for a moment.'); await wait(1.2);
      const turn = await this.view.glance(V([-1.2, 1.1, -1.6]), 46, 1); for (let q = 0; q < 6; q++) { sfx.tick(1.4); await wait(0.5); } this.say('Behind me, something has begun to tick.'); for (let q = 0; q < 5; q++) { sfx.tick(1.4); await wait(0.5); } sfx.ding(); await wait(0.9); sfx.ding(); await wait(0.6); n.marbles.time = 1; await turn();
      const C = (p: V3) => from(CRADLE, EAST, p); await this.roll('time', [C([0.05, 0.36, 0.28]), C([0.1, 0.16, 0.36]), C([0.12, 0.025, 0.42]), C([0.2, 0.025, 0.52])]); this.keep(); sfx.right(); this.say('A green marble has rolled out from under the sheet. The clock is still ticking, now that it has some privacy.');
    });
  }
  private async stand(i: Item | null) {
    const n = this.s.nursery, sh = this.room.stand.sheet; if (i === 'dustsheet') { this.ui.select(null); return this.say('I would rather leave it uncovered. It is easier to see that nobody is there.'); } if (i) return this.wrong(i);
    if (n.cloth) return void this.look('n-stand'); if (this.look('n-cloth')) return;
    await this.act(async () => { sfx.paper(); await tween(0.9, (k) => { sh.position.y = 0.25 * k; sh.scale.set(1 - 0.75 * k, 1 - 0.8 * k, 1 - 0.7 * k); sh.position.y = 1.35 * k; }, ease.in); sh.visible = false; sh.scale.setScalar(1); sh.position.y = 0; n.cloth = 1; this.keep(); sfx.pick(); this.castNow = true; this.envDue = 0.2; await wait(0.3); this.look('n-stand'); });
  }
  private async mirror(i: Item | null) {
    const n = this.s.nursery, r = this.room.mirror; if (i) return this.wrong(i);
    const seen = 'The mirror ends at my collar. I can see the room, and a gray coat, and a little bit of something that shines.';
    if (n.mirror) return this.say(seen);
    if (!n.key) { if (!this.look('n-mirror')) this.say('The slip says: "Turned round until it apologizes." I will not interfere.'); return; }
    await this.act(async () => { n.mirror = true; this.keep(); this.say('I think that it has had long enough.'); await wait(1.2); sfx.creak(); await tween(1.8, (k) => r.turn(k)); this.castNow = true; await wait(1); this.look('n-glass'); this.say(seen); });
  }
  private async door(i: Item | null) {
    const n = this.s.nursery, l = this.room.shell.leaf; if (n.up) { this.ui.select(null); return this.climb(); }
    if (i !== 'towerkey') { if (i) return this.wrong(i); sfx.soft(); if (!this.look('n-door')) this.say('It is locked. The lock is blue steel.'); return; } this.ui.select(null);
    await this.act(async () => { if (this.view.spot.id !== 'lock') await this.view.go('lock'); n.up = true; this.keep(); await this.turnKey('towerkey', l, [0.06 - DOOR.w, 0.88, 0.026]); sfx.bolt(); await this.view.go('door'); sfx.creak(); sfx.great(); await tween(2, (k) => { l.rotation.y = 1.3 * k; }); this.say('Behind it is a narrow stair, and the light from the top of it comes and goes.'); await wait(2.4); }); this.climb();
  }
  private climb() {
    if (BUILT.includes('winding')) return void this.house.travel('winding');
    const s = this.s, m = Math.max(1, Math.round(s.time / 60)), h = Object.entries(s.hints).filter(([k]) => k !== 'greet').reduce((a, [, v]) => a + v, 0), all = BUILT.flatMap((b) => STORY[b].lots);
    this.ui.ending({ title: STORY.winding.name, line: 'The top of the house is still being built. Everything below it is behind you.', time: `${m} minutes`, lots: `${all.filter((l) => s.lots.includes(l.id)).length} of ${all.length}`, hints: h ? String(h) : 'None', stay: () => {}, again: () => this.house.restart() });
  }
  private async mail(i: Item | null) {
    const n = this.s.nursery; if (i) return this.wrong(i); if (!n.letter) return void this.look('n-mail'); await this.ui.paper(POSTED2); this.look('n-mail', true);
    if (n.letter < 2) { n.letter = 2; this.room.shell.pane.material.uniforms.lamp.value = 1; this.keep(); this.say('He is on his way. I have a ledger full of prices, and I am less and less sure about them.'); }
  }
  back() { const n = this.s.nursery; if (this.free && this.pick) { const o = this.pick; this.pick = null; const q = this.room.counter.pieces[o.row][n.counter[o.row][o.place]], a = q.position.clone(), h = V(this.spotOf(o.row, o.place)); void tween(0.18, (k) => { q.position.copy(a).lerp(h, k); }); } if (this.free && this.card !== null) { this.lay(n.strip[this.card], this.card); this.card = null; } super.back(); }

  // ---------------------------------------------------------------- what can be tapped
  private ways() {
    const a = (id: string, size: V3, p: V3, spot: string, lot?: string, o: { from?: string[]; first?: boolean; rot?: V3; near?: Near; on?: () => boolean } = {}) => { const h = this.area(id, size, p, () => { if (o.near) this.near(o.near); void this.walk(spot, lot); }, o.on, o.rot, o.from); h.first = o.first; h.to = () => spot; };
    a('@counter', [1.35, 1.45, 0.6], [COUNTER[0], 0.72, COUNTER[2] - 0.2], 'counter', 'n-she');
    a('@case', [1.4, 1.2, 0.24], from(CASE, WEST, [0, 0.55, 0.02]), 'case', 'n-case', { rot: [0, WEST, 0], near: 'case' });
    a('@ledgers', [0.36, 0.72, 0.8], [BOOKS[0], 0.36, BOOKS[2]], 'ledgers', 'n-ledgers'); a('@stove', [0.5, 1.5, 0.5], [STOVE[0], 0.75, STOVE[2]], 'stove', 'n-stove');
    a('@drum', [0.36, 0.62, 0.5], [TABLE[0] + 0.13, 1.03, TABLE[2]], 'drum', 'n-drum', { near: 'drum' }); a('@table', [0.62, 0.84, 0.72], [TABLE[0], 0.42, TABLE[2]], 'drum', 'n-drum', { near: 'drum' }); a('@rack', [0.26, 0.24, 0.54], [TABLE[0] - 0.18, 0.86, TABLE[2]], 'drum', 'n-drum', { near: 'drum' }); a('@cradle', [0.5, 0.78, 0.86], [CRADLE[0], 0.39, CRADLE[2]], 'cradle', 'n-cradle', { near: 'cradle' });
    a('@stand', [0.72, 1.6, 0.6], [STAND[0], 0.8, STAND[2]], 'stand', undefined); a('@window', [1.05, 1.05, 0.12], [ROUND[0], ROUND[1], -L], 'window', undefined); a('@door', [0.72, 1.72, 0.12], [DOOR.x, 0.86, -L], 'door', 'n-door');
    a('@mirror', [0.36, 1.5, 0.76], [MIRROR[0], 0.78, MIRROR[2]], 'mirror', undefined); a('@kite', [0.4, 0.8, 0.52], [KITE[0] + 0.08, 0.4, KITE[2]], 'kite', 'n-kite'); a('@horse', [0.5, 0.95, 0.9], [HORSE[0], 0.47, HORSE[2]], 'horse', 'n-horse');
    a('@sketches', [0.1, 0.62, 0.95], SKETCH, 'sketches', 'n-sketches', { rot: [0, 0, Math.PI / 2 - SLOPE] }); a('@moon', [0.36, 0.4, 0.2], MOON, 'moon', 'n-moon', { first: true }); a('@post', [0.44, 1.3, 0.3], [MAIL[0], MAIL[1] + 0.25, -0.16], 'post', 'n-mail');
    this.area('@stairs', [STAIRS.w, STAIRS.h, 0.1], [STAIRS.x, STAIRS.h / 2, -0.02], () => { void this.act(async () => { sfx.step(); await wait(0.3); }).then(() => this.house.travel('hall')); });
  }
  private hots() {
    const t = this.touch, S = this.e.scene, r = this.room, n = () => this.s.nursery;
    const add = (id: string, size: V3, p: V3, spots: string[], tap: (i: Item | null, hit: THREE.Vector3) => void, o: { on?: () => boolean; first?: boolean; parent?: THREE.Object3D; rot?: V3; drag?: Parameters<Touch['add']>[4]['drag']; kin?: string; shape?: () => THREE.Object3D } = {}) => t.add(id, o.parent ?? S, size, p, { at: spots, tap, on: o.on, first: o.first, rot: o.rot, drag: o.drag, kin: o.kin, shape: o.shape });
    const see = (id: string, size: V3, p: V3, spots: string[], lot: string, o: { parent?: THREE.Object3D; rot?: V3 } = {}) => add(id, size, p, spots, (i) => { if (i) this.wrong(i); else this.look(lot); }, o);
    type Touch = typeof t;
    // her counter
    add('toys', [0.8, 0.44, 0.3], at(COUNTER, [0, 0.55, 0.12]), ['counter'], (i) => { if (i) return this.wrong(i); void this.walk('toys', 'n-toys'); });
    for (let row = 0; row < 3; row++) for (let p = 0; p < 3; p++) add(`piece${row}${p}`, [0.22, TALL[row] * 0.98, 0.16], at(COUNTER, [PEGS[p], STEP + 0.02 + BASE[row] + TALL[row] / 2, PEGZ]), ['toys'], (i) => void this.piece(row, p, i), { kin: 'piece', shape: () => r.counter.pieces[row][n().counter[row][p]] });
    PEGS.forEach((x, p) => add(`plate${p}`, [0.21, 0.09, 0.05], at(COUNTER, [x, STEP - 0.05, 0.25]), ['toys', 'counter'], () => this.say(n().wound ? 'On the left is what the customer pays. On the right is what the toy costs now.' : 'On the left is what the customer pays. The number on the right is blank.')));
    add('head', [0.24, 0.26, 0.24], at(SHE, [0, 1.25, 0]), ['counter', 'chest', 'tag', 'hand'], (i) => this.talk(i)); add('she', [0.44, 0.34, 0.2], at(SHE, [0, 0.96, -0.02]), ['counter'], (i) => { if (!i && n().sold && !n().priced) return void this.walk('chest'); this.talk(i); });
    add('chest', [0.17, 0.15, 0.06], at(SHE, [0, CHESTY, 0.09]), ['counter'], (i) => { if (i && !KIND[i]) return void this.offer(i); void this.walk('chest').then(() => { if (i && !this.ui.selected) this.ui.select(i); }); }, { on: () => n().sold, first: true });
    for (const k of MARBLES) add(`slot-${k}`, [0.045, 0.085, 0.04], at(SHE, [SLOT[k], CHESTY + 0.002, 0.065]), ['chest'], (i) => void this.socket(k, i), { on: () => n().sold });
    add('note', [0.14, 0.022, 0.03], at(SHE, [0, CHESTY - 0.0475, 0.06]), ['chest'], (i) => { if (i) this.wrong(i); else this.say('The note says: "No. 6. The rest of her keeps falling out. O. V."'); }, { on: () => n().sold });
    add('tag', [0.14, 0.12, 0.06], at(SHE, [0.012, 1.065, 0.115]), ['counter', 'chest'], (i) => { if (i) return void this.offer(i); void this.walk('tag', 'n-key'); }, { on: () => !n().key, first: true });
    add('key', [0.17, 0.12, 0.06], at(SHE, [0.012, 1.06, 0.115]), ['tag'], (i) => { if (i) return void this.offer(i); if (this.look('n-key')) return; this.say(n().wound ? '"It is for sale," she says. "I do not haggle."' : 'The tag says: "For sale. The price is one thing that costs nothing." It would not be right to take it while her eyes are shut.'); }, { on: () => !n().key });
    add('hand', [0.15, 0.1, 0.2], at(SHE, [0.118, TOP + 0.04, 0.335]), ['counter', 'hand'], (i) => { if (this.view.spot.id !== 'hand' && !i) { void this.walk('hand').then(() => this.holdOut(null)); return; } void this.holdOut(i); }, { first: true });
    add('book', [0.2, 0.05, 0.14], at(COUNTER, [-0.17, TOP + 0.02, -0.15]), ['counter', 'hand'], () => this.say('Her notebook. "1 patch: 0. 1 storm: 0. 1 good night: 0." She has priced a great many things that nobody sells.')); add('till', [0.24, 0.26, 0.2], at(COUNTER, [0.43, TOP + 0.12, -0.15]), ['counter', 'hand'], () => this.say('Her till. It shows the last thing that she counted.'));
    add('sign', [0.4, 0.07, 0.03], at(COUNTER, [0, TOP - 0.028, 0.01]), ['counter', 'toys'], () => this.say('The sign says: "All prices in pence."'));
    add('post', [0.4, 0.5, 0.24], at(SHE, [0, 1.0, -0.02]), ['nape'], (i) => { if (n().wound) { if (i) return this.wrong(i); return this.say('I can feel her ticking through the coat.'); } if (i === 'windkey') return void this.wind(); if (i) return this.wrong(i); sfx.soft(); this.say('A small square post between her shoulders. Something ought to fit it.'); });
    // the drum
    for (let i = 0; i < 8; i++) add(`card${i}`, [0.118, 0.098, 0.03], place(i), ['drum'], (it) => void this.slip(i, it), { parent: r.drum.g, rot: [-0.62, 0, 0] });
    add('crank', [0.13, 0.26, 0.2], [0.23, 0.93, -0.17], ['drum', 'slit'], (i) => void this.crank(i), { parent: r.drum.g, first: true }); add('lens', [0.32, 0.3, 0.3], [0, 1.17, -0.12], ['drum'], (i) => { if (i) return this.wrong(i); void this.walk('slit'); }, { parent: r.drum.g }); add('lens2', [0.32, 0.3, 0.3], [0, 1.17, -0.12], ['slit'], (i) => void this.crank(i), { parent: r.drum.g });
    // the case: from its front to every door; there, two rollers and the glass
    const mid = CELL.ledge + (CELL.h - CELL.ledge) / 2;
    SHELF.forEach((_, i) => {
      const [x, y] = cell(i), far = CELLS.filter((c) => c !== cellSpot(i)), parent = r.shelf.g;
      add(`cell${i}`, [CELL.w * 0.98, CELL.h * 0.98, 0.05], [x, y + CELL.h / 2, 0.12], ['case', ...far], (it) => { if (it) return this.wrong(it); void this.walk(cellSpot(i)); }, { parent });
      add(`glass${i}`, [CELL.w * 0.96, CELL.h - CELL.ledge - 0.01, 0.05], [x, y + mid + 0.003, 0.12], [cellSpot(i)], (it) => void this.tryDoor(i, it), { parent });
      for (const d of [0, 1] as const) {
        const X = x + (d ? ROLL : -ROLL);
        add(`roll${i}${d ? 'u' : 't'}`, [0.066, 0.13, 0.03], [X, y + TAG[1], 0.135], [cellSpot(i)], (it, hit) => { if (it) return this.wrong(it); const l = r.shelf.g.worldToLocal(hit.clone()); this.spin(i, d, l.y > y + TAG[1] ? 1 : -1); }, { parent, first: true, drag: () => { let sum = 0; return { move: (_dx, dy) => { sum -= dy; while (Math.abs(sum) > 26) { this.spin(i, d, Math.sign(sum)); sum -= Math.sign(sum) * 26; } }, end: () => {} }; } });
      }
    });
    add('casesign', [0.8, 0.075, 0.03], [0, -0.027, 0.135], ['case'], () => this.say('The sign says: "None of these is finished. Please do not tell them."'), { parent: r.shelf.g });
    add('ledgers', [0.36, 0.34, 0.8], [BOOKS[0], 0.56, BOOKS[2]], ['ledgers'], (i) => { if (i) return this.wrong(i); void this.ui.paper(LEDGERS).then(() => this.look('n-ledgers', true)); }); see('stove', [0.5, 1.4, 0.5], [STOVE[0], 0.7, STOVE[2]], ['stove'], 'n-stove');
    // the cradle
    add('cradle', [0.95, 0.8, 0.6], [0, 0.4, 0], ['cradle'], (i) => void this.cradle(i), { parent: r.cradle.g }); add('pillow', [0.24, 0.1, 0.2], [-0.23, 0.42, 0.08], ['cradle'], (i) => { if (i) return void this.cradle(i); this.say('The pillow is embroidered: "Please do not watch."'); }, { parent: r.cradle.g, first: true, on: () => n().cloth !== 2 });
    // the far end, and the small things
    add('stand', [0.8, 1.65, 0.7], [STAND[0], 0.82, STAND[2]], ['stand'], (i) => void this.stand(i)); add('window', [1, 1, 0.1], [ROUND[0], ROUND[1], -L], ['window'], (i) => { if (i) return this.wrong(i); if (this.look('n-window')) return; this.say(n().letter === 2 ? 'There is one lamp down there, and it is coming up the road. It is not in a hurry.' : 'I can see the road, and nobody on it.'); }); void ROUNDR;
    add('door', [DOOR.w, DOOR.h, 0.1], [DOOR.x, DOOR.h / 2, -L], ['door', 'lock'], (i) => void this.door(i)); add('mirror', [0.3, 1.4, 0.75], [MIRROR[0], 0.78, MIRROR[2]], ['mirror'], (i) => void this.mirror(i));
    see('kite', [0.3, 0.9, 0.7], [KITE[0] + 0.05, 0.42, KITE[2]], ['kite'], 'n-kite'); see('sketches', [0.1, 0.7, 1], SKETCH, ['sketches'], 'n-sketches', { rot: [0, 0, Math.PI / 2 - SLOPE] }); see('moon', [0.4, 0.4, 0.2], MOON, ['moon'], 'n-moon');
    add('horse', [0.5, 0.95, 1], [HORSE[0], 0.47, HORSE[2]], ['horse'], (i) => { if (i) return this.wrong(i); sfx.creak(); this.rock = 1; if (!this.look('n-horse')) this.say('From side to side. He looks quite sure of himself.'); });
    add('mail', [0.46, 0.4, 0.34], [MAIL[0], MAIL[1] - 0.05, -0.13], ['post'], (i) => void this.mail(i)); see('pipe', [0.2, 0.9, 0.2], [MAIL[0], MAIL[1] + 0.6, -0.08], ['post'], 'n-mail');
    void COLS; void PIECES; void ITEM;
  }
  /** Once he has the letter and she has your price, walking up to the window or the stand says what is there. */
  protected async walk(id: string, first?: string) {
    await super.walk(id, first);
    if (id === 'stand') this.look(this.s.nursery.cloth ? 'n-stand' : 'n-cloth', true); if (id === 'window' && !this.look('n-window', true) && this.s.nursery.letter === 2 && this.once('n-lamp')) this.say('There is one lamp down there, and it is coming up the road. It is not in a hurry.'); if (id === 'mirror' && !this.s.nursery.mirror) this.look('n-mirror', true);
  }
}
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> { const r = await buildNursery(house.e, house.m, step); await step(0.92); return new Nursery(house, r); }
