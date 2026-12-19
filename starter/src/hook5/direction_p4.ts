// PART 4 (global ~23.6 - 34.1 s, 315 frames): "So one night, at a huge feast, the taster tried the wine. Fine.
// Then the bread. Fine. Then the emperor's favourite, a mountain of mushrooms. Fine."
// A time jump (joined to part 3 with the reference's quick dissolve). Reference functions: establish the new time
// and place (tilt down from the moon to the feast), then a three-beat running gag: taste -> the room holds its
// breath -> "Fine." with the same punch-in and the same thumbs-up each time. The mushroom insert shows the ONE big
// mushroom on top, and the taster takes a small one from the side (sets up part 5).
import * as THREE from "three";
import { applyFramed } from "./framing";
import { Bean, type BFace } from "./bean";
import { clamp, hit, idle, lerp, minJerk } from "../anim";
import { goldCup, reach, rel, mix2, spear } from "./direction5";
import { buildNightFeast, mushroom } from "./feast";
import WORDS from "./p4_words.json";

export const DURATION4 = Math.ceil(WORDS.dur * 30) + 1;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
export const W4 = {
  so: wt(0), one: wt(1), night: wt(2), at: wt(3), huge: wt(5), feast: wt(6), the: wt(7), taster: wt(8), tried: wt(9), wine: wt(11),
  fine1: wt(12), then1: wt(13), bread: wt(15), fine2: wt(16), then2: wt(17), emperors: wt(19), favourite: wt(20), a: wt(21),
  mountain: wt(22), mushrooms: wt(24), fine3: wt(25), end: fr(WORDS.dur - 0.5),
};
export const CAPS4: { f: number; w: string; c?: string }[] = [
  { f: W4.so, w: "So one" }, { f: W4.night, w: "night,", c: "#9fb2ff" }, { f: W4.at, w: "at a" }, { f: W4.huge, w: "huge feast,", c: "#ffd23a" },
  { f: W4.the, w: "the taster" }, { f: W4.tried, w: "tried the" }, { f: W4.wine, w: "wine.", c: "#ff4a6a" }, { f: W4.fine1, w: "Fine.", c: "#8be04a" },
  { f: W4.then1, w: "Then the" }, { f: W4.bread, w: "bread.", c: "#ffb44a" }, { f: W4.fine2, w: "Fine.", c: "#8be04a" },
  { f: W4.then2, w: "Then the" }, { f: W4.emperors, w: "emperor's" }, { f: W4.favourite, w: "favourite,", c: "#ffd23a" },
  { f: W4.a, w: "a mountain" }, { f: W4.mountain + 8, w: "of" }, { f: W4.mushrooms, w: "mushrooms.", c: "#ffd23a" }, { f: W4.fine3, w: "Fine.", c: "#8be04a" },
];

