/** The kitchen, played: a sea on a wheel, and a soup that wants making. The rules are in src/puzzles, the words in src/story. */
import * as THREE from 'three';
import { loop, setMood, sfx } from '../../core/audio.ts';
import { ease, tween, wait } from '../../core/tween.ts';
import type { Drag } from '../../game/touch.ts';
import { Place, type House } from '../../game/place.ts';
import { TIME } from '../../gfx/fx.ts';
import { clamp, lerp, type V3 } from '../../gfx/geo.ts';
import { docked, FLAGS, HARBOR, HIGH, LOW, rests, sail, START } from '../../puzzles/gravy.ts';
import { called, heard, PANS, rung } from '../../puzzles/pans.ts';
import { allSeated, FIXED, GUESTS, LOOSE, OPEN, seat, unhappy, type Guest, type Loose } from '../../puzzles/seating.ts';
import type { PlaceId } from '../../story/book.ts';
import { DROWNS, FILLS, GUESTBOOK, HERBS, RECIPE, SEATNOTE, seated, type Herb, type KitchenState, type Topic } from '../../story/kitchen.ts';
import { hasEmber, type Item, type State } from '../../story/state.ts';
import { boatAt } from './gravy.ts';
import { handAt, STEP } from './helm.ts';
import { BOUNDS, BOWL, CUPBOARD, D, DRAIN, FT, HAND, HELM, ICEBOX, LARDER, PANSAT, POT, RANGE, RECIPE as FRAME, seatAt, SHAFT, SPOTS, STAIRS, TABLE, TUBE, W, WINDOW } from './plan.ts';
import { buildKitchen, type Parts } from './room.ts';
import { noise } from './sounds.ts';
import { seating } from '../../ui/forms.ts';
import { cardAt, signOf, trayAt } from './table.ts';
import { SEA } from './water.ts';
import { BELL, DOWN, JAR } from './west.ts';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const BAR_UP = -1.42;
/** how far out of the pot's way the range is */
const CLEAR = 4;
type LightName = keyof Parts['lights'];

class Kitchen extends Place {
  private glow = {} as Record<LightName, number>;
  private envDue = 0;
  private castNow = true;
  private glowing = false;
  /** where the sea really stands, in feet, on its way to where it should */
  private sea = 3;
  /** where the wheel tells it to go, and the going */
  private want = 3;
  private pump: Promise<void> | null = null;
  private held: number | null = null;
  /** the card in your fingers */
  private picked: Loose | null = null;
  private dragged: Loose | null = null;
  private pot = { x: POT.home, dragging: false };
  private bell = 0;
  private jar = 0;
  private grate = false;
  private rail = 0;

  constructor(house: House, private r: Parts) {
    super(house, 'kitchen', SPOTS, BOUNDS); this.roomy();
    this.noLines = ['That does nothing, and I think we both knew it.', 'No. But I respect the attempt.', 'I have written that down as a mistake.', 'It would only get wet.', 'Those two have nothing to say to each other.'];
    this.places(); this.things();
    for (const n of Object.keys(r.lights) as LightName[]) this.glow[n] = 0;
  }
  private get k(): KitchenState { return this.s.kitchen; }
  private mind(t: Topic) { this.k.mind = t; }

  // ---------------------------------------------------------------- the room as it is remembered
  set(s: State) {
    this.s = s; const k = s.kitchen, r = this.r;
    this.sea = this.want = k.tide; this.pump = null; this.held = null; this.picked = this.dragged = null; this.grate = k.pane;
    r.helm.wheel.rotation.z = handAt(k.tide);
    r.west.cork.visible = !k.cork;
    r.south.swing(k.cupboard ? 1 : 0); r.south.note.visible = !k.paper; r.south.pack.visible = k.cards === 'shelf'; r.south.fish.visible = k.lead === 'shelf'; r.south.ice.rotation.y = 0; r.south.frost.intensity = 0;
    this.cards(); this.openDome(k.ladle !== 'dome' || seated(k) ? 1 : 0); r.table.ladle.visible = k.ladle === 'dome'; r.table.bowl.visible = k.served; this.setBowl();
    this.tray(k.cards === 'laid' && k.ladle === 'dome' && !seated(k) ? 1 : 0);
    for (const f of r.table.flames) f.on = k.served ? 1 : 0;
    this.boat(); FLAGS.forEach((i, n) => r.gravy.flag(n, k.flags.includes(i) ? 1 : 0)); this.lighthouse(k.docked ? 1 : 0); r.gravy.drop(k.docked ? 1 : 0); r.gravy.leaf.visible = !k.leaf;
    this.notes(); r.pans.door.rotation.y = k.called ? 1.9 : 0; r.pans.pepper.visible = !k.pepper;
    r.west.flame.on = k.candle && !k.melted ? 1 : 0; r.west.fish.visible = k.lead === 'hung'; this.bell = k.lead === 'hung' ? 1 : 0; r.west.wax.visible = !k.melted; this.jar = k.melted ? 1 : 0; r.west.jar.visible = !k.thyme;
    this.pot = { x: k.pot ? POT.over : POT.home, dragging: false }; r.range.bar.rotation.x = k.bar ? 0 : BAR_UP; r.range.soup.visible = k.full; this.broth();
    r.hand.ladle.visible = k.ladle === 'hand'; r.hand.bowl.visible = k.cooked && !k.soup; this.rest(); this.blaze(k.fire ? 1 : 0); r.winder.visible = false;
    r.shell.grate.rotation.x = k.pane ? -1.75 : 0; r.shell.glass.visible = !k.pane;
    SEA.wet.value = this.level + 0.02; SEA.rough.value = 0; r.fizz.visible = r.swirl.visible = false;
    this.floats(); Object.assign(this.glow, this.wanted()); this.lights(0); this.castNow = true; this.envDue = 0.01;
    loop('water', k.tide ? 0.05 : 0); loop('sea', k.tide ? 0.05 : 0); loop('fire', k.fire ? 0.35 : 0); setMood(Math.min(3, Number(k.called) + Number(k.docked) + Number(k.ladle !== 'dome') + Number(k.thyme)));
    super.set(s);
  }
  protected arrive(from: PlaceId | 'new' | null) {
    const k = this.k;
    if (k.seen && this.s.lots.includes('k_sea')) { if (from) this.view.face(V(-1, 1.5, -3)); return; }
    k.seen = true; this.keep();
    void this.act(async () => { this.view.face(V(-1.6, 1.3, -3)); noise.splash(); await wait(1.1); this.look('k_sea'); await wait(1.6); });
  }
  protected dispose() { this.r.dispose(); for (const l of ['water', 'sea', 'fire'] as const) loop(l, 0); }
  protected live(dt: number): boolean {
    const r = this.r; r.carryTo(this.e.camera); this.floats(); this.lights(dt);
    SEA.wet.value = Math.max(this.level + 0.02, SEA.wet.value - dt * 0.012); SEA.rough.value = lerp(SEA.rough.value, this.pump ? 1 : 0, 1 - Math.exp(-dt * (this.pump ? 5 : 1.1)));
    if (this.held === null) { const to = handAt(this.want), w = r.helm.wheel.rotation; w.z = Math.abs(to - w.z) < 0.001 ? to : lerp(w.z, to, 1 - Math.exp(-dt * 11)); }
    if (this.castNow) { r.shadows(); this.castNow = false; }
    if (this.envDue > 0 && !this.view.moving && !this.pump && (this.envDue -= dt) <= 0) r.reflect([this.hand.at]);
    return !!this.pump || this.glowing || this.picked !== null || SEA.rough.value > 0.03;
  }
  private stir() { this.castNow = true; }
  private get level() { return this.sea <= 0 ? -0.5 : this.sea * FT; }

  // ---------------------------------------------------------------- light
  private wanted(): Record<LightName, number> {
    const k = this.k, dry = k.served;
    return { sea: 330, lamp: 26, lampUp: 2.2, north: 6, south: 5, bay: 3.4, stairs: 9, fire: k.fire ? 9 : 0, bell: k.candle && !k.melted ? 1.6 : k.melted && !k.thyme ? 1.3 : 0, candles: dry ? 1.9 : 0, cellar: 1.1, beacon: k.docked ? 1.1 : 0, carry: this.view.spot.free ? 1.3 : 2.1 - this.view.held * 0.8 };
  }
  private lights(dt: number) {
    const w = this.wanted(), L = this.r.lights, t = TIME.value; let far = false;
    for (const n of Object.keys(w) as LightName[]) {
      const b = dt ? lerp(this.glow[n], w[n], 1 - Math.exp(-dt * 2.6)) : w[n];
      if (Math.abs(b - w[n]) > Math.max(0.03, w[n] * 0.03)) far = true;
      this.glow[n] = b;
      const f = n === 'fire' ? 0.84 + 0.16 * Math.sin(t * 9.1 + Math.sin(t * 5.3) * 2) * Math.sin(t * 3.7) : n === 'bell' || n === 'candles' ? 0.95 + 0.05 * Math.sin(t * 7.3) : n === 'sea' || n === 'bay' ? 0.9 + 0.1 * Math.sin(t * 0.7) * Math.sin(t * 0.43 + 1) : 1;
      (L[n] as THREE.Light).intensity = b * f;
    }
    if (this.glowing && !far) this.envDue = 0.15;
    this.glowing = far;
    L.fire.position.y = 0.56; L.bell.position.set(lerp(-W / 2 - 0.33, -W / 2 + 0.12, this.jar), lerp(this.r.west.bell.position.y + 0.22, this.level + 0.32, this.jar), SHAFT.z);
  }

