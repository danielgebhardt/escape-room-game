/** Opens the house: builds the room, shows the title, runs the frames. */
import * as THREE from 'three';
import { endLoops } from './core/audio.ts';
import { firstPicture, forHand, holdOn, watchEnd } from './core/device.ts';
import { Engine, TIERS, type Quality } from './core/engine.ts';
import { handleBack } from './core/back.ts';
import { goingOn, goOn, goOnToRoom, onLost, strained } from './core/lost.ts';
import { brightness, keepSettings, settings } from './core/settings.ts';
import { moving, runTweens, wait } from './core/tween.ts';
import type { House, Place } from './game/place.ts';
import { discard } from './gfx/discard.ts';
import { makeMats } from './gfx/mats.ts';
import { ROOMS } from './places/index.ts';
import type { PlaceId } from './story/book.ts';
import { before, bringBack, damaged, fresh, read, repair, setAside, write, YOUNG, type State } from './story/state.ts';
import { el, UI } from './ui/ui.ts';

const ui = new UI();
const bar = el('i'), load = el('div', { id: 'load' }, el('div', { text: 'Finding the right key' }), bar);
document.body.append(load);
/** shows how far along the building is, and lets the page breathe */
const step = async (k: number) => { bar.style.setProperty('--k', String(k)); await new Promise((r) => (document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0)))); };

function pick(): Quality { if (settings.quality !== 'auto') return settings.quality; return firstPicture(strained() || settings.light); }

