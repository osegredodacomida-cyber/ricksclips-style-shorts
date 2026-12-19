// PART 6 (global ~43.6 - 51 s): "Then the doctor rushed in: 'Don't worry, Your Majesty! I'll make you throw it all
// up!' And he pushed a feather down the emperor's throat."
// Continues part 5 without a cut (the court is still frozen). Reference functions: a new character enters with
// energy (runs up the hall, leaps the table — the court's heads follow him), his line played big and reassuring in
// a two-shot, then the act in a close-up, and the last beat gives the doctor a sly look (he is in on it — the
// reveal in part 7 pays it off).
import * as THREE from "three";
import { applyFramed } from "./framing";
import { Bean, type BFace } from "./bean";
import { clamp, hit, idle, lerp, minJerk } from "../anim";
import { reach, rel, mix2 } from "./direction5";
import { cameraAt5, direct5, makeWorld5, DURATION5, rawCam5 } from "./direction_p5";
import { makeCanvas } from "../anim";
import WORDS from "./p6_words.json";

export const DURATION6 = Math.ceil(WORDS.dur * 30) + 1;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
export const W6 = {
  then: wt(0), doctor: wt(2), rushed: wt(3), in: wt(4), dont: wt(5), worry: wt(6), majesty: wt(8), ill: wt(9), throw: wt(12),
  up: wt(15), qEnd: fr(WORDS.words[16].t - 0.4), and: wt(16), pushed: wt(18), feather: wt(20), down: wt(21), emperors: wt(23), throat: wt(24),
  end: fr(WORDS.dur - 0.6),
};
export const CAPS6: { f: number; w: string; c?: string }[] = [
  { f: W6.then, w: "Then the" }, { f: W6.doctor, w: "doctor", c: "#7fc8ff" }, { f: W6.rushed, w: "rushed in:" },
  { f: W6.dont, w: "\"Don't worry," }, { f: W6.majesty - 4, w: "Your Majesty!", c: "#ffd23a" },
  { f: W6.ill, w: "I'll make you" }, { f: W6.throw, w: "throw it" }, { f: W6.throw + 10, w: "all up!\"", c: "#8be04a" },
  { f: W6.and, w: "And he pushed" }, { f: W6.feather - 2, w: "a feather", c: "#ffffff" }, { f: W6.down, w: "down the" },
  { f: W6.emperors, w: "emperor's" }, { f: W6.throat, w: "throat.", c: "#ff4a3d" },
];

function featherProp() {
  const [c, g] = makeCanvas(128, 512);
  // vane: a long leaf shape, white with grey barbs, ink outline, quill down the middle
  const vane = () => { g.beginPath(); g.moveTo(64, 30); g.bezierCurveTo(120, 120, 118, 330, 70, 440); g.lineTo(58, 440); g.bezierCurveTo(10, 330, 8, 120, 64, 30); };
  g.fillStyle = "#fbf8f2"; vane(); g.fill();
  g.strokeStyle = "rgba(120,120,140,0.6)"; g.lineWidth = 3;
  for (let y = 70; y < 430; y += 18) { g.beginPath(); g.moveTo(64, y + 12); g.lineTo(22 + (y > 300 ? (y - 300) * 0.2 : 0), y - 8); g.moveTo(64, y + 12); g.lineTo(106 - (y > 300 ? (y - 300) * 0.2 : 0), y - 8); g.stroke(); }
  g.strokeStyle = "#1b1622"; g.lineWidth = 7; vane(); g.stroke();
  g.strokeStyle = "#d8c9a8"; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 20); g.lineTo(64, 505); g.stroke();
  g.strokeStyle = "#1b1622"; g.lineWidth = 2; g.beginPath(); g.moveTo(61, 20); g.lineTo(61, 505); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.36), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
  plane.position.y = 0.18;                        // pivot at the quill end
  const pivot = new THREE.Group(); pivot.add(plane);
  const g2 = new THREE.Group(); g2.add(pivot);
  return { group: g2, pivot };
}

