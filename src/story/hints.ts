/** What the butler says when asked. Three hints a step: a nudge, a push, and the plain answer. He never speaks first. */
import type { PlaceId, Step } from './book.ts';
import { BOOKS } from './books.ts';
import type { State } from './state.ts';

export const step = (s: State, at: PlaceId): Step | null => BOOKS[at].steps.find((x) => x.open(s)) ?? null;
/** The next hint, or the last one again; without an id once the room has nothing left to do. */
export function hint(s: State, at: PlaceId): { id: string | null; line: string; n: number; more: boolean } {
  const st = step(s, at);
  if (!st) return { id: null, line: BOOKS[at].done, n: 0, more: false };
  const n = Math.min(s.hints[st.id] ?? 0, 2);
  return { id: st.id, line: st.lines[n], n, more: n < 2 };
}
export const GREET = ['Welcome ba— Welcome. You may ask me about whatever has you stuck. I will start gently.', 'You rang?', 'I am still here. I am always still here.', 'Yes? I was only haunting the pantry.', 'At your service, within reason.'];
