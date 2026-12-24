/** What the butler says when asked. Three hints a step: a nudge, a push, and the plain answer. He never speaks first. */
import type { State } from './state.ts';

export interface Step { id: string; open: (s: State) => boolean; lines: [string, string, string] }
/** The first open step is the one he talks about. */
export const STEPS: Step[] = [
  { id: 'coat', open: (s) => !s.pocket, lines: [
    'You have come in out of the rain, and you have not yet looked at everything by the front door.',
    'There is a coat on the rail beside the front door. Coats have pockets.',
    'Tap the pocket of the coat. You will find a small key and a note.'] },
  { id: 'cabinet', open: (s) => !s.cabinet, lines: [
    'A small key usually wants a small lock.',
    'The glass cabinet by the inner door has a small lock.',
    'Pick the small key, then tap the lock of the glass cabinet.'] },
  { id: 'scale', open: (s) => !s.scale, lines: [
    'The scale does not care what things are made of. Put them on it and watch the pointer.',
    'The pointer shows how far you are from level, up to six either way. Weigh each thing, and add. One of them pulls the pan up, and you need that one.',
    'Put four things on the empty pan: the held breath, the last word, the half wishbone and the apology.'] },
  { id: 'ember', open: (s) => !s.has.includes('ember'), lines: [
    'The scale is pleased with you. Something in its foot has opened.',
    'Look in the small drawer under the scale.',
    'Tap the bottle in the drawer under the scale to take it.'] },
  { id: 'lamp', open: (s) => !s.lamp, lines: [
    'You are carrying a fire that does not go out. Several things in this room would like one.',
    'The lamp on the desk has a wick and a mirror behind it. Madam used it for more than reading.',
    'Pick the bottled ember, then tap the lamp on the desk.'] },
  { id: 'moth', open: (s) => !s.moth, lines: [
    'The wire sculpture looks like nothing at all. Look at what is behind it instead.',
    'Turn the sculpture by dragging it, and watch its shadow on the picture frame. Dragging up and down tips it as well.',
    'Stand the ring upright, so that it does not lean, and turn it until its edge points at you and its face looks at the lamp. The shadow then lies on the pearl moth.'] },
  { id: 'sheet', open: (s) => !s.sheet, lines: [
    'Something moved in the corner by the desk.',
    'The panel with the moth has gone up. There is a shelf behind it.',
    'Tap the sheet of music behind the moth panel.'] },
  { id: 'fire', open: (s) => !s.fire, lines: [
    'It is a cold night, and there is a painting in here that nobody can see.',
    'The painting hangs above the hearth. A fire would show it to you.',
    'Pick the bottled ember, then tap the logs in the hearth.'] },
  { id: 'table', open: (s) => !s.painted, lines: [
    'The painting is called "The Receiving Room, As It Should Be." The room is not as it should be.',
    'The painting shows the table by the window. Four things on that table can be changed. Wherever the room agrees with the painting, the painting clears.',
    'Set the clock to ten past four. Turn the globe until the sea serpent faces you. Turn the bust until he looks half to his left, toward the candles. Light the first, third and fourth candle from the left, and only those.'] },
  { id: 'key', open: (s) => !s.key, lines: [
    'There was a key in the painting. I believe it has gone somewhere.',
    'Look at the marble gentleman by the window. He has something round his neck.',
    'Tap the key that hangs on the marble bust.'] },
  { id: 'wind', open: (s) => !s.bird, lines: [
    'That key winds things. Madam gave everything she built the same square shaft.',
    'The brass bird has not sung in seven years. Nobody has wound it.',
    'Pick the winding key, then tap the square shaft on the box under the bird.'] },
  { id: 'song', open: (s) => !s.song, lines: [
    'The bird listens, but he does not repeat. Strike the same bell five times and hear what he makes of it.',
    'With each note he moves one place along his perch, and he answers one bell higher than he did before. After the highest bell he starts over at the lowest. Your sheet says what he should sing, not what you should strike.',
    'Count the bells from the left. Strike the third, the fifth, the second, the first and the third.'] },
  { id: 'egg', open: (s) => !s.egg, lines: [
    'I would not have believed it of him. Look in the nest.',
    'There is an egg in the wire nest at the end of the perch.',
    'Tap the egg in the bird’s nest to take it.'] },
  { id: 'open', open: (s) => !s.eggOpen, lines: [
    'Brass birds do not lay eggs for breakfast. Look at it closely.',
    'Tap the egg again among your things to hold it up. It has a seam round the middle.',
    'Hold up the egg and tap it a few times. It unscrews.'] },
  { id: 'staff', open: (s) => !s.staff, lines: [
    'The Receptionist is out to lunch. She has been out to lunch for seven years.',
    'There is a square shaft in the brass sun above her face.',
    'Pick the winding key, then tap the brass sun at the top of the Receptionist.'] },
  { id: 'gears', open: (s) => !s.face, lines: [
    'Her face is on three drums, and each drum goes its own way. They ought to turn together.',
    'The drums turn with whatever gears you put on the three marked pegs. Gears of one size turn at one speed, wherever they are in the train. Every gear in between turns the direction around.'
      + ' The egg has a third gear of the middle size.',
    'Put a middle-sized gear on each of the three marked pegs. Then a small gear just above the red spring gear, touching it and the first middle gear. A small gear between the first two middle gears. And a big gear below the second and the third, touching both.'] },
  { id: 'ticket', open: (s) => s.ticket === 'slot', lines: [
    'She is serving now. She will want to know your number.',
    'There is a ticket at the left of the Receptionist, under "Take a number."',
    'Tap the ticket to take it.'] },
  { id: 'present', open: (s) => s.ticket !== 'given', lines: [
    'It is your turn, I believe.',
    'She has a slot for your ticket on the right.',
    'Pick the ticket, then tap the slot under "Present number."'] },
  { id: 'take', open: (s) => !s.knob, lines: [
    'She has opened a drawer for you. That is a great deal, coming from her.',
    'Look in the drawer at the bottom of the Receptionist.',
    'Tap the brass handle in the drawer to take it.'] },
  { id: 'door', open: (s) => !s.door, lines: [
    'A door without a handle, and a handle without a door.',
    'The inner door has a square hole where its handle should be.',
    'Pick the door handle, then tap the square hole in the inner door.'] },
];
export const step = (s: State): Step | null => STEPS.find((x) => x.open(s)) ?? null;
/** The next hint, or the last one again. */
export function hint(s: State): { id: string; line: string; n: number; more: boolean } | null {
  const st = step(s);
  if (!st) return null;
  const n = Math.min(s.hints[st.id] ?? 0, 2);
  return { id: st.id, line: st.lines[n], n, more: n < 2 };
}
export const GREET = ['Welcome ba— Welcome. You may ask me about whatever has you stuck. I will start gently.', 'You rang?', 'I am still here. I am always still here.', 'Yes? I was only haunting the pantry.', 'At your service, within reason.'];
export const DONE = 'You have done everything this room asks of you. The hall is waiting. Do mind the weather.';