export function makeWorld6() {
  const W = makeWorld5();
  const D = W.room.DAIS;
  // the state part 5 ended in (the mushroom eaten, the cup on the floor)
  const tmp = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100);
  cameraAt5(DURATION5 - 1, tmp); direct5(DURATION5 - 1, W, tmp);
  const doctor = new Bean({ outfit: "doctor", tunic: "#f4f1ea", accent: "#2a5aa8", hair: "#b8b0bc", height: 1.6, wide: 1.05, seed: 53, moustache: true });
  doctor.group.userData.actor = "doctor"; W.room.scene.add(doctor.group);
  const feather = featherProp(); W.room.scene.add(feather.group);
  return { ...W, doctor, feather, D, actors: [...W.actors, doctor] };
}
export type World6 = ReturnType<typeof makeWorld6>;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.0045): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
const START: Cam = rawCam5(DURATION5);
const K: Record<string, Key> = {
  run: { p: [0.05, 2.35, -0.9], l: [-0.05, 1.25, -4.3], fov: 48 },      // he runs up the hall and leaps the table
  two: { p: [-0.28, 1.98, -3.1], l: [-0.24, 1.76, -4.95], fov: 40 },    // the doctor and the emperor
  doc: { p: [-0.44, 1.96, -3.65], l: [-0.48, 1.86, -4.9], fov: 40 },     // punch: "Your Majesty!"
  two2: { p: [-0.26, 2.0, -3.0], l: [-0.22, 1.8, -4.95], fov: 40 },    // "throw it all up!" with the feather up
  push: { p: [-0.1, 1.98, -3.7], l: [-0.1, 1.9, -5.0], fov: 40 },       // the feather goes in
  sly: { p: [-0.3, 1.98, -3.35], l: [-0.28, 1.84, -4.95], fov: 40 },    // the doctor's sly look
};
const MOVES: [number, number, string, (t: number) => number][] = [
  [0, W6.in + 6, "run", minJerk],
  [W6.in + 14, W6.dont + 4, "two", minJerk],
  [W6.majesty - 3, W6.majesty + 6, "doc", easeOutPunch],
  [W6.ill - 2, W6.throw + 2, "two2", minJerk],
  [W6.and - 4, W6.pushed + 4, "push", minJerk],
  [W6.throat + 2, W6.throat + 16, "sly", minJerk],
];
export function cameraAt6(f: number, cam: THREE.PerspectiveCamera) {
  let c: Cam = { p: START.p.clone(), l: START.l.clone(), fov: START.fov };
  for (let i = 0; i < MOVES.length; i++) {
    const [f0, f1, k, ease] = MOVES[i];
    if (f < f0) break;
    const prev = c, target = at(K[k]);
    if (f < f1) { c = mixCam(prev, target, ease((f - f0) / (f1 - f0))); return apply(cam, c); }
    const holdEnd = MOVES[i + 1] ? MOVES[i + 1][0] : 99999;
    c = creep(target, Math.min(f, holdEnd) - f1);
    if (f < holdEnd) return apply(cam, c);
  }
  return apply(cam, c);
}
let RAW: Cam | null = null;
/** the camera before the framing rule: the next part starts from exactly this, so the seam has no jump */
export function rawCam6(f: number) { cameraAt6(f, new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100)); const r = RAW!; return { p: r.p.clone(), l: r.l.clone(), fov: r.fov }; }
function apply(cam: THREE.PerspectiveCamera, c: Cam) { RAW = c; applyFramed(cam, c.p, c.l, c.fov); }

// ------------------------------------------------------------------ ACTING
// the doctor's path: runs up the green runner, leaps over the banquet table, lands at the emperor's side
const RUN0 = 0, RUN1 = W6.in + 2, JUMP1 = W6.in + 16;
function doctorPos(f: number, D: number) {
  const a = new THREE.Vector3(0.25, 0, -1.9), b = new THREE.Vector3(0.05, 0, -3.72), c = new THREE.Vector3(-0.5, D, -4.85);
  if (f < RUN1) { const t = clamp((f - RUN0) / (RUN1 - RUN0)); const p = a.clone().lerp(b, t); p.y = 0.04 * Math.abs(Math.sin(f * 0.9)); return { p, air: 0, running: true }; }
  if (f < JUMP1) { const t = (f - RUN1) / (JUMP1 - RUN1), e = minJerk(t); const p = b.clone().lerp(c, e); p.y = lerp(0, D, e) + 1.05 * Math.sin(Math.PI * t); return { p, air: 1, running: false }; }
  return { p: c.clone(), air: 0, running: false };
}

