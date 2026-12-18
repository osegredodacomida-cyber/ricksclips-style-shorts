// TASTER HOOK (10 s, 300 f): "He tasted the king's poison... just kidding... but he saw who did it."
// A stronger hook than the starter: the stakes are a WORD on screen by f18 ("POISON"), the protagonist is
// already mid-action at f0 (chewing, spoon to mouth), a fake death at 1.5 s, a twist at 3 s, the clue
// (the advisor's smile) is SEEN before it is explained, the villain is revealed at 7 s and it ends on an open loop.
// Everything is a pure function of the frame (shared by the render and the collision check).
import * as THREE from "three";
import { buildHall } from "./world";
import { Puppet, type Face } from "./puppet";
import { clamp, hit, idle, lerp, span, wobble } from "./anim";

export const DURATION = 300;
// beats (frames) — each one is pinned to a caption word in TasterShot.tsx
export const B = {
  GULP: 38,        // swallows
  SICK: 46,        // poison "hits": X eyes, clutches throat, drops the bowl
  CRASH: 58,       // bowl hits the floor (camera accent)
  POP: 88,         // anticipation of "just kidding"
  TADA: 93,        // snaps upright, arms up, grins at the lens
  POINT: 124,      // leans and points at the advisor
  CAUGHT: 168,     // advisor's smile drops: shock
  VIAL: 176,       // the vial slips out of his sleeve
  SPEARS: 204,     // guards swing the spears (anticipation)
  CLANG: 211,      // spears cross in front of the advisor (camera accent)
  RECHEW: 262,     // taster back to chewing, looks at the lens (loops to f0)
};

const steel = () => new THREE.MeshStandardMaterial({ color: "#dfe6ee", metalness: 0.85, roughness: 0.22 });

