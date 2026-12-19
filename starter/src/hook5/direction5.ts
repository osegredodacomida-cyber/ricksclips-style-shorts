// HOOK 5 s (150 f @30): "He tasted every dish before the emperor... and the emperor still died."
// Built against the reference hook ("The Ancient Jar", 0-5.1 s) beat by beat:
//   ref 0.0  hero mid-act with the gold object      -> f0   taster, spoon in his mouth, GOLD bowl (most saturated thing)
//   ref 0.67 camera punch into the object (0.4 s)  -> f17  punch into the bowl + spoon on "every dish" (front-loaded)
//   ref 2.13 0.23 s voice pause while camera moves -> f53-61 0.23 s pause while the camera settles on the emperor
//   ref 2.3  authority, symmetric, guards          -> f52  emperor on the gold throne between 2 guards, symmetric
//   ref 3.07 HARD CUT back to frame-0 framing      -> NO cut (the user wants a camera that never cuts): the camera
//                                                     FLIES back to the frame-0 framing at f104-134, one continuous move
//   ref 4.5  scare word + punch-in ("run.")        -> f95  punch-in on "died."
//   ref 5.13 first reward (the court laughs)       -> f126 the taster's sly smile at the lens (he did it)
// Word clock (frames) from the voice track public/hook5_vo.wav.
import * as THREE from "three";
import { applyFramed, FLOOR } from "./framing";
import { buildRomanHall } from "./world6";
import type { Face } from "../puppet";
import { Bean } from "./bean";
type Puppet = Bean;
import { clamp, hit, idle, lerp, minJerk, wobble } from "../anim";

export const DURATION = 150;
export const W = { he: 0, tasted: 4, every: 10, dish: 18, before: 24, the: 33, emperor: 35, emperorEnd: 53,
  and: 61, the2: 65, emperor2: 68, emperor2End: 81, still: 88, died: 95, diedEnd: 104 };
export const B = { PUNCH: 17, TRAVEL: 33, LAND: 52, DRINK: 61, SHOCK: 84, SICK: 92, FALL: 95, BACK: 104, HOME: 134, SMIRK: 126 };

const goldM = () => new THREE.MeshStandardMaterial({ color: "#f0b52c", metalness: 0.8, roughness: 0.22, emissive: "#5a3a00", emissiveIntensity: 0.25 });
const INKB = new THREE.MeshBasicMaterial({ color: "#1b1622", side: THREE.BackSide });
const ink = (m: THREE.Mesh, k = 1.06) => { const o = new THREE.Mesh(m.geometry, INKB); o.scale.setScalar(k); m.add(o); return m; };

export function goldBowl() {
  const g = new THREE.Group();
  const prof = [[0, 0], [0.06, 0], [0.07, 0.02], [0.15, 0.06], [0.19, 0.13], [0.185, 0.135]].map(([r, y]) => new THREE.Vector2(r, y));
  const bowl = ink(new THREE.Mesh(new THREE.LatheGeometry(prof, 32), goldM()), 1.05);
  (bowl.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshStandardMaterial({ color: "#e0782a", roughness: 0.25, emissive: "#6a2a00", emissiveIntensity: 0.2 }));
  soup.rotation.x = -Math.PI / 2; soup.position.y = 0.11;
  const steam = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5 }));
  steam.position.y = 0.2;
  g.add(bowl, soup, steam);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return { g, steam };
}
export function goldSpoon() {
  const g = new THREE.Group(); const m = goldM();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), m); handle.position.y = 0.12;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), m); head.scale.set(1, 0.4, 1.3); head.position.y = 0.26;
  g.add(handle, head); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  head.userData.moving = "spoon";
  return g;
}
export function goldCup() {
  const g = new THREE.Group(); const m = goldM();
  const prof = [[0, 0], [0.07, 0], [0.07, 0.015], [0.02, 0.03], [0.02, 0.1], [0.09, 0.14], [0.1, 0.24], [0.095, 0.245]].map(([r, y]) => new THREE.Vector2(r, y));
  const cup = ink(new THREE.Mesh(new THREE.LatheGeometry(prof, 28), m), 1.06);
  (cup.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const wine = new THREE.Mesh(new THREE.CircleGeometry(0.088, 20), new THREE.MeshStandardMaterial({ color: "#7a1030", roughness: 0.2 }));
  wine.rotation.x = -Math.PI / 2; wine.position.y = 0.22;
  g.add(cup, wine); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  return g;
}
export function spear() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 8), new THREE.MeshStandardMaterial({ color: "#6a3a1e" })); shaft.position.y = 0.55;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 4), new THREE.MeshStandardMaterial({ color: "#e4ecf4", metalness: 0.8, roughness: 0.25 })); tip.position.y = 1.83;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), new THREE.MeshStandardMaterial({ color: "#c8262a" })); tassel.position.y = 1.64; tassel.rotation.x = Math.PI;
  g.add(shaft, tip, tassel); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  return g;
}

