// Framing rule (user's note): no face-only close-ups. Every shot whose subject is a character keeps at least a
// medium-wide framing (head to feet / to the table): the camera is pushed back along its line of sight to a minimum
// distance and the aim drops from the face toward the middle of the body. Object inserts (aim low, at the table:
// the plate, the mushrooms) are left as they are. Smooth, so moves never kink.
import * as THREE from "three";

export const MIN_DIST = 2.7;     // with fov 40 this frames ~2 m of height at the subject: the whole bean body
const smoothMax = (d: number, m: number) => 0.5 * (d + m + Math.sqrt((d - m) * (d - m) + 0.04));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function frame(p: THREE.Vector3, l: THREE.Vector3): { p: THREE.Vector3; l: THREE.Vector3 } {
  const face = clamp01((l.y - 1.5) / 0.14);            // aimed at a face (>= 1.64) vs at the table (<= 1.5)
  if (face <= 0) return { p: p.clone(), l: l.clone() };
  const d = p.distanceTo(l);
  const d2 = d + (smoothMax(d, MIN_DIST) - d) * face;
  const close = clamp01((MIN_DIST - d) / (MIN_DIST - 1.0)) * face;
  const l2 = l.clone(); l2.y = l.y - (l.y - 1.52) * 0.75 * close;   // aim at the body, not the face
  const dir = p.clone().sub(l).normalize();
  const p2 = l2.clone().add(dir.multiplyScalar(d2));
  p2.y += (l2.y - l.y) * 0.5;                          // keep the camera height roughly level with the new aim
  return { p: p2, l: l2 };
}
export function applyFramed(cam: THREE.PerspectiveCamera, p: THREE.Vector3, l: THREE.Vector3, fov: number) {
  const r = frame(p, l);
  cam.position.copy(r.p); cam.lookAt(r.l); cam.fov = fov; cam.updateProjectionMatrix();
}
