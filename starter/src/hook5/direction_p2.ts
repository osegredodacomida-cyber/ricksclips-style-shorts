// PART 2 (global 5.0 - 17.1 s, 363 frames): "The emperor even joked: 'Poison? Not with my human shield!'
// And the whole court laughed. You see, back then, emperors had a food taster.
// Every plate, every cup, went into his mouth first."
// Reference functions: mocker line (5-7 s) -> the court laughs (reward) -> "You see," setup with a detail insert per
// sentence. Camera: one continuous take inside the hall, ~2 s per framing with gentle glides, punch-ins on
// "Poison?" and "food taster", everything named is on screen when it is said.
import * as THREE from "three";
import { applyFramed } from "./framing";
import { buildRomanHall } from "./world6";
import type { Face } from "../puppet";
import { Bean } from "./bean";
import { clamp, hit, idle, lerp, minJerk, wobble } from "../anim";
import { goldCup, goldSpoon, spear, reach, rel, mix2 } from "./direction5";
import WORDS from "./p2_words.json";

export const DURATION2 = 363;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
// word clock (frames), from the edited narration p2_words.json
export const W2 = {
  the: wt(0), emperor: wt(1), even: wt(2), joked: wt(3), poison: wt(4), not: wt(5), with: wt(6), my: wt(7), human: wt(8), shield: wt(9),
  and: wt(10), the2: wt(11), whole: wt(12), court: wt(13), laughed: wt(14), you: wt(15), see: wt(16), back: wt(17), then: wt(18),
  emperors: wt(19), had: wt(20), a: wt(21), food: wt(22), taster: wt(23), every: wt(24), plate: wt(25), every2: wt(26), cup: wt(27),
  went: wt(28), into: wt(29), his: wt(30), mouth: wt(31), first: wt(32), end: fr(WORDS.dur - 0.35),
};
export const CAPS2: { f: number; w: string; c?: string }[] = [
  { f: W2.the, w: "The emperor", c: "#ffd23a" }, { f: W2.even, w: "even joked:" }, { f: W2.poison, w: "\"Poison?\"", c: "#8be04a" },
  { f: W2.not, w: "Not with" }, { f: W2.my, w: "my human" }, { f: W2.shield, w: "shield!\"", c: "#ffd23a" },
  { f: W2.and, w: "And the" }, { f: W2.whole, w: "whole court" }, { f: W2.laughed, w: "laughed.", c: "#ffd23a" },
  { f: W2.you, w: "You see," }, { f: W2.back, w: "back then," }, { f: W2.emperors, w: "emperors" }, { f: W2.had, w: "had a" },
  { f: W2.food, w: "food taster.", c: "#ffd23a" }, { f: W2.every, w: "Every plate," }, { f: W2.every2, w: "every cup," },
  { f: W2.went, w: "went into" }, { f: W2.his, w: "his mouth" }, { f: W2.first, w: "first.", c: "#ff4a3d" },
];

function plate() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: "#f0b52c", metalness: 0.8, roughness: 0.22 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 24), m);
  const food = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: "#c8562a", roughness: 0.5 })); food.scale.y = 0.5; food.position.y = 0.04;
  const herb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: "#5a9a3a" })); herb.position.set(0.05, 0.08, 0.02);
  g.add(p, food, herb); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  return g;
}

