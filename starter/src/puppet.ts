// Card puppet in a 3D world: the reference-style character.
// - The head is a flat card that ALWAYS faces the camera. Faces swap in 1 frame and hold (never in-betweened).
// - The card is lit by the real scene lights through a bent normal, so its shadow side follows the lamps
//   as it walks past them, it receives world shadows and casts a card-shaped shadow.
// - The body is a half cylinder: the clothes are drawn wrapped around it, so when the body turns,
//   the pattern slides around it (volume without being 3D). The body turns "like a door".
// - A fixed glossy highlight ("the shine") is painted on the head, hair and clothes, like the reference.
import * as THREE from "three";
import { makeCanvas } from "./anim";

export type Face = "calm" | "shock" | "grin" | "angry" | "chew" | "smug" | "sick" | "yum" | "smirk";
export type Pose = {
  yaw?: number;        // body turn in radians (0 = facing camera). Needs a reason in the scene.
  lean?: number;       // radians, forward/back lean of the whole card
  roll?: number;       // radians, sideways slump of the whole card
  sx?: number; sy?: number; // squash and stretch (1 = rest)
  armL?: [number, number]; armR?: [number, number]; // shoulder, elbow in radians (0 = hanging)
  headTilt?: number;   // radians
  headDrop?: number;   // 0..1 pulls the head into the body (turtle)
};
export type PuppetOpts = {
  robe: string; trim: string; skin?: string; height?: number; seed?: number;
  hair?: "topknot" | "bald" | "cap" | "crown"; hairColor?: string; wide?: number;
  stick?: boolean; // reference style: thin black stick arms with black dot hands
  plain?: boolean;  // reference robe: plain cloth, no dot motif / front stripe; white V collar + belt instead
};

const INK = "#2b1b24"; // plum ink, never pure black

const canvas = makeCanvas;
// irregular ink stroke: the reference outline is hand-like, never a perfect vector line
function inkPath(g: CanvasRenderingContext2D, pts: [number, number][], w: number, seed: number) {
  g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round";
  for (let i = 0; i < pts.length - 1; i++) {
    const k = 0.8 + 0.4 * Math.abs(Math.sin(i * 1.7 + seed));
    g.lineWidth = w * k;
    g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke();
  }
}
function ellipsePts(cx: number, cy: number, rx: number, ry: number, n = 64, bean = 0): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + bean * Math.sin(a) * 0.08; // bean head: a little wider at the jaw
    p.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry]);
  }
  return p;
}