export function makeWorld() {
  const room = buildRomanHall();
  const D = room.DAIS;
  // reference look: blue robe hero, emperor in dark royal robe with gold crown, guards in red with grey helmets
  // our own cast (bean bodies, long ink legs): taster in a mustard tunic with a napkin, round emperor in a purple toga
  // with a gold laurel, legionary guards with red crests
  const taster = new Bean({ outfit: "taster", tunic: "#e9b23a", accent: "#b8322a", height: 1.55, seed: 3 });
  const emperor = new Bean({ outfit: "emperor", tunic: "#6a2d8c", accent: "#e9c24a", height: 1.7, wide: 1.45, seed: 11, stubble: true });
  const guardA = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.75, seed: 5, moustache: true });
  const guardB = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.72, seed: 14 });
  taster.group.position.set(-0.95, 0, 1.55);
  emperor.group.position.set(0, D, -5.0);
  guardA.group.position.set(-0.98, D, -4.8);
  guardB.group.position.set(0.98, D, -4.8);
  for (const [p, n] of [[taster, "taster"], [emperor, "emperor"], [guardA, "guardA"], [guardB, "guardB"]] as [Puppet, string][]) { p.group.userData.actor = n; room.scene.add(p.group); }
  const bowl = goldBowl(); taster.hand[0].add(bowl.g);
  const spoon = goldSpoon(); taster.hand[1].add(spoon);
  const cup = goldCup(); room.scene.add(cup);
  const spA = spear(); guardA.hand[0].add(spA);
  const spB = spear(); guardB.hand[1].add(spB);
  return { room, taster, emperor, guardA, guardB, bowl, spoon, cup, spA, spB, actors: [taster, emperor, guardA, guardB] };
}
export type World = ReturnType<typeof makeWorld>;

// ------------------------------------------------------------------ CAMERA
// One continuous take. Each move is eased; punches are FRONT-LOADED (fast start, long settle) like the reference's
// hook punch (speed 2, 11, 30, 67, 53, 8 px/f); glides are symmetric; holds creep (never a dead camera).
type Key = { p: number[]; l: number[]; fov: number };
const K: Record<string, Key> = {
  home0: { p: [-0.62, 1.4, 5.05], l: [-1.0, 1.1, 1.5], fov: 40 },
  home1: { p: [-0.7, 1.3, 4.6], l: [-1.0, 1.03, 1.5], fov: 40 },
  bowl: { p: [-0.84, 1.3, 3.6], l: [-0.96, 1.08, 1.5], fov: 40 },           // punch: face + gold bowl, ~25 % of the frame
  court: { p: [0, 2.05, 0.6], l: [0, 1.42, -5.0], fov: 46 },                 // symmetric emperor + guards + throne (reference 2.27-3.07 s)
  emp: { p: [0, 1.82, -1.55], l: [0, 1.5, -5.0], fov: 40 },                  // he drinks: medium, guards at the edges
  died: { p: [0, 1.62, -2.65], l: [0, 1.3, -5.0], fov: 40 },
  homeEnd: { p: [-0.5, 1.48, 4.05], l: [-0.9, 1.16, 1.55], fov: 40 },         // back to the frame-0 framing: taster full figure
};
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);        // front-loaded: peak speed in the first frames
const bez = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, t: number) =>
  a.clone().multiplyScalar((1 - t) * (1 - t)).add(c.clone().multiplyScalar(2 * (1 - t) * t)).add(b.clone().multiplyScalar(t * t));
