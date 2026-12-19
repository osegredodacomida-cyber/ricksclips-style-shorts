// PART 7 (global ~51 - 69 s): "Here's the trick: the poison was only on that one big mushroom, the one the taster knew
// he'd never touch. And the doctor's feather? Dipped in poison too. The taster, the doctor, and the emperor's wife were
// all in on it. So the man paid to taste every dish for the emperor served him his very last one."
// Continues part 6 without a cut. The reveal is told like the reference tells a twist: the narrator's "trick" sends us
// back (a 5-frame dissolve into a warm, faded flashback of the feast: a skull pops over the big mushroom, the taster's
// hand hovers over it, wags a finger, takes a small one), then a 5-frame dissolve back to now: the doctor dips the
// feather in a green vial, the camera visits the three conspirators one by one (each turns sly on their word), and
// the last beat: the taster serves one last mushroom, the emperor falls face-first, the three raise a toast while the
// camera cranes back over the hall. Framing follows the whole-body rule (framing.ts).
import * as THREE from "three";
import { applyFramed } from "./framing";
import { Bean, type BFace } from "./bean";
import { clamp, idle, lerp, minJerk, makeCanvas } from "../anim";
import { reach, rel, mix2, goldCup } from "./direction5";
import { makeWorld4 } from "./direction_p4";
import { mushroom } from "./feast";
import { cameraAt6, direct6, makeWorld6, DURATION6 } from "./direction_p6";
import WORDS from "./p7_words.json";

export const DURATION7 = Math.ceil(WORDS.dur * 30) + 1;
const fr = (t: number) => Math.round(t * 30);
const wt = (i: number) => fr(WORDS.words[i].t);
export const W7 = {
  heres: wt(0), trick: wt(2), poison: wt(4), only: wt(6), big: wt(10), mushroom: wt(11), the1: wt(12), taster1: wt(15),
  knew: wt(16), never: wt(18), touch: wt(19), and: wt(20), doctors: wt(22), feather: wt(23), dipped: wt(24), poison2: wt(26),
  too: wt(27), taster2: wt(29), doctor2: wt(31), and2: wt(32), wife: wt(35), all: wt(37), it: wt(40), so: wt(41),
  man: wt(43), paid: wt(44), taste: wt(46), every: wt(47), dish: wt(48), emperor: wt(51), served: wt(52), him: wt(53),
  very: wt(55), last: wt(56), one: wt(57), end: fr(WORDS.dur - 1.5),
};
// the flashback: from just before "the poison" to just before "And" (5-frame dissolves both ways)
export const FB0 = W7.poison - 6, FB1 = W7.and - 8, XF = 5;
export const CAPS7: { f: number; w: string; c?: string }[] = [
  { f: W7.heres, w: "Here's" }, { f: W7.trick - 2, w: "the trick:", c: "#ffd23a" },
  { f: W7.poison - 6, w: "the poison", c: "#8be04a" }, { f: W7.only, w: "was only on" }, { f: W7.big - 6, w: "that one" },
  { f: W7.big, w: "big mushroom,", c: "#ff6a3a" }, { f: W7.the1, w: "the one" }, { f: W7.taster1 - 6, w: "the taster" },
  { f: W7.knew, w: "knew he'd" }, { f: W7.never, w: "never touch.", c: "#ff4a3d" },
  { f: W7.and, w: "And the" }, { f: W7.doctors, w: "doctor's" }, { f: W7.feather, w: "feather?", c: "#ffffff" },
  { f: W7.dipped, w: "Dipped in" }, { f: W7.poison2, w: "poison too.", c: "#8be04a" },
  { f: W7.taster2 - 6, w: "The taster,", c: "#ffd23a" }, { f: W7.doctor2 - 6, w: "the doctor,", c: "#7fc8ff" },
  { f: W7.and2, w: "and the" }, { f: W7.wife - 13, w: "emperor's" }, { f: W7.wife, w: "wife", c: "#4ad8c8" },
  { f: W7.all - 6, w: "were all" }, { f: W7.all + 4, w: "in on it.", c: "#ff4a3d" },
  { f: W7.so, w: "So the man" }, { f: W7.paid, w: "paid to" }, { f: W7.taste, w: "taste" }, { f: W7.every, w: "every dish", c: "#ffd23a" },
  { f: W7.dish + 5, w: "for the" }, { f: W7.emperor, w: "emperor" }, { f: W7.served, w: "served him" },
  { f: W7.him + 5, w: "his very" }, { f: W7.last, w: "last one.", c: "#ff4a3d" },
];

