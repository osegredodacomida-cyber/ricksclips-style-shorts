// PART 3 (global ~17.1 - 23.6 s, 194 frames): "If he didn't drop dead, the emperor ate.
// And this emperor had enemies everywhere, even in his own family."
// Continues part 2 without a cut: the camera starts exactly where part 2 ended.
// Reference functions: the rule shown as a gag (the taster "drops dead" for a beat, then pops up fine) -> the payoff
// (the emperor snatches the plate and gobbles) -> a big crane-back over the whole hall while everyone turns shifty
// eyes on him -> push in to his wife, sweet smile, then a sly side-eye on "family".
import * as THREE from "three";
import { Bean, type BFace } from "./bean";
import { clamp, hit, idle, lerp, minJerk } from "../anim";
import { reach, rel, mix2, spear } from "./direction5";
import { cameraAt2, makeWorld2, DURATION2 } from "./direction_p2";
import WORDS from "./p3_words.json";

export const DURATION3 = Math.ceil(WORDS.dur * 30) + 2;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
export const W3 = {
  if: wt(0), he: wt(1), didnt: wt(2), drop: wt(3), dead: wt(4), the: wt(5), emperor: wt(6), ate: wt(7),
  and: wt(8), this: wt(9), emperor2: wt(10), had: wt(11), enemies: wt(12), everywhere: wt(13),
  even: wt(14), in: wt(15), his: wt(16), own: wt(17), family: wt(18), end: fr(WORDS.dur - 0.35),
};
export const CAPS3: { f: number; w: string; c?: string }[] = [
  { f: W3.if, w: "If he didn't" }, { f: W3.drop, w: "drop dead,", c: "#8be04a" }, { f: W3.the, w: "the emperor" }, { f: W3.ate, w: "ate.", c: "#ffd23a" },
  { f: W3.and, w: "And this" }, { f: W3.emperor2, w: "emperor had" }, { f: W3.enemies, w: "enemies", c: "#ff4a3d" }, { f: W3.everywhere, w: "everywhere," },
  { f: W3.even, w: "even in" }, { f: W3.his, w: "his own" }, { f: W3.family, w: "family.", c: "#ff4a3d" },
];