  // ---------------------------------------------------------------- the sea, and what it carries
  /** Everything that floats, sinks or stands, by where the water is this moment. */
  private floats() {
    const k = this.k, r = this.r, l = this.level, t = TIME.value, bob = (s: number, a = 0.006) => (l > 0.05 ? Math.sin(t * 1.3 + s) * a + Math.sin(t * 2.1 + s * 3) * a * 0.4 : 0);
    SEA.level.value = l; r.sea.position.y = l;
    // the key on its cork
    r.west.cork.position.set(TUBE.x, clamp(l - 0.03 + bob(1, 0.004), 0.145, TUBE.top + 0.015), TUBE.z); r.west.cork.rotation.set(0.12, t * 0.12, 0.08);
    // the dumbwaiter
    const up = Math.max(SHAFT.floor + 0.24, l - 0.07) + bob(2, 0.005), y = lerp(up, DOWN, this.bell); r.west.bell.position.y = y; r.west.bell.rotation.set(bob(4, 0.015), 0, bob(5, 0.015));
    const top = y + BELL.h + 0.14; r.west.rope.scale.set(1, Math.max(0.05, 3.3 - top), 1); r.west.rope.position.y = top;
    // the jar
    const j = r.west.jar; j.position.set(JAR.x + this.jar * 0.52, lerp(JAR.y, Math.max(JAR.y, l + 0.012 + bob(7)), ease.in(this.jar) * 0.3 + this.jar * 0.7), JAR.z + this.jar * 0.12); j.scale.setScalar(1.5 + this.jar * 0.45); j.rotation.set(this.jar * (0.28 + bob(8, 0.05)), this.jar * t * 0.2, this.jar * 0.2);
    // the pot
    const over = this.pot.x > RANGE.x - RANGE.w / 2 - POT.r, stand = over ? RANGE.top + 0.012 : POT.stand, float = l - POT.draft + bob(3, 0.005), py = k.bar || k.full ? stand : Math.max(stand, float), p = r.range.pot, afloat = py > stand + 0.004;
    p.position.set(this.pot.x, py, POT.z); p.rotation.set(afloat ? bob(9, 0.012) : 0, 0, afloat ? bob(10, 0.012) : 0);
    r.range.trolley.position.x = this.pot.x;
    const mark = this.pot.x * 100 + py; if (Math.abs(mark - this.rail) > 1e-4) { this.rail = mark; r.range.chain.set(V(this.pot.x, POT.rail - 0.06, POT.z), V(this.pot.x, py + POT.h + 0.165, POT.z)); }
    // where air keeps the water out
    const h0 = SEA.holes.value[0], h1 = SEA.holes.value[1];
    if (!k.full && l > py && l < py + POT.h) h0.set(this.pot.x, POT.z, -POT.r + 0.008, POT.r - 0.008); else h0.set(0, 0, 0, 0);
    if (l > y && l < y + BELL.h) h1.set(BELL.x, SHAFT.z, -BELL.r, BELL.r); else h1.set(0, 0, 0, 0);
    // the cat's dish goes where it likes
    const d = r.south.dish; d.position.set(2.62 + Math.sin(t * 0.11 + 1) * 0.16 * Math.min(1, Math.max(0, l) * 2), Math.max(0.03, l + 0.004 + bob(6)), -0.4 + Math.sin(t * 0.083) * 0.14); d.rotation.set(bob(11, 0.03), t * 0.06, bob(12, 0.03));
    if (this.pump || afloat !== !!p.userData.afloat) { p.userData.afloat = afloat; this.stir(); }
    if (!this.sailing) this.boat();
  }
  /** Tells the sea where to go, a foot at a time; more can be asked for on the way. */
  private tide(to: number) {
    const k = this.k; if (k.served) return;
    this.want = clamp(to, LOW, HIGH);
    if (this.pump || this.want === k.tide) return;
    const run = async () => { while (this.s.kitchen === k && k.tide !== this.want) await this.foot(this.want > k.tide ? 1 : -1, Math.abs(this.want - k.tide) > 1); };
    const p: Promise<void> = run().then(() => { if (this.pump === p) { this.pump = null; this.envDue = 0.2; } this.keep(); this.settled(k); });
    this.pump = p;
  }
  private sailing = false;
  private async foot(d: 1 | -1, hurry: boolean) {
    const k = this.k, r = this.r, from = k.tide, len = hurry ? 0.8 : 1.1, old = { ...k.boat }, out = k.fire && from + d >= DROWNS, filled = k.bar && !k.full && from + d >= FILLS;
    k.tide = from + d; if (!k.docked) k.boat = sail(k.boat, from, d);
    // what the pans say belongs to this foot of water: it is kept with it, and heard a moment later
    const pans = rung(from, k.tide).map((p) => { const mute = k.called; if (!mute) { k.rang = heard(k.rang, p); k.called = called(k.rang); } return { p, rang: k.rang, opens: !mute && k.called }; });
    this.keep();
    noise.tide(d > 0, len); loop('water', 0.05);
    for (const o of pans) void wait(len * 0.45).then(() => { this.ring(o.p, true); this.notes(o.rang); if (o.opens) void this.openLarder(); });
    if (out) void wait(len * 0.8).then(() => this.drown());
    const b = k.boat, moved = b.x !== old.x, a = boatAt(old.x, old.h, old.h < from && !docked(old)), z = boatAt(b.x, b.h, b.h < k.tide);
    this.sailing = true;
    await tween(len, (q) => {
      this.sea = lerp(from, from + d, ease.io(q));
      if (k.docked) return;
      const v = moved || b.h !== old.h ? ease.io(q) : 1, h = moved ? ease.io(clamp((q - 0.55) / 0.45)) : 0; r.gravy.boat.position.set(lerp(a[0], z[0], h), lerp(a[1], z[1], v), a[2]); r.gravy.boat.rotation.set(0, 0, Math.sin(h * Math.PI) * -0.1 * d);
    }, ease.lin);
    this.sailing = false; this.sea = k.tide; if (this.s.kitchen !== k) return;
    if (b.h !== k.tide && b.h !== old.h) noise.dock(); else if (moved && b.h === k.tide && d < 0 && !docked(b)) sfx.soft();
    if (!k.docked) this.flag(rests(b, k.tide));
    if (filled) { k.full = true; void this.fill(); }
    if (!k.docked && docked(k.boat)) { k.docked = true; k.boat = { ...HARBOR }; void this.arrived(); }
  }
  /** after the water has come to rest */
  private settled(k: KitchenState) {
    if (this.s.kitchen !== k) return;
    if (k.tide === HIGH && this.once('k:deep')) this.say('The water is over my head now. I keep waiting to need a breath.');
    else if (k.tide === LOW && !k.fire && this.once('k:shallow')) this.say('One foot of water. The wheel will not go any lower. I tried.');
    this.keep();
  }
  /** Does something once the sea has come to rest. */
  private calm(f: (i: Item | null) => unknown) { return async (i: Item | null) => { if (this.pump) { await this.pump; await wait(0.02); if (!this.free) return; } f(i); }; }