// ------------------------------------------------------------------ PROPS
function skullCard() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "rgba(120,230,80,0.35)"; g.beginPath(); g.arc(128, 124, 120, 0, Math.PI * 2); g.fill();   // green glow
  const head = () => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(205, 30, 222, 95, 204, 140); g.lineTo(186, 168); g.lineTo(178, 206); g.lineTo(78, 206); g.lineTo(70, 168); g.lineTo(52, 140); g.bezierCurveTo(34, 95, 51, 30, 128, 30); };
  g.fillStyle = "#f6f2e6"; head(); g.fill(); g.strokeStyle = "#1b1622"; g.lineWidth = 9; head(); g.stroke();
  g.fillStyle = "#1b1622";
  g.beginPath(); g.ellipse(94, 118, 24, 27, 0.15, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(162, 118, 24, 27, -0.15, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(128, 142); g.lineTo(116, 166); g.lineTo(140, 166); g.closePath(); g.fill();
  g.lineWidth = 6; for (const x of [104, 128, 152]) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 206); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.renderOrder = 5; m.visible = false;
  return m;
}
/** a skull pops (overshoot) at f0 and fades out after `hold` frames */
function popSkull(S: THREE.Mesh, f: number, f0: number, hold: number, pos: THREE.Vector3, cam: THREE.Camera, size = 1) {
  const t = f - f0;
  S.visible = t >= 0 && t < hold + 8;
  if (!S.visible) return;
  const pop = t < 8 ? 1.25 * Math.sin((Math.PI / 2) * Math.min(1, t / 5)) - 0.25 * clamp((t - 5) / 3) : 1;
  const out = t > hold ? 1 - (t - hold) / 8 : 1;
  S.scale.setScalar(Math.max(0.001, size * pop * out));
  S.position.copy(pos).add(new THREE.Vector3(0, 0.02 * Math.sin(f * 0.25), 0));
  S.quaternion.copy(cam.quaternion);
  S.rotation.z += 0.08 * Math.sin(f * 0.35);
}
function vialProp() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.08, 14), new THREE.MeshStandardMaterial({ color: "#cfe8e0", transparent: true, opacity: 0.45, roughness: 0.05 }));
  glass.position.y = 0.04;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.055, 14), new THREE.MeshStandardMaterial({ color: "#6fe03a", emissive: "#3aa81a", emissiveIntensity: 0.9 }));
  liquid.position.y = 0.03;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.03, 10), glass.material); neck.position.y = 0.095;
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.084, 14), new THREE.MeshBasicMaterial({ color: "#1b1622", side: THREE.BackSide })); ink.position.y = 0.04;
  g.add(ink, liquid, glass, neck);
  return g;
}
const greenM = new THREE.MeshStandardMaterial({ color: "#7cf03a", emissive: "#4ac81a", emissiveIntensity: 1.0, roughness: 0.15 });
function drop() { const d = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), greenM); d.scale.y = 1.5; d.visible = false; return d; }

// ------------------------------------------------------------------ WORLDS
/** now: the night feast exactly as part 6 ended, plus the vial, the green feather tip, a skull, the last mushroom */
export function makeWorld7() {
  const W = makeWorld6();
  const tmp = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100);
  cameraAt6(DURATION6 - 1, tmp); direct6(DURATION6 - 1, W, tmp);
  const vial = vialProp(); vial.scale.setScalar(2.2); W.doctor.hand[0].add(vial); vial.visible = false;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), greenM); tip.scale.set(1.0, 2.2, 0.3); tip.position.set(0, 0.33, 0.004); tip.visible = false;
  W.feather.pivot.add(tip);
  const skull = skullCard(); W.room.scene.add(skull);
  const drips = [0, 1].map(() => { const d = drop(); W.room.scene.add(d); return d; });
  const last = mushroom(0.045); last.visible = false; W.room.scene.add(last);
  const tcup = goldCup(); tcup.scale.setScalar(0.8); W.taster.hand[1].add(tcup); tcup.visible = false;
  return { ...W, vial, tip, skull, drips, last, tcup };
}
export type World7 = ReturnType<typeof makeWorld7>;

