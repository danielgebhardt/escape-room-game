/** What the butler says when asked. Three hints a step: a nudge, a push, and the plain answer. He never speaks first. */
import type { PlaceId, Step } from './book.ts';
import { BOOKS } from './books.ts';
import type { State } from './state.ts';

/** The step he talks about: the next one of what the player was last busy with, if it can be done already, or else the first one that is open. */
export function step(s: State, at: PlaceId): Step | null {
  const l = BOOKS[at].steps.filter((x) => x.open(s)), own = s.mind ? l.find((x) => x.about === s.mind) : undefined;
  return own && (own.can?.(s) ?? true) ? own : (l[0] ?? null);
}
/** Remembers what the player is busy with, going by where they stand. */
export function heed(s: State, at: PlaceId, spot: string) { s.mind = BOOKS[at].minds?.(spot, s) ?? s.mind; }
/** The next hint, or the last one again; without an id once the room has nothing left to do. */
export function hint(s: State, at: PlaceId): { id: string | null; line: string; n: number; more: boolean } {
  const st = step(s, at);
  if (!st) { const b = BOOKS[at], next = b.next?.(s); return { id: null, line: next ? `${b.done} ${next}` : b.done, n: 0, more: false }; }
  const n = Math.min(s.hints[st.id] ?? 0, 2);
  return { id: st.id, line: (n === 2 && st.last?.(s)) || st.lines[n], n, more: n < 2 };
}
export const GREET = ['Welcome ba— Welcome. You may ask me about whatever has you stuck. I will start gently.', 'You rang?', 'I am still here. I am always still here.', 'Yes? I was only haunting the pantry.', 'At your service, within reason.'];
