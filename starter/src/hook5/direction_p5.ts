// PART 5 (global ~34 - 43.6 s, 290 frames): "The emperor grabbed the biggest one, the juiciest, right in the middle,
// and swallowed it whole. Minutes later, he turned green and grabbed his throat. The court froze."
// Continues part 4 without a cut (same moment: his hand was already creeping toward the big mushroom).
// Reference functions: the fatal act told in close-ups (grab -> show the prize -> the hole it leaves -> the gulp),
// a beat of calm ("minutes later": belly pat, and the taster and the wife trade a sly look), then the turn (green,
// hands at the throat, the cup drops) and a held wide where the whole court freezes while the camera keeps moving.
import * as THREE from "three";
import { applyFramed } from "./framing";
import { Bean, type BFace } from "./bean";
import { clamp, hit, idle, lerp, minJerk } from "../anim";
import { reach, rel, mix2 } from "./direction5";
import { cameraAt4, makeWorld4, DURATION4, rawCam4 } from "./direction_p4";
import WORDS from "./p5_words.json";

export const DURATION5 = Math.ceil(WORDS.dur * 30) + 1;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
export const W5 = {
  the: wt(0), emperor: wt(1), grabbed: wt(2), biggest: wt(4), one: wt(5), juiciest: wt(7), right: wt(8), middle: wt(11),
  and: wt(12), swallowed: wt(13), whole: wt(15), minutes: wt(16), later: wt(17), he: wt(18), turned: wt(19), green: wt(20),
  grabbed2: wt(22), throat: wt(24), the2: wt(25), court: wt(26), froze: wt(27), end: fr(WORDS.dur - 0.7),
};
export const CAPS5: { f: number; w: string; c?: string }[] = [
  { f: W5.the, w: "The emperor" }, { f: W5.grabbed, w: "grabbed the" }, { f: W5.biggest, w: "biggest one,", c: "#ffd23a" },
  { f: W5.juiciest - 4, w: "the juiciest,", c: "#ff8a3a" }, { f: W5.right, w: "right in" }, { f: W5.middle - 4, w: "the middle,", c: "#ffd23a" },
  { f: W5.and, w: "and swallowed" }, { f: W5.whole - 2, w: "it whole.", c: "#ffd23a" },
  { f: W5.minutes, w: "Minutes" }, { f: W5.later, w: "later," }, { f: W5.he, w: "he turned" }, { f: W5.green, w: "green", c: "#8be04a" },
  { f: W5.grabbed2 - 4, w: "and grabbed" }, { f: W5.throat - 4, w: "his throat.", c: "#ff4a3d" },
  { f: W5.the2, w: "The court" }, { f: W5.froze, w: "froze.", c: "#9fd8ff" },
];