/** the flashback: the feast before anyone ate (part 4's world), the big mushroom still on top, glistening green */
export function makeWorldFB() {
  const W = makeWorld4();
  const big = W.room.mm.big;
  big.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && (m.material as THREE.MeshStandardMaterial).color?.getHexString() === "b8442a") {
      const mat = (m.material as THREE.MeshStandardMaterial).clone(); mat.emissive = new THREE.Color("#3ac81a"); mat.emissiveIntensity = 0.0; m.material = mat;
      m.userData.poison = mat;
    }
  });
  const skull = skullCard(); W.room.scene.add(skull);
  const drips = [0, 1, 2].map(() => { const d = drop(); W.room.scene.add(d); return d; });
  return { ...W, skull, drips };
}
export type WorldFB = ReturnType<typeof makeWorldFB>;

// ------------------------------------------------------------------ CAMERA
type Key = { p: number[]; l: number[]; fov: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const at = (k: Key): Cam => ({ p: V(k.p), l: V(k.l), fov: k.fov });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const creep = (c: Cam, frames: number, rate = 0.0045): Cam => { c.p.add(c.l.clone().sub(c.p).normalize().multiplyScalar(rate * frames)); return c; };
const easeOutPunch = (t: number) => 1 - Math.pow(1 - clamp(t), 3.2);
type Move = [number, number, string, (t: number) => number];
function run(f: number, start: Cam, K: Record<string, Key>, MOVES: Move[], cam: THREE.PerspectiveCamera, slow: Record<string, number> = {}) {
  let c: Cam = { p: start.p.clone(), l: start.l.clone(), fov: start.fov };
  for (let i = 0; i < MOVES.length; i++) {
    const [f0, f1, k, ease] = MOVES[i];
    if (f < f0) break;
    const prev = c, target = at(K[k]);
    if (f < f1) { c = mixCam(prev, target, ease((f - f0) / (f1 - f0))); return apply(cam, c); }
    const holdEnd = MOVES[i + 1] ? MOVES[i + 1][0] : 99999;
    c = creep(target, Math.min(f, holdEnd) - f1, slow[k] ?? 0.0045);
    if (f < holdEnd) return apply(cam, c);
  }
  return apply(cam, c);
}
function apply(cam: THREE.PerspectiveCamera, c: Cam) { applyFramed(cam, c.p, c.l, c.fov); }

const START: Cam = (() => {
  const c = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 100);
  cameraAt6(DURATION6, c);
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion);
  return { p: c.position.clone(), l: c.position.clone().add(dir.multiplyScalar(3.2)), fov: c.fov };
})();
const K: Record<string, Key> = {
  trick: { p: [0.86, 1.98, -3.35], l: [0.8, 1.8, -4.95], fov: 40 },      // "Here's the trick": the taster, finger up
  feather: { p: [-0.42, 1.98, -3.3], l: [-0.46, 1.8, -4.85], fov: 40 },  // the doctor shows the feather
  dip: { p: [-0.2, 1.98, -3.4], l: [-0.42, 1.78, -4.85], fov: 40 },      // the feather dipped in the (big, cartoon) vial
  taster: { p: [0.82, 1.98, -3.35], l: [0.8, 1.8, -4.95], fov: 40 },     // "The taster,"
  doctor: { p: [-0.46, 1.98, -3.3], l: [-0.5, 1.8, -4.85], fov: 40 },    // "the doctor,"
  wife: { p: [-0.8, 1.96, -3.35], l: [-0.8, 1.78, -5.0], fov: 40 },      // "and the emperor's wife"
  all: { p: [0.0, 2.2, -1.0], l: [0.0, 1.6, -4.9], fov: 46 },            // "were all in on it": the three and him
  serve: { p: [0.42, 1.98, -3.3], l: [0.42, 1.8, -4.95], fov: 40 },      // the taster serves the last one
  last: { p: [0.2, 1.95, -3.5], l: [0.2, 1.7, -4.95], fov: 40 },         // punch: he falls face-first
  crane: { p: [0.1, 3.0, -0.2], l: [0.05, 1.4, -4.6], fov: 48 },         // crane back over the hall: the toast
};
const MOVES: Move[] = [
  [0, W7.trick + 4, "trick", minJerk],
  // (flashback in between: its own camera)
  [FB1 - 2, W7.feather + 2, "feather", minJerk],
  [W7.dipped - 4, W7.dipped + 6, "dip", minJerk],
  [W7.taster2 - 8, W7.taster2 + 2, "taster", easeOutPunch],
  [W7.doctor2 - 8, W7.doctor2 + 2, "doctor", easeOutPunch],
  [W7.wife - 14, W7.wife, "wife", minJerk],
  [W7.all - 6, W7.all + 10, "all", minJerk],
  [W7.so - 4, W7.paid + 6, "serve", minJerk],
  [W7.last - 2, W7.last + 6, "last", easeOutPunch],
  [W7.one + 10, W7.one + 52, "crane", minJerk],
];
export function cameraAt7(f: number, cam: THREE.PerspectiveCamera) { run(f, START, K, MOVES, cam, { crane: 0.002 }); }