export function makeWorld4() {
  const room = buildNightFeast();
  const D = room.DAIS;
  const taster = new Bean({ outfit: "taster", tunic: "#e9b23a", accent: "#b8322a", height: 1.55, seed: 3 });
  const emperor = new Bean({ outfit: "emperor", tunic: "#6a2d8c", accent: "#e9c24a", height: 1.7, wide: 1.45, seed: 11, stubble: true });
  const empress = new Bean({ outfit: "empress", tunic: "#2a7f86", accent: "#e8d6a8", hair: "#5a2a1c", height: 1.5, wide: 1.02, seed: 41 });
  const guardA = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.75, seed: 5, moustache: true });
  const guardB = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.72, seed: 14 });
  const senA = new Bean({ outfit: "senator", tunic: "#f1ede4", accent: "#b8262a", height: 1.62, wide: 1.15, seed: 31 });
  const senB = new Bean({ outfit: "senator", tunic: "#e8f0e4", accent: "#2f6a4a", height: 1.58, wide: 1.25, seed: 37, moustache: true });
  const senC = new Bean({ outfit: "senator", tunic: "#efe8dc", accent: "#2a4a9a", hair: "#3a3036", height: 1.6, wide: 1.1, seed: 43 });
  const senD = new Bean({ outfit: "senator", tunic: "#f3ece0", accent: "#8a4a1a", height: 1.56, wide: 1.3, seed: 47, moustache: true });
  emperor.group.position.set(0, D, -5.0);
  empress.group.position.set(-0.8, D, -5.0);
  taster.group.position.set(0.84, D, -4.95);
  guardA.group.position.set(-1.08, D, -5.45);
  guardB.group.position.set(1.1, D, -5.45);
  senA.group.position.set(-2.18, 0, -3.52); senB.group.position.set(-1.45, 0, -3.55);
  senC.group.position.set(1.52, 0, -3.55); senD.group.position.set(2.28, 0, -3.52);
  const named = { taster, emperor, empress, guardA, guardB, senA, senB, senC, senD };
  for (const [n, a] of Object.entries(named)) { a.group.userData.actor = n; room.scene.add(a.group); }
  // props: the emperor's gold cup (the wine) on the table, a torn piece of bread and a small mushroom that travel
  const cup = goldCup(); const cupHome = new THREE.Vector3(1.1, room.top, -4.55); cup.position.copy(cupHome); room.scene.add(cup);
  const crust = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: "#d89a4a", roughness: 0.75 })); crust.scale.set(1.2, 0.8, 1); crust.visible = false; room.scene.add(crust);
  const shroom = mushroom(0.045); shroom.visible = false; room.scene.add(shroom);
  // the small mushroom he takes: hide the one at the front-right edge of the heap when he picks it
  const pick = room.mm.small.reduce((best, m) => (m.position.x + m.position.z * 0.8 > best.position.x + best.position.z * 0.8 ? m : best), room.mm.small[0]);
  const ecup = goldCup(); emperor.hand[0].add(ecup); ecup.scale.setScalar(0.85);
  const qcup = goldCup(); empress.hand[1].add(qcup); qcup.scale.setScalar(0.7);
  const scups = [senA, senB, senC, senD].map((s, i) => { const c = goldCup(); s.hand[i % 2 ? 0 : 1].add(c); c.scale.setScalar(0.75); return c; });
  const spA = spear(); guardA.hand[0].add(spA);
  const spB = spear(); guardB.hand[1].add(spB);
  // the thumbs-up: a small ink thumb on the taster's right hand, shown on every "Fine."
  const thumb = new THREE.Group(); taster.hand[1].add(thumb); thumb.visible = false;   // pivot kept upright
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(taster.H * 0.014, taster.H * 0.035, 4, 10), new THREE.MeshLambertMaterial({ color: "#1b1622" }));
  th.position.set(0, taster.H * 0.04, 0.012); thumb.add(th);
  const actors = Object.values(named);
  return { room, ...named, actors, cup, cupHome, crust, shroom, pick, ecup, qcup, scups, spA, spB, thumb };
}
export type World4 = ReturnType<typeof makeWorld4>;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.0045): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
const K: Record<string, Key> = {
  moon: { p: [0.3, 1.9, 3.3], l: [0.15, 7.6, -0.7], fov: 48 },          // "one night": the moon through the skylight
  feast: { p: [0.15, 2.55, -0.9], l: [0.15, 1.38, -4.5], fov: 48 },     // tilt down + drift in: the whole feast
  wine: { p: [0.98, 1.98, -3.05], l: [0.86, 1.68, -4.75], fov: 40 },    // the taster + the cup, the emperor at frame left
  fine: { p: [0.95, 1.95, -3.4], l: [0.9, 1.8, -4.85], fov: 40 },     // the same punch on every "Fine."
  bread: { p: [0.66, 1.96, -3.05], l: [0.55, 1.62, -4.7], fov: 40 },    // the bread, taster and emperor
  emp: { p: [0.12, 2.0, -3.25], l: [0.12, 1.78, -4.9], fov: 40 },       // the emperor drools at his favourite
  shroom: { p: [0.36, 1.66, -3.62], l: [0.26, 1.46, -4.5], fov: 40 },   // insert: the mushroom mountain, the big one on top
};
const MOVES: [number, number, string, (t: number) => number][] = [
  [0, W4.feast + 4, "feast", minJerk],
  [W4.the - 6, W4.tried + 4, "wine", minJerk],
  [W4.fine1 - 2, W4.fine1 + 8, "fine", easeOutPunch],
  [W4.then1 - 4, W4.bread - 2, "bread", minJerk],
  [W4.fine2 - 2, W4.fine2 + 8, "fine", easeOutPunch],
  [W4.then2 - 4, W4.favourite, "emp", minJerk],
  [W4.a - 6, W4.mountain + 8, "shroom", minJerk],
  [W4.fine3 - 2, W4.fine3 + 8, "fine", easeOutPunch],
];
export function cameraAt4(f: number, cam: THREE.PerspectiveCamera) {
  let c: Cam = at(K.moon);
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
export function rawCam4(f: number) { cameraAt4(f, new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100)); const r = RAW!; return { p: r.p.clone(), l: r.l.clone(), fov: r.fov }; }
function apply(cam: THREE.PerspectiveCamera, c: Cam) { RAW = c; applyFramed(cam, c.p, c.l, c.fov); }

