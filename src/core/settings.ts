/** Choices that belong to the player, not to a game. */
import { SETTINGS_KEY } from '../name.ts';

export interface Settings { sound: number; music: number; quality: 'auto' | 'low' | 'medium' | 'high'; text: 'normal' | 'large' }
export const settings: Settings = { sound: 8, music: 6, quality: 'auto', text: 'normal' };
try {
  const r = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<Settings>;
  if (typeof r.sound === 'number') settings.sound = Math.max(0, Math.min(10, r.sound));
  if (typeof r.music === 'number') settings.music = Math.max(0, Math.min(10, r.music));
  if (r.quality && ['auto', 'low', 'medium', 'high'].includes(r.quality)) settings.quality = r.quality;
  if (r.text === 'large') settings.text = 'large';
} catch { /* the defaults do */ }
export function keepSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* then they last until the page closes */ } }
