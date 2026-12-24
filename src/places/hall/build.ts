/** Puts the hall together: walls, windows, furniture, lights, and the weather that comes in. */
import * as THREE from 'three';
import type { Engine } from '../../core/engine.ts';
import { dust, shaft } from '../../gfx/fx.ts';
import { clamp, lerp, smooth, type V3 } from '../../gfx/geo.ts';
import { pointLight, roomLight, spotLight } from '../../gfx/light.ts';
import type { Mats } from '../../gfx/mats.ts';
import { WEATHERS, type Weather } from '../../puzzles/weather.ts';
import type { Pane } from '../../story/hall.ts';
import { flakes, patch, rainbow, shower, WIND, type Fall } from './air.ts';
import { buildFurniture } from './furniture.ts';
import { L, POT, SEA, WINDOWS } from './plan.ts';
import { buildSea } from './sea.ts';
import { buildShell } from './shell.ts';
import { buildWindows } from './windows.ts';

/** light that falls in through a window: color, and how much of it, shut and open */
const SHINE: Record<Weather, [color: number, shut: number, open: number]> = { rain: [0x8fa9c0, 0.6, 1.5], snow: [0xaec4ff, 1.0, 2.6], noon: [0xffe9bb, 2.4, 7], gale: [0xe09a58, 0.8, 2.2], tide: [0x62b0b4, 0.5, 1.6], spring: [0xd4f0a8, 1.6, 4.2] };