const KF: Record<string, Key> = {
  heap0: { p: [0.4, 1.86, -2.95], l: [0.26, 1.5, -4.5], fov: 40 },     // the feast, the heap, the big one on top
  heap: { p: [0.3, 1.72, -3.5], l: [0.24, 1.53, -4.5], fov: 40 },       // punch: "big mushroom"
  taster: { p: [0.6, 1.98, -3.3], l: [0.56, 1.8, -4.9], fov: 40 },       // his hand hovers over it
  wag: { p: [0.62, 1.98, -3.45], l: [0.58, 1.8, -4.9], fov: 40 },        // "never touch": the finger wag
};
const FB_START: Cam = at(KF.heap0);
const MOVES_FB: Move[] = [
  [FB0, W7.big - 2, "heap0", minJerk],
  [W7.big - 2, W7.big + 6, "heap", easeOutPunch],
  [W7.the1 - 4, W7.taster1 + 2, "taster", minJerk],
  [W7.never - 2, W7.never + 6, "wag", easeOutPunch],
];
export function cameraAtFB(f: number, cam: THREE.PerspectiveCamera) { run(f, FB_START, KF, MOVES_FB, cam); }

// ------------------------------------------------------------------ ACTING: NOW
const DIP = W7.dipped - 2;                       // the vial comes out
function poseDoctor(f: number, Wd: World7, cam: THREE.Camera) {
  const M = Wd.doctor;
  let face: BFace = "sly", lean = 0.02 * idle(f, 53), sy = 1 + 0.012 * idle(f, 53), headTilt = -0.05 + 0.03 * idle(f, 53);
  const raise = reach(...rel(M, 1, 0.09, 0.66), 1);
  let armR = reach(...rel(M, 1, 0.1, 0.52), 1);                 // part 6 left it at the emperor's mouth
  let armL = reach(...rel(M, 0, 0.0, 0.48), -1);
  if (f >= FB1) { armR = raise; armL = reach(...rel(M, 0, -0.12, 0.42), -1); face = "smug"; headTilt = 0.06 * Math.sin(f * 0.2); }
  // "Dipped in poison too": the vial comes out in the left hand, the feather goes in, comes out green
  const vialHold = reach(...rel(M, 0, 0.04, 0.56), -1), overVial = reach(...rel(M, 1, 0.0, 0.8), 1);
  if (f >= DIP) {
    armL = mix2(armL, vialHold, minJerk(clamp((f - DIP) / 6)));
    const down = f < W7.poison2 + 2 ? minJerk(clamp((f - DIP - 4) / 6)) : 1 - minJerk(clamp((f - W7.poison2 - 2) / 8));
    armR = mix2(raise, overVial, down);
    face = f < W7.poison2 ? "smug" : "sly";
  }
  if (f >= W7.taster2 - 6) { armL = reach(...rel(M, 0, -0.12, 0.42), -1); armR = raise; face = "sly"; }
  if (f >= W7.doctor2 - 4 && f < W7.doctor2 + 14) { const k = Math.sin(Math.PI * clamp((f - W7.doctor2 + 4) / 18)); sy = 1 + 0.05 * k; headTilt = -0.1; armR = mix2(raise, reach(...rel(M, 1, 0.16, 0.74), 1), k); }   // a little flourish
  // the toast at the end: feather raised like a glass
  if (f >= W7.one + 4) { face = "grin"; armR = reach(...rel(M, 1, 0.12, 0.74), 1); }
  M.setFace(face);
  M.update(cam, { armL, armR, lean, sy, headTilt });
}

