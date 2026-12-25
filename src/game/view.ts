/** The eye: goes from spot to spot, looks about, and keeps the lens on what matters. */
import * as THREE from 'three';
import type { Engine } from '../core/engine.ts';
import { ease, tween } from '../core/tween.ts';
import { clamp, DEG, lerp } from '../gfx/geo.ts';
import { pose, type Bounds, type Pose, type Spot } from './spots.ts';

const near = (a: number, b: number) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b));
export class View {
  spot: Spot;
  /** how far you look aside from where the spot points, in radians */
  turn = 0;
  nod = 0;
  /** the same, where you are heading: the eye follows with a little weight */
  private wantTurn = 0;
  private wantNod = 0;
  moving = false;
  /** something held in front of the eye takes the focus */
  held = 0;
  private p: Pose;
  onMove: () => void = () => {};
  constructor(private e: Engine, private spots: Record<string, Spot>, private box: Bounds) { this.spot = spots.hub; this.p = pose(this.spot, e.camera.aspect, box); this.apply(); }

  resize() { if (!this.moving) { this.p = pose(this.spot, this.e.camera.aspect, this.box); this.apply(); } }
  private limit() {
    if (this.spot.free) { this.wantNod = clamp(this.wantNod, -0.75, 0.75); return; }
    // on a tall screen a spot may not show all of its width: let the player look further
    const y = (this.spot.yaw ?? 12) * DEG, n = (this.spot.pitch ?? 10) * DEG;
    this.wantTurn = clamp(this.wantTurn, -y, y); this.wantNod = clamp(this.wantNod, -n, n);
  }
  /** a drag of the finger over empty space */
  look(dx: number, dy: number) {
    const k = (this.e.camera.fov * DEG) / innerHeight * (this.spot.free ? 1.25 : 1);
    this.wantTurn += dx * k; this.wantNod += dy * k;
    this.limit();
  }
  /** Look at a point of the room from where you are. */
  face(to: THREE.Vector3) {
    const d = to.clone().sub(this.p.pos).normalize();
    this.wantTurn = this.turn = near(Math.atan2(-d.x, -d.z), this.p.yaw) - this.p.yaw;
    this.wantNod = this.nod = clamp(Math.asin(d.y) - this.p.pitch, -0.35, 0.35);
    this.apply();
  }
  /** Turns to a point as far as this spot allows, without a jump. */
  show(to: THREE.Vector3) {
    const d = to.clone().sub(this.p.pos).normalize();
    this.wantTurn = near(Math.atan2(-d.x, -d.z), this.p.yaw) - this.p.yaw; this.limit();
  }
  get settled() { return !this.moving && Math.abs(this.turn - this.wantTurn) < 0.0004 && Math.abs(this.nod - this.wantNod) < 0.0004; }
  tick(dt: number) {
    if (this.moving) return;
    const k = 1 - Math.exp(-dt * 16);
    this.turn = lerp(this.turn, this.wantTurn, k); this.nod = lerp(this.nod, this.wantNod, k);
    this.apply();
  }
  private apply() {
    const c = this.e.camera, p = this.p;
    c.rotation.order = 'YXZ';
    c.position.copy(p.pos); c.rotation.set(p.pitch + this.nod, p.yaw + this.turn, 0);
    if (Math.abs(c.fov - p.fov) > 1e-4) { c.fov = p.fov; c.updateProjectionMatrix(); }
    c.updateMatrixWorld();
    this.e.focus = lerp(p.focus, 0.42, this.held);
    const b = this.spot.free ? 0.12 : this.spot.blur ?? 0.7;
    this.e.dofOn = lerp(b, 1.3, this.held);
    this.e.soft = lerp(this.spot.free ? 2.2 : 1.1, 0.5, this.held);
  }
  /** Walks over to a spot. `faceTo`: what to look at once there, in the middle of the room. */
  async go(id: string, o: { time?: number; faceTo?: THREE.Vector3 } = {}) {
    const s = this.spots[id], a = { ...this.p, pos: this.p.pos.clone(), yaw: this.p.yaw + this.turn, pitch: this.p.pitch + this.nod };
    const b = pose(s, this.e.camera.aspect, this.box);
    let turn = 0, nod = 0;
    if (s.free && o.faceTo) { const d = o.faceTo.clone().sub(b.pos).normalize(); turn = Math.atan2(-d.x, -d.z) - b.yaw; nod = clamp(Math.asin(d.y) - b.pitch, -0.2, 0.2); }
    const yaw = near(b.yaw + turn, a.yaw), pitch = b.pitch + nod, far = a.pos.distanceTo(b.pos);
    // a little towards the middle of the room, so as not to walk through the furniture
    const mid = a.pos.clone().add(b.pos).multiplyScalar(0.5); mid.x = lerp(mid.x, this.box.mid[0], Math.min(0.5, far * 0.12)); mid.z = lerp(mid.z, this.box.mid[1], Math.min(0.5, far * 0.12));
    this.moving = true; this.onMove();
    const steps = far > 1 ? 0.012 : 0;
    this.spot = s;
    await tween(o.time ?? clamp(0.55 + far * 0.28 + Math.abs(yaw - a.yaw) * 0.12, 0.6, 1.7), (k) => {
      const q = 1 - k;
      this.p.pos.set(0, 0, 0).addScaledVector(a.pos, q * q).addScaledVector(mid, 2 * q * k).addScaledVector(b.pos, k * k);
      this.p.pos.y += Math.abs(Math.sin(k * far * 4.2)) * steps * Math.sin(k * Math.PI);
      this.p.yaw = lerp(a.yaw, yaw, k); this.p.pitch = lerp(a.pitch, pitch, k); this.p.fov = lerp(a.fov, b.fov, k); this.p.focus = lerp(a.focus, b.focus, k);
      this.turn = this.nod = this.wantTurn = this.wantNod = 0;
      this.apply();
    }, ease.io);
    this.p = pose(s, this.e.camera.aspect, this.box);
    this.turn = this.wantTurn = turn; this.nod = this.wantNod = nod;
    this.moving = false;
    this.apply(); this.onMove();
  }
  /** Turns the eye to something for a moment, without walking there; the promise is kept once it looks there. `back` returns. */
  async glance(to: THREE.Vector3, fov: number, time = 0.9): Promise<() => Promise<void>> {
    const s0 = { yaw: this.p.yaw + this.turn, pitch: this.p.pitch + this.nod, fov: this.p.fov, focus: this.p.focus };
    const d = to.clone().sub(this.p.pos), l = d.length(); d.divideScalar(l);
    const s1 = { yaw: near(Math.atan2(-d.x, -d.z), s0.yaw), pitch: Math.asin(d.y), fov, focus: l };
    const run = (a: typeof s0, b: typeof s0) => tween(time, (k) => { this.turn = this.nod = 0; this.p.yaw = lerp(a.yaw, b.yaw, k); this.p.pitch = lerp(a.pitch, b.pitch, k); this.p.fov = lerp(a.fov, b.fov, k); this.p.focus = lerp(a.focus, b.focus, k); this.apply(); });
    this.moving = true; this.onMove();
    await run(s0, s1);
    return async () => {
      await run(s1, s0);
      this.p = pose(this.spot, this.e.camera.aspect, this.box);
      this.turn = this.wantTurn = s0.yaw - this.p.yaw; this.nod = this.wantNod = s0.pitch - this.p.pitch;
      this.moving = false; this.limit(); this.apply(); this.onMove();
    };
  }
}