export function makeWorld3() {
  const W = makeWorld2();
  const D = W.room.DAIS;
  // his wife, beside the throne on his right hand; two more senators whispering on the floor of the hall
  const empress = new Bean({ outfit: "empress", tunic: "#2a7f86", accent: "#e8d6a8", hair: "#5a2a1c", height: 1.5, wide: 1.02, seed: 41 });
  const senC = new Bean({ outfit: "senator", tunic: "#efe8dc", accent: "#2a4a9a", hair: "#3a3036", height: 1.6, wide: 1.1, seed: 43 });
  const senD = new Bean({ outfit: "senator", tunic: "#f3ece0", accent: "#8a4a1a", height: 1.56, wide: 1.3, seed: 47, moustache: true });
  empress.group.position.set(-0.98, D, -4.95);
  W.senA.group.position.set(-1.55, D, -4.3);   // makes room for the wife (not in the shot where part 2 ends)
  W.senB.group.position.set(-1.35, 0, -3.25);
  senC.group.position.set(1.15, 0, -2.75);
  senD.group.position.set(1.62, 0, -2.95);
  const extra = { empress, senC, senD };
  for (const [n, a] of Object.entries(extra)) { a.group.userData.actor = n; W.room.scene.add(a.group); }
  return { ...W, empress, senC, senD, actors: [...W.actors, empress, senC, senD], dishHome: W.dish.position.clone() };
}
export type World3 = ReturnType<typeof makeWorld3>;
void spear;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.0045): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
// where part 2's camera ended (so the two parts join without a cut)
const START: Cam = (() => {
  const c = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100);
  cameraAt2(DURATION2, c);
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion);
  return { p: c.position.clone(), l: c.position.clone().add(dir.multiplyScalar(1.9)), fov: c.fov };
})();
const K: Record<string, Key> = {
  tasterC: { p: [0.56, 2.0, -3.15], l: [0.5, 1.76, -4.65], fov: 40 },  // "drop dead": the taster, close
  pass: { p: [0.34, 2.0, -2.85], l: [0.3, 1.72, -4.85], fov: 40 },      // the plate goes from the taster to the emperor
  eat: { p: [0.1, 2.0, -3.55], l: [0.06, 1.86, -5.0], fov: 40 },        // punch on "ate": he gobbles
  wide: { p: [0.25, 3.35, 2.3], l: [0.1, 1.2, -3.7], fov: 50 },         // crane back over the hall: enemies everywhere
  wide2: { p: [-0.35, 3.05, 1.55], l: [-0.25, 1.3, -3.9], fov: 50 },    // drifting toward her side
  wife: { p: [-0.64, 2.05, -2.2], l: [-0.48, 1.74, -5.0], fov: 44 },    // his wife beside him
  family: { p: [-0.86, 1.96, -3.5], l: [-0.95, 1.86, -4.95], fov: 40 }, // punch on "family": her sly look
};
const MOVES: [number, number, string, (t: number) => number][] = [
  [0, 20, "tasterC", minJerk],
  [W3.the - 4, W3.ate - 6, "pass", minJerk],
  [W3.ate - 2, W3.ate + 8, "eat", easeOutPunch],
  [W3.and - 6, W3.everywhere + 4, "wide", minJerk],
  [W3.everywhere + 6, W3.even - 2, "wide2", minJerk],
  [W3.even - 2, W3.family - 4, "wife", minJerk],
  [W3.family - 2, W3.family + 8, "family", easeOutPunch],
];
export function cameraAt3(f: number, cam: THREE.PerspectiveCamera) {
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
function apply(cam: THREE.PerspectiveCamera, c: Cam) { cam.position.copy(c.p); cam.lookAt(c.l); cam.fov = c.fov; cam.updateProjectionMatrix(); }

// ------------------------------------------------------------------ ACTING
const shifty = (f: number, d: number) => f >= W3.enemies - 4 + d;   // everyone turns sly eyes on him, in a chain

function poseTaster(f: number, Wd: World3, cam: THREE.Camera) {
  const T = Wd.taster;
  let face: BFace = "smug", lean = 0.02 * idle(f, 3), sy = 1 + 0.012 * idle(f, 3), headTilt = 0.03 * idle(f, 3), roll = 0;
  const spoonRest = reach(...rel(T, 1, 0.12, 0.44), 1), cupRest = reach(...rel(T, 0, -0.12, 0.44), -1);
  let armR = spoonRest, armL = cupRest;
  // "drop dead": he keels over sideways with X eyes and flailing arms... then pops back up, fine, "ta-da"
  if (f >= W3.drop - 2 && f < W3.the + 2) {
    const k = minJerk(clamp((f - W3.drop + 2) / 5)) * (1 - minJerk(clamp((f - W3.dead - 7) / 5)));
    face = k > 0.5 ? "sick" : "smug"; roll = 0.3 * k; lean = -0.06 * k;
    armL = mix2(cupRest, [-2.2, -0.4], k); armR = mix2(spoonRest, [2.3 + 0.2 * Math.sin(f), 0.5], k);
  }
  if (f >= W3.dead + 10 && f < W3.the + 14) {
    const k = hit(f, W3.dead + 10, { antic: 1, act: 3, settle: 8, dip: 0.1, over: 0.25 });
    face = "grin"; sy = 1 + 0.06 * clamp(k, 0, 1.2); armR = mix2(spoonRest, [2.6, 0.2], clamp(k, 0, 1));
  }
  // "the emperor ate": he scoops the plate from the table and holds it out to his master
  const dish = reach(...rel(T, 1, 0.24, 0.53), 1), offer = reach(...rel(T, 1, -0.06, 0.55), 1);
  if (f >= W3.the + 6 && f < W3.ate + 4) {
    const t = f - (W3.the + 6);
    armR = t < 7 ? mix2(spoonRest, dish, minJerk(t / 7)) : mix2(dish, offer, minJerk(clamp((t - 8) / 8)));
    face = "calm";
  }
  if (f >= W3.ate + 4) { armR = mix2(offer, spoonRest, minJerk(clamp((f - W3.ate - 4) / 8))); face = f > W3.ate + 14 ? "smug" : "calm"; }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, roll });
  Wd.spoon.rotation.z = -(armR[0] + armR[1]) + 0.35;
  Wd.tcup.rotation.z = -(armL[0] + armL[1]); Wd.tcup.position.set(0, -0.02, 0.05);
}