function placeFeather(f: number, Wd: World7, cam: THREE.Camera) {
  const F = Wd.feather;
  Wd.doctor.group.updateMatrixWorld(true);
  const h = Wd.doctor.hand[1].getWorldPosition(new THREE.Vector3());
  F.group.visible = true;
  F.group.quaternion.copy(cam.quaternion);
  F.pivot.position.set(0, 0, 0);
  const camU = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  if (f < FB1) {                                         // still in his mouth (as part 6 ended)
    const E = Wd.emperor, mouth = E.group.position.clone().add(new THREE.Vector3(0, E.H * 0.78, 0));
    const camR = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), dir = mouth.clone().sub(h);
    F.group.position.copy(h).add(new THREE.Vector3(0, 0, 0.03));
    F.pivot.rotation.z = Math.atan2(dir.dot(camU), dir.dot(camR)) - Math.PI / 2;
    F.pivot.translateY(0.11); F.pivot.position.z = -0.06;
  } else {
    F.group.position.copy(h).add(new THREE.Vector3(0, 0, 0.03));
    let rz = 0.15 * Math.sin(f * 0.3);
    if (f >= DIP + 4) {                                  // tip down into the vial
      const down = f < W7.poison2 + 2 ? minJerk(clamp((f - DIP - 4) / 6)) : 1 - minJerk(clamp((f - W7.poison2 - 2) / 8));
      rz = lerp(rz, Math.PI, down);
      if (down > 0.5) {
        Wd.vial.updateMatrixWorld(true);
        const top = Wd.vial.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.16, 0.02));
        const tgt = top.add(camU.clone().multiplyScalar(0.33 - 0.03 * Math.sin(f * 0.9)));
        F.group.position.lerp(tgt, (down - 0.5) * 2);
      }
    }
    F.pivot.rotation.z = rz;
  }
  Wd.vial.visible = f >= DIP && f < W7.taster2 - 4;
  Wd.tip.visible = f >= W7.poison2 - 2;
  // two green drips fall off the tip once it is out
  Wd.tip.updateMatrixWorld(true);
  const tipW = Wd.tip.getWorldPosition(new THREE.Vector3());
  Wd.drips.forEach((d, i) => {
    const t = f - (W7.poison2 + 12 + i * 9);
    d.visible = t >= 0 && t < 12;
    if (d.visible) d.position.copy(tipW).add(new THREE.Vector3(0, -0.02 - 0.0035 * t * t, 0.02));
  });
  // the skull pops over the vial on "poison"
  Wd.vial.updateMatrixWorld(true);
  popSkull(Wd.skull, f, W7.poison2, 22, Wd.vial.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-0.2, 0.3, 0.08)), cam, 1.1);
}

function poseEmperor(f: number, Wd: World7, cam: THREE.Camera) {
  const E = Wd.emperor;
  let face: BFace = "queasy";
  let armL = reach(...rel(E, 0, -0.1, 0.62 + 0.03 * Math.sin(f * 1.3)), -1), armR = reach(...rel(E, 1, 0.24, 0.46), 1);
  let sy = 1 + 0.04 * Math.sin(f * 1.4), roll = 0.04 * Math.sin(f * 1.6), headTilt = -0.12, lean = -0.08;
  if (f >= FB1) {      // the feather is out: sways, hands at his throat, wobbly
    armL = reach(...rel(E, 0, -0.05, 0.53), -1); armR = reach(...rel(E, 1, 0.05, 0.53), 1);
    roll = 0.07 * Math.sin(f * 0.7); sy = 0.97 + 0.02 * Math.sin(f * 1.1); headTilt = -0.08; lean = 0.02;
  }
  // "his very last one": x eyes, face-first onto the table
  if (f >= W7.last) {
    const k = minJerk(clamp((f - W7.last) / 7));
    face = "sick";
    lean = lerp(lean, 0.62, k); sy = lerp(sy, 0.84, k); roll = lerp(roll, 0.08, k); headTilt = lerp(headTilt, -0.25, k);
    armL = mix2(armL, reach(...rel(E, 0, -0.32, 0.36), -1), k); armR = mix2(armR, reach(...rel(E, 1, 0.32, 0.36), 1), k);
    if (f >= W7.last + 7 && f < W7.last + 12) sy -= 0.03 * Math.sin(Math.PI * (f - W7.last - 7) / 5);     // bounce on impact
  }
  E.setFace(face);
  E.update(cam, { armL, armR, lean, sy, headTilt, roll });
}

