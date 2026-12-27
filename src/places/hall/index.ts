/** The Hall of Other Weather, played: the cords, a key of ice, a balloon, two missing windows, a door that grows, a walk on the sea. */
import * as THREE from 'three';
import { loop, sfx } from '../../core/audio.ts';
import { ease, tween, wait } from '../../core/tween.ts';
import { Place, type House } from '../../game/place.ts';
import { LIGHTNING, TIME } from '../../gfx/fx.ts';
import { clamp, lerp, type V3 } from '../../gfx/geo.ts';
import { drift, GROWN, hooks, pairOf, PAIRS, pull, season, WEATHERS, type Balloon, type Weather } from '../../puzzles/weather.ts';
import type { PlaceId } from '../../story/book.ts';
import { BOOKS, BUILT } from '../../story/books.ts';
import { allMet, INTRODUCED, MET, POSTED, type Pane } from '../../story/hall.ts';
import type { Item, State } from '../../story/state.ts';
import { iceMat, moldModel } from '../../things/hall.ts';
import { PX } from './air.ts';
import { buildHall, type HallScene } from './build.ts';
import { ARCH, BENCH, BRACKET, CASE, CORDS, COURSE, COURSEX, DOORS, GATE, GLASS, HIGH, L, LOW, PIPE, POT, REEL, SAMPLER, SEA, STAND, WINDOWS } from './plan.ts';
import { BOUNDS, SPOTS, windowSpot } from './spots.ts';
import { setTag } from './windows.ts';

const LOT = ['h-rain', 'h-gale', 'h-snow', 'h-noon', 'h-frame', 'h-frame'];
/** how high the little door is, by stage */
const SIZES = [0.068, 0.3, 0.62, 1];
const PANES: Partial<Record<Item, Pane>> = { tidepane: 'tide', springpane: 'spring' };
const NAMES: Record<Weather, string> = { rain: 'rain', snow: 'snow', noon: 'noon', gale: 'gale', tide: 'tide', spring: 'spring' };
const V = (v: V3 | number[]) => new THREE.Vector3(v[0], v[1], v[2]);

class Hall extends Place {
  /** where the balloon is drawn */
  private air = { y: LOW, z: COURSE[0] };
  private drawn = { y: 0, z: 0 };
  private molds: Record<'empty' | 'water', THREE.Group>;
  private frost: THREE.Group;
  private castNow = true;
  private envDue = 0;
  private out = false;
  private rolling = 0;

  constructor(house: House, readonly room: HallScene) {
    super(house, 'hall', SPOTS, BOUNDS); this.view.round = [-0.8, -0.03, GATE.z + 0.7, -1.15];
    const m = this.m, scene = this.e.scene; LIGHTNING.value = 0;
    this.molds = { empty: moldModel(m, 'empty'), water: moldModel(m, 'water') }; this.frost = moldModel(m, 'ice');
    for (const g of [this.molds.empty, this.molds.water, this.frost]) { g.visible = false; g.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.scale.setScalar(1.25); scene.add(g); }
    this.ways(); this.hots();
    this.noLines = ['That does nothing here, and I think we both knew it.', 'No. But I respect the attempt.', 'It does not belong there.', 'I have tried it, and the house is pretending not to have seen.'];
  }

  // ---------------------------------------------------------------- starting, stopping
  set(s: State) {
    const r = this.room, h = s.hall, f = r.f; this.s = s; this.out = false; r.outside(false);
    r.hang(h.panes); h.panes.forEach((p, i) => setTag(r.win.ropes[4 + i].tag, p));
    for (const w of WEATHERS) r.now[w] = h.open.includes(w) ? 1 : 0;
    r.show();
    r.win.ropes[1].pull.visible = h.pull === 2; r.win.ropes[1].bare.visible = h.pull !== 2; r.win.ropes.forEach((q, i) => { if (i !== 1) q.bare.visible = false; q.g.position.y = this.hang(i); });
    f.case.mold.visible = h.ice === 0; f.bracket.ember.visible = h.bracket;
    for (const g of [this.molds.empty, this.molds.water, this.frost]) g.visible = false;
    f.doors.icekey.visible = false; f.doors.rime.visible = h.ice < 4; f.doors.kleaf.rotation.y = h.ice === 4 ? 1.25 : 0;
    f.doors.gkey.visible = false; f.doors.cleaf.rotation.y = h.green === 3 ? 1.25 : 0; this.leaves(h.green === 3 ? 1 : 0);
    f.doors.mkey.visible = false; f.doors.mleaf.rotation.y = h.model === 2 ? -1.35 : 0; this.little(h.size, h.wet ? 1 : 0);
    f.pot.pull.visible = h.pull === 0 && this.bow();
    f.stand.key.visible = h.green === 0; f.balloon.key.visible = h.green === 1; this.float(h.balloon);
    f.glass.lamps.forEach((l, i) => (l.material.emissiveIntensity = h.pairs.includes(PAIRS[i]) ? 2.6 : 0)); f.glass.needle.rotation.z = this.needle(); f.glass.slide(allMet(h) ? 1 : 0);
    f.mail.can.visible = h.letter || s.said.includes('h-mail'); r.sea.key.visible = h.model === 0;
    r.gate.rotation.y = h.gate ? 1.3 : 0;
    this.sounds(); this.castNow = true; r.sun.shadow.needsUpdate = true;
    r.reflect([this.hand.at, f.balloon.g], 2); this.envDue = 0;
    super.set(s);
  }
  protected arrive(from: PlaceId | 'new' | null) {
    const s = this.s, h = s.hall;
    if (from === 'kitchen' || from === 'conservatory') { void this.view.go('mid', { time: 0.01, faceTo: V([0, 1.5, -9]) }); return; }
    if (from === 'nursery' || from === 'winding') { void this.view.go('far', { time: 0.01, faceTo: V([0, 1.5, 0]) }); return; }
    if (from === 'model') { void this.view.go('far', { time: 0.01, faceTo: V([0.3, 1.4, -12]) }); return; }
    // whoever closed the game before the mail had come is still owed it
    if (h.seen && (h.letter || s.said.includes('h-mail'))) return;
    const back = h.seen; h.seen = true; this.keep();
    void this.act(async () => {
      if (!back) { this.say('Four windows, four kinds of weather, and two windows with nothing in them at all.'); await wait(4.4); } else await wait(1);
      sfx.tube(); await wait(0.9);
      const can = this.room.f.mail.can, y = can.position.y; can.visible = true; this.once('h-mail');
      await tween(0.35, (k) => { can.position.y = y + 0.4 * (1 - k); }, ease.in); sfx.put(); this.keep();
      this.say('Something has just dropped into the mail basket behind me, by the door I came in through.');
    });
  }
  protected live(dt: number): boolean {
    const r = this.room, f = r.f, t = TIME.value;
    r.carryTo(this.e.camera); PX.value = this.e.renderer.domElement.height / (2 * Math.tan((this.e.camera.fov * Math.PI) / 360));
    // the balloon is never quite still
    const g = f.balloon.g, w = r.now.gale; g.position.set(COURSEX + Math.sin(t * 0.7) * 0.012, this.air.y + Math.sin(t * 1.1) * 0.01, this.air.z + Math.sin(t * 0.9) * 0.008); g.rotation.set(-0.12 * w + Math.sin(t * 0.8) * 0.02, t * 0.05, Math.sin(t * 0.63) * 0.025);
    if (Math.abs(this.drawn.y - this.air.y) + Math.abs(this.drawn.z - this.air.z) > 0.004) { this.string(); this.castNow = true; }
    f.bracket.glow.material.uniforms.power.value = 0.35 + 0.05 * Math.sin(t * 6.1) * Math.sin(t * 2.7);
    r.lamps.forEach((l, i) => (l.intensity = [6.5, 6.5, 9, 7][i] * (0.97 + 0.03 * Math.sin(t * 6.3 + i * 2)) * (1 - 0.35 * r.now.noon)));
    r.win.ropes.forEach((q, i) => { q.g.rotation.z = Math.sin(t * 0.8 + i) * (0.003 + 0.02 * w); });
    f.glass.needle.rotation.z = lerp(f.glass.needle.rotation.z, this.needle(), 1 - Math.exp(-dt * 3));
    if (this.castNow && r.sun.intensity > 0) { r.sun.shadow.needsUpdate = true; this.castNow = false; }
    if (this.envDue > 0 && !this.view.moving && !this.busy && (this.envDue -= dt) <= 0) r.reflect([this.hand.at, g], 1);
    return this.rolling > 0;
  }
  protected dispose() { this.room.dispose(); }

