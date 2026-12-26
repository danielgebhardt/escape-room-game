/** Four small brass leaves at the edge of the screen: tap one, and the room is in that winter. */
import './almanac.css';
import { YEARS, type Year } from '../../puzzles/winters.ts';
import { emblem, NAMES } from './doors.ts';

export class Almanac {
  private box = document.createElement('div');
  private leaves: HTMLButtonElement[];
  constructor(turn: (y: Year) => void) {
    this.box.id = 'almanac'; this.box.className = 'gone';
    this.leaves = YEARS.map((y) => {
      const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 96; b.append(c); b.title = NAMES[y]; b.setAttribute('aria-label', NAMES[y]);
      emblem(c.getContext('2d')!, y, 48, 48, 36, '#efd9a0'); b.addEventListener('click', () => turn(y)); this.box.append(b); return b;
    });
    document.getElementById('ui')!.append(this.box);
  }
  show(on: boolean, y: Year) { this.box.classList.toggle('gone', !on); this.leaves.forEach((b, i) => { b.classList.toggle('on', i === y); b.setAttribute('aria-pressed', String(i === y)); }); }
  /** draws the eye to it, until it has been used once */
  glow(on: boolean) { this.box.classList.toggle('unused', on); }
  dispose() { this.box.remove(); }
}