function drawHead(face: Face, o: PuppetOpts): HTMLCanvasElement {
  const [c, g] = canvas(512, 512);
  const skin = o.skin ?? "#fbf7f2", s = o.seed ?? 1;
  const cx = 256, cy = 280, rx = 180, ry = 200;
  const p = ellipsePts(cx, cy, rx, ry, 72, 1);
  g.fillStyle = skin; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
  // soft painted tone on the lower face (3 skin tones at most)
  const gr = g.createLinearGradient(0, cy - ry, 0, cy + ry);
  gr.addColorStop(0.55, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(214,170,150,0.35)");
  g.fillStyle = gr; g.fill();
  // cheeks
  g.fillStyle = "rgba(240,150,150,0.35)";
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 105, cy + 70, 34, 20, 0, 0, 7); g.fill(); }
  // hair
  if (o.hair !== "bald") {
    g.fillStyle = o.hairColor ?? "#2a2230";
    g.beginPath(); g.ellipse(cx, cy - ry + 50, rx * 0.95, 80, 0, Math.PI, 0); g.fill();
    if (o.hair === "topknot") { g.beginPath(); g.arc(cx, cy - ry - 18, 42, 0, 7); g.fill(); }
    if (o.hair === "cap") { g.fillRect(cx - rx * 0.9, cy - ry + 30, rx * 1.8, 34); }
    if (o.hair === "crown") { // gold crown with points and a red jewel
      g.fillStyle = "#f2c230"; g.beginPath(); g.moveTo(cx - 120, cy - ry + 40); g.lineTo(cx - 120, cy - ry - 30); g.lineTo(cx - 70, cy - ry + 5); g.lineTo(cx, cy - ry - 55); g.lineTo(cx + 70, cy - ry + 5); g.lineTo(cx + 120, cy - ry - 30); g.lineTo(cx + 120, cy - ry + 40); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
      g.fillStyle = "#d8262a"; g.beginPath(); g.arc(cx, cy - ry + 12, 16, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(cx - 100, cy - ry + 18, 60, 8);
    }
  }
  inkPath(g, p, 9, s);
  // eyes
  const ey = cy - 10, ex = 70;
  if (face === "yum" || face === "smirk") {
    const my = cy + 110;
    if (face === "yum") { // eyes closed in happy arcs, big content smile: he loves his food
      for (const sx of [-1, 1]) inkPath(g, [[cx + sx * 70 - 36, cy - 4], [cx + sx * 70, cy - 30], [cx + sx * 70 + 36, cy - 4]], 12, s + sx);
      g.fillStyle = INK; g.beginPath(); g.ellipse(cx, my - 14, 70, 40, 0, 0, Math.PI); g.fill();
      g.fillStyle = "#f07a8a"; g.beginPath(); g.ellipse(cx, my + 12, 34, 12, 0, 0, Math.PI); g.fill();
    } else { // sly: half-lidded eyes looking at the lens, one brow up, one-sided smile
      for (const sx of [-1, 1]) {
        const x0 = cx + sx * 70, ey = cy - 10;
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x0, ey, 40, 44, 0, 0, 7); g.fill();
        inkPath(g, ellipsePts(x0, ey, 40, 44, 40), 6, s + sx);
        g.fillStyle = INK; g.beginPath(); g.arc(x0 + 8, ey + 10, 15, 0, 7); g.fill();
        g.fillStyle = skin; g.fillRect(x0 - 46, ey - 50, 92, 40); inkPath(g, [[x0 - 40, ey - 10], [x0 + 40, ey - 12]], 8, s);
        const by = sx > 0 ? ey - 92 : ey - 66; inkPath(g, [[x0 - 34, by + (sx > 0 ? 10 : 0)], [x0 + 34, by - (sx > 0 ? 8 : 0)]], 12, s);
      }
      inkPath(g, [[cx - 50, my + 4], [cx + 10, my + 8], [cx + 62, my - 18]], 10, s);
    }
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(cx - 95, cy - 120, 34, 16, -0.6, 0, 7); g.fill();
    return c;
  }
  if (face === "sick") {
    g.fillStyle = "rgba(120,200,90,0.42)"; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
    for (const sx of [-1, 1]) { const x0 = cx + sx * ex; inkPath(g, [[x0 - 30, ey - 30], [x0 + 30, ey + 30]], 13, s); inkPath(g, [[x0 + 30, ey - 30], [x0 - 30, ey + 30]], 13, s + 1); }
    const my = cy + 105;
    g.fillStyle = INK; g.beginPath(); g.ellipse(cx, my, 62, 30, 0, 0, 7); g.fill();
    g.fillStyle = "#f07a8a"; g.beginPath(); g.ellipse(cx + 18, my + 34, 30, 40, 0.2, 0, 7); g.fill(); inkPath(g, ellipsePts(cx + 18, my + 34, 30, 40, 30), 6, s);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(cx - 95, cy - 120, 34, 16, -0.6, 0, 7); g.fill();
    return c;
  }
  const big = face === "shock" ? 1.35 : 1;
  for (const sx of [-1, 1]) {
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(cx + sx * ex, ey, 40 * big, 48 * big, 0, 0, 7); g.fill();
    inkPath(g, ellipsePts(cx + sx * ex, ey, 40 * big, 48 * big, 40), 6, s + sx);
    const px = face === "smug" ? sx * 6 + 10 : 0;
    g.fillStyle = INK; g.beginPath(); g.arc(cx + sx * ex + px, ey + 6, (face === "shock" ? 11 : 17), 0, 7); g.fill();
    if (face === "smug" || face === "chew") { g.fillStyle = skin; g.fillRect(cx + sx * ex - 46, ey - 56, 92, 46); inkPath(g, [[cx + sx * ex - 40, ey - 10], [cx + sx * ex + 40, ey - 10]], 7, s); }
    // brows
    const tilt = face === "angry" ? sx * 0.45 : face === "shock" ? -sx * 0.15 : 0;
    const by = ey - 72 * big;
    inkPath(g, [[cx + sx * ex - 34, by + tilt * 34 * sx], [cx + sx * ex + 34, by - tilt * 34 * sx]].map(([x, y]) => [x, y]) as [number, number][], 12, s);
  }
  // mouth
  const my = cy + 110;
  g.fillStyle = INK;
  if (face === "shock") { g.beginPath(); g.ellipse(cx, my, 30, 40, 0, 0, 7); g.fill(); }
  else if (face === "grin") { g.beginPath(); g.ellipse(cx, my - 10, 80, 46, 0, 0, Math.PI); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - 70, my - 10, 140, 18); }
  else if (face === "chew") { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(cx + 20, my, 46, 22, 0.2, 0, 7); g.fill(); inkPath(g, ellipsePts(cx + 20, my, 46, 22, 30), 6, s); g.fillStyle = "rgba(240,150,150,0.5)"; g.beginPath(); g.arc(cx + 120, my - 10, 38, 0, 7); g.fill(); }
  else if (face === "angry") inkPath(g, [[cx - 50, my + 10], [cx, my - 6], [cx + 50, my + 10]], 10, s);
  else inkPath(g, [[cx - 40, my], [cx, my + 12], [cx + 40, my]], 9, s);
  // sweat drop on shock
  if (face === "shock") { g.fillStyle = "#9fd8ff"; g.beginPath(); g.moveTo(cx + 170, cy - 120); g.quadraticCurveTo(cx + 200, cy - 60, cx + 170, cy - 50); g.quadraticCurveTo(cx + 140, cy - 60, cx + 170, cy - 120); g.fill(); }
  // THE SHINE: fixed glossy highlight, same place in every frame
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.beginPath(); g.ellipse(cx - 95, cy - 120, 34, 16, -0.6, 0, 7); g.fill();
  g.beginPath(); g.ellipse(cx - 130, cy - 95, 8, 6, -0.6, 0, 7); g.fill();
  return c;
}

