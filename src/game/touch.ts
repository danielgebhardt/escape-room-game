/** Fingers and the mouse: what is under them, and whether they tap, drag a thing or look about. */
import * as THREE from 'three';
import type { V3 } from '../gfx/geo.ts';
import type { Item } from '../story/state.ts';

export interface Drag { move: (dx: number, dy: number, ray: THREE.Ray, touch: boolean) => void; end: () => void }
export interface Hot {
  id: string;
  /** the spots it can be reached from */
  at: string[];
  mesh: THREE.Mesh;
  on: () => boolean;
  /** small things half behind others: they win if the finger is over them at all */
  first?: boolean;
  tap?: (item: Item | null, hit: THREE.Vector3) => void;
  /** the spot a tap leads to, if that is all it does */
  to?: () => string;
  /** starts a drag, or gives null to leave it */
  drag?: (hit: THREE.Vector3, ray: THREE.Ray) => Drag | null;
}
const LAYER = 5;
const MAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

export class Touch {
  readonly hots: Hot[] = [];
  private caster = new THREE.Raycaster();
  /** where the player is, and whether anything can be touched now */
  spot = () => 'hub';
  free = () => true;
  selected = () => null as Item | null;
  /** the open floor this spot belongs to: what can be tapped from there counts here too, behind what is the spot's own */
  floor = () => null as string | null;
  /** whether a way to another spot makes sense from here */
  leads = (_to: string) => true;
  onLook = (_dx: number, _dy: number) => {};
  onNothing = (_item: Item | null) => {};
  onBack = () => {};
  /** something is held up in front of the eye: it gets every tap and drag */
  held: { drag: (dx: number, dy: number) => void; tap: () => void } | null = null;
  private down: { id: number; x: number; y: number; lx: number; ly: number; t: number; hot: Hot | null; hit: THREE.Vector3; drag: Drag | null; far: boolean } | null = null;
  private fingers = new Map<number, { x: number; y: number }>();
  private pinch = 0;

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
  add(id: string, parent: THREE.Object3D, size: V3, at: V3, o: { at: string[]; on?: () => boolean; tap?: Hot['tap']; drag?: Hot['drag']; rot?: V3; first?: boolean }): Hot {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), MAT);
    mesh.position.set(...at); if (o.rot) mesh.rotation.set(...o.rot);
    mesh.layers.set(LAYER);
    parent.add(mesh);
    const h: Hot = { id, at: o.at, mesh, on: o.on ?? (() => true), tap: o.tap, drag: o.drag, first: o.first };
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
    const here = this.spot(), floor = this.floor();
    return this.among(x, y, reach, (h) => h.at.includes(here)) ?? (floor && floor !== here ? this.among(x, y, reach, (h) => h.at.includes(floor) && (!h.to || this.leads(h.to()))) : null);
  }
  private among(x: number, y: number, reach: number, of: (h: Hot) => boolean): { hot: Hot; hit: THREE.Vector3 } | null {
    const list = this.hots.filter((h) => of(h) && h.on()).map((h) => h.mesh);
    const at = (px: number, py: number) => { this.ray(px, py); const l = this.caster.intersectObjects(list, false); return l.find((h) => (h.object.userData.hot as Hot).first) ?? l[0]; };
    let i = at(x, y);
    for (const r of reach ? [reach * 0.5, reach] : []) for (let k = 0; k < 8 && !i; k++) i = at(x + Math.cos(k * 0.785) * r, y + Math.sin(k * 0.785) * r);
    return i ? { hot: i.object.userData.hot as Hot, hit: i.point.clone() } : null;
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
    const u = this.free() && !this.held ? this.under(e.clientX, e.clientY, e.pointerType === 'touch' ? 16 : 0) : null;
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
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < (e.pointerType === 'touch' ? 9 : 5)) return;
      d.far = true;
      if (!this.held && d.hot?.drag) d.drag = d.hot.drag(d.hit, this.ray(d.x, d.y).clone());
    }
    d.lx = e.clientX; d.ly = e.clientY;
    if (this.held) this.held.drag(dx, dy);
    else if (d.drag) d.drag.move(dx, dy, this.ray(e.clientX, e.clientY), e.pointerType === 'touch');
    else if (this.free()) this.onLook(dx, dy);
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