function poseEmperor(f: number, Wd: World3, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: BFace = "angry", lean = 0.02 * idle(f, 11), sy = 1 + 0.012 * idle(f, 11), headTilt = 0.03 * idle(f, 11), roll = 0;
  const cupHold = reach(...rel(E, 0, -0.18, 0.5), -1);
  let armL = cupHold, armR = reach(...rel(E, 1, 0.12, 0.4), 1);
  // still impatient from part 2, eases off while the taster "drops dead"
  const wait = 1 - minJerk(clamp((f - W3.drop) / 10)); roll = -0.1 * wait; lean = 0.05 * wait;
  if (f >= W3.drop) face = "smug";
  // snatches the plate out of the taster's hand
  const snatch = reach(...rel(E, 1, 0.3, 0.5), 1), mouthR = reach(...rel(E, 1, 0.07, 0.55), 1);
  if (f >= W3.emperor - 2) { face = "grin"; armR = mix2(armR, snatch, minJerk(clamp((f - W3.emperor + 2) / 8))); }
  if (f >= W3.ate - 8) armR = mix2(snatch, mouthR, minJerk(clamp((f - W3.ate + 8) / 7)));
  // "ate": gobbles, cheeks bouncing; keeps munching, happily blind to the room
  if (f >= W3.ate - 1) {
    const t = f - (W3.ate - 1);
    face = t < 30 ? (Math.floor(t / 4) % 2 ? "yum" : "chew") : (Math.floor(t / 6) % 2 ? "chew" : "yum");
    sy = 1 + 0.04 * Math.abs(Math.sin(f * 0.75)); headTilt = 0.05 * Math.sin(f * 0.5);
    armR = mix2(mouthR, reach(...rel(E, 1, 0.09, 0.52 + 0.04 * Math.sin(f * 0.75)), 1), clamp(t / 6));
  }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function placeDish(f: number, Wd: World3) {
  // the plate travels: table -> taster's spoon hand -> emperor's hand (the food shrinks as he eats)
  Wd.taster.group.updateMatrixWorld(true); Wd.emperor.group.updateMatrixWorld(true);
  const th = Wd.taster.hand[1].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.02, 0.04));
  const eh = Wd.emperor.hand[1].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.02, 0.06));
  const t0 = W3.the + 13, t1 = W3.ate - 9, t2 = W3.ate - 4;
  const p = Wd.dishHome.clone();
  if (f >= t0) p.lerp(th, minJerk(clamp((f - t0) / 2)));
  if (f >= t1) p.lerp(eh, minJerk(clamp((f - t1) / (t2 - t1))));
  Wd.dish.position.copy(p);
  Wd.dish.rotation.x = f >= t1 ? 0.5 * minJerk(clamp((f - t1) / 6)) : 0;   // tipped toward his mouth
  const food = Wd.dish.children[1], herb = Wd.dish.children[2];
  const eaten = clamp((f - W3.ate) / 70);
  food.scale.set(1 - 0.85 * eaten, 0.5 * (1 - 0.85 * eaten), 1 - 0.85 * eaten); herb.visible = eaten < 0.15;
}