function drawRobe(o: PuppetOpts): HTMLCanvasElement {
  // drawn as the UNWRAPPED cylinder: x = angle around the body (0..2PI), front is the middle
  const [c, g] = canvas(1024, 512);
  g.fillStyle = o.robe; g.fillRect(0, 0, 1024, 512);
  // painted variation (3-5 tones), never a flat colour
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},0.035)`;
    g.fillRect((i * 97) % 1024, (i * 53) % 512, 120, 60);
  }
  if (o.plain) {
    // reference hero robe: white crossed collar (a "V" at the neck) and a belt; the folds make the turn readable
    g.fillStyle = "#f4f1ea"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(452, 0); g.lineTo(512, 120); g.lineTo(572, 0); g.lineTo(546, 0); g.lineTo(512, 74); g.lineTo(478, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.trim; g.fillRect(0, 238, 1024, 34);
    g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 268, 1024, 4);
  } else {
    // front opening and sash: they slide around when the body turns
    g.fillStyle = o.trim; g.fillRect(492, 0, 40, 512); g.fillRect(0, 250, 1024, 46);
    // a repeated motif makes the turn readable
    g.fillStyle = "rgba(255,230,160,0.55)";
    for (let x = 40; x < 1024; x += 128) for (let y = 360; y < 512; y += 90) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
  }
  // folds
  g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 6;
  for (let x = 64; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 10, 512); g.stroke(); }
  // shine stripe on the cloth
  g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(380, 20, 26, 220);
  // ink rim top and bottom
  g.fillStyle = INK; g.fillRect(0, 0, 1024, 8); g.fillRect(0, 504, 1024, 8);
  return c;
}

function cardMaterial(tex: THREE.Texture, bend: number) {
  // emissiveMap keeps faces white and luminous like the reference; the lit part adds the moving shadow side
  const m = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.42, alphaTest: 0.5, side: THREE.DoubleSide });
  // Bend the flat card's normal into a dome, so real lights shade it like a ball:
  // the shadow side follows the lamp and moves as the character walks past it.
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      { vec2 q = (vMapUv - 0.5) * 2.0; normal = normalize(normal + vec3(q.x * ${bend.toFixed(2)}, q.y * ${(bend * 0.8).toFixed(2)}, 0.0)); }`,
    );
  };
  return m;
}
function shadowMats(tex: THREE.Texture) {
  // card-shaped shadows (not a rectangle) for both spot/directional and point lights
  return {
    depth: new THREE.MeshDepthMaterial({ map: tex, alphaTest: 0.5, depthPacking: THREE.RGBADepthPacking }),
    dist: new THREE.MeshDistanceMaterial({ map: tex, alphaTest: 0.5 }),
  };
}