function poseDoctor(f: number, Wd: World6, cam: THREE.Camera) {
  const M = Wd.doctor;
  const { p, air, running } = doctorPos(f, Wd.D);
  M.group.position.copy(p);
  let face: BFace = "calm", lean = 0.02 * idle(f, 53), sy = 1 + 0.012 * idle(f, 53), headTilt = 0.03 * idle(f, 53), roll = 0;
  let armL = reach(...rel(M, 0, -0.12, 0.42), -1), armR = reach(...rel(M, 1, 0.12, 0.42), 1);
  let legs: [number, number] = [0, 0];
  if (running) { const s = Math.sin(f * 0.9); legs = [0.45 * s, -0.45 * s]; armL = [-0.5 - 0.6 * s, -0.3]; armR = [0.5 - 0.6 * s, 0.3]; lean = 0.12; face = "shock"; }
  if (air) { face = "grin"; legs = [0.6, -0.6]; armL = [-2.4, -0.3]; armR = [2.4, 0.3]; roll = -0.15 * Math.sin(Math.PI * (f - RUN1) / (JUMP1 - RUN1)); }
  if (f >= JUMP1 && f < JUMP1 + 6) { const k = (f - JUMP1) / 6; sy = 1 - 0.12 * Math.sin(Math.PI * k); }   // lands, squash
  // the line: big reassuring smile, one hand up ("Don't worry"), then the feather held up like a magic wand
  const raise = reach(...rel(M, 1, 0.09, 0.66), 1);
  if (f >= W6.dont - 2 && f < W6.and) {
    face = Math.floor((f - W6.dont) / 4) % 3 === 0 ? "grin" : "smug";
    armL = mix2(armL, reach(...rel(M, 0, -0.18, 0.58 + 0.03 * Math.sin(f * 0.5)), -1), minJerk(clamp((f - W6.dont + 2) / 6)));   // soothing hand
    if (f >= W6.ill - 4) armR = mix2(armR, raise, minJerk(clamp((f - W6.ill + 4) / 8)));
    headTilt = 0.06 * Math.sin(f * 0.25);
  }
  // pushes the feather into the emperor's mouth
  const mouthT = reach(...rel(M, 1, 0.1, 0.52), 1);
  if (f >= W6.and - 2) { armR = mix2(raise, mouthT, minJerk(clamp((f - W6.and + 2) / 10))); face = "calm"; lean = 0.06; armL = reach(...rel(M, 0, 0.0, 0.48), -1); }
  if (f >= W6.feather) armR = reach(...rel(M, 1, 0.1 + 0.02 * Math.sin(f * 0.8), 0.52), 1);
  if (f >= W6.throat + 4) { face = "sly"; headTilt = -0.06; }           // ...and a sly look: he's in on it
  M.setFace(face);
  M.update(cam, { armL, armR, lean, sy, headTilt, roll, legs });
}

function placeFeather(f: number, Wd: World6, cam: THREE.Camera) {
  const F = Wd.feather;
  F.group.visible = f >= W6.dont;
  Wd.doctor.group.updateMatrixWorld(true); Wd.emperor.group.updateMatrixWorld(true);
  const h = Wd.doctor.hand[1].getWorldPosition(new THREE.Vector3());
  F.group.position.copy(h).add(new THREE.Vector3(0, 0, 0.03));
  F.group.quaternion.copy(cam.quaternion);           // faces the lens (a drawn card, like the heads)
  // pointing: straight up while he shows it, then toward the emperor's mouth, sliding in
  const E = Wd.emperor, mouth = E.group.position.clone().add(new THREE.Vector3(0, E.H * 0.78, 0));
  const dir = mouth.clone().sub(h);
  const camR = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), camU = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  const toMouth = Math.atan2(dir.dot(camU), dir.dot(camR)) - Math.PI / 2;
  const k = minJerk(clamp((f - W6.and) / 10));
  F.pivot.rotation.z = lerp(0.15 * Math.sin(f * 0.3), toMouth, k);
  // in it goes: the feather slides forward along itself (its tip disappears behind the head card = into the mouth)
  F.pivot.position.set(0, 0, 0);
  const slide = f >= W6.pushed ? 0.06 + 0.05 * minJerk(clamp((f - W6.pushed) / 12)) + 0.015 * Math.sin(f * 0.9) : 0;
  F.pivot.translateY(slide);
  F.pivot.position.z = f >= W6.pushed ? -0.06 : 0.02;  // behind the head card once inside
}