function poseTaster(f: number, Wd: World7, cam: THREE.Camera) {
  const T = Wd.taster;
  let face: BFace = "sly", lean = -0.02, sy = 1 + 0.012 * idle(f, 3), headTilt = -0.06 + 0.03 * idle(f, 3), roll = 0;
  let armL = reach(...rel(T, 0, -0.12, 0.42), -1), armR = reach(...rel(T, 1, 0.12, 0.42), 1);
  // "Here's the trick": index finger up, a wink-like sly look straight at us
  if (f < FB1) {
    const k = minJerk(clamp((f - 2) / 8));
    armR = mix2(armR, reach(...rel(T, 1, 0.1, 0.7 + 0.02 * Math.sin(f * 0.6)), 1), k);
    face = f < W7.trick ? "smug" : "sly"; headTilt = 0.06;
  }
  if (f >= W7.taster2 - 6 && f < W7.taster2 + 16) {      // his name: a little bow, sly
    const k = Math.sin(Math.PI * clamp((f - W7.taster2 + 6) / 22));
    lean = 0.14 * k; armR = mix2(armR, reach(...rel(T, 1, 0.2, 0.5), 1), k); face = "sly";
  }
  if (f >= W7.all - 4 && f < W7.so) face = Math.floor((f - W7.all) / 6) % 2 ? "sly" : "grin";
  // "served him his very last one": takes one small mushroom off the heap and sets it in front of him, with a bow
  const heapT = reach(...rel(T, 0, -0.3, 0.44), -1), placeT = reach(...rel(T, 0, -0.38, 0.4), -1), holdT = reach(...rel(T, 0, -0.18, 0.56), -1);
  if (f >= W7.every - 2 && f < W7.last + 4) {
    const t1 = minJerk(clamp((f - W7.every + 2) / 8)), t2 = minJerk(clamp((f - W7.dish - 4) / 8)), t3 = minJerk(clamp((f - W7.served + 2) / 10));
    armL = mix2(mix2(mix2(armL, heapT, t1), holdT, t2), placeT, t3);
    face = f < W7.served ? "smug" : "sly";
    lean = 0.1 * t3; headTilt = -0.04;
  }
  if (f >= W7.last + 4) { armL = reach(...rel(T, 0, -0.14, 0.44), -1); face = "sly"; }
  // the toast
  Wd.tcup.visible = f >= W7.one;
  if (f >= W7.one) { armR = mix2(armR, reach(...rel(T, 1, 0.12, 0.72), 1), minJerk(clamp((f - W7.one) / 8))); face = Math.floor((f - W7.one) / 10) % 3 === 2 ? "sly" : "grin"; }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, headTilt, roll });
  // the last mushroom: heap -> his hand -> in front of the emperor
  T.group.updateMatrixWorld(true);
  const hL = T.hand[0].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.02, 0.04));
  const place = new THREE.Vector3(0.24, Wd.room.top + 0.005, -4.24);
  Wd.last.visible = f >= W7.every + 6;
  if (f < W7.served + 10) Wd.last.position.copy(hL);
  else Wd.last.position.copy(hL).lerp(place, minJerk(clamp((f - W7.served - 10) / 6)));
  if (f >= W7.every + 6 && f <= W7.every + 7) Wd.room.mm.small[0].visible = false;
}