function makeBowl() {
  const g = new THREE.Group();
  const prof = [[0, 0], [0.05, 0], [0.06, 0.015], [0.12, 0.05], [0.15, 0.1], [0.145, 0.105]].map(([r, y]) => new THREE.Vector2(r, y));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.25, side: THREE.DoubleSide }));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.008, 6, 28), new THREE.MeshStandardMaterial({ color: "#2a4fa8", roughness: 0.3 }));
  band.rotation.x = Math.PI / 2; band.position.y = 0.075;
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshStandardMaterial({ color: "#7cc24a", emissive: "#3f8a1e", emissiveIntensity: 0.6, roughness: 0.2 }));
  soup.rotation.x = -Math.PI / 2; soup.position.y = 0.085;
  g.add(bowl, band, soup);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return { g, soup };
}
function makeSpoon() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: "#e9d9a8", metalness: 0.6, roughness: 0.3 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 8), m); handle.position.y = 0.09;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), m); head.scale.set(1, 0.4, 1.3); head.position.y = 0.2;
  g.add(handle, head); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  head.userData.moving = "spoon";
  return g;
}
function makeSpear() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.3, 10), new THREE.MeshStandardMaterial({ color: "#6a3a1e", roughness: 0.7 }));
  shaft.position.y = 0.55;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), steel()); tip.position.y = 1.84;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 10), new THREE.MeshStandardMaterial({ color: "#c8262a", roughness: 0.8 }));
  tassel.position.y = 1.64; tassel.rotation.x = Math.PI;
  g.add(shaft, tip, tassel); g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  tip.userData.moving = "spear";
  return g;
}
function makeVial() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.13, 12), new THREE.MeshStandardMaterial({ color: "#9cff6a", emissive: "#3fbf1e", emissiveIntensity: 1.4, roughness: 0.1, transparent: true, opacity: 0.92 }));
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8), new THREE.MeshStandardMaterial({ color: "#8a5a30" }));
  cork.position.y = 0.085; g.add(glass, cork);
  const L = new THREE.PointLight("#8cff5a", 0.0, 1.6, 2); g.add(L);
  g.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.castShadow = true; });
  return { g, L };
}
function makeThrone(m: THREE.Material, gold: THREE.Material) {
  const g = new THREE.Group();
  const b = (w: number, h: number, d: number, mm: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  b(1.3, 0.5, 0.8, m, 0, 0.25, 0); b(1.3, 1.9, 0.18, m, 0, 0.95, -0.36); b(1.45, 0.12, 0.26, gold, 0, 1.95, -0.36);
  b(0.16, 0.8, 0.8, gold, -0.7, 0.4, 0); b(0.16, 0.8, 0.8, gold, 0.7, 0.4, 0);
  return g;
}

/** Simple 2-link IK in the puppet's arm space (H units, relative to the shoulder). Returns [shoulder, elbow]. */
function reach(tx: number, ty: number, bendOut: number): [number, number] {
  const L1 = 0.16, L2 = 0.15;
  const d = clamp(Math.hypot(tx, ty), 0.02, L1 + L2 - 0.001);
  const c = clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const phi = bendOut * Math.acos(c);
  const alpha = Math.atan2(tx, -ty);
  const th = alpha - Math.atan2(L2 * Math.sin(phi), L1 + L2 * Math.cos(phi));
  return [th, phi];
}

export function makeWorld() {
  const hall = buildHall();
  const taster = new Puppet({ robe: "#3f8f5a", trim: "#f0d070", hair: "topknot", height: 1.5, seed: 3 });
  const emperor = new Puppet({ robe: "#e0a52a", trim: "#b8262a", hair: "cap", hairColor: "#20160f", height: 1.8, seed: 11, wide: 1.2 });
  const advisor = new Puppet({ robe: "#5b2c8f", trim: "#e8c25a", hair: "cap", hairColor: "#141018", height: 1.75, seed: 8 });
  const guardA = new Puppet({ robe: "#8c1f1c", trim: "#2a2a34", hair: "bald", height: 1.85, seed: 5, wide: 1.1 });
  const guardB = new Puppet({ robe: "#8c1f1c", trim: "#2a2a34", hair: "topknot", hairColor: "#30221a", height: 1.8, seed: 14, wide: 1.1 });
  taster.group.position.set(0.55, 0, 0.8);
  emperor.group.position.set(-0.75, 0.39, -2.85);
  advisor.group.position.set(-1.5, 0, 0.45);
  guardA.group.position.set(-2.6, 0, 0.7);
  guardB.group.position.set(-0.6, 0, 0.75);
  const names: [Puppet, string][] = [[taster, "taster"], [emperor, "emperor"], [advisor, "advisor"], [guardA, "guardA"], [guardB, "guardB"]];
  for (const [p, n] of names) { p.group.userData.actor = n; hall.scene.add(p.group); }

  const redM = new THREE.MeshStandardMaterial({ color: "#8a2019", roughness: 0.4 });
  const goldM = new THREE.MeshStandardMaterial({ color: "#d9a441", roughness: 0.35, metalness: 0.6 });
  const throne = makeThrone(redM, goldM); throne.position.set(-0.75, 0.39, -3.35); hall.scene.add(throne);

  const bowl = makeBowl(); hall.scene.add(bowl.g);
  // green poison puddle that spreads where the bowl lands
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshStandardMaterial({ color: "#7cc24a", emissive: "#3f8a1e", emissiveIntensity: 0.5, roughness: 0.15, transparent: true, opacity: 0.9 }));
  puddle.rotation.x = -Math.PI / 2; puddle.position.y = 0.004; puddle.receiveShadow = true; hall.scene.add(puddle);
  const shards = [0, 1, 2, 3].map((i) => { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.04 + 0.01 * i), new THREE.MeshStandardMaterial({ color: "#f4f1ea" })); s.castShadow = true; hall.scene.add(s); return s; });
  const spoon = makeSpoon(); taster.hand[1].add(spoon);
  const spearA = makeSpear(); guardA.hand[1].add(spearA);
  const spearB = makeSpear(); guardB.hand[0].add(spearB);
  const vial = makeVial(); hall.scene.add(vial.g);

  return { hall, taster, emperor, advisor, guardA, guardB, bowl, puddle, shards, spoon, spearA, spearB, vial,
    actors: [taster, emperor, advisor, guardA, guardB] };
}
export type World = ReturnType<typeof makeWorld>;

