/** The conservatory as it is played: doors between winters, and what can be done in each. */
import * as THREE from 'three';
import { loop, setMood, sfx } from '../../core/audio.ts';
import { ease, moving, tween, wait } from '../../core/tween.ts';
import { Place, type House } from '../../game/place.ts';
import { LIGHTNING, TIME } from '../../gfx/fx.ts';
import type { V3 } from '../../gfx/geo.ts';
import { climbable, dig, feel, grow, inHand, unlocks, vine, warm, YEARS, type Lily, type Year } from '../../puzzles/winters.ts';
import { keyModel } from '../../room/picture.ts';
import type { PlaceId } from '../../story/book.ts';
import { lilyIn } from '../../story/conservatory.ts';
import { carried, thaw, type Item, type State } from '../../story/state.ts';
import { Almanac } from './almanac.ts';
import { LAMPS, SNAIL } from './extras.ts';
import { budAt } from './lock.ts';
import { ang, BED, BOUNDS, CAGE, DOORS, EMBER, HOOK, LABEL, LILY, on, PACKET, SPOTS, UNIT } from './plan.ts';
import type { Room } from './scene.ts';
import { snd } from './sounds.ts';
import { LOOKS } from './winters.ts';

type Tap = (i: Item | null) => void;
const LILY_SAYS: Record<Lily, string> = {
  mound: 'A small heap of fresh earth, with the bulb in it. I patted it down. I do not know why I did that.',
  cold: 'The bulb is lying where I put it, and it has not moved. The earth around it is as cold as a stone.',
  shoot: 'A shoot, and a healthy one. The earth around it is dusty and dry.',
  dry: 'It came up, and then it dried out. Straw, with good intentions.',
  leaves: 'Nothing but leaves, long and pale and soft. It looks as if it had never been cold in its life.',
  bud: 'A bud as hard as a nut, shut tight, with snow on its shoulders. It looks very determined.',
  great: 'A bud as tall as I am. It is ready, and it is waiting for something. It has begun to hum.',
  flower: 'It is as wide as a cartwheel. It smells of rain, and of the day after rain.',
};
const VINE_SAYS = (age: number, up: boolean) => age === 0 ? '' : age === 1 ? (up ? 'The beans have found the pole, and they are holding on to it with both hands.' : 'A bean shoot, feeling around in the air for something to hold on to. It turns while I watch.') : age === 2 ? (up ? 'The stems go all the way up the pole. They are as thick as my thumb, and still too green to stand on.' : 'The beans never found anything to climb, so they are lying down.') : up ? 'It is wood now, with rungs in it. It goes up to the very top.' : 'It has grown as thick as my arm, all of it along the floor. A very good ladder to nowhere.';

export class Conservatory extends Place {
  private almanac: Almanac;
  private winder: THREE.Group;
  /** winters whose picture in the door, and whose reflections, are out of date */
  private stale = new Set<Year>();
  private dull = new Set<Year>();
  private drawn = '';
  private boltT = 6;
  private bolt = 0;
  private pressed = -1;
  private open = 0;
  protected noLines = ['That does nothing, in any winter.', 'No. But I respect the attempt.', 'I have written that down as a mistake.', 'It does not belong there, and it never did.', 'Those two have nothing to say to each other.'];
  constructor(house: House, private r: Room) {
    super(house, 'conservatory', SPOTS, BOUNDS); this.roomy();
    this.almanac = new Almanac((y) => void this.flick(y));
    this.winder = keyModel(this.m); this.winder.visible = false; this.e.scene.add(this.winder);
    r.hidden.push(this.hand.at);
    this.hots();
  }
  private get c() { return this.s.conservatory; }
  private get y() { return this.s.conservatory.year; }