function seg(f: number, f0: number, f1: number, A: Key, Bk: Key, ease: (t: number) => number, ctrl?: number[]) {
  const t = ease((f - f0) / (f1 - f0));
  const p = ctrl ? bez(V(A.p), V(ctrl), V(Bk.p), t) : V(A.p).lerp(V(Bk.p), t);
  return { p, l: V(A.l).lerp(V(Bk.l), t), fov: lerp(A.fov, Bk.fov, t) };
}
/** creep toward the look point: +0.15-0.3 % per frame, the reference's "never frozen" hold */
const creep = (c: { p: THREE.Vector3; l: THREE.Vector3; fov: number }, frames: number, rate = 0.006) => {
  c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c;
};
export function cameraAt(f: number, cam: THREE.PerspectiveCamera) {
  const TR0 = 31, TR1 = 57, PUSH0 = 57, PUSH1 = 97;
  const at = (k: Key, frames: number, rate: number) => { const c = creep({ p: V(k.p), l: V(k.l), fov: k.fov }, frames, rate); return { p: c.p.toArray(), l: c.l.toArray(), fov: c.fov }; };
  let c;
  if (f < TR0) c = seg(f, -8, TR0, K.home0, K.bowl, minJerk);                                           // one slow, calm push in on the taster (already moving at f0)
  else if (f < TR1) c = seg(f, TR0, TR1, K.bowl, K.court, minJerk, [0.4, 2.9, 3.4]); // drone rise up and past his shoulder, down the hall
  else if (f < PUSH0) c = creep(seg(f, TR1, TR1 + 1, K.court, K.court, minJerk), f - TR1, 0.008);
  else if (f < B.FALL) c = seg(f, PUSH0, PUSH1, at(K.court, PUSH0 - TR1, 0.008), K.emp, minJerk);     // slow push in while he drinks
  else if (f < B.BACK) { const from = seg(B.FALL, PUSH0, PUSH1, at(K.court, PUSH0 - TR1, 0.008), K.emp, minJerk); c = seg(f, B.FALL, B.FALL + 9, { p: from.p.toArray(), l: from.l.toArray(), fov: from.fov }, K.died, easeOutPunch); } // punch on "died."
  else if (f < B.HOME) {
    // fly BACKWARD down the hall: the gaze stays on the dead emperor and the guards while the cup flies at the lens,
    // then turns to the taster as the drone rises over him and settles in the frame-0 framing (no cut, no empty frame)
    const t = (f - B.BACK) / (B.HOME - B.BACK);
    c = seg(f, B.BACK, B.HOME, K.died, K.homeEnd, minJerk, [0.45, 2.6, 0.4]);
    const lt = minJerk(clamp((t - 0.5) / 0.5));
    c.l = V(K.died.l).lerp(V(K.homeEnd.l), lt);
  }
  else c = creep(seg(f, B.HOME, B.HOME + 1, K.homeEnd, K.homeEnd, minJerk), f - B.HOME, 0.005);
  applyFramed(cam, c.p, c.l, c.fov, FLOOR);
}

