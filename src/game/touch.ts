/** Fingers and the mouse: what is under them, and whether they tap, drag a thing or look about. */
import * as THREE from 'three';
import type { V3 } from '../gfx/geo.ts';
import type { Item } from '../story/state.ts';

/** `edge`: held at the left or right edge of the screen, the eye turns that way */
export interface Drag { edge?: boolean; move: (dx: number, dy: number, ray: THREE.Ray, touch: boolean) => void; end: () => void }
export interface Hot {
  id: string;
  /** the spots it can be reached from */
  at: string[];
  mesh: THREE.Mesh;
  on: () => boolean;
  /** small things half behind others: they win if the finger is over them at all */
  first?: boolean;
  tap?: (item: Item | null, hit: THREE.Vector3) => void;
  /** things of one kind that stand close together, in boxes that overlap on the screen: the one that is really seen under the finger is meant. `shape` = how it looks now */
  kin?: string;
  shape?: () => THREE.Object3D | null;
  /** the spot a tap leads to, if that is all it does */
  to?: () => string;
  /** starts a drag, or gives null to leave it */
  drag?: (hit: THREE.Vector3, ray: THREE.Ray) => Drag | null;
}
const LAYER = 5;
/** how far beside the finger a small thing may lie and still be meant, and how small it is then (a square of about 95 px) */
const REACH = 18, SMALL = 9000;
/** and how many times bigger what lies under the finger has to be, so that neighbors of about one size never take each other's taps */
const MUCH = 5;
/** how far a finger may slide in a quick tap that is still a tap */
const SLIP = 16;
/** how near the edge that is, in pixels, and how long a finger has to rest there, so that a thing can also be let go of there */
const REST = 0.3;
const EDGE = 32;
const MAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

export class Touch {
  readonly hots: Hot[] = [];
  private caster = new THREE.Raycaster();
  private eye = new THREE.Raycaster();
  /** where the player is, and whether anything can be touched now */
  spot = () => 'hub';
  free = () => true;
  selected = () => null as Item | null;
  /** the open floor this spot belongs to: what can be tapped from there counts here too, behind what is the spot's own */
  floor = () => null as string | null;
  /** whether a way to another spot makes sense from here */
  leads = (_to?: string) => true;
  onLook = (_dx: number, _dy: number) => {};
  onNothing = (_item: Item | null) => {};
  onBack = () => {};
  /** something is held up in front of the eye: it gets every tap and drag */
  held: { drag: (dx: number, dy: number) => void; tap: () => void } | null = null;
  private down: { id: number; x: number; y: number; lx: number; ly: number; t: number; hot: Hot | null; hit: THREE.Vector3; drag: Drag | null; far: boolean } | null = null;
  private fingers = new Map<number, { x: number; y: number }>();
  private pinch = 0;
  private rest = 0;

