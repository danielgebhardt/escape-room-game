/** A round pane of glass in a brass ring, with a weather asleep in it. */
import * as THREE from 'three';
import { cyl, Kit, torus } from '../gfx/geo.ts';
import type { Mats } from '../gfx/mats.ts';
import type { Thing } from './thing.ts';

export function paneModel(m: Mats, color: number, deep: number): THREE.Group {
  const k = new Kit();
  k.add(m.brass, torus(0.044, 0.0034, 56, 10));
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; k.add(m.oldbrass, cyl(0.0032, 0.007, 12), { at: [Math.cos(a) * 0.046, Math.sin(a) * 0.046, 0], rot: [0, 0, a - Math.PI / 2] }); }
  const g = k.build();
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.043, 48), new THREE.MeshPhysicalMaterial({ color, emissive: deep, emissiveIntensity: 0.7, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide }));
  g.add(glass);
  return g;
}
export const pane = (name: string, line: string, color: number, deep: number): Thing => ({ name, line, pose: [-0.15, 0.45, 0.1, 1], model: (m) => paneModel(m, color, deep) });
