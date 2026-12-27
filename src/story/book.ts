/** What a room brings to the story: things to appraise and hints. The rooms' own files are beside this one. Pure, nothing here draws. */
import type { State } from './state.ts';

export const PLACES = ['receiving', 'hall', 'kitchen', 'conservatory', 'model', 'nursery', 'winding'] as const;
export type PlaceId = (typeof PLACES)[number];

/** Everything that can be appraised: what you say when you look at it, and what goes into the ledger. Ids are used once in the whole house. */
export interface Lot { id: string; name: string; say: string; worth: string; note: string }
/** A step of the way through a room, with three hints: a nudge, a push, and the plain answer. Ids are used once in the whole house. */
export interface Step {
  id: string; open: (s: State) => boolean; lines: [string, string, string];
  /** the part of the room it belongs to, and whether it can be done yet: the butler starts with what the player is busy with */
  about?: string; can?: (s: State) => boolean;
  /** the plain answer as things stand, where the usual one doesn't fit what the player has done */
  last?: (s: State) => string | null;
}
/** Something to read. A line that starts with - stands on the right, ~ is small print. */
export interface PaperText { title: string; sub: string; body: string[] }
/** What has been read stays in the ledger to be read again, so that no rule has to be remembered. */
export interface Paper { name: string; read: (s: State) => boolean; text: PaperText; /** written by hand */ hand?: boolean }
/** `done` is what the butler says once every step of the room is behind you, and `next` where to go from there, as long as there is somewhere to go. */
export interface Book { name: string; lots: Lot[]; steps: Step[]; done: string; next?: (s: State) => string | null; papers?: Paper[]; /** the part of the room that belongs to a spot (see `Step.about`) */ minds?: (spot: string, s: State) => string | undefined }
/** Where somebody goes who asks in a finished room, for the rooms that open from the hall. */
export const onward = (s: State): string | null => (s.winding.done ? null : s.hall.gate ? 'You are expected upstairs now, past the iron gate at the end of the hall. Ask me again up there.' : 'The hall still has something for you to do. Ask me again there.');