  constructor(private canvas: HTMLElement, private camera: THREE.PerspectiveCamera, signal?: AbortSignal) {
    this.caster.layers.set(LAYER);
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => this.start(e), { signal });
    canvas.addEventListener('pointermove', (e) => this.move(e), { signal });
    const up = (e: PointerEvent) => this.end(e, e.type === 'pointercancel');
    canvas.addEventListener('pointerup', up, { signal }); canvas.addEventListener('pointercancel', up, { signal });
    canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); if ((e as PointerEvent).pointerType !== 'touch') this.onBack(); }, { signal });
    let wheel = 0;
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); const now = performance.now(); if (e.deltaY > 0 && Math.abs(e.deltaY) > 8 && now - wheel > 900) { wheel = now; this.onBack(); } }, { passive: false, signal });
  }
  /** Makes a box that can be touched, `size` metres big, at `at` in `parent`. */
  add(id: string, parent: THREE.Object3D, size: V3, at: V3, o: { at: string[]; on?: () => boolean; tap?: Hot['tap']; drag?: Hot['drag']; rot?: V3; first?: boolean; kin?: string; shape?: Hot['shape'] }): Hot {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), MAT);
    mesh.position.set(...at); if (o.rot) mesh.rotation.set(...o.rot);
    mesh.layers.set(LAYER);
    parent.add(mesh);
    const h: Hot = { id, at: o.at, mesh, on: o.on ?? (() => true), tap: o.tap, drag: o.drag, first: o.first, kin: o.kin, shape: o.shape };
    mesh.userData.hot = h;
    this.hots.push(h);
    return h;
  }
  ray(x: number, y: number): THREE.Ray {
    const r = this.canvas.getBoundingClientRect();
    this.caster.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    return this.caster.ray;
  }
  /** What is under a point of the screen; a near miss counts, a finger being as wide as it is. */
  under(x: number, y: number, reach = 0): { hot: Hot; hit: THREE.Vector3 } | null {
    const here = this.spot(), floor = this.floor(), own = (h: Hot) => h.at.includes(here), i = this.among(x, y, reach, own);
    return i?.hot.kin ? this.seen(x, y, reach, i, own) : i ?? (floor && floor !== here ? this.among(x, y, reach, (h) => h.at.includes(floor) && this.leads(h.to?.())) : null);
  }
  private among(x: number, y: number, reach: number, of: (h: Hot) => boolean): { hot: Hot; hit: THREE.Vector3 } | null {
    const list = this.hots.filter((h) => of(h) && h.on()).map((h) => h.mesh);
    const at = (px: number, py: number) => { this.ray(px, py); const l = this.caster.intersectObjects(list, false); return l.find((h) => (h.object.userData.hot as Hot).first) ?? l[0]; };
    const give = (i: THREE.Intersection) => ({ hot: i.object.userData.hot as Hot, hit: i.point.clone() }), i = at(x, y);
    if (!reach || !list.length) return i ? give(i) : null;
    // a finger covers more than its middle: a small thing right beside it is meant rather than the big one behind them both
    const under = i ? this.span(i.object.userData.hot as Hot) : Infinity, most = Math.min(SMALL, under / MUCH);
    if (under < SMALL) return give(i!);
    const sizes = new Map<Hot, boolean>(), small = (h: Hot) => { let v = sizes.get(h); if (v === undefined) sizes.set(h, (v = this.span(h) < most)); return v; };
    let near = i;
    for (const r of [reach / 3, (reach * 2) / 3, reach]) for (let k = 0; k < 10; k++) {
      const q = at(x + Math.cos(k * 0.6283) * r, y + Math.sin(k * 0.6283) * r); if (!q) continue;
      if (small(q.object.userData.hot as Hot)) return give(q);
      near ??= q;
    }
    return near ? give(near) : null;
  }
  /** Of several things of one kind, the one whose shape lies nearest to the finger; `i` if none does. */
  private seen(x: number, y: number, reach: number, i: { hot: Hot; hit: THREE.Vector3 }, of: (h: Hot) => boolean) {
    const kin = this.hots.filter((h) => h.kin === i.hot.kin && of(h) && h.on()).map((h) => [h, h.shape?.()] as const).filter((k): k is [Hot, THREE.Object3D] => !!k[1]);
    if (kin.length < 2) return i;
    const shapes = kin.map((k) => k[1]);
    for (const r of reach ? [0, reach / 3, (reach * 2) / 3, reach] : [0]) for (let k = 0; k < (r ? 8 : 1); k++) {
      this.eye.ray.copy(this.ray(x + Math.cos(k * 0.785) * r, y + Math.sin(k * 0.785) * r));
      for (let o: THREE.Object3D | null = this.eye.intersectObjects(shapes, true)[0]?.object ?? null; o; o = o.parent) { const h = kin.find((q) => q[1] === o); if (h) return h[0] === i.hot ? i : { hot: h[0], hit: i.hit }; }
    }
    return i;
  }
  /** The ray through a point `up` pixels above where this one meets the screen: a thing that is dragged floats clear of the finger. */
  above(ray: THREE.Ray, up: number, out = new THREE.Ray()): THREE.Ray {
    const c = this.camera, p = ray.at(1, new THREE.Vector3()).project(c); p.y += (2 * up) / this.canvas.getBoundingClientRect().height;
    p.unproject(c); out.origin.setFromMatrixPosition(c.matrixWorld); out.direction.copy(p).sub(out.origin).normalize(); return out;
  }
  /** about how much of the screen a thing takes up, in square pixels */
  private span(h: Hot): number {
    const r = this.canvas.getBoundingClientRect(), g = h.mesh.geometry as THREE.BoxGeometry, { width: w, height: t, depth: d } = g.parameters, p = new THREE.Vector3(), q: [number, number][] = [];
    for (let i = 0; i < 8; i++) { p.set(i & 1 ? w / 2 : -w / 2, i & 2 ? t / 2 : -t / 2, i & 4 ? d / 2 : -d / 2).applyMatrix4(h.mesh.matrixWorld).project(this.camera); if (p.z > 1) return Infinity; q.push([((p.x + 1) / 2) * r.width, ((1 - p.y) / 2) * r.height]); }
    const xs = q.map((c) => c[0]), ys = q.map((c) => c[1]);
    return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  }
  /** Where a thing is on the screen; for the browser checks. */
  where(id: string): { x: number; y: number } | null {
    const h = this.hots.find((q) => q.id === id);
    if (!h) return null;
    h.mesh.updateWorldMatrix(true, false);
    const p = new THREE.Vector3().setFromMatrixPosition(h.mesh.matrixWorld).project(this.camera), r = this.canvas.getBoundingClientRect();
    return p.z > 1 ? null : { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
  }
  private start(e: PointerEvent) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.fingers.size === 2) { this.down?.drag?.end(); this.down = null; const [a, b] = [...this.fingers.values()]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); return; }
    if (this.down) return;
    this.canvas.setPointerCapture?.(e.pointerId);
    const u = this.free() && !this.held ? this.under(e.clientX, e.clientY, e.pointerType === 'touch' ? REACH : 0) : null;
    this.down = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), hot: u?.hot ?? null, hit: u?.hit ?? new THREE.Vector3(), drag: null, far: false };
  }
  private move(e: PointerEvent) {
    const f = this.fingers.get(e.pointerId);
    if (f) { f.x = e.clientX; f.y = e.clientY; }
    if (this.pinch && this.fingers.size === 2) { const [a, b] = [...this.fingers.values()]; if (Math.hypot(a.x - b.x, a.y - b.y) < this.pinch * 0.7) { this.pinch = 0; this.onBack(); } return; }
    const d = this.down;
    if (!d) { if (e.pointerType === 'mouse') this.hover(e.clientX, e.clientY); return; }
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.lx, dy = e.clientY - d.ly;
    if (!d.far) {
      const quick = !this.held && !d.hot?.drag && performance.now() - d.t < 330;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < (e.pointerType !== 'touch' ? 5 : quick ? SLIP : 9)) return;
      d.far = true;
      if (!this.held && d.hot?.drag) d.drag = d.hot.drag(d.hit, this.ray(d.x, d.y).clone());
    }
    d.lx = e.clientX; d.ly = e.clientY;
    if (this.held) this.held.drag(dx, dy);
    else if (d.drag) d.drag.move(dx, dy, this.ray(e.clientX, e.clientY), e.pointerType === 'touch');
    else if (this.free()) this.onLook(dx, dy);
  }
  /** Every frame, after the eye has moved: a thing held at the edge of the screen turns the eye, and comes along. */
  tick(dt: number) {
    const d = this.down; if (!d?.drag?.edge) return;
    const w = this.canvas.getBoundingClientRect().width, by = d.lx < EDGE ? EDGE - d.lx : d.lx > w - EDGE ? w - EDGE - d.lx : 0;
    if (!by) { this.rest = 0; return; }
    if ((this.rest += dt) < REST) return;
    this.onLook((by / EDGE) * 420 * dt, 0); d.drag.move(0, 0, this.ray(d.lx, d.ly), true);
  }
  private end(e: PointerEvent, cancelled: boolean) {
    this.fingers.delete(e.pointerId);
    if (this.fingers.size < 2) this.pinch = 0;
    const d = this.down;
    if (!d || d.id !== e.pointerId) return;
    this.down = null;
    if (d.drag) { d.drag.end(); return; }
    if (d.far || cancelled) return;
    if (this.held) { this.held.tap(); return; }
    if (!this.free()) return;
    const item = this.selected();
    if (d.hot?.tap) d.hot.tap(item, d.hit); else this.onNothing(item);
  }
  /** An item let go of over the room. */
  drop(x: number, y: number, item: Item) {
    if (!this.free()) return;
    const u = this.under(x, y, 22);
    if (u?.hot.tap) u.hot.tap(item, u.hit); else this.onNothing(item);
  }
  private last = 0;
  private hover(x: number, y: number) {
    const now = performance.now();
    if (now - this.last < 45) return;
    this.last = now;
    const u = this.held ? null : this.free() ? this.under(x, y) : null;
    this.canvas.style.cursor = this.held ? 'grab' : u ? (u.hot.drag && !u.hot.tap ? 'grab' : 'pointer') : 'default';
  }
}