function poseEmpress(f: number, Wd: World3, cam: THREE.Camera) {
  const Q = Wd.empress;
  let face: BFace = "calm", lean = 0.015 * idle(f, 41), sy = 1 + 0.01 * idle(f, 41), headTilt = 0.05 + 0.03 * idle(f, 41), roll = 0;
  // hands folded in front, a devoted wife watching her husband eat
  let armL = reach(...rel(Q, 0, 0.0, 0.42), -1), armR = reach(...rel(Q, 1, 0.0, 0.42), 1);
  if (f >= W3.ate) face = "grin";
  // "even in his own family": sweet smile turns to a sly side-eye at him, a finger taps her chin
  if (f >= W3.family - 3) {
    const k = hit(f, W3.family - 3, { antic: 2, act: 3, settle: 10, dip: 0.12, over: 0.2 });
    face = "sly"; headTilt = 0.05 - 0.12 * clamp(k, 0, 1.1); lean = 0.05 * clamp(k, 0, 1); roll = -0.05 * clamp(k, 0, 1);
    armL = mix2(armL, reach(...rel(Q, 0, -0.16, 0.6 + 0.01 * Math.sin(f * 0.6)), -1), clamp(k, 0, 1));
  }
  Q.setFace(face);
  Q.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseCourt(f: number, Wd: World3, cam: THREE.Camera) {
  // guards: attention, then a shifty side-eye at the emperor
  for (const [G, side, d, seed] of [[Wd.guardA, 0, 6, 5], [Wd.guardB, 1, 12, 14]] as [Bean, 0 | 1, number, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    const s = shifty(f, d);
    G.setFace(s ? "sly" : "calm");
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: 0.01 * idle(f, seed + 1) + (s ? 0.03 : 0), headTilt: 0.02 * idle(f, seed) + (s ? -0.08 * sgn : 0) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  // senators: sip, smile... then lean together behind a hand and look at him
  const sen: [Bean, 0 | 1, number, number, number][] = [[Wd.senA, 1, 0, 31, 1], [Wd.senB, 0, 3, 37, -1], [Wd.senC, 1, 9, 43, 1], [Wd.senD, 0, 9, 47, -1]];
  for (const [S, cupSide, d, seed, toward] of sen) {
    const sgn = cupSide ? 1 : -1, s = shifty(f, d);
    const hasCup = S === Wd.senA || S === Wd.senB;
    const cupArm = reach(...rel(S, cupSide, sgn * 0.13, 0.48 + 0.02 * Math.sin(f * 0.1 + seed)), cupSide ? 1 : -1);
    let other: [number, number] = [-sgn * 0.2, -sgn * 0.15];
    const whisper = S === Wd.senC || S === Wd.senD;
    // the two on the floor whisper the whole time (hand at the mouth, heads together)
    if (whisper) other = reach(...rel(S, cupSide ? 0 : 1, -sgn * 0.04, 0.62 + 0.01 * Math.sin(f * 0.3 + seed)), cupSide ? -1 : 1);
    const face: BFace = s ? "sly" : whisper ? (Math.floor((f + seed) / 7) % 3 === 0 ? "smirk" : "calm") : "smug";
    const lean = 0.015 * idle(f, seed + 2) + (whisper ? 0.06 : 0) + (s ? 0.04 : 0);
    const roll = whisper ? 0.1 * toward : s ? 0.05 * toward : 0;
    S.setFace(face);
    const armCup = hasCup ? cupArm : [sgn * 0.15, sgn * 0.12] as [number, number];
    S.update(cam, { armL: cupSide ? other : armCup, armR: cupSide ? armCup : other, sy: 1 + 0.012 * idle(f, seed), lean, roll, headTilt: 0.03 * idle(f, seed) + (s ? 0.06 * toward : 0) });
  }
}

export function direct3(f: number, Wd: World3, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  poseTaster(f, Wd, cam);
  placeDish(f, Wd);
  poseEmpress(f, Wd, cam);
  poseCourt(f, Wd, cam);
  Wd.room.update(f + 150 + DURATION2);
}