// ---------------------------------------------------------------- CAMERA
// One continuous take (0 hard cuts). Bell 1 push in on the taster; a slow push while he acts; bell 2 dollies to
// the advisor on "WHO"; bell 3 pulls back high to reveal the whole court on "ADVISOR". Plus a slow drift: never dead.
const K = {
  a: { p: [0.5, 1.3, 5.4], l: [0.25, 1.0, 0.6] },
  b: { p: [0.5, 1.18, 3.85], l: [0.32, 1.0, 0.6] },
  c: { p: [-1.35, 1.3, 4.6], l: [-1.45, 1.0, 0.45] },
  d: { p: [-0.3, 3.0, 8.0], l: [-0.45, 0.85, -0.4] },
};
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
export function cameraAt(f: number, cam: THREE.PerspectiveCamera) {
  const s1 = span(f, -12, 52), s2 = span(f, 126, 184), s3 = span(f, 214, 312); // bell 3 is still easing out at f299: never dead
  const p = V(K.a.p).lerp(V(K.b.p), s1).lerp(V(K.c.p), s2).lerp(V(K.d.p), s3);
  const l = V(K.a.l).lerp(V(K.b.l), s1).lerp(V(K.c.l), s2).lerp(V(K.d.l), s3);
  // slow push while the action is the show (between the bells): never a dead camera
  const rest = (f > 52 && f < 126 ? (f - 52) : f >= 126 ? 74 : 0) + (f > 184 && f < 214 ? (f - 184) : f >= 214 ? 30 : 0);
  p.add(l.clone().sub(p).normalize().multiplyScalar(0.0035 * rest * (1 - s3)));
  cam.position.copy(p); cam.lookAt(l);
  const accent = f === B.CLANG ? 0.022 : 0; // ONE 1-frame +2 % zoom per shot, on the biggest real impact (the clang)
  cam.fov = 42 * (1 - accent);
  cam.updateProjectionMatrix();
}

// ---------------------------------------------------------------- TASTER
const SH = (p: Puppet, side: 0 | 1) => ({ x: (side ? 1 : -1) * p.halfWidth * 0.95 / p.H, y: 0.52 }); // shoulder in H units
const rel = (p: Puppet, side: 0 | 1, x: number, y: number) => { const s = SH(p, side); return [x - s.x, y - s.y] as const; };

