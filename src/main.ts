/** Opens the house: builds the room, shows the title, runs the frames. */
import { runTweens } from './core/tween.ts';
import { Engine, TIERS, type Quality } from './core/engine.ts';
import { brightness, settings } from './core/settings.ts';
import { Game } from './game/game.ts';
import { makeMats } from './gfx/mats.ts';
import { START } from './puzzles/painting.ts';
import { buildScene } from './room/build.ts';
import { Picture } from './room/picture.ts';
import { fresh, read, type State } from './story/state.ts';
import { el, UI } from './ui/ui.ts';

const ui = new UI();
const bar = el('i'), load = el('div', { id: 'load' }, el('div', { text: 'Finding the right key' }), bar);
document.body.append(load);
/** shows how far along the building is, and lets the page breathe */
const step = async (k: number) => { bar.style.setProperty('--k', String(k)); await new Promise((r) => (document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0)))); };

function pick(): Quality { if (settings.quality !== 'auto') return settings.quality; return (navigator.hardwareConcurrency ?? 8) < 4 ? 'low' : 'medium'; }

async function start() {
  await step(0.03);
  await Promise.all(['24px "IM Fell English"', 'italic 24px "IM Fell English"', '24px "Special Elite"'].map((f) => document.fonts.load(f)));
  const quality = pick(), e = new Engine(document.getElementById('app')!, quality);
  await step(0.08);
  const mats = makeMats(e.renderer, TIERS[quality].tex);
  await step(0.15);
  const room = await buildScene(e, mats, step);
  const pic = new Picture(e, mats, room);
  const g = new Game(e, mats, room, pic, ui);
  await step(0.88);
  pic.paint((t) => { const c = room.console; c.minute.rotation.z = -((t.clock % 60) / 60) * Math.PI * 2; c.hour.rotation.z = -(t.clock / 720) * Math.PI * 2; c.orb.rotation.y = (t.globe * Math.PI) / 180; c.bust.rotation.y = (t.bust * Math.PI) / 180; t.candles.forEach((v, i) => (c.flames[i].on = v ? 1 : 0)); }, () => {});
  void START;
  const saved = read();
  g.set(saved ?? fresh());
  room.reflect();
  g.icons();
  await step(0.96);

  const title = () => {
    const s = read(), at = s && (s.pocket || s.time > 30) ? s : null;
    const mins = at ? Math.max(1, Math.round(at.time / 60)) : 0;
    roam = true;
    ui.title({
      going: at ? `${mins} minute${mins === 1 ? '' : 's'} in` : null,
      begin: () => { roam = false; void dip(() => g.begin(fresh(), true)); },
      resume: () => { roam = false; void dip(() => g.begin(at as State, false)); },
    });
  };
  /** a blink of black between the title and the game */
  const dip = async (f: () => void) => { for (let i = 0; i <= 12; i++) { fadeTo = 1 - i / 12; await new Promise((r) => setTimeout(r, 16)); } f(); fadeTo = 1; };
  g.onQuit = () => { g.pause(); void g.view.go('hub').then(title); };
  g.onEnd = () => ui.ending({ ...g.stats(), stay: () => {}, again: () => g.restart() });

  let roam = false, fadeTo = 1, last = performance.now(), spare = 0, slow = 0, seen = 0;
  const hook = { game: g, engine: e, ui, room, speed: 1, manual: false, still: () => { roam = false; }, frame: (dt: number, draw = true) => { const b = frame(dt, draw); if (!draw) e.scene.updateMatrixWorld(); return b; } };
  (window as unknown as { __nov: typeof hook }).__nov = hook;
  /** one moment of the game; says whether anything moved */
  function frame(dt: number, draw: boolean): boolean {
    runTweens(dt);
    if (roam) { g.view.look(-dt * 9, 0); }
    const busy = g.tick(dt);
    e.fade += (fadeTo - e.fade) * Math.min(1, dt * 7);
    e.bright = brightness();
    if (draw) e.render(dt);
    return busy || Math.abs(e.fade - fadeTo) > 0.01;
  }
  function loop(now: number) {
    requestAnimationFrame(loop);
    if (hook.manual) { last = now; return; }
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
  addEventListener('resize', () => { e.resize(); g.view.resize(); });
  frame(0.016, true);
  await step(1);
  title();
  load.classList.add('gone'); setTimeout(() => load.remove(), 900);
  requestAnimationFrame(loop);
}
start().catch((err: unknown) => {
  console.error(err);
  load.replaceChildren(el('div', { text: 'The house will not open on this device. It needs a browser with 3D graphics (WebGL 2).' }), el('div', { text: String(err instanceof Error ? err.message : err).slice(0, 160) }));
});
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
