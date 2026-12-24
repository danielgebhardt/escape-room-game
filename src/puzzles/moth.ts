/** The wire sculpture: its shadow is a moth from one side only. Degrees. */
import { turnOff } from './painting.ts';
export const START_TURN = 118;
export const START_TILT = -34;
export const TILT_MAX = 50;
export const mothError = (turn: number, tilt: number) => Math.hypot(turnOff(turn, 0), tilt);
export const isMoth = (turn: number, tilt: number) => mothError(turn, tilt) < 4.5;
