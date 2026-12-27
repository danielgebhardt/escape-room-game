/** The Model Room, played: what can be touched, and what it does here and in the model. The rules are in src/puzzles, the words in src/story/model.ts. */
import * as THREE from 'three';
import { loop, setMood, sfx } from '../../core/audio.ts';
import { ease, tween, wait } from '../../core/tween.ts';
import { Place, type House } from '../../game/place.ts';
import { itemModel } from '../../game/things.ts';
import { TIME } from '../../gfx/fx.ts';
import { lerp, type V3 } from '../../gfx/geo.ts';
import type { Drag } from '../../game/touch.ts';
import { balks, runs, type Nook } from '../../puzzles/inch.ts';
import { aim, content, FIGURES, looks, sees, STARS, type Figure } from '../../puzzles/watchers.ts';
import type { PlaceId } from '../../story/book.ts';
import { AUDIENCE, AWAY, dark, HAND, LAMP, lit, MAIL, on, standing, TIN, type ModelState } from '../../story/model.ts';
import type { Item, State } from '../../story/state.ts';
import { buildScene, byWall, CUPBOARD, EYE, ROOF, SWING, type Scene, type Twin } from './build.ts';
import { forget } from './creature.ts';
import { SEAT, STAND, way } from './house.ts';
import { ATTIC, BENCH, BOUNDS, DISH, DOOR, EYEBOX, H, HALF, HOLE, hourAt, inward, KEYWALL, LAMP as LAMPAT, PLAN, polar, POST, R, ROOMS, S, SHELF, SPOTS, TABLE, TUBE, V, WARDROBE, WINDOW, FRONT } from './plan.ts';

type Lamped = Exclude<Nook, 'attic'>;
const ROOMSPOT: Record<Lamped, string> = { kitchen: 'kitchen', receiving: 'receiving', hall: 'smallhall', conservatory: 'conservatory' };
const ROOMLOT: Record<Lamped, string> = { kitchen: 'mkitchen', receiving: 'mreceiving', hall: 'mhall', conservatory: 'mconservatory' };
/** how far above the finger, in pixels, the foot of a dragged thing is */
const CLEAR = 24;
const isFigure = (i: unknown): i is Figure => FIGURES.includes(i as Figure);
/** where the three figures stand in the cupboard, and the dancer on her shelf, a twelfth of their size */
const FOUND: Partial<Record<Figure, V3>> = { admiral: byWall(CUPBOARD.deg, R + 0.14, CUPBOARD.y - CUPBOARD.h / 2 + 0.006, -0.16), baker: byWall(CUPBOARD.deg, R + 0.12, CUPBOARD.y - CUPBOARD.h / 2 + 0.006, 0.01), clerk: byWall(CUPBOARD.deg, R + 0.15, CUPBOARD.y - CUPBOARD.h / 2 + 0.006, 0.17), dancer: byWall(SHELF.deg, R - 0.27, SHELF.y + 0.018, 0.0) };
const FACE: Record<Figure, number> = { admiral: CUPBOARD.deg, baker: CUPBOARD.deg, clerk: CUPBOARD.deg, dancer: SHELF.deg, empress: 0 };
type LightName = 'moon' | 'lamp' | 'model' | 'near' | 'fill' | 'mini' | 'carry' | 'doll0' | 'doll1';