export function makeWorld5() {
  const W = makeWorld4();
  // the state part 4 ended in: the small mushroom eaten, a piece of bread torn off
  W.pick.visible = false; W.room.bread.scale.setScalar(0.9);
  // the big mushroom leaves the heap: keep its world transform, then it is animated directly
  const big = W.room.mm.big; W.room.scene.attach(big);
  const bigHome = big.position.clone();
  // two drops of juice that fall off it on "the juiciest"
  const dm = new THREE.MeshStandardMaterial({ color: "#c86a2a", roughness: 0.1, metalness: 0.2 });
  const drops = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), dm); d.scale.y = 1.5; d.visible = false; W.room.scene.add(d); return d; });
  // the emperor's cup: drops to the floor when he grabs his throat
  const cupFall = { from: new THREE.Vector3(), started: false };
  return { ...W, big, bigHome, drops, cupFall };
}
export type World5 = ReturnType<typeof makeWorld5>;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.0045): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
const START: Cam = rawCam4(DURATION4);
const K: Record<string, Key> = {
  grab: { p: [0.3, 1.94, -3.3], l: [0.14, 1.64, -4.7], fov: 40 },      // his hand pulls the big one out of the heap
  juicy: { p: [0.2, 1.92, -3.8], l: [0.16, 1.8, -4.85], fov: 40 },  // the prize held up by his face
  middle: { p: [0.3, 1.74, -3.68], l: [0.24, 1.45, -4.5], fov: 40 },   // the hole it left in the middle of the heap
  gulp: { p: [0.06, 1.98, -3.72], l: [0.04, 1.9, -5.0], fov: 40 },     // his face: swallowed whole
  later: { p: [0.05, 2.12, -1.85], l: [0.03, 1.72, -4.9], fov: 50 },    // minutes later: him, the taster, the wife
  green: { p: [0.04, 1.98, -3.68], l: [0.03, 1.88, -5.0], fov: 40 },   // punch: he turns green
  throat: { p: [0.06, 1.96, -3.2], l: [0.05, 1.68, -4.95], fov: 40 },  // hands at the throat, the cup drops
  froze: { p: [0.18, 2.75, -0.5], l: [0.1, 1.35, -4.4], fov: 48 },     // the whole court frozen
};
const MOVES: [number, number, string, (t: number) => number][] = [
  [0, W5.grabbed + 4, "grab", minJerk],
  [W5.juiciest - 6, W5.juiciest + 4, "juicy", easeOutPunch],
  [W5.right - 4, W5.middle - 2, "middle", minJerk],
  [W5.and - 4, W5.swallowed + 4, "gulp", easeOutPunch],
  [W5.minutes - 6, W5.later + 6, "later", minJerk],
  [W5.green - 3, W5.green + 6, "green", easeOutPunch],
  [W5.grabbed2 - 2, W5.throat - 2, "throat", minJerk],
  [W5.the2 - 6, W5.froze - 2, "froze", minJerk],
];
export function cameraAt5(f: number, cam: THREE.PerspectiveCamera) {
  let c: Cam = { p: START.p.clone(), l: START.l.clone(), fov: START.fov };
  for (let i = 0; i < MOVES.length; i++) {
    const [f0, f1, k, ease] = MOVES[i];
    if (f < f0) break;
    const prev = c, target = at(K[k]);
    if (f < f1) { c = mixCam(prev, target, ease((f - f0) / (f1 - f0))); return apply(cam, c); }
    const holdEnd = MOVES[i + 1] ? MOVES[i + 1][0] : 99999;
    c = creep(target, Math.min(f, holdEnd) - f1, k === "froze" ? 0.008 : 0.0045);
    if (f < holdEnd) return apply(cam, c);
  }
  return apply(cam, c);
}
let RAW: Cam | null = null;
/** the camera before the framing rule: the next part starts from exactly this, so the seam has no jump */
export function rawCam5(f: number) { cameraAt5(f, new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100)); const r = RAW!; return { p: r.p.clone(), l: r.l.clone(), fov: r.fov }; }
function apply(cam: THREE.PerspectiveCamera, c: Cam) { RAW = c; applyFramed(cam, c.p, c.l, c.fov); }

// ------------------------------------------------------------------ ACTING
const FREEZE = W5.court;                                 // from here the court holds still (the emperor keeps choking)
const panic = (f: number) => f >= W5.grabbed2 + 2;        // the court reacts to the choking