// ------------------------------------------------------------------ ACTING
export const SH = (p: Puppet, side: 0 | 1) => ({ x: (side ? 1 : -1) * p.halfWidth * 0.92 / p.H, y: p.shoulderY });
// acting targets were written for the old card body (shoulder 0.52, mouth 0.63); map them onto the bean body
export const MAPY = (y: number) => 0.1 + 1.095 * y;
export const rel = (p: Puppet, side: 0 | 1, x: number, y: number) => { const s = SH(p, side); return [x - s.x, MAPY(y) - s.y] as const; };
export function reach(tx: number, ty: number, bendOut: number): [number, number] {
  const L1 = 0.15, L2 = 0.14;
  const d = clamp(Math.hypot(tx, ty), 0.02, L1 + L2 - 0.001);
  const cph = clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const phi = bendOut * Math.acos(cph);
  return [Math.atan2(tx, -ty) - Math.atan2(L2 * Math.sin(phi), L1 + L2 * Math.cos(phi)), phi];
}
export const mix2 = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function poseTaster(f: number, Wd: World, cam: THREE.Camera) {
  const T = Wd.taster;
  const bowlHold = reach(...rel(T, 0, -0.02, 0.42), -1);
  // spoon cycle: bowl -> mouth every 20 f (calm, savouring); the spoon reaches his mouth on "tasted" (f6) and "before" (f26)
  const cyc = ((f + 4) % 20) / 20, up = Math.sin(cyc * Math.PI);
  const mouth = rel(T, 1, 0.02, 0.63), bowlPt = rel(T, 1, -0.02, 0.45);
  let armR = reach(lerp(bowlPt[0], mouth[0], up), lerp(bowlPt[1], mouth[1], up), 1);
  let armL = bowlHold;
  let face: Face = up > 0.55 ? "yum" : "chew";   // eyes close with pleasure as the spoon arrives, chews on the way back
  let sy = 1 + 0.035 * Math.sin(f * 0.31), headTilt = 0.07 * Math.sin(f * 0.16), lean = 0.035 * Math.sin(f * 0.12), yaw = 0;
  // "every dish": a fast greedy double spoonful, eyes closed with pleasure (the sentence = what we see)
  // when the camera comes back: he stops, lowers the spoon, looks at the lens and smiles slyly (the clue: he did it)
  if (f >= B.SMIRK - 8) {
    const k = hit(f, B.SMIRK - 6, { antic: 3, act: 2, settle: 8, dip: 0.15, over: 0.25 });
    const rest = reach(...rel(T, 1, 0.06, 0.44), 1);
    armR = mix2(armR, rest, clamp(k, 0, 1));
    face = f < B.SMIRK ? "calm" : "smirk";
    sy = 1 + 0.05 * (clamp(k, -0.2, 1.25) - 1) * (f > B.SMIRK ? 1 : 0) + 0.012 * idle(f, 3);
    headTilt = 0.1 * clamp(k, 0, 1.2) + 0.02 * idle(f, 3); lean = 0.06 * clamp(k, 0, 1.2); // leans in to the lens, conspiratorial
    if (f > B.SMIRK + 8) { armL = mix2(bowlHold, reach(...rel(T, 0, -0.08, 0.36), -1), 0.3 + 0.1 * Math.sin(f * 0.2)); headTilt += 0.04 * Math.sin((f - B.SMIRK) * 0.25); }
  }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, yaw });
  Wd.spoon.rotation.z = -(armR[0] + armR[1]) + 0.35;
  Wd.bowl.g.rotation.z = -(armL[0] + armL[1]); Wd.bowl.g.position.set(0.02, -0.04, 0.05); // bowl stays level in the hand
  Wd.bowl.steam.position.y = 0.2 + 0.05 * Math.sin(f * 0.3); (Wd.bowl.steam.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.15 * Math.sin(f * 0.4);
}