  // ---------------------------------------------------------------- the wheel and the chains
  private dragWheel(hit: THREE.Vector3): Drag | null {
    if (this.k.served) return null;
    const g = this.r.helm.tilt, n = V(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())), pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, g.getWorldPosition(V(0, 0, 0)).addScaledVector(n, 0.055));
    const at = (p: THREE.Vector3) => { const q = g.worldToLocal(p.clone()); return Math.atan2(q.y, q.x); };
    let last = at(hit), angle = this.r.helm.wheel.rotation.z, note = this.want; const q = V(0, 0, 0);
    this.held = angle;
    return {
      move: (_x, _y, ray) => {
        if (!ray.intersectPlane(pl, q)) return;
        const a = at(q); angle += Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a;
        const lo = handAt(HIGH), hi = handAt(LOW), over = angle < lo ? angle - lo : angle > hi ? angle - hi : 0, show = over ? clamp(angle, lo, hi) + Math.tanh(over * 1.5) * 0.12 : angle;
        this.held = angle; this.r.helm.wheel.rotation.z = show; if (over) angle = clamp(angle, lo - 0.4, hi + 0.4);
        const f = clamp(Math.round(4 - angle / STEP), LOW, HIGH); if (f !== note) { note = f; sfx.notch(); }
        if (Math.abs(4 - angle / STEP - this.want) > 0.62) this.tide(f);
      },
      end: () => { const f = clamp(Math.round(4 - angle / STEP), LOW, HIGH); this.held = null; this.tide(f); if (angle > handAt(LOW) + 0.25 && this.once('k:zero')) this.say('It stops at one. There is a zero on the dial, but the wheel does not believe in it.'); },
    };
  }
  private tapWheel(i: Item | null, hit: THREE.Vector3) {
    if (i) return this.wrong(i);
    if (this.k.served) { this.say('The wheel stands at zero, and it will not turn. The sea has been excused.'); return; }
    const q = this.r.helm.tilt.worldToLocal(hit.clone()), a = Math.atan2(q.y, q.x), f = 4 - Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)) / STEP, n = Math.round(f);
    if (Math.hypot(q.x, q.y) < 0.05 || n < 0 || n > HIGH) { this.teach('Drag the wheel around, or tap a number on its dial.'); return; }
    if (n === 0) { sfx.jam(); this.say('It stops at one. There is a zero on the dial, but the wheel does not believe in it.'); return; }
    if (n !== this.want) sfx.gear(); this.tide(n);
  }
  private chain(d: 1 | -1, g: THREE.Group, about: Topic) {
    return (i: Item | null) => {
      if (i) return this.wrong(i);
      this.mind(about);
      void tween(0.5, (q) => { g.position.y = -0.13 * Math.sin(Math.min(1, q * 1.25) * Math.PI); }, ease.lin);
      if (this.k.served) { sfx.jam(); this.say('The chain does nothing now. The sea has been excused.'); return; }
      const n = this.want + d; if (n < LOW || n > HIGH) { sfx.jam(); this.say(d < 0 ? 'The chain will not go any further. One foot is the least there is.' : 'The chain will not go any further. Eight feet is the most there is.'); return; }
      noise.chain(); this.tide(n);
    };
  }

  // ---------------------------------------------------------------- the pans and the larder
  private ring(p: number, tide = false) {
    const q = this.r.pans.pans[p].g; noise.pan(PANS[p], tide ? 1 : 0.7);
    void tween(1.6, (t) => { q.rotation.z = Math.sin(t * 22) * 0.055 * (1 - t) ** 2; q.rotation.x = Math.sin(t * 17) * 0.03 * (1 - t) ** 2; }, ease.lin);
  }
  private notes(rang = this.k.rang) { this.r.pans.notes.forEach((l, i) => l.forEach((g, s) => { g.visible = rang[i] === s; })); }
  private async openLarder() {
    const door = this.r.pans.door; await wait(0.9); if (this.pump) await this.pump;
    await this.act(async () => {
      const back = this.view.spot.id === 'larder' || this.view.spot.id === 'pans' ? null : await this.view.glance(V(LARDER.x, LARDER.y + 0.1, -D / 2), 36);
      sfx.right(); await wait(0.5); sfx.bolt(); await wait(0.25); sfx.creak();
      await tween(1.7, (q) => { door.rotation.y = 1.9 * q; this.stir(); });
      this.say('The larder has heard its supper call. The door is open.'); setMood(2); this.envDue = 0.1;
      if (back) { await wait(1); await back(); }
    });
  }

  // ---------------------------------------------------------------- the gravy
  private boat() { const k = this.k, b = this.r.gravy.boat, t = TIME.value, h = k.boat.h, free = h === k.tide || k.docked, p = boatAt(k.boat.x, h, h < k.tide && !k.docked); const w = free && k.tide >= h ? 1 : 0; b.position.set(p[0], p[1] + w * Math.sin(t * 1.7) * 0.003, p[2]); b.rotation.set(w * Math.sin(t * 1.1) * 0.03, 0, w * Math.sin(t * 1.4 + 1) * 0.02); }
  /** The boat stands on a quay for the first time: the flag there goes up, so that one can see how far it has been. */
  private flag(i: number, quiet = false) {
    const n = FLAGS.indexOf(i), k = this.k; if (n < 0 || k.flags.includes(i)) return;
    k.flags.push(i); this.keep(); if (!quiet) { sfx.ding(); if (this.once('k:flag')) this.say('A little flag has gone up where the boat came to rest. Somebody in there is keeping track.'); }
    void tween(1.1, (q) => this.r.gravy.flag(n, q), ease.out);
  }
  private lighthouse(v: number) { const g = this.r.gravy; g.beacon.emissiveIntensity = v * 5; g.glow.material.uniforms.power.value = v * 0.3; g.hatch.rotation.y = v * 1.7; }
  private async arrived() {
    await this.act(async () => {
      const spot = this.view.spot.id, back = spot === 'case' ? null : await this.view.glance(V(W / 2, 0.95, 1.94), 34);
      this.keep(); sfx.ding(); FLAGS.forEach((i) => this.flag(i, true)); await wait(0.4); sfx.right(); this.say('The gravy boat is in the bay.');
      await tween(1.3, (q) => { this.lighthouse(q); this.stir(); });
      await tween(2.1, (q) => { this.r.gravy.drop(q); }, ease.lin); sfx.soft(); setMood(2);
      if (back) { await wait(0.6); await back(); }
    });
  }
  private async home(i: Item | null) {
    if (i) return this.wrong(i);
    this.mind('bay'); const k = this.k, c = this.r.gravy.cord;
    void tween(0.5, (q) => { c.scale.y = 1 + 0.25 * Math.sin(q * Math.PI); }, ease.lin);
    if (k.docked) { sfx.jam(); this.say('The boat is in the bay. I am not going to send it back.'); return; }
    const to = k.tide > START.h ? { x: 0, h: k.tide } : { ...START };
    if (to.x === k.boat.x && to.h === k.boat.h) { sfx.tap(); this.say('The boat is already at its first quay.'); return; }
    const a = this.r.gravy.boat.position.clone(), z = boatAt(to.x, to.h);
    await this.act(async () => { this.sailing = true; k.boat = to; sfx.whirr(); await tween(1.2, (q) => { this.r.gravy.boat.position.set(lerp(a.x, z[0], q), lerp(a.y, z[1], q) + Math.sin(q * Math.PI) * 0.05, a.z + Math.sin(q * Math.PI) * 0.1); }); this.sailing = false; noise.dock(); this.keep(); });
  }

  // ---------------------------------------------------------------- the table
  private seatOf(g: Guest) { return g in FIXED ? FIXED[g as keyof typeof FIXED] : this.k.seats[g as Loose]; }
  /** Puts every card where it belongs. */
  private cards(time = 0, but: Loose | null = null) {
    const k = this.k, c = this.r.table.cards, down = k.ladle === 'dome' ? unhappy(k.seats)[0] : undefined;
    for (const g of GUESTS) {
      const o = c[g], loose = (LOOSE as readonly string[]).includes(g), at = this.seatOf(g); o.visible = !loose || k.cards === 'laid';
      if (!loose || g === but) { if (!loose) o.position.set(...cardAt(at)); continue; }
      const to = at >= 0 ? cardAt(at) : trayAt(LOOSE.indexOf(g as Loose)), up = this.picked === g ? 0.07 : 0, rx = down === g ? Math.PI / 2 - 0.35 : 0, p = o.position.clone(), r0 = o.rotation.x;
      if (!time) { o.position.set(to[0], to[1] + up, to[2]); o.rotation.x = rx; continue; }
      const far = Math.hypot(p.x - to[0], p.z - to[2]);
      if (far < 0.002 && Math.abs(p.y - to[1] - up) < 0.002 && r0 === rx) continue;
      void tween(time, (q) => { o.position.set(lerp(p.x, to[0], q), lerp(p.y, to[1] + up, q) + Math.sin(q * Math.PI) * Math.min(0.14, far * 0.3), lerp(p.z, to[2], q)); this.stir(); });
      if (r0 !== rx) void wait(rx ? time + 0.1 : 0).then(() => tween(rx ? 0.4 : 0.2, (q) => { o.rotation.x = lerp(r0, rx, q); this.stir(); }, rx ? ease.bounce : ease.io));
    }
  }
  private tray(v: number) { this.r.table.tray.position.z = (v - 1) * 0.24; }
  private openDome(v: number) { const [a, b] = this.r.table.dome; a.rotation.y = 0; b.rotation.y = v * 2.9; this.r.table.knob.visible = v < 0.02; }
  private setBowl() { const p = seatAt(this.seatOf('honor') < 0 ? 10 : this.seatOf('honor')); this.r.table.bowl.position.set(p[0], p[1] + 0.012, p[2] + 0.07); }
  private async lay() {
    const k = this.k; this.ui.select(null);
    await this.act(async () => {
      if (this.view.spot.id !== 'table') await this.walk('table');
      this.mind('table'); k.cards = 'laid'; this.keep(); this.look('k_table', true); sfx.slide(0.6);
      const c = this.r.table.cards; LOOSE.forEach((g) => { c[g].visible = true; c[g].position.set(TABLE.x, TABLE.top - 0.3, TABLE.z + 0.6); });
      await tween(0.6, (q) => { this.tray(q); this.stir(); }); this.cards(0.5); noise.tin(); await wait(0.25); noise.tin(); await wait(0.4);
      this.say('Six cards, and six empty places.'); this.teach('Tap a card and then a place, or drag the card there.');
    });
  }
  protected chrome() {
    super.chrome(); if (this.over.signal.aborted) return;
    const k = this.k, on = this.free && this.view.spot.id === 'table' && k?.cards === 'laid' && k.ladle === 'dome' && !seated(k);
    this.ui.closer(on ? 'See every card' : null, () => void this.above());
  }
  /** the whole table at reading size, for a screen that shows only a part of it */
  private async above() {
    const k = this.k; if (!this.free || k.ladle !== 'dome' || seated(k)) return;
    this.picked = null; this.cards(0.2);
    await seating(this.ui, {
      sitters: GUESTS.map((g) => ({ id: g, name: GUESTBOOK[g].short, sign: signOf(g), loose: (LOOSE as readonly string[]).includes(g) })), at: (g) => this.seatOf(g as Guest), done: () => seated(k),
      pick: (g) => { sfx.pick(); if (g === 'honor') this.look('k_honor', true); return GUESTBOOK[g as Guest].line; }, put: (g, at) => this.put(g as Loose, at),
    });
    this.chrome();
  }
  private pick(g: Loose) { this.picked = this.picked === g ? null : g; sfx.pick(); this.say(GUESTBOOK[g].line); this.cards(0.18); if (g === 'honor') this.look('k_honor', true); }
  /** puts a card down, and gives back what there is to say about it */
  private put(g: Loose, at: number): string {
    const k = this.k; if (k.ladle !== 'dome' || seated(k)) { this.picked = null; this.cards(0.2); return ''; }
    if (at >= 0 && !(OPEN as readonly number[]).includes(at)) { this.picked = null; sfx.soft(); const no = `${GUESTBOOK[GUESTS.find((x) => this.seatOf(x) === at)!].name} was here first, and stays.`; this.say(no); this.cards(0.3); return no; }
    k.seats = seat(k.seats, g, at); this.picked = null; noise.tin(); this.cards(0.3); this.mind('table'); this.keep();
    if (!allSeated(k.seats)) return '';
    if (seated(k)) { void this.pleased(); return ''; }
    const mind = GUESTBOOK[unhappy(k.seats)[0]].mind; noise.topple(); this.say(mind); return mind;
  }
  private async pleased() {
    await this.act(async () => {
      await wait(0.6); const c = this.r.table.cards;
      sfx.right(); this.say('Nobody has any complaints. I would not have thought it possible.');
      await tween(1.1, (q) => { GUESTS.forEach((g, i) => { const t = clamp(q * 2.2 - i * 0.1); c[g].rotation.x = Math.sin(t * Math.PI) * 0.35; }); this.stir(); }, ease.lin);
      void tween(0.7, (q) => { this.tray(1 - q); this.stir(); }); sfx.whirr();
      await tween(1.3, (q) => { this.openDome(q); this.stir(); }); sfx.pan(); this.envDue = 0.1; setMood(2); this.keep();
    });
  }
  private dragCard(g: Loose): Drag | null {
    const k = this.k; if (k.ladle !== 'dome' || seated(k)) return null;
    const o = this.r.table.cards[g], pl = new THREE.Plane(V(0, 1, 0), -(TABLE.top + 0.09)), q = V(0, 0, 0); this.picked = null; this.dragged = g; sfx.pick(); let moved = false;
    return {
      edge: true, move: (_x, _y, ray) => { if (!ray.intersectPlane(pl, q)) return; moved = true; o.rotation.x = 0; o.position.set(clamp(q.x, TABLE.x - 1.6, TABLE.x + 1.6), TABLE.top + 0.07, clamp(q.z, TABLE.z - 0.5, TABLE.z + 0.72)); this.stir(); },
      end: () => {
        this.dragged = null; let at = -1, best = 0.24;
        if (moved) for (let i = 0; i < 12; i++) { const s = seatAt(i), d = Math.hypot(o.position.x - s[0], (o.position.z - s[2]) * 0.8); if (d < best) { best = d; at = i; } }
        this.put(g, at < 0 && moved && o.position.z < TABLE.z + 0.42 ? k.seats[g] : at);
      },
      cancel: () => { this.dragged = null; this.cards(0.3); },
    };
  }
  private tapSeat(i: Item | null, n: number) {
    const k = this.k, g = GUESTS.find((x) => this.seatOf(x) === n);
    if (i === 'placecards') return void this.lay();
    if (i === 'soup') return void this.serve(n);
    if (i) return this.wrong(i);
    if (this.picked) return void this.put(this.picked, n);
    if (g) { if ((LOOSE as readonly string[]).includes(g) && k.ladle === 'dome' && !seated(k)) this.pick(g as Loose); else if (k.served && g === 'honor') this.say('The soup is still warm. I have decided not to ask how.'); else { sfx.tap(); this.say(GUESTBOOK[g].line); if (g === 'honor') this.look('k_honor', true); } return; }
    if (k.cards === 'laid') this.teach('Tap a card and then a place, or drag the card there.'); else if (!this.look('k_table')) this.say('There is no card at this place. It has a plate, though, so somebody was meant to come.');
  }
  private tapCard(i: Item | null, g: Loose) {
    const at = this.k.seats[g]; if (at >= 0) return this.tapSeat(i, at);
    if (i) return this.wrong(i);
    if (this.picked && this.picked !== g) { this.picked = null; } this.pick(g);
  }
  private takeLadle(i: Item | null) {
    const k = this.k; if (i && i !== 'placecards') return this.wrong(i); if (i) return void this.lay();
    if (!seated(k) && k.ladle === 'dome') { if (!this.look('k_dome')) { sfx.jam(); this.say('It is shut tight. Twelve wires run from it to the twelve places.'); } return; }
    if (k.ladle !== 'dome') { this.say('The dome is open, and there is nothing under it but velvet.'); return; }
    k.ladle = 'held'; this.r.table.ladle.visible = false; sfx.pick(); this.keep(); this.stir(); this.say('A silver ladle with a long handle.');
  }

  // ---------------------------------------------------------------- the key and the cupboard
  private takeCork(i: Item | null) {
    if (i) return this.wrong(i); const k = this.k;
    if (k.cork) { this.say('The tube is empty now, except for the sea.'); return; }
    this.mind('tide');
    if (k.tide >= 5) { k.cork = true; this.r.west.cork.visible = false; sfx.cork(); noise.splash(); this.keep(); this.look('k_tube', true); this.say('The key, and the cork that brought it up.'); return; }
    if (!this.look('k_tube')) this.say(k.tide > 3 ? 'The cork has come up with the water. It is still too far down for my arm.' : 'The key floats on its cork, far down in the tube. My arm is not that long.');
  }
  private async cupboard(i: Item | null) {
    const k = this.k;
    if (k.cupboard) { if (i) return this.wrong(i); if (this.k.lead !== 'shelf' && k.cards !== 'shelf' && k.paper) this.say('Plates, jars and cookbooks. Most of the books are about soup.'); return; }
    if (i === 'cookkey') {
      this.ui.select(null);
      await this.act(async () => { k.cupboard = true; this.mind('tide'); this.keep(); await this.turnKey('cookkey', this.r.south.lock.door, this.r.south.lock.at); sfx.creak(); await tween(1.5, (q) => { this.r.south.swing(q); this.stir(); }); this.envDue = 0.1; this.say('It smells of pepper and good intentions in here.'); });
      return;
    }
    if (i) return this.wrong(i);
    if (!this.look('k_cupboard')) { sfx.tap(); this.say('It is locked. The keyhole is small and made of brass.'); }
  }
  private take(what: 'note' | 'pack' | 'fish') {
    return (i: Item | null) => {
      if (i) return this.wrong(i); const k = this.k, s = this.r.south; sfx.pick();
      if (what === 'note') { s.note.visible = false; k.paper = true; this.keep(); void this.ui.paper(SEATNOTE, true); }
      if (what === 'pack') { s.pack.visible = false; k.cards = 'held'; this.mind('table'); this.keep(); this.say('Six place cards made of tin, tied up with string.'); }
      if (what === 'fish') { s.fish.visible = false; k.lead = 'held'; this.keep(); this.look('k_lead'); }
      this.stir();
    };
  }
  protected async read(i: Item): Promise<boolean> { if (i !== 'seatnote') return false; await this.ui.paper(SEATNOTE, true); return true; }

  // ---------------------------------------------------------------- the diving bell
  /** the bell, or later the jar, has gone up with the water, out of sight */
  private afloat() { const k = this.k; if (k.lead !== 'hung') this.say('The bell has floated up above the opening. I cannot reach it from here.'); else if (k.melted && !k.thyme) this.say('The jar has floated up above the opening. I cannot reach it from here.'); }
  private needFlame() { this.say(hasEmber(this.s) ? 'It wants a flame. I am carrying one.' : this.s.hall.bracket ? 'It wants a flame, and I have left the ember in the hall.' : 'It wants a flame, and I have left the ember in the earth of the conservatory.'); }
  private async tapBell(i: Item | null) {
    const k = this.k, w = this.r.west; this.mind('cellar');
    if (k.lead === 'hung') { if (i) return this.wrong(i); void this.walk('shaft', 'k_cellar'); return; }
    if ((i === 'ember' || i === 'leadfish') && k.tide > 5) { this.ui.select(null); this.say('The bell has floated up above the opening. I cannot reach it from here.'); return; }
    if (i === 'ember') {
      this.ui.select(null); if (k.candle) { this.say('The candle is lit already.'); return; }
      k.candle = true; this.keep(); sfx.match(); await this.act(() => tween(0.7, (q) => { w.flame.on = q; w.glow.material.uniforms.power.value = q * 0.16; })); this.say('The candle burns in there as if the sea were somebody else\'s problem.'); return;
    }
    if (i === 'leadfish') { this.ui.select(null); void this.sink(); return; }
    if (i) return this.wrong(i);
    if (!this.look('k_bell')) this.say(k.candle ? 'The bell floats, and the candle burns. There is a hook under the bell with nothing on it.' : 'The bell floats, because it is full of air. The candle in it is not lit.');
  }
  private async sink() {
    const k = this.k, w = this.r.west, hot = k.candle, f = this.r.fizz.material as THREE.ShaderMaterial;
    await this.act(async () => {
      w.fish.visible = true; noise.tin(); await wait(0.6); noise.sink();
      this.r.fizz.visible = true; f.uniforms.wide.value = 0.4; f.uniforms.tall.value = 1.7; f.uniforms.at.value.set(BELL.x, DOWN + 0.2, SHAFT.z);
      void this.view.go('shaft', { time: 1.5 });
      await tween(2.8, (q) => { this.bell = q; f.uniforms.on.value = Math.min(1, q * 4) * (1 - q * 0.6); this.stir(); });
      sfx.soft(); this.look('k_cellar', true);
      if (!hot) {
        await tween(0.6, (q) => { f.uniforms.on.value = 0.4 * (1 - q); }); this.r.fizz.visible = false;
        this.say('It is dark and cold down there, and nothing happens. There is a jar, held to its shelf with wax.'); await wait(3);
        sfx.whirr(); await tween(1.8, (q) => { this.bell = 1 - q; this.stir(); }); w.fish.visible = false; noise.splash(); this.say('I have pulled the bell up by its rope, and I have the lead fish back.'); await this.view.go('bell'); return;
      }
      k.lead = 'hung'; k.melted = true; this.keep(); this.say('The candle is still burning down there. The wax is not happy about it.');
      await tween(1.6, (q) => { f.uniforms.on.value = 0.4 * (1 - q); }); 
      await tween(2.0, (q) => { w.wax.scale.set(1 + q * 0.5, 1 - q * 0.92, 1 + q * 0.5); w.wax.position.y = JAR.y - 0.07 - q * 0.03; this.stir(); }); w.wax.visible = false; w.wax.scale.setScalar(1); w.wax.position.y = JAR.y - 0.07;
      sfx.cork(); noise.glug(); f.uniforms.wide.value = 0.12; f.uniforms.on.value = 0.6;
      await tween(2.4, (q) => { this.jar = q; f.uniforms.on.value = 0.6 * (1 - q); this.stir(); }, ease.lin); this.r.fizz.visible = false;
      await tween(0.8, (q) => { w.flame.on = 1 - q; w.glow.material.uniforms.power.value = 0.16 * (1 - q); });
      sfx.right(); this.say('The jar has let go of its shelf. Jars with corks do not stay down.'); setMood(2); this.keep();
      await wait(0.6); await this.view.go('bell');
    });
  }
  private takeJar(i: Item | null) {
    const k = this.k; if (i) return this.wrong(i); this.mind('cellar');
    if (k.tide > 5) { this.say('The jar has floated up above the opening. I cannot reach it from here.'); return; }
    k.thyme = true; this.r.west.jar.visible = false; sfx.pick(); noise.splash(); this.keep(); this.say('A jar full of thyme. Not a drop has gotten in.');
  }

  // ---------------------------------------------------------------- the range
  private broth() { const k = this.k, n = k.into.length; this.r.range.broth.color.set(k.cooked ? 0x9a5a1c : [0x1f4a48, 0x2c5038, 0x4a5a2c, 0x6a5a28][n]); }
  private blaze(v: number) { const q = this.r.range; q.flames.forEach((f) => (f.on = v)); q.coal.emissiveIntensity = v * 2.4; q.glow.material.uniforms.power.value = v * 0.17; }
  private dragPot(): Drag | null {
    const k = this.k; if (k.pot) return null; this.mind('range');
    if (this.level < POT.stand + POT.draft) { this.potStuck(); return null; }
    const pl = new THREE.Plane(V(0, 0, 1), -POT.z), q = V(0, 0, 0); let off: number | null = null, hit = false; this.pot.dragging = true;
    return {
      move: (_x, _y, ray) => {
        if (!ray.intersectPlane(pl, q)) return; off ??= this.pot.x - q.x;
        const stop = k.tide >= CLEAR ? POT.over + 0.03 : RANGE.x - RANGE.w / 2 - POT.r - 0.02, x = clamp(q.x + off, POT.home - 0.05, stop); if (Math.abs(x - this.pot.x) > 0.001) { this.pot.x = lerp(this.pot.x, x, 0.4); this.stir(); }
        if (k.tide < CLEAR && x >= stop - 0.001 && !hit) { hit = true; noise.bump(); this.say('The pot has bumped into the side of the range. It does not float high enough to go over.'); }
      },
      end: () => {
        this.pot.dragging = false;
        if (k.tide >= CLEAR && this.pot.x > POT.over - 0.22) { const a = this.pot.x; k.pot = true; this.keep(); void tween(0.3, (t) => { this.pot.x = lerp(a, POT.over, t); this.stir(); }).then(() => { sfx.gear(); this.say('The pot hangs over the range now. The rail has caught it with a click.'); }); }
        else { const a = this.pot.x; void tween(0.9, (t) => { this.pot.x = lerp(a, POT.home, t); this.stir(); }); if (k.tide >= CLEAR && a > POT.home + 0.2) this.say('It has drifted back to the wall. It will have to go all the way to the range.'); }
      },
    };
  }
  private potStuck() { if (!this.look('k_pot')) { sfx.jam(); this.say('It will not move. It must weigh as much as I do, if I weigh anything.'); } }
  private tapPot(i: Item | null) {
    const k = this.k; this.mind('range');
    if (i && (HERBS as readonly string[]).includes(i)) {
      if (!k.full) { this.ui.select(null); this.say('There is nothing in the pot yet. The recipe starts with the sea.'); return; }
      return void this.season(i as Herb);
    }
    if (i === 'ladle') return void this.giveLadle(i);
    if (i === 'soup') { this.ui.select(null); this.say('It has only just come out of there.'); return; }
    if (i) return this.wrong(i);
    if (k.cooked) { this.say('There is plenty left in the pot. It was cooked for a full table.'); return; }
    if (k.full) { const left = HERBS.filter((h) => !k.into.includes(h)).length; this.say(left === 3 ? 'The pot is full of the sea. It needs everything else.' : left ? 'It begins to smell like something. It is not finished.' : 'The sea, a bay leaf, a bell pepper and thyme. It only has to be cooked.'); return; }
    if (k.pot) { this.say(k.bar ? 'The bar holds the pot down on the range. The pot is empty.' : k.tide >= CLEAR ? 'The pot floats over the range. It would like to stand on it, if the water let it.' : 'The pot stands on the range. It is empty.'); return; }
    if (this.level < POT.stand + POT.draft) return this.potStuck();
    this.look('k_pot', true); noise.bump(); this.say(k.tide >= CLEAR ? 'It floats as high as the range. It moves when I push it.' : 'It floats. It moves along its rail when I push it.'); this.teach('Drag the pot along its rail.');
    if (!this.pot.dragging) void tween(1.2, (t) => { if (!this.pot.dragging && !k.pot) { this.pot.x = POT.home + Math.sin(t * Math.PI) * 0.1; this.stir(); } });
  }
  private async tapBar(i: Item | null) {
    const k = this.k, b = this.r.range.bar; if (i) return this.wrong(i); this.mind('range');
    if (k.bar) { this.say(k.cooked ? 'The bar has done its work.' : 'The bar holds the pot down. It is made for a pot that would rather float.'); return; }
    if (!k.pot) { this.say('An iron bar on a hinge, at the back of the range. It would fold down over a pot, if there were a pot.'); return; }
    if (k.tide >= CLEAR) { sfx.jam(); this.say('The pot floats too high for the bar. The bar would like it to stand on the range first.'); return; }
    await this.act(async () => { k.bar = true; this.keep(); noise.bar(); await tween(0.75, (q) => { b.rotation.x = lerp(BAR_UP, 0, q); this.stir(); }, ease.bounce); this.say('The bar lies over the pot. That pot is not going anywhere.'); });
  }
  private async fill() {
    const q = this.r.range, f = this.r.swirl.material as THREE.ShaderMaterial; this.keep(); noise.glug(); q.soup.visible = true; this.broth();
    this.r.swirl.visible = true; f.uniforms.at.value.set(POT.over, RANGE.top + POT.h, POT.z); f.uniforms.wide.value = 0.4; f.uniforms.tall.value = 0.9;
    this.say('The sea has run into the pot.'); await tween(1.8, (t) => { f.uniforms.on.value = Math.sin(t * Math.PI); }, ease.lin); this.r.swirl.visible = false; this.stir();
  }
  private async season(h: Herb) {
    const k = this.k; this.ui.select(null); if (k.into.includes(h)) return;
    k.into = HERBS.filter((x) => x === h || k.into.includes(x)); this.mind('range'); this.keep(); noise.splash();
    const c = this.r.range.broth.color, a = c.clone(); this.broth(); const b = c.clone(); void tween(1.2, (q) => c.copy(a).lerp(b, q)); if (h === 'bellpepper') sfx.pan();
    this.say({ bayleaf: 'One bay leaf, from the bay.', bellpepper: 'It rang on the way down.', thyme: 'All of the thyme. There was plenty of it.' }[h]);
  }
  private async tapFire(i: Item | null) {
    const k = this.k; this.mind('range');
    if (i && i !== 'ember') return this.wrong(i);
    if (k.fire) { this.ui.select(null); this.say('It is a good fire. It will last until the water reaches it.'); return; }
    if (!i) { if (this.view.spot.id !== 'fire' && this.view.spot.id !== 'hub') { await this.walk('fire', 'k_range'); return; } if (!this.look('k_range')) { if (k.tide >= DROWNS) this.say('The coal is under water. That is not where coal does its best work.'); else this.needFlame(); } return; }
    this.ui.select(null);
    if (k.tide >= DROWNS) { sfx.snuff(); this.say('The fire box is under water. The ember would go in, but no fire would come out.'); return; }
    if (k.cooked) { this.say('The soup is done. The range has earned its rest.'); return; }
    await this.act(async () => { k.fire = true; this.keep(); sfx.match(); await wait(0.3); sfx.fire(); loop('fire', 0.35); await tween(1.4, (q) => this.blaze(q)); this.say('The range is lit. The pot is starting to mutter.'); });
  }
  private async drown() { const f = this.r.swirl.material as THREE.ShaderMaterial; this.k.fire = false; noise.steam(); loop('fire', 0); this.r.swirl.visible = true; f.uniforms.at.value.set(RANGE.x, 0.4, -2.1); f.uniforms.wide.value = 0.5; f.uniforms.tall.value = 0.6; this.say('The water has put the fire out.'); await tween(1.2, (q) => { this.blaze(1 - q); f.uniforms.on.value = 1 - q; }); this.r.swirl.visible = false; }

  // ---------------------------------------------------------------- the Hand
  private rest() { this.r.hand.pose(-0.95, 1.95, 0.35); }
  /** the pose that brings the wrist's ladle to a point of the room */
  private reach(x: number, y: number, z: number): [number, number, number, number] {
    const dx = x - HAND[0], dy = y - HAND[1] + 0.03, dz = z - (HAND[2] + 0.09), U = 0.62, L = 0.52, h = Math.max(0.02, Math.hypot(dx, dz) - 0.095), down = -dy, q = clamp((h * h + down * down - U * U - L * L) / (2 * U * L), -1, 1), b = Math.acos(q), a = Math.atan2(down, h) - Math.atan2(L * Math.sin(b), U + L * Math.cos(b));
    return [a, b, Math.atan2(dz, -dx), -(a + b)];
  }
  private async moveHand(to: number[], len: number, from: number[]) { await tween(len, (q) => { this.r.hand.pose(lerp(from[0], to[0], q), lerp(from[1], to[1], q), lerp(from[2], to[2], q), lerp(from[3], to[3], q)); this.stir(); }); return to; }
  private giveLadle(i: Item | null) {
    const k = this.k; if (i !== 'ladle') return this.wrong(i!); this.ui.select(null); this.mind('range');
    k.ladle = 'hand'; this.r.hand.ladle.visible = true; this.keep(); noise.tin(); this.stir(); this.say('His fingers have closed around it. He has missed that ladle.');
  }
  private async tapHand(i: Item | null) {
    const k = this.k; this.mind('range');
    if (i === 'ladle') return this.giveLadle(i);
    if (i === 'windkey') return void this.wind();
    if (i) return this.wrong(i);
    if (!this.look('k_hand')) this.say(k.cooked ? 'He is resting. A cook\'s work is never seen.' : k.ladle === 'hand' ? 'He is ready to cook. There is a square shaft on his shoulder.' : 'He is holding the shape of a ladle, without the ladle.');
  }
  private async wind() {
    const k = this.k, w = this.r.winder; this.ui.select(null);
    if (k.cooked) { this.say('He has done his work. I will let him rest.'); return; }
    await this.act(async () => {
      w.visible = true; w.rotation.set(Math.PI / 2, 0, 0); w.scale.setScalar(1.6); w.position.set(0, 0, 0.12); await tween(0.35, (q) => { w.position.z = 0.12 - q * 0.045; }); sfx.wind(); await tween(1.15, (q) => { w.rotation.y = q * 9; }, ease.lin); w.visible = false;
      const home = [-0.95, 1.95, 0.35, 0], spare = [-0.75, 1.6, 0.35, 0];
      const no = k.ladle !== 'hand' ? 'He stirs the air, and stops. He would do better with a ladle.' : !k.full ? 'He feels about for a full pot, does not find one, and stops.' : k.into.length < HERBS.length ? 'He tastes the pot, and shakes his wrist. Something is missing from the recipe.' : !k.fire ? 'He taps the side of the pot with one finger, and waits. It is cold.' : '';
      if (no) { sfx.whirr(); let at = await this.moveHand(spare, 0.6, home); at = await this.moveHand([-0.95, 1.7, 0.5, 0.3], 0.35, at); at = await this.moveHand(spare, 0.35, at); this.say(no); await this.moveHand(home, 0.7, at); return; }
      if (this.view.spot.id !== 'range') await this.view.go('range');
      const cy = RANGE.top + POT.h + 0.21; sfx.whirr(); let at: number[] = home; at = await this.moveHand(this.reach(POT.over + 0.1, cy + 0.2, POT.z), 1.1, at); at = await this.moveHand(this.reach(POT.over + 0.09, cy, POT.z), 0.5, at);
      noise.stir(); const c = this.r.range.broth.color, a = c.clone(), z = new THREE.Color(0x9a5a1c);
      await tween(3.4, (q) => { const an = q * Math.PI * 8; this.r.hand.pose(...this.reach(POT.over + Math.cos(an) * 0.09, cy, POT.z + Math.sin(an) * 0.09)); c.copy(a).lerp(z, q); this.stir(); }, ease.lin);
      at = this.reach(POT.over + 0.09, cy, POT.z); at = await this.moveHand(this.reach(POT.over + 0.1, cy + 0.2, POT.z), 0.6, at); at = await this.moveHand(this.reach(BOWL[0] - 0.02, BOWL[1] + 0.42, BOWL[2] + 0.02), 1.3, at);
      this.r.hand.bowl.visible = true; noise.pour(); const tip = [...at]; tip[3] += 0.6; at = await this.moveHand(tip, 0.6, at); await wait(0.5); await this.moveHand(home, 1.3, at);
      k.cooked = true; this.broth(); this.keep(); sfx.right(); setMood(3); this.say('Soup. It is brown, it is hot, and it is better than anything I could have done.');
    });
  }
  private takeSoup(i: Item | null) { if (i) return this.wrong(i); const k = this.k; k.soup = true; this.r.hand.bowl.visible = false; sfx.pick(); this.keep(); this.stir(); this.look('k_soup', true); this.say('A bowl of soup for the last guest. It is very warm.'); }

  // ---------------------------------------------------------------- supper
  private async serve(n: number) {
    const k = this.k; this.ui.select(null); if (k.served) return;
    if (n !== this.seatOf('honor')) { sfx.soft(); this.say(`That is the place of ${GUESTBOOK[GUESTS.find((g) => this.seatOf(g) === n)!].name.replace(/^The /, 'the ')}. The soup was not made for that guest.`); return; }
    if (this.pump) await this.pump;
    await this.act(async () => {
      const r = this.r, from = k.tide; k.served = true; k.fire = false; this.setBowl(); r.table.bowl.visible = true; sfx.put(); this.keep();
      this.say('I have put it down at the empty place. I would have pulled out the stool, but it is bolted to the floor.');
      await wait(2.6);
      // the sea is excused
      await this.view.go('helm', { time: 2 }); sfx.bolt(); await wait(0.5); const w = r.helm.wheel.rotation; sfx.gear();
      this.want = 0; this.held = 0; const a = w.z, top = 6; this.say('The wheel is turning. I am not touching it.');
      // one last breath in, and then all the way out
      if (from >= DROWNS) this.blaze(0); else void wait(0.5).then(() => { noise.steam(); void tween(0.9, (q) => this.blaze(1 - q)); }); loop('fire', 0); noise.tide(true, 3);
      const back = wait(1.1).then(() => this.view.go('hub', { time: 2.6, faceTo: V(-0.2, 0.7, -1.6) })), f = r.swirl.material as THREE.ShaderMaterial;
      await tween(3.4, (q) => { w.z = lerp(a, handAt(top), q); this.sea = lerp(from, top, q); SEA.rough.value = 1; this.stir(); });
      await wait(0.7); noise.drain(); void tween(1.8, (q) => { w.z = lerp(handAt(top), handAt(0), q); }).then(() => { this.held = null; });
      this.say('Now it is turning the other way, and it is not stopping at one.');
      r.swirl.visible = true; f.uniforms.wide.value = 0.5; f.uniforms.tall.value = 0.7; f.uniforms.at.value.set(DRAIN.x, -0.35, DRAIN.z);
      loop('water', 0.12);
      await tween(6.5, (q) => { this.sea = Math.max(0.0001, top * (1 - q)); SEA.rough.value = 1; f.uniforms.on.value = Math.min(1, q * 3); this.stir(); }, (t) => t * (0.6 + 0.4 * t));
      await back; k.tide = 0; this.sea = 0; SEA.level.value = -0.5; r.swirl.visible = false; loop('water', 0); loop('sea', 0); SEA.rough.value = 0;
      await this.view.go('table', { time: 1.8 });
      for (const [i, c] of r.table.flames.entries()) { sfx.match(); void tween(0.6, (q) => { c.on = q; }); if (!i) sfx.great(); await wait(0.45); }
      setMood(3); this.keep(); this.say('The floor is dry. I believe this is the first time.'); await wait(3.2);
      const look = await this.view.glance(V(DRAIN.x, 0, DRAIN.z), 40, 1.2).catch(() => null); this.say('There is a drain in the floor, and the sea has left something in it.'); await wait(1.8); await look?.();
      this.envDue = 0.2;
    });
  }
  private async tapDrain(i: Item | null) {
    if (i) return this.wrong(i); const k = this.k;
    if (k.pane) { this.say('The drain is empty. There is a little sand in it, and it is warm.'); return; }
    if (this.grate) { k.pane = true; this.r.shell.glass.visible = false; sfx.shimmer(); this.mind('range'); this.keep(); this.say('A round pane of glass, green as the sea. There is a small tide in it.'); return; }
    this.grate = true; sfx.creak(); await this.act(() => tween(0.9, (q) => { this.r.shell.grate.rotation.x = -1.75 * q; this.stir(); })); this.say('Something round and green, in a brass ring.');
  }

  // ---------------------------------------------------------------- what can be touched
  /** From the middle of the room: where a tap takes you. */
  private places() {
    const to = (spot: string, first?: string | (() => string | undefined), about?: Topic, face?: V3) => this.calm(async () => { this.ui.select(null); if (about) this.mind(about); await this.walk(spot, typeof first === 'function' ? first() : first); if (face && innerWidth < innerHeight) this.view.show(V(...face)); });
    const a = (id: string, size: V3, at: V3, spot: string, first?: string | (() => string | undefined), about?: Topic, face?: V3) => { const h = this.area(id, size, at, to(spot, first, about, face)); h.to = () => spot; h.clear = id === 'window'; };
    a('helm', [0.95, 1.5, 0.6], [HELM[0], 0.85, HELM[2]], 'helm', 'k_wheel');
    this.area('table', [3.2, 0.5, 1.35], [TABLE.x, 0.72, TABLE.z], this.calm((i) => { if (i === 'placecards') return void this.lay(); this.ui.select(null); if (this.k.cards !== 'shelf') this.mind('table'); void this.walk('table', 'k_table'); }));
    a('stools', [3.2, 0.5, 1.7], [TABLE.x, 0.24, TABLE.z], 'table', 'k_table');
    a('range', [1.45, 1.15, 0.8], [RANGE.x, 1.12, -D / 2 + 0.4], 'range', 'k_range', 'range'); a('thepot', [0.6, 1.1, 0.6], [POT.home, 0.62, POT.z], 'range', 'k_pot', 'range'); a('hand', [0.95, 1.1, 0.5], [-0.12, 1.55, -2.75], 'range', 'k_hand', 'range', [HAND[0] - 0.3, HAND[1], HAND[2]]);
    this.area('recipe', [0.45, 0.56, 0.12], [FRAME[0], FRAME[1], FRAME[2] + 0.05], () => void this.readRecipe());
    a('pans', [2.35, 1.9, 0.5], [PANSAT.x + 0.98, 1.55, PANSAT.z], 'pans', 'k_pans', 'larder'); a('larder', [0.9, 1.05, 0.2], [LARDER.x, LARDER.y, -2.92], 'pans', 'k_larder', 'larder');
    a('window', [0.25, 1.4, 1.3], [-W / 2, WINDOW.y, WINDOW.z], 'window', 'k_window'); a('sink', [0.55, 0.75, 1.25], [-W / 2 + 0.28, 0.5, WINDOW.z], 'window', 'k_window'); a('tube', [0.3, 1.5, 0.36], [TUBE.x, 0.75, TUBE.z], 'tube', () => (this.k.tide < 5 && !this.k.cork ? 'k_tube' : undefined), 'tide');
    this.area('bell', [0.5, 2.0, 0.85], [-W / 2, 0.98, SHAFT.z], this.calm(async () => { this.ui.select(null); this.mind('cellar'); await this.walk('bell', 'k_bell'); if (this.k.tide > 5) this.afloat(); }));
    a('case', [0.36, 2.6, 2.75], [W / 2 - 0.16, 1.3, 1.12], 'case', 'k_case', 'bay');
    a('cupboard', [1.15, 1.2, 0.35], [CUPBOARD.x, CUPBOARD.y, D / 2 - 0.16], 'cupboard', 'k_cupboard');
    a('icebox', [0.78, 1.45, 0.55], [ICEBOX[0], 0.7, ICEBOX[2]], 'corner', 'k_icebox'); a('apron', [0.85, 0.85, 0.15], [1.75, 1.35, D / 2 - 0.08], 'corner', 'k_apron');
    a('stairs', [1.15, 2.25, 0.35], [STAIRS.x, 1.12, D / 2], 'stairs');
    this.area('drain', [0.6, 0.1, 0.6], [DRAIN.x, 0.0, DRAIN.z], this.calm((i) => { if (i) return this.wrong(i); if (this.k.served) void this.walk('drain'); else this.say('There is a drain in the floor, under all that water. It seems to have given up.'); }));
    this.touch.add('dish', this.r.south.dish, [0.3, 0.14, 0.3], [0, 0.01, 0], { at: ['hub', 'case', 'corner'], tap: (i) => (i ? this.wrong(i) : void this.look('k_dish')) });
    this.area('lamps', [0.4, 0.7, 0.4], [0.5, 2.8, -0.72], () => void this.look('k_lamps')); this.area('lampn', [0.3, 0.4, 0.3], [1.84, 2.3, -2.85], () => void this.look('k_lamps')); this.area('lamps2', [0.3, 0.4, 0.3], [-1.35, 2.1, 2.85], () => void this.look('k_lamps'));
  }
  private async readRecipe(i: Item | null = null) { if (i) return this.wrong(i); const first = this.look('k_recipe', true); await this.ui.paper(RECIPE); if (first) this.say('Three herbs, one pot and one fire, and all of them are inconvenienced by the sea.'); }

  private things() {
    const t = this.touch, T = this.e.scene, r = this.r;
    const see = (id: string, parent: THREE.Object3D, size: V3, at: V3, spots: string[], lotId: string) => t.add(id, parent, size, at, { at: spots, tap: (i) => { if (i) this.wrong(i); else this.look(lotId); } });
    // the wheel
    t.add('wheel', r.helm.tilt, [1.0, 1.0, 0.06], [0, 0, 0.05], { at: ['helm'], tap: (i, h) => this.tapWheel(i, h), drag: (h) => this.dragWheel(h) });
    // the table
    for (let n = 0; n < 12; n++) { const [x, y, z] = seatAt(n); t.add(`seat${n}`, T, [0.48, 0.05, 0.42], [x, y + 0.012, z + (n < 6 ? -0.03 : 0.05)], { at: ['table'], tap: this.calm((i) => this.tapSeat(i, n)) }); }
    for (const g of LOOSE) t.add(`card-${g}`, r.table.cards[g], [0.2, 0.17, 0.12], [0, 0.07, -0.02], { at: ['table'], first: true, on: () => this.k.cards === 'laid' && this.dragged !== g, tap: this.calm((i) => this.tapCard(i, g)), drag: () => this.dragCard(g) });
    t.add('dome', T, [0.34, 0.24, 0.3], [TABLE.x, TABLE.top + 0.12, TABLE.z], { at: ['table'], on: () => !this.picked, tap: this.calm((i) => { if (i || this.k.ladle !== 'dome' || !seated(this.k)) this.takeLadle(i); else this.takeLadle(null); }) });
    see('stool', T, [3.0, 0.4, 0.3], [TABLE.x, 0.28, TABLE.z + 0.72], ['table'], 'k_stools');
    // the range
    t.add('pot', r.range.pot, [0.56, 0.62, 0.5], [0, 0.28, 0], { at: ['range'], tap: this.calm((i) => this.tapPot(i)), drag: () => (this.pump ? null : this.dragPot()) });
    t.add('bar', r.range.bar, [0.3, 0.09, 0.62], [0, 0, 0.33], { at: ['range'], first: true, on: () => !this.k.bar, tap: this.calm((i) => void this.tapBar(i)) });
    t.add('firebox', T, [0.5, 0.42, 0.14], [RANGE.x, 0.46, -2.2], { at: ['range', 'fire'], tap: this.calm((i) => void this.tapFire(i)) });
    see('oven', T, [1.4, 0.8, 0.1], [RANGE.x, 0.44, -2.28], ['range', 'fire'], 'k_range'); see('kettle', T, [0.36, 1.6, 0.3], [RANGE.x + 0.42, 1.7, -2.75], ['range'], 'k_range');
    t.add('recipe2', T, [0.46, 0.58, 0.06], [FRAME[0], FRAME[1], FRAME[2]], { at: ['range', 'recipe'], tap: (i) => void this.readRecipe(i) });
    t.add('thehand', T, [0.62, 0.95, 0.5], [HAND[0] - 0.16, HAND[1] + 0.12, HAND[2] + 0.18], { at: ['range'], tap: this.calm((i) => void this.tapHand(i)) });
    t.add('soup', T, [0.32, 0.16, 0.32], [BOWL[0], BOWL[1] + 0.05, BOWL[2]], { at: ['range'], first: true, on: () => this.k.cooked && !this.k.soup, tap: (i) => this.takeSoup(i) });
    // the pans
    r.pans.pans.forEach((p, n) => t.add(`pan${n}`, T, [0.31, p.h + 0.2, 0.32], [p.x, p.rim + p.h / 2, PANSAT.z], { at: ['pans'], tap: (i) => { if (i) return this.wrong(i); this.mind('larder'); this.ring(n); if (!this.look('k_pans') && this.once('k:tap')) this.say('It rings when I touch it, too. The larder does not seem to count that.'); } }));
    t.add('larderdoor', T, [0.84, 1.0, 0.12], [LARDER.x, LARDER.y, -2.93], { at: ['pans', 'larder'], tap: this.calm((i) => { if (i) return this.wrong(i); this.mind('larder'); if (this.view.spot.id !== 'larder') { void this.walk('larder', 'k_larder'); return; } if (this.k.called) this.say('The rest of the jars are empty. The labels are very hopeful.'); else this.say('The enamel sign shows seven pans in a row. The row of holes under it shows what the larder has heard.'); }) });
    t.add('pepper', r.pans.pepper, [0.12, 0.13, 0.12], [0, 0, 0], { at: ['pans', 'larder'], first: true, on: () => this.k.called && !this.k.pepper, tap: (i) => { if (i) return this.wrong(i); this.k.pepper = true; r.pans.pepper.visible = false; sfx.pick(); sfx.pan(); this.mind('larder'); this.keep(); this.say('A bell pepper. It takes the name seriously.'); } });
    const pull = (id: string, g: THREE.Group, d: 1 | -1, spots: string[], about: Topic) => t.add(id, g, [0.26, 0.86, 0.2], [0, -0.22, 0], { at: spots, tap: this.chain(d, g, about) });
    pull('pans-out', r.pans.chains.out, -1, ['pans'], 'larder'); pull('pans-in', r.pans.chains.in, 1, ['pans'], 'larder'); pull('case-out', r.gravy.chains.out, -1, ['case'], 'bay'); pull('case-in', r.gravy.chains.in, 1, ['case'], 'bay');
    // the glass case
    t.add('home', r.gravy.cord, [0.24, 0.46, 0.16], [0, -0.1, 0], { at: ['case'], tap: this.calm((i) => void this.home(i)) });
    see('glasscase', r.gravy.root, [2.16, 2.3, 0.28], [0, 1.32, 0.14], ['case'], 'k_case'); see('mill', r.gravy.root, [0.18, 0.34, 0.14], [1.03, 0.98, 0.24], ['case'], 'k_light');
    t.add('leaf', r.gravy.root, [0.36, 0.3, 0.2], [0.8, 0.95, 0.24], { at: ['case'], first: true, on: () => this.k.docked && !this.k.leaf, tap: (i) => { if (i) return this.wrong(i); this.k.leaf = true; r.gravy.leaf.visible = false; sfx.pick(); this.mind('bay'); this.keep(); this.say('A bay leaf. It could not have come from anywhere else.'); } });
    // the west side
    see('glass', T, [0.12, 1.2, 1.2], [-W / 2, WINDOW.y, WINDOW.z], ['window'], 'k_window'); t.add('tube1', T, [0.2, 1.6, 0.26], [TUBE.x, 0.8, TUBE.z], { at: ['tube', 'window'], tap: this.calm((i) => { if (this.view.spot.id === 'window') void this.walk('tube', this.k.tide < 5 && !this.k.cork ? 'k_tube' : undefined); else this.takeCork(i); }) });
    t.add('thebell', r.west.bell, [0.5, 0.66, 0.5], [0, 0.2, 0], { at: ['bell'], tap: this.calm((i) => void this.tapBell(i)) });
    t.add('deep', T, [0.62, 0.1, 0.6], [BELL.x, SHAFT.floor + 0.05, SHAFT.z], { at: ['bell', 'shaft'], tap: this.calm((i) => { if (i === 'leadfish' || i === 'ember') return void this.tapBell(i); if (i) return this.wrong(i); this.mind('cellar'); if (this.view.spot.id === 'shaft') this.look('k_cellar'); else void this.walk('shaft', 'k_cellar'); }) });
    t.add('jar', r.west.jar, [0.14, 0.17, 0.14], [0, 0, 0], { at: ['bell', 'shaft'], first: true, on: () => this.k.melted && !this.k.thyme, tap: this.calm((i) => this.takeJar(i)) });
    // the south side
    const c: V3 = [CUPBOARD.x, CUPBOARD.y, D / 2 - CUPBOARD.d - 0.02]; t.add('cupdoors', T, [CUPBOARD.w + 0.06, CUPBOARD.h + 0.1, 0.04], c, { at: ['cupboard'], tap: (i) => void this.cupboard(i) });
    t.add('writing', T, [0.5, 1.0, 0.1], [CUPBOARD.x - CUPBOARD.w / 2 - 0.12, CUPBOARD.y, D / 2 - CUPBOARD.d - 0.25], { at: ['cupboard'], first: true, on: () => this.k.cupboard, tap: (i) => { if (i) this.wrong(i); else this.look('k_writing'); } });
    t.add('note', r.south.note, [0.11, 0.12, 0.05], [0, 0, 0.01], { at: ['cupboard'], first: true, on: () => this.k.cupboard && !this.k.paper, tap: this.take('note') });
    t.add('pack', r.south.pack, [0.1, 0.07, 0.05], [0, 0, 0], { at: ['cupboard'], first: true, on: () => this.k.cupboard && this.k.cards === 'shelf', tap: this.take('pack') });
    t.add('fish', r.south.fish, [0.13, 0.08, 0.05], [0, 0, 0], { at: ['cupboard'], first: true, on: () => this.k.cupboard && this.k.lead === 'shelf', tap: this.take('fish') });
    t.add('icedoor', T, [0.74, 1.15, 0.12], [ICEBOX[0], 0.58, ICEBOX[2] - 0.24], { at: ['corner'], tap: (i) => { if (i) return this.wrong(i); void this.openIce(); } });
    see('theapron', T, [0.5, 0.8, 0.14], [1.75, 1.25, D / 2 - 0.08], ['corner'], 'k_apron');
    t.add('up', T, [1.1, 2.2, 0.3], [STAIRS.x, 1.12, D / 2 + 0.05], { at: ['stairs'], tap: this.calm((i) => { if (i) return this.wrong(i); this.keep(); sfx.step(); void this.house.travel('hall'); }) });
    t.add('grate', T, [0.62, 0.3, 0.62], [DRAIN.x, -0.1, DRAIN.z], { at: ['drain'], tap: (i) => void this.tapDrain(i) });
  }
  private async openIce() {
    const s = this.r.south; if (!this.view.spot.id.startsWith('corner')) return;
    await this.act(async () => { sfx.key(); await tween(0.9, (q) => { s.ice.rotation.y = -1.7 * q; s.frost.intensity = q * 1.6; this.stir(); }); if (!this.look('k_icebox')) this.say('The egg has not changed its mind.'); await wait(3.4); await tween(0.7, (q) => { s.ice.rotation.y = -1.7 * (1 - q); s.frost.intensity = 1.6 * (1 - q); this.stir(); }); sfx.soft(); });
  }
}
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> { return new Kitchen(house, await buildKitchen(house.e, house.m, step)); }