// ------------------------------------------------------------------ ACTING
// the three tastings: [start of the taste, swallow, "Fine."]
const TASTES = [
  { t0: W4.tried - 4, gulp: W4.fine1 - 9, fine: W4.fine1 },
  { t0: W4.bread - 10, gulp: W4.fine2 - 9, fine: W4.fine2 },
  { t0: W4.mushrooms - 8, gulp: W4.fine3 - 9, fine: W4.fine3 },
];
const tense = (f: number) => TASTES.some((s) => f >= s.t0 + 8 && f < s.fine + 2);          // the room holds its breath
const relief = (f: number) => TASTES.some((s) => f >= s.fine + 2 && f < s.fine + 16);

function poseTaster(f: number, Wd: World4, cam: THREE.Camera) {
  const T = Wd.taster;
  let face: BFace = "calm", lean = 0.02 * idle(f, 3), sy = 1 + 0.012 * idle(f, 3), headTilt = 0.03 * idle(f, 3), roll = 0;
  const restR = reach(...rel(T, 1, 0.12, 0.42), 1), restL = reach(...rel(T, 0, -0.12, 0.42), -1);
  let armR = restR, armL = restL;
  const mouthR = reach(...rel(T, 1, 0.04, 0.64), 1), mouthL = reach(...rel(T, 0, -0.04, 0.64), -1);
  const toCup = reach(...rel(T, 1, 0.2, 0.5), 1), toBread = reach(...rel(T, 0, -0.18, 0.5), -1), toShroom = reach(...rel(T, 0, -0.27, 0.52), -1);
  Wd.thumb.visible = false;
  // 1) the wine: right hand to the cup, cup to the mouth (sip, head back), cup back down
  {
    const s = TASTES[0], t = f - s.t0;
    if (t >= 0 && t < 40) {
      armR = t < 7 ? mix2(restR, toCup, minJerk(t / 7)) : t < 16 ? mix2(toCup, mouthR, minJerk((t - 8) / 8)) : t < 28 ? mouthR : mix2(mouthR, toCup, minJerk((t - 28) / 7));
      if (t >= 36) armR = mix2(toCup, restR, minJerk((t - 36) / 4));
      if (t >= 14 && t < 28) { face = t < 22 ? "yum" : "chew"; headTilt = -0.12; }
    }
  }
  // 2) the bread: left hand to the loaf, a piece to the mouth, chew
  {
    const s = TASTES[1], t = f - s.t0;
    if (t >= 0 && t < 34) {
      armL = t < 7 ? mix2(restL, toBread, minJerk(t / 7)) : t < 15 ? mix2(toBread, mouthL, minJerk((t - 8) / 7)) : mix2(mouthL, restL, minJerk((t - 16) / 8));
      if (t >= 14) face = Math.floor(f / 4) % 2 ? "chew" : "calm";
    }
  }
  // 3) the mushrooms: reaches over, takes a SMALL one from the edge (not the big one), eats it
  {
    const s = TASTES[2], t = f - s.t0;
    if (t >= -8 && t < 30) {
      armL = t < 2 ? mix2(restL, toShroom, minJerk((t + 8) / 10)) : t < 10 ? mix2(toShroom, mouthL, minJerk((t - 2) / 8)) : mix2(mouthL, restL, minJerk((t - 12) / 8));
      if (t >= 10) face = Math.floor(f / 4) % 2 ? "chew" : "calm";
      if (t < 2) face = "smug";
    }
  }
  // the swallow (gulp, eyes up) then "Fine.": thumbs-up and a big smug grin, a little hop
  for (const s of TASTES) {
    if (f >= s.gulp && f < s.fine) { face = "calm"; sy = 1 - 0.03 * Math.sin(Math.PI * (f - s.gulp) / 9); headTilt = 0.04; }
    if (f >= s.fine - 1 && f < s.fine + 18) {
      const k = hit(f, s.fine - 1, { antic: 1, act: 3, settle: 10, dip: 0.12, over: 0.25 });
      face = "smug"; armR = mix2(restR, reach(...rel(T, 1, 0.13, 0.64), 1), clamp(k, 0, 1.1)); sy = 1 + 0.05 * clamp(k, 0, 1.2);
      Wd.thumb.visible = f >= s.fine + 1;
      if (f >= s.fine + 14) armR = mix2(armR, restR, minJerk((f - s.fine - 14) / 4));
    }
  }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, roll });
  Wd.thumb.rotation.z = -(armR[0] + armR[1]);   // keep the thumb pointing up whatever the arm does
}

