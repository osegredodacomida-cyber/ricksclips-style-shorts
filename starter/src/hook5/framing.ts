// Framing rule (user's note): no face-only close-ups. Every shot whose subject is a character keeps at least a
// medium-wide framing (head to feet / to the table): the camera is pushed back along its line of sight to a minimum
// distance and the aim drops from the face toward the middle of the body. Object inserts (aim low, at the table:
// the plate, the mushrooms) are left as they are. Smooth, so moves never kink.
import * as THREE from "three";

export const VIEW_H = 2.35;      // at least this much height (m) visible at the subject: a whole bean, head to feet, with air
const minDist = (fov: number) => VIEW_H / (2 * Math.tan((fov * Math.PI) / 360));   // fov 40 -> 3.23 m
const smoothMax = (d: number, m: number) => 0.5 * (d + m + Math.sqrt((d - m) * (d - m) + 0.04));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export type FrameOpts = { lo: number; hi: number; drop: number };   // aim heights that mean "a face", and how far to lower the aim
const DAIS: FrameOpts = { lo: 1.5, hi: 1.64, drop: 0.5 };
export const FLOOR: FrameOpts = { lo: 0.98, hi: 1.08, drop: 0.3 };   // the hook: the taster stands on the floor
export function frame(p: THREE.Vector3, l: THREE.Vector3, fov: number, o: FrameOpts = DAIS): { p: THREE.Vector3; l: THREE.Vector3 } {
  const face = clamp01((l.y - o.lo) / (o.hi - o.lo));            // aimed at a face (>= 1.64) vs at the table (<= 1.5)
  if (face <= 0) return { p: p.clone(), l: l.clone() };
  const d = p.distanceTo(l);
  const MIN_DIST = minDist(fov);
  const d2 = d + (smoothMax(d, MIN_DIST) - d) * face;
  const close = clamp01((MIN_DIST - d) / (MIN_DIST - 1.2)) * face;
  const l2 = l.clone(); l2.y = l.y - Math.max(0, Math.min(o.drop, l.y - (o.lo - 0.14))) * Math.min(1, 1.6 * close);   // aim at the middle of the body
  const dir = p.clone().sub(l).normalize();
  const p2 = l2.clone().add(dir.multiplyScalar(d2));
  p2.y += (l2.y - l.y) * 0.5;                          // keep the camera height roughly level with the new aim
  return { p: p2, l: l2 };
}
export function applyFramed(cam: THREE.PerspectiveCamera, p: THREE.Vector3, l: THREE.Vector3, fov: number, o?: FrameOpts) {
  const r = frame(p, l, fov, o);
  cam.position.copy(r.p); cam.lookAt(r.l); cam.fov = fov; cam.updateProjectionMatrix();
}
