/** What the game has to know about the device it runs on. */
import { ALIVE_KEY } from '../name.ts';
import type { Quality } from './engine.ts';

export interface Device { ua: string; /** fingers it can feel at once */ fingers: number; cores?: number }
const mine = (): Device => ({ ua: navigator.userAgent, fingers: navigator.maxTouchPoints ?? 0, cores: navigator.hardwareConcurrency });

/** An iPhone or an iPad; an iPad says it is a Mac, but no Mac has a touch screen. */
export const isApple = (d = mine()) => /iPhone|iPad|iPod/.test(d.ua) || (/Macintosh/.test(d.ua) && d.fingers > 1);
/** How finely the picture is drawn at first. Safari on every iPhone and iPad says it has two cores, whatever is really in there, so there the number means nothing. */
export const firstPicture = (tooMuch: boolean, d = mine()): Quality => (tooMuch || (!isApple(d) && (d.cores ?? 8) < 4) ? 'low' : 'medium');

/**
 * A phone that runs out of memory ends the page without a word, and loads it again. A page that is closed, left or hidden says so first,
 * so one that was in sight until a moment ago was ended like that. Only asked where there is no mouse: a computer copies this note along with a tab.
 */
export function watchEnd(d = mine()): boolean {
  if (!d.fingers || (typeof matchMedia === 'function' && matchMedia('(any-hover: hover)').matches)) return false;
  const set = (on: boolean) => { try { if (on) sessionStorage.setItem(ALIVE_KEY, String(Date.now())); else sessionStorage.removeItem(ALIVE_KEY); } catch { /* then nobody will know */ } };
  let ended = false; try { ended = Date.now() - Number(sessionStorage.getItem(ALIVE_KEY) ?? 0) < 60_000; } catch { /* nothing was kept */ }
  set(!document.hidden); setInterval(() => { if (!document.hidden) set(true); }, 15_000);
  document.addEventListener('visibilitychange', () => set(!document.hidden));
  addEventListener('pagehide', () => set(false)); addEventListener('pageshow', () => set(!document.hidden));
  return ended;
}

/** Asks the browser not to clear the game away when it tidies up. Firefox would put the question to the player, who has no reason to be asked. */
export function holdOn() { if (!/Firefox/.test(navigator.userAgent)) void navigator.storage?.persist?.().catch(() => {}); }

/** The last thing used was a mouse, so "tap" is the wrong word. */
let mouse = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
if (typeof addEventListener === 'function') addEventListener('pointerdown', (e) => { mouse = e.pointerType === 'mouse'; }, true);
/** Words that tell the player what to do, for whoever has a mouse. */
export const forHand = (text: string, m = mouse) => (m ? text.replace(/\b([Tt])ap(s|ped|ping)?\b/g, (_, t: string, end = '') => (t === 'T' ? 'Click' : 'click') + ({ ped: 'ed', ping: 'ing' }[end as string] ?? end)) : text);
