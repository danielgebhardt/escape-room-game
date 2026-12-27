/** The first room, played: everything you can touch, and what it does. The rules themselves are in src/puzzles, the words in src/story. */
import * as THREE from 'three';
import { loop, setMood, sfx } from '../core/audio.ts';
import { ease, tween, wait } from '../core/tween.ts';
import { LIGHTNING, TIME } from '../gfx/fx.ts';
import { clamp, DEG, lerp, type V3 } from '../gfx/geo.ts';
import { answer, BELLS, rightSong, SONG } from '../puzzles/bird.ts';
import { EGG_GEAR, fits, GEARS, PEGS, radius, run, springPeg, whole } from '../puzzles/gears.ts';
import { isMoth, TILT_MAX } from '../puzzles/moth.ts';
import { allPainted, asPainted, THINGS as PAINTED_THINGS, type Table, type Thing } from '../puzzles/painting.ts';
import { balanced, CURIOS, pegged, pointer, STOP, type Curio } from '../puzzles/scale.ts';
import { buildEgg, HOP } from '../room/bird.ts';
import { LID_OPEN, type Room } from '../room/build.ts';
import { buildEmber, CARDS, LEAN, NEEDLE } from '../room/cabinet.ts';
import { buildKnob } from '../room/doors.ts';
import { hungKey, keyModel, type Picture } from '../room/picture.ts';
import { DRUM, pegXY, PITCH, PLATE, signs, TRAY } from '../room/reception.ts';
import { PIC } from '../room/west.ts';
import type { PlaceId } from '../story/book.ts';
import { BUILT } from '../story/books.ts';
import { LETTER, NOTE } from '../story/papers.ts';
import { RECEIVING } from '../story/receiving.ts';
import type { Item, State } from '../story/state.ts';
import { mothDecal } from './flight.ts';
import { Place, type House } from './place.ts';
import { BOUNDS, SPOTS } from './spots.ts';
import { itemModel, sheetCanvas, THINGS } from './things.ts';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TURN = Math.PI * 2;
/** the enamel on the tail: the bells' colors, deep enough to be told apart on bright brass */
const ENAMEL = [0x1c48b0, 0x0a8c78, 0x8a9c10, 0xe07808, 0xb81c14];
/** how far back a feather leans once it is up */
const UP = -0.32;
type LightName = 'moon' | 'lamp' | 'lampFill' | 'fire' | 'fireFill' | 'candles' | 'lantern' | 'crown' | 'carry' | 'hall';

export class Game extends Place {
  private glow = {} as Record<LightName, number>;
  private envDue = 0;
  private castNow = true;
  private bolt = 9;
  private ember!: THREE.Group;
  private winder!: THREE.Group;
  private hung!: THREE.Group;
  private smallKey!: THREE.Group;
  private egg!: ReturnType<typeof buildEgg>;
  private knob!: THREE.Group;
  private sheet!: THREE.Mesh | THREE.Group;
  private given!: THREE.Group;
  private lean = { p: 0, v: 0, still: 0 };
  /** what there is to say about the pointer, and in how many seconds */
  private aside = { t: 0, line: '' };
  private clear: Record<Thing, number> = { clock: 0, globe: 0, bust: 0, candles: 0 };
  private gone = 0;
  private strikes: number[] = [];
  private birdAt = 0;
  private springTurn = 0;
  private drumTurn = [0, 0, 0];
  private works = false;
  private lock: Promise<void> | null = null;

  constructor(house: House, readonly room: Room, private pic: Picture) {
    super(house, 'receiving', SPOTS, BOUNDS); this.roomy();
    this.extras();
    this.places();
    this.puzzles();
    for (const n of Object.keys(this.want()) as LightName[]) this.glow[n] = 0;
  }

