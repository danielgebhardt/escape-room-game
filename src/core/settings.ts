/** Choices that belong to the player, not to a game. */
import { SETTINGS_KEY } from '../name.ts';

export interface Settings { sound: number; music: number; quality: 'auto' | 'low' | 'medium' | 'high'; text: 'normal' | 'large'; bright: number;
  /** a lighter picture, drawn less often */
  saver: boolean;
  /** how many steps coarser the automatic picture had to be drawn on this device */
  step: number;
  /** this device once ran out of memory: the automatic picture stays light */
  light: boolean }
export const settings: Settings = { sound: 8, music: 6, quality: 'auto', text: 'normal', bright: 3, saver: false, step: 0, light: false };
try {
  const r = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<Settings>;
  if (typeof r.sound === 'number') settings.sound = Math.max(0, Math.min(10, r.sound));
  if (typeof r.music === 'number') settings.music = Math.max(0, Math.min(10, r.music));
  if (r.quality && ['auto', 'low', 'medium', 'high'].includes(r.quality)) settings.quality = r.quality;
  if (typeof r.bright === 'number' && r.bright >= 1 && r.bright <= 5) settings.bright = Math.round(r.bright);
  if (r.saver === true) settings.saver = true;
  if (typeof r.step === 'number') settings.step = Math.max(0, Math.min(6, Math.round(r.step)));
  if (r.light === true) settings.light = true;
  if (r.text === 'large') settings.text = 'large';
} catch { /* the defaults do */ }
/** How much lighter or darker the picture is than it was painted. */
export const brightness = () => 1.28 ** (settings.bright - 3);
export function keepSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* then they last until the page closes */ } }