export async function buildHall(e: Engine, m: Mats, step: (k: number) => Promise<void>) {
  const scene = e.scene, shell = buildShell(m); scene.add(shell.root); await step(0.3);
  const win = buildWindows(m); scene.add(win.root); await step(0.45);
  const f = await buildFurniture(m, step); scene.add(f.root);
  const sea = buildSea(m); scene.add(sea.root); await step(0.8);

  // ---- weather that has come in
  const at = (w: Weather) => WINDOWS.findIndex((x) => x.w === w);
  const near = (i: number, out: number, z: number): [V3, V3] => { const { side, z: c } = WINDOWS[i], a = side * 1.46, b = side * (1.46 - out); return [[Math.min(a, b), 0, c - z], [Math.max(a, b), 0, c + z]]; };
  const boxed = (i: number, out: number, z: number, y0: number, y1: number): [V3, V3] => { const [a, b] = near(i, out, z); a[1] = y0; b[1] = y1; return [a, b]; };
  const air: { w: Weather; i: number; f: Fall }[] = [], add = (w: Weather, i: number, x: Fall) => { scene.add(x.obj); air.push({ w, i, f: x }); return x; };
  const r = at('rain'), s = at('snow'), g = at('gale'), n = at('noon');
  add('rain', r, shower(420, [-1.5, 0.02, -2.95], [-1.42, 2.1, -1.65], 0.8));
  const puddle = patch([1.25, 1.75], [-0.86, 0.02, -2.3], { color: 0x1a2224, roughness: 0.04, metalness: 0.2, envMapIntensity: 2.4, opacity: 0.8 }, 3); add('rain', r, puddle);
  add('snow', s, flakes('snow', 900, [-1.5, 0.02, -6.7], [-0.4, 2.7, -4.6], { fall: 0.42, size: 0.013, out: 0.9 }));
  add('snow', s, patch([1.5, 2.1], [-0.88, 0.021, -5.6], { color: 0xd8e2f2, roughness: 0.95, opacity: 0.96 }, 5));
  add('gale', g, flakes('leaf', 260, [-1.35, 0.02, -L + 0.3], [1.35, 3.0, -0.6], { fall: 0.5, size: 0.034 }));
  const [ga, gb] = boxed(g, 1.6, 0.8, 0.02, 2.4); add('gale', g, flakes('leaf', 90, ga, gb, { fall: 0.6, size: 0.034, out: -1.2 }));
  for (const i of [4, 5]) {
    const side = WINDOWS[i].side, z = WINDOWS[i].z, [a, b] = boxed(i, 1.1, 0.75, 0.02, 1.7);
    add('tide', i, flakes('foam', 260, a, b, { fall: 0.9, size: 0.02, out: -side * 0.8 }));
    add('tide', i, patch([1.5, 2.2], [side * 0.86, 0.02, z], { color: 0x0c2a2c, roughness: 0.03, metalness: 0.25, envMapIntensity: 2.6, opacity: 0.85 }, 7 + i));
    const [c, d] = boxed(i, 1.5, 1.0, 0.02, 2.6);
    add('spring', i, flakes('petal', 260, c, d, { fall: 0.26, size: 0.026, out: -side * 0.7 }));
    add('spring', i, patch([1.5, 2.2], [side * 0.86, 0.021, z], { color: 0x4a6a24, roughness: 1, opacity: 0.94 }, 11 + i));
  }
  const nz = WINDOWS[n].z, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const rays = shaft([V(1.4, 1.0, nz + 0.62), V(1.4, 1.0, nz - 0.62), V(1.4, 2.8, nz - 0.62), V(1.4, 2.8, nz + 0.62)], V(-0.82, -0.56, 0.1).normalize(), 2.9, 0xffe0a0, 0); scene.add(rays);
  const bow = rainbow([-1.36, 1.5, -2.25], [POT[0], 0.2, POT[2]], 3.05, 0.26); scene.add(bow.obj);
  scene.add(dust(150, [-1.3, 0.2, -11], [1.3, 3, -0.4]));

  // ---- lights
  const lamps = [-0.95, -5.6, -9.4, -12.3].map((z) => pointLight(scene, 0xffbe80, [0, 2.86, z], 8)), carry = pointLight(scene, 0xffd2a0, [0, 1.5, 0], 3.2);
  const panes = WINDOWS.map((w) => pointLight(scene, 0xffffff, [w.side * 1.12, 1.75, w.z], 6));
  const sun = spotLight(scene, 0xffe2ac, [5.2, 4.6, nz - 0.4], [-0.9, 0.2, nz + 0.1], 0.32, 0.3, e.tier.shadow, 2.2, 9);
   carry.intensity = 1;
  const back = roomLight(e, [0, 1.6, -4.7]), iceBack = SEA;
  scene.environmentIntensity = 1.15; scene.add(new THREE.HemisphereLight(0x7f8fb0, 0x4a3420, 0.42)); e.exposure = 1.45;

  /** how far each window stands open, 0 to 1, and which weather the last two hold */
  const now: Record<Weather, number> = { rain: 0, snow: 0, noon: 0, gale: 0, tide: 0, spring: 0 };
  let hung: (Pane | null)[] = [null, null];
  const where = (w: Weather) => (w === 'tide' || w === 'spring' ? (hung.indexOf(w) < 0 ? -1 : 4 + hung.indexOf(w)) : at(w));
  const wet = new THREE.Color(0x1a2224), froze = new THREE.Color(0xa8c0cc), c = new THREE.Color();
  /** Shows the weather as `now` says. */
  const show = () => {
    for (const { w, i, f: x } of air) x.on(where(w) === i ? smooth(now[w]) : 0);
    const cold = now.rain * now.snow; puddle.mat.color.copy(wet).lerp(froze, cold); puddle.mat.roughness = lerp(0.04, 0.22, cold); puddle.mat.metalness = 0.2 * (1 - cold);
    WINDOWS.forEach((q, i) => { const w = q.w ?? hung[i - 4]; const l = panes[i]; if (!w) { l.intensity = 0; win.wins[i].lift(0); return; } l.color.setHex(SHINE[w][0]); l.intensity = lerp(SHINE[w][1], SHINE[w][2], now[w]); win.wins[i].lift(smooth(now[w])); });
    sun.intensity = 420 * now.noon; rays.material.uniforms.power.value = 0.024 * now.noon; rays.visible = now.noon > 0.01;
    bow.on(clamp((Math.min(now.rain, now.noon) - 0.5) * 2)); WIND.value = now.gale;
    for (const i of [4, 5]) win.wins[i].sky.material.uniforms.ice.value = now.snow * now.tide;
    f.pot.glow.material.uniforms.power.value = 0.35 * clamp((Math.min(now.rain, now.noon) - 0.5) * 2);
    void c;
  };
  const hang = (p: (Pane | null)[]) => { hung = p; [4, 5].forEach((i) => { win.wins[i].set(p[i - 4]); win.wins[i].empty.visible = true; }); };
  WINDOWS.forEach((w, i) => { win.wins[i].set(w.w); win.wins[i].empty.visible = i > 3; });
  const carryTo = (cam: THREE.PerspectiveCamera) => { carry.position.set(0.22, 0.2, 0.05).applyQuaternion(cam.quaternion).add(cam.position); };
  /** on the ice the sun's lamp does the moon's work */
  const outside = (on: boolean) => { sea.show(on); sun.color.setHex(on ? 0x9fc4e8 : 0xffe2ac); if (on) { sun.position.set(SEA[0] + 2, SEA[1] + 6, SEA[2] - 9); sun.target.position.set(SEA[0] + 0.6, SEA[1] + 0.8, SEA[2] - 6.4); sun.intensity = 160; carry.color.setHex(0xffb878); } else { sun.position.set(5.2, 4.6, nz - 0.4); sun.target.position.set(-0.9, 0.2, nz + 0.1); carry.color.setHex(0xffd2a0); show(); } sun.shadow.needsUpdate = true; };
  void iceBack; void WEATHERS;
  return { gate: shell.gate, win, f, sea, now, show, hang, where, lamps, carry, sun, carryTo, outside, puddle, reflect: back.reflect, dispose: back.dispose };
}
export type HallScene = Awaited<ReturnType<typeof buildHall>>;