  // ---------------------------------------------------------------- starting, stopping
  /** Puts the room as a state says it is, without a sound. */
  set(s: State) {
    this.s = s; const r = this.room, q = r.reception;
    this.strikes = []; this.works = s.staff && !s.face;
    r.entry.note.visible = !s.pocket;
    r.cabinet.doors[0].rotation.y = s.cabinet ? -1.9 : 0; r.cabinet.doors[1].rotation.y = s.cabinet ? 1.9 : 0;
    this.smallKey.visible = false;
    for (const c of CURIOS) { const g = r.cabinet.curios[c]; r.cabinet.root.add(g); g.position.copy(r.cabinet.home[c]); g.scale.setScalar(1); g.rotation.set(0, 0, 0); }
    this.stack(0); this.lean = { p: pointer(s.pan), v: 0, still: s.scale ? 99 : 0 }; this.poise();
    r.cabinet.drawer.position.z = s.scale ? 0.13 : 0; this.ember.visible = s.scale && !s.said.includes('ember');
    r.desk.flame.on = s.lamp ? 1 : 0; r.desk.glow.material.uniforms.power.value = s.lamp ? 0.12 : 0;
    this.sculpt(); r.desk.tilt.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !s.moth; });
    r.moth.panel.position.set(0, s.moth ? 0.7 : 0, 0); r.moth.panel.visible = !s.moth; this.sheet.visible = !s.sheet;
    r.hearth.flames.forEach((f) => (f.on = s.fire ? 1 : 0)); r.hearth.coal.emissiveIntensity = s.fire ? 2.2 : 0; r.hearth.glow.material.uniforms.power.value = s.fire ? 0.14 : 0;
    this.table(s.table);
    const a = asPainted(s.table); for (const k of PAINTED_THINGS) this.clear[k] = s.painted || (s.fire && a[k]) ? 1 : 0;
    this.gone = s.painted ? 1 : 0; this.pic.show(this.clear, this.gone);
    this.hung.visible = s.painted && !s.key;
    this.birdAt = s.song ? BELLS - 1 : s.struck.length; this.perch(); this.tail(s.song ? [...SONG] : s.struck.map(answer));
    this.egg.g.visible = s.song && !s.egg;
    this.winder.visible = false;
    q.shutters.forEach((o, i) => (o.rotation.y = s.staff ? (i ? 2.1 : -2.1) : 0)); q.lid.rotation.x = s.staff && !s.face ? LID_OPEN : 0; this.sign(s.face);
    this.drumTurn = s.face ? [Math.PI / 2, Math.PI / 2, Math.PI / 2] : [0, -Math.PI, -Math.PI / 2]; this.drums();
    GEARS.forEach((g) => this.rest(g.id)); this.mesh();
    this.number(s.face ? '1' : '0');
    q.ticket.visible = s.ticket === 'slot'; this.given.visible = false;
    q.drawer.position.z = s.ticket === 'given' ? 0.142 + 0.24 : 0.142; this.knob.visible = s.ticket === 'given' && (!s.knob || s.fitted);
    if (s.fitted) this.seat(); else { q.drawer.add(this.knob); this.knob.position.set(-0.075, -0.012, -0.13); this.knob.rotation.set(-0.75, 0.35, 0); this.knob.scale.setScalar(1); }
    r.doors.leaf.rotation.y = s.door ? 1.7 : 0; r.doors.hall.visible = s.door;
    r.chandelier.flames.forEach((f) => (f.on = s.face ? 1 : 0)); r.chandelier.glow.material.uniforms.power.value = s.face ? 0.07 : 0;
    Object.assign(this.glow, this.want()); this.lights(0); this.castNow = true; this.envDue = 0.01;
    loop('fire', s.fire ? 0.35 : 0); loop('works', this.works ? 0.05 : 0); setMood(Number(s.lamp) + Number(s.fire) + Number(s.face));
    super.set(s);
  }
  protected arrive(from: PlaceId | 'new' | null) {
    // closed while the letter was still being read: then the game has not begun yet
    if (from !== 'new' && (this.s.pocket || this.s.lots.includes('letter'))) {
      this.view.face(from ? V(0.6, 1.4, 2.8) : V(0.45, 1.4, -2.8));
      // the game was closed before the first step
      if (!this.s.said.includes('walk')) this.howTo();
      return;
    }
    void this.act(async () => {
      await this.view.go('front', { time: 0.01 }); this.view.face(V(0.6, 1.3, 2.8));
      await this.ui.paper(LETTER, false, 'Put the letter down');
      this.s.lots.push('letter'); this.keep();
      sfx.bolt(); await wait(0.5); sfx.bolt(); this.say('The front door has bolted itself behind me. The letter did say that was normal.');
      await wait(2.2);
      await this.view.go('hub', { time: 2.4 });
      this.howTo();
    });
  }
  private howTo() { this.teach('Drag to look around. Tap something to walk over to it.', 60); }
  protected live(dt: number): boolean {
    this.room.carryTo(this.e.camera);
    this.storm(dt); this.lights(dt); this.weigh(dt); this.remark(dt); this.turnWorks(dt); this.sway();
    if (this.castNow) { this.room.shadows(); this.castNow = false; }
    if (this.envDue > 0 && !this.view.moving && (this.envDue -= dt) <= 0) this.room.reflect([this.hand.at], 1);
    // the corner of the note catches the light, for whoever stands at the coat and hasn't seen it
    const near = this.view.spot.id === 'coat' && !this.s.pocket; (this.room.entry.glint.material as THREE.ShaderMaterial).uniforms.power.value = near ? 0.16 + 0.12 * Math.sin(TIME.value * 2.6) : 0;
    return near || this.works || this.lean.still < 0.3 || this.glowing;
  }
  protected dispose() { this.room.dispose(); loop('fire', 0); loop('works', 0); }
  private stir() { this.castNow = true; }

  // ---------------------------------------------------------------- light and weather
  private want(): Record<LightName, number> {
    const s = this.s, n = s.table.candles.filter(Boolean).length;
    return { moon: 420, lamp: s.lamp ? 8 : 0, lampFill: s.lamp ? 1.5 : 0, fire: s.fire ? 45 : 0, fireFill: s.fire ? 3.5 : 0, candles: n * 0.7, lantern: 26, crown: s.face ? 14 : 0, carry: (this.view.spot.id === 'scale' ? 2.6 : this.view.spot.id === 'cabinet' ? 1.8 : 1.2) - this.view.held * 0.5, hall: s.door ? 5 : 0 };
  }
  private glowing = false;
  private lights(dt: number) {
    const w = this.want(), L = this.room.lights as unknown as Record<string, THREE.Light>, t = TIME.value;
    let far = false;
    for (const k of Object.keys(w) as LightName[]) {
      const a = this.glow[k], b = dt ? lerp(a, w[k], 1 - Math.exp(-dt * 2.6)) : w[k];
      if (Math.abs(b - w[k]) > Math.max(0.03, w[k] * 0.03)) far = true;
      this.glow[k] = b;
      const f = k === 'fire' || k === 'fireFill' ? 0.86 + 0.14 * Math.sin(t * 9.1 + Math.sin(t * 5.3) * 2) * Math.sin(t * 3.7) : k === 'moon' ? 1 + LIGHTNING.value * 2.6 : k === 'carry' || k === 'hall' ? 1 : 0.96 + 0.04 * Math.sin(t * 7.3 + k.length * 2);
      L[k].intensity = b * f;
    }
    if (this.glowing && !far) this.envDue = 0.15;
    this.glowing = far;
    const g = this.room.console.candleGlow.material as THREE.ShaderMaterial; g.uniforms.power.value = this.glow.candles * 0.045;
    this.pic.material.color.setScalar(0.32 + 0.68 * clamp(this.glow.fire / 45));
  }
  private storm(dt: number) {
    this.bolt -= dt;
    if (this.bolt > 0) return;
    this.bolt = 28 + Math.random() * 45;
    const far = Math.random();
    void tween(0.9, (k) => { LIGHTNING.value = (Math.max(0, 1 - Math.abs(k - 0.1) * 12) + Math.max(0, 1 - Math.abs(k - 0.34) * 9) * 0.8 + Math.max(0, 0.35 - k * 0.38)) * (1 - far * 0.5) * (k < 1 ? 1 : 0); }, ease.lin);
    void wait(0.6 + far * 2.8).then(() => sfx.thunder(far));
  }

  // ---------------------------------------------------------------- small things the room needs
  private extras() {
    const r = this.room, m = this.m;
    this.ember = buildEmber(m); this.ember.position.set(0, 0.0225, 0.045); r.cabinet.drawer.add(this.ember);
    this.winder = keyModel(m); this.winder.visible = false; this.e.scene.add(this.winder);
    this.smallKey = itemModel(m, 'smallkey'); this.smallKey.visible = false; r.cabinet.doors[1].add(this.smallKey);
    this.hung = hungKey(m); this.hung.visible = false; r.console.bust.add(this.hung);
    this.egg = buildEgg(m); this.egg.g.position.set(r.bird.nest[0], r.bird.nest[1] + 0.018, r.bird.nest[2]); this.egg.g.rotation.set(0.35, 0, -0.3); r.bird.root.add(this.egg.g);
    this.knob = buildKnob(m);
    const t = new THREE.CanvasTexture(sheetCanvas()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.38), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
    this.sheet.position.set(0, 0.062, -0.125); this.sheet.rotation.x = -0.16; this.sheet.castShadow = true; r.moth.root.add(this.sheet);
    this.given = itemModel(m, 'ticket'); this.given.visible = false; r.reception.slot.add(this.given);
    for (const f of r.reception.gears) r.reception.plate.add(f);
  }

  /** From the middle of the room: where a tap takes you. */
  private places() {
    // walking there is not using it yet: say so the first few times
    const to = (spot: string, first?: string) => (i: Item | null) => { this.ui.select(i); void this.walk(spot, first).then(() => { if (i && this.ui.selected === i && this.view.spot.id === spot && (this.once('near1') || this.once('near2') || this.once('near3'))) this.teach('Now tap the very place where you want to use it.'); }); };
    const a = (id: string, size: V3, at: V3, spot: string, first?: string, rot?: V3) => { const h = this.area(id, size, at, to(spot, first), undefined, rot); h.to = () => spot; h.clear = id === 'window'; };
    a('coat', [1.2, 1.5, 0.35], [2.2, 1.2, 2.65], 'coat', 'coat');
    a('front', [1.3, 2.4, 0.2], [0.6, 1.2, 2.78], 'front', 'front');
    a('lantern', [0.4, 1.05, 0.4], [1.46, 0.5, 2.5], 'front', 'lantern');
    a('desk', [1.6, 1.15, 0.8], [-1.72, 0.55, 2.4], 'desk', 'sculpture');
    a('mothwall', [0.2, 0.85, 0.85], [-3.15, 1.25, 2.2], 'desk', 'panel');
    a('hearth', [0.7, 1.28, 1.9], [-2.75, 0.62, -0.1], 'hearth', 'hearth');
    a('painting', [0.3, 1.15, 1.65], [-2.88, 2.14, -0.1], 'painting', 'painting');
    a('shelf', [0.4, 2.7, 1.5], [-3.0, 1.35, -1.82], 'shelf', 'books');
    a('bird', [0.85, 1.35, 0.7], [-2.15, 0.7, -1.32], 'bird', 'bird', [0, 0.62, 0]);
    a('reception', [0.74, 1.72, 0.6], [-0.95, 0.86, -0.85], 'reception', 'reception', [0, 0.34, 0]);
    a('door', [1.4, 2.8, 0.2], [0.45, 1.4, -2.78], 'door', 'door');
    a('notice', [0.4, 0.3, 0.1], [-0.51, 1.52, -2.76], 'door', 'notice');
    a('tube', [0.22, 0.4, 0.2], [1.36, 1.45, -2.72], 'tube', 'tube');
    a('cabinet', [1.35, 2.4, 0.55], [2.2, 1.2, -2.5], 'cabinet', 'cabinet');
    a('table', [0.6, 0.55, 1.9], [2.93, 1.1, 0], 'table');
    a('tablelegs', [0.5, 0.85, 1.8], [2.93, 0.42, 0], 'table');
    a('window', [0.2, 2.1, 1.9], [3.15, 2.2, 0], 'window', 'window');
    this.area('chair', [0.95, 1.2, 0.95], [2.45, 0.6, 1.75], () => this.look('chair'));
    this.area('chandelier', [1.0, 1.0, 1.0], [0.1, 2.95, 0.1], () => this.look('chandelier'));
    this.area('portraits', [0.65, 0.4, 0.1], [-0.8, 2.16, -2.76], () => this.look('portraits'));
    this.area('portrait3', [0.1, 0.4, 0.3], [3.16, 1.7, 1.95], () => this.look('portraits'));
  }

  private puzzles() {
    const r = this.room, t = this.touch, T = this.e.scene;
    const see = (id: string, parent: THREE.Object3D, size: V3, at: V3, spots: string[], lotId: string, item = false) => t.add(id, parent, size, at, { at: spots, tap: (i) => { if (i && !item) this.wrong(i); else this.look(lotId); } });
    // ---- the coat and the way in
    const en = r.entry;
    t.add('pocket', en.coat, [0.2, 0.19, 0.12], [0.115, 1.0, 0.16], { at: ['coat'], tap: () => void this.pocket() });
    see('coatbody', en.coat, [0.62, 1.1, 0.2], [0, 1.25, 0.08], ['coat'], 'coat');
    see('scratches', en.root, [0.2, 0.14, 0.05], [en.coatX + 0.12 + 0.42, 1.78, 0.04], ['coat'], 'scratches');
    see('umbrellas', en.root, [0.3, 1.05, 0.3], [0.3, 0.52, 0.2], ['front'], 'umbrellas');
    see('frontdoor', T, [1.1, 2.2, 0.1], [0.6, 1.12, 2.8], ['front'], 'front');
    see('mat', T, [0.86, 0.06, 0.5], [0.6, 0.03, 2.36], ['front'], 'mat');
    see('mylantern', T, [0.36, 0.5, 0.36], [1.46, 0.85, 2.5], ['front', 'coat'], 'lantern');
    // ---- the desk
    const dk = r.desk;
    const idle = (id: string, size: V3, at: V3, spots: string[], line: string, parent: THREE.Object3D = T) => t.add(id, parent, size, at, { at: spots, tap: (i) => { if (i) return this.wrong(i); this.say(line); } });
    for (const [n, x] of [-2.305, -1.195].entries()) idle(`drawers${n}`, [0.4, 0.62, 0.05], [x, 0.37, 2.04], ['desk', 'moth'], 'I went through the drawers. One button, one pen nib, and a strong smell of lavender.');
    idle('deskdrawer', [0.6, 0.1, 0.05], [-1.75, 0.69, 2.03], ['desk'], 'The middle drawer holds a sheet of blotting paper. It has been used so often that it says everything at once.');
    idle('ink', [0.34, 0.09, 0.16], [-1.79, 0.83, 2.53], ['desk'], 'The ink has dried up, and somebody has chewed the pen.');
    idle('deskbooks', [0.24, 0.15, 0.2], [-2.37, 0.86, 2.58], ['desk', 'moth'], 'Three library books. All three are overdue, and I am not going to be the one who takes them back.').first = true;
    t.add('lamp', T, [0.24, 0.56, 0.24], [-1.18, 1.06, 2.2], { at: ['desk'], tap: (i) => void this.lightLamp(i) });
    t.add('sculpture', T, [0.4, 0.5, 0.4], [-1.93, 1.18, 2.2], { at: ['desk'], tap: (i) => { if (i) return this.wrong(i); void this.walk('moth', 'sculpture'); }, drag: () => this.dragWire() });
    t.add('wire', T, [0.44, 0.52, 0.44], [-1.93, 1.18, 2.2], { at: ['moth'], first: true, tap: (i) => { if (i) return this.wrong(i); this.look('sculpture'); }, drag: () => this.dragWire() });
    t.add('letter', dk.letter, [0.17, 0.23, 0.03], [0, 0, 0], { at: ['desk', 'moth'], tap: () => void this.ui.paper(LETTER) });
    t.add('panel', r.moth.root, [0.76, 0.76, 0.05], [0, 0, 0], { at: ['desk', 'moth'], tap: (i) => { if (i) return this.wrong(i); if (this.s.moth) void this.walk('niche'); else if (this.view.spot.id === 'desk') void this.walk('moth', 'panel'); else this.look('panel'); } });
    t.add('sheet', this.sheet, [0.32, 0.4, 0.08], [0, 0, 0], { at: ['niche'], on: () => this.s.moth && !this.s.sheet, tap: () => void this.takeSheet() });
    // ---- the hearth and the painting
    for (const s of [-1, 1]) { idle(`rosette${s}`, [0.08, 0.13, 0.13], [-2.82, 1.02, -0.1 - s * 0.735], ['hearth'], 'It looks like a button, so I pressed it. It is only a rosette.'); idle(`vase${s}`, [0.16, 0.26, 0.16], [-2.79, 1.39, -0.1 - s * 0.85], ['hearth', 'painting'], 'Two black vases, both empty. I looked.'); }
    t.add('logs', T, [0.7, 0.7, 1.05], [-3.0, 0.4, -0.1], { at: ['hearth'], tap: (i) => void this.lightFire(i) });
    t.add('picture', T, [0.2, PIC.h + 0.25, PIC.w + 0.25], [-2.86, PIC.y, -0.1], { at: ['hearth', 'painting', 'canvas'], tap: (i) => { if (i) return this.wrong(i); const at = this.view.spot.id; if (at === 'hearth') void this.walk('painting', 'painting').then(() => this.regard()); else if (at === 'painting' && this.s.fire) void this.walk('canvas').then(() => this.regard()); else this.regard(); } });
    for (const [k, y] of r.shelf.titled.entries()) void k, y;
    see('books', T, [0.4, 2.7, 1.5], [-3.0, 1.35, -1.82], ['shelf'], 'books');
    // ---- the table by the window
    const c = r.console;
    t.add('bust', c.bust, [0.32, 0.46, 0.26], [0, 0.22, 0], { at: ['table'], tap: (i) => { if (i) return this.wrong(i); this.look('bust'); }, drag: () => this.dragBust() });
    t.add('hungkey', c.bust, [0.17, 0.2, 0.12], [0, 0.2, 0.12], { at: ['table'], first: true, on: () => this.hung.visible, tap: () => void this.takeKey() });
    t.add('globe', c.globe, [0.34, 0.42, 0.32], [0, 0.21, 0], { at: ['table'], tap: (i) => { if (i) return this.wrong(i); this.look('globe'); }, drag: () => this.dragGlobe() });
    t.add('clock', c.clock, [0.3, 0.38, 0.18], [0, 0.18, 0], { at: ['table'], tap: (i) => { if (i) return this.wrong(i); void this.walk('clock', 'clock'); } });
    t.add('dial', c.clock, [0.26, 0.26, 0.04], [0, 0.18, 0.06], { at: ['clock'], tap: (i) => { if (i) return this.wrong(i); this.look('clock'); }, drag: (hit) => this.dragClock(hit) });
    t.add('candles', c.candles, [0.42, 0.42, 0.18], [0, 0.2, 0], { at: ['table'], tap: () => { const i = this.ui.selected; void this.walk('candles', 'candles'); if (i && i !== 'ember') this.ui.select(null); } });
    c.spots.forEach((p, i) => t.add(`candle${i}`, c.candles, [0.072, 0.21, 0.09], [p[0], p[1] + 0.07, 0], { at: ['candles'], tap: (it) => this.candle(i, it) }));
    see('pane', T, [0.2, 2.2, 1.9], [3.18, 2.0, 0], ['window'], 'window');
    // ---- the bird
    const b = r.bird;
    t.add('birdshaft', b.arbor, [0.12, 0.09, 0.08], [0, 0, 0.01], { at: ['bird'], tap: (i) => void this.windBird(i) });
    b.bells.forEach((q, i) => t.add(`bell${i}`, q.g, [0.104, 0.15, 0.1], [0, 0.06, 0.01], { at: ['bird'], tap: (it) => { if (it) return this.wrong(it); this.strike(i); } }));
    t.add('thebird', b.bird, [0.12, 0.2, 0.16], [0, 0.08, -0.01], { at: ['bird'], tap: (i) => { if (i) return this.wrong(i); this.petBird(); } });
    t.add('egg', this.egg.g, [0.09, 0.09, 0.09], [0, 0, 0.01], { at: ['bird'], first: true, on: () => this.egg.g.visible, tap: () => this.takeEgg() });
    // ---- the Receptionist
    const q = r.reception;
    t.add('sun', q.arbor, [0.16, 0.12, 0.08], [0, 0, 0], { at: ['reception'], tap: (i) => void this.windStaff(i) });
    t.add('face', q.root, [0.36, 0.26, 0.08], [0, DRUM.y, 0.17], { at: ['reception', 'gears'], tap: (i) => { if (i) return this.wrong(i); this.faceLine(); } });
    t.add('lid', q.root, [0.56, 0.36, 0.1], [0, PLATE.y, 0.17], { at: ['reception'], tap: (i) => { if (this.s.face) this.say('The sign has turned itself over. It says "At Your Service."'); else if (this.s.staff) { if (i === 'gear') return void this.act(async () => { await this.walk('gears'); this.addGear(); }); this.ui.select(null); void this.walk('gears'); } else if (i) this.wrong(i); else this.look('reception'); } });
    t.add('openlid', q.lid, [0.52, 0.34, 0.06], [0, 0.16, 0], { at: ['reception'], on: () => this.s.staff && !this.s.face, tap: (i) => { if (i === 'gear') return void this.act(async () => { await this.walk('gears'); this.addGear(); }); this.ui.select(null); void this.walk('gears'); } });
    t.add('plate', q.plate, [0.52, 0.32, 0.01], [0, 0, 0], { at: ['gears'], tap: (i) => { if (i === 'gear') this.addGear(); else if (i) this.wrong(i); else if (!this.s.face) this.say('Three of these pegs are marked: eyes, nose and mouth. The red gear at the left is already turning.'); } });
    t.add('bed', q.lid, [0.52, 0.34, 0.02], [0, 0.16, 0.03], { at: ['gears'], tap: (i) => { if (i === 'gear') this.addGear(); else if (i) this.wrong(i); else if (!this.s.gear) this.say('One of the beds in the lid is empty. It would hold a gear of the middle size.'); } });
    GEARS.forEach((g) => {
      const h = t.add(`gear${g.id}`, q.gears[g.id], [1, 1, 1], [0, 0, 0.004], { at: ['gears'], on: () => !this.s.face && (g.id !== EGG_GEAR || this.s.gear), drag: () => this.dragGear(g.id), tap: (i) => { if (i === 'gear') this.addGear(); else if (i) this.wrong(i); else { this.once('drag'); this.ui.teach('Drag a gear onto a peg. Drag it off again to put it back.'); this.lessonT = 6; } } });
      h.mesh.geometry = new THREE.CylinderGeometry(g.r * PITCH + 0.002, g.r * PITCH + 0.002, 0.016, 20).rotateX(Math.PI / 2);
    });
    t.add('ticket', q.ticket, [0.13, 0.08, 0.08], [0, 0, 0.02], { at: ['reception'], on: () => this.s.ticket === 'slot', tap: () => this.takeTicket() });
    t.add('slot', q.slot, [0.14, 0.09, 0.05], [0, 0, 0], { at: ['reception'], tap: (i) => void this.present(i) });
    t.add('number', q.strip, [0.12, 0.09, 0.03], [0, 0, 0], { at: ['reception'], tap: (i) => { if (i === 'ticket') return void this.present(i); if (i) return this.wrong(i); this.say(this.s.face ? 'Now serving number one.' : 'Now serving number zero. I would like to have met number zero.'); } });
    t.add('drawer', q.drawer, [0.46, 0.2, 0.05], [0, 0, 0.02], { at: ['reception', 'till'], tap: (i) => { if (i) return this.wrong(i); if (this.s.ticket === 'given') void this.walk('till'); else this.say('The drawer is shut. The plate on it says "Thank you for waiting," which seems early.'); } });
    t.add('handle', this.knob, [0.16, 0.16, 0.16], [0, 0, 0.03], { at: ['reception', 'till'], first: true, on: () => this.s.ticket === 'given' && !this.s.knob, tap: () => this.takeKnob() });
    // ---- the glass cabinet
    const cb = r.cabinet;
    t.add('cablock', cb.doors[1], [0.11, 0.16, 0.06], [-0.62, -0.06, 0.02], { at: ['cabinet'], on: () => !this.s.cabinet, tap: (i) => void this.unlock(i) });
    t.add('cabfront', cb.root, [1.3, 1.35, 0.1], [0, 1.55, 0.43], { at: ['cabinet'], tap: (i) => { if (!this.s.cabinet) return void this.unlock(i); this.ui.select(null); void this.walk('scale', 'scale'); } });
    see('cabbase', cb.root, [1.3, 0.85, 0.1], [0, 0.42, 0.5], ['cabinet'], 'cabinet');
    for (const k of CURIOS) t.add(`curio-${k}`, cb.curios[k], [0.13, 0.13, 0.12], [0, 0.045, 0], { at: ['scale', 'pointer', 'pan'], first: true, on: () => this.s.pan.includes(k), tap: (i, hit) => { if (i) return this.wrong(i); if (this.s.pan.includes(k)) this.lift(hit); else this.weighOne(k); } });
    // on the shelf each has a sixth of it, from its label up to the shelf above, whatever its own size
    for (const k of CURIOS) { const h = cb.home[k]; t.add(`place-${k}`, cb.root, [0.2, 0.28, 0.04], [h.x, h.y + 0.02, 0.25], { at: ['scale', 'pointer'], first: true, tap: (i) => { if (i) return this.wrong(i); this.weighOne(k); } }); }
    t.add('scaledrawer', cb.drawer, [0.24, 0.075, 0.1], [0, 0.04, 0.09], { at: ['scale', 'pointer'], on: () => !this.s.scale, tap: (i) => { if (i) return this.wrong(i); this.say(this.lean.still < 0.3 ? 'A small drawer in the foot of the scale. The scale is still making up its mind.' : 'A small drawer in the foot of the scale. It will not open while the pointer stands to one side.'); } });
    t.add('ember', this.ember, [0.09, 0.11, 0.09], [0, 0.04, 0.01], { at: ['scale', 'pointer'], on: () => this.ember.visible, tap: () => void this.takeEmber() });
    t.add('scaledial', cb.scale, [0.27, 0.15, 0.05], [0, 0.445, 0.0], { at: ['scale', 'pointer', 'dial'], first: true, tap: (i) => { if (i) return this.wrong(i); if (this.view.spot.id !== 'dial') return void this.walk('dial', 'scale'); const d = pointer(this.s.pan); this.say(pegged(this.s.pan) ? 'It is past the last mark, resting against its peg.' : `The pointer is ${d ? `on ${Math.abs(d)}, to the ${d < 0 ? 'left' : 'right'}` : 'exactly in the middle'}.`); } });
    t.add('scales', cb.scale, [0.62, 0.5, 0.2], [0, 0.3, -0.06], { at: ['scale', 'pointer'], tap: (i) => { if (i) return this.wrong(i); if (this.view.spot.id === 'scale') return void this.walk('pointer'); if (this.s.pan.length) this.say('The iron weight is still sealed, and the pointer is still honest.'); else this.look('scale'); } });
    idle('topshelf', [1.24, 0.24, 0.22], [0, 1.97, 0.145], ['scale'], 'The things on the top shelf have no labels. Even she could not think of anything to say about them.', cb.root);
    idle('cupboard', [1.3, 0.72, 0.1], [0, 0.45, 0.5], ['scale'], 'The cupboard underneath is full of spare labels, all of them blank.', cb.root);
    // ---- the inner door and the voice in the wall
    const d = r.doors;
    t.add('hole', d.leaf, [0.14, 0.3, 0.12], [d.knobAt[0], d.knobAt[1], d.knobAt[2]], { at: ['door', 'lock'], on: () => !this.s.door, tap: (i) => void this.doorway(i) });
    t.add('leaf', T, [1.1, 2.3, 0.05], [0.45, 1.2, -2.86], { at: ['door'], tap: (i) => { if (i === 'knob') return void this.doorway(i); if (i) return this.wrong(i); if (this.s.door) void this.walk('hall').then(() => this.say('Somebody down there is still arranging the weather. I will let them finish.')); else this.look('door'); } });
    see('sign', T, [0.36, 0.28, 0.05], [-0.51, 1.52, -2.77], ['door'], 'notice');
    t.add('mouthpiece', d.tube, [0.2, 0.36, 0.2], [0, 0, 0.05], { at: ['door', 'tube'], tap: (i) => { if (i) return this.wrong(i); void this.ask(); } });
  }

  // ---------------------------------------------------------------- the butler, and things in the hand
  protected async read(i: Item): Promise<boolean> {
    if (i === 'note') { await this.ui.paper(NOTE, true); if (this.once('hand')) { this.say(NOTE.after); this.keep(); } return true; }
    if (i === 'sheet') { await this.ui.picture(sheetCanvas(), 'Five wires, five bells and five feathers. The colors and the studs match the bells.'); return true; }
    return false;
  }
  private twists = 0;
  protected async inspect(i: Item) { this.twists = 0; await super.inspect(i); }
  protected poke(i: Item) { if (i === 'egg') void this.twist(++this.twists); }
  private async twist(n: number) {
    const g = this.hand.model!, top = g.getObjectByName('top')!;
    await this.act(async () => {
      const a = top.rotation.y; sfx.notch();
      await tween(0.35, (k) => { top.rotation.y = a + k * 1.6; top.position.y = (n - 1 + k) * 0.0016; }, ease.back);
      if (n < 4) { if (n === 1) this.ui.holding(THINGS.egg.name, 'The top half turned a little. It unscrews.'); return; }
      await this.hand.upright(); sfx.cork();
      const w = itemModel(this.m, 'gear'); w.scale.setScalar(0.01); w.traverse((o) => { o.castShadow = false; }); g.add(w);
      const low = g.getObjectByName('low')!;
      await tween(0.9, (k) => { top.position.y = 0.0064 + k * 0.035; top.position.x = k * 0.03; top.rotation.z = -k * 0.7; low.position.y = -k * 0.03; low.position.x = -k * 0.02; w.scale.setScalar(0.01 + ease.back(k) * 0.42); w.rotation.y = (1 - k) * 5; }, ease.io);
      sfx.shimmer(); this.s.eggOpen = true; this.keep();
      this.ui.holding(THINGS.gear.name, THINGS.gear.line);
      this.touch.held = { drag: (dx, dy) => this.hand.turn(dx, dy), tap: () => {} };
    });
  }

  // ---------------------------------------------------------------- 1: the coat
  private async pocket() {
    if (this.s.pocket) { this.say('The pocket is empty now. There is some lint, which I am leaving to the heirs.'); return; }
    sfx.paper(); this.ui.select(null);
    this.s.pocket = true; this.room.entry.note.visible = false;
    if (!this.s.lots.includes('coat')) this.look('coat', true);
    this.keep(); sfx.pick();
    this.say('There is a small key in the pocket, and a folded note.');
    await wait(1.5);
    await this.ui.paper(NOTE, true);
    if (this.once('hand')) this.say(NOTE.after);
    this.ui.teach('You carry these with you now. Tap one to use it.'); this.lessonT = 7; this.keep();
  }

  // ---------------------------------------------------------------- 2: the cabinet and the scale
  private async unlock(i: Item | null) {
    if (i === 'smallkey') {
      this.ui.select(null);
      await this.act(async () => {
        const k = this.smallKey, d = this.room.cabinet.doors, L = this.room.cabinet.lock.position;
        k.visible = true; k.rotation.set(-Math.PI / 2, 0, 0); k.scale.setScalar(1.1); k.position.copy(L);
        await tween(0.5, (q) => { k.position.z = L.z + 0.07 - q * 0.045; this.stir(); });
        sfx.key();
        await tween(0.5, (q) => { k.rotation.y = q * 1.5; });
        this.s.cabinet = true; this.keep();
        sfx.creak();
        await tween(1.5, (q) => { d[0].rotation.y = -1.9 * q; d[1].rotation.y = 1.9 * q; this.stir(); });
        k.visible = false; this.envDue = 0.1;
        await this.walk('scale', 'scale');
      });
    } else if (i) this.wrong(i);
    else if (!this.s.lots.includes('cabinet')) this.look('cabinet');
    else { sfx.tap(); this.say('It is locked. The keyhole is about the size of a grain of rice, so it wants a small key.'); }
  }
  private weighOne(c: Curio) {
    const s = this.s;
    if (s.scale) { this.say('The scale has made up its mind. I will leave it alone.'); return; }
    const on = s.pan.includes(c), was = pegged(s.pan);
    s.pan = on ? s.pan.filter((x) => x !== c) : [...s.pan, c];
    this.lean.still = 0; sfx.pan(); if (!on) sfx.soft();
    this.stack(0.42, on ? c : null); this.keep();
    const pulls = c === 'breath' && !on && this.once('breath'), card = !pulls && !on && this.once(`card:${c}`), peg = pegged(s.pan);
    // against a peg the pointer can't show what was added or taken away: say so, or it looks as if that thing weighed nothing
    const line = !peg || !s.pan.length ? '' : peg === was ? 'The pointer is still against its peg. If that made a difference, it is past the last mark, where I cannot read it.' : this.once('pegged') ? 'The pointer has gone past the last mark and is resting against a peg. The real difference could be anything beyond that.' : '';
    this.aside = { t: pulls || card ? 3.4 : 1.1, line };
    if (pulls) this.say('The bottle is pulling the pan up, not down.');
    else if (card) { const [a, b] = CARDS[c]; this.say(`${a[0]}${a.slice(1).toLowerCase()}. "${b[0].toUpperCase()}${b.slice(1)}${/[.]$/.test(b) ? '' : '.'}"`); }
    else this.say('');
  }
  private readonly caster = new THREE.Raycaster();
  /** Which thing on the pan is meant by a tap at `hit`; null if that can't be told from here, because two are about as near. */
  private meant(hit: THREE.Vector3): Curio | null {
    const cam = this.e.camera, cu = this.room.cabinet.curios, on = (v: THREE.Vector3) => { v.project(cam); return new THREE.Vector2(v.x * innerWidth / 2, v.y * innerHeight / 2); }, f = on(hit.clone());
    const near = this.s.pan.map((c) => ({ c, d: on(cu[c].localToWorld((cu[c].userData.mid as THREE.Vector3).clone())).distanceTo(f) })).sort((a, b) => a.d - b.d);
    const close = this.view.spot.id === 'pan', coarse = matchMedia('(pointer: coarse)').matches;
    if (near.length < 2) return near[0].c;
    if (close || !coarse) {
      // the very thing that is seen there
      this.caster.set(cam.getWorldPosition(V(0, 0, 0)), hit.clone().sub(cam.position).normalize());
      let o: THREE.Object3D | null = this.caster.intersectObjects(this.s.pan.map((c) => cu[c]), true)[0]?.object ?? null;
      for (; o; o = o.parent) { const c = this.s.pan.find((k) => cu[k] === o); if (c) return c; }
    }
    return close || near[1].d - near[0].d >= (coarse ? 26 : 9) ? near[0].c : null;
  }
  /** Takes a thing off the pan, or goes closer first, so that never the wrong one comes off. */
  private lift(hit: THREE.Vector3) { const c = this.meant(hit); if (c) this.weighOne(c); else void this.walk('pan'); }
  /** Sets the things on the pan side by side, and puts the one taken off back on its shelf. */
  private stack(time: number, off: Curio | null = null) {
    const cb = this.room.cabinet, list = this.s.pan;
    const send = (c: Curio, parent: THREE.Object3D, to: THREE.Vector3, sc: number, ry: number) => {
      const g = cb.curios[c];
      parent.attach(g);
      const p = g.position.clone(), s0 = g.scale.x, r0 = g.rotation.y, up = time && p.distanceTo(to) > 0.12 ? 0.07 : 0;
      const f = (k: number) => { g.position.lerpVectors(p, to, k); g.position.y += Math.sin(k * Math.PI) * up; g.scale.setScalar(lerp(s0, sc, k)); g.rotation.set(0, lerp(r0, ry, k), 0); this.stir(); };
      if (time) void tween(time, f); else f(1);
    };
    // spread from left to right, the flat ones in front, so that each can be seen and tapped
    const n = list.length, sc = n === 1 ? 0.85 : n === 2 ? 0.72 : n < 5 ? 0.58 : 0.48, R = [0, 0, 0.034, 0.046, 0.05, 0.053, 0.056][n], low = ['word', 'wishbone', 'thimble'];
    list.forEach((c, i) => send(c, cb.right, V(n > 1 ? lerp(-R, R, i / (n - 1)) : 0, -0.1565, n < 3 ? 0 : low.includes(c) ? 0.026 : -0.022), sc, 0));
    if (off) send(off, cb.root, cb.home[off], 1, 0);
  }
  private remark(dt: number) {
    const a = this.aside; if (!a.line || (a.t -= dt) > 0) return;
    const line = a.line; a.line = ''; if (this.free && ['scale', 'pointer', 'dial', 'pan'].includes(this.view.spot.id)) this.say(line);
  }
  private poise() {
    const c = this.room.cabinet, p = this.lean.p, a = p * LEAN;
    c.needle.rotation.z = -p * NEEDLE; c.beam.rotation.z = -a;
    const y = 0.38 - 0.012, h = Math.sin(a) * 0.2; c.right.position.y = y - h; c.left.position.y = y + h;
  }
  private weigh(dt: number) {
    const l = this.lean, to = pointer(this.s.pan);
    // a scale that is level waits until somebody can see it let go
    if (l.still > 3 && (this.s.scale || !balanced(this.s.pan))) return;
    for (let i = 0; i < 4; i++) { const h = Math.min(dt, 0.05) / 4; l.v += ((to - l.p) * 26 - l.v * 3.1) * h; l.p += l.v * h; if (Math.abs(l.p) > STOP) { l.p = Math.sign(l.p) * STOP; l.v *= -0.25; } }
    this.poise();
    if (Math.abs(l.v) < 0.12 && Math.abs(l.p - to) < 0.04) { l.still += dt; if (l.still < 0.3) this.stir(); } else { l.still = 0; this.stir(); }
    if (l.still > 0.5 && !this.s.scale && balanced(this.s.pan) && this.free) void this.level();
  }
  private async level() {
    this.s.scale = true; this.lean.still = 9; this.keep();
    await this.act(async () => {
      sfx.right(); await wait(1);
      if (['scale', 'dial', 'pan'].includes(this.view.spot.id)) await this.view.go('pointer');
      this.say('Level. Something in the foot of the scale has let go.');
      sfx.slide(0.7); this.ember.visible = true;
      const d = this.room.cabinet.drawer; await tween(0.8, (k) => { d.position.z = 0.13 * k; this.stir(); }, ease.out);
    });
  }
  private takeEmber() {
    this.ember.visible = false; this.s.said.push('ember'); this.keep(); sfx.pick(); sfx.match();
    this.say('A bottle with a live ember in it. The label says it has never gone out, and that it does not intend to.');
    this.ui.select(null);
  }

  // ---------------------------------------------------------------- 3: the lamp and the shadow
  private async lightLamp(i: Item | null) {
    if (i && i !== 'ember') return this.wrong(i);
    if (this.s.lamp) { this.ui.select(null); this.say('The lamp throws all its light to the west, past the sculpture and onto the wall.'); return; }
    if (!i) { this.look('lamp'); return; }
    this.ui.select(null);
    await this.act(async () => {
      sfx.match(); this.s.lamp = true; this.keep(); setMood(1);
      const d = this.room.desk; this.stir();
      await tween(0.8, (k) => { d.flame.on = k; d.glow.material.uniforms.power.value = 0.12 * k; });
      if (!this.s.lots.includes('lamp')) this.look('lamp', true);
      await wait(0.5);
      await this.walk('moth', 'sculpture');
      if (!this.s.moth) this.say('The wire throws a shadow onto the pearl moth. At the moment it is the shadow of a bad idea.');
    });
  }
  private sculpt() { const d = this.room.desk; d.turn.rotation.y = this.s.turn * DEG; d.tilt.rotation.z = this.s.tilt * DEG; }
  private dragWire() {
    if (this.s.moth) return null;
    let click = 0, still = 0;
    const s = this.s, poll = setInterval(() => { if (s.lamp && isMoth(s.turn, s.tilt)) { if (++still > 4) { stop(); void this.freeMoth(); } } else still = 0; }, 70);
    const stop = () => clearInterval(poll);
    return {
      move: (dx: number, dy: number) => {
        if (this.s.moth) return;
        s.turn += dx * 0.42; s.tilt = clamp(s.tilt - dy * 0.24, -TILT_MAX, TILT_MAX);
        const c = Math.floor(s.turn / 9) + Math.floor(s.tilt / 9) * 40; if (c !== click) { click = c; sfx.tick(0.6); }
        this.sculpt(); this.room.lights.lamp.shadow.needsUpdate = true;
      },
      end: () => { stop(); if (this.s.moth) return; this.keep(); if (s.lamp && isMoth(s.turn, s.tilt)) void this.freeMoth(); else if (!s.lamp && this.once('dark')) { this.say('It turns, and it tips, and nothing in the room seems to mind.'); this.keep(); } },
    };
  }
  private async freeMoth() {
    if (this.s.moth || this.busy) return;
    const s = this.s; s.moth = true; this.keep();
    await this.act(async () => {
      const t0 = ((s.turn % 360) + 540) % 360 - 180, l0 = s.tilt;
      sfx.right();
      await tween(0.7, (k) => { s.turn = t0 * (1 - k); s.tilt = l0 * (1 - k); this.sculpt(); this.room.lights.lamp.shadow.needsUpdate = true; });
      await wait(0.9);
      // the shadow comes loose
      const d = mothDecal(); this.room.moth.root.add(d.g);
      this.room.desk.tilt.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = false; }); this.stir();
      sfx.flutter();
      await tween(1.1, (k) => d.pose(0, 0, k * 26, 0.25 + k * 0.6, 1), ease.lin);
      const fly = tween(3.4, (k) => d.pose(Math.sin(k * 7) * 0.1 + k * k * 1.5, k * 1.2 + Math.sin(k * 11) * 0.06, 26 + k * 70, 0.95, 1 - Math.max(0, k - 0.75) * 4), ease.lin);
      await wait(1.0); sfx.flutter();
      const p = this.room.moth.panel; sfx.slide(1.8);
      await tween(1.9, (k) => { p.position.set(0, 0.7 * k, -0.02 * Math.min(1, k * 9)); this.stir(); }); p.visible = false;
      await fly; d.g.removeFromParent();
      this.say('Its shadow has left. I am not sure how to put that in the ledger.');
      await wait(1.6);
      await this.walk('niche');
    });
  }
  private async takeSheet() {
    this.sheet.visible = false; this.s.sheet = true; this.keep(); this.stir(); sfx.pick();
    await this.ui.picture(sheetCanvas(), 'Five wires, five bells and five feathers. The colors and the studs match the bells.');
  }

  // ---------------------------------------------------------------- 4: the hearth, the painting and the table by the window
  private async lightFire(i: Item | null) {
    if (i && i !== 'ember') return this.wrong(i);
    if (this.s.fire) { this.ui.select(null); this.say('It is a good fire. I am told it is warm.'); return; }
    if (!i) { if (this.s.has.includes('ember')) this.say('Dry logs, neatly laid, and still no match.'); else if (this.s.lots.includes('hearth')) this.say('Dry logs and no match. The house has kept its fires somewhere else.'); else this.look('hearth'); return; }
    this.ui.select(null);
    await this.act(async () => {
      const h = this.room.hearth; sfx.match(); await wait(0.3); sfx.fire();
      this.s.fire = true; this.keep(); loop('fire', 0.35); setMood(2); this.stir();
      await tween(2, (k) => { h.flames.forEach((f, n) => (f.on = clamp(k * 1.6 - n * 0.08))); h.coal.emissiveIntensity = 2.2 * k; h.glow.material.uniforms.power.value = 0.14 * k; });
      this.say('There. Now I can see what is hanging over it.');
      await wait(1);
      await this.walk('painting', 'painting');
    });
    // somebody may have set the whole table before there was a light to see it by
    this.judge(allPainted(this.s.table));
  }
  private regard() {
    if (this.s.painted) this.say('She has gone, and so has the key. The table looks exactly right.');
    else if (!this.s.fire) this.say('It is too dark up here to make anything out.');
    else { const n = PAINTED_THINGS.filter((k) => this.clear[k] > 0.5).length; this.say(n ? `The varnish has cleared in ${['no', 'one place', 'two places', 'three places', 'four places'][n]}. Wherever it is clear, the room and the painting agree.` : 'The table by the window, and a woman beside it. There is a key around the marble gentleman’s neck. There is no key on the real one.'); }
  }
  private table(t: Table) {
    const c = this.room.console;
    c.minute.rotation.z = -((t.clock % 60) / 60) * TURN; c.hour.rotation.z = -(t.clock / 720) * TURN;
    c.orb.rotation.y = t.globe * DEG; c.bust.rotation.y = t.bust * DEG; t.candles.forEach((v, i) => (c.flames[i].on = v ? 1 : 0));
  }
  private dragBust() {
    if (this.hung.visible) return null;
    const t = this.s.table, b = this.room.console.bust; let a = t.bust, n = Math.round(a / 45);
    return {
      move: (dx: number) => { a += dx * 0.55; const q = Math.round(a / 45); if (q !== n) { n = q; sfx.notch(); } const f = a / 45 - q; b.rotation.y = (q + Math.sign(f) * Math.abs(f * 2) ** 2.4 / 2) * 45 * DEG; this.stir(); },
      end: () => { const from = b.rotation.y; t.bust = ((n * 45) % 360 + 360) % 360; void tween(0.15, (k) => { b.rotation.y = lerp(from, n * 45 * DEG, k); this.stir(); }).then(() => { b.rotation.y = t.bust * DEG; }); this.set1(); },
    };
  }
  private dragGlobe() {
    const t = this.s.table, o = this.room.console.orb; let a = t.globe, v = 0, n = Math.round(a / 20);
    const show = () => { const q = Math.round(a / 20); if (q !== n) { n = q; sfx.tick(0.8); } o.rotation.y = a * DEG; };
    return {
      move: (dx: number) => { a += dx * 0.5; v = v * 0.6 + dx * 0.5 * 0.4; show(); },
      end: () => { const a0 = a, to = Math.round((a + v * 5) / 20) * 20; t.globe = ((to % 360) + 360) % 360; void tween(0.35 + Math.min(0.6, Math.abs(to - a0) / 200), (k) => { a = lerp(a0, to, k); show(); }, ease.out).then(() => this.set1()); },
    };
  }
  /** Either hand can be pushed; the other one follows, as in any clock. */
  private dragClock(hit: THREE.Vector3) {
    const c = this.room.console, f = c.clock, p = f.worldToLocal(hit.clone()); p.y -= 0.18;
    const t = this.s.table; let a = t.clock, shown = a;
    const angle = (x: number, y: number) => ((Math.atan2(x, y) / TURN) + 1) % 1;
    const at = angle(p.x, p.y), r = Math.hypot(p.x, p.y), off = (h: number) => Math.abs(((at - h + 1.5) % 1) - 0.5);
    const hour = r < 0.062 && off(t.clock / 720) < off((t.clock % 60) / 60);
    const plane = new THREE.Plane(), n = V(0, 0, 1).applyQuaternion(f.getWorldQuaternion(new THREE.Quaternion())); plane.setFromNormalAndCoplanarPoint(n, hit);
    let last = at; const q = V(0, 0, 0);
    return {
      move: (_dx: number, _dy: number, ray: THREE.Ray) => {
        if (!ray.intersectPlane(plane, q)) return;
        f.worldToLocal(q); q.y -= 0.18;
        if (Math.hypot(q.x, q.y) < 0.008) return;
        const now = angle(q.x, q.y), d = ((now - last + 1.5) % 1) - 0.5; last = now;
        a = (a + d * (hour ? 720 : 60) + 1440) % 720;
        const s = (Math.round(a / 5) * 5) % 720;
        if (s !== shown) { shown = s; t.clock = s; this.table(t); sfx.tick(); }
      },
      end: () => this.set1(),
    };
  }
  private candle(i: number, item: Item | null) {
    if (item && item !== 'ember') return this.wrong(item);
    const t = this.s.table, f = this.room.console.flames[i];
    if (!this.s.has.includes('ember')) { this.say('I have nothing to light it with.'); return; }
    if (!t.candles[i] && !item && !this.s.said.includes('candle')) { this.say('I would need to put a flame to it.'); return; }
    this.once('candle');
    const on = (t.candles[i] = !t.candles[i]); if (on) sfx.match(); else sfx.snuff();
    void tween(0.35, (k) => { f.on = on ? k : 1 - k; }).then(() => { f.on = t.candles[i] ? 1 : 0; }); this.set1();
  }
  private set1() { this.keep(); this.judge(true); }
  /** Compares the table with the painting, and shows what the painting makes of it. */
  private judge(show: boolean) {
    const s = this.s;
    if (!s.fire || s.painted) return;
    const a = asPainted(s.table), was = { ...this.clear };
    const newly = PAINTED_THINGS.filter((k) => a[k] && was[k] < 0.5), lost = PAINTED_THINGS.filter((k) => !a[k] && was[k] > 0.5);
    if (!newly.length && !lost.length) return;
    const fade = (time: number) => tween(time, (k) => { for (const x of newly) this.clear[x] = k; for (const x of lost) this.clear[x] = 1 - k; this.pic.show(this.clear, 0); }, ease.io, false);
    if (!newly.length || !show) { void fade(0.8).then(() => { for (const x of PAINTED_THINGS) this.clear[x] = a[x] ? 1 : 0; }); return; }
    const done = allPainted(s.table);
    if (done) { s.painted = true; this.keep(); }
    void this.act(async () => {
      if (this.lock) await this.lock;
      sfx.shimmer(); await wait(0.25);
      const back = await this.view.glance(V(-2.9, PIC.y, -0.1), this.e.camera.aspect < 0.8 ? 34 : 22, 1);
      sfx.shimmer(); await fade(1.4);
      if (this.view.spot.id !== 'painting' && this.once('clears')) { this.say('Something behind me caught the light. Part of the painting has cleared.'); await wait(2.6); } else await wait(0.7);
      if (done) await this.leaves();
      await back();
      if (done) await this.dropKey();
    });
  }
  private async leaves() {
    await wait(0.5); sfx.great();
    await tween(4.2, (k) => { this.gone = k; this.pic.show(this.clear, k); }, ease.lin);
    this.say('She has gone. So has the key.'); await wait(1.8);
  }
  private async dropKey() {
    if (this.view.spot.id !== 'table') await this.view.go('table');
    await wait(0.3);
    const h = this.hung; h.visible = true; sfx.pick(); sfx.shimmer(); this.swing = 1;
    await tween(0.7, (k) => { h.position.y = 0.05 * (1 - k); this.stir(); }, ease.bounce);
    this.say('The marble gentleman is wearing a key. He was not wearing it a minute ago.');
  }
  private swing = 0;
  private sway() { if (this.swing > 0.01) { this.swing *= 0.985; this.hung.rotation.z = Math.sin(TIME.value * 5.5) * 0.09 * this.swing; } }
  private takeKey() {
    this.hung.visible = false; this.s.key = true; this.keep(); this.stir(); sfx.pick(); this.ui.select(null);
    this.say('A winding key, with a brass tag that says "No. 1." I did not expect it to be warm.');
  }

  // ---------------------------------------------------------------- 5: the bird
  /** Puts the winding key on a square shaft and turns it. */
  private async wind(arbor: THREE.Object3D) {
    const k = this.winder; arbor.updateWorldMatrix(true, false);
    arbor.add(k); k.visible = true; k.rotation.set(Math.PI / 2, 0, 0); k.scale.setScalar(1.25);
    await tween(0.45, (q) => { k.position.set(0, 0, 0.12 - q * 0.07); });
    sfx.gear(); await wait(0.15);
    for (let i = 0; i < 2; i++) { sfx.wind(); await tween(1.1, (q) => { k.rotation.y = -(i + q) * Math.PI * 2; }, ease.io); }
    await tween(0.35, (q) => { k.position.z = 0.05 + q * 0.09; }); k.visible = false; k.rotation.y = 0;
  }
  private async windBird(i: Item | null) {
    if (i && i !== 'windkey') return this.wrong(i);
    if (this.s.bird) { this.ui.select(null); this.say('He is wound as far as he will go.'); return; }
    if (!i) { this.say('A square shaft in the front of the box. It is for winding, and there is no key in it.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      await this.wind(this.room.bird.arbor);
      this.s.bird = true; this.keep();
      const b = this.room.bird; sfx.whirr();
      await tween(0.5, (k) => { b.head.rotation.z = Math.sin(k * 9) * 0.25 * (1 - k); b.bird.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.05); this.stir(); });
      sfx.sing(0, 0, 0.18); sfx.sing(1, 0.2, 0.25); await tween(0.5, (k) => { b.head.rotation.y = Math.sin(k * Math.PI * 2) * 0.6; b.jaw.rotation.x = Math.abs(Math.sin(k * 9)) * 0.4 * (1 - k); this.stir(); });
      this.say('The bird shook itself, and now it is looking at the bells.');
    });
  }
  private perch() { this.room.bird.bird.position.x = (this.birdAt - 2) * HOP; }
  /** the tail keeps what he has sung: a feather stands up for each note, in the color of its bell */
  private tail(notes: readonly number[]) {
    this.room.bird.feathers.forEach((f, i) => { const m = f.userData.enamel as THREE.MeshPhysicalMaterial, n = notes[i]; m.color.setHex(n === undefined ? 0x3a332a : ENAMEL[n]); m.emissive.setHex(n === undefined ? 0 : ENAMEL[n]); m.emissiveIntensity = n === undefined ? 0 : 0.4; (f.userData.studs as THREE.Object3D[]).forEach((o, k) => { o.visible = k === n; }); const up = n !== undefined; f.rotation.set(up ? UP : -1.25, 0, -(i - 2) * (up ? 0.42 : 0.33)); f.scale.setScalar(up ? 1.7 : 1); });
  }
  private flash(i: number, power: number, len = 0.9) { const b = this.room.bird.bells[i], u = (b.ring.material as THREE.ShaderMaterial).uniforms; void tween(len, (k) => { b.glass.emissiveIntensity = power * (1 - k); u.power.value = power * 0.5 * (1 - k); }, ease.out); }
  private strike(i: number) {
    const b = this.room.bird.bells[i];
    sfx.bell(i, 0.9); this.flash(i, 0.35, 0.5);
    void tween(0.6, (k) => { b.g.rotation.z = Math.sin(k * 22) * 0.07 * (1 - k); }, ease.lin);
    if (!this.s.bird) { if (this.once('deaf')) { this.say('A clear note. The bird did not so much as blink. It has run down.'); this.keep(); } return; }
    if (this.s.song) return;
    if (this.s.struck.length + this.strikes.length >= SONG.length) return;
    this.strikes.push(i);
    if (this.strikes.length === 1) void this.answers();
  }
  private async answers() {
    const s = this.s, b = this.room.bird;
    while (this.strikes.length) {
      const i = this.strikes[0], n = s.struck.length, a = answer(i, n);
      const y0 = b.head.rotation.y, y1 = clamp((i - 2) * 0.112 - b.bird.position.x, -0.3, 0.3) * 2.6;
      await tween(0.28, (k) => { b.head.rotation.y = lerp(y0, y1, k); this.stir(); });
      const y2 = clamp((a - 2) * 0.112 - b.bird.position.x, -0.3, 0.3) * 2.6;
      sfx.sing(a); this.flash(a, 1.5, 1.1);
      s.struck.push(i); this.tail(s.struck.map(answer));
      await tween(0.5, (k) => { b.head.rotation.y = lerp(y1, y2, Math.min(1, k * 3)); b.head.rotation.x = -0.3 * Math.sin(k * Math.PI); b.jaw.rotation.x = 0.45 * Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(k * 40)); this.stir(); }, ease.lin);
      if (n < BELLS - 1) { await this.hop(n + 1); this.strikes.shift(); this.keep(); if (this.view.spot.id !== 'bird' && !this.strikes.length) break; }
      else {
        this.strikes = [];
        if (rightSong(s.struck)) { s.song = true; this.keep(); await this.act(() => this.lays()); return; }
        await this.act(() => this.sulk());
      }
    }
    void tween(0.4, (k) => { b.head.rotation.y *= 1 - k * 0.3; });
  }
  private hop(to: number, time = 0.26) {
    const b = this.room.bird, a = this.birdAt; this.birdAt = to; sfx.tick();
    return tween(time, (k) => { b.bird.position.x = (lerp(a, to, k) - 2) * HOP; b.bird.position.y = b.perchY + 0.007 + Math.sin(k * Math.PI) * 0.016; b.bird.rotation.z = -Math.sin(k * Math.PI) * 0.1 * Math.sign(to - a); this.stir(); });
  }
  private async sulk() {
    const b = this.room.bird; this.s.struck = []; this.keep();
    await wait(0.35); sfx.sad();
    await tween(0.8, (k) => { b.head.rotation.y = Math.sin(k * 20) * 0.45 * (1 - k); this.stir(); }, ease.lin);
    this.tail([]);
    for (let i = this.birdAt - 1; i >= 0; i--) await this.hop(i, 0.15);
    if (this.once('sulk')) this.say('He shook his head and went back to the start. That was a song, but not the right one.');
  }
  private petBird() {
    if (!this.s.bird) { this.look('bird'); return; }
    if (this.s.song) { sfx.sing(4, 0, 0.2); this.say('He looks very pleased with himself.'); return; }
    if (this.s.struck.length && !this.strikes.length) { this.s.struck = []; this.keep(); void this.act(async () => { this.tail([]); for (let i = this.birdAt - 1; i >= 0; i--) await this.hop(i, 0.15); }); return; }
    if (!this.strikes.length) { sfx.sing(0, 0, 0.15); this.say('He is waiting at the start of his perch, looking at the bells.'); }
  }
  private async lays() {
    const b = this.room.bird; await wait(0.7);
    // whoever walked off during the last note still gets to see it
    while (this.view.moving) await wait(0.1);
    if (this.view.spot.id !== 'bird') await this.view.go('bird');
    for (const [i, n] of SONG.entries()) { sfx.sing(n, 0, 0.34); this.flash(n, 1.6, 0.8); void tween(0.3, (k) => { b.feathers[i].rotation.x = UP + Math.sin(k * Math.PI) * 0.5; b.jaw.rotation.x = 0.45 * Math.sin(k * Math.PI); }); await wait(0.36); }
    sfx.right(); await wait(0.6);
    await tween(0.7, (k) => { b.bird.rotation.x = Math.sin(k * Math.PI) * 0.5; this.stir(); });
    await tween(0.9, (k) => { b.bird.scale.set(1 + Math.sin(k * 25) * 0.05 * k, 1 - 0.09 * Math.sin(k * Math.PI), 1 + 0.05 * k * (1 - k) * 4); this.stir(); }, ease.lin); b.bird.scale.setScalar(1);
    sfx.cork(); const g = this.egg.g, y = b.nest[1] + 0.018; g.visible = true;
    await tween(0.6, (k) => { g.position.y = y + 0.085 * (1 - k); this.stir(); }, ease.bounce); sfx.put();
    this.say('He has laid an egg. It is brass, and it landed like brass.');
  }
  private takeEgg() { this.egg.g.visible = false; this.s.egg = true; this.keep(); this.stir(); sfx.pick(); this.ui.select(null); this.say('A brass egg. Something inside it moves when I tilt it.'); }

  // ---------------------------------------------------------------- 6: the Receptionist
  private faceLine() { if (!this.s.staff) this.look('reception'); else if (this.s.face) this.say('She looks at me the way people look at the end of a long day.'); else this.say('Eyes, nose and mouth are on three separate drums. They do not agree with each other.'); }
  private async windStaff(i: Item | null) {
    if (i && i !== 'windkey') return this.wrong(i);
    if (this.s.staff) { this.ui.select(null); this.say(this.s.ticket === 'slot' ? 'She is wound. Once is enough.' : 'She is wound. The ticket did ask me not to do that.'); return; }
    if (!i) { this.say('A brass sun with a square shaft in the middle. There is nothing on the shaft.'); return; }
    this.ui.select(null);
    await this.act(async () => {
      const q = this.room.reception; await this.wind(q.arbor);
      this.s.staff = true; this.keep(); sfx.whirr(); this.works = true; loop('works', 0.05);
      await wait(0.5); sfx.creak();
      await tween(0.9, (k) => { q.shutters.forEach((o, n) => (o.rotation.y = (n ? 2.1 : -2.1) * k)); this.stir(); });
      await wait(0.3); sfx.slide(0.9);
      await tween(0.9, (k) => { q.lid.rotation.x = LID_OPEN * k; this.stir(); }, ease.bounce); sfx.put();
      this.say('She is back from lunch, but she has not quite put her face on.');
      await wait(2); await this.walk('gears');
      if (this.once('drag')) { this.ui.teach('Drag the gears from the lid onto the pegs.'); this.lessonT = 7; this.keep(); }
    });
  }
  private addGear() {
    this.ui.select(null);
    if (this.s.gear || !this.s.eggOpen) return;
    this.s.gear = true; this.rest(EGG_GEAR); this.keep(); this.stir(); sfx.gear();
    this.say('It fits the empty bed in the lid. That makes seven.');
  }
  private rest(id: number) {
    const q = this.room.reception, g = q.gears[id], peg = Object.entries(this.s.layout).find(([, v]) => v === id)?.[0];
    g.visible = id !== EGG_GEAR || this.s.gear;
    if (peg !== undefined) { q.plate.add(g); const [x, y] = pegXY(Number(peg)); g.position.set(x, y, 0.0085); g.rotation.set(0, 0, 0); return; }
    q.lid.add(g); const [x, y] = TRAY[id]; g.position.set(-(x - PLATE.w / 2), y + 0.01, -0.001); g.rotation.set(0, Math.PI, 0); (g.userData.spin as THREE.Group).rotation.z = 0;
  }
  private dragGear(id: number) {
    if (this.s.face) return null;
    const q = this.room.reception, g = q.gears[id], s = this.s;
    const was = Object.entries(s.layout).find(([, v]) => v === id)?.[0]; if (was !== undefined) delete s.layout[Number(was)];
    this.mesh(); sfx.pick();
    q.plate.attach(g); g.rotation.set(0, 0, 0);
    const n = V(0, 0, 1).applyQuaternion(q.plate.getWorldQuaternion(new THREE.Quaternion())), plane = new THREE.Plane(), p = V(0, 0, 0);
    plane.setFromNormalAndCoplanarPoint(n, q.plate.localToWorld(V(0, 0, 0.012)));
    let peg: number | null = null;
    return {
      move: (_x: number, _y: number, ray: THREE.Ray, finger: boolean) => {
        if (!ray.intersectPlane(plane, p)) return;
        q.plate.worldToLocal(p); if (finger) p.y += 0.035;
        // the nearest peg that has room for it
        let best = 1.35 * PITCH, to: number | null = null;
        for (let i = 0; i < PEGS.length; i++) { const [x, y] = pegXY(i), d = Math.hypot(x - p.x, y - p.y); if (d < best && fits(s.layout, i, id)) { best = d; to = i; } }
        if (to !== peg) { peg = to; if (to !== null) sfx.tick(1.4); }
        if (peg !== null) { const [x, y] = pegXY(peg); g.position.set(x, y, 0.016); } else g.position.set(p.x, p.y, 0.02);
        this.stir();
      },
      end: () => {
        if (peg !== null) { s.layout[peg] = id; sfx.gear(); this.rest(id); }
        else { const w = g.getWorldPosition(V(0, 0, 0)); this.rest(id); const to = g.position.clone(); g.position.copy(g.parent!.worldToLocal(w)); const a = g.position.clone(); sfx.soft(); void tween(0.3, (k) => { g.position.lerpVectors(a, to, k); this.stir(); }); }
        this.mesh(); this.keep(); this.stir();
        const m = run(s.layout);
        if (m.jam) { sfx.jam(); this.say('Two of these gears want to turn the same wheel in different directions. Everything has stopped.'); } else if (whole(m)) void this.together();
      },
      cancel: () => { if (was !== undefined) s.layout[Number(was)] = id; this.rest(id); this.mesh(); this.keep(); this.stir(); },
    };
  }
  /** how each gear on the plate hangs together with the spring: its angle is `k` times the spring's, plus `b` */
  private trains: { spin: THREE.Object3D; k: number; b: number }[] = [];
  private motion = run({});
  private mesh() {
    const l = this.s.layout; this.motion = run(l); this.trains = [];
    const all = new Map<number, number>([...Object.entries(l).map(([k, g]) => [Number(k), g] as [number, number]), [springPeg(), -1]]);
    const r = (id: number) => (id < 0 ? 1 : radius(id)), pos = (p: number) => PEGS[p], got = new Map<number, { k: number; b: number }>();
    for (const root of [springPeg(), ...all.keys()]) {
      if (got.has(root)) continue;
      got.set(root, { k: root === springPeg() ? 1 : 0, b: 0 });
      const queue = [root];
      while (queue.length) {
        const i = queue.shift()!, A = got.get(i)!, ra = r(all.get(i)!), ta = ra * 12;
        for (const [j, gj] of all) {
          if (got.has(j)) continue;
          const dx = pos(j).x - pos(i).x, dy = pos(j).y - pos(i).y, rb = r(gj), tb = rb * 12;
          if (Math.abs(Math.hypot(dx, dy) - ra - rb) > 0.02) continue;
          // a tooth of one stands in a gap of the other
          const f = Math.atan2(dy, dx), k = -(ta / tb) * A.k, b = f + Math.PI - (Math.PI - ta * (f - A.b)) / tb;
          got.set(j, { k, b }); queue.push(j);
        }
      }
    }
    for (const [p, g] of all) if (g >= 0) this.trains.push({ spin: this.room.reception.gears[g].userData.spin as THREE.Object3D, ...got.get(p)! });
    this.springTurn %= TURN * 72;
    this.setTrains();
  }
  private setTrains() { this.room.reception.spring.rotation.z = this.springTurn; for (const t of this.trains) t.spin.rotation.z = t.b + t.k * this.springTurn; }
  private drums() { this.room.reception.drums.forEach((d, i) => (d.rotation.y = this.drumTurn[i])); }
  private turnWorks(dt: number) {
    if (!this.works || this.s.face) return;
    if (this.motion.jam) { this.room.reception.spring.rotation.z = this.springTurn + Math.sin(TIME.value * 40) * 0.012; return; }
    const w = -0.95 * dt; this.springTurn += w; this.setTrains();
    this.motion.drums.forEach((v, i) => { this.drumTurn[i] -= v * w; }); this.drums();
  }
  private sign(open: boolean) { const m = this.room.reception.lunch.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.map = signs.label([open ? 'At Your Service' : 'Out to Lunch'], 512, 150, 60); m.needsUpdate = true; }
  private number(n: string) { const m = this.room.reception.number.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.map = signs.serving(n); m.needsUpdate = true; }
  private async together() {
    const s = this.s; s.face = true; this.keep();
    await this.act(async () => {
      sfx.right(); this.say('All three are turning together.');
      const v = Math.sign(this.motion.drums[0]) * Math.abs(this.motion.drums[0]), from = [...this.drumTurn], s0 = this.springTurn, dir = Math.sign(v) || 1;
      // each drum catches up with the others, and they stop on the same face
      const lead = dir > 0 ? Math.max(...from) : Math.min(...from), goal = Math.PI / 2;
      let end = goal + Math.ceil((lead - goal) / TURN) * TURN; if (dir < 0) end = goal + Math.floor((lead - goal) / TURN) * TURN;
      end += dir * TURN;
      const spin = -dir * Math.abs((end - lead) / (v || 1));
      if (this.view.spot.id === 'gears') void wait(0.8).then(() => this.view.go('reception', { time: 1.6 }));
      await tween(5, (k) => { this.drumTurn = from.map((a) => lerp(a, end, k)); this.drums(); this.springTurn = s0 + spin * dir * k; this.setTrains(); }, (k) => 1 - (1 - k) ** 2);
      this.drumTurn = [goal, goal, goal]; this.drums(); this.works = false; loop('works', 0);
      await wait(0.5); this.sign(true); sfx.slide(0.8); await tween(0.8, (k) => { this.room.reception.lid.rotation.x = LID_OPEN * (1 - k); this.stir(); }); sfx.put(); await wait(0.3);
      sfx.flip(); this.number('1'); await wait(0.25); sfx.ding(); setMood(3);
      const c = this.room.chandelier; this.stir();
      await tween(1.8, (k) => { c.flames.forEach((f, n) => (f.on = clamp(k * 3 - n * 0.25))); c.glow.material.uniforms.power.value = 0.07 * k; });
      this.say('"Now serving number one." Somebody has lit the chandelier for the occasion.');
    });
  }
  private takeTicket() { const s = this.s; s.ticket = 'held'; this.room.reception.ticket.visible = false; this.keep(); this.stir(); sfx.paper(); sfx.pick(); this.ui.select(null); this.say(s.face ? 'Number one. That is me.' : 'Number one. "Admit, in due course." I seem to be early.'); }
  private async present(i: Item | null) {
    const s = this.s, q = this.room.reception;
    if (i && i !== 'ticket') return this.wrong(i);
    this.ui.select(null);
    if (s.ticket === 'given') { this.say('She has my ticket. I feel oddly official.'); return; }
    if (!i) { this.say(s.ticket === 'held' ? 'A slot for a ticket.' : 'A slot for a ticket. I do not have one yet.'); return; }
    if (!s.face) { sfx.jam(); this.say(s.staff ? 'The slot pushed it back out. It is not my turn, and she is in no state to tell me so.' : 'The slot pushed it back out. She is still at lunch.'); return; }
    await this.act(async () => {
      const g = this.given; g.visible = true; g.rotation.set(Math.PI / 2, 0, 0);
      s.ticket = 'given'; this.keep(); sfx.paper();
      await tween(0.9, (k) => { g.position.set(0, 0, 0.045 - k * 0.075); }); g.visible = false; sfx.flip();
      await wait(0.7); sfx.ding(); await wait(0.6);
      sfx.slide(0.9); this.knob.visible = true;
      await tween(1, (k) => { q.drawer.position.z = 0.142 + 0.24 * k; this.stir(); }, ease.out); sfx.put();
      await this.walk('till');
      this.say('There is a card in the drawer: "We have been holding your place." Next to it is a door handle.');
    });
  }
  private takeKnob() { this.s.knob = true; this.knob.visible = false; this.keep(); this.stir(); sfx.pick(); this.ui.select(null); this.say('A door handle with a moth on it. I know a door that would like this.'); }

  // ---------------------------------------------------------------- 7: the inner door
  private seat() { const d = this.room.doors; d.leaf.add(this.knob); this.knob.position.set(...d.knobAt); this.knob.rotation.set(0, 0, 0); this.knob.scale.setScalar(1); this.knob.visible = true; }
  private async doorway(i: Item | null) {
    const s = this.s;
    if (i && i !== 'knob') return this.wrong(i);
    this.ui.select(null);
    if (!s.fitted && !i) { if (this.view.spot.id === 'door' && !s.lots.includes('door')) this.look('door'); else this.say('A square hole where a handle should be. Whoever took it wanted people to ask for it.'); return; }
    if (!s.fitted) {
      await this.act(async () => {
        if (this.view.spot.id !== 'lock') await this.view.go('lock');
        this.seat(); const z = this.room.doors.knobAt[2]; s.fitted = true; this.keep();
        await tween(0.7, (k) => { this.knob.position.z = z + 0.12 * (1 - k); this.stir(); }); sfx.key();
        this.say('It fits. The moth is the right way up.');
      });
      return;
    }
    if (s.door) await this.onward(); else await this.leave();
  }
  /** through the door, if the hall is there; until then, a card */
  private async onward() {
    if (BUILT.includes('hall')) return this.house.travel('hall');
    const s = this.s, m = Math.max(1, Math.round(s.time / 60)), n = Object.entries(s.hints).filter(([k]) => k !== 'greet').reduce((a, [, v]) => a + v, 0), lots = RECEIVING.lots;
    this.ui.ending({
      title: 'The Receiving Room is behind you', line: 'The hall ahead is still being built. The rest of the house is waiting for you.',
      time: m === 1 ? '1 minute' : `${m} minutes`, lots: `${lots.filter((l) => s.lots.includes(l.id)).length} of ${lots.length}`, hints: n ? String(n) : 'None', stay: () => {}, again: () => this.house.restart(),
    });
  }
  private async leave() {
    const s = this.s, d = this.room.doors;
    await this.act(async () => {
      sfx.key(); await tween(0.6, (k) => { this.knob.rotation.z = -1.1 * k; });
      s.door = true; this.keep(); d.hall.visible = true;
      void this.view.go('door', { time: 1.6 }).then(() => wait(1.2)).then(() => this.view.go('hall', { time: 2.6 }));
      await wait(0.5); sfx.creak(); sfx.great();
      void tween(0.8, (k) => { this.knob.rotation.z = -1.1 * (1 - k); });
      await tween(2.8, (k) => { d.leaf.rotation.y = 1.7 * k; this.stir(); });
      this.say('A long hall. Every window has a different sky in it.');
      await wait(3.8);
      this.say('In one window it is snowing. In the one across from it, it is noon. I am going to need a longer ledger.');
      await wait(4.2);
    });
    await this.onward();
  }
}