function placeProps(f: number, Wd: World4) {
  Wd.taster.group.updateMatrixWorld(true);
  const hR = Wd.taster.hand[1].getWorldPosition(new THREE.Vector3()), hL = Wd.taster.hand[0].getWorldPosition(new THREE.Vector3());
  // the cup: table -> right hand -> table
  const s0 = TASTES[0], t = f - s0.t0;
  const inHand = t >= 6 && t < 35 ? 1 : 0;
  const k = inHand ? minJerk(clamp((t - 6) / 2)) : t >= 35 && t < 38 ? 1 - minJerk((t - 35) / 3) : 0;
  Wd.cup.position.copy(Wd.cupHome).lerp(hR.clone().add(new THREE.Vector3(0, -0.06, 0.04)), k);
  Wd.cup.rotation.z = t >= 14 && t < 28 ? 0.9 * minJerk(clamp((t - 14) / 5)) : 0;
  // the bread piece: off the loaf into the left hand, eaten at the mouth
  const s1 = TASTES[1], tb = f - s1.t0;
  Wd.crust.visible = tb >= 6 && tb < 15;
  Wd.crust.position.copy(hL).add(new THREE.Vector3(0, 0.02, 0.04));
  Wd.room.bread.scale.setScalar(tb >= 6 ? 0.9 : 1);
  // the small mushroom: from the edge of the heap into the left hand, eaten
  const s2 = TASTES[2], tm = f - s2.t0;
  Wd.pick.visible = tm < 1;
  Wd.shroom.visible = tm >= 1 && tm < 11;
  Wd.shroom.position.copy(hL).add(new THREE.Vector3(0, 0.0, 0.05));
}

