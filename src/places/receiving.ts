/** Opens the Receiving Room. */
import { Game } from '../game/game.ts';
import type { House, Place } from '../game/place.ts';
import { buildScene } from '../room/build.ts';
import { Picture } from '../room/picture.ts';

export async function open(house: House, step: (k: number) => Promise<void>): Promise<Place> {
  const room = await buildScene(house.e, house.m, step), pic = new Picture(house.e, house.m, room), g = new Game(house, room, pic);
  await step(0.88);
  pic.paint((t) => { const c = room.console; c.minute.rotation.z = -((t.clock % 60) / 60) * Math.PI * 2; c.hour.rotation.z = -(t.clock / 720) * Math.PI * 2; c.orb.rotation.y = (t.globe * Math.PI) / 180; c.bust.rotation.y = (t.bust * Math.PI) / 180; t.candles.forEach((v, i) => (c.flames[i].on = v ? 1 : 0)); }, () => {});
  room.reflect();
  return g;
}
