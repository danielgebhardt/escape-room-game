import type * as THREE from 'three';
import type { Mats } from '../gfx/mats.ts';

/** Something you can carry. */
export interface Thing {
  name: string;
  /** what you think while holding it up; empty for papers, which are read instead */
  line: string;
  /** how it is turned for its picture (x, y, z), and how big it is held: its longest side should come to about 0.1 after this */
  pose: [number, number, number, number];
  /** built around 0,0,0, in metres */
  model: (m: Mats) => THREE.Object3D;
}