  // ---------------------------------------------------------------- the room as it stands
  set(s: State) {
    super.set(s);
    const c = s.conservatory; YEARS.forEach((y) => (this.r.wake[y] = c.wound ? 1 : 0)); this.open = c.bloom ? 1 : 0;
    this.r.lily.open(this.open); this.pressed = -1; this.r.veil.visible = false; this.winder.visible = false; LIGHTNING.value = 0;
    const now = JSON.stringify(c);
    if (now !== this.drawn) { this.drawn = now; this.r.reflect(s, YEARS); this.r.peep(s, YEARS); }
    this.r.dress(s, c.year, c.year); this.weather();
  }
  /** Something has been done in this winter: the later ones are different now. */
  private changed() { this.keep(); this.drawn = JSON.stringify(this.c); for (const y of YEARS) if (y !== this.y) { this.stale.add(y); this.dull.add(y); } this.r.dress(this.s, this.y, this.y); }
  private weather() {
    const w = LOOKS[this.y].sound, wet = this.y === 3 && this.c.plug < 0;
    loop('rain', w.rain); loop('patter', w.patter); loop('wind', w.wind); loop('water', this.y === 3 ? (wet ? w.water : 0) : w.water); setMood(this.y);
  }
  protected arrive(from: PlaceId | 'new' | null) {
    const c = this.c; this.weather();
    if (from === 'hall') this.view.face(new THREE.Vector3(0, 1.5, -1));
    if (!c.seen) { c.seen = true; this.keep(); setTimeout(() => { if (this.playing && this.id === 'conservatory') this.say('A glasshouse, in a storm, behind a door in a hallway. I am going to need a bigger ledger.'); }, 1200); }
    // also after the game was closed with the chain hooked and the lightning still to come
    else if (this.y === 3) void this.settle();
    if (c.cage && !c.bloom && !this.s.said.includes('cv-leaf')) this.leaves();
    if (this.s.hall.bracket && c.bulb === 2 && !c.bloom) this.say('My pocket is cold. I have left the ember in the hall.');
  }
  protected chrome() { super.chrome(); this.almanac?.show(this.playing && this.c.cage && !this.hand.item, this.y); }
  protected dispose() { this.almanac.dispose(); this.r.dispose(); LIGHTNING.value = 0; setMood(0); }
  protected live(dt: number): boolean {
    const r = this.r, c = this.c, t = TIME.value;
    r.vines.sway(t);
    // one picture a frame, while nobody is walking
    if (this.stale.size && !this.busy && !this.view.moving && !this.ui.covered && !moving()) { const y = this.stale.values().next().value!; this.stale.delete(y); r.peep(this.s, [y]); }
    if (this.y === 0) { const f = 1 + 0.03 * Math.sin(t * 7) + 0.03 * Math.sin(t * 11.3); r.lamps.forEach((l, i) => (l.intensity = LOOKS[0].lamps * (1 + (f - 1) * (i % 2 ? 1 : -0.7)))); r.bench.steam.forEach((p, i) => { const k = (t * 0.22 + i / 5) % 1; p.position.set(0.3 + Math.sin(k * 5 + i * 2) * 0.015, 0.07 + k * 0.17, 0.06); p.scale.setScalar(0.5 + k * 1.3); (p.material as THREE.MeshBasicMaterial).opacity = 0.11 * Math.sin(k * Math.PI); }); }
    if (r.bed.ember.visible) { const f = 0.8 + 0.2 * Math.sin(t * 2.1); r.bed.coal.material.emissiveIntensity = 5 * f; (r.bed.glow.material as THREE.ShaderMaterial).uniforms.power.value = 0.22 * f; }
    if (r.extras.loose.visible) { r.extras.loose.rotation.z = Math.sin(t * 1.3) * 0.07; r.extras.loose.rotation.x = Math.sin(t * 0.9 + 1) * 0.05; }
    if (this.y === 3) {
      if (!this.busy && this.playing && (this.boltT -= dt) < 0) { this.boltT = 11 + Math.random() * 20; this.bolt = 1; sfx.thunder(0.35 + Math.random() * 0.6); }
      if (this.bolt > 0) { this.bolt = Math.max(0, this.bolt - dt * 1.7); LIGHTNING.value = this.bolt ** 2 * (0.55 + 0.45 * Math.sin(this.bolt * 34)) * 0.7; } else if (!this.busy) LIGHTNING.value = 0;
      r.soft.intensity = LOOKS[3].soft.power * (1 + LIGHTNING.value * 2.5); if (lilyIn(c, 3) === 'great') r.lily.root.scale.setScalar(1 + 0.004 * Math.sin(t * 9)); else r.lily.root.scale.setScalar(1);
    } else if (!this.busy) { LIGHTNING.value = 0; r.lily.root.scale.setScalar(1); }
    return this.bolt > 0;
  }

  // ---------------------------------------------------------------- from winter to winter
  private async sheet(y: Year, up: boolean, len: number) { const u = this.r.veil.material.uniforms; u.c.value.set(LOOKS[y].tint).multiplyScalar(y === 2 ? 0.75 : 0.5); this.r.veil.visible = true; await tween(len, (k) => { u.k.value = up ? k : 1 - k; }, ease.io); if (!up) this.r.veil.visible = false; }
  private turnTo(y: Year) {
    this.c.year = y; this.keep(); this.drawn = JSON.stringify(this.c);
    if (this.dull.has(y)) { this.dull.delete(y); this.r.reflect(this.s, [y]); }
    this.r.dress(this.s, y, y); this.weather(); this.chrome();
  }
  private async through(y: Year) {
    if (!this.c.wound) { await this.walk(`door${y}`, 'cv-doors'); if (this.s.lots.includes('cv-doors')) this.say('The glass is dark, and the door is locked. Behind it there is only the garden, which I can see just as well from here.'); return; }
    if (y === this.y) { this.say('This is the winter that I am standing in. Behind this one there is only the garden.'); return; }
    await this.act(async () => {
      await this.walk(`door${y}`);
      const d = this.r.doors.doors[y]; sfx.key(); await wait(0.3); snd.chime(y);
      await Promise.all([tween(0.85, (k) => { d.leaf.rotation.y = 0.75 * k; }, ease.in), this.sheet(y, true, 0.85)]);
      this.turnTo(y); d.leaf.rotation.y = 0;
      await this.view.go('hub', { time: 0.01 });
      this.lookLot(); await wait(0.1); await this.sheet(y, false, 0.8);
    });
    await this.settle();
  }
  /** what is said on the first visit to a winter */
  private lookLot() {
    const y = this.y; if (!this.once(`cv-year${y}`)) return; this.keep();
    this.say(['The same room, seven years ago. The lamps are lit, and somebody has just stepped out.', 'The same room, one winter later. Nobody has come back to water anything.', 'The last winter before this one. It is so cold in here that my breath has corners.', 'Tonight again. The rain has missed me.'][y]);
  }
  private async flick(y: Year) {
    if (!this.free || y === this.y) return;
    this.ui.select(null); this.almanac.glow(false); if (this.once('cv-leaf')) this.teach(null);
    await this.act(async () => {
      this.ui.say('');
      if (this.view.spot.id === 'dome') { await this.down(); }
      this.look('cv-almanac', true); sfx.paper(); snd.chime(y); await this.sheet(y, true, 0.28); this.turnTo(y); await this.sheet(y, false, 0.4);
    });
    await this.settle();
  }
  /** what happens by itself on coming to tonight, or to the lock */
  private async settle() {
    if (this.y === 3 && this.c.chain && !this.c.bloom && lilyIn(this.c, 3) === 'great') { await this.act(() => this.strike()); return; }
    if (this.view.spot.id === 'lock') await this.tryLock();
  }