export function makeWorld2() {
  const room = buildRomanHall();
  const D = room.DAIS;
  const taster = new Bean({ outfit: "taster", tunic: "#e9b23a", accent: "#b8322a", height: 1.55, seed: 3 });
  const emperor = new Bean({ outfit: "emperor", tunic: "#6a2d8c", accent: "#e9c24a", height: 1.7, wide: 1.45, seed: 11, stubble: true });
  const guardA = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.75, seed: 5, moustache: true });
  const guardB = new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.72, seed: 14 });
  const senA = new Bean({ outfit: "senator", tunic: "#f1ede4", accent: "#b8262a", height: 1.62, wide: 1.15, seed: 31 });
  const senB = new Bean({ outfit: "senator", tunic: "#e8f0e4", accent: "#2f6a4a", height: 1.58, wide: 1.25, seed: 37, moustache: true });
  emperor.group.position.set(0, D, -5.0);
  taster.group.position.set(0.6, D, -4.65);
  guardA.group.position.set(-1.2, D, -5.45);
  guardB.group.position.set(1.2, D, -5.45);
  senA.group.position.set(-1.1, D, -4.45);
  senB.group.position.set(-1.3, 0, -3.55);
  const actors = [taster, emperor, guardA, guardB, senA, senB];
  ["taster", "emperor", "guardA", "guardB", "senA", "senB"].forEach((n, i) => { actors[i].group.userData.actor = n; room.scene.add(actors[i].group); });
  // the serving table now stands on the dais at the taster's right (smaller), with a plate he tastes from
  room.table.position.set(1.3, D, -4.5); room.table.scale.set(0.6, 1, 0.6);
  const dish = plate(); dish.position.set(1.16, D + 0.86, -4.42); room.scene.add(dish);
  const spoon = goldSpoon(); taster.hand[1].add(spoon);
  const tcup = goldCup(); taster.hand[0].add(tcup); tcup.scale.setScalar(0.8);
  const ecup = goldCup(); emperor.hand[0].add(ecup);
  const scA = goldCup(); senA.hand[1].add(scA); scA.scale.setScalar(0.8);
  const scB = goldCup(); senB.hand[0].add(scB); scB.scale.setScalar(0.8);
  const spA = spear(); guardA.hand[0].add(spA);
  const spB = spear(); guardB.hand[1].add(spB);
  return { room, taster, emperor, guardA, guardB, senA, senB, actors, spoon, tcup, ecup, spA, spB, dish };
}
export type World2 = ReturnType<typeof makeWorld2>;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
const K: Record<string, Key> = {
  open: { p: [0.85, 2.12, -1.45], l: [0.1, 1.62, -5.0], fov: 40 },
  two: { p: [0.3, 1.92, -2.5], l: [0.15, 1.6, -5.0], fov: 40 },         // emperor + taster, medium
  face: { p: [0.04, 1.98, -3.55], l: [0.0, 1.94, -5.0], fov: 40 },      // punch on "Poison?": his face ~60 %
  shield: { p: [-0.42, 1.96, -2.6], l: [0.08, 1.74, -4.8], fov: 40 },      // both, the taster pulled in front
  court: { p: [-0.2, 2.3, -0.95], l: [-0.15, 1.3, -4.7], fov: 50 },     // the court laughs: senators, guards, emperor
  taster: { p: [0.86, 1.98, -2.7], l: [0.72, 1.66, -4.65], fov: 40 },  // "food taster": him, napkin, table
  taster2: { p: [0.8, 1.92, -3.2], l: [0.7, 1.7, -4.65], fov: 40 },
  plate: { p: [0.98, 1.98, -2.95], l: [0.88, 1.64, -4.5], fov: 40 },    // insert: spoon from the plate to the mouth
  cup: { p: [0.62, 1.86, -3.55], l: [0.52, 1.72, -4.6], fov: 40 },       // insert: the cup
  first: { p: [0.42, 2.02, -2.95], l: [0.28, 1.84, -4.85], fov: 40 },      // his mouth first, the emperor waiting behind
};
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.005): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
// a list of moves; between moves the camera creeps toward its subject (never frozen)
const MOVES: [number, number, string, (t: number) => number][] = [
  [-6, 50, "two", minJerk],
  [W2.poison - 1, W2.poison + 9, "face", easeOutPunch],
  [W2.not + 2, W2.shield - 2, "shield", minJerk],
  [W2.and - 4, W2.laughed + 6, "court", minJerk],
  [W2.you - 2, W2.had + 3, "taster", minJerk],
  [W2.food, W2.food + 9, "taster2", easeOutPunch],
  [W2.every - 6, W2.every + 8, "plate", minJerk],
  [W2.every2 - 3, W2.every2 + 10, "cup", minJerk],
  [W2.into, W2.first + 4, "first", minJerk],
];
export function cameraAt2(f: number, cam: THREE.PerspectiveCamera) {
  let c: Cam = at(K.open);
  for (const [f0, f1, k] of MOVES) {
    if (f < f0) break;
    const prev = c, target = at(K[k]);
    const m = MOVES.find((x) => x[0] === f0)!;
    if (f < f1) { c = mixCam(prev, target, m[3]((f - f0) / (f1 - f0))); return apply(cam, c); }
    c = target;
    const next = MOVES[MOVES.indexOf(m) + 1];
    const holdEnd = next ? next[0] : 99999;
    if (f < holdEnd) { c = creep(target, f - f1, 0.0045); return apply(cam, c); }
    c = creep(target, holdEnd - f1, 0.0045);
  }
  return apply(cam, c);
}
let RAW: Cam | null = null;
/** the camera before the framing rule: the next part starts from exactly this, so the seam has no jump */
export function rawCam2(f: number) { cameraAt2(f, new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100)); const r = RAW!; return { p: r.p.clone(), l: r.l.clone(), fov: r.fov }; }
function apply(cam: THREE.PerspectiveCamera, c: Cam) { RAW = c; applyFramed(cam, c.p, c.l, c.fov); }