function poseTaster(f: number, W: World, cam: THREE.Camera) {
  const T = W.taster;
  let face: Face = "calm";
  let armL: [number, number], armR: [number, number];
  let lean = 0, sy = 1, sx = 1, headTilt = 0, headDrop = 0, yaw = 0;
  // the spoon cycle: bowl -> mouth every 12 f (fast, greedy), chewing face swaps every 6 f
  const cyc = (f % 10) / 10, up = Math.sin(cyc * Math.PI); // 0 at bowl, 1 at mouth
  const bowlHold = rel(T, 0, -0.03, 0.4);
  const chewing = f < B.GULP || f >= B.RECHEW;
  if (chewing) {
    const [mx, my] = rel(T, 1, 0.03, 0.62), [bx, by] = rel(T, 1, -0.01, 0.43);
    armR = reach(lerp(bx, mx, up), lerp(by, my, up), 1);
    armL = reach(bowlHold[0], bowlHold[1], -1);
    face = Math.floor(f / 6) % 2 ? "chew" : "calm";
    sy = 1 + 0.11 * Math.sin(f * 1.05); headTilt = 0.17 * Math.sin(f * 0.52); lean = 0.09 * Math.sin(f * 0.26); // greedy, whole-body chewing
    if (f >= B.RECHEW) face = Math.floor(f / 6) % 2 ? "chew" : "smug";
  } else if (f < B.SICK) {
    // GULP: squash down, stretch up (the swallow), spoon lowers
    const g = hit(f, B.GULP, { antic: 3, act: 2, settle: 4, dip: 0.3, over: 0.2 });
    armR = reach(...rel(T, 1, 0.1, 0.45), 1); armL = reach(bowlHold[0], bowlHold[1], -1);
    sy = 1 - 0.08 * Math.sin(clamp((f - B.GULP) / 8) * Math.PI); headDrop = 0.2 * clamp(g, 0, 1); face = "calm";
  } else if (f < B.POP) {
    // SICK: X eyes, both hands to the throat, staggers (damped sway), bowl already dropped
    const h = hit(f, B.SICK, { antic: 2, act: 2, settle: 8, dip: 0.1, over: 0.3 });
    const k = clamp(h, 0, 1.3);
    const [lx, ly] = rel(T, 0, -0.05, 0.56), [rx, ry] = rel(T, 1, 0.05, 0.56);
    const restL = reach(bowlHold[0], bowlHold[1], -1), restR = reach(...rel(T, 1, 0.1, 0.45), 1);
    const tL = reach(lx, ly, -1), tR = reach(rx, ry, 1);
    armL = [lerp(restL[0], tL[0], k), lerp(restL[1], tL[1], k)]; armR = [lerp(restR[0], tR[0], k), lerp(restR[1], tR[1], k)];
    face = "sick";
    lean = -0.1 * k + 0.26 * Math.sin((f - B.SICK) * 0.36) * Math.exp(-(f - B.SICK) / 70);
    headTilt = 0.32 * Math.sin((f - B.SICK) * 0.36 + 1);
    sy = 1 + 0.1 * Math.sin((f - B.SICK) * 0.72);
    yaw = 0.55 * Math.sin((f - B.SICK) * 0.3) * Math.exp(-(f - B.SICK) / 60); // dizzy: the body swings like a door
    // anticipation of the pop: sinks before he springs up
    if (f > B.POP - 6) sy -= 0.08 * span(f, B.POP - 6, B.POP);
  } else if (f < B.POINT) {
    // TA-DA: snap upright, arms up in a V, grin at the lens, overshoot and settle
    const h = hit(f, B.POP, { antic: 4, act: 2, settle: 9, dip: 0.15, over: 0.28 });
    const k = clamp(h, -0.2, 1.3);
    armL = [lerp(-0.4, -2.55, k), lerp(0.3, -0.25, k)]; armR = [lerp(0.4, 2.55, k), lerp(-0.3, 0.25, k)];
    sy = 1 + 0.12 * (h - 1) * (f < B.TADA ? 0 : 1) - (f < B.TADA ? 0.08 : 0); sx = 1 - 0.04 * (h - 1);
    face = f < B.TADA ? "sick" : "grin";
    headTilt = 0.12 * wobble(f, B.TADA, 0.3, 10);
    lean = 0.03 * idle(f, 3);
    if (f > B.TADA + 8) { // little victory dance: hops and pumps both fists (he is proud of the prank)
      const d = f - B.TADA - 8;
      sy += 0.1 * Math.abs(Math.sin(d * 0.42)); headTilt += 0.14 * Math.sin(d * 0.21);
      armL = [armL[0] + 0.35 * Math.sin(d * 0.42), armL[1]]; armR = [armR[0] - 0.35 * Math.sin(d * 0.42), armR[1]];
    }
  } else {
    // POINT: leans toward the advisor and points (reason: he saw him) - then back to chewing at RECHEW
    const h = hit(f, B.POINT, { antic: 5, act: 3, settle: 10, dip: 0.12, over: 0.2 });
    const k = clamp(h, -0.2, 1.25);
    armL = [lerp(-2.55, -1.55, k), lerp(-0.25, -0.05, k)]; // left arm points out to the advisor (screen left)
    armR = [lerp(2.55, 0.3, clamp(k)), lerp(0.25, -0.6, clamp(k))];
    lean = 0.08 * k; yaw = -0.45 * clamp(k); face = f < B.POINT + 5 ? "grin" : "smug";
    headTilt = -0.08 * k + 0.03 * idle(f, 3);
    if (f > B.RECHEW - 8) { // settles back to the bowl hold before chewing again
      const r = span(f, B.RECHEW - 8, B.RECHEW);
      armL = [lerp(armL[0], reach(bowlHold[0], bowlHold[1], -1)[0], r), lerp(armL[1], reach(bowlHold[0], bowlHold[1], -1)[1], r)];
      armR = [lerp(armR[0], reach(...rel(T, 1, -0.01, 0.43), 1)[0], r), lerp(armR[1], reach(...rel(T, 1, -0.01, 0.43), 1)[1], r)];
      yaw *= 1 - r; lean *= 1 - r;
    }
  }
  T.setFace(face);
  T.update(cam, { armL, armR, lean, sy, sx, headTilt, headDrop, yaw });
  W.spoon.rotation.z = -(armR[0] + armR[1]) + 0.3; // spoon stays upright-ish in the hand
}