  // ---------------------------------------------------------------- what can be touched
  /** a box in a side's own axes */
  private at(id: string, i: number, size: V3, p: V3, spots: string[], tap: Tap, when?: () => boolean, first = false) { return this.touch.add(id, this.e.scene, size, on(i, ...p), { at: spots, tap, on: when, rot: [0, -ang(i), 0], first }); }
  private put(id: string, size: V3, p: V3, spots: string[], tap: Tap, when?: () => boolean, first = false) { return this.touch.add(id, this.e.scene, size, p, { at: spots, tap, on: when, first }); }
  /** Goes over to a place, and does there what a tap with this thing would do. */
  private to(spot: string, lot: string | undefined, use?: (i: Item) => void): Tap {
    return (i) => void (async () => { await this.act(() => this.walk(spot, i ? undefined : lot)); if (spot === 'lock') await this.tryLock(); if (i && use) use(i); else if (i) this.wrong(i); })();
  }
  private lot = (id: string): Tap => (i) => { if (i) this.wrong(i); else this.look(id); };
  private hots() {
    const y = () => this.y, c = () => this.c;
    for (const d of YEARS) { this.at(`door${d}`, DOORS[d], [1.15, 2.7, 0.2], [0, 1.35, 0.05], ['hub', `door${d}`], (i) => { if (i) this.ui.select(null); void this.through(d); }); }
    // the bed
    const bed = (i: Item) => this.onBed(i), B = ['bed', 'lily'];
    this.put('bed', [1.9, 0.55, 1.9], [0, 0.27, 0], ['hub'], this.to('bed', 'cv-bed', bed));
    this.put('vineh', [0.6, 2.6, 0.6], [0, 1.9, 0], ['hub'], (i) => { if (!i && climbable(c().sown, c().pole, y())) void this.climb(); else if (i) this.to('bed', 'cv-bed', bed)(i); else void this.act(() => this.walk('bed')).then(() => this.sayVine()); }, () => !!vine(c().sown, c().pole, y())?.up && y() - c().sown > 0);
    const soil: Tap = (i) => { if (i) bed(i); else this.look('cv-bed'); };
    this.put('earth', [1.55, 0.12, 1.55], [0, BED.earth - 0.02, 0], B, soil); this.put('soil', [0.3, 0.13, 0.3], [-0.52, BED.earth - 0.02, -0.08], B, soil);
    // as high as the vine can be seen from here, which is above the bud
    this.put('middle', [0.44, 2.9, 0.36], [0, 1.75, -0.05], B, (i) => { if (i) bed(i); else void this.tapVine(); }, () => (c().sown >= 0 && y() >= c().sown) || (c().pole >= 0 && y() >= c().pole), true);
    this.put('lily', [0.4, 1.2, 0.4], [LILY[0], 0.92, LILY[2]], B, (i) => { if (i) return bed(i); void this.tapLily(); }, () => lilyIn(c(), y()) === 'flower');
    // while it is still a bud there is room beside it for the vine that goes up behind it
    this.put('bud', [0.22, 1.2, 0.3], [LILY[0], 0.92, LILY[2]], B, (i) => { if (i) return bed(i); void this.tapLily(); }, () => lilyIn(c(), y()) === 'great');
    this.put('ladder', [0.7, 2.9, 0.36], [0, 1.75, -0.05], B, (i) => { if (i) bed(i); else void this.tapVine(); }, () => climbable(c().sown, c().pole, y()));
    this.put('lilylow', [0.3, 0.34, 0.26], [LILY[0], 0.5, LILY[2] + 0.02], B, (i) => { if (i) return bed(i); void this.tapLily(); }, () => { const l = lilyIn(c(), y()); return !!l && l !== 'great' && l !== 'flower'; }, true);
    this.put('ember', [0.24, 0.2, 0.24], [EMBER[0], 0.42, EMBER[2]], B, (i) => { if (i) return bed(i); void this.digUp(); }, () => warm(c().ember, y()) && !c().bloom, true);
    this.put('packet', [0.2, 0.3, 0.14], [PACKET[0], PACKET[1] + 0.13, PACKET[2]], B, (i) => { if (i) return bed(i); this.look('cv-beans'); }, () => c().sown >= 0 && y() >= c().sown);
    this.put('label', [0.24, 0.26, 0.1], [LABEL[0], 0.47, LABEL[2]], B, (i) => { if (i) return bed(i); if (y() > 0 && !this.s.lots.includes('cv-label')) this.look('cv-label'); else if (y() === 0 && this.once('cv-ink')) this.say('"Lily. Four winters. Planted by me." The ink is still wet. So that is when.'); else if (c().bulb === 2) this.say('The tag from the bulb is tied to it: "A warm bed, then a wet one, then a hard one, then a shock. In that order."'); else this.look('cv-label'); }, () => y() > 0 || c().bulb === 2, true);
    this.put('dial', [0.34, 0.32, 0.24], [0, 0.31, 1.12], ['hub', ...B, 'dial'], (i) => void this.tapDial(i), undefined, true);
    this.put('pane', [0.5, 0.5, 0.5], [LILY[0], 1.5, LILY[2]], ['heart', 'lily'], (i) => { if (i) this.wrong(i); else void this.takePane(); }, () => c().bloom && y() === 3 && !c().pane, true);
    // the Patient Lock
    this.at('lockh', 0, [1.5, 2.5, 0.5], [0, 1.3, 0.2], ['hub'], this.to('lock', 'cv-lock', (i) => { if (i !== 'budcaps') this.wrong(i); }));
    for (let x = -7; x <= 7; x++) for (const l of [0, 1, 2] as Year[]) { const p = budAt(l, x); this.at(`bud${l}:${x}`, 0, [UNIT * 1.5, 0.2, 0.12], [p[0], p[1] + 0.02, p[2] + 0.03], ['lock'], (i) => this.tapBud(l, x, i), () => y() === l && grow(c().tree)[l].some((b) => b.x === x), true); }
    this.at('tree', 0, [1.35, 1.6, 0.14], [0, 1.15, 0.16], ['lock'], (i) => { if (i) return this.wrong(i); this.say(y() === 3 ? 'Pears on some of the branches, and a single leaf at the end of others. It is a very exact tree.' : ['One stem, one bud. It has all the time in the world.', 'It has been growing. Not much, but on purpose.', 'Bare wood, buds, and frost. It is only asleep.'][y()]); });
    this.at('plates', 0, [1.4, 0.2, 0.1], [0, 2.0, 0.17], ['lock', 'niche'], (i) => { if (i) return this.wrong(i); this.say('A row of iron plates. Most of them are blank. Four are brass, with a pear or a leaf painted on them, and a rod that runs up to the round door.'); });
    this.at('round', 0, [0.5, 0.46, 0.14], [0, 2.42, 0.16], ['lock', 'niche'], (i) => { if (i) return this.wrong(i); if (c().lock && y() === 3) { if (c().bulb === 0) void this.takeBulb(); else this.say('An empty cupboard with a velvet floor. It waited a long time for that.'); } else this.look('cv-lock'); });
    this.at('nameplate', 0, [0.9, 0.24, 0.1], [0, 0.2, 0.42], ['lock'], this.lot('cv-lock'));
    // the bench
    const T = 0.36;
    this.at('benchh', 2, [1.7, 1.5, 0.7], [0, 0.75, T], ['hub'], this.to('bench', 'cv-bench'));
    this.at('beans', 2, [0.16, 0.2, 0.14], [-0.36, 0.95, T - 0.03], ['bench'], (i) => { if (i) return this.wrong(i); this.take(() => { c().beans = true; }, 'A packet of beans. I have signed for it.', 'cv-beans'); }, () => y() === 0 && !c().beans, true);
    this.at('putty', 2, [0.18, 0.13, 0.18], [0.53, 0.91, T + 0.09], ['bench'], (i) => { if (i) return this.wrong(i); this.take(() => { c().putty = true; }, 'Glazier’s putty, and still soft.'); }, () => y() === 0 && !c().putty, true);
    this.at('cup', 2, [0.17, 0.13, 0.17], [0.3, 0.91, T + 0.06], ['bench'], (i) => { if (i) return this.wrong(i); if (y() === 0) this.look('cv-cup'); else this.say(['', 'The cup is where she left it. It is not warm now.', 'The tea has frozen, with the spoon mark still in it.', 'Something has begun to grow in the cup. It seems quite happy there.'][y()]); }, undefined, true);
    this.at('note', 2, [0.18, 0.16, 0.05], [-0.1, 1.13, T - 0.24], ['bench'], this.lot('cv-note'), () => y() === 0, true);
    this.at('gloves', 2, [0.24, 0.3, 0.08], [0.47, 1.18, T - 0.23], ['bench'], this.lot('cv-gloves'), () => y() === 0, true);
    this.at('bench', 2, [1.7, 1.0, 0.6], [0, 0.6, T], ['bench'], (i) => { if (i) return this.wrong(i); if (y() === 0) this.look('cv-bench'); else this.say(['', 'Dust, and dead leaves. Nobody has wiped it down.', 'Everything on the bench is stuck to it with ice.', 'One of the legs has given up. The bench is thinking about it.'][y()]); });
    // the lion's wall
    this.at('lionh', 6, [1.0, 1.6, 0.7], [0, 0.8, 0.35], ['hub'], this.to('lion', 'cv-lion', (i) => this.onLion(i)));
    this.at('lion', 6, [0.95, 1.55, 0.7], [0, 0.8, 0.34], ['lion', 'spout'], (i) => { if (i) return void this.onLion(i); if (y() === 0) this.look('cv-lion'); else this.say(['', 'The faucet gives me one drop, thinks about it, and stops. There is a skin of ice on the basin.', 'He has frozen in the middle of a sentence.', 'The faucet is dry, but the basin has filled up with rain.'][y()]); });
    this.at('can', 6, [0.42, 0.34, 0.36], [-0.2, 0.17, 0.86], ['lion'], (i) => { if (i) return this.wrong(i); if (y() === 0) this.take(() => { c().can = true; }, 'A watering can. It is empty.'); else this.say('An old watering can. It has more holes than a watering can should have.'); }, () => !c().can, true);
    this.at('acornh', 6, [0.44, 1.05, 0.44], [-0.86, 0.52, 0.42], ['hub', 'lion'], (i) => this.to('acorn', c().acorn >= 0 && y() >= 2 ? undefined : 'cv-acorn', (q) => void this.onAcorn(q))(i));
    this.at('acorn', 6, [0.46, 0.5, 0.44], [-0.86, 0.8, 0.42], ['acorn'], (i) => void this.onAcorn(i));
    this.at('tin', 6, [0.2, 0.16, 0.2], [-0.86, 0.68, 0.46], ['acorn'], (i) => { if (i) return void this.onAcorn(i); this.take(() => { c().caps = true; }, 'A tin of small brass caps, as cold as a key. There is writing in the lid.'); }, () => y() === 3 && c().acorn >= 0 && !c().caps, true);
    this.at('pots', 6, [0.72, 0.34, 0.4], [0.79, 0.15, 0.56], ['hub', 'lion'], (i) => { if (i) return this.wrong(i); if (this.view.spot.id !== 'lion') return this.to('lion', undefined)(null); if (y() < 1) this.look('cv-pots'); else this.say(['', 'Two clay pots, a twin pair. The full one has a lid of ice on it.', 'The pot that was full of water has burst. There is a pot of solid ice standing in the pieces. Its twin is perfectly well.', 'One pot in pieces, and one pot without a scratch.'][y()]); });
    this.at('spouth', 6, [0.3, 1.1, 0.34], [0.57, 1.12, 0.2], ['lion'], this.to('spout', 'cv-pipe', (i) => void this.onSpout(i)), undefined, true);
    this.at('pipeh', 6, [0.26, 1.5, 0.24], [0.66, 1.95, 0.12], ['hub'], this.to('spout', 'cv-pipe', (i) => void this.onSpout(i)));
    this.at('spout', 6, [0.3, 0.3, 0.3], [0.45, 0.8, 0.28], ['spout'], (i) => void this.onSpout(i), undefined, true);
    this.at('pipe', 6, [0.24, 1.2, 0.24], [0.66, 1.3, 0.12], ['spout'], (i) => { if (i) void this.onSpout(i); else this.look('cv-pipe'); });
    // up in the roof
    this.put('cageh', [0.4, 0.55, 0.4], CAGE, ['hub'], this.lot('cv-cage'), () => !c().cage);
    this.put('cage', [0.36, 0.5, 0.36], CAGE, ['dome'], (i) => { if (i) return this.wrong(i); if (c().cage) this.say('The birdcage is empty. It looks relieved.'); else void this.openCage(); });
    this.put('chain', [0.24, 1.0, 0.24], [HOOK[0], HOOK[1] + 0.05, HOOK[2]], ['dome'], (i) => { if (i) return this.wrong(i); void this.hook(); }, () => y() === 3 && c().plug >= 0);
    this.put('top', [1.5, 0.7, 1.3], [0, 5.2, -0.1], ['dome'], (i) => { if (i) return this.wrong(i); this.say(c().plug >= 0 ? 'The ice has broken the glass up here, and it is raining in. The weathercock is right above me.' : 'The very top of the roof. All of the glass up here is whole. Above it, the weathercock is creaking.'); });
    // and the rest
    this.put('bar', [0.4, 0.2, 4.6], [-1.72, 0.08, 0.1], ['hub', 'floor'], (i) => { if (i) return this.wrong(i); if (this.view.spot.id !== 'floor') return this.to('floor', 'cv-pole')(null); void this.takeBar(); }, () => y() === 2 && c().pole === -2, true);
    this.put('statueh', [0.55, 1.85, 0.55], [1.14, 0.92, -2.72], ['hub', 'statue'], (i) => { if (i) return this.wrong(i); if (this.view.spot.id !== 'statue') return void this.act(() => this.walk('statue')).then(lady); lady(); }); const lady = () => { this.look('cv-statue', true); this.say(['She has her back to the room and her hands around something. The base says "Patience."', 'She has turned a little. I would not have noticed if I had not been here a year ago, a minute ago.', 'She has turned to the side. There is something small in her hands.', 'She has turned all the way around, and she is holding out a bulb. It is made of stone, and so are the hands around it. It took her seven years.'][y()]); };
    LAMPS.forEach((p, i) => this.put(`lamp${i}`, [0.34, 0.4, 0.34], p, ['hub'], (q) => { if (q) return this.wrong(q); if (y() === 0) this.look('cv-stove'); else this.say(['', 'The lamps have burned down, and nobody has filled them.', 'Four globes of milk glass, all of them cold.', 'Four dark lamps. One of them has a nest in it.'][y()]); }));
    for (const d of YEARS) this.put(`snail${d}`, [0.22, 0.22, 0.14], SNAIL[d], ['hub', 'lock'], (i) => { if (i) return this.wrong(i); if (this.look('cv-snail')) return; this.say(['The snail has just set out.', 'The snail has made about a foot of progress. It has been a year.', 'The snail has drawn in its horns, but it has not turned back.', 'The snail is nearly at the top. I find that I am proud of it.'][y()]); }, () => y() === d, true);
    for (const i of [0, 2, 6]) this.at(`garden${i}`, i, [2.6, 1.5, 0.06], [0, 2.0, -0.12], ['hub'], (q) => { if (q) return this.wrong(q); if (y() === 3) this.look('cv-garden'); else this.say(['The garden at dusk. There is one light in the house. I think that is where I came in.', 'The garden by moonlight. Nobody has swept the path.', 'Snow, and no footprints in it at all.'][y()]); });
    this.at('hall', 4, [1.2, 2.5, 0.3], [0, 1.25, 0.1], ['hub', 'hall'], (i) => { if (i) return this.wrong(i); void this.leave(); });
  }
  private take(f: () => void, line: string, lot?: string) { sfx.pick(); f(); this.changed(); if (!lot || !this.look(lot)) this.say(line); }
  private async leave() {
    if (this.y !== 3) { if (this.view.spot.id !== 'hall') await this.act(() => this.walk('hall')); this.say(this.y === 2 ? 'The handle is frozen fast. And the hall behind it is a year too early for me.' : 'The hall behind this door is years too early. I had better go home by way of tonight.'); return; }
    if (this.view.spot.id !== 'hall') { await this.act(() => this.walk('hall')); this.say('The door back into the house.'); return; }
    await this.act(async () => { sfx.key(); await wait(0.4); sfx.creak(); await this.house.travel('hall'); });
  }