function poseEmperor(f: number, Wd: World5, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: BFace = "yum", lean = 0.06, sy = 1 + 0.012 * idle(f, 11), headTilt = 0.03 * idle(f, 11), roll = 0;
  const cupHold = reach(...rel(E, 0, -0.16, 0.5), -1);
  let armL = cupHold, armR = reach(...rel(E, 1, 0.28, 0.5), 1);         // where part 4 left his hand
  const heap = reach(...rel(E, 1, 0.16, 0.48), 1), show = reach(...rel(E, 1, 0.15, 0.6), 1), mouth = reach(...rel(E, 1, 0.04, 0.66), 1);
  // grabs the big one, lifts it up beside his face
  if (f >= 0) armR = mix2(armR, heap, minJerk(clamp(f / (W5.grabbed + 3))));
  if (f >= W5.grabbed + 4) armR = mix2(heap, show, minJerk(clamp((f - W5.grabbed - 4) / 12)));
  if (f >= W5.grabbed + 4 && f < W5.and) { face = "yum"; headTilt = 0.08 * Math.sin(f * 0.15); }
  // "the juiciest": admires it, licks his lips (mouth open/closed)
  if (f >= W5.juiciest - 4 && f < W5.and) face = Math.floor(f / 5) % 2 ? "yum" : "grin";
  // "and swallowed it whole": mouth wide, in it goes, cheeks bulge, a big gulp, then bliss
  if (f >= W5.and) {
    const t = f - W5.and;
    armR = t < 8 ? mix2(show, mouth, minJerk(t / 8)) : mix2(mouth, reach(...rel(E, 1, 0.12, 0.42), 1), minJerk(clamp((t - 10) / 10)));
    face = t < 9 ? "grin" : t < 20 ? "chew" : "yum";
    if (t >= 9 && t < 20) { sy = 1.06; headTilt = -0.05; }
    if (t >= 19 && t < 25) { sy = 1 - 0.04 * Math.sin(Math.PI * (t - 19) / 6); headTilt = -0.12; }   // gulp
  }
  // "minutes later": leans back, pats his belly, very pleased with himself
  if (f >= W5.minutes - 4) {
    const t = f - W5.minutes + 4;
    face = "smug"; lean = -0.04; headTilt = 0.05;
    armR = reach(...rel(E, 1, 0.06, 0.36 + 0.025 * Math.abs(Math.sin(t * 0.35))), 1);
  }
  // "he turned...": something is wrong — a tremble, then green
  if (f >= W5.he) { face = "calm"; roll = 0.02 * Math.sin(f * 1.3); armR = reach(...rel(E, 1, 0.06, 0.38), 1); }
  if (f >= W5.green - 2) { face = "queasy"; sy = 1 + 0.02 * Math.sin(f * 0.9); lean = 0.02; }
  // "grabbed his throat": both hands to the throat, shaking; the cup falls
  if (f >= W5.grabbed2 - 2) {
    const k = minJerk(clamp((f - W5.grabbed2 + 2) / 6));
    armL = mix2(cupHold, reach(...rel(E, 0, -0.05, 0.53), -1), k);
    armR = mix2(armR, reach(...rel(E, 1, 0.05, 0.53), 1), k);
    roll = 0.06 * Math.sin(f * 1.1) * k; sy = 1 - 0.04 * k + 0.02 * Math.sin(f * 1.7); headTilt = -0.08 * k; lean = -0.05 * k;
  }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function placeProps(f: number, Wd: World5) {
  Wd.emperor.group.updateMatrixWorld(true);
  const hR = Wd.emperor.hand[1].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05, 0.05));
  // the big mushroom: heap -> hand -> mouth -> gone
  const tIn = W5.grabbed + 2, tMouth = W5.and + 8;
  Wd.big.visible = f < tMouth + 1;
  Wd.big.position.copy(Wd.bigHome).lerp(hR, minJerk(clamp((f - tIn) / 3)));
  Wd.big.rotation.z = f >= tIn ? 0.15 * Math.sin(f * 0.2) : 0;
  Wd.big.scale.setScalar(f >= W5.juiciest - 4 && f < W5.and ? 1.15 : 1);
  Wd.room.mm.glint.position.set(-0.035, 0.29, 0.05);
  Wd.room.mm.glint.visible = f < tIn;
  // juice drops
  Wd.drops.forEach((d, i) => {
    const t0 = W5.juiciest + i * 7, t = f - t0;
    d.visible = t >= 0 && t < 14;
    if (d.visible) d.position.copy(hR).add(new THREE.Vector3(0.03 - i * 0.05, -0.06 - 0.004 * t * t, 0.04));
  });
  // the cup slips out of his left hand and drops to the dais
  const t0 = W5.grabbed2 - 1;
  if (f < t0) { if (Wd.ecup.parent !== Wd.emperor.hand[0]) { Wd.emperor.hand[0].add(Wd.ecup); Wd.ecup.position.set(0, 0, 0); Wd.ecup.rotation.set(0, 0, 0); } Wd.cupFall.started = false; }
  else {
    if (!Wd.cupFall.started) { Wd.room.scene.attach(Wd.ecup); Wd.cupFall.from.copy(Wd.ecup.position); Wd.cupFall.started = true; }
    const t = (f - t0) / 30, floorY = Wd.room.DAIS + 0.02, fallT = Math.sqrt(Math.max(0.01, (Wd.cupFall.from.y - floorY) * 2 / 9.8));
    const y = t < fallT ? Wd.cupFall.from.y - 4.9 * t * t : floorY + Math.max(0, 0.06 * Math.sin((t - fallT) * 18) * Math.exp(-(t - fallT) * 8));
    Wd.ecup.position.set(Wd.cupFall.from.x - 0.25 * Math.min(t, fallT + 0.1), y, Wd.cupFall.from.z + 0.2 * Math.min(t, fallT + 0.1));
    Wd.ecup.rotation.z = Math.min(1.5, t * 6);
  }
}

