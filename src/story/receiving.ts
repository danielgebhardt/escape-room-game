/** The Receiving Room: its hints and its ledger entries. */
import type { Book, Lot, Step } from './book.ts';
import { LETTER, NOTE } from './papers.ts';

/** The first open step is the one the butler talks about. */
export const STEPS: Step[] = [
  { id: 'coat', open: (s) => !s.pocket, lines: [
    'You have come in out of the rain, and you have not yet looked at everything by the front door.',
    'There is a coat on the rail beside the front door. Coats have pockets.',
    'Tap the pocket of the coat. You will find a small key and a note.'] },
  { id: 'cabinet', about: 'scale', can: (s) => s.pocket, open: (s) => !s.cabinet, lines: [
    'A small key usually wants a small lock.',
    'The glass cabinet by the inner door has a small lock.',
    'Pick the small key, then tap the lock of the glass cabinet.'] },
  { id: 'scale', about: 'scale', can: (s) => s.cabinet, open: (s) => !s.scale, lines: [
    'The scale does not care what things are made of. Put them on it and watch the pointer.',
    'The pointer shows how far you are from level, up to six either way. Weigh each thing, and add. One of them pulls the pan up, and you need that one.',
    'Put four things on the empty pan: the held breath, the last word, the half wishbone and the apology.'] },
  { id: 'ember', about: 'scale', can: (s) => s.scale, open: (s) => !s.has.includes('ember'), lines: [
    'The scale is pleased with you. Something in its foot has opened.',
    'Look in the small drawer under the scale.',
    'Tap the bottle in the drawer under the scale to take it.'] },
  { id: 'lamp', about: 'moth', can: (s) => s.has.includes('ember'), open: (s) => !s.lamp, lines: [
    'You are carrying a fire that does not go out. Several things in this room would like one.',
    'The lamp on the desk has a wick and a mirror behind it. Madam used it for more than reading.',
    'Pick the bottled ember, then tap the lamp on the desk.'] },
  { id: 'moth', about: 'moth', can: (s) => s.lamp, open: (s) => !s.moth, lines: [
    'The wire sculpture looks like nothing at all. Look at what is behind it instead.',
    'Turn the sculpture by dragging it, and watch its shadow on the picture frame. Dragging up and down tips it as well.',
    'Stand the ring upright, so that it does not lean, and turn it until its edge points at you and its face looks at the lamp. The shadow then lies on the pearl moth.'] },
  { id: 'sheet', about: 'moth', can: (s) => s.moth, open: (s) => !s.sheet, lines: [
    'Something moved in the corner by the desk.',
    'The panel with the moth has gone up. There is a shelf behind it.',
    'Tap the sheet of music behind the moth panel.'] },
  { id: 'fire', about: 'painting', can: (s) => s.has.includes('ember'), open: (s) => !s.fire, lines: [
    'It is a cold night, and there is a painting in here that nobody can see.',
    'The painting hangs above the hearth. A fire would show it to you.',
    'Pick the bottled ember, then tap the logs in the hearth.'] },
  { id: 'table', about: 'painting', can: (s) => s.fire, open: (s) => !s.painted, lines: [
    'The painting is called "The Receiving Room, As It Should Be." The room is not as it should be.',
    'The painting shows the table by the window. Four things on that table can be changed. Wherever the room agrees with the painting, the painting clears.',
    'Set the clock to ten past four. Turn the globe until the sea serpent faces you. Turn the bust until he looks half to his left, toward the candles. Light the first, third and fourth candle from the left, and only those.'] },
  { id: 'key', about: 'painting', can: (s) => s.painted, open: (s) => !s.key, lines: [
    'There was a key in the painting. I believe it has gone somewhere.',
    'Look at the marble gentleman by the window. He has something round his neck.',
    'Tap the key that hangs on the marble bust.'] },
  { id: 'wind', about: 'bird', can: (s) => s.key, open: (s) => !s.bird, lines: [
    'That key winds things. Madam gave everything she built the same square shaft.',
    'The brass bird has not sung in seven years. Nobody has wound it.',
    'Pick the winding key, then tap the square shaft on the box under the bird.'] },
  { id: 'song', about: 'bird', can: (s) => s.bird && s.sheet, open: (s) => !s.song, lines: [
    'The bird listens, but he does not repeat. Strike the same bell five times and hear what he makes of it.',
    'With each note he moves one place along his perch, and he answers one bell higher than he did before. After the highest bell he starts over at the lowest. Your sheet says what he should sing, not what you should strike.',
    'Count the bells from the left. Strike the third, the fifth, the second, the first and the third.'] },
  { id: 'egg', about: 'bird', can: (s) => s.song, open: (s) => !s.egg, lines: [
    'I would not have believed it of him. Look in the nest.',
    'There is an egg in the wire nest at the end of the perch.',
    'Tap the egg in the bird’s nest to take it.'] },
  { id: 'open', about: 'bird', can: (s) => s.egg, open: (s) => !s.eggOpen, lines: [
    'Brass birds do not lay eggs for breakfast. Look at it closely.',
    'Tap the egg again among your things to hold it up. It has a seam round the middle.',
    'Hold up the egg and tap it a few times. It unscrews.'] },
  { id: 'staff', about: 'reception', can: (s) => s.key, open: (s) => !s.staff, lines: [
    'The Receptionist is out to lunch. She has been out to lunch for seven years.',
    'There is a square shaft in the brass sun above her face.',
    'Pick the winding key, then tap the brass sun at the top of the Receptionist.'] },
  { id: 'gears', about: 'reception', can: (s) => s.staff && s.gear, open: (s) => !s.face, lines: [
    'Her face is on three drums, and each drum goes its own way. They ought to turn together.',
    'The drums turn with whatever gears you put on the three marked pegs. Gears of one size turn at one speed, wherever they are in the train. Every gear in between turns the direction around.'
      + ' The egg has a third gear of the middle size.',
    'Put a middle-sized gear on each of the three marked pegs. Then a small gear just above the red spring gear, touching it and the first middle gear. A small gear between the first two middle gears. And a big gear below the second and the third, touching both.'] },
  { id: 'ticket', about: 'reception', can: (s) => s.face, open: (s) => s.ticket === 'slot', lines: [
    'She is serving now. She will want to know your number.',
    'There is a ticket at the left of the Receptionist, under "Take a number."',
    'Tap the ticket to take it.'] },
  { id: 'present', about: 'reception', can: (s) => s.ticket === 'held', open: (s) => s.ticket !== 'given', lines: [
    'It is your turn, I believe.',
    'She has a slot for your ticket on the right.',
    'Pick the ticket, then tap the slot under "Present number."'] },
  { id: 'take', about: 'reception', can: (s) => s.ticket === 'given', open: (s) => !s.knob, lines: [
    'She has opened a drawer for you. That is a great deal, coming from her.',
    'Look in the drawer at the bottom of the Receptionist.',
    'Tap the brass handle in the drawer to take it.'] },
  { id: 'door', about: 'reception', can: (s) => s.knob, open: (s) => !s.door, lines: [
    'A door without a handle, and a handle without a door.',
    'The inner door has a square hole where its handle should be.',
    'Pick the door handle, then tap the square hole in the inner door.'] },
];
export const LOTS: Lot[] = [
  { id: 'coat', name: 'A gray overcoat', say: 'A gray overcoat, left on the rail. It is exactly my size, which is rare. Coats usually have an opinion.', worth: 'Nothing of value', note: 'Worn at the cuffs. Fits.' },
  { id: 'scratches', name: 'Six scratches in a coat rail', say: 'Somebody has scratched six small lines into the wood. The last one looks a year old.', worth: 'Nothing of value', note: 'Counted twice. Still six.' },
  { id: 'umbrellas', name: 'Three umbrellas', say: 'Three umbrellas, all dry. Three appraisers came before me. I hope the two facts are not related.', worth: '4 shillings', note: 'Two shillings each, not counting the one with a grudge.' },
  { id: 'mat', name: 'A doormat', say: 'The doormat says "WELL?" I have been greeted worse.', worth: 'Nothing of value', note: 'Asks a fair question.' },
  { id: 'front', name: 'The front door', say: 'It bolted itself behind me. The handle is on the outside, which tells you how the house feels about guests.', worth: 'One door', note: 'Opens once.' },
  { id: 'lantern', name: 'My own lantern', say: 'My lantern. It is the only thing in this house that I can say for certain belongs to me.', worth: 'Not for sale', note: 'Mine. I am nearly sure.' },
  { id: 'letter', name: 'A letter of engagement', say: '', worth: 'As agreed', note: 'Nobody reads clause nine.' },
  { id: 'lamp', name: 'An oil lamp with a mirror', say: 'An oil lamp with a polished dish behind the wick, so that all of its light goes one way. That is a strange thing to want from a reading lamp.', worth: '2 pounds', note: 'Good for one wall at a time.' },
  { id: 'sculpture', name: 'A wire sculpture', say: 'A ball of bent wire on a stand. It turns, and it tips. I have been told that modern art rewards patience.', worth: '11 pence, as wire', note: 'Better from some angles.' },
  { id: 'panel', name: 'A panel with a pearl moth', say: 'A moth in mother-of-pearl, set into pale wood. It has no hinge, no lock and no handle, and it still looks shut.', worth: '30 pounds', note: 'Shut. Very shut.' },
  { id: 'books', name: 'A wall of books', say: '"Doors I Have Known." "The Polite Haunting." "Seven Uses for a Held Breath." There are two volumes of "Debt," and only the second one has been read.', worth: '60 pounds', note: 'Arranged by regret.' },
  { id: 'hearth', name: 'A marble hearth', say: 'The logs are laid and dry, and the kindling is in place. Somebody expected company and then forgot the match.', worth: '45 pounds', note: 'Fixed to the house, as am I.' },
  { id: 'painting', name: '"The Receiving Room, As It Should Be"', say: 'A painting of the table by the window, and of a woman beside it. The varnish has gone the color of strong tea.', worth: 'To be decided', note: 'A good likeness of a table.' },
  { id: 'bird', name: 'A brass songbird', say: 'A brass bird on a rail with five notches, and five glass bells in front of it, each one higher than the last. The bird is looking at nothing at all.', worth: '80 pounds', note: 'Does not take requests.' },
  { id: 'reception', name: 'The Receptionist', say: 'A cabinet with a desk, a number and a pair of closed shutters. A sign on the front says "Out to Lunch." The sign is very dusty.', worth: 'Her weight in patience', note: 'Has been holding my place.' },
  { id: 'cabinet', name: 'A cabinet of curiosities', say: 'Glass doors, and behind them a shelf of small things with labels. There is a scale under it. The cabinet is locked, so somebody thinks well of all this.', worth: '55 pounds, empty', note: 'Contents extra.' },
  { id: 'scale', name: 'A pair of scales', say: 'One pan holds an iron weight, sealed in red wax so that nobody can cheat. The other pan is empty. The pointer leans as far as it will go.', worth: '12 pounds', note: 'Honest, which is unusual.' },
  { id: 'clock', name: 'A clock, approximately', say: 'It has stopped. The dial is signed "O. Vane, approximately." The hands move freely if I push them.', worth: 'Twice a day', note: 'Right twice a day.' },
  { id: 'globe', name: 'A globe of somewhere else', say: 'I do not know any of these countries. The largest ocean is called the Unpaid Sea, and something red lives in it.', worth: '20 pounds', note: 'Maps nowhere I have been.' },
  { id: 'bust', name: 'A marble gentleman', say: 'A marble gentleman who has been let down before. He turns on his foot with a click, as if he would rather look at something else.', worth: '25 pounds', note: 'Disappointed in me already.' },
  { id: 'candles', name: 'Five candles', say: 'Five candles in one brass stand. They have been lit before, but not all of them for the same length of time.', worth: '9 pence', note: 'Pence, not pounds. They are candles.' },
  { id: 'window', name: 'A view of the sea', say: 'Rain, and a black sea a long way down. I do not remember walking uphill to get here.', worth: 'Not included', note: 'The view stays with the window.' },
  { id: 'chair', name: 'A red armchair', say: 'A red leather armchair with a dent in the seat. Somebody spent a great deal of time here looking at that window.', worth: '14 pounds', note: 'I did not sit. I usually do not.' },
  { id: 'portraits', name: 'Three paper portraits', say: 'Three portraits cut from black paper, with neat labels: "First Appraiser," "Second Appraiser," "Third Appraiser." They all look relieved.', worth: 'Nothing of value', note: 'They left to become bakers, I am told.' },
  { id: 'chandelier', name: 'A chandelier', say: 'Eight candles, and no ladder anywhere in the room. They must be lit by somebody tall, or by somebody who does not need to stand.', worth: '70 pounds', note: 'Out of reach.' },
  { id: 'notice', name: 'A notice', say: '"Visitors are received by the Receptionist. There are no exceptions. (This means you.)" I looked behind me, in case it meant somebody else.', worth: 'Nothing of value', note: 'It meant me.' },
  { id: 'door', name: 'The inner door', say: 'A handsome door with a square hole where its handle should be. The rest of the house is on the other side of it.', worth: 'One door', note: 'Opens for people with manners.' },
  { id: 'tube', name: 'A speaking tube', say: '', worth: 'Priceless, he says', note: 'He asked me to write that.' },
];
const MINDS: Record<string, string> = {
  cabinet: 'scale', scale: 'scale', pointer: 'scale', dial: 'scale', pan: 'scale', desk: 'moth', moth: 'moth', niche: 'moth', hearth: 'painting', painting: 'painting', canvas: 'painting', table: 'painting', clock: 'painting', candles: 'painting',
  bird: 'bird', reception: 'reception', gears: 'reception', till: 'reception',
};
export const RECEIVING: Book = { name: 'The Receiving Room', lots: LOTS, steps: STEPS, minds: (spot) => MINDS[spot], done: 'You have done everything this room asks of you. The hall is waiting. Do mind the weather.', papers: [{ name: 'The letter of engagement', read: (s) => s.lots.includes('letter'), text: LETTER }, { name: 'The note from the coat', read: (s) => s.pocket, text: NOTE, hand: true }] };