  // ---------------------------------------------------------------- the clock on the rim
  private async tapDial(i: Item | null) {
    const c = this.c;
    if (i && i !== 'windkey') return this.wrong(i);
    if (this.view.spot.id !== 'dial') { await this.act(() => this.walk('dial', i ? undefined : 'cv-clock')); if (!i) return; }
    if (!i) { if (c.wound) this.say(`The hand points to ${['a seed', 'a shoot', 'a snow crystal', 'a flash of lightning'][this.y]}. That is ${['the first winter', 'the second winter', 'the last winter', 'tonight'][this.y]}.`); else this.look('cv-clock'); return; }
    this.ui.select(null);
    if (c.wound) { this.say('It is wound. It will run for another seven years without me.'); return; }
    await this.act(async () => {
      const k = this.winder, r = this.r; r.bed.arbor.add(k); k.visible = true; k.rotation.set(Math.PI / 2, 0, 0); k.scale.setScalar(1.25);
      await tween(0.45, (q) => { k.position.set(0, 0, 0.12 - q * 0.07); }); sfx.gear(); await wait(0.15);
      for (let n = 0; n < 2; n++) { sfx.wind(); await tween(1.1, (q) => { k.rotation.y = -(n + q) * Math.PI * 2; }, ease.io); }
      await tween(0.35, (q) => { k.position.z = 0.05 + q * 0.09; }); k.visible = false; k.rotation.y = 0;
      c.wound = true; this.keep(); sfx.whirr();
      await tween(1.4, (q) => { r.bed.hand.rotation.z = -q * (Math.PI * 1.25 + Math.PI * 2); }, ease.io); r.bed.hand.rotation.z = -Math.PI * 1.25; sfx.notch();
      await this.view.go('hub', { faceTo: new THREE.Vector3(0, 1.4, -2) });
      snd.wake();
      await tween(2.4, (q) => { YEARS.forEach((y) => (r.wake[y] = Math.max(0, Math.min(1, q * 2.4 / 1.1 - y * 0.32)))); r.dress(this.s, 3, 3); }, ease.lin);
      YEARS.forEach((y) => (r.wake[y] = 1)); this.changed();
      this.say('Four doors, and three of them do not lead into the garden anymore.');
    });
    this.teach('Look around, then tap a glass door to go through it.', 7);
  }