function poseEmperor(f: number, Wd: World6, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: BFace = "queasy";
  let armL = reach(...rel(E, 0, -0.05, 0.53), -1), armR = reach(...rel(E, 1, 0.05, 0.53), 1);
  let roll = 0.06 * Math.sin(f * 1.1), sy = 0.96 + 0.02 * Math.sin(f * 1.7), headTilt = -0.08, lean = -0.05;
  // hears "Don't worry": turns to the doctor, hopeful
  if (f >= W6.dont + 4 && f < W6.and) { headTilt = 0.1; roll = -0.06 + 0.03 * Math.sin(f * 0.9); }
  // the feather: hands drop, eyes bulge, gagging
  if (f >= W6.pushed - 2) {
    face = "queasy";
    armL = reach(...rel(E, 0, -0.1, 0.62 + 0.03 * Math.sin(f * 1.3)), -1); armR = reach(...rel(E, 1, 0.24, 0.46), 1);
    sy = 1 + 0.05 * Math.sin(f * 1.4); roll = 0.04 * Math.sin(f * 1.6); headTilt = -0.12; lean = -0.08;
  }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseOthers(f: number, Wd: World6, cam: THREE.Camera) {
  // the court unfreezes as the doctor runs past: heads follow him, still shocked
  const follow = (B: Bean) => { const d = Wd.doctor.group.position.x - B.group.position.x; return clamp(d * 0.12, -0.12, 0.12); };
  const T = Wd.taster;
  T.setFace(f >= W6.throat + 4 ? "sly" : "shock");
  T.update(cam, { armL: reach(...rel(T, 0, -0.2, 0.62), -1), armR: reach(...rel(T, 1, 0.2, 0.62), 1), lean: -0.06, sy: 1.03 + 0.01 * idle(f, 3), roll: 0.04, headTilt: follow(T) });
  const Q = Wd.empress;
  Q.setFace(f >= W6.throat + 6 ? "sly" : "shock");
  Q.update(cam, { armL: reach(...rel(Q, 0, -0.02, 0.64), -1), armR: reach(...rel(Q, 1, 0.12, 0.48), 1), lean: -0.05, headTilt: 0.05 + follow(Q), sy: 1 + 0.01 * idle(f, 41) });
  for (const [G, side, seed] of [[Wd.guardA, 0, 5], [Wd.guardB, 1, 14]] as [Bean, 0 | 1, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    G.setFace("shock");
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: -0.06, headTilt: follow(G) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  const sen: [Bean, 0 | 1, number][] = [[Wd.senA, 1, 31], [Wd.senB, 0, 37], [Wd.senC, 1, 43], [Wd.senD, 0, 47]];
  sen.forEach(([S, cupSide, seed], i) => {
    const sgn = cupSide ? 1 : -1;
    const cupArm = reach(...rel(S, cupSide, sgn * 0.05, 0.62), cupSide ? 1 : -1);
    const other: [number, number] = [-sgn * (1.6 + 0.3 * (i % 2)), sgn * 0.3];
    S.setFace("shock");
    S.update(cam, { armL: cupSide ? other : cupArm, armR: cupSide ? cupArm : other, sy: 1 + 0.012 * idle(f, seed), lean: -0.08, headTilt: follow(S) });
  });
}

export function direct6(f: number, Wd: World6, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  poseDoctor(f, Wd, cam);
  placeFeather(f, Wd, cam);
  poseOthers(f, Wd, cam);
  Wd.room.update(f + 900 + 315 + DURATION5);
  void hit;
}
