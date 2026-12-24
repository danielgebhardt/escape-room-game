/** For looking at the models while building them: tools/shot.ts opens this page and asks for pictures. */
import * as THREE from 'three';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/special-elite/400.css';
import { Engine, type Quality } from '../src/core/engine.ts';
import { makeMats } from '../src/gfx/mats.ts';
import { TIME } from '../src/gfx/fx.ts';
import { Picture } from '../src/room/picture.ts';
import { START, type Table } from '../src/puzzles/painting.ts';
import { buildScene } from '../src/room/build.ts';

const q = new URLSearchParams(location.search);
await Promise.all(['24px "IM Fell English"', 'italic 24px "IM Fell English"', '24px "Special Elite"'].map((f) => document.fonts.load(f)));
const e = new Engine(document.getElementById('app')!, (q.get('q') as Quality) ?? 'medium');
const t0 = performance.now();
const mats = makeMats(e.renderer, 1024);
const s = await buildScene(e, mats);
const pic = new Picture(e, mats, s);
const show = (t: Table) => { const c = s.console; c.minute.rotation.z = -((t.clock % 60) / 60) * Math.PI * 2; c.hour.rotation.z = -(t.clock / 720) * Math.PI * 2; c.orb.rotation.y = (t.globe * Math.PI) / 180; c.bust.rotation.y = (t.bust * Math.PI) / 180; t.candles.forEach((v, i) => (c.flames[i].on = v ? 1 : 0)); };
pic.paint(show, () => show(START));
pic.show({ clock: 1, globe: 0, bust: 0, candles: 1 }, 0);
console.log('built in', Math.round(performance.now() - t0));
e.fade = 1;
(window as any).peek = {
  e, s, THREE,
  shot(pos: number[], look: number[], fov: number, light: string, o: any = {}) {
    TIME.value = o.t ?? 12.3;
    if (light.endsWith('+')) { s.open(); light = light.slice(0, -1); }
    if (o.moth) { s.desk.turn.rotation.y = 0; s.desk.tilt.rotation.z = 0; } else { s.desk.turn.rotation.y = 2; s.desk.tilt.rotation.z = -0.6; }
    s.preset(light);
    e.camera.position.set(pos[0], pos[1], pos[2]); e.camera.lookAt(look[0], look[1], look[2]); e.camera.fov = fov; e.camera.updateProjectionMatrix();
    s.carryTo(e.camera);
    e.focus = o.focus ?? new THREE.Vector3(...pos).distanceTo(new THREE.Vector3(...look)); e.dofOn = o.dof ?? (fov > 50 ? 0.4 : 1);
    e.render(0.016);
    return e.renderer.domElement.toDataURL('image/jpeg', 0.92);
  },
};
