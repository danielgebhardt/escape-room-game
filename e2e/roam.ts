/** Going about the hall without ever stepping back: turning away from a thing, tapping another, and using what is in your hand from afar. npx tsx e2e/roam.ts [--size=390x844 --touch] */
import { ANSWER } from '../src/puzzles/gears.ts';
import { freshHall } from '../src/story/hall.ts';
import { done, item, log, must, open, store, tap } from './kit.ts';

const DOOR = { v: 1, at: 'hall', time: 1800, pocket: true, cabinet: true, pan: ['breath', 'word', 'wishbone', 'apology'], scale: true, lamp: true, moth: true, sheet: true, fire: true, table: { clock: 250, globe: 20, bust: 45, candles: [true, false, true, true, false] }, painted: true, key: true, bird: true, song: true, egg: true, eggOpen: true, gear: true, staff: true, layout: { ...ANSWER }, face: true, ticket: 'given', knob: true, fitted: true, door: true, lots: ['letter', 'coat'], said: ['walk', 'back', 'hand', 'use', 'ember'] };
store({ ...DOOR, said: ['walk', 'back', 'use', 'ember'], hall: { ...freshHall(), seen: true, letter: true, ice: 1 } });
const at = async (spot: string) => must(`now at ${spot}`, (s) => s.spot === spot);
await open('Continue');
await tap('@cords'); await at('cords');
await tap('cord0'); await must('the rain window is open', (s) => s.hall.open.includes('rain'));
await item('mold'); await tap('@wrain'); await at('wrain'); await must('one tap from the cords walks there and fills the mold', (s) => s.hall.ice === 2);
await tap('@cords'); await at('cords'); await tap('@case'); await at('case'); await tap('@bracket'); await at('bracket');
await item('ember'); await tap('ring'); await must('the ember is in the bracket', (s) => s.hall.bracket);
await tap('@cords'); await at('cords'); await tap('cord2'); await must('the snow window is open', (s) => s.hall.open.includes('snow'));
await item('moldwater'); await tap('@wsnow', 40); await at('wsnow'); await must('and from there it freezes', (s) => s.hall.ice === 3);
await item('icekey'); await tap('@kitchen', 40); await must('the key of ice opens the kitchen, from the window', (s) => s.hall.ice === 4 || s.at === 'kitchen');
log('the hall can be crossed without stepping back'); await done(0);