/** The bowl: in the hand until SICK, then falls (gravity), lands on CRASH, tips, and the poison spreads. */
function bowlAt(f: number, W: World, cam: THREE.Camera) {
  const hand = new THREE.Vector3();
  if (f < B.SICK) {
    W.taster.hand[0].getWorldPosition(hand);
    W.bowl.g.position.copy(hand).add(new THREE.Vector3(0, -0.02, 0.06)); W.bowl.g.rotation.set(0, 0, 0);
    W.puddle.visible = false; W.shards.forEach((s) => (s.visible = false));
    return;
  }
  // release point = hand at SICK (computed by re-posing that frame: deterministic, order-free)
  poseTaster(B.SICK, W, cam); W.hall.scene.updateMatrixWorld(true); W.taster.hand[0].getWorldPosition(hand);
  poseTaster(f, W, cam);
  const p0 = hand.add(new THREE.Vector3(0, -0.02, 0.06));
  const t = (f - B.SICK) / 30, tl = (B.CRASH - B.SICK) / 30;
  const g = (2 * (p0.y)) / (tl * tl); // lands exactly on CRASH
  if (f < B.CRASH) {
    W.bowl.g.position.set(p0.x - 0.25 * t, p0.y - 0.5 * g * t * t, p0.z + 0.05 * t);
    W.bowl.g.rotation.set(2.2 * t, 0, -3.4 * t);
    W.puddle.visible = false; W.shards.forEach((s) => (s.visible = false));
  } else {
    const land = new THREE.Vector3(p0.x - 0.25 * tl, 0, p0.z + 0.05 * tl);
    const b = Math.max(0, wobble(f, B.CRASH, 0.5, 5)) * 0.06; // small bounce
    W.bowl.g.position.set(land.x - 0.08 * span(f, B.CRASH, B.CRASH + 10), b + 0.03, land.z);
    W.bowl.g.rotation.set(1.25, 0, -0.4 + 0.25 * wobble(f, B.CRASH, 0.6, 6));
    W.puddle.visible = true; const s = 0.2 + 0.9 * span(f, B.CRASH, B.CRASH + 18);
    W.puddle.scale.set(s, s * 0.7, 1); W.puddle.position.set(land.x + 0.05, 0.004, land.z + 0.05);
    W.shards.forEach((sh, i) => {
      sh.visible = true;
      const a = i * 1.7 + 0.4, dt = clamp((f - B.CRASH) / 9), r = 0.15 + 0.12 * i;
      sh.position.set(land.x + Math.cos(a) * r * dt, 0.02 + 0.25 * Math.sin(dt * Math.PI) * (1 - i * 0.15), land.z + Math.sin(a) * r * dt * 0.6);
      sh.rotation.set(dt * 6 + i, dt * 4, i);
    });
  }
}