function poseEmperor(f: number, Wd: World, cam: THREE.Camera) {
  const E = Wd.emperor;
  const cupHold = reach(...rel(E, 1, 0.12, 0.44), 1);
  const cupMouth = reach(...rel(E, 1, 0.03, 0.64), 1);
  let armR = cupHold, armL = reach(...rel(E, 0, -0.14, 0.4), -1);
  let face: Face = "calm", lean = 0.02 * idle(f, 11), sy = 1 + 0.012 * idle(f, 11), headTilt = 0.03 * idle(f, 11), headDrop = 0, roll = 0;
  // "before the emperor": he raises the cup to the taster, smug and safe (toast), 3-beat gesture
  const toast = hit(f, W.emperor - 2, { antic: 4, act: 3, settle: 9, dip: 0.15, over: 0.2 });
  if (f >= W.emperor - 2 && f < B.DRINK) { const sw = f > W.emperor + 10 ? 1 : 0; // smug: swirls the wine in the raised cup, chin up, a little shoulder bounce
    armR = mix2(cupHold, reach(...rel(E, 1, 0.2 + 0.03 * sw * Math.sin(f * 0.7), 0.62 + 0.025 * sw * Math.cos(f * 0.7)), 1), clamp(toast, -0.1, 1.15)); face = f < W.emperor + 4 ? "calm" : "smug"; headTilt += 0.06 * clamp(toast, 0, 1) + 0.05 * sw * Math.sin(f * 0.35); sy += 0.025 * sw * Math.abs(Math.sin(f * 0.35)); }
  // "and the emperor": he drinks, head back, a long gulp; then lowers the cup
  if (f >= B.DRINK && f < B.SHOCK) {
    const d = clamp((f - B.DRINK) / 6), back = f > W.emperor2End - 2 ? clamp((f - W.emperor2End + 2) / 4) : 0;
    armR = mix2(mix2(reach(...rel(E, 1, 0.2, 0.62), 1), cupMouth, minJerk(d)), cupHold, minJerk(back));
    face = "yum"; headTilt = -0.12 * minJerk(d) * (1 - back); lean = -0.06 * minJerk(d) * (1 - back);
    sy = 1 + 0.03 * Math.sin((f - B.DRINK) * 0.9) * (1 - back); // gulps
  }
  // the dramatic pause: eyes snap open (expression change under a beat), body stiffens
  if (f >= B.SHOCK && f < B.FALL) {
    face = f < B.SICK ? "shock" : "sick";
    const s = hit(f, B.SHOCK, { antic: 1, act: 2, settle: 6, dip: 0, over: 0.3 });
    sy = 1 + 0.06 * clamp(s, 0, 1.3); armL = mix2(armL, reach(...rel(E, 0, -0.05, 0.58), -1), clamp(s, 0, 1)); // hand to his throat
    headTilt = 0.05 * Math.sin(f * 1.3) * (f >= B.SICK ? 1 : 0.3);
  }
  // "died.": topples back into the throne, overshoot and bounce, arms fly out, then one comic leg twitch
  if (f >= B.FALL) {
    face = "sick";
    const k = hit(f, B.FALL - 3, { antic: 3, act: 3, settle: 10, dip: 0.15, over: 0.18 });
    const kk = clamp(k, -0.2, 1.2);
    lean = -0.22 * kk; roll = 0.19 * kk; sy = 1 - 0.14 * kk; headDrop = 0.25 * clamp(k, 0, 1); // slumps sideways into the throne
    headTilt = 0.35 * clamp(k, 0, 1.1) + 0.05 * wobble(f, B.FALL + 6, 0.5, 6);
    armL = mix2(armL, [-1.9, -0.4], clamp(kk, 0, 1)); armR = mix2(armR, [1.9, 0.4], clamp(kk, 0, 1));
    const tw = Math.max(0, wobble(f, 118, 0.9, 3)) + Math.max(0, wobble(f, 136, 0.9, 3));
    sy += 0.03 * tw;
  }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, headDrop, roll });
}