  // ---------------------------------------------------------------- the bed
  private onBed(i: Item) {
    const c = this.c, y = this.y, hold = (t: string) => { this.ui.select(null); sfx.soft(); this.say(t); };
    if (i === 'beans') {
      if (y === 2) return hold('The earth is frozen as hard as the rim. I could not bury a bean in it.');
      if (y === 3) return hold('The packet says three winters. I am only staying until morning.');
      return void this.bury(() => { c.sown = y; }, y ? 'Five beans. The packet said three winters, and I count two from here.' : 'Five beans, and nobody watching. The rest is up to them.');
    }
    if (i === 'pole') {
      if (y === 2) return hold('The earth is frozen. The bar rings like a bell and stays out of it.');
      if (y === 3) return hold('It would stand up nicely, seven years too late to be of use to anybody.');
      return void this.act(async () => { this.ui.select(null); snd.iron(); c.pole = y; this.changed(); await wait(0.4); this.say('It stands. It reaches all the way up into the little dome.'); });
    }
    if (i === 'bulb') {
      if (y > 0) return hold(`The tag says four winters. From here there ${y === 3 ? 'is only one' : `are only ${y === 1 ? 'three' : 'two'}`} left.`);
      return void this.bury(() => { c.bulb = 2; }, 'Planted. There was a blank label next to the bed, so I filled it in.');
    }
    if (i === 'ember') {
      if (c.bloom) return hold('Not next to that flower.');
      // buried here and dug up a winter later: it is in this earth and in this pocket
      if (warm(c.ember, y)) return hold('It is in the earth here already. It is also in my hand. I have decided not to let the two of them meet.');
      return void this.act(async () => { this.ui.select(null); snd.dig(); this.setEmber(); await wait(0.7); this.say(y === 3 ? 'The ember is in the earth. It is warm there, and rather late.' : 'The ember is in the earth, and the earth is getting warm. My pocket feels very empty.'); });
    }
    if (i === 'can') return hold('The can is empty.');
    if (i === 'fullcan') {
      if (y === 0) return hold('This bed was watered this morning. The earth is dark with it.');
      if (y === 2) return hold('The water in the can has frozen. Nothing comes out.');
      if (y === 3) return hold('The storm is looking after that.');
      return void this.act(async () => {
        this.ui.select(null); snd.pour(1.4); c.water = false; const hot = warm(c.ember, 1); if (hot) { await wait(0.5); snd.sizzle(); } else c.wet = true;
        this.changed(); await wait(1); this.say(hot ? 'It hissed, and it was gone. The earth around the ember is as dry as before.' : 'The earth drank all of it.');
      });
    }
    this.wrong(i);
  }
  private async bury(f: () => void, line: string) { await this.act(async () => { this.ui.select(null); snd.dig(); await wait(0.35); f(); this.changed(); await wait(0.4); this.say(line); }); }
  private setEmber() { const c = this.c; c.ember = dig(c.ember, this.y); if (warm(c.ember, 1)) c.wet = false; const ran = thaw(this.s); this.changed(); return ran; }
  private async digUp() { await this.act(async () => { snd.dig(); await wait(0.5); const ran = this.setEmber(); sfx.pick(); this.say(ran ? 'I have the ember back, and the key of ice has run down my sleeve. All that is left is the wet mold.' : this.y === 0 ? 'I have the ember back. The earth is cooling already.' : 'I have the ember back. It is as warm as on the day I buried it, which may have been today.'); }); }
  private async tapVine() {
    const c = this.c, y = this.y;
    if (climbable(c.sown, c.pole, y)) return this.climb();
    // what was put here in this same winter can be taken back
    if (c.pole === y && !c.cage) { await this.act(async () => { snd.iron(); c.pole = -1; this.changed(); await wait(0.3); this.say('I have the iron bar back.'); }); return; }
    if (c.sown === y && !c.cage) { await this.act(async () => { snd.dig(); await wait(0.5); c.sown = -1; this.changed(); this.say('I have dug the beans up again. They were just getting comfortable.'); }); return; }
    if (c.pole === y || c.sown === y) { this.say('I have climbed that vine. I would rather not find out what happens if I change my mind here.'); return; }
    this.sayVine();
  }
  private sayVine() {
    const v = vine(this.c.sown, this.c.pole, this.y);
    this.say(v && v.age ? VINE_SAYS(v.age, v.up) : v ? 'The beans are in the earth, five in a ring.' : 'An iron bar, standing in the bed. Nothing is climbing it.');
  }
  private async tapLily() {
    const l = lilyIn(this.c, this.y); if (!l) return;
    if (l === 'mound' && this.c.bulb === 2 && !warm(this.c.ember, 0) && this.s.hall.bracket) { this.say('The bulb is in the earth. The tag says a warm bed, and I have left the ember in the hall.'); return; }
    if (l === 'flower') { if (this.view.spot.id === 'bed') await this.act(() => this.walk('lily')); if (!this.look('cv-lily')) this.say(LILY_SAYS.flower); return; }
    this.say(LILY_SAYS[l]);
  }

