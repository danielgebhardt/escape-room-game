/** Eight pictures for a turning drum. Two things move in them: a windmill, which goes on by a quarter each time, and two people, who say hello. */
export type Pose = 'apart' | 'offer' | 'reach' | 'joined' | 'high' | 'hat';
export interface Card { pose: Pose; mill: 0 | 1 | 2 | 3 }
export const CARDS: readonly Card[] = [
  { pose: 'apart', mill: 0 }, { pose: 'offer', mill: 1 }, { pose: 'reach', mill: 2 }, { pose: 'joined', mill: 3 },
  { pose: 'high', mill: 0 }, { pose: 'joined', mill: 1 }, { pose: 'hat', mill: 2 }, { pose: 'offer', mill: 3 },
];
/** which picture can follow which without a jump, either way round */
const NEXT: Record<Pose, readonly Pose[]> = { apart: ['offer'], offer: ['apart', 'reach', 'hat'], reach: ['offer', 'joined'], joined: ['reach', 'high', 'hat'], high: ['joined'], hat: ['offer', 'joined'] };
/** which card lies in each of the eight places */
export type Strip = number[];
export const START_STRIP: Strip = [3, 0, 6, 5, 1, 4, 7, 2];
const turn = (a: number, b: number) => (CARDS[b].mill - CARDS[a].mill + 4) % 4;
/** the places where the drum jolts: `i` stands for the step from place i to the next one, round and round; `way` is how the mill goes, 1 or 3 quarters */
const jolts = (s: Strip, way: number) => s.flatMap((a, i) => { const b = s[(i + 1) % s.length]; return turn(a, b) === way && NEXT[CARDS[a].pose].includes(CARDS[b].pose) ? [] : [i]; });
/** The mill may go round either way, as long as it goes on; the way with fewer jolts counts. */
export const bumps = (s: Strip): number[] => { const a = jolts(s, 1), b = jolts(s, 3); return b.length < a.length ? b : a; };
export const smoothRun = (s: Strip) => bumps(s).length === 0;
export const swap = (s: Strip, a: number, b: number): Strip => { const n = [...s]; [n[a], n[b]] = [n[b], n[a]]; return n; };