function poseTaster(fIn: number, Wd: World5, cam: THREE.Camera) {
  const T = Wd.taster, f = Math.min(fIn, FREEZE);
  let face: BFace = "smug", lean = 0.02 * idle(f, 3), sy = 1 + 0.012 * idle(f, 3), headTilt = 0.03 * idle(f, 3), roll = 0;
  let armR = reach(...rel(T, 1, 0.12, 0.42), 1), armL = reach(...rel(T, 0, -0.12, 0.42), -1);
  if (f >= W5.grabbed && f < W5.minutes) face = "calm";                        // watches him take the big one
  if (f >= W5.later - 6 && f < W5.he) { face = "sly"; headTilt = -0.06; }      // ...and trades a look with the wife
  if (f >= W5.he && f < W5.grabbed2) face = "calm";
  if (panic(f)) { face = "shock"; lean = -0.06; sy = 1.03; armL = reach(...rel(T, 0, -0.2, 0.62), -1); armR = reach(...rel(T, 1, 0.2, 0.62), 1); roll = 0.04; }
  Wd.thumb.visible = false;
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseEmpress(fIn: number, Wd: World5, cam: THREE.Camera) {
  const Q = Wd.empress, f = Math.min(fIn, FREEZE);
  let face: BFace = "calm", lean = 0.015 * idle(f, 41), headTilt = 0.05 + 0.03 * idle(f, 41);
  let armL = reach(...rel(Q, 0, 0.0, 0.42), -1), armR = reach(...rel(Q, 1, 0.12, 0.48), 1);
  if (f >= W5.later - 6 && f < W5.he) { face = "sly"; headTilt = 0.08; }
  if (panic(f)) { face = "shock"; lean = -0.05; armL = reach(...rel(Q, 0, -0.02, 0.64), -1); }   // hand to her mouth (for show)
  Q.setFace(face);
  Q.update(cam, { armL, armR, lean, headTilt, sy: 1 + 0.01 * idle(f, 41) });
}

function poseCourt(fIn: number, Wd: World5, cam: THREE.Camera) {
  const f = Math.min(fIn, FREEZE);
  for (const [G, side, seed] of [[Wd.guardA, 0, 5], [Wd.guardB, 1, 14]] as [Bean, 0 | 1, number][]) {
    const sgn = side ? 1 : -1, p = panic(f);
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    G.setFace(p ? "shock" : "calm");
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: 0.01 * idle(f, seed + 1) + (p ? -0.06 : 0), headTilt: 0.02 * idle(f, seed) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  const sen: [Bean, 0 | 1, number][] = [[Wd.senA, 1, 31], [Wd.senB, 0, 37], [Wd.senC, 1, 43], [Wd.senD, 0, 47]];
  sen.forEach(([S, cupSide, seed], i) => {
    const sgn = cupSide ? 1 : -1, p = panic(f);
    // feasting, mid-sip when it happens: frozen with the cup at the mouth / arms up
    const sip = 0.5 + 0.12 * Math.max(0, Math.sin(f * 0.08 + seed));
    const cupArm = reach(...rel(S, cupSide, sgn * (p ? 0.05 : 0.13), p ? 0.62 : sip), cupSide ? 1 : -1);
    const other: [number, number] = p ? [-sgn * (1.6 + 0.3 * (i % 2)), sgn * 0.3] : [-sgn * 0.2, -sgn * 0.15];
    S.setFace(p ? "shock" : (Math.floor((f + seed) / 40) % 3 === 0 ? "grin" : "smug"));
    S.update(cam, { armL: cupSide ? other : cupArm, armR: cupSide ? cupArm : other, sy: 1 + 0.012 * idle(f, seed), lean: 0.015 * idle(f, seed + 2) + (p ? -0.08 : 0), headTilt: 0.03 * idle(f, seed) });
  });
}

export function direct5(f: number, Wd: World5, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  placeProps(f, Wd);
  poseTaster(f, Wd, cam);
  poseEmpress(f, Wd, cam);
  poseCourt(f, Wd, cam);
  Wd.room.update(f + 900 + DURATION4);
}