  // ---------------------------------------------------------------- the lion's wall
  private onLion(i: Item) {
    const c = this.c, y = this.y;
    if (i === 'fullcan') { this.ui.select(null); this.say('The can is full.'); return; }
    if (i !== 'can') return this.wrong(i);
    this.ui.select(null);
    if (y === 1) { sfx.soft(); this.say('There is ice on the basin, and the faucet only drips. I would be here until spring.'); return; }
    if (y === 2) { sfx.soft(); this.say('All of this is ice.'); return; }
    void this.act(async () => { snd.pour(1.5); await wait(1.2); c.water = true; this.keep(); this.say(y === 0 ? 'The lion has filled the can. I thanked him. It seemed right.' : 'I have filled the can with rain.'); });
  }
  private async onAcorn(i: Item | null) {
    const c = this.c, y = this.y;
    if (this.view.spot.id !== 'acorn') return;
    if (i === 'fullcan') {
      this.ui.select(null);
      if (y === 2) { sfx.soft(); this.say(c.acorn >= 0 ? 'It is full of ice already.' : 'The water in the can has frozen. Nothing comes out.'); return; }
      if (y === 3) { sfx.soft(); this.say(c.acorn >= 0 ? 'It is in two halves. I have watered it enough.' : 'I could fill it. But it is only raining tonight, and nothing would come of it by morning.'); return; }
      if (c.acorn >= 0 && y >= c.acorn) { this.say('It is full to the top.'); return; }
      await this.act(async () => { snd.pour(1.3); await wait(1.1); c.water = false; c.acorn = y; this.changed(); this.say('I have watered the acorn. The note was very clear about that, and so was I.'); });
      return;
    }
    if (i === 'can') { this.ui.select(null); this.say('The can is empty.'); return; }
    if (i) return this.wrong(i);
    if (c.acorn >= 0 && y === 2) { this.say('The ice has split it in two. It is still frozen shut around the middle, and there is a small tin in the ice.'); return; }
    if (c.acorn >= 0 && y === 3) { this.say('The two halves of a stone acorn. The ice has gone, and it did not say goodbye.'); return; }
    if (c.acorn >= 0 && y >= c.acorn) { this.say('The acorn is full of water, right up to the hole.'); return; }
    if (!this.look('cv-acorn') && y === 2) this.say('A stone acorn with snow in the hole at the top.');
  }
  private async onSpout(i: Item | null) {
    const c = this.c, y = this.y, shut = c.plug >= 0 && y >= c.plug;
    if (this.view.spot.id !== 'spout') return;
    if (i === 'putty') {
      this.ui.select(null);
      if (y === 2) { sfx.soft(); this.say('The pipe has run empty and frozen, with a long icicle at the end. The putty will not stick to it.'); return; }
      if (y === 3) { sfx.soft(); this.say('The rain comes out too fast tonight. It pushes the putty straight back into my hand.'); return; }
      await this.act(async () => { snd.squash(); await wait(0.25); c.plug = y; this.changed(); await wait(0.4); this.say('Not a drop comes out now. The roof will have to keep it.'); }); return;
    }
    if (i) return this.wrong(i);
    if (shut && y === c.plug && !c.chain) { await this.act(async () => { snd.squash(); c.plug = -1; this.changed(); await wait(0.3); this.say('I have the putty back. The pipe is dripping again, and sounds pleased.'); }); return; }
    if (shut) { this.say('The putty has turned to stone. Nothing has come out of this pipe since.'); return; }
    if (!this.look('cv-pipe')) this.say(['The end of the rain pipe. It drips into the basin.', 'The end of the rain pipe. It drips into the basin, slowly.', 'The pipe ends in a long icicle. The water got out in time, and froze outside.', 'All the rain from the roof is coming out of this one pipe.'][y]);
  }