// ------------------------------------------------------------------ ACTING
/** talking mouth: open on stressed syllables, closed between (frames of each syllable onset) */
const talk = (f: number, sylls: number[], end: number) => { if (f >= end) return false; for (let i = sylls.length - 1; i >= 0; i--) if (f >= sylls[i]) return f - sylls[i] < 4; return false; };
const laughing = (f: number, d: number) => f >= W2.laughed - 18 + d && f < W2.you + 4 + d;

function poseEmperor(f: number, Wd: World2, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: Face = "smug", lean = 0.02 * idle(f, 11), sy = 1 + 0.012 * idle(f, 11), headTilt = 0.03 * idle(f, 11), roll = 0;
  const cupHold = reach(...rel(E, 0, -0.12, 0.44), -1);
  let armL = cupHold, armR = reach(...rel(E, 1, 0.12, 0.4), 1);
  // "The emperor even joked": swirls his wine, chin up, smug
  armL = mix2(cupHold, reach(...rel(E, 0, -0.16 + 0.02 * Math.sin(f * 0.25), 0.56 + 0.02 * Math.cos(f * 0.25)), -1), clamp((f - 6) / 10));
  // "Poison?": eyebrows up, a scoff (mouth on the syllables), body leans back
  const sylls = [W2.poison, W2.poison + 5, W2.not, W2.with, W2.my, W2.human, W2.human + 6, W2.shield];
  if (f >= W2.poison - 2 && f < W2.and) {
    face = talk(f, sylls, W2.shield + 10) ? "grin" : "smug";
    const k = hit(f, W2.poison - 2, { antic: 2, act: 3, settle: 8, dip: 0.1, over: 0.2 });
    lean = -0.08 * clamp(k, 0, 1.2); headTilt = 0.08 * clamp(k, 0, 1);
  }
  // "human shield": grabs the taster by the shoulder and pulls him in front of himself
  const grab = clamp((f - W2.human + 4) / 8);
  if (f >= W2.human - 4 && f < W2.you + 10) armR = mix2(armR, reach(...rel(E, 1, 0.27, 0.47), 1), minJerk(grab) * (1 - clamp((f - W2.you) / 10)));
  // the court laughs: he roars, belly bounce, head back
  if (laughing(f, 0)) { face = "grin"; sy = 1 + 0.05 * Math.abs(Math.sin(f * 0.55)); lean = -0.1 - 0.03 * Math.sin(f * 0.55); headTilt = -0.05; }
  // "went into his mouth first": he leans toward the taster, impatient, waiting for his food
  if (f >= W2.mouth - 6) { const k = minJerk(clamp((f - W2.mouth + 6) / 10)); face = "angry"; roll = -0.1 * k; lean = 0.05 * k; armL = mix2(armL, reach(...rel(E, 0, -0.18, 0.5), -1), k); headTilt = -0.06 * k + 0.02 * Math.sin(f * 0.4); }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseTaster(f: number, Wd: World2, cam: THREE.Camera) {
  const T = Wd.taster, D = Wd.room.DAIS;
  // position: pulled in front of the emperor on "human shield", back to his spot when the narrator moves on
  const pull = minJerk(clamp((f - W2.human) / 8)) * (1 - minJerk(clamp((f - W2.you - 4) / 14)));
  T.group.position.set(lerp(0.6, 0.34, pull), D + 0.03 * Math.sin(Math.PI * clamp((f - W2.human) / 8)) * (pull < 1 ? 1 : 0), lerp(-4.65, -4.36, pull));
  let face: Face = "calm", lean = 0.02 * idle(f, 3), sy = 1 + 0.012 * idle(f, 3), headTilt = 0.03 * idle(f, 3), roll = 0;
  const spoonRest = reach(...rel(T, 1, 0.12, 0.44), 1);
  const cupRest = reach(...rel(T, 0, -0.12, 0.44), -1);
  let armR = spoonRest, armL = cupRest;
  // listening to the joke: polite smile; grabbed: shock + sweat; the court laughs: forced nervous laugh
  if (f >= W2.human) { face = "shock"; roll = 0.08 * pull; }
  if (f >= W2.laughed - 14 && f < W2.you + 6) { face = Math.floor(f / 4) % 2 ? "grin" : "calm"; sy = 1 + 0.03 * Math.abs(Math.sin(f * 0.7)); }
  // "You see, ... a food taster": proud, pats his napkin, shows the spoon
  if (f >= W2.you + 6 && f < W2.every - 6) {
    face = f >= W2.food ? "smug" : "calm";
    const k = hit(f, W2.food - 3, { antic: 3, act: 3, settle: 10, dip: 0.1, over: 0.2 });
    armR = mix2(spoonRest, reach(...rel(T, 1, 0.14, 0.6), 1), clamp(k, 0, 1.15));                // raises the spoon like a badge
    armL = mix2(cupRest, reach(...rel(T, 0, -0.02, 0.5), -1), clamp((f - W2.you - 6) / 8) * (1 - clamp((f - W2.food + 6) / 6))); // pats the napkin
    sy += 0.03 * clamp(k, 0, 1);
  }
  // "Every plate": spoon dips into the plate on the table, up to the mouth
  const dish = reach(...rel(T, 1, 0.24, 0.53), 1), mouth = reach(...rel(T, 1, 0.03, 0.64), 1);
  if (f >= W2.every - 6 && f < W2.every2 - 2) {
    const t = f - (W2.every - 6);
    armR = t < 7 ? mix2(spoonRest, dish, minJerk(t / 7)) : mix2(dish, mouth, minJerk(clamp((t - 9) / 7)));
    face = t > 16 ? "yum" : "calm";
  }
  // "every cup": the cup to his mouth, head back
  if (f >= W2.every2 - 2 && f < W2.went + 2) {
    const t = f - (W2.every2 - 2);
    armR = mix2(mouth, spoonRest, minJerk(clamp(t / 6)));
    armL = mix2(cupRest, reach(...rel(T, 0, -0.03, 0.64), -1), minJerk(clamp((t - 2) / 7)));
    face = t > 9 ? "yum" : "calm"; headTilt = -0.1 * minJerk(clamp((t - 6) / 5));
  }
  // "went into his mouth first": cup down, chews with puffed cheeks, eyes to the lens
  if (f >= W2.went + 2) {
    const t = f - (W2.went + 2);
    armL = mix2(reach(...rel(T, 0, -0.03, 0.64), -1), cupRest, minJerk(clamp(t / 7)));
    face = Math.floor(f / 5) % 2 ? "chew" : "calm"; sy = 1 + 0.03 * Math.sin(f * 0.6);
    if (f >= W2.first + 4) face = "smug";
  }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, roll });
  Wd.spoon.rotation.z = -(armR[0] + armR[1]) + 0.35;
  Wd.tcup.rotation.z = -(armL[0] + armL[1]) + (f >= W2.every2 + 4 && f < W2.went + 8 ? -0.9 : 0); Wd.tcup.position.set(0, -0.02, 0.05);
}