// ---------------------------------------------------------------- EVERYONE
export function direct(f: number, W: World, cam: THREE.Camera) {
  poseTaster(f, W, cam);
  W.hall.scene.updateMatrixWorld(true);
  bowlAt(f, W, cam);

  // EMPEROR: leans forward watching (calm), stands up in shock 9 f after the poison hits, angry at "just kidding",
  // then points at the advisor when the spears cross.
  const E = W.emperor;
  const st = hit(f, B.SICK + 9, { antic: 3, act: 3, settle: 9, over: 0.2 });
  const pt = hit(f, B.CLANG + 6, { antic: 4, act: 3, settle: 10, over: 0.2 });
  const eFace: Face = f < B.SICK + 9 ? "calm" : f < B.TADA + 7 ? "shock" : f < B.CAUGHT + 4 ? "angry" : f < B.CLANG + 6 ? "shock" : "angry";
  E.setFace(eFace);
  const eager = f < B.SICK + 9 ? Math.sin(f * 0.5) : 0;                       // leans in, rubbing his hands: he wants his soup
  const fume = f > B.TADA + 7 && f < B.CAUGHT ? Math.sin(f * 0.7) : 0;           // stamps and shakes his fists
  const flail = f > B.SICK + 14 && f < B.TADA + 7 ? Math.sin(f * 0.8) : 0;         // panics: hands flap (his taster is dying)
  const seize = f > B.CLANG + 20 ? Math.sin((f - B.CLANG - 20) * 0.6) : 0;      // "seize him!" pumping the pointing arm
  E.update(cam, {
    lean: (f < B.SICK + 9 ? 0.1 + 0.06 * eager : 0.1 - 0.16 * clamp(st, 0, 1.2)) + 0.05 * fume,
    sy: 1 + 0.05 * (clamp(st, 0, 1.2) - (f > B.SICK + 9 ? 1 : 0)) + 0.015 * idle(f, 11),
    armL: [lerp(-0.25, -1.1, clamp(st)) + 0.3 * eager - 0.4 * fume, lerp(-0.1, -1.0, clamp(st)) + 0.5 * eager + 0.5 * flail],
    armR: [lerp(0.25, -1.7, clamp(pt, 0, 1.2)) - 0.3 * eager + 0.4 * fume + 0.3 * seize, lerp(0.1, 0.0, clamp(pt)) - 0.5 * eager - 0.5 * flail], // right arm points across to the advisor (screen left)
    sx: 1 + 0.03 * fume,
    headTilt: 0.03 * idle(f, 11) + (f > B.TADA + 7 && f < B.CAUGHT ? 0.15 * Math.sin(f * 0.5) : 0), // fuming shake of the head
  });

  // ADVISOR: polite at first; SMILES when the taster "dies" (the clue, seen before it is explained);
  // shock when he is pointed at; the vial slips from his sleeve; turtles when the spears cross.
  const A = W.advisor;
  const aFace: Face = f < B.SICK + 14 ? "calm" : f < B.CAUGHT ? (f < B.TADA + 8 ? "smug" : "angry") : f < B.CLANG ? "shock" : "shock";
  A.setFace(aFace);
  const caught = hit(f, B.CAUGHT, { antic: 2, act: 2, settle: 8, dip: 0, over: 0.3 });
  const turtle = hit(f, B.CLANG - 1, { antic: 1, act: 2, settle: 8, dip: 0, over: 0.35 });
  const back = span(f, B.CAUGHT + 4, B.CAUGHT + 30);                             // steps back, away from the pointing finger
  const cower = f > B.CLANG + 34 ? Math.abs(Math.sin((f - B.CLANG - 34) * 0.45)) : 0; // nods "no, no, no" in a crouch
  A.group.position.set(-1.5 - 0.15 * back, 0, 0.45 - 0.2 * back);
  A.update(cam, {
    lean: -0.1 * clamp(caught, 0, 1.3) + 0.02 * idle(f, 8) - 0.08 * Math.sin(back * Math.PI),
    sy: 1 + 0.05 * wobble(f, B.CAUGHT, 0.5, 6) - 0.06 * clamp(turtle, 0, 1.3) + 0.05 * Math.abs(Math.sin(back * Math.PI * 3)) - 0.05 * cower,
    headDrop: 0.45 * clamp(turtle, 0, 1.3),
    armL: [lerp(-0.2, -0.9, clamp(caught)), lerp(-0.4, -1.4, clamp(caught))], // hands jump up
    armR: [lerp(0.2, 0.9, clamp(caught)), lerp(0.4, 1.4, clamp(caught))],
    headTilt: (f > B.SICK + 14 && f < B.TADA + 8 ? 0.1 * Math.sin(f * 0.35) : 0) + 0.02 * idle(f, 8) + 0.1 * (cower ? Math.sin((f - B.CLANG - 34) * 0.45) : 0),
  });
  // VIAL: falls out of his left sleeve on VIAL, bounces twice, rolls and glows (the clue becomes proof)
  W.hall.scene.updateMatrixWorld(true);
  const hv = new THREE.Vector3(); A.hand[0].getWorldPosition(hv);
  if (f < B.VIAL) { W.vial.g.visible = false; }
  else {
    W.vial.g.visible = true;
    const base = new THREE.Vector3(-1.75, 0, 0.85);
    const t = (f - B.VIAL) / 30, fallT = 0.33;
    const y0 = 0.75;
    let y: number;
    if (t < fallT) y = y0 * (1 - (t / fallT) ** 2);
    else y = 0.05 + Math.abs(Math.sin((t - fallT) * 9)) * 0.14 * Math.exp(-(t - fallT) * 6);
    const roll = clamp((t - fallT) / 0.8);
    W.vial.g.position.set(lerp(base.x, base.x + 0.35, roll), Math.max(0.05, y), base.z + 0.15 * roll);
    W.vial.g.rotation.set(0, 0, t < fallT ? t * 9 : Math.PI / 2);
    W.vial.L.intensity = 1.2;
  }

  // GUARDS: same uniform, different faces. Startled by the "death" (+6 f, chain), back to attention,
  // then swing the spears across the advisor on CLANG (anticipation 5 f, 2-frame swing, overshoot, wobble).
  const sw = hit(f, B.SPEARS, { antic: 5, act: 2, settle: 9, dip: 0.15, over: 0.15 });
  const jump = (seed: number, d: number) => Math.max(0, wobble(f, B.SICK + d, 0.45, 6)) * (0.05 + 0.01 * seed);
  for (const [G, side, d, seed] of [[W.guardA, 1, 6, 5], [W.guardB, 0, 8, 14]] as [Puppet, 0 | 1, number, number][]) {
    G.setFace(f < B.SICK + d ? "calm" : f < B.TADA + 9 ? "shock" : f < B.SPEARS ? "calm" : "angry");
    const sgn = side ? 1 : -1;
    const look = hit(f, B.VIAL + 10 + (side ? 0 : 3), { antic: 3, act: 3, settle: 8, over: 0.2 }); // guardA holds in the right hand (toward the advisor), guardB in the left
    const k = clamp(sw, -0.2, 1.15);
    const hold: [number, number] = [sgn * 0.35, -sgn * 1.1];
    const strike: [number, number] = [-sgn * 0.6, -sgn * 0.2]; // arm swings in toward the advisor
    const arm: [number, number] = [lerp(hold[0], strike[0], k), lerp(hold[1], strike[1], k)];
    const other: [number, number] = [-sgn * 0.2, sgn * 0.15];
    G.update(cam, {
      armR: side ? arm : other, armL: side ? other : arm,
      sy: 1 + jump(seed, d) + 0.012 * idle(f, seed), lean: 0.07 * clamp(look, 0, 1.2) + 0.015 * idle(f, seed + 1),
      headTilt: 0.025 * idle(f, seed),
      yaw: sgn * 0.5 * look, // turn to the advisor: the vial just hit the floor
    });
    const spear = side ? W.spearA : W.spearB;
    const tilt = lerp(0, -sgn * 0.62, k) + (f > B.CLANG ? -sgn * 0.04 * wobble(f, B.CLANG, 0.8, 7) : 0);
    spear.rotation.z = -(arm[0] + arm[1]) + tilt; // world tilt is controlled, whatever the arm does
    spear.position.z = side ? 0.06 : 0.1;          // in front of the advisor's card, the two shafts don't intersect
  }

  W.hall.updateDust(f);
}