  // ---------------------------------------------------------------- up the vine
  private async climb() { await this.act(async () => { this.ui.say(''); if (this.view.spot.id !== 'bed') await this.view.go('bed'); snd.climb(); await this.view.go('dome', { time: 2.2 }); if (!this.c.cage) this.say('An appraiser does not usually have to climb anything. It is a very good view.'); else if (this.c.plug >= 0 && !this.c.chain) this.say('It is raining in up here. A chain is swinging from the weathercock.'); }); }
  private async down() { snd.climb(); await this.view.go('hub', { time: 1.8, faceTo: new THREE.Vector3(0, 1.4, -1) }); }
  back() { if (this.free && this.view.spot.id === 'dome' && !this.ui.selected) { void this.act(() => this.down()); return; } super.back(); }
  /** The almanac isn't among the things carried: until a leaf of it has been tapped once, it says where it is. */
  private leaves() { this.almanac.glow(true); this.teach('The almanac is the four buttons at the top left. Tap one to turn to that winter from where you stand.', 1e6); }
  private async openCage() {
    await this.act(async () => {
      sfx.creak(); await tween(0.8, (k) => { this.r.extras.cageDoor.rotation.y = 1.9 * k; }, ease.out); sfx.flip(); const a = this.r.extras.almanac, p = a.position.clone();
      await tween(0.8, (k) => { a.position.set(p.x - 0.12 * k, p.y + 0.02 * k, p.z + 0.35 * k); a.rotation.y = -0.9 + k * 2.5; }, ease.io); a.position.copy(p); a.rotation.y = -0.9;
      this.c.cage = true; this.changed(); sfx.right(); this.look('cv-almanac');
    });
    this.leaves();
  }
  private async hook() {
    const c = this.c;
    if (c.chain) { this.say('The chain hangs from the weathercock to the pole. I am not going to touch it again.'); return; }
    if (!c.cage) { this.say('I have one hand free, and there is something in that birdcage. One thing at a time.'); return; }
    await this.act(async () => { snd.chain(); await wait(0.35); c.chain = true; this.changed(); this.r.bed.scorch.visible = false; snd.iron(); this.say('Hooked. From the weathercock to the pole, and from the pole to the bed. I should like to be somewhere else now.'); await wait(1.6); await this.down(); await wait(0.4); await this.strike(); });
  }
  /** The lightning comes down the pole, and finds a lily there or not. */
  private async strike() {
    const c = this.c, r = this.r, ready = lilyIn(c, 3) === 'great'; this.ui.say('');
    if (this.view.spot.id !== 'hub') await this.view.go('hub', { faceTo: new THREE.Vector3(0, 1.5, 0) }); else this.view.face(new THREE.Vector3(0, 1.6, 0));
    r.bed.scorch.visible = false; await wait(0.9);
    snd.strike(); const u = r.flare.material.uniforms.power, base = LOOKS[3].exposure;
    r.spark.position.set(0, 1.7, 0.35); r.spark.color.set(0xbfe0ff);
    await tween(1.1, (k) => { const f = (1 - k) ** 2 * (0.6 + 0.4 * Math.sin(k * 60)); LIGHTNING.value = f * 1.6; this.e.exposure = base * (1 + f * 2.2); r.spark.intensity = 60 * f; u.value = 3 * f; r.flare.position.y = 4.6 - Math.min(1, k * 6) * 4; }, ease.lin);
    LIGHTNING.value = 0; this.e.exposure = base; r.spark.intensity = 0; u.value = 0; r.bed.scorch.visible = true;
    if (!ready) {
      const l = lilyIn(c, 3); await wait(0.5);
      this.say(!l ? 'That was a great deal of lightning for an empty bed.' : 'That was a great deal of lightning, and nothing here was ready for it. The chain is still hooked. The storm will come back.'); return;
    }
    await wait(0.6); await this.view.go('lily', { time: 1.6 }); await wait(0.3);
    // seven years, and then it takes about six seconds
    c.bloom = true; thaw(this.s); this.keep(); snd.bloom(); r.lily.show('flower'); r.lily.open(0); r.spark.position.set(LILY[0], 1.7, LILY[2] + 0.35); r.spark.color.set(0xe4f0b0);
    await tween(6, (k) => { r.lily.open(k); r.spark.intensity = 2.6 * Math.sin(k * Math.PI * 0.5); r.sun.shadow.needsUpdate = true; }, ease.io);
    this.changed(); r.spark.position.set(LILY[0], 1.7, LILY[2] + 0.35); r.spark.color.set(0xe4f0b0); r.spark.intensity = 2.6; void tween(3, (k) => { r.spark.intensity = 2.6 * (1 - k); }, ease.io);
    this.look('cv-lily'); await wait(1.2); await this.view.go('heart', { time: 1.8 });
  }
  private async takePane() {
    await this.act(async () => {
      if (this.view.spot.id !== 'heart') await this.view.go('heart');
      sfx.pick(); const p = this.r.lily.pane, z = p.position.clone(); await tween(0.7, (k) => { p.position.set(z.x, z.y + 0.12 * k, z.z + 0.2 * k); }, ease.out); p.position.copy(z);
      this.c.pane = true; this.changed(); sfx.great(); this.say('A round pane of green glass, warm from the flower. There is a window in the hall that has been waiting for it.');
      if (inHand(this.c.ember) || this.c.bloom) this.s.has = carried(this.s);
    });
  }
  private async takeBar() { await this.act(async () => { snd.iron(); this.c.pole = -1; this.changed(); await wait(0.3); this.say('An iron bar, about fourteen feet long. I have it. Do not ask me how.'); }); }