async function start() {
  if (watchEnd() && !settings.light) { settings.light = true; keepSettings(); }
  await step(0.03);
  await Promise.all(['24px "IM Fell English"', 'italic 24px "IM Fell English"', '24px "Special Elite"'].map((f) => document.fonts.load(f)));
  const quality = pick(), e = new Engine(document.getElementById('app')!, quality);
  let place: Place | null = null, lost = false;
  onLost(e.renderer.domElement, () => {
    lost = true; load.classList.remove('gone');
    const on = !!place && place.playing; if (on) write(place!.s);
    return on;
  }, (again) => { load.replaceChildren(el('div', { text: 'The picture was lost. Your game is kept.' }), el('div', { text: forHand('Tap to go on.') })); load.onclick = again; });
  await step(0.08);
  const mats = makeMats(e.renderer, TIERS[quality].tex);
  await step(0.15);
  let roam = false, fadeTo = 1, last = performance.now(), spare = 0, slow = 0, seen = 0, quick = 0, floor = 0, trying = false, onWay = false, saving = settings.saver, under = 0, gaps = 0;
  const house: House = {
    e, m: mats, ui,
    travel: async (to) => { if (!place?.playing) return; const from = place.id, s = place.s; place.depart(); onWay = true; try { await dark(); if (!(await enter(to, s))) return; place!.begin(s, from); fadeTo = 1; } catch (err) { failed(err); } finally { onWay = false; } },
    quit: (again) => { if (!place) return; place.pause(); if (again) { location.reload(); return; } fadeTo = 1; void place.view.go('hub').then(() => title()); },
    restart: () => { if (!place) return; place.pause(); void anew(); },
  };
  /** builds a room in place of the one there is, and puts it as `s` says */
  const enter = async (id: PlaceId, s: State): Promise<boolean> => {
    let room: Awaited<ReturnType<(typeof ROOMS)[PlaceId]>>;
    try { room = await ROOMS[id](); } catch (err) {
      // the game was updated while this page was open: only a new page knows where the room is now
      if (place) { place.end(); write({ ...s, at: id }); }
      if (goOnToRoom()) { load.classList.remove('gone'); location.reload(); return false; }
      throw err;
    }
    if (place) { const old = place; place = null; old.end(); endLoops(); discard(e.scene, mats); load.classList.remove('gone'); await step(0.1); }
    e.scene = new THREE.Scene(); e.scene.background = new THREE.Color(0x000000); e.exposure = 1; e.bloom = 0.5; e.flash = 0;
    const p = await room.open(house, step);
    s.at = id; p.set(s); p.view.resize();
    place = p;
    await step(0.96); frame(0.016, true); await step(1);
    load.classList.add('gone');
    return true;
  };
  /** everything from the very beginning */
  const anew = async () => { holdOn(); const old = kept(); if (old && !setAside(old) && read()) { void place!.view.go('hub'); title(FULL); return; } await dark(); const s = fresh(); if ((place!.id !== 'receiving' || place!.broken) && !(await enter('receiving', s))) return; place!.begin(s, 'new'); arm(); fadeTo = 1; };
  /** the kept game, once its first letter has been read; what is played now, if the browser had no room to keep that */
  const kept = () => { const s = place && !ui.keeps ? repair(JSON.parse(JSON.stringify(place.s))) : read(); return s && (s.pocket || s.time > 30 || s.lots.includes('letter')) ? s : null; };
  const title = (note?: string) => {
    const bad = damaged(), at = kept(), old = !at || at.time < YOUNG ? before() : null;
    const going = (s: State) => { const m = Math.max(1, Math.round(s.time / 60)); return `${m} minute${m === 1 ? '' : 's'} in`; };
    const resume = (s: State) => { holdOn(); roam = false; void dark().then(async () => { if ((place!.id !== s.at || place!.broken) && !(await enter(s.at, s))) return; place!.begin(s, null); arm(); fadeTo = 1; }).catch(failed); };
    roam = true;
    ui.title({
      going: at ? going(at) : null,
      begin: () => { roam = false; void anew().catch(failed); },
      // another window may have gone on with it since
      resume: () => resume(kept() ?? at!),
      before: old && { going: going(old), back: () => { const s = bringBack(kept()); if (s) resume(s); else title(FULL); } },
      note: note ?? (bad === 'copied' ? 'The game that was kept here can\'t be read. A copy of it has been put aside.' : bad ? 'The game that was kept here can\'t be read, and there was no room to put a copy of it aside. A new game will take its place.' : undefined),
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
    if ((innerWidth !== wide || innerHeight !== tall) && (window.visualViewport?.scale ?? 1) < 1.01) sized();
    // sixty pictures a second while something moves, thirty while only the rain does
    // (with the battery saver, thirty and fifteen); the title screen only turns slowly
    const gap = now - last, least = settings.saver ? (busy ? 30 : 62) : busy && !roam ? 14 : 30;
    if (gap < least) return;
    last = now;
    if (settings.saver !== saving) { saving = settings.saver; coarse(settings.step); }
    // behind a sheet the last picture stays as it is
    under = ui.covered ? under + gap : 0;
    const dt = Math.min(gap / 1000, 0.1) * hook.speed;
    busy = frame(dt, under < 1500 || moving()) || Date.now() - touched < 400;
    if (settings.quality === 'auto' && busy && !roam && !under && !settings.saver && !document.hidden) tune(gap);
  }
  /** The automatic picture, `n` steps coarser than this device's tier: fewer pixels, then no lens blur, then no soft shadows, then fewer pixels still. */
  function coarse(n: number) {
    const t = TIERS[quality]; if (settings.quality !== 'auto') n = 0;
    e.scale = [1, 0.86, 0.74, 0.74, 0.74, 0.64, 0.55][n] * (settings.saver ? 0.8 : 1); e.tier.dof = n > 2 || settings.saver ? 0 : t.dof; e.tier.ao = n < 4 && t.ao; e.resize();
  }
  /** Draws a step coarser when pictures come too slowly, remembers it for the next time, and tries a finer one after a minute of quick ones. */
  function tune(gap: number) {
    // one long gap is the page coming back, or a room being built; a row of them is a device that can't keep up
    if (gap > 200 && ++gaps < 4) return;
    if (gap <= 200) gaps = 0;
    seen++; spare += Math.min(gap, 1000);
    if (seen < 45 && spare < 4000) return;
    const mean = spare / seen, n = settings.step; quick = mean < 18 ? quick + spare : 0; slow = mean > 27 ? slow + 1 : 0; seen = 0; spare = 0;
    if (slow > 1 && n < 6) { slow = 0; floor = trying ? n + 1 : floor; trying = false; settings.step = n + 1; } else if (quick > 60e3 && n > floor) { quick = 0; trying = true; settings.step = n - 1; } else { if (quick > 20e3) trying = false; return; }
    coarse(settings.step); keepSettings();
  }
  let busy = true, touched = 0, wide = innerWidth, tall = innerHeight;
  /** an iPhone that is turned says so before it knows its new size, so the size is also looked at with every picture */
  function sized() { wide = innerWidth; tall = innerHeight; e.resize(); place?.view.resize(); under = 0; }
  for (const t of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(t, () => { touched = Date.now(); }, { passive: true, capture: true });
  addEventListener('resize', () => sized());
  document.addEventListener('visibilitychange', () => { under = 0; });
  const arm = handleBack(() => onWay || (!!place && (place.playing || ui.covered)), () => { if (onWay) return; if (place?.playing) place.phoneBack(); else ui.goBack(); });
  if (settings.step || settings.saver) coarse(settings.step);
  const saved = kept() ?? fresh();
  await enter(saved.at, saved);
  // another window may have gone on with the game while the room was being built
  const now = goingOn() ? kept() : null;
  if (now && now.at !== place!.id && !(await enter(now.at, now))) return;
  if (now) { e.fade = 0; place!.begin(now, null); } else title();
  requestAnimationFrame(loop);
}
/** what the title screen says when a game can't be put aside for another */
const FULL = 'There is no room left in this browser to put your game aside, so nothing was changed. You can go on with it.';
/** Something kept the house from opening: say what it was, as far as that is known, and offer another try. */
function failed(err: unknown) {
  console.error(err);
  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  load.classList.remove('gone');
  load.replaceChildren(el('div', { text: gl ? 'The house did not open. The connection may have been lost. Your game is kept.' : 'The house will not open on this device. It needs a browser with 3D graphics (WebGL 2).' }), el('div', { text: String(err instanceof Error ? err.message : err).slice(0, 160) }));
  if (gl) load.append(el('button', { class: 'wide', text: 'Try again', click: () => { goOn(); location.reload(); } }));
}
start().catch(failed);
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