function poseOthers(f: number, Wd: World7, cam: THREE.Camera) {
  const Q = Wd.empress;
  let qFace: BFace = "sly", qArmR = reach(...rel(Q, 1, 0.12, 0.48), 1), qTilt = 0.08 + 0.03 * idle(f, 41), qSy = 1 + 0.01 * idle(f, 41);
  const qArmL = f >= W7.wife - 4 && f < W7.wife + 20 ? reach(...rel(Q, 0, -0.03, 0.64), -1) : reach(...rel(Q, 0, 0.0, 0.42), -1);   // hand to her mouth: a giggle
  if (f >= W7.wife - 4 && f < W7.wife + 20) { qFace = Math.floor((f - W7.wife) / 5) % 2 ? "grin" : "sly"; qSy += 0.03 * Math.abs(Math.sin(f * 0.8)); }
  if (f >= W7.all - 4 && f < W7.so) qFace = Math.floor((f - W7.all + 3) / 6) % 2 ? "sly" : "grin";
  if (f >= W7.one) { qArmR = mix2(qArmR, reach(...rel(Q, 1, 0.12, 0.72), 1), minJerk(clamp((f - W7.one - 2) / 8))); qFace = "grin"; qTilt = 0.1; }
  Q.setFace(qFace);
  Q.update(cam, { armL: qArmL, armR: qArmR, lean: 0.01, headTilt: qTilt, sy: qSy });
  const shocked = f < W7.last ? "shock" : "shock";
  for (const [G, side, seed] of [[Wd.guardA, 0, 5], [Wd.guardB, 1, 14]] as [Bean, 0 | 1, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    G.setFace(shocked);
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: -0.06, headTilt: 0.02 * idle(f, seed) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  const sen: [Bean, 0 | 1, number][] = [[Wd.senA, 1, 31], [Wd.senB, 0, 37], [Wd.senC, 1, 43], [Wd.senD, 0, 47]];
  sen.forEach(([S, cupSide, seed], i) => {
    const sgn = cupSide ? 1 : -1;
    const cupArm = reach(...rel(S, cupSide, sgn * 0.05, 0.62), cupSide ? 1 : -1);
    const other: [number, number] = [-sgn * (1.6 + 0.3 * (i % 2)), sgn * 0.3];
    S.setFace(shocked);
    S.update(cam, { armL: cupSide ? other : cupArm, armR: cupSide ? cupArm : other, sy: 1 + 0.012 * idle(f, seed), lean: -0.08 + (f >= W7.last + 2 ? -0.04 : 0), headTilt: 0.03 * idle(f, seed) });
  });
}

export function direct7(f: number, Wd: World7, cam: THREE.Camera) {
  poseEmperor(f, Wd, cam);
  poseDoctor(f, Wd, cam);
  placeFeather(f, Wd, cam);
  poseTaster(f, Wd, cam);
  poseOthers(f, Wd, cam);
  Wd.room.update(f + 900 + 315 + 290 + DURATION6);
}

// ------------------------------------------------------------------ ACTING: FLASHBACK (the feast, earlier)
export function directFB(f: number, Wd: WorldFB, cam: THREE.Camera) {
  const big = Wd.room.mm.big;
  // the poison: the big one glistens green, drips run down its cap, a skull pops over it
  const glow = f >= W7.poison - 2 ? 0.35 + 0.3 * Math.abs(Math.sin(f * 0.18)) : 0;
  big.traverse((o) => { const m = (o as THREE.Mesh).userData?.poison as THREE.MeshStandardMaterial | undefined; if (m) m.emissiveIntensity = glow; });
  big.scale.setScalar(f >= W7.big - 2 && f < W7.big + 10 ? 1 + 0.12 * Math.sin(Math.PI * (f - W7.big + 2) / 12) : 1);
  big.updateMatrixWorld(true);
  const bigW = big.getWorldPosition(new THREE.Vector3());
  Wd.drips.forEach((d, i) => {
    const per = 26, t = ((f - W7.poison - i * 9) % per + per) % per;
    d.visible = f >= W7.poison + i * 9 && t < 18;
    const a = i * 2.1;
    if (d.visible) d.position.copy(bigW).add(new THREE.Vector3(0.075 * Math.cos(a), 0.095 - 0.0016 * t * t, 0.075 * Math.abs(Math.sin(a)) + 0.02));
  });
  popSkull(Wd.skull, f, W7.poison, W7.the1 - W7.poison - 4, bigW.clone().add(new THREE.Vector3(0, 0.24, 0.04)), cam, 0.75);
  Wd.room.mm.glint.visible = true;

  // the taster: reaches toward the heap, hovers over the big one... pulls back, wags a finger, takes a small one
  const T = Wd.taster;
  let face: BFace = "smug", lean = 0.02 * idle(f, 3), headTilt = 0.03 * idle(f, 3);
  let armL = reach(...rel(T, 0, -0.12, 0.42), -1), armR = reach(...rel(T, 1, 0.12, 0.42), 1);
  const hover = reach(...rel(T, 0, -0.36, 0.5 + 0.015 * Math.sin(f * 0.7)), -1), smallT = reach(...rel(T, 0, -0.3, 0.42), -1), mouth = reach(...rel(T, 0, -0.03, 0.64), -1);
  if (f >= W7.the1 - 2) {
    const tIn = minJerk(clamp((f - W7.the1 + 2) / 10)), tOut = minJerk(clamp((f - W7.never + 4) / 6));
    armL = mix2(mix2(armL, hover, tIn), smallT, tOut);
    lean = 0.08 * tIn; face = f < W7.never - 4 ? "calm" : "smug"; headTilt = -0.06 * tIn;
  }
  if (f >= W7.never - 2) {        // tut-tut: right index finger wags
    armR = reach(...rel(T, 1, 0.1 + 0.05 * Math.sin((f - W7.never) * 0.9), 0.68), 1);
    face = "sly"; headTilt = 0.05 * Math.sin((f - W7.never) * 0.9);
  }
  if (f >= W7.touch + 6) { armL = mix2(smallT, mouth, minJerk(clamp((f - W7.touch - 6) / 6))); face = f >= W7.touch + 12 ? "chew" : "sly"; }
  Wd.thumb.visible = false;
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy: 1 + 0.012 * idle(f, 3), headTilt });
  T.group.updateMatrixWorld(true);
  const hL = T.hand[0].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.02, 0.04));
  Wd.shroom.visible = f >= W7.touch + 2 && f < W7.touch + 13;
  Wd.shroom.position.copy(hL);
  Wd.pick.visible = !(f >= W7.touch + 2);

  // the emperor: happily feasting, no idea; the wife watches the taster, sly
  const E = Wd.emperor;
  E.setFace(Math.floor(f / 26) % 2 ? "yum" : "grin");
  E.update(cam, { armL: reach(...rel(E, 0, -0.16, 0.5 + 0.06 * Math.max(0, Math.sin(f * 0.1))), -1), armR: reach(...rel(E, 1, 0.22, 0.44), 1), lean: 0.03, sy: 1 + 0.015 * idle(f, 11), headTilt: 0.05 * Math.sin(f * 0.12) });
  const Q = Wd.empress;
  Q.setFace(f >= W7.the1 ? "sly" : "calm");
  Q.update(cam, { armL: reach(...rel(Q, 0, 0.0, 0.42), -1), armR: reach(...rel(Q, 1, 0.12, 0.5), 1), lean: 0.01, headTilt: 0.08, sy: 1 + 0.01 * idle(f, 41) });
  for (const [G, side, seed] of [[Wd.guardA, 0, 5], [Wd.guardB, 1, 14]] as [Bean, 0 | 1, number][]) {
    const sgn = side ? 1 : -1;
    const hold: [number, number] = [sgn * 0.25, -sgn * 0.9], free: [number, number] = [sgn * 0.15, sgn * 0.1];
    G.setFace("calm");
    G.update(cam, { armL: side ? free : hold, armR: side ? hold : free, sy: 1 + 0.01 * idle(f, seed), lean: 0.01 * idle(f, seed + 1), headTilt: 0.02 * idle(f, seed) });
    const sp = side ? Wd.spB : Wd.spA; sp.rotation.z = -(hold[0] + hold[1]); sp.position.z = 0.05;
  }
  const sen: [Bean, 0 | 1, number][] = [[Wd.senA, 1, 31], [Wd.senB, 0, 37], [Wd.senC, 1, 43], [Wd.senD, 0, 47]];
  sen.forEach(([S, cupSide, seed]) => {
    const sgn = cupSide ? 1 : -1;
    const sip = 0.5 + 0.12 * Math.max(0, Math.sin(f * 0.08 + seed));
    const cupArm = reach(...rel(S, cupSide, sgn * 0.13, sip), cupSide ? 1 : -1);
    const other: [number, number] = [-sgn * 0.2, -sgn * 0.15];
    S.setFace(Math.floor((f + seed) / 40) % 3 === 0 ? "grin" : "smug");
    S.update(cam, { armL: cupSide ? other : cupArm, armR: cupSide ? cupArm : other, sy: 1 + 0.012 * idle(f, seed), lean: 0.015 * idle(f, seed + 2), headTilt: 0.03 * idle(f, seed) });
  });
  Wd.room.update(f + 900 + 120);
}