  // ---------------------------------------------------------------- the Patient Lock
  private tapBud(y: Year, x: number, i: Item | null) {
    const c = this.c; if (i && i !== 'budcaps') return this.wrong(i);
    const b = grow(c.tree)[y].find((q) => q.x === x)!;
    if (!c.caps) { this.say(b.fat ? 'A fat red bud, as round as a cherry.' : 'A thin green bud, pointing straight up.'); return; }
    if (c.lock) { this.ui.select(null); this.say('The lock has opened. I am not going to give it a reason to change its mind.'); return; }
    if (!i && !this.s.said.includes('cv-capped')) { this.say(b.fat ? 'A fat red bud. One of the caps from the tin would fit over it.' : 'A thin green bud. One of the caps from the tin would fit over it.'); return; }
    if (this.once('cv-capped')) this.teach('Tap a bud to put a cap on it or to take it off again.', 7);
    if (i) this.ui.select(null);
    c.tree[y] = b.capped ? c.tree[y].filter((q) => q !== x) : [...c.tree[y], x].sort((p, q) => p - q);
    // caps on buds that never grew are back in the tin
    grow(c.tree).slice(0, 3).forEach((l, n) => (c.tree[n] = c.tree[n].filter((q) => l.some((d) => d.x === q))));
    snd.cap(!b.capped); this.pressed = -1; this.changed();
  }
  /** Tonight the tree has reached the plates: what do they feel? */
  private async tryLock() {
    const c = this.c; if (this.y !== 3 || this.view.spot.id !== 'lock' || c.lock) return;
    const f = feel(c.tree), n = f.right.filter(Boolean).length, key = n * 10 + f.stray;
    if (unlocks(c.tree)) {
      await this.act(async () => { snd.bolts(4); await wait(0.9); sfx.bolt(); c.lock = true; this.keep(); this.r.lock.niche.visible = true; await wait(0.2); sfx.creak(); await tween(1.3, (k) => { this.r.lock.leaf.rotation.y = -1.9 * k; }, ease.io); this.changed(); sfx.right(); this.say('The Patient Lock has opened. There is something lying behind it.'); await wait(0.8); await this.view.go('niche'); });
      return;
    }
    if (key === this.pressed) return;
    this.pressed = key; if (n) snd.bolts(n);
    if (this.s.lots.includes('cv-lock') && (c.caps || n)) this.say(`${['None', 'One', 'Two', 'Three', 'All four'][n]} of the four brass plates ${n < 2 ? (n ? 'is' : 'are') : 'are'} lit.${f.stray ? ` ${['', 'One branch', 'Two branches', 'Three branches', 'Four branches', 'Five branches', 'Six branches', 'Seven branches', 'Eight branches'][f.stray]} ${f.stray > 1 ? 'have' : 'has'} grown where nothing is wanted.` : ''}`);
  }
  private async takeBulb() { await this.act(async () => { sfx.pick(); this.c.bulb = 1; this.changed(); this.say('A lily bulb with a tag on it. The tag is in her handwriting.'); }); }
}