function poseCourt(f: number, Wd: World2, cam: THREE.Camera) {
  // guards at attention, then crack up in a chain; senators chat, then laugh hardest (spill wine)
  for (const [G, side, d, seed] of [[Wd.guardA, 0, 3, 5], [Wd.guardB, 1, 6, 14]] as [Bean, 0 | 1, number, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9];
    let free: [number, number] = [sgn * 0.15, sgn * 0.1], face: Face = "calm", sy = 1 + 0.01 * idle(f, seed), lean = 0.01 * idle(f, seed + 1);
    if (laughing(f, d)) { face = "grin"; sy = 1 + 0.05 * Math.abs(Math.sin(f * 0.6 + seed)); lean = -0.12; free = [sgn * 0.5, -sgn * 1.9]; } // hand on belly
    G.setFace(face);
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy, lean, headTilt: 0.02 * idle(f, seed) + (laughing(f, d) ? 0.08 * sgn : 0) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  for (const [S, cupSide, d, seed] of [[Wd.senA, 1, 0, 31], [Wd.senB, 0, 4, 37]] as [Bean, 0 | 1, number, number][]) {
    const sgn = cupSide ? 1 : -1;
    const cupArm = reach(...rel(S, cupSide, sgn * 0.13, 0.48 + 0.02 * Math.sin(f * 0.1 + seed)), cupSide ? 1 : -1);
    let other: [number, number] = [-sgn * 0.2, -sgn * 0.15], face: Face = f > W2.poison + 4 ? "smug" : "calm", sy = 1 + 0.012 * idle(f, seed), lean = 0.015 * idle(f, seed + 2), roll = 0;
    if (laughing(f, d)) { face = "grin"; sy = 1 + 0.06 * Math.abs(Math.sin(f * 0.65 + seed)); lean = -0.15; roll = 0.06 * Math.sin(f * 0.3 + seed); other = [-sgn * 2.3, sgn * 0.5]; } // slaps the air
    S.setFace(face);
    const armCup = laughing(f, d) ? mix2(cupArm, reach(...rel(S, cupSide, sgn * 0.2, 0.62), cupSide ? 1 : -1), 0.7) : cupArm;
    S.update(cam, { armL: cupSide ? other : armCup, armR: cupSide ? armCup : other, sy, lean, roll, headTilt: 0.03 * idle(f, seed) });
  }
}

export function direct2(f: number, Wd: World2, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  poseTaster(f, Wd, cam);
  poseCourt(f, Wd, cam);
  Wd.room.update(f + 150);
  void wobble;
}