function poseEmperor(f: number, Wd: World4, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: BFace = "smug", lean = 0.02 * idle(f, 11), sy = 1 + 0.012 * idle(f, 11), headTilt = 0.03 * idle(f, 11), roll = 0;
  const cupHold = reach(...rel(E, 0, -0.16 + 0.02 * Math.sin(f * 0.2), 0.5), -1);
  let armL = cupHold, armR = reach(...rel(E, 1, 0.12, 0.42), 1);
  // "huge feast": raises his cup to the guests
  if (f < W4.the) { const k = hit(f, W4.huge - 6, { antic: 3, act: 4, settle: 12, dip: 0.1, over: 0.2 }); armL = mix2(cupHold, reach(...rel(E, 0, -0.14, 0.74), -1), clamp(k, 0, 1.1)); face = k > 0.3 ? "grin" : "smug"; }
  // tasting: leans toward the taster, staring; "Fine.": a satisfied grin
  if (tense(f)) { face = "calm"; lean = 0.06; roll = -0.08; headTilt = -0.08; }
  if (relief(f)) { face = "grin"; sy = 1 + 0.03 * Math.abs(Math.sin(f * 0.5)); }
  // "the emperor's favourite": drools over the mushrooms, rubs his hands
  if (f >= W4.then2 && f < W4.mushrooms - 4) {
    face = "yum"; lean = 0.08; roll = 0.05 * Math.sin(f * 0.3);
    armR = reach(...rel(E, 1, 0.05 + 0.03 * Math.sin(f * 0.9), 0.36 + 0.02 * Math.cos(f * 0.9)), 1);   // rubs his belly
  }
  // after the last "Fine.": his eyes on the big one, the hand creeping toward it
  if (f >= W4.fine3 + 10) { face = "yum"; armR = mix2(armR, reach(...rel(E, 1, 0.28, 0.5), 1), minJerk(clamp((f - W4.fine3 - 10) / 14))); lean = 0.06; }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseEmpress(f: number, Wd: World4, cam: THREE.Camera) {
  const Q = Wd.empress;
  let face: BFace = "calm";
  const armR = reach(...rel(Q, 1, 0.12, 0.48 + 0.02 * Math.sin(f * 0.12)), 1);
  let armL = reach(...rel(Q, 0, 0.0, 0.42), -1), lean = 0.015 * idle(f, 41), headTilt = 0.05 + 0.03 * idle(f, 41);
  if (f >= W4.huge - 4 && f < W4.the) face = "grin";
  if (tense(f)) { face = "calm"; lean = 0.03; }
  if (relief(f)) face = "grin";
  // when the taster takes a small mushroom and leaves the big one: a quick sly look (she knows)
  if (f >= W4.mushrooms - 2 && f < W4.fine3 - 4) { face = "sly"; headTilt = -0.06; armL = reach(...rel(Q, 0, -0.14, 0.6), -1); }
  Q.setFace(face);
  Q.update(cam, { armL, armR, lean, headTilt, sy: 1 + 0.01 * idle(f, 41) });
}

function poseCourt(f: number, Wd: World4, cam: THREE.Camera) {
  for (const [G, side, seed] of [[Wd.guardA, 0, 5], [Wd.guardB, 1, 14]] as [Bean, 0 | 1, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    G.setFace(tense(f) ? "calm" : relief(f) ? "grin" : "calm");
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: 0.01 * idle(f, seed + 1) + (tense(f) ? 0.04 : 0), headTilt: 0.02 * idle(f, seed) + (tense(f) ? 0.06 * -sgn : 0) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  const sen: [Bean, 0 | 1, number][] = [[Wd.senA, 1, 31], [Wd.senB, 0, 37], [Wd.senC, 1, 43], [Wd.senD, 0, 47]];
  sen.forEach(([S, cupSide, seed], i) => {
    const sgn = cupSide ? 1 : -1;
    // feasting: they toast on "huge feast", stare during the tastings, cheer the "Fine."
    let y = 0.48 + 0.02 * Math.sin(f * 0.1 + seed);
    const toast = f >= W4.huge - 2 + i * 2 && f < W4.the + 4;
    if (toast) y = 0.72;
    if (relief(f)) y = 0.62 + 0.04 * Math.sin(f * 0.6 + seed);
    const cupArm = reach(...rel(S, cupSide, sgn * 0.13, y), cupSide ? 1 : -1);
    const other: [number, number] = relief(f) ? [-sgn * 2.2, sgn * 0.4] : [-sgn * 0.2, -sgn * 0.15];
    const face: BFace = toast || relief(f) ? "grin" : tense(f) ? "calm" : "smug";
    S.setFace(face);
    S.update(cam, { armL: cupSide ? other : cupArm, armR: cupSide ? cupArm : other, sy: 1 + 0.012 * idle(f, seed) + (relief(f) ? 0.03 * Math.abs(Math.sin(f * 0.6 + seed)) : 0), lean: 0.015 * idle(f, seed + 2) + (tense(f) ? 0.05 : 0), headTilt: 0.03 * idle(f, seed) });
  });
}

export function direct4(f: number, Wd: World4, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  poseTaster(f, Wd, cam);
  placeProps(f, Wd);
  poseEmpress(f, Wd, cam);
  poseCourt(f, Wd, cam);
  Wd.room.update(f + 900);
}