/** The gold cup: in his hand until FALL, then flies up and lands on the dais steps, bounces and rolls. */
function cupAt(f: number, Wd: World, cam: THREE.Camera) {
  const hand = new THREE.Vector3();
  if (f < B.FALL) {
    Wd.room.scene.updateMatrixWorld(true); Wd.emperor.hand[1].getWorldPosition(hand);
    Wd.cup.position.copy(hand).add(new THREE.Vector3(0, -0.02, 0.06));
    const tilt = f >= B.DRINK && f < B.SHOCK ? -1.2 * minJerk(clamp((f - B.DRINK) / 6)) * (f > W.emperor2End - 2 ? 1 - clamp((f - W.emperor2End + 2) / 4) : 1) : 0;
    Wd.cup.rotation.set(0, 0, tilt);
    return;
  }
  poseEmperor(B.FALL, Wd, cam); Wd.room.scene.updateMatrixWorld(true); Wd.emperor.hand[1].getWorldPosition(hand);
  poseEmperor(f, Wd, cam);
  const p0 = hand.add(new THREE.Vector3(0, -0.02, 0.06));
  // it flies the length of the hall and lands at the taster's feet: the camera follows it home (no cut)
  const t = (f - B.FALL) / 30, tl = 0.9;
  const land = new THREE.Vector3(-0.55, 0.02, 1.15);
  const vx = (land.x - p0.x) / tl, vz = (land.z - p0.z) / tl, g = 9.8, vy = (land.y - p0.y + 0.5 * g * tl * tl) / tl;
  if (t < tl) { Wd.cup.position.set(p0.x + vx * t, p0.y + vy * t - 0.5 * g * t * t, p0.z + vz * t); Wd.cup.rotation.set(t * 11, 0, -t * 14); }
  else {
    const s = t - tl, roll = clamp(s / 0.7);
    Wd.cup.position.set(land.x + 0.08 * minJerk(roll), land.y + 0.07 + Math.abs(Math.sin(s * 13)) * 0.16 * Math.exp(-s * 6), land.z + 0.22 * minJerk(roll));
    Wd.cup.rotation.set(Math.PI / 2, 0, -roll * 5);
  }
}

export function direct(f: number, Wd: World, cam: THREE.Camera) {
  poseTaster(f, Wd, cam);
  poseEmperor(f, Wd, cam);
  cupAt(f, Wd, cam);
  // GUARDS: same uniform, different faces; at attention, then react to the death in a chain (+6 f, +9 f)
  for (const [G, side, d, seed] of [[Wd.guardA, 0, 6, 5], [Wd.guardB, 1, 9, 14]] as [Puppet, 0 | 1, number, number][]) {
    const r = hit(f, B.FALL + d, { antic: 2, act: 2, settle: 8, dip: 0.1, over: 0.3 });
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9];
    const other: [number, number] = [-sgn * -0.15, sgn * -0.1];
    const jumpArm: [number, number] = [sgn * 1.2, -sgn * 0.6];
    G.setFace(f < B.FALL + d ? "calm" : "shock");
    const arm = hold;
    const free = mix2([sgn * -0.15 * -1, 0], jumpArm, clamp(r, 0, 1.2));
    G.update(cam, {
      armL: side ? free : arm, armR: side ? arm : free,
      sy: 1 + 0.08 * Math.max(0, wobble(f, B.FALL + d, 0.5, 5)) + 0.01 * idle(f, seed),
      lean: -0.08 * clamp(r, 0, 1.1) * (side ? -1 : 1) * 0.5 + 0.012 * idle(f, seed + 1),
      headTilt: 0.02 * idle(f, seed) + 0.12 * Math.max(0, wobble(f, B.FALL + d, 0.4, 7)),
    });
    void other;
    const sp = side ? Wd.spB : Wd.spA;
    sp.rotation.z = -(arm[0] + arm[1]) + (f > B.FALL + d ? sgn * 0.08 * wobble(f, B.FALL + d, 0.6, 8) : 0);
    sp.position.z = 0.05;
  }
  Wd.room.update(f);
}
