/**
 * A phone may throw away everything on the graphics card while the game is in the background. Three.js sends models and drawn pictures there again,
 * but not what was painted on the card itself (wood, wallpaper, brass, reflections, the pictures of things carried), which would stay black.
 * So the page loads itself again and goes straight on with the game.
 */
import { AGAIN_KEY } from '../name.ts';

interface Again { play: boolean; at: number[]; /** when the page last loaded itself again because a room was missing */ room?: number }
const RECENT = 120e3;
const read = (): Again => { try { const a = JSON.parse(sessionStorage.getItem(AGAIN_KEY) ?? 'null') as Again | null; if (a && Array.isArray(a.at)) return { play: a.play === true, at: a.at.filter((t) => typeof t === 'number' && Date.now() - t < RECENT), room: Number(a.room) || 0 }; } catch { /* nothing was kept */ } return { play: false, at: [] }; };
const write = (a: Again) => { try { sessionStorage.setItem(AGAIN_KEY, JSON.stringify(a)); return true; } catch { return false; } };

/** Whether the page was loaded again in the middle of a game; true only once. */
export function goingOn(): boolean { const a = read(); if (a.play) write({ ...a, play: false }); return a.play; }
/** The page is about to load itself again, and is to go straight on with the game. */
export const goOn = () => write({ ...read(), play: true });
/** The same, because a room could not be fetched: after an update its file has another name, which only a new page knows. False if that has just been tried. */
export function goOnToRoom(): boolean { const a = read(); return Date.now() - (a.room ?? 0) > 30e3 && write({ ...a, play: true, room: Date.now() }); }
/** The card was lost twice in the last two minutes with somebody looking on: it has too much to do. */
export const strained = () => read().at.length > 1;

/** `gone` is called at once: hide the picture, keep the game, and say whether one was being played. `ask` = wait for a tap before trying again. */
export function onLost(canvas: HTMLCanvasElement, gone: () => boolean, ask: (again: () => void) => void) {
  let lost = false, sent = false, back = -1e9;
  document.addEventListener('visibilitychange', () => { back = performance.now(); });
  const load = () => { if (!sent) { sent = true; location.reload(); } };
  /** as soon as somebody is looking: a hidden page may lose the card once more */
  const seen = () => { if (document.hidden) document.addEventListener('visibilitychange', seen, { once: true }); else load(); };
  canvas.addEventListener('webglcontextlost', () => {
    if (lost) return; lost = true;
    // lost in the background is nothing unusual, and doesn't count; the page may only hear of it once it is seen again
    const away = document.hidden || performance.now() - back < 4000;
    const a = read(), kept = write({ play: gone(), at: away ? a.at : [...a.at, Date.now()] });
    if (a.at.length >= 3 || !kept) { ask(load); return; }
    canvas.addEventListener('webglcontextrestored', seen, { once: true });
    // some browsers never give it back to this page
    const wait = () => setTimeout(() => { if (document.hidden) document.addEventListener('visibilitychange', wait, { once: true }); else load(); }, 1500);
    wait();
  });
}