class ModelRoom extends Place {
  private glow = {} as Record<LightName, number>;
  private glowing = false;
  private envDue = 0;
  private skyDue = 0;
  private castNow = true;
  private winder: THREE.Group;
  /** Inch is on her way somewhere */
  private running = false;
  private near = { twitch: 0 };
  /** lights up the star that a dragged thing would land on */
  private mark = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.36, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0.85, depthWrite: false }));
  protected noLines = ['That does nothing, here or in the model.', 'No. It is the wrong idea in both sizes.', 'I have written that down as a mistake, in small handwriting.', 'It does not belong there.', 'I tried it. The house did not seem to notice.'];

  constructor(house: House, private r: Scene) {
    super(house, 'model', SPOTS, BOUNDS); this.roomy();
    this.winder = itemModel(this.m, 'windkey'); this.winder.visible = false; this.e.scene.add(this.winder);
    this.mark.visible = false; r.mini.add(this.mark);
    this.places(); this.attic(); this.rooms(); this.details();
    for (const k of Object.keys(this.want()) as LightName[]) this.glow[k] = 0;
  }
  private get q(): ModelState { return this.s.model; }

  // ---------------------------------------------------------------- the room as the state says it is
  set(s: State) {
    this.s = s; const q = s.model, r = this.r;
    r.house.leaves.forEach((l) => (l.rotation.y = q.wound ? (l.name === 'left' ? -2.5 : 2.5) : 0));
    r.shell.shut.rotation.y = q.wound ? Math.PI : 0; r.roof.set((o) => (o.rotation.x = q.wound ? ROOF : 0)); this.winder.visible = false;
    this.e.scene.background = q.wound ? r.above : new THREE.Color(0x000000);
    this.shove(q.moved ? 1 : 0); this.doors(r.wardrobe, s.said.includes('mgloves') && q.moved ? 1 : 0); this.doors(r.cupboard, q.cup === 2 ? 1 : 0);
    this.lids(q.eye ? 1 : 0); r.hand.visible = false; this.running = false;
    this.arrange();
    Object.assign(this.glow, this.want()); this.lights(0); this.castNow = true; this.envDue = 0.01; this.skyDue = q.wound ? 0.01 : 0;
    loop('works', q.wound ? 0.02 : 0); setMood(Number(q.wound) + Number(q.eye) + Number(q.dined));
    super.set(s);
  }
  /** Puts every loose thing where it is. */
  private arrange() {
    const q = this.q, r = this.r, st = standing(q);
    const goal = this.focusOn;
    for (const f of FIGURES) {
      const t = r.figures[f], at = q.at[f], big = f in st;
      t.set((o) => { o.visible = at !== HAND; });
      if (at === AWAY) t.set((o) => { o.position.set(...FOUND[f]!); o.rotation.set(0, inward(FACE[f])[1], 0); o.scale.setScalar(S); });
      else if (at >= 0) { const p = hourAt(at), to = big && goal ? goal : hourAt(aim(f, at)); t.set((o) => { o.position.set(p[0], big ? 0.006 : 0.012, p[2]); o.rotation.set(0, Math.atan2(to[0] - p[0], to[2] - p[2]), 0); o.scale.setScalar(big ? 1 : S); }); }
      this.beam(f, st);
      t.w.eyes.emissiveIntensity = big ? 5 : 0.6;
    }
    const lamp = r.thimble, th = q.thimble;
    lamp.set((o) => { o.visible = th !== HAND; if (th === LAMP) { o.position.set(LAMPAT[0], LAMPAT[1] + 0.21, LAMPAT[2]); o.rotation.set(Math.PI, 0.4, 0.03); } else if (th >= 0) { const p = hourAt(th); o.position.set(p[0], 0.006, p[2]); o.rotation.set(0, 0.7, 0); } });
    for (const f of r.flames) f.on = th === LAMP ? 0 : 1;
    r.glow.uniforms.power.value = th === LAMP ? 0 : 0.16;
    r.greatKey.set((o) => (o.visible = q.cup === 0)); r.ghost.set((o) => (o.visible = q.cup > 0));
    r.cheese.set((o) => { o.visible = q.cheese; o.position.set(DISH[0], 0.02, DISH[2]); o.rotation.y = 2.2; if (q.dined) { const n = this.dish(0.36); o.position.set(n[0], 0.0, n[2]); o.scale.setScalar(0.72); } else o.scale.setScalar(1); });
    r.lying.set((o) => { o.visible = q.tiny === 2 && !q.key; const p = hourAt(q.lie); o.position.set(p[0], 0.016, p[2]); o.rotation.set(-Math.PI / 2, 0, 0.8); });
    r.benches.set((o) => { const t = o.getObjectByName('tin'); if (t) t.visible = !q.tin; });
    r.carrier.visible = q.mail === 1;
    r.lamps.forEach((o, i) => { const n = q.lamps[i]; o.visible = !!n; if (n && n !== 'attic') { o.position.set(...this.stand(i, n)); r.shine(i, n); } });
    if (!this.running) this.settle();
    this.castNow = true;
  }
  /** a point beside Inch's dish, toward the middle of the room */
  private dish(d: number): V3 { return polar(HOLE.deg, Math.hypot(DISH[0], DISH[2]) - d); }
  private stand(_i: number, n: Lamped): V3 { return STAND[n]; }
  /** Inch where she rests */
  private settle() {
    const q = this.q, r = this.r, g = r.runner.g;
    g.visible = !q.dined;
    if (!q.dined) {
      const n = q.inch.at, p = SEAT[n], hides = n !== 'attic' && q.lamps.includes(n);
      g.position.set(p[0] + (hides ? 0.02 : 0), p[1], p[2] - (hides ? 0.17 : 0)); g.rotation.set(0, hides ? 2.5 : { kitchen: 0.5, receiving: 0.7, hall: 0.2, conservatory: -0.6, attic: 0 }[n], 0);
      r.runner.key.visible = true;
    }
    r.inch.set((o) => { o.visible = q.dined; o.position.set(...this.dish(-0.33)); o.rotation.y = inward(HOLE.deg)[1]; const k = o.getObjectByName('key'); if (k) k.visible = q.tiny === 0 && !q.key; });
    r.eater.eyes.emissiveIntensity = dark(q) ? 0.55 : 0.03;
  }
  /** what all five look at once they are content */
  private get focusOn(): V3 | null { return this.q.eye ? EYEBOX : null; }
  private beam(f: Figure, st: ReturnType<typeof standing>) {
    const t = this.r.figures[f], h = st[f];
    if (h === undefined) { t.beam.set((o) => (o.visible = false)); t.pool.set((o) => (o.visible = false)); return; }
    const p = hourAt(h), other = sees(st, f), goal = this.focusOn, to = goal ?? hourAt(aim(f, h));
    const d = new THREE.Vector3(to[0] - p[0], 0, to[2] - p[2]).normalize(), a = V([p[0], EYE + 0.02, p[2]]).addScaledVector(d, 0.15);
    const b = goal ? V(goal) : other ? V([to[0], 0.7, to[2]]).addScaledVector(d, -0.13) : V([to[0], 0.01, to[2]]);
    t.beam.set((o) => { o.visible = true; o.position.copy(a); o.rotation.set(0, 0, 0); o.scale.set(1, 1, a.distanceTo(b)); const v = b.clone().sub(a).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); });
    t.pool.set((o) => { o.visible = !goal && !other; o.position.set(to[0], 0.014, to[2]); });
  }
  private shove(k: number) { const d = lerp(WARDROBE.from, WARDROBE.to, k); this.r.wardrobe.set((o) => { o.position.set(...polar(d, WARDROBE.r)); o.rotation.y = inward(d)[1]; }); this.castNow = true; }
  private doors(t: Twin, k: number) { t.set((o) => { o.getObjectByName('left')!.rotation.y = -SWING * k; o.getObjectByName('right')!.rotation.y = SWING * k; }); this.castNow = true; }
  private lids(k: number) { this.r.benches.set((o) => { o.getObjectByName('lid0')!.rotation.x = -1.75 * k; o.getObjectByName('lid1')!.rotation.x = 1.75 * k; }); this.castNow = true; }

  protected arrive(from: PlaceId | 'new' | null) {
    const q = this.q;
    if (!q.seen) { q.seen = true; this.keep(); void this.act(async () => { await wait(0.9); this.say('This is the house. That is to say, this is a model of it, in a room of it. I would like to sit down, but I have read the notice about sitting down.'); }); }
    else if (from && q.key && this.once('mback')) this.say('The Model Room. Everything is the size I left it.');
    // closed right after the last of the five was set down
    this.judge();
  }

  // ---------------------------------------------------------------- every frame
  protected live(dt: number): boolean {
    this.r.carryTo(this.e.camera); this.lights(dt); this.breathe(dt);
    if (this.castNow) { this.r.shadows(); this.castNow = false; }
    if (!this.view.moving || !this.playing) {
      if (this.skyDue > 0 && (this.skyDue -= dt) <= 0) { this.r.lookUp([this.hand.at]); this.castNow = true; this.envDue = Math.max(this.envDue, 0.02); }
      else if (this.envDue > 0 && (this.envDue -= dt) <= 0) this.r.reflect([this.hand.at]);
    }
    return this.running || this.glowing;
  }
  protected dispose() { this.r.dispose(); forget(); loop('works', 0); }
  private want(): Record<LightName, number> {
    const q = this.q, d = dark(q), at = this.view.spot.id;
    const close = ['attic', 'table', 'kitchen', 'receiving', 'smallhall', 'conservatory'].includes(at);
    return { moon: 330, lamp: d ? 0 : 46, model: d ? 5 : 15, near: d ? 0 : 8, fill: d ? 4.6 : 9, mini: d ? 0 : 0.05, carry: (d ? (at === 'inch' ? 2.4 : 1.3) : close ? 0.3 : at === 'cupboard' ? 2.2 : 0.9) - this.view.held * 0.2, doll0: q.lamps[0] ? 1.6 : 0, doll1: q.lamps[1] ? 1.6 : 0 };
  }
  private lights(dt: number) {
    const w = this.want(), L = this.r.lights as unknown as Record<string, THREE.Light>, t = TIME.value; let far = false;
    for (const k of Object.keys(w) as LightName[]) {
      const a = this.glow[k], b = dt ? lerp(a, w[k], 1 - Math.exp(-dt * 3.2)) : w[k];
      if (k !== 'carry' && Math.abs(b - w[k]) > Math.max(0.03, w[k] * 0.03)) far = true;
      this.glow[k] = b; L[k].intensity = b * (k === 'lamp' || k === 'near' || k === 'mini' ? 0.97 + 0.03 * Math.sin(t * 6.7 + Math.sin(t * 2.9) * 2) : 1);
    }
    this.r.sky.intensity = lerp(0.55, 0.75, Math.min(1, this.glow.lamp / 46));
    if (this.glowing && !far) { this.envDue = 0.1; if (this.q.wound) this.skyDue = 0.06; }
    this.glowing = far;
  }
  private breathe(dt: number) {
    const q = this.q, t = TIME.value, st = standing(q), k = 1 - Math.exp(-dt * 6);
    for (const f of FIGURES) {
      const h = this.r.figures[f].w.heart, n = f in st ? looks(st, f) : 0, two = n > 1;
      h.emissive.set(two ? 0xff1808 : 0xff9a38);
      h.emissiveIntensity = lerp(h.emissiveIntensity, q.eye || n === 1 ? 4.5 : two ? 3 + 2 * Math.sin(t * 9) : 0, k);
    }
    if (q.dined) { const b = 1 + Math.sin(t * 2.1) * 0.012; this.r.inch.set((o) => o.scale.set(1, b, 1)); this.r.eater.ears.forEach((e, i) => { e.rotation.y = (i ? 0.35 : -0.35) + Math.max(0, Math.sin(t * 0.9 + i * 2) - 0.93) * 4 * Math.sin(t * 30); }); }
    else if (!this.running) { this.near.twitch = Math.max(0, Math.sin(t * 1.3) - 0.9) * 10; this.r.runner.g.scale.setScalar(S * (1 + Math.sin(t * 7) * 0.006)); this.r.runner.g.rotation.x = -this.near.twitch * 0.05; }
    this.r.glint.material.uniforms.power.value = 0.2 + 0.2 * Math.max(0, Math.sin(t * 2.2));
  }
  /** a heavy thing is set down in the big room when a small one is set down in the model */
  private thump(v = 1) { sfx.put(); setTimeout(() => { sfx.soft(); sfx.step(); if (v > 1) sfx.bolt(); }, 120); }

  // ---------------------------------------------------------------- from the middle of the room
  private places() {
    const to = (spot: string, first?: string) => (i: Item | null) => { if (i) this.ui.select(null); void this.walk(spot, first); };
    const a = (id: string, size: V3, at: V3, spot: string, first?: string, rot?: V3, on?: () => boolean) => { this.area(id, size, at, to(spot, first), on, rot).to = () => spot; };
    const q = () => this.q;
    this.area('model', [1.25, 0.62, 0.6], [0, 0.92, TABLE.z + 0.05], (i) => { if (i && !['windkey', 'dolllamp1', 'dolllamp2'].includes(i)) this.ui.select(null); void this.walk('table', 'mhouse'); });
    this.area('modelattic', [0.72, 0.36, 0.62], [0, 1.4, TABLE.z], (i) => { if (!q().wound) { if (i !== 'windkey') this.ui.select(null); void this.walk('table', 'mhouse'); } else void this.walk('attic'); });
    a('tablelegs', [1.2, 0.6, 1.2], [0, 0.3, TABLE.z], 'table', 'mhouse');
    this.area('window', [1.0, 1.0, 0.2], [0, WINDOW.y, -R], (i) => { if (i) return this.wrong(i); this.look('mwindow'); });
    this.area('roof', [5, 0.1, 5], [0, H + 0.4, 0], (i) => { if (i) return this.wrong(i); if (!q().wound) this.say('A pointed roof with an iron hinge along one side. I have never seen a hinge on a roof, and I would like to know who opens it.'); else { this.look('mroof'); } });
    // the west side
    const wd = (d: number, on: () => boolean, id: string) => this.area(id, [1.1, 2.1, 0.55], polar(d, WARDROBE.r, 1.05), () => { this.ui.select(null); if (q().moved) void this.walk('gloves'); else void this.walk('west', 'mwardrobe'); }, on, inward(d));
    wd(WARDROBE.from, () => !q().moved, 'wardrobe0'); wd(WARDROBE.to, () => q().moved, 'wardrobe1');
    this.area('cupboard', [0.8, 0.95, 0.3], polar(CUPBOARD.deg, R - 0.1, CUPBOARD.y), (i) => { if (i && i !== 'cupkey') this.ui.select(null); void this.walk('cupboard').then(() => { if (q().cup < 2 && !i) this.say('A cupboard in the wall, where the wardrobe used to stand. It has two small doors, and it is locked.'); }); }, () => q().moved, inward(CUPBOARD.deg));
    a('plan', [0.95, 0.75, 0.12], polar(PLAN.deg, R - 0.03, PLAN.y), 'plan', 'mplan', inward(PLAN.deg));
    for (const [id, w, h, y] of [['lamp', 0.22, 1.9, 0.95], ['lamptop', 0.42, 0.55, 2.17]] as const) this.area(id, [w, h, w], [LAMPAT[0], y, LAMPAT[2]], () => { this.ui.select(null); void this.walk('lamp', 'mlamp').then(() => { if (dark(q())) this.say('The bucket is over the lamp. It makes a very good snuffer.'); }); });
    // the north-east
    a('bigkey', [0.7, 1.45, 0.3], polar(KEYWALL.deg, R - 0.1, KEYWALL.y - 0.42), 'key', 'mkeybig', inward(KEYWALL.deg), () => q().cup === 0);
    a('bigkey2', [0.7, 1.45, 0.3], polar(KEYWALL.deg, R - 0.1, KEYWALL.y - 0.42), 'key', undefined, inward(KEYWALL.deg), () => q().cup > 0);
    a('shelf', [1.35, 0.55, 0.45], polar(SHELF.deg, R - 0.2, SHELF.y + 0.16), 'shelf', 'mshelf', inward(SHELF.deg));
    this.area('hole', [0.85, 0.95, 0.3], polar(HOLE.deg, R - 0.05, 0.45), () => { this.ui.select(null); void this.walk('inch', 'mhole'); }, undefined, inward(HOLE.deg));
    this.area('dish', [0.66, 0.2, 0.66], [DISH[0], 0.08, DISH[2]], () => { const i = this.ui.selected; void this.walk('inch', 'mdish'); if (i && i !== 'inchcheese') this.ui.select(null); }).first = true;
    this.area('inch', [0.62, 0.8, 0.62], this.high(this.dish(-0.33), 0.42), () => { this.ui.select(null); void this.walk('inch', 'minch'); }, () => q().dined, inward(HOLE.deg));
    // the east
    a('bench', [1.5, 1.15, 0.7], polar(BENCH.deg, BENCH.r, 0.6), 'bench', 'mbench', inward(BENCH.deg));
    this.area('eyebox', [0.36, 0.24, 0.3], [EYEBOX[0], 0.95, EYEBOX[2]], () => { this.ui.select(null); void this.walk('box', 'mbox'); });
    // the south
    this.area('door', [1.2, 2.3, 0.2], polar(DOOR.deg, R - 0.05, 1.1), (i) => { if (i) this.ui.select(null); void this.walk('door'); });
    this.area('tube', [0.32, 0.6, 0.35], polar(TUBE.deg, R - 0.12, TUBE.y), (i) => { if (i) this.ui.select(null); void this.walk('tube'); }, undefined, inward(TUBE.deg));
    this.area('post', [0.36, 0.9, 0.35], polar(POST.deg, R - 0.12, POST.y), (i) => { if (i) this.ui.select(null); void this.walk('post').then(() => { if (q().mail !== 1) this.say('The firm\'s own mail. Messages come down the pipe with a cough, and they are never good news.'); }); }, undefined, inward(POST.deg));
    // what stands on the ring at its full size
    for (const h of STARS) {
      const p = hourAt(h);
      this.area(`star${h}`, [0.52, 0.06, 0.52], [p[0], 0.02, p[2]], (i) => { if (i) { this.ui.select(null); this.say('If I put it down here, it would stay the size it is. There is another floor just like this one, however.'); } else this.look2('mstar', 'A brass star, set into the floor. There are seven of them, on a ring like the face of a clock.'); });
      this.area(`big${h}`, [0.46, 1.3, 0.46], [p[0], 0.66, p[2]], (i) => { if (i) return this.wrong(i); this.standingAt(h); }, () => { const o = on(this.q, h); return isFigure(o) && !(o === 'dancer' && this.q.small); });
      this.touch.add(`here${h}`, this.e.scene, [0.42, 0.36, 0.42], [p[0], 0.18, p[2]], { at: ['hub'], first: true, on: () => { const o = on(this.q, h); return o === 'key' || o === 'thimble' || (o === 'dancer' && this.q.small); }, tap: () => this.pickHere(h) });
    }
  }
  private high(p: V3, y: number): V3 { return [p[0], y, p[2]]; }
  /** a remark that is not for the ledger */
  private look2(_id: string, line: string) { this.say(line); }
  private standingAt(h: number) {
    const o = on(this.q, h) as Figure, q = this.q;
    if (this.q.eye) { this.look('maudience'); return; }
    if (o === 'empress' && !this.s.lots.includes('mempress')) { this.look('mempress'); return; }
    if (q.box && !this.s.lots.includes('maudience')) { this.look('maudience'); return; }
    const n = looks(standing(q), o), who = { admiral: 'The admiral', baker: 'The baker', clerk: 'The clerk', dancer: 'The dancer', empress: 'The empress' }[o];
    this.say(n === 1 ? `${who} is being looked at, and glows with it. It must be nice.` : n > 1 ? `${who} is being looked at by ${n === 2 ? 'two' : 'three or more'} at once, and has gone red.` : `Nobody is looking at ${who.toLowerCase()}. At this size I cannot move anybody, either.`);
  }
  /** things of a sensible size on the floor of this room */
  private pickHere(h: number) {
    const o = on(this.q, h), q = this.q;
    if (this.ui.selected && this.ui.selected !== 'dancer') this.ui.select(null);
    if (o === 'thimble') { this.look('mbucket'); return; }
    if (o === 'dancer') { q.at.dancer = HAND; q.small = false; sfx.pick(); this.arrange(); this.keep(); this.ui.select('dancer'); this.say('She is four inches tall again, which is the size of the others.'); return; }
    if (o === 'key') void this.takeKey();
  }

  // ---------------------------------------------------------------- winding it up
  private async wind(i: Item | null) {
    const q = this.q, r = this.r;
    if (q.wound) { if (i) return this.wrong(i); this.say('It is wound, and I am not going to find out what happens if it is wound twice.'); return; }
    if (i !== 'windkey') { if (i) return this.wrong(i); this.say('A square shaft in the base, like the ones on the machines downstairs. It wants a winding key.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      const w = this.winder, p = r.house.shaft.position; w.visible = true; w.scale.setScalar(0.95); w.rotation.set(Math.PI / 2, 0, 0);
      await tween(0.6, (k) => { w.position.set(p.x, p.y, p.z + 0.17 - k * 0.12); });
      sfx.wind(); await tween(1.3, (k) => { w.rotation.set(Math.PI / 2, k * Math.PI * 3, 0); r.house.shaft.rotation.z = -k * Math.PI * 3; });
      q.wound = true; this.keep(); r.lookUp([this.hand.at]); this.e.scene.background = r.above; this.castNow = true;
      await tween(0.4, (k) => { w.position.z = p.z + 0.05 + k * 0.12; }); w.visible = false;
      sfx.whirr(); loop('works', 0.05); void sfx.creak();
      await tween(2.2, (k) => { r.house.leaves.forEach((l) => (l.rotation.y = (l.name === 'left' ? -2.5 : 2.5) * k)); r.shell.shut.rotation.y = Math.PI * k; this.castNow = true; });
      await wait(0.3); sfx.creak();
      // the little roof lifts, and so does the one overhead
      const lift = tween(4.2, (k) => { r.roof.set((o) => (o.rotation.x = ROOF * k)); this.castNow = true; }, ease.io);
      await wait(0.7); this.say('The roof of the model is opening. I can hear a second roof.');
      sfx.slide(2.4); sfx.thunder(0.7);
      const back = await this.view.glance(V([-0.9, 4.6, -3.0]), 74, 1.4);
      await lift; sfx.bolt(); await wait(1.4); await back();
      loop('works', 0.02); this.envDue = 0.05; this.look('mroof', true);
    });
  }

  // ---------------------------------------------------------------- the attic of the model
  /** a touch box in the model, given in the measures of the big room */
  private inAttic(id: string, size: V3, at: V3, tap: (i: Item | null) => void, o: { on?: () => boolean; first?: boolean; rot?: V3; drag?: (hit: THREE.Vector3) => Drag | null; kin?: string; shape?: () => THREE.Object3D | null } = {}) { return this.touch.add(`m:${id}`, this.r.mini, size, at, { at: ['attic'], tap, ...o }); }
  private attic() {
    const q = () => this.q;
    for (const h of STARS) {
      const p = hourAt(h);
      const star = this.inAttic(`star${h}`, [0.6, 0.12, 0.6], [p[0], 0.05, p[2]], (i) => this.star(h, i), { drag: () => this.dragFrom(h) });
      const shape = () => { const o = on(q(), h); return o === 'thimble' ? this.r.thimble.small : o === 'key' ? this.r.lying.small : o ? this.r.figures[o].small : null; };
      // with something to set down, an empty star wins over whoever stands in front of it
      Object.defineProperty(star, 'first', { get: () => { const i = this.ui.selected; return !!i && !on(q(), h) && (isFigure(i) || i === 'tinydancer' || i === 'thimble' || i === 'tinykey'); } });
      this.inAttic(`on${h}`, [0.36, 1.2, 0.36], [p[0], 0.62, p[2]], (i) => this.star(h, i), { on: () => { const o = on(q(), h); return isFigure(o) && !(o === 'dancer' && q().small); }, drag: () => this.dragFrom(h), kin: 'standing', shape });
      this.inAttic(`thing${h}`, [0.5, 0.42, 0.5], [p[0], 0.2, p[2]], (i) => this.star(h, i), { on: () => { const o = on(q(), h); return o === 'thimble' || o === 'key' || (o === 'dancer' && q().small); }, drag: () => this.dragFrom(h), kin: 'standing', shape });
    }
    const wd = (d: number, id: string, o: () => boolean) => this.inAttic(id, [1.1, 2.1, 0.6], polar(d, WARDROBE.r, 1.05), (i) => { if (i) return this.wrong(i); void this.push(); }, { on: o, rot: inward(d) });
    wd(WARDROBE.from, 'wardrobe0', () => !q().moved); wd(WARDROBE.to, 'wardrobe1', () => q().moved);
    this.inAttic('key', [0.5, 1.4, 0.4], polar(KEYWALL.deg, R - 0.12, KEYWALL.y - 0.4), (i) => { if (i) return this.wrong(i); this.takeGreatKey(); }, { on: () => q().cup === 0, rot: inward(KEYWALL.deg) });
    this.inAttic('dancer', [0.5, 0.56, 0.36], this.high(FOUND.dancer!, SHELF.y + 0.16), (i) => { if (i) this.ui.select(null); this.takeDancer(); }, { on: () => q().at.dancer === AWAY, first: true });
    this.inAttic('shelf', [1.35, 0.5, 0.45], polar(SHELF.deg, R - 0.2, SHELF.y + 0.16), (i) => { if (i) return this.wrong(i); this.say('The same toys on the same shelf, each about as big as a crumb. I can reach all of them now.'); }, { rot: inward(SHELF.deg) });
    this.inAttic('lamp', [0.62, 1.0, 0.62], [LAMPAT[0], 2.1, LAMPAT[2]], (i) => this.lampTap(i));
    this.inAttic('lamppole', [0.3, 1.6, 0.3], [LAMPAT[0], 0.8, LAMPAT[2]], (i) => this.lampTap(i));
    this.inAttic('dish', [0.8, 0.3, 0.8], [DISH[0], 0.1, DISH[2]], (i) => this.dishTap(i));
    this.inAttic('hole', [0.85, 0.95, 0.3], polar(HOLE.deg, R - 0.05, 0.45), (i) => { if (i) return this.dishTap(i); this.say('In the model it is only a mouse hole. I find that I like it much better at this size.'); }, { rot: inward(HOLE.deg) });
    this.inAttic('inch', [0.7, 0.85, 0.7], this.high(this.dish(-0.33), 0.45), (i) => { if (i) this.ui.select(null); this.takeTiny(); }, { on: () => q().dined, first: true });
    this.inAttic('model', [1.35, 0.9, 0.8], [0, 1.05, TABLE.z], (i) => { if (i) return this.wrong(i); this.look('mmodel'); });
    this.inAttic('bench', [1.5, 1.15, 0.7], polar(BENCH.deg, BENCH.r, 0.6), (i) => { if (i) return this.wrong(i); this.say('The workbench, with a stool, and with tools too small for anybody. I looked for the bench in the bench, and stopped myself.'); }, { rot: inward(BENCH.deg) });
    this.inAttic('cupboard', [0.8, 0.95, 0.3], polar(CUPBOARD.deg, R - 0.1, CUPBOARD.y), (i) => { if (i === 'cupkey') { this.ui.select(null); this.say('The key is as big as this whole cupboard. It would fit the other one.'); } else if (i) this.wrong(i); else this.say(q().cup === 2 ? (q().box ? 'The little cupboard is open too, and just as empty.' : 'The little cupboard is open too. The three figures in it are no bigger than pins.') : 'The cupboard is here as well. The keyhole is too small to see.'); }, { on: () => q().moved, rot: inward(CUPBOARD.deg) });
    this.inAttic('window', [1.0, 1.0, 0.2], [0, WINDOW.y, -R], (i) => { if (i) return this.wrong(i); this.look('mwindow'); });
    this.inAttic('plan', [0.95, 0.75, 0.15], polar(PLAN.deg, R - 0.03, PLAN.y), (i) => { if (i) return this.wrong(i); this.say('The plan of the house, on the wall of the house. This one says one inch to the foot as well, and it is right again.'); }, { rot: inward(PLAN.deg) });
    this.inAttic('floor', [5.4, 0.02, 5.4], [0, 0, 0.2], (i) => { if (!i) return; if (['windkey', 'cupkey', 'dolllamp1', 'dolllamp2', 'inchcheese'].includes(i)) this.star(-1, i); else { this.say('It would only fall over there. The brass stars are level.'); } });
  }
  /** a tap on a star of the little floor, or on what stands there; -1 = beside them */
  private star(h: number, i: Item | null) {
    const q = this.q, there = h < 0 ? null : on(q, h);
    if (i && isFigure(i) || i === 'tinydancer' || i === 'thimble' || i === 'tinykey') {
      if (h < 0) return;
      this.ui.select(null);
      this.put(i, h, there); return;
    }
    if (i === 'dolllamp1' || i === 'dolllamp2') { this.ui.select(null); this.say('There is a lamp in the attic already, and it is a good deal too bright for my taste.'); return; }
    if (i === 'inchcheese') { this.ui.select(null); this.say('Not on the floor. The tin says that she only eats from her own dish.'); return; }
    if (i === 'ember') { this.ui.select(null); this.say('A live ember in here would set fire to the little curtains, and to the big ones with them.'); return; }
    if (i === 'cupkey') { this.ui.select(null); this.say('I only just took it out of there. If I put it back, it will be as big as a child again.'); return; }
    if (i) return this.wrong(i);
    if (!there) { this.say(q.box ? 'A star with nobody on it.' : 'A star the size of a button. There are seven of them in the ring.'); return; }
    this.lift(h, there);
  }
  /** takes what stands on a star of the model into the hand */
  private lift(h: number, there: NonNullable<ReturnType<typeof on>>) {
    const q = this.q; void h;
    if (isFigure(there)) {
      if (q.eye) { this.look('maudience', true); this.say('They are content where they are. I have never been able to say that of five people before.'); return; }
      if (there === 'empress' && !q.box) { if (this.once('mempress')) this.say('I have picked up the empress between two fingers. I heard something very large leave the floor behind me.'); else sfx.pick(); }
      q.at[there] = HAND; sfx.pick(); this.arrange(); this.keep(); this.ui.select(there === 'dancer' && q.small ? 'tinydancer' : there); return;
    }
    if (there === 'thimble') { q.thimble = HAND; sfx.pan(); this.arrange(); this.keep(); this.ui.select('thimble'); if (this.once('mthimble')) this.say('It is a thimble. It was always a thimble. It is only a bucket from the other side.'); return; }
    q.tiny = 1; sfx.pick(); this.arrange(); this.keep(); this.ui.select('tinykey');
  }
  /** sets something down on a star of the model; what stood there comes into the hand */
  private put(i: Item, h: number, there: ReturnType<typeof on>) {
    const q = this.q;
    if (there && isFigure(there) && q.eye) { this.say('They are content where they are. I will not start that again.'); return; }
    if (there === 'thimble') q.thimble = HAND; else if (there === 'key') q.tiny = 1; else if (there) q.at[there] = HAND;
    if (i === 'thimble') q.thimble = h; else if (i === 'tinykey') { q.tiny = 2; q.lie = h; } else q.at[i === 'tinydancer' ? 'dancer' : (i as Figure)] = h;
    this.arrange(); this.keep();
    const big = isFigure(i); if (big) this.thump(); else sfx.put();
    const t = big ? this.r.figures[i] : i === 'thimble' ? this.r.thimble : i === 'tinydancer' ? this.r.figures.dancer : this.r.lying, y = t.small.position.y;
    void tween(0.22, (k) => { t.small.position.y = y + (1 - k) * 0.5; }, ease.in);
    if (there) this.ui.select(there === 'key' ? 'tinykey' : there === 'dancer' && q.small ? 'tinydancer' : there);
    if (big && this.once('mbig')) this.say('Something very heavy has just been set down behind me.');
    else if (i === 'tinydancer' && this.once('mtinyput')) this.say('I have set her down. From up here she is a speck of pink paint.');
    else if (i === 'tinykey') this.say('There. It is so small that I can hardly see it, and I heard it land in the room behind me.');
    this.judge();
  }
  private judge() { if (!this.q.eye && content(standing(this.q))) void this.attention(); }
  /** all five are content, and turn to the box with the eye */
  private async attention() {
    const q = this.q, r = this.r; this.ui.select(null);
    await this.act(async () => {
      await wait(0.7); sfx.right(); await wait(1.1);
      const from = FIGURES.map((f) => r.figures[f].big.rotation.y); q.eye = true; this.keep();
      await this.view.go('hub', { time: 1.6, faceTo: V([1.9, 1.0, 0.75]) });
      this.say('They are all content. I think they have some attention left over.');
      for (const f of FIGURES) { r.figures[f].beam.set((o) => (o.visible = false)); r.figures[f].pool.set((o) => (o.visible = false)); }
      this.lids(0); sfx.slide(1.6);
      const to = FIGURES.map((f) => { const p = hourAt(q.at[f]); return Math.atan2(EYEBOX[0] - p[0], EYEBOX[2] - p[2]); });
      await tween(1.7, (k) => { FIGURES.forEach((f, i) => { const d = Math.atan2(Math.sin(to[i] - from[i]), Math.cos(to[i] - from[i])); r.figures[f].set((o) => (o.rotation.y = from[i] + d * k)); }); this.castNow = true; });
      this.arrange(); this.lids(0); sfx.shimmer(); await wait(0.9);
      await this.view.go('box'); if (!this.s.lots.includes('mbox')) this.look('mbox', true); await wait(0.5);
      sfx.gear(); await tween(1.5, (k) => this.lids(k)); sfx.great(); this.envDue = 0.1;
      this.say('The eye has opened. There is a tin in it, with a label.');
    });
  }
  /** Moves what stands on a star to another one with the finger. */
  private dragFrom(h: number): Drag | null {
    const q = this.q, o = on(q, h);
    if (!o || (q.eye && isFigure(o))) return null;
    const r = this.r, t: Twin = isFigure(o) ? r.figures[o] : o === 'thimble' ? r.thimble : r.lying, y = t.small.position.y;
    const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(ATTIC[1] + 0.03)), p = new THREE.Vector3(), at = new THREE.Vector3(...hourAt(h));
    if (isFigure(o)) { r.figures[o].beam.set((x) => (x.visible = false)); r.figures[o].pool.set((x) => (x.visible = false)); }
    sfx.pick();
    // the star it would land on lights up, since a finger hides most of the floor
    // some aim with the finger, some with the thing above it: the star is the one nearest to a point between the two
    const aim = new THREE.Vector3(...hourAt(h)), near = () => { const [to] = STARS.map((s) => ({ s, d: Math.hypot(hourAt(s)[0] - aim.x, hourAt(s)[2] - aim.z) })).sort((a, b) => a.d - b.d); return to.d < 0.8 ? to.s : null; };
    let lit: number | null = null;
    return {
      move: (_x, _y, ray, finger) => {
        if (!(finger ? this.touch.above(ray, CLEAR * 0.55) : ray).intersectPlane(floor, p)) return; aim.set((p.x - ATTIC[0]) / S, 0, (p.z - ATTIC[2]) / S);
        if (!(finger ? this.touch.above(ray, CLEAR) : ray).intersectPlane(floor, p)) return; at.set((p.x - ATTIC[0]) / S, 0, (p.z - ATTIC[2]) / S); const l = Math.hypot(at.x, at.z); if (l > 2.7) at.multiplyScalar(2.7 / l); t.small.position.set(at.x, y + 0.12, at.z); t.big.visible = false; this.castNow = true;
        const s = near(); if (s !== lit) { lit = s; if (s !== null) sfx.tick(0.4); }
        this.mark.visible = lit !== null; if (lit !== null) { const c = hourAt(lit); this.mark.position.set(c[0], 0.02, c[2]); }
      },
      end: () => {
        this.mark.visible = false;
        const s = near(), other = s !== null && s !== h ? on(q, s) : null, ok = s !== null && s !== h && !(q.eye && isFigure(other));
        const send = (x: NonNullable<ReturnType<typeof on>>, s: number) => { if (x === 'thimble') q.thimble = s; else if (x === 'key') q.lie = s; else q.at[x] = s; };
        if (ok) { send(o, s); if (other) send(other, h); }
        this.arrange(); this.keep(); if (isFigure(o)) this.thump(); else sfx.put();
        if (ok) { if (isFigure(o) && this.once('mbig')) this.say('Something very heavy has just been set down behind me.'); this.judge(); }
      },
      cancel: () => { this.mark.visible = false; this.arrange(); },
    };
  }

  // ---------------------------------------------------------------- the wardrobe, the key, the cupboard
  private async push() {
    const q = this.q, r = this.r;
    if (q.moved) { this.say('I have moved it once. I am not going to do that again. I know now who does it.'); return; }
    await this.act(async () => {
      sfx.tap(); await tween(0.25, (k) => { this.r.wardrobe.small.position.y = Math.sin(k * Math.PI) * 0.03; });
      sfx.thunder(0.8); const back = await this.view.glance(V(polar(this.e.camera.aspect < 1 ? 272 : 279, 2.7, 2.3)), 82, 0.9);
      const h = r.hand, d0 = WARDROBE.from, mid = (d: number) => { const e = polar(d - 11.5, WARDROBE.r + 0.05); h.position.set(e[0], 0, e[2]); h.rotation.set(0, inward(d)[1] + Math.PI / 2, 0); };
      h.visible = true; mid(d0 - 5);
      await tween(1.5, (k) => { h.position.y = lerp(9.5, 2.75, k); this.castNow = true; }, ease.out);
      await wait(0.45); await tween(0.35, (k) => { const y = h.position.y; mid(d0 - 5 + 5 * k); h.position.y = y; this.castNow = true; });
      sfx.slide(2.1); q.moved = true; this.keep();
      await tween(2.2, (k) => { const y = h.position.y; this.shove(k); mid(lerp(WARDROBE.from, WARDROBE.to, k)); h.position.y = y; }, ease.io);
      sfx.bolt(); await wait(0.5);
      await tween(1.3, (k) => { h.position.y = lerp(2.75, 10.5, k); this.castNow = true; }, ease.in); h.visible = false;
      await wait(0.6); await back(); this.skyDue = 0.05;
      this.say('The wardrobe has moved. I have decided not to look up again.');
    });
  }
  private takeGreatKey() {
    const q = this.q; q.cup = 1; sfx.pick(); this.arrange(); this.keep(); this.skyDue = 0.05; this.ui.select('cupkey');
    this.say('A small iron key. I heard two hooks creak behind me, the way hooks do when something heavy leaves them.');
  }
  private takeDancer() {
    const q = this.q; q.at.dancer = HAND; q.small = true; sfx.pick(); this.arrange(); this.keep(); this.ui.select('tinydancer');
    this.say(q.box ? 'I have the dancer. She is no taller than a grain of rice, and she has lost none of her poise.' : 'A tiny wooden dancer. I had to use tweezers, which I carry for stamps.');
  }
  private async openCupboard(i: Item | null) {
    const q = this.q;
    if (q.cup === 2) { if (i) return this.wrong(i); if (!q.box) void this.takeFigures(); else void this.ui.paper(AUDIENCE).then(() => this.say('I have left the sheet where it was. The rest of the cupboard is empty.')); return; }
    if (i !== 'cupkey') { if (i) return this.wrong(i); sfx.tap(); this.say('It is locked. The keyhole is an ordinary one, for an ordinary key.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      q.cup = 2; this.arrange(); this.keep(); await this.turnKey('cupkey', this.r.cupboard.big.getObjectByName('right')!, [0.038 - CUPBOARD.w / 2, 0, 0.0145]); sfx.creak();
      await tween(1.4, (k) => this.doors(this.r.cupboard, k)); this.say('There are three painted figures in it, and a sheet of paper.');
    });
  }
  private async takeFigures() {
    const q = this.q; q.box = true; for (const f of ['admiral', 'baker', 'clerk'] as const) q.at[f] = HAND;
    sfx.pick(); this.arrange(); this.keep(); await this.ui.paper(AUDIENCE);
    if (!this.s.lots.includes('maudience')) this.look('maudience', true);
    this.say('An admiral, a baker and a clerk. I know of a fourth one, who is somewhat larger.');
    if (!q.mail) { q.mail = 1; this.keep(); await wait(4.5); if (!this.playing) return; sfx.tube(); this.arrange(); sfx.cork(); this.teach('Something has arrived in the glass pipe by the door.', 7); }
  }

  // ---------------------------------------------------------------- the lamp and the cheese
  private lampTap(i: Item | null) {
    const q = this.q;
    if (i === 'thimble') {
      this.ui.select(null); q.thimble = LAMP; sfx.pan(); sfx.snuff(); this.arrange(); this.keep();
      void tween(0.2, (k) => { this.r.thimble.small.position.y = LAMPAT[1] + 0.21 + (1 - k) * 0.4; }, ease.in);
      this.say('It has gone dark in the model. It has also gone dark in here.'); void this.stir(); return;
    }
    if (i) return this.wrong(i);
    if (dark(q)) { if (q.dined) { this.say('She is still eating. I will leave the light off until she has finished.'); return; } q.thimble = HAND; sfx.pan(); sfx.match(); this.arrange(); this.keep(); this.ui.select('thimble'); this.say('There is light again, in both sizes.'); return; }
    this.say('The lamp in the model is burning too. The flame is as big as a poppy seed, and I still cannot blow it out. I have tried.');
  }
  private dishTap(i: Item | null) {
    const q = this.q;
    if (i === 'inchcheese') { this.ui.select(null); q.cheese = true; sfx.put(); this.thump(); this.arrange(); this.keep(); this.say('Cheese for one. The smell behind me has become remarkable.'); void this.stir(); return; }
    if (i === 'tinykey' || i === 'dolllamp1' || i === 'dolllamp2') { this.star(-1, i); if (i === 'tinykey') this.wrong(i); return; }
    if (i) return this.wrong(i);
    this.say(q.cheese ? 'The cheese is on the dish. It only wants somebody to eat it.' : 'A dish the size of a coat button, with a name on it. It is empty.');
  }

  // ---------------------------------------------------------------- the four rooms, two lamps and Inch
  private rooms() {
    const q = () => this.q, open = () => q().wound, at = ['table', ...Object.values(ROOMSPOT)], T = this.e.scene;
    this.touch.add('shaft', T, [0.14, 0.09, 0.08], [0, 0.66, TABLE.z + 0.32], { at: ['table'], first: true, tap: (i) => void this.wind(i) });
    this.touch.add('front', T, [HALF * 2, 0.5, 0.04], [0, 0.97, FRONT + 0.03], { at: ['table'], on: () => !open(), tap: (i) => { if (i === 'windkey') return void this.wind(i); if (i) return this.wrong(i); this.look('mhouse'); } });
    this.touch.add('drum', T, [0.62, 0.4, 0.6], [0, 1.4, TABLE.z], { at: ['table'], tap: (i) => { if (open()) { void this.walk('attic'); return; } if (i === 'windkey') return void this.wind(i); if (i) return this.wrong(i); this.say('The attic of the model is round, like this room, and it is shut. There is light in its windows.'); } });
    for (const n of Object.keys(ROOMS) as Lamped[]) {
      const b = ROOMS[n];
      this.touch.add(`room:${n}`, T, [b.w, b.h, 0.02], [b.at[0], b.at[1] + b.h / 2, b.at[2] - b.d / 2 + 0.02], { at, on: open, tap: (i) => this.roomTap(n, i) });
      this.touch.add(`front:${n}`, T, [b.w, b.h, 0.01], [b.at[0], b.at[1] + b.h / 2, FRONT - 0.01], { at: ['table'], on: open, tap: (i) => this.roomTap(n, i) });
      for (const k of [0, 1]) this.touch.add(`lamp${k}:${n}`, T, [0.045, 0.06, 0.05], [STAND[n][0], STAND[n][1] + 0.022, STAND[n][2]], { at, first: true, on: () => open() && q().lamps[k] === n, tap: (i) => { if (i === 'dolllamp1' || i === 'dolllamp2') return this.roomTap(n, i); if (i) return this.wrong(i); this.takeLamp(k); } });
    }
    this.touch.add('runner', this.r.runner.g, [0.5, 0.55, 1.0], [0, 0.22, 0], { at: Object.values(ROOMSPOT), first: true, on: () => open() && !q().dined && !this.running, tap: (i) => { if (i === 'inchcheese') { this.ui.select(null); this.say('She looked at it, and then she looked away, politely. She only eats from her own dish.'); } else if (i === 'dolllamp1' || i === 'dolllamp2') this.roomTap(q().inch.at as Lamped, i); else if (i) this.wrong(i); else if (this.s.lots.includes('minch')) this.say('She will not be picked up. She is only an inch high, and I have still been stared down.'); else this.look('minch'); } });
  }
  private roomTap(n: Lamped, i: Item | null) {
    const q = this.q, spot = ROOMSPOT[n];
    if (i === 'dolllamp1' || i === 'dolllamp2') {
      const k = i === 'dolllamp1' ? 0 : 1;
      this.ui.select(null);
      if (q.lamps.includes(n)) { this.say('There is a lamp in that room already.'); return; }
      q.lamps[k] = n; sfx.put(); sfx.match(); this.arrange(); this.keep(); void this.stir(n); return;
    }
    if (i === 'ember') { this.ui.select(null); this.say('A live ember would set fire to the little curtains, and to the big ones with them.'); return; }
    if (i === 'inchcheese') { this.ui.select(null); this.say('Not in there. The tin says that she only eats from her own dish, in the attic.'); return; }
    if (i === 'tinykey' && n === 'hall') { this.ui.select(null); this.say('It would fit the little gate at the end of the hall. I would like to open the big one.'); return; }
    if (i) return this.wrong(i);
    if (this.view.spot.id !== spot) { void this.walk(spot, ROOMLOT[n]); return; }
    this.look(ROOMLOT[n]);
  }
  private takeLamp(k: number) { const q = this.q; q.lamps[k] = null; sfx.pick(); this.arrange(); this.keep(); this.ui.select(k ? 'dolllamp2' : 'dolllamp1'); void this.stir(); }
  /** Something about the light has changed: Inch goes where she goes. `n` = the room that has just been lit. */
  private async stir(n?: Lamped) {
    const q = this.q; if (q.dined) return;
    const was = q.inch, run = runs(q.inch, lit(q), q.cheese);
    if (!run.path.length) {
      if (n && n === q.inch.at) { this.settle(); this.say(balks(q.inch, lit(q)) ? 'She looked back the way she had come, and would not go. She has hidden at the back.' : n === 'hall' && !dark(q) && !q.lamps.includes(q.inch.from as Lamped) ? 'She looked up at the attic, which is as bright as day. Then she hid at the back of the hall.' : 'She had nowhere to go, so she has hidden at the back. I can still see her tail.'); }
      return;
    }
    q.inch = run.end; if (run.dined) q.dined = true; this.keep();
    this.running = true;
    await this.act(async () => {
      const g = this.r.runner.g; g.visible = true; let at: Nook = was.at;
      for (const to of run.path) {
        if (at === 'attic') { // nothing on the dish: she goes home by a way of her own
          sfx.tick(0.5); await wait(0.7); await tween(0.4, (k) => g.scale.setScalar(S * (1 - k) + 0.0001)); g.position.set(...SEAT.kitchen); g.rotation.set(0, 0.5, 0); await tween(0.4, (k) => g.scale.setScalar(S * k + 0.0001)); at = 'kitchen'; continue;
        }
        await this.scurry(at, to); at = to; await wait(0.18);
      }
      if (!run.dined) return;
      sfx.tick(0.4); await wait(0.5); this.running = false; this.arrange();
      await wait(0.5); sfx.creak(); sfx.thunder(0.9);
      const back = await this.view.glance(V([DISH[0], 0.62, DISH[2]]), 52, 1.3); await wait(0.6);
      this.say('Somebody was breathing behind me. I listened carefully. It is not me.');
      if (!this.s.lots.includes('minch')) this.look('minch', true);
      await wait(2.4); await back();
    });
    this.running = false; this.arrange();
    if (run.path.includes('attic') && !run.dined) this.say(q.cheese ? '' : 'She went all the way up to her dish, found nothing on it, and went home by some way of her own.');
    else if (!run.dined && this.once('mrun')) this.say('She did not care for the lamp. She has gone somewhere darker.');
  }
  private async scurry(a: Nook, b: Nook) {
    const g = this.r.runner.g, c = new THREE.CatmullRomCurve3(way(a, b), false, 'centripetal'), l = c.getLength(), p = new THREE.Vector3(), d = new THREE.Vector3(); let n = 0;
    await tween(Math.max(0.55, l / 0.42), (k) => {
      c.getPointAt(k, p); c.getTangentAt(k, d); g.position.copy(p); g.rotation.set(-Math.asin(Math.max(-1, Math.min(1, d.y))), Math.atan2(d.x, d.z), 0, 'YXZ'); g.position.y += Math.abs(Math.sin(k * l * 90)) * 0.003; g.scale.setScalar(S);
      if (k * l > n * 0.045) { n++; sfx.tick(0.35); } this.castNow = true;
    }, ease.lin);
    g.rotation.order = 'XYZ';
  }

  // ---------------------------------------------------------------- the stair key
  private takeTiny() {
    const q = this.q;
    if (q.key || q.tiny) { this.say('She has nothing left but the ribbon and the cheese, and she only cares about one of them.'); return; }
    q.tiny = 1; sfx.pick(); this.arrange(); this.keep(); this.ui.select('tinykey');
    this.say('I lifted a key off a mouse with tweezers. It is about as long as an eyelash.');
  }
  private async takeKey() {
    const q = this.q; if (q.key) return;
    this.ui.select(null); q.key = true; q.tiny = 0; sfx.pick(); this.arrange(); this.keep();
    await this.act(async () => { sfx.great(); await wait(0.4); this.say('An iron key, with a tag that says "Up." There is only one thing on this floor that goes up, and it is behind the gate at the end of the hall.'); await wait(1.5); });
  }

  // ---------------------------------------------------------------- things to look at, up close
  private details() {
    const t = this.touch, T = this.e.scene, q = () => this.q;
    const see = (id: string, size: V3, at: V3, spots: string[], f: (i: Item | null) => void, o: { on?: () => boolean; first?: boolean; rot?: V3 } = {}) => t.add(id, T, size, at, { at: spots, tap: f, ...o });
    const say = (line: string | (() => string)) => (i: Item | null) => { if (i) return this.wrong(i); this.say(typeof line === 'string' ? line : line()); };
    const lots = (id: string) => (i: Item | null) => { if (i) return this.wrong(i); this.look(id); };
    // the wardrobe and what was behind it
    see('w:wardrobe', [1.1, 2.1, 0.55], polar(WARDROBE.from, WARDROBE.r, 1.05), ['west'], (i) => { if (i) return this.wrong(i); sfx.jam(); this.say('I put my shoulder to it. One of us moved, and it was me.'); }, { on: () => !q().moved, rot: inward(WARDROBE.from) });
    see('w:floor', [1.4, 0.05, 0.7], polar(284, 2.75, 0.02), ['west'], say('The boards are scraped in a curve along the wall. Somebody moves this wardrobe, and often.'), { rot: inward(284) });
    see('w:wardrobe2', [1.1, 2.1, 0.55], polar(WARDROBE.to, WARDROBE.r, 1.05), ['west', 'gloves', 'cupboard'], (i) => { if (i) return this.wrong(i); void this.gloves(); }, { on: () => q().moved, rot: inward(WARDROBE.to) });
    see('w:cupboard', [0.72, 0.76, 0.3], polar(CUPBOARD.deg, R - 0.05, CUPBOARD.y), ['west', 'cupboard'], (i) => { if (this.view.spot.id === 'west') { void this.walk('cupboard'); if (i && i !== 'cupkey') this.ui.select(null); } else void this.openCupboard(i); }, { on: () => q().moved, rot: inward(CUPBOARD.deg) });
    // the wall with the key, the shelf, the hole
    see('k:key', [0.7, 1.45, 0.3], polar(KEYWALL.deg, R - 0.1, KEYWALL.y - 0.42), ['key'], (i) => { if (i === 'cupkey') { this.ui.select(null); this.say('The key in my hand fits the mark on the wall exactly, if I stand eighty feet away.'); } else if (i) this.wrong(i); else if (q().cup) this.say('Two hooks, and a pale mark in the shape of a very large key. Nobody carried it past me.'); else this.look('mkeybig'); }, { rot: inward(KEYWALL.deg) });
    see('s:shelf', [1.35, 0.55, 0.45], polar(SHELF.deg, R - 0.2, SHELF.y + 0.16), ['shelf'], (i) => { if (i) return this.wrong(i); this.look('mshelf'); }, { rot: inward(SHELF.deg) });
    see('s:dancer', [0.16, 0.2, 0.16], this.high(FOUND.dancer!, SHELF.y + 0.08), ['shelf'], say('A wooden dancer, about four inches tall. I stretched. I jumped, once, after checking that I was alone. I cannot reach her.'), { on: () => q().at.dancer === AWAY, first: true });
    see('i:hole', [0.85, 0.95, 0.2], polar(HOLE.deg, R, 0.45), ['inch'], lots('mhole'), { rot: inward(HOLE.deg) });
    see('i:dish', [0.66, 0.16, 0.66], [DISH[0], 0.07, DISH[2]], ['inch'], (i) => { if (i === 'inchcheese') { this.ui.select(null); this.say('One crumb, on a dish two feet across. She would think that I was being funny.'); } else if (i) this.wrong(i); else if (q().cheese) this.say(q().dined ? 'There is not going to be any left.' : 'A piece of cheese as big as my head, and nobody eating it.'); else this.look('mdish'); });
    see('i:inch', [0.62, 0.8, 0.62], this.high(this.dish(-0.33), 0.42), ['inch'], (i) => { if (i) return this.wrong(i); this.look('minch', true); this.say('Inch is having dinner. I am being very polite, and standing quite close to a wall.'); }, { on: () => q().dined, rot: inward(HOLE.deg) });
    const kp = this.dish(-0.33), kd = inward(HOLE.deg)[1];
    see('i:key', [0.17, 0.2, 0.17], [kp[0] + Math.sin(kd) * 0.22, 0.39, kp[2] + Math.cos(kd) * 0.22], ['inch'], () => void this.takeKey(), { on: () => q().dined && !q().tiny && !q().key, first: true });
    // the bench
    const b = (x: number, z: number, y: number): V3 => { const a = inward(BENCH.deg)[1], o = polar(BENCH.deg, BENCH.r); return [o[0] + x * Math.cos(a) + z * Math.sin(a), y, o[2] - x * Math.sin(a) + z * Math.cos(a)]; };
    see('b:bench', [1.45, 0.5, 0.66], b(0, 0, 0.92), ['bench'], lots('mbench'), { rot: inward(BENCH.deg) });
    see('b:stool', [0.44, 0.62, 0.44], b(-0.28, 0.52, 0.31), ['bench'], lots('mstool'));
    see('b:box', [0.34, 0.22, 0.26], b(0.42, 0.1, 0.94), ['bench', 'box'], (i) => { if (i) return this.wrong(i); if (this.view.spot.id === 'bench') { void this.walk('box', 'mbox'); return; } if (q().eye && !q().tin) void this.takeTin(); else if (q().eye) void this.ui.paper(TIN).then(() => this.say('The eye is still open. It has the look of somebody who has seen five people get along.')); else this.look('mbox'); }, { rot: inward(BENCH.deg), first: true });
    // the lamp, the plan
    see('l:lamp', [0.42, 2.45, 0.42], [LAMPAT[0], 1.22, LAMPAT[2]], ['lamp'], (i) => { if (i === 'thimble') { this.ui.select(null); this.say('The thimble would fit on the tip of my thumb. The lamp would not notice.'); } else if (i) this.wrong(i); else if (dark(q())) this.say('The bucket is upside down on top of the lamp. I could not have reached that.'); else this.look('mlamp'); });
    see('p:plan', [0.95, 0.75, 0.12], polar(PLAN.deg, R - 0.03, PLAN.y), ['plan'], lots('mplan'), { rot: inward(PLAN.deg) });
    // the way out, the butler and the post
    see('d:door', [1.1, 2.2, 0.12], polar(DOOR.deg, R - 0.03, 1.1), ['door'], (i) => { if (i) return this.wrong(i); sfx.creak(); void this.house.travel('hall'); });
    see('d:tube', [0.26, 0.5, 0.34], polar(TUBE.deg, R - 0.12, TUBE.y), ['door', 'tube'], (i) => { if (i) return this.wrong(i); void this.ask(); }, { rot: inward(TUBE.deg) });
    see('d:post', [0.3, 0.8, 0.3], polar(POST.deg, R - 0.12, POST.y), ['door', 'post'], (i) => { if (i) return this.wrong(i); void this.post(); }, { rot: inward(POST.deg) });
  }
  private async gloves() {
    if (this.view.spot.id !== 'gloves') await this.walk('gloves');
    if (!this.s.said.includes('mgloves')) { this.once('mgloves'); await this.act(async () => { sfx.creak(); await tween(1.3, (k) => this.doors(this.r.wardrobe, k)); }); this.keep(); }
    this.look('mgloves');
  }
  private async takeTin() {
    const q = this.q; q.tin = true; sfx.pick(); this.arrange(); this.keep(); await this.ui.paper(TIN);
    this.say('Two lamps for a doll\'s house, and one piece of cheese. The cheese is seven years old, and I am sorry to say that it still smells good.');
  }
  private async post() {
    const q = this.q;
    if (q.mail === 0) { this.say('The basket is empty. The firm has nothing to say to me, which is how I like it.'); return; }
    sfx.paper(); await this.ui.paper(MAIL, false); const first = q.mail === 1; q.mail = 2; this.arrange(); this.keep();
    if (first) this.say('The firm has never written to me twice in one night before. It has never been worried before, either.');
  }
}

export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> {
  const r = await buildScene(house.e, house.m, step);
  await step(0.92);
  return new ModelRoom(house, r);
}
