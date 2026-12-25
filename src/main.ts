/** Opens the house: builds the room, shows the title, runs the frames. */
import * as THREE from 'three';
import { endLoops } from './core/audio.ts';
import { Engine, TIERS, type Quality } from './core/engine.ts';
import { goingOn, onLost, strained } from './core/lost.ts';
import { brightness, settings } from './core/settings.ts';
import { runTweens, wait } from './core/tween.ts';
import type { House, Place } from './game/place.ts';
import { discard } from './gfx/discard.ts';
import { makeMats } from './gfx/mats.ts';
import { ROOMS } from './places/index.ts';
import type { PlaceId } from './story/book.ts';
import { fresh, read, write, type State } from './story/state.ts';
import { el, UI } from './ui/ui.ts';

const ui = new UI();
const bar = el('i'), load = el('div', { id: 'load' }, el('div', { text: 'Finding the right key' }), bar);
document.body.append(load);
/** shows how far along the building is, and lets the page breathe */
const step = async (k: number) => { bar.style.setProperty('--k', String(k)); await new Promise((r) => (document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0)))); };

function pick(): Quality { if (settings.quality !== 'auto') return settings.quality; return strained() || (navigator.hardwareConcurrency ?? 8) < 4 ? 'low' : 'medium'; }

async function start() {
  await step(0.03);
  await Promise.all(['24px "IM Fell English"', 'italic 24px "IM Fell English"', '24px "Special Elite"'].map((f) => document.fonts.load(f)));
  const quality = pick(), e = new Engine(document.getElementById('app')!, quality);
  let place: Place | null = null, lost = false;
  onLost(e.renderer.domElement, () => {
    lost = true; load.classList.remove('gone');
    const on = !!place && place.playing; if (on) write(place!.s);
    return on;
  }, (again) => { load.replaceChildren(el('div', { text: 'The picture was lost. Your game is kept.' }), el('div', { text: 'Tap to go on.' })); load.onclick = again; });
  await step(0.08);
  const mats = makeMats(e.renderer, TIERS[quality].tex);
  await step(0.15);
  let roam = false, fadeTo = 1, last = performance.now(), spare = 0, slow = 0, seen = 0;
  const house: House = {
    e, m: mats, ui,
    travel: async (to) => { const from = place!.id, s = place!.s; await dark(); await enter(to, s); place!.begin(s, from); fadeTo = 1; },
    quit: () => { place!.pause(); void place!.view.go('hub').then(title); },
    restart: () => void anew(),
  };
  /** builds a room in place of the one there is, and puts it as `s` says */
  const enter = async (id: PlaceId, s: State) => {
    if (place) { const old = place; place = null; old.end(); endLoops(); discard(e.scene, mats); load.classList.remove('gone'); await step(0.1); }
    e.scene = new THREE.Scene(); e.scene.background = new THREE.Color(0x000000); e.exposure = 1; e.bloom = 0.5; e.flash = 0;
    const p = await (await ROOMS[id]()).open(house, step);
    s.at = id; p.set(s); p.view.resize();
    place = p;
    await step(0.96); frame(0.016, true); await step(1);
    load.classList.add('gone');
  };
  /** everything from the very beginning */
  const anew = async () => { await dark(); const s = fresh(); if (place!.id !== 'receiving') await enter('receiving', s); place!.begin(s, 'new'); fadeTo = 1; };
  const kept = () => { const s = read(); return s && (s.pocket || s.time > 30) ? s : null; };
  const title = () => {
    const at = kept(), mins = at ? Math.max(1, Math.round(at.time / 60)) : 0;
    roam = true;
    ui.title({
      going: at ? `${mins} minute${mins === 1 ? '' : 's'} in` : null,
      begin: () => { roam = false; void anew(); },
      resume: () => { roam = false; void dark().then(async () => { if (place!.id !== at!.at) await enter(at!.at, at!); place!.begin(at!, null); fadeTo = 1; }); },
    });
  };
  /** closes the eyes */
  const dark = async () => { fadeTo = 0; await wait(0.45); e.fade = 0; };

  const hook = { get game() { return place!; }, engine: e, ui, house, enter, speed: 1, manual: false, still: () => { roam = false; }, frame: (dt: number, draw = true) => { const b = frame(dt, draw); if (!draw) e.scene.updateMatrixWorld(); return b; } };
  (window as unknown as { __nov: typeof hook }).__nov = hook;
  /** one moment of the game; says whether anything moved */
  function frame(dt: number, draw: boolean): boolean {
    runTweens(dt);
    if (!place) return false;
    if (roam) place.view.look(-dt * 9, 0);
    const busy = place.tick(dt);
    e.fade += (fadeTo - e.fade) * Math.min(1, dt * 7);
    e.bright = brightness();
    if (draw) e.render(dt);
    return busy || Math.abs(e.fade - fadeTo) > 0.01;
  }
  function loop(now: number) {
    requestAnimationFrame(loop);
    if (hook.manual || lost) { last = now; return; }
    // sixty pictures a second while something moves, thirty while only the rain does
    const gap = now - last, least = busy ? 14 : 30;
    if (gap < least) return;
    last = now;
    const dt = Math.min(gap / 1000, 0.1) * hook.speed;
    busy = frame(dt, true) || Date.now() - touched < 400;
    if (settings.quality === 'auto' && busy && !document.hidden) tune(gap);
  }
  /** Draws a little coarser when pictures come too slowly. */
  function tune(gap: number) {
    if (gap > 200) return;
    seen++; spare += gap;
    if (seen < 45) return;
    const mean = spare / seen; seen = 0; spare = 0;
    slow = mean > 27 ? slow + 1 : 0;
    if (slow < 2) return;
    slow = 0;
    if (e.scale > 0.75) { e.scale *= 0.86; e.resize(); } else if (e.tier.dof) e.tier.dof = 0; else if (e.tier.ao) e.tier.ao = false; else if (e.scale > 0.55) { e.scale *= 0.86; e.resize(); }
  }
  let busy = true, touched = 0;
  for (const t of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(t, () => { touched = Date.now(); }, { passive: true, capture: true });
  addEventListener('resize', () => { e.resize(); place?.view.resize(); });
  const saved = kept() ?? fresh();
  await enter(saved.at, saved);
  if (goingOn() && kept()) { e.fade = 0; place!.begin(saved, null); } else title();
  requestAnimationFrame(loop);
}
start().catch((err: unknown) => {
  console.error(err);
  load.replaceChildren(el('div', { text: 'The house will not open on this device. It needs a browser with 3D graphics (WebGL 2).' }), el('div', { text: String(err instanceof Error ? err.message : err).slice(0, 160) }));
});
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