export class Puppet {
  group = new THREE.Group();     // placed on the floor, yaw toward camera every frame
  private card = new THREE.Group();
  private head: THREE.Mesh;
  private body: THREE.Mesh;
  private arms: { up: THREE.Mesh; lo: THREE.Mesh; hand: THREE.Mesh; pivot: THREE.Group; elbow: THREE.Group }[] = [];
  private faces: Record<string, THREE.Texture> = {};
  private robeTex: THREE.CanvasTexture;
  readonly H: number;
  hand: THREE.Group[] = [];       // attach props here (hand[1] = right hand)

  constructor(public o: PuppetOpts) {
    const H = (this.H = o.height ?? 1.7), W = o.wide ?? 1;
    for (const f of ["calm", "shock", "grin", "angry", "chew", "smug", "sick", "yum", "smirk"] as Face[]) {
      const t = new THREE.CanvasTexture(drawHead(f, o)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      this.faces[f] = t;
    }
    const headS = H * 0.42;
    const hm = cardMaterial(this.faces.calm, 0.9);
    this.head = new THREE.Mesh(new THREE.PlaneGeometry(headS, headS), hm);
    const hs = shadowMats(this.faces.calm);
    this.head.customDepthMaterial = hs.depth; this.head.customDistanceMaterial = hs.dist;
    this.head.position.y = H * 0.74; this.head.castShadow = true; this.head.receiveShadow = true;

    this.robeTex = new THREE.CanvasTexture(drawRobe(o));
    this.robeTex.colorSpace = THREE.SRGBColorSpace; this.robeTex.wrapS = THREE.RepeatWrapping;
    // half cylinder facing the camera; the texture shows half of the wrapped robe
    const bodyH = H * 0.46, r = H * 0.17 * W;
    const geo = new THREE.CylinderGeometry(r * 0.78, r * 1.28, bodyH, 40, 1, true, -Math.PI / 2, Math.PI); // robe flares to the hem
    this.robeTex.repeat.set(0.5, 1);
    this.body = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: this.robeTex, emissiveMap: this.robeTex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.12, side: THREE.DoubleSide }));
    this.body.position.y = H * 0.33; this.body.castShadow = true; this.body.receiveShadow = true;
    this.body.scale.z = 0.35; // flattened: still a card, not a 3D doll

    // legs: thin ink sticks with small feet, planted on the floor
    const legM = new THREE.MeshLambertMaterial({ color: INK });
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.016, H * 0.016, H * 0.12, 8), legM);
      leg.position.set(sx * r * 0.4, H * 0.06, 0); leg.castShadow = true; this.card.add(leg);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(H * 0.035, 12, 8), legM);
      foot.scale.set(1.5, 0.6, 1); foot.position.set(sx * r * 0.45, H * 0.012, 0.02); foot.castShadow = true; this.card.add(foot);
    }
    // arms: sleeve (robe colour) + dot hand
    const sleeve = new THREE.MeshLambertMaterial({ color: o.stick ? INK : o.robe });
    const skinM = new THREE.MeshLambertMaterial({ color: o.stick ? INK : (o.skin ?? "#fbf7f2") });
    const aw = o.stick ? 0.45 : 1; // stick arms are thin
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * r * 0.95, H * 0.52, 0.03);
      const up = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.034 * aw, H * 0.13, 4, 10), sleeve); up.position.y = -H * 0.08;
      const elbow = new THREE.Group(); elbow.position.y = -H * 0.16;
      const lo = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.04 * aw, H * 0.11, 4, 10), sleeve); lo.position.y = -H * 0.07; // sleeve widens to the cuff
      const hand = new THREE.Mesh(new THREE.SphereGeometry(H * 0.052 * (o.stick ? 0.62 : 1), 16, 12), skinM); hand.position.y = -H * 0.15; // round dot hand
      const hg = new THREE.Group(); hg.position.copy(hand.position);
      for (const m of [up, lo, hand]) m.castShadow = true;
      elbow.add(lo, hand, hg); pivot.add(up, elbow); this.card.add(pivot);
      this.arms.push({ up, lo, hand, pivot, elbow }); this.hand.push(hg);
    }
    this.card.add(this.body, this.head);
    // INK OUTLINE on body and sleeves (inverted hull): the hand-drawn contour of the reference style
    const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    const hull = (m: THREE.Mesh, k: number) => { const o = new THREE.Mesh(m.geometry, ink); o.scale.setScalar(k); m.add(o); };
    hull(this.body, 1.05);
    for (const a of this.arms) { hull(a.up, 1.18); hull(a.lo, 1.18); hull(a.hand, 1.14); }
    this.group.add(this.card);
  }

  /** Hands and the actor's size, for the collision check. */
  get handMeshes() { return this.arms.map((a) => a.hand); }
  get halfWidth() { return this.H * 0.17 * (this.o.wide ?? 1); }

  setFace(f: Face) {
    const m = this.head.material as THREE.MeshLambertMaterial;
    if (m.map !== this.faces[f]) {
      m.map = this.faces[f]; m.emissiveMap = this.faces[f];
      (this.head.customDepthMaterial as THREE.MeshDepthMaterial).map = this.faces[f];
      (this.head.customDistanceMaterial as THREE.MeshDistanceMaterial).map = this.faces[f];
    }
  }

  /** Call every frame after posing: keeps the card facing the camera and applies the pose. */
  update(camera: THREE.Camera, p: Pose = {}) {
    const wp = this.group.getWorldPosition(new THREE.Vector3());
    const cp = camera.getWorldPosition(new THREE.Vector3());
    this.group.rotation.y = Math.atan2(cp.x - wp.x, cp.z - wp.z); // card faces camera (Z only, like a turntable)
    const yaw = p.yaw ?? 0;
    this.robeTex.offset.x = 0.25 - yaw / (Math.PI * 2);           // the pattern slides around the cylinder
    this.body.scale.x = 0.62 + 0.38 * Math.abs(Math.cos(yaw));    // turns like a door
    this.card.rotation.x = p.lean ?? 0;
    this.card.rotation.z = p.roll ?? 0;
    this.card.scale.set(p.sx ?? 1, p.sy ?? 1, 1);
    this.head.rotation.z = p.headTilt ?? 0;
    this.head.position.y = this.H * (0.74 - 0.12 * (p.headDrop ?? 0));
    const A = [p.armL ?? [-0.15, -0.1], p.armR ?? [0.15, 0.1]]; // left: negative = outward; right: positive = outward, ~2.8 = overhead
    this.arms.forEach((a, i) => { a.pivot.rotation.z = A[i][0]; a.elbow.rotation.z = A[i][1]; });
  }
}