  // ---------------------------------------------------------------- how things look
  private bow() { const o = this.s.hall.open; return o.includes('rain') && o.includes('noon'); }
  private frozen() { const o = this.s.hall.open; return o.includes('tide') && o.includes('snow'); }
  private needle() { const p = pairOf(this.s.hall.open); return p ? -(PAIRS.indexOf(p) / 15) * Math.PI * 2 : -Math.PI / 15; }
  private float(b: Balloon) { this.air = { y: b.up ? HIGH : LOW, z: COURSE[b.at] }; this.string(); }
  /** the line from the reel to the basket, over the gate where it has to be */
  private string() {
    const { y, z } = this.air, a = V([COURSEX, 0.8, REEL[2]]), b = V([COURSEX, y - 0.44, z]), pts = [a]; this.drawn = { y, z };
    if (z < GATE.z) { const at = a.clone().lerp(b, (a.z - GATE.z) / (a.z - b.z)); if (at.y < 2.24) pts.push(V([COURSEX, 2.24, GATE.z])); }
    pts.push(b);
    const line: THREE.Vector3[] = []; for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < 10; k++) { const p = pts[i].clone().lerp(pts[i + 1], k / 10); p.y -= Math.sin((k / 10) * Math.PI) * 0.03 * Math.min(1, pts[i].distanceTo(pts[i + 1])); line.push(p); } line.push(b);
    const l = this.room.f.line; l.geometry.dispose(); l.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line, false, 'centripetal'), 40, 0.0022, 5);
  }
  private little(size: number, wet: number) {
    const i = Math.floor(size), k = lerp(SIZES[i], SIZES[Math.min(GROWN, i + 1)], size - i), d = this.room.f.doors; d.model.scale.setScalar(k); d.model.position.x = DOORS.model.side * 1.5 + lerp(0.052, 0.03, k);
    d.wood.color.setRGB(lerp(1, 0.42, wet), lerp(1, 0.4, wet), lerp(1, 0.36, wet)); d.wood.roughness = lerp(1, 0.35, wet);
  }
  /** the leaves behind the glass draw back once the door is open */
  private leaves(k: number) { const l = this.room.f.doors.leafy; l.position.z = lerp(-0.13, -1.1, k); l.scale.setScalar(lerp(1, 1.7, k)); }
  /** the cord of an open window hangs lower than the others */
  private hang(i: number) { const w = WINDOWS[i].w ?? this.s.hall.panes[i - 4]; return w && this.s.hall.open.includes(w) ? -0.075 : 0; }
  private sounds() {
    const o = this.out ? [] : this.s.hall.open, on = (w: Weather) => (o.includes(w) ? 1 : 0);
    loop('rain', this.out ? 0 : 0.003 + on('rain') * 0.05); loop('patter', this.out ? 0 : 0.008 + on('rain') * 0.1); loop('wind', this.out ? 0.16 : 0.05 + on('snow') * 0.09 + on('gale') * 0.08);
    loop('gale', on('gale') * 0.22); loop('leaves', on('gale') * 0.03 + on('spring') * 0.012 + on('noon') * 0.008); loop('sea', this.out ? 0 : on('tide') * (o.includes('snow') ? 0.03 : 0.3));
  }

  // ---------------------------------------------------------------- the weather
  /** pulls the cord of window i, or tries to */
  private cord(i: number, item: Item | null) {
    const s = this.s, h = s.hall, w = WINDOWS[i].w ?? h.panes[i - 4];
    if (item === 'pull') { if (i !== 1) { this.ui.select(null); sfx.soft(); return this.say('This cord has its own. The one I am looking for ends in loose threads.'); } return void this.mend(); }
    if (item) return this.wrong(item);
    if (!w) { sfx.soft(); return this.say('The sign on this cord is blank. It leads to a window with nothing in it.'); }
    if (i === 1 && h.pull !== 2) { sfx.soft(); return this.say('This cord has lost its pull. All that is left are a few threads, and they slip through my fingers.'); }
    return void this.act(async () => { const all = allMet(h); await this.change(i, w); if (!all && allMet(h)) await this.introduced(); });
  }
  private async mend() {
    const s = this.s, p = this.room.win.ropes[1]; this.ui.select(null);
    await this.act(async () => {
      s.hall.pull = 2; this.keep(); p.pull.visible = true; p.bare.visible = false; const y = p.pull.position.y;
      await tween(0.5, (k) => { p.pull.position.y = y - 0.12 * (1 - k); p.pull.rotation.y = (1 - k) * 6; }); sfx.gear(); this.look('h-gale', true); this.say('It screws on. Now there is something to hold when the wind blows.');
    });
  }
  private async change(i: number, w: Weather) {
    const s = this.s, h = s.hall, r = this.room, f = r.f, was = [...h.open], ropes = r.win.ropes, hung = ropes.map((_, k) => this.hang(k));
    this.say(''); this.teach(null);
    // first everything that follows from it, so that it is kept even if the game is closed now
    h.open = pull(was, w);
    const pair = pairOf(h.open), met = !!pair && !h.pairs.includes(pair); if (met) h.pairs.push(pair);
    const b0 = { ...h.balloon }, d0 = { size: h.size, wet: h.wet }, d1 = season(d0, h.open), melts = h.ice === 3 && h.open.includes('noon');
    h.balloon = drift(b0, h.open); h.size = d1.size; h.wet = d1.wet; if (melts) h.ice = 1;
    const caught = h.green === 0 && hooks(h.balloon); if (caught) h.green = 1;
    this.look('h-cords', true); this.keep();

    sfx.notch(); void tween(0.22, (k) => { ropes[i].g.position.y = hung[i] - 0.09 * k; }).then(() => tween(0.5, (k) => { ropes[i].g.position.y = lerp(hung[i] - 0.09, this.hang(i), k); }, ease.back));
    await wait(0.2); sfx.slide(1); this.sounds();
    const a = { ...r.now }, third = was.length === 2 && h.open.length === 2 && !s.said.includes('h-third');
    if (!this.bow()) f.pot.pull.visible = false;
    await tween(1.25, (k) => { for (const q of WEATHERS) r.now[q] = lerp(a[q], h.open.includes(q) ? 1 : 0, k); ropes.forEach((q, n) => { if (n !== i) q.g.position.y = lerp(hung[n], this.hang(n), k); }); r.show(); this.castNow = true; }); this.envDue = 0.3;
    if (this.bow() && h.pull === 0) f.pot.pull.visible = true;
    if (met) { sfx.shimmer(); const l = f.glass.lamps[PAIRS.indexOf(pair)].material; void tween(1, (k) => { l.emissiveIntensity = 2.6 * k; }); }

    if (b0.at !== h.balloon.at || b0.up !== h.balloon.up) await this.sail(b0, h.balloon, caught);
    if (d0.size !== h.size || d0.wet !== h.wet) { await this.grow(d0, d1, met ? MET[pair] : ''); return; }
    if (caught) return;
    if (melts) { await wait(0.3); sfx.snuff(); this.say('The noon sun has found the key of ice in my pocket. I am back to a wet mold.'); return; }
    if (met) {
      this.say(MET[pair]);
      if (pair === 'rain+noon' || pair === 'snow+tide') { await wait(0.5); const back = await this.view.glance(pair === 'rain+noon' ? V([POT[0] - 0.25, 0.75, POT[2]]) : V([WINDOWS[r.where('tide')].side * 1.5, 1.5, WINDOWS[r.where('tide')].z]), pair === 'rain+noon' ? 46 : 18, 1); await wait(2); await back(); }
      else if (third) await wait(4);
    }
    if (third && this.once('h-third')) { this.keep(); this.say('That would have made three. The window that was open longest has shut itself.'); }
  }
  /** The balloon goes up or down first, then along. */
  private async sail(a: Balloon, b: Balloon, caught: boolean) {
    const y0 = this.air.y, y1 = b.up ? HIGH : LOW, z0 = this.air.z, z1 = COURSE[b.at], f = this.room.f; this.rolling++;
    let back: (() => Promise<void>) | null = null;
    if (b.at === 3 || a.at === 3) back = await this.view.glance(V([COURSEX, 1.9, COURSE[3]]), 24, 0.8);
    const turn = (d: number) => { f.reel.drum.rotation.x += d; };
    if (y0 !== y1) { let p = 0; await tween(Math.abs(y1 - y0) * 0.95, (k) => { this.air.y = lerp(y0, y1, k); turn((k - p) * 5); p = k; }); }
    if (caught) { sfx.pick(); f.stand.key.visible = false; f.balloon.key.visible = true; this.say('The hook has caught the ring of the key. That was either skill or the weather.'); await wait(1.6); }
    if (z0 !== z1) { let p = 0; sfx.whirr(); await tween(0.8 + Math.abs(z1 - z0) * 0.42, (k) => { this.air.z = lerp(z0, z1, k); turn((k - p) * 26); p = k; }, ease.io); sfx.soft(); }
    this.rolling--; this.castNow = true;
    if (back) { await wait(0.5); await back(); }
    if (caught || this.s.hall.green !== 0) return;
    const id = `h-sail${b.at}${b.up ? 'u' : 'd'}`; if (!this.once(id)) return; this.keep();
    const line: Record<string, string> = { 'h-sail0u': 'The balloon has gone up to the ceiling. It seems to like the heat.', 'h-sail1u': 'The wind has taken it as far as the arch. It is up against the wood and cannot get through.', 'h-sail1d': 'The balloon has come down again, just in front of the arch.', 'h-sail2d': 'It has blown under the arch and along the hall, and now the gate has stopped it.', 'h-sail2u': 'The balloon is up at the ceiling again, on the near side of the gate.', 'h-sail3u': 'It has gone over the gate. It is above the landing now, right over a green key on a stand.', 'h-sail0d': 'Without the heat, the balloon has come down into its cradle.' };
    if (line[id]) { await wait(0.2); this.say(line[id]); }
  }
  /** The little door grows, or dries: you go and see. */
  private async grow(a: { size: number; wet: boolean }, b: { size: number; wet: boolean }, first: string) {
    if (first) { this.say(first); await wait(1.6); }
    await this.view.go('model'); await wait(0.3); let more = false;
    if (b.size > a.size) {
      sfx.creak(); this.rolling++;
      await tween(2, (k) => this.little(a.size + (b.size - a.size) * k, lerp(a.wet ? 1 : 0, 1, k))); this.rolling--; sfx.put();
      more = b.size < GROWN && WEATHERS.filter((q) => this.s.hall.open.includes(q)).length === 2 && this.once('h-again');
      this.say(['', 'The little door has grown. It comes up to my knee now, and it is dripping.', 'It has grown again. A child could use it, if the child were not in a hurry.', 'Now it is a proper door. It has also soaked up a good deal of rain.'][b.size]);
    } else { sfx.shimmer(); await tween(1.8, (k) => this.little(b.size, 1 - k)); this.say('The little door is drying in the warm air. The wood ticks as it shrinks back into its frame.'); }
    this.envDue = 0.3; await wait(2.2); if (more) { this.say('It has had enough of this shower. It might like another one.'); await wait(2.6); } await this.view.go('cords');
  }

  // ---------------------------------------------------------------- a key of ice
  private takeMold() { const s = this.s; s.hall.ice = 1; this.room.f.case.mold.visible = false; this.keep(); sfx.pick(); this.say('A brass mold with the hollow of a key in it. It was on the kitchen’s hook.'); }
  private onSill(g: THREE.Group, z: number) { g.position.set(-1.41, 1.008, z); g.visible = true; }
  private async fill() {
    const h = this.s.hall; this.ui.select(null);
    if (!h.open.includes('rain')) { sfx.soft(); return this.say('The window is shut. All that water is on the other side of the glass.'); }
    await this.act(async () => {
      await this.view.go('rainsill'); this.onSill(this.molds.empty, -2.3); sfx.put(); h.ice = 2; this.keep(); await wait(1.1);
      this.molds.empty.visible = false; this.onSill(this.molds.water, -2.3); sfx.soft(); this.say('It fills to the brim. For the moment, it is a key made of rain.'); await wait(1.5);
      this.molds.water.visible = false; sfx.pick(); await this.view.go('wrain');
    });
  }
  private async freeze() {
    const h = this.s.hall, has = this.s.has.includes('ember'); this.ui.select(null);
    if (!h.open.includes('snow')) { sfx.soft(); return this.say('The window is shut. The cold is on the other side of the glass.'); }
    await this.act(async () => {
      await this.view.go('snowsill'); this.onSill(this.molds.water, -5.6); sfx.put(); await wait(0.8);
      const mat = iceMat(), op = mat.opacity; this.frost.visible = true; this.onSill(this.frost, -5.6); this.frost.position.y += 0.001; sfx.shimmer();
      const noon = h.open.includes('noon');
      if (has || noon) {
        await tween(1.1, (k) => { mat.opacity = op * k * 0.8; }); await wait(0.3); await tween(0.9, (k) => { mat.opacity = op * (1 - k) * 0.8; }); this.frost.visible = false; mat.opacity = op;
        this.say(noon ? 'It began to freeze, and then it stopped. The sun from the window across the hall falls right on this sill.' : 'It began to freeze, and then it stopped. Something I am carrying is too warm for it.');
        await wait(1.8); this.molds.water.visible = false; await this.view.go('wsnow'); return;
      }
      h.ice = 3; this.keep(); await tween(1.4, (k) => { mat.opacity = op * k; }); this.molds.water.visible = false; await wait(0.5);
      this.frost.visible = false; sfx.pick(); this.say('It has frozen through. That is a key, as long as nothing warm comes near it.'); await wait(1.2); await this.view.go('wsnow');
    });
  }
  private flame(i: Item | null) {
    const s = this.s, h = s.hall, e = this.room.f.bracket.ember;
    if (i && i !== 'ember') return this.wrong(i);
    this.ui.select(null);
    if (h.bracket) { h.bracket = false; e.visible = false; const melts = h.ice === 3; if (melts) h.ice = 1; this.keep(); sfx.pick(); this.say(melts ? 'I have the ember back, and the key of ice has run down my sleeve. All that is left is the wet mold.' : 'I have the ember back. It is as warm as ever.'); return; }
    if (i === 'ember') { h.bracket = true; e.visible = true; this.keep(); sfx.put(); this.envDue = 0.2; this.say('The bottle sits in the ring as if the ring had been made for it. I can come back for it any time.'); return; }
    this.look('h-bracket');
  }

  // ---------------------------------------------------------------- the pot, the balloon
  private inPot(i: Item | null) {
    const h = this.s.hall; if (i) return this.wrong(i);
    if (h.pull === 0 && this.bow()) { h.pull = 1; this.room.f.pot.pull.visible = false; this.look('h-pot', true); this.keep(); sfx.pick(); sfx.right(); this.say('There is no gold at the end of it, but there is some brass: the pull from a cord, with a leaf on it.'); return; }
    if (this.look('h-pot')) return;
    this.say(this.bow() ? 'The rainbow ends in here. It weighs nothing.' : 'The pot is empty. It looks as if it is waiting for something to come down.');
  }
  private async crank(i: Item | null) {
    if (i) return this.wrong(i);
    const s = this.s, h = s.hall, f = this.room.f, a = { ...h.balloon };
    if (a.at === 0) { sfx.tick(); return this.say(a.up ? 'The balloon is right above its cradle, as high as the ceiling lets it go.' : 'The balloon is already home. The crank only turns one way, and that is this way.'); }
    await this.act(async () => {
      const key = h.green === 1; if (key) h.green = 2; h.balloon = { at: 0, up: a.up }; this.keep(); this.rolling++; sfx.whirr();
      const legs: [number, number][] = []; if (a.at === 3) legs.push([HIGH, COURSE[3]], [HIGH, -10.1]); if (a.at >= 2) legs.push([LOW + 0.1, -8.3], [LOW + 0.1, -6.3]); legs.push([a.up ? HIGH : LOW + 0.1, COURSE[0]]); if (!a.up) legs.push([LOW, COURSE[0]]);
      if (a.at >= 2) void this.view.go('cords', { time: 1.4 });
      for (const [y, z] of legs) { const y0 = this.air.y, z0 = this.air.z, d = Math.hypot(y - y0, z - z0); if (d < 0.01) continue; let p = 0; await tween(0.15 + d * 0.3, (k) => { this.air.y = lerp(y0, y, k); this.air.z = lerp(z0, z, k); f.reel.drum.rotation.x -= (k - p) * d * 9; p = k; }, ease.lin); }
      this.rolling--; sfx.soft();
      if (key) { f.balloon.key.visible = false; sfx.pick(); sfx.right(); this.say('The balloon has brought me the green key. I have tipped it by saying thank you.'); await wait(1); }
      else if (this.once('h-home')) this.say('The line winds in, and the balloon comes home.');
      if (this.view.spot.id !== 'reel') await this.view.go('reel', { time: 1.2 });
      // the windows are still open, of course
      const b = drift(h.balloon, h.open); if (b.at !== h.balloon.at) { const c = { ...h.balloon }; h.balloon = b; this.keep(); await this.sail(c, b, false); this.say('The wind has taken it straight back up the hall. The gale window is still open.'); }
    });
  }

  // ---------------------------------------------------------------- doors
  private async enter(id: PlaceId) {
    if (BUILT.includes(id)) return this.house.travel(id);
    const s = this.s, m = Math.max(1, Math.round(s.time / 60)), n = Object.entries(s.hints).filter(([k]) => k !== 'greet').reduce((a, [, v]) => a + v, 0), all = [...BOOKS.receiving.lots, ...BOOKS.hall.lots];
    this.ui.ending({ title: BOOKS[id].name, line: 'This room is still being built. The door will know you when it is ready.', time: m === 1 ? '1 minute' : `${m} minutes`, lots: `${all.filter((l) => s.lots.includes(l.id)).length} of ${all.length}`, hints: n ? String(n) : 'None', stay: () => {}, again: () => this.house.restart() });
  }
  private async kitchen(i: Item | null) {
    const h = this.s.hall, d = this.room.f.doors;
    if (h.ice === 4) { this.ui.select(null); return this.enter('kitchen'); }
    if (i === 'mold' || i === 'moldwater') { this.ui.select(null); sfx.soft(); return this.say(i === 'mold' ? 'The mold is only the hollow of a key, and there is nothing in it yet.' : 'It runs straight out of the keyhole again. The shape is right, but it will not hold.'); }
    if (i !== 'icekey') { if (i) return this.wrong(i); if (!this.look('h-kitchen')) this.say('It is locked, and there is frost around the keyhole.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      if (this.view.spot.id !== 'klock') await this.view.go('klock');
      h.ice = 4; this.keep(); const k = d.icekey; k.visible = true; const z = k.position.z;
      await tween(0.7, (q) => { k.position.z = z + 0.09 * (1 - q); }); sfx.key(); await wait(0.25);
      await tween(0.6, (q) => { k.rotation.y = -Math.PI / 2 - q * 1.4; }); this.say('It turns. The lock is open, the frost is melting, and the key is going with it.'); sfx.bolt();
      await tween(1.2, (q) => { k.scale.setScalar(1 - q); d.rime.scale.setScalar(1 - q); }); k.visible = d.rime.visible = false; k.scale.setScalar(1);
      await this.view.go('kitchen', { time: 0.9 }); sfx.creak(); sfx.right(); await tween(1.8, (q) => { d.kleaf.rotation.y = 1.25 * q; }); await wait(1.4);
    });
    await this.enter('kitchen');
  }
  private async garden(i: Item | null) {
    const h = this.s.hall, d = this.room.f.doors;
    if (h.green === 3) { this.ui.select(null); return this.enter('conservatory'); }
    if (i !== 'greenkey') { if (i) return this.wrong(i); if (!this.look('h-green')) this.say('It is locked. Something behind the glass has moved a leaf out of the way to look at me.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      if (this.view.spot.id !== 'clock') await this.view.go('clock');
      h.green = 3; this.keep(); const k = d.gkey; k.visible = true; const z = k.position.z;
      await tween(0.7, (q) => { k.position.z = z + 0.09 * (1 - q); }); sfx.key(); await wait(0.25); await tween(0.6, (q) => { k.rotation.y = -Math.PI / 2 - q * 1.4; }); sfx.bolt(); await wait(0.4);
      await this.view.go('conservatory', { time: 0.9 }); k.visible = false; sfx.creak(); sfx.right(); await tween(1.8, (q) => { d.cleaf.rotation.y = 1.25 * q; this.leaves(q); }); this.say('The door is open. The green thing has let go of the glass and is trying to look casual.'); await wait(2.4);
    });
    await this.enter('conservatory');
  }
  private async third(i: Item | null) {
    const h = this.s.hall, d = this.room.f.doors;
    if (h.model === 2) { this.ui.select(null); return this.enter('model'); }
    if (i !== 'modelkey') {
      if (i) return this.wrong(i); if (this.look('h-little')) return;
      this.say(h.size === GROWN ? (h.wet ? 'It is locked, and it is swollen tight in its frame. Wet wood does that.' : 'It is locked. It looks very pleased with its size.') : h.size ? 'It is still not big enough for me, but it is trying.' : 'I could push a letter through it, if I folded the letter twice.'); return;
    }
    this.ui.select(null); sfx.soft();
    if (h.size < GROWN) return this.say(h.size ? 'The keyhole is still too small for the key.' : 'The key is longer than the door is high.');
    if (h.wet) { sfx.jam(); return this.say('The key turns, but the door does not move. The wood is wet, and it has swollen tight in its frame.'); }
    await this.act(async () => {
      h.model = 2; this.keep(); const k = d.mkey; k.visible = true; const z = k.position.z;
      await tween(0.7, (q) => { k.position.z = z + 0.09 * (1 - q); }); sfx.key(); await wait(0.25); await tween(0.6, (q) => { k.rotation.y = -Math.PI / 2 - q * 1.4; }); sfx.bolt(); await wait(0.4); k.visible = false;
      sfx.creak(); sfx.great(); await tween(1.8, (q) => { d.mleaf.rotation.y = -1.35 * q; }); this.say('It opens, and it smells of glue and sawdust. There is a light on upstairs.'); await wait(2.4);
    });
    await this.enter('model');
  }
  private async gate(i: Item | null) {
    const h = this.s.hall;
    if (h.gate) { this.ui.select(null); return this.upstairs(); }
    if (i !== 'stairkey') { if (i) return this.wrong(i); if (!this.look('h-gate')) this.say('It is locked. The sign says "Upstairs, by appointment," and I do not have one.'); return; }
    this.ui.select(null);
    await this.act(async () => { h.gate = true; this.keep(); await this.turnKey('stairkey', this.room.gate, [0.87, 1.055, 0.035]); sfx.bolt(); await wait(0.3); sfx.creak(); sfx.great(); await tween(2.2, (k) => { this.room.gate.rotation.y = 1.3 * k; }); this.say('The gate is open. It seems that I have an appointment.'); await wait(2.4); });
    this.upstairs();
  }
  private upstairs() {
    if (BUILT.includes('nursery')) return void this.house.travel('nursery');
    const s = this.s, m = Math.max(1, Math.round(s.time / 60)), n = Object.entries(s.hints).filter(([k]) => k !== 'greet').reduce((a, [, v]) => a + v, 0), all = BUILT.flatMap((b) => BOOKS[b].lots);
    this.ui.ending({ title: 'Upstairs', line: 'The top of the house is still being built. Everything below it is behind you.', time: `${m} minutes`, lots: `${all.filter((l) => s.lots.includes(l.id)).length} of ${all.length}`, hints: n ? String(n) : 'None', stay: () => {}, again: () => this.house.restart() });
  }

  // ---------------------------------------------------------------- the empty windows, and out of one
  private window(i: number, item: Item | null) {
    const h = this.s.hall, w = WINDOWS[i].w ?? h.panes[i - 4], open = !!w && h.open.includes(w);
    const pane = item ? PANES[item] : undefined;
    if (pane) { if (i < 4 || w) { this.ui.select(null); sfx.soft(); return this.say('This window already has weather of its own.'); } return void this.glaze(i, pane); }
    if (item === 'mold' || item === 'moldwater') {
      if (item === 'mold' && w === 'rain') return void this.fill();
      if (item === 'moldwater' && w === 'snow') return void this.freeze();
      this.ui.select(null); sfx.soft();
      return this.say(w === 'tide' ? 'Salt water. I doubt it would ever freeze into anything with teeth.' : item === 'mold' ? (w === 'snow' && open ? 'Loose snow will not pack into those corners. It would have to be poured in.' : 'There is nothing here to pour into it.') : w === 'rain' ? 'The mold is already full of rain. Any more would only run over the edge.' : 'It stays water. This is not the weather for it.');
    }
    if (item) return this.wrong(item);
    if (w === 'tide' && this.frozen()) return void this.climb();
    if (w === 'tide' || w === 'spring') { this.say(w === 'tide' ? (open ? 'Moonlight on black water. Far out, there is a post with a lamp on it, and something small and bright hangs from it.' : 'A night sea under the moon. Far out on the water, somebody has left a lamp burning.') : 'An orchard in April. If I stand here long enough, I expect to be handed a basket.'); return; }
    this.look(LOT[i]);
  }
  private async glaze(i: number, p: Pane) {
    const s = this.s, h = s.hall, r = this.room, win = r.win.wins[i]; this.ui.select(null);
    await this.act(async () => {
      h.panes[i - 4] = p; this.keep(); sfx.put(); await wait(0.5); sfx.shimmer();
      const u = win.sky.material.uniforms; await tween(0.7, (k) => { u.dim.value = 1 - k; }); r.hang(h.panes); r.show(); setTag(r.win.ropes[i].tag, p); sfx.right(); await tween(1.6, (k) => { u.dim.value = k; }); this.envDue = 0.2;
      this.say(p === 'tide' ? 'The pane goes into the fitting, and the window fills up with the sea.' : 'The pane goes into the fitting, and April comes up in the window like something in a developing tray.');
      await wait(2.6); this.say('Back by the entrance, one of the blank signs has a picture on it now.');
    });
  }
  private async dark() { await tween(0.45, (k) => { this.e.fade = 1 - k; }); }
  private async climb() {
    await this.act(async () => {
      sfx.soft(); this.say('The ice looks thick. I have written "looks" in the ledger and underlined it.'); await wait(1.4); void this.dark(); await wait(0.42);
      this.out = true; this.room.outside(true); this.sounds(); await this.view.go('ice', { time: 0.01 }); this.e.fade = 0; sfx.step();
    });
    this.look('h-ice');
  }
  private async climbIn() {
    await this.act(async () => { sfx.step(); void this.dark(); await wait(0.42); this.out = false; this.room.outside(false); this.sounds(); await this.view.go(windowSpot(this.room.where('tide')), { time: 0.01 }); this.e.fade = 0; this.say('Back inside. The carpet makes much less noise than the sea.'); });
  }
  back() { if (this.free && this.view.spot.id === 'ice') { this.ui.select(null); return void this.climbIn(); } super.back(); }
  private takeModelKey() { const h = this.s.hall; h.model = 1; this.room.sea.key.visible = false; this.keep(); sfx.pick(); sfx.right(); this.say('A steel key on a hook, far out at sea. The tag says "Model Room." I have questions about how it got here.'); }

  // ---------------------------------------------------------------- what can be tapped
  /** From where you stand in the open: where a tap takes you. */
  private ways() {
    const a = (id: string, size: V3, at: V3, spot: string, lot?: string, from: string[] = ['hub'], first?: boolean, use?: (i: Item) => void) => { const h = this.area(id, size, at, (i) => void this.reachFor(i, spot, lot, use), undefined, undefined, from); h.first = first; h.to = () => spot; return h; };
    a('@cords', [1.12, 0.46, 0.12], [CORDS[0], 1.36, CORDS[2] + 0.075], 'cords', 'h-cords', ['hub', 'mid'], true).clear = true;
    a('@case', [0.2, 0.62, 0.8], CASE, 'case', 'h-case'); a('@bracket', [0.4, 0.95, 0.5], [-1.38, 1.55, BRACKET[2]], 'bracket', 'h-bracket', undefined, undefined, (i) => this.flame(i));
    a('@glass', [0.5, 0.95, 0.12], [GLASS[0], 1.6, -0.04], 'glass', 'h-glass'); a('@post', [0.44, 1.9, 0.34], [PIPE[0], 1.7, -0.16], 'post', 'h-post');
    this.area('@umbrellas', [0.4, 1.0, 0.4], [-1.28, 0.5, BRACKET[2]], () => this.look('h-umbrellas'), undefined, undefined, ['hub', 'bracket']);
    this.area('@in', [1.3, 2.4, 0.1], [0, 1.2, -0.02], () => { this.home(); }).to = () => 'out';
    WINDOWS.forEach((w, i) => a(`@${windowSpot(i)}`, [0.16, 2.3, 1.55], [w.side * 1.46, 1.8, w.z], windowSpot(i), LOT[i], i < 2 ? ['hub', 'mid'] : i < 4 ? ['hub', 'mid', 'far'] : ['mid', 'far'], undefined, (it) => this.window(i, it)).clear = true);
    a('@kitchen', [0.18, 2.0, 1.1], [-1.46, 0.95, DOORS.kitchen.z], 'kitchen', 'h-kitchen', ['hub', 'mid', 'far'], undefined, (i) => void this.kitchen(i)); a('@garden', [0.18, 2.5, 1.2], [1.46, 1.2, DOORS.conservatory.z], 'conservatory', 'h-green', ['hub', 'mid', 'far'], undefined, (i) => void this.garden(i));
    a('@reel', [0.36, 1.05, 0.36], [REEL[0], 0.5, REEL[2]], 'reel', 'h-balloon', ['hub', 'mid', 'far']); this.touch.add('@balloon', this.room.f.balloon.g, [0.44, 0.8, 0.44], [0, -0.12, 0], { at: ['hub', 'mid', 'far'], tap: () => { void this.walk('reel', 'h-balloon'); } }).to = () => 'reel';
    // from the middle of the hall the balloon hangs in front of these two, and then it is the balloon that is tapped
    for (const [n, from] of [['', 'hub'], ['2', 'mid']]) {
      const pot = this.area(`@pot${n}`, [0.5, 0.42, 0.42], [POT[0], 0.16, POT[2]], () => { void this.walk('pot', this.s.hall.pull === 0 && this.bow() ? undefined : 'h-pot'); }, undefined, undefined, [from]); pot.first = !n; pot.to = () => 'pot';
      a(`@sampler${n}`, [0.1, 0.4, 0.34], SAMPLER, 'sampler', 'h-sampler', [from], !n);
    }
    a('@arch', [3, 1.2, 0.36], [0, 2.95, ARCH.z], 'arch', 'h-arch', ['hub', 'mid', 'far']);
    a('@gate', [3, 2.3, 0.1], [0, 1.15, GATE.z], 'gate', 'h-gate', ['mid', 'far'], undefined, (i) => void this.gate(i));
    // through the arch, from the entrance, you see the far end: go there
    const on = (id: string, z: number, spot: string, from: string[]) => { const h = this.area(id, [2.3, 2.3, 0.06], [0, 1.2, z], () => { sfx.step(); void this.view.go(spot, { faceTo: V([0.1, 1.4, -13]) }); }, undefined, undefined, from); h.to = () => spot; h.clear = true; };
    on('@far', ARCH.z - 0.1, 'far', ['hub', 'mid', 'arch']); this.area('@floor', [1.6, 0.05, 3.4], [0, 0.03, -5.2], () => { sfx.step(); void this.view.go('mid', { faceTo: V([0.1, 1.45, -9]) }); }).to = () => 'mid'; this.area('@floorfar', [1.8, 0.05, 2.6], [0, 0.03, -9.2], () => { sfx.step(); void this.view.go('far', { faceTo: V([0.1, 1.4, -13]) }); }, undefined, undefined, ['mid']).to = () => 'far';
    const small = () => (this.s.hall.size ? 'model' : 'small');
    this.area('@little', [0.2, 2.3, 1.1], [-1.46, 1.1, DOORS.model.z], (i) => void this.reachFor(i, small(), 'h-little', (q) => void this.third(q)), () => this.s.hall.size > 0, undefined, ['mid', 'far']).to = small; this.area('@tiny', [0.2, 0.42, 0.5], [-1.44, 0.18, DOORS.model.z], (i) => void this.reachFor(i, small(), 'h-little', (q) => void this.third(q)), () => this.s.hall.size === 0, undefined, ['far', 'mid']).to = small;
    a('@bench', [0.5, 0.75, 1.2], [BENCH[0], 0.38, BENCH[2]], 'bench', 'h-shoes', ['far']); a('@picture', [0.1, 0.7, 0.95], [1.46, 1.62, BENCH[2]], 'bench', 'h-picture', ['far']);
    const sea = (p: V3): V3 => [SEA[0] + p[0], SEA[1] + p[1], SEA[2] + p[2]];
    a('@mooring', [0.8, 2.3, 0.6], sea([0.8, 1, -6.6]), 'mooring', undefined, ['ice']); this.area('@boat', [2, 1.1, 2.8], sea([-2.4, 0.4, -9.2]), () => this.look('h-boat'), undefined, undefined, ['ice']);
    this.area('@inside', [2.2, 2.4, 0.3], sea([0, 1.4, 2.6]), () => { void this.climbIn(); }, undefined, undefined, ['ice']); this.area('@moon', [6, 5, 0.1], sea([2, 9, -22]), () => this.say('The moon is out here, too. It looks as if it had been expecting somebody else.'), undefined, undefined, ['ice']);
  }
  /** Walks over to a thing, and tries what is in your hand on it if there is something. */
  private async reachFor(i: Item | null, spot: string, lot?: string, use?: (i: Item) => void) { await this.walk(spot, lot); if (i && use && this.view.spot.id === spot && this.ui.selected === i) use(i); }
  private home() { void this.act(async () => { sfx.creak(); await wait(0.3); }).then(() => this.house.travel('receiving')); }
  private hots() {
    const t = this.touch, T = this.e.scene, r = this.room, f = r.f;
    const add = (id: string, size: V3, at: V3, spots: string[], tap: (i: Item | null) => void, o: { on?: () => boolean; first?: boolean; parent?: THREE.Object3D } = {}) => t.add(id, o.parent ?? T, size, at, { at: spots, tap, on: o.on, first: o.first });
    const see = (id: string, size: V3, at: V3, spots: string[], lot: string) => add(id, size, at, spots, (i) => { if (i) this.wrong(i); else this.look(lot); });
    r.win.ropes.forEach((q, i) => add(`cord${i}`, [0.165, 0.36, 0.1], [0, 1.34, 0], ['cords'], (it) => this.cord(i, it), { parent: q.g }));
    add('rule', [0.62, 0.24, 0.05], [0, 2.42, CORDS[2] + 0.09], ['hub', 'cords'], () => this.say('"Two windows at a time. The house catches cold."'));
    // by the entrance
    add('mold', [0.13, 0.19, 0.1], [0, 0, 0.01], ['case'], (i) => { if (i) this.wrong(i); else this.takeMold(); }, { parent: f.case.mold, on: () => this.s.hall.ice === 0 });
    add('casein', [0.1, 0.5, 0.72], CASE, ['case'], (i) => { if (i) this.wrong(i); else if (this.s.hall.ice) this.say('Five hooks and five labels, and now there is nothing on any of the hooks.'); else this.look('h-case'); });
    ([['Kitchen: lost, see mold.', -2], ['Conservatory: sent up by air.', -1], ['Model Room: out of the window.', 0], ['Nursery: not yet.', 1], ['Winding Room: she has it.', 2]] as [string, number][]).forEach(([l, x]) => add(`label${x + 2}`, [0.1, 0.11, 0.118], [1.46, CASE[1] - 0.145, CASE[2] + x * 0.122], ['case'], () => this.say(`The label says "${l}"`)));
    add('ring', [0.34, 0.34, 0.3], [-1.33, BRACKET[1] + 0.03, BRACKET[2]], ['bracket'], (i) => this.flame(i)); add('cloak', [0.05, 0.2, 0.44], [-1.48, BRACKET[1] + 0.3, BRACKET[2]], ['bracket'], () => this.say('"Cloakroom. Kindly leave wet umbrellas and open flames at the door."'));
    add('glass', [0.44, 0.44, 0.08], [GLASS[0], GLASS[1], -0.04], ['glass'], (i) => { if (i) return this.wrong(i); void this.walk('dial').then(() => this.marks()); }); add('dial', [0.4, 0.4, 0.06], [GLASS[0], GLASS[1], -0.04], ['dial'], () => this.marks());
    add('slip', [0.15, 0.17, 0.08], [GLASS[0], GLASS[1] - 0.4, -0.04], ['glass', 'dial'], (i) => void this.slip(i), { first: true, on: () => allMet(this.s.hall) });
    add('mail', [0.4, 0.34, 0.34], [PIPE[0], PIPE[1] - 0.06, -0.13], ['post'], (i) => void this.mail(i)); see('pipe', [0.2, 1.7, 0.2], [PIPE[0], 2.3, -0.08], ['post'], 'h-post');
    // windows
    WINDOWS.forEach((w, i) => add(`win${i}`, [0.2, 2.85, 1.5], [w.side * 1.48, 1.48, w.z], [windowSpot(i)], (it) => this.window(i, it)));
    // the rain and the snow that have come in: as good as the window itself
    for (const i of [0, 2]) this.area(`wet${i}`, [1.15, 0.1, 1.7], [WINDOWS[i].side * 0.9, 0.05, WINDOWS[i].z], (it) => { if (it || this.view.spot.id === windowSpot(i)) this.window(i, it); else void this.walk(windowSpot(i), LOT[i]); }, () => this.s.hall.open.includes(WINDOWS[i].w!), undefined, ['hub', 'mid', 'far', windowSpot(i)]);
    // the middle of the hall
    add('kdoor', [0.1, 1.85, 0.9], [-1.5, 0.93, DOORS.kitchen.z], ['kitchen'], (i) => { if (!i && this.s.hall.ice < 4) return void this.walk('klock', 'h-kitchen'); void this.kitchen(i); }); add('klock', [0.12, 0.34, 0.3], [-1.47, 0.95, DOORS.kitchen.z - 0.3], ['klock'], (i) => void this.kitchen(i));
    add('gdoor', [0.1, 2.35, 1.0], [1.5, 1.15, DOORS.conservatory.z], ['conservatory'], (i) => { if (!i && this.s.hall.green < 3) return void this.walk('clock', 'h-green'); void this.garden(i); }); add('glock', [0.12, 0.36, 0.3], [1.47, 1.0, DOORS.conservatory.z + 0.42], ['clock'], (i) => void this.garden(i));
    add('crank', [0.34, 0.3, 0.26], [REEL[0], 0.74, REEL[2]], ['reel'], (i) => void this.crank(i)); add('cage', [0.34, 0.75, 0.3], [REEL[0], 1.28, REEL[2]], ['reel'], (i) => { if (i) this.wrong(i); else if (!this.look('h-balloon')) this.say(this.s.hall.balloon.at ? 'The cradle is empty. The line runs off along the hall.' : 'The balloon sits in its cradle. There is a small hook under the basket.'); });
    add('pot', [0.46, 0.36, 0.4], [POT[0], 0.14, POT[2]], ['pot'], (i) => this.inPot(i)); see('sampler', [0.08, 0.36, 0.3], SAMPLER, ['sampler', 'pot'], 'h-sampler');
    see('arch', [3, 1.2, 0.36], [0, 2.95, ARCH.z], ['arch'], 'h-arch');
    // the far end
    add('gate', [3, 2.2, 0.06], [0, 1.1, GATE.z], ['gate'], (i) => void this.gate(i)); add('greenkey', [0.24, 0.36, 0.2], [STAND[0], 1.0, STAND[2]], ['gate'], (i) => { if (i) this.wrong(i); else this.say('A green key on a stand marked "Parcels, by air only." I can see it perfectly well, which is the annoying part.'); }, { first: true, on: () => this.s.hall.green === 0 });
    add('stairs', [1.7, 2.4, 0.1], [0.25, 1.3, -L], ['gate'], (i) => void this.gate(i), { on: () => this.s.hall.gate });
    add('littledoor', [0.12, 0.34, 0.4], [-1.45, 0.14, DOORS.model.z], ['small'], (i) => void this.third(i)); add('modeldoor', [0.14, 2.3, 1.1], [-1.46, 1.1, DOORS.model.z], ['model'], (i) => void this.third(i));
    see('shoes', [0.44, 0.24, 1.15], [BENCH[0], 0.1, BENCH[2]], ['bench'], 'h-shoes'); see('blankets', [0.36, 0.26, 1.1], [BENCH[0], 0.6, BENCH[2]], ['bench'], 'h-blankets'); see('picture', [0.1, 0.65, 0.9], [1.46, 1.62, BENCH[2]], ['bench'], 'h-picture');
    add('seakey', [0.22, 0.32, 0.22], [0, -0.03, 0], ['mooring'], (i) => { if (i) this.wrong(i); else this.takeModelKey(); }, { parent: r.sea.key, first: true, on: () => this.s.hall.model === 0 });
    add('lamp', [0.7, 2.2, 0.4], [SEA[0] + 0.85, SEA[1] + 1.1, SEA[2] - 6.6], ['mooring'], (i) => { if (i) this.wrong(i); else this.say(this.s.hall.model ? 'A lamp on a mooring post. Somebody comes out here to fill it, and I do not want to know in what.' : 'A lamp on a mooring post, and a hook under it with a key.'); });
  }
  private marks() { const n = this.s.hall.pairs.length; this.say(n === 15 ? 'All fifteen marks are lit. Every weather in this house has met every other, and a slip of paper has come out at the bottom.' : n ? `${n === 1 ? 'One mark is' : `${n} marks are`} lit, out of fifteen. A mark lights up when two weathers are in the hall at once.` : 'Fifteen marks, each with two small pictures on it. None of them is lit.'); }
  /** The last two weathers have met: you go over, the lights run around the barometer, and it hands over what it has kept. */
  private async introduced() {
    const g = this.room.f.glass; await wait(2.2); this.say('');
    sfx.step(); await this.view.go('glass'); this.look('h-glass', true); this.say(''); sfx.great();
    await tween(2.4, (k) => { g.lamps.forEach((l, i) => { const d = (k * 30 - i + 60) % 15; l.material.emissiveIntensity = 2.6 + (k < 1 ? 5 * Math.max(0, 1 - d / 4) : 0); }); }, ease.lin);
    sfx.paper(); await tween(0.9, (k) => g.slide(k)); this.say('That was the last pair. A slip of paper has come out under the barometer.');
  }
  private async slip(i: Item | null) { if (i) return this.wrong(i); await this.ui.paper(INTRODUCED, true); if (this.once('h-slip')) { this.keep(); this.say('It was good of her to say so. I have put it in the ledger.'); } }
  private async mail(i: Item | null) {
    if (i) return this.wrong(i);
    const h = this.s.hall; if (!this.room.f.mail.can.visible) return void this.look('h-post');
    await this.ui.paper(POSTED); this.look('h-post', true);
    if (!h.letter) { h.letter = true; this.keep(); this.say('Mr. Sloane is very cheerful for a man who is still at the office. I did not have dinner, now that he mentions it. I usually do not.'); }
  }
}
export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> { const r = await buildHall(house.e, house.m, step); await step(0.92); return new Hall(house, r); }
void clamp; void NAMES;
