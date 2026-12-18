// OUR set: a sunny Roman banquet hall (original design, not the reference's hall).
// Pompeian red/ochre fresco walls, white fluted marble columns, mosaic floor with a meander border, a coffered
// ceiling with an open skylight (blue sky + sun shaft), a marble throne with a gold eagle, potted laurels,
// bronze lamp stands, couches, a banquet table with bread, grapes, a roast and a silver dish of mushrooms.
// Same layout as the hook's camera expects: dais 0.54 at the back (z -5.55), serving table at (-1.85, 0, 1.3).
import * as THREE from "three";
import { hash, makeCanvas } from "../anim";

const INKC = "#1b1622";
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
};
const mat = (c: HTMLCanvasElement, rep?: [number, number], extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ map: tex(c, rep), roughness: 0.85, ...extra });
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b;
};
const INK = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
const inked = (m: THREE.Mesh, k = 1.05) => { const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(k); m.add(o); return m; };
const shadows = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });

/** painted noise: 3-5 tones so nothing is flat */
function mottle(g: CanvasRenderingContext2D, w: number, h: number, seed: number, a = 0.05, n = 120) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${i % 2 ? "255,250,240" : "60,30,40"},${a})`; g.beginPath(); g.ellipse(hash(seed + i) * w, hash(seed + i * 7) * h, 10 + 40 * hash(i + seed * 3), 6 + 20 * hash(i * 5), hash(i) * 3, 0, 7); g.fill(); }
}

/** Pompeian fresco wall: black dado, big red panels framed in ochre with painted garlands and birds, cream frieze */
function frescoWall(seed: number) {
  const [c, g] = makeCanvas(1024, 1024);
  g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, 1024, 1024);
  // frieze at the top
  g.fillStyle = "#c98a3a"; g.fillRect(0, 60, 1024, 70); g.fillStyle = "#2c3a2e"; g.fillRect(0, 70, 1024, 50);
  g.strokeStyle = "#e9c46a"; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < 1024; x += 40) { g.moveTo(x, 110); g.lineTo(x, 80); g.lineTo(x + 20, 80); g.lineTo(x + 20, 100); g.lineTo(x + 10, 100); } g.stroke();
  // two red panels with ochre frames
  for (const x0 of [40, 532]) {
    g.fillStyle = "#c8a24a"; g.fillRect(x0, 170, 452, 600);
    g.fillStyle = "#b8352a"; g.fillRect(x0 + 18, 188, 416, 564);
    mottle(g, 416, 564, seed + x0, 0.05, 60);
    g.strokeStyle = "#f0d8a0"; g.lineWidth = 4; g.strokeRect(x0 + 40, 210, 372, 520);
    // garland swag across the top of the panel
    g.strokeStyle = "#4f7a3a"; g.lineWidth = 14; g.beginPath(); g.moveTo(x0 + 50, 250); g.quadraticCurveTo(x0 + 226, 360, x0 + 402, 250); g.stroke();
    g.fillStyle = "#e05a4a"; for (let k = 0; k <= 8; k++) { const t = k / 8, x = x0 + 50 + 352 * t, y = 250 + 110 * 4 * t * (1 - t) * 0.92; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
    // a painted bird / vase in the middle of the panel
    g.fillStyle = "#e9c46a"; g.beginPath(); g.ellipse(x0 + 226, 520, 42, 60, 0, 0, 7); g.fill(); g.fillRect(x0 + 206, 440, 40, 30); g.fillRect(x0 + 196, 576, 60, 16);
    g.strokeStyle = INKC; g.lineWidth = 4; g.beginPath(); g.ellipse(x0 + 226, 520, 42, 60, 0, 0, 7); g.stroke();
    g.fillStyle = "#3a6ab0"; g.beginPath(); g.ellipse(x0 + 300, 440, 24, 12, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x0 + 318, 432); g.lineTo(x0 + 340, 418); g.lineTo(x0 + 322, 446); g.fill();
  }
  // thin painted columns between the panels
  g.fillStyle = "#f2e4c4"; g.fillRect(492, 170, 40, 600); g.fillStyle = "#c8a24a"; g.fillRect(506, 170, 12, 600);
  // black dado with green leaves
  g.fillStyle = "#24201f"; g.fillRect(0, 790, 1024, 234);
  g.fillStyle = "#5a8a44"; for (let x = 30; x < 1024; x += 90) { g.beginPath(); g.ellipse(x, 900, 14, 40, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 30, 900, 14, 40, -0.5, 0, 7); g.fill(); }
  g.fillStyle = "#c8a24a"; g.fillRect(0, 784, 1024, 10);
  return c;
}

/** mosaic floor tile: cream tesserae with a black meander border and a coloured medallion every other tile */
function mosaic(seed: number) {
  const [c, g] = makeCanvas(1024, 1024);
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 16) for (let x = 0; x < 1024; x += 16) { const k = hash(seed + x * 3 + y * 7); g.fillStyle = k < 0.33 ? "#ddd0b6" : k < 0.66 ? "#efe5cf" : "#e3d6bd"; g.fillRect(x + 1, y + 1, 14, 14); }
  // meander (Greek key) border
  g.fillStyle = "#2a2422";
  const key = (x: number, y: number, s: number) => { g.fillRect(x, y, s * 4, s); g.fillRect(x + s * 3, y, s, s * 3); g.fillRect(x + s, y + s * 2, s * 3, s); g.fillRect(x + s, y + s, s, s); };
  for (let x = 0; x < 1024; x += 80) { key(x + 8, 20, 16); key(x + 8, 1024 - 84, 16); }
  for (let y = 100; y < 920; y += 80) { key(20, y, 16); key(1024 - 84, y, 16); }
  // central medallion: concentric rings of terracotta, ochre and blue-grey tesserae
  const cols = ["#b8452a", "#d9a441", "#4a6a8a", "#f2ead8", "#b8452a"];
  for (let r = 5; r >= 1; r--) { g.fillStyle = cols[r - 1]; g.beginPath(); g.arc(512, 512, r * 60, 0, 7); g.fill(); }
  g.fillStyle = "#2a2422"; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.ellipse(512 + Math.cos(a) * 150, 512 + Math.sin(a) * 150, 34, 14, a, 0, 7); g.fill(); }
  return c;
}

/** fluted white marble (vertical grooves + soft grey veins) */
function marble(seed: number, flutes = 16) {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#f2eee6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < flutes; i++) { const x = (i / flutes) * 512; const gr = g.createLinearGradient(x, 0, x + 512 / flutes, 0); gr.addColorStop(0, "rgba(150,140,150,0.35)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,140,150,0.25)"); g.fillStyle = gr; g.fillRect(x, 0, 512 / flutes, 512); }
  g.strokeStyle = "rgba(140,130,150,0.25)"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); let x = hash(seed + i) * 512, y = 0; g.moveTo(x, y); while (y < 512) { x += (hash(seed + y + i) - 0.5) * 40; y += 30; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function plainMarble(seed: number, base = "#ece6dc") {
  const [c, g] = makeCanvas(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,135,150,0.3)"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); let x = 0, y = hash(seed + i) * 256; g.moveTo(x, y); while (x < 256) { y += (hash(seed + x + i) - 0.5) * 30; x += 20; g.lineTo(x, y); } g.stroke(); }
  mottle(g, 256, 256, seed, 0.04, 30);
  return c;
}

function laurelTree(scene: THREE.Scene, x: number, y: number, z: number, s = 1) {
  const g = new THREE.Group();
  const pot = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.22 * s, 0.5 * s, 18), new THREE.MeshStandardMaterial({ color: "#b8572e", roughness: 0.8 })));
  pot.position.y = 0.25 * s;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32 * s, 0.04 * s, 8, 24), new THREE.MeshStandardMaterial({ color: "#9a4524" })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.5 * s;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.9 * s, 8), new THREE.MeshStandardMaterial({ color: "#6a4a30" })); trunk.position.y = 0.9 * s;
  g.add(pot, rim, trunk);
  const leafM = [new THREE.MeshStandardMaterial({ color: "#4f8a3a", roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: "#3d7030", roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: "#6aa64a", roughness: 0.7 })];
  for (let i = 0; i < 9; i++) { const b = inked(new THREE.Mesh(new THREE.IcosahedronGeometry((0.22 + 0.1 * hash(i + x * 10)) * s, 1), leafM[i % 3]), 1.04); const a = i * 2.4; b.position.set(Math.cos(a) * 0.22 * s, (1.35 + 0.35 * hash(i * 3 + z)) * s, Math.sin(a) * 0.18 * s); g.add(b); }
  shadows(g); g.position.set(x, y, z); g.userData.solid = "laurel"; scene.add(g);
}

/** tall bronze lamp stand (candelabrum) with an oil-lamp flame */
function lampStand(scene: THREE.Scene, x: number, y: number, z: number, light = true) {
  const g = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ color: "#b07a3a", metalness: 0.7, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.7, 10), bronze); pole.position.y = 0.95;
  for (let i = 0; i < 3; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.4, 6), bronze); const a = i * 2.09; leg.position.set(Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12); leg.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); g.add(leg); }
  const dish = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.1, 16), bronze)); dish.position.y = 1.85;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), new THREE.MeshStandardMaterial({ color: "#fff0b0", emissive: "#ffa030", emissiveIntensity: 3 })); flame.position.y = 2.0;
  g.add(pole, dish, flame); shadows(g);
  if (light) { const L = new THREE.PointLight("#ffb060", 2.2, 4.5, 1.8); L.position.set(0, 2.1, 0.1); g.add(L); }
  g.position.set(x, y, z); g.userData.solid = "lampstand"; scene.add(g);
  return flame;
}

/** bronze tripod brazier with fire */
function tripod(scene: THREE.Scene, x: number, z: number) {
  const g = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ color: "#a06a32", metalness: 0.65, roughness: 0.4 });
  const bowl = inked(new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bronze)); bowl.position.y = 1.0;
  for (let i = 0; i < 3; i++) { const a = i * 2.09; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.05, 6), bronze); leg.position.set(Math.cos(a) * 0.18, 0.5, Math.sin(a) * 0.18); leg.rotation.set(Math.sin(a) * -0.2, 0, Math.cos(a) * 0.2); g.add(leg); }
  const coal = new THREE.Mesh(new THREE.CircleGeometry(0.3, 18), new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: "#ff5a10", emissiveIntensity: 2.2 })); coal.rotation.x = -Math.PI / 2; coal.position.y = 0.99;
  const fire: THREE.Mesh[] = [];
  const fm = new THREE.MeshStandardMaterial({ color: "#ffd060", emissive: "#ff8a20", emissiveIntensity: 2.6, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 8), fm); f.position.set(Math.cos(i * 1.3) * 0.13, 1.2, Math.sin(i * 1.3) * 0.11); g.add(f); fire.push(f); }
  g.add(bowl, coal);
  const L = new THREE.PointLight("#ff9a40", 4, 6, 1.7); L.position.set(0, 1.45, 0); g.add(L);
  g.position.set(x, 0, z); g.userData.solid = "brazier"; scene.add(g);
  return { fire, L };
}

/** couch (lectus) for reclining at the feast: wooden frame, striped mattress, cushions */
function couch(scene: THREE.Scene, x: number, z: number, ry: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#7a4a2a", roughness: 0.6 });
  const [sc, sg] = makeCanvas(256, 64); sg.fillStyle = "#2f6a8a"; sg.fillRect(0, 0, 256, 64); sg.fillStyle = "#e9c46a"; for (let x = 0; x < 256; x += 32) sg.fillRect(x, 0, 8, 64);
  g.add(box(2.0, 0.12, 0.8, wood, 0, 0.42, 0), box(2.0, 0.16, 0.76, mat(sc), 0, 0.56, 0));
  for (const sx of [-0.9, 0.9]) for (const sz of [-0.33, 0.33]) g.add(box(0.08, 0.4, 0.08, wood, sx, 0.2, sz));
  g.add(box(0.1, 0.4, 0.8, wood, -0.98, 0.74, 0));
  const cush = new THREE.MeshStandardMaterial({ color: "#c8452a", roughness: 0.8 });
  for (const dx of [-0.75, -0.2]) { const c = inked(new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), cush)); c.scale.set(1.4, 0.7, 1); c.position.set(dx, 0.72, -0.15); g.add(c); }
  shadows(g); g.position.set(x, 0, z); g.rotation.y = ry; g.userData.solid = "couch"; scene.add(g);
}

/** marble bust on a pedestal */
function bust(scene: THREE.Scene, x: number, z: number) {
  const g = new THREE.Group(); const m = mat(plainMarble(x * 9 + z, "#efe9df"), undefined, { roughness: 0.5 });
  g.add(box(0.5, 1.1, 0.5, m, 0, 0.55, 0));
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); chest.scale.set(1.2, 0.8, 0.7); chest.position.y = 1.1;
  const head = inked(new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), m), 1.04); head.scale.y = 1.15; head.position.y = 1.48;
  g.add(chest, head); shadows(g); g.position.set(x, 0, z); g.userData.solid = "bust"; scene.add(g);
}

export function buildRomanHall() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e8d8bc");
  scene.fog = new THREE.Fog("#efe0c6", 10, 24);
  const DAIS = 0.54;

  // floor (mosaic), walls (fresco), coffered ceiling with an open skylight
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), mat(mosaic(3), [3.5, 4.5], { roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(box(14, 8, 0.4, mat(frescoWall(5), [2.6, 1]), 0, 4, -7));
  scene.add(box(0.4, 8, 18, mat(frescoWall(9), [3.4, 1]), -5.2, 4, 1), box(0.4, 8, 18, mat(frescoWall(13), [3.4, 1]), 5.2, 4, 1));
  const [cc, cg] = makeCanvas(256, 256); cg.fillStyle = "#c9a878"; cg.fillRect(0, 0, 256, 256); cg.fillStyle = "#3a5a8a"; cg.fillRect(36, 36, 184, 184); cg.fillStyle = "#e9c46a"; cg.beginPath(); cg.arc(128, 128, 30, 0, 7); cg.fill(); cg.strokeStyle = "#8a6a40"; cg.lineWidth = 10; cg.strokeRect(28, 28, 200, 200);
  const ceilM = mat(cc, [7, 9]);
  // ceiling in 4 pieces around the skylight hole (x -1.6..1.6, z -2..1)
  scene.add(box(14, 0.4, 7, ceilM, 0, 8, 4.5), box(14, 0.4, 5.0, ceilM, 0, 8, -4.5), box(5.4, 0.4, 3, ceilM, -4.3, 8, -0.5), box(5.4, 0.4, 3, ceilM, 4.3, 8, -0.5));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3), new THREE.MeshBasicMaterial({ color: "#8cc8f0" })); sky.rotation.x = Math.PI / 2; sky.position.set(0, 8.3, -0.5); scene.add(sky);
  // sun shaft through the skylight (soft additive volume)
  const shaftM = new THREE.MeshBasicMaterial({ color: "#fff0c8", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 8, 4, 1, true), shaftM); shaft.rotation.y = Math.PI / 4; shaft.position.set(0.5, 4, -0.9); shaft.rotation.z = 0.12; scene.add(shaft);
  // white fluted marble columns with capitals
  const colM = mat(marble(2), [1, 1], { roughness: 0.45 });
  const capM = mat(plainMarble(7), undefined, { roughness: 0.45 });
  for (const x of [-3.9, 3.9]) for (const z of [-5.2, -2.2, 0.8, 3.8]) {
    const c = new THREE.Group();
    const shaftC = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.6, 24), colM); shaftC.position.y = 3.6;
    const base = box(0.8, 0.3, 0.8, capM, 0, 0.15, 0);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 8, 24), capM); torus.rotation.x = Math.PI / 2; torus.position.y = 0.34;
    const cap = box(0.85, 0.25, 0.85, capM, 0, 7.05, 0);
    const echinus = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.25, 20), capM); echinus.position.y = 6.85;
    c.add(shaftC, base, torus, cap, echinus); shadows(c);
    c.position.set(x, 0, z); c.userData.solid = "column"; scene.add(c);
  }
  // architrave beams along the columns
  for (const x of [-3.9, 3.9]) scene.add(box(0.7, 0.5, 10, capM, x, 7.4, -0.7));

  // marble dais (3 steps) and the throne: marble seat, purple cushion, lion legs, gold eagle on the back
  const stepM = mat(plainMarble(31, "#e6ddd0"), [2, 1], { roughness: 0.55 });
  for (let i = 0; i < 3; i++) scene.add(box(5.2 - i * 0.9, 0.18, 2.6 - i * 0.45, stepM, 0, 0.09 + i * 0.18, -5.3 + i * 0.12));
  const throne = new THREE.Group();
  const tm = mat(plainMarble(12, "#f0ebe2"), undefined, { roughness: 0.4 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e8b032", metalness: 0.75, roughness: 0.28 });
  const purple = new THREE.MeshStandardMaterial({ color: "#6a2d8c", roughness: 0.7 });
  throne.add(box(1.5, 0.5, 0.95, tm, 0, 0.25, 0), box(1.3, 0.12, 0.82, purple, 0, 0.56, 0.02), box(1.4, 1.5, 0.2, tm, 0, 1.25, -0.4));
  for (const sx of [-0.68, 0.68]) { throne.add(box(0.16, 0.45, 0.85, tm, sx, 0.78, 0)); const paw = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), gold); paw.position.set(sx, 0.08, 0.42); throne.add(paw); }
  const backPad = box(1.1, 1.1, 0.06, purple, 0, 1.3, -0.29); throne.add(backPad);
  // gold eagle: body + spread wings
  const eagle = new THREE.Group();
  const eb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), gold); eb.scale.set(0.8, 1.2, 0.6);
  const eh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), gold); eh.position.y = 0.17;
  eagle.add(eb, eh);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 4), gold); w.rotation.z = sx * 1.1; w.position.set(sx * 0.24, 0.08, 0); eagle.add(w); }
  eagle.position.set(0, 2.15, -0.4); throne.add(eagle);
  shadows(throne); throne.position.set(0, DAIS, -5.55); scene.add(throne);
  // a big gold laurel wreath painted on the back wall behind the throne (emblem), in a green niche
  const [nc, ng] = makeCanvas(512, 512); ng.fillStyle = "#2f5a44"; ng.fillRect(0, 0, 512, 512); ng.fillStyle = "#e9c24a";
  for (let k = 0; k < 26; k++) { const a = Math.PI * 0.62 + (k / 25) * Math.PI * 1.76; ng.save(); ng.translate(256 + Math.cos(a) * 170, 256 + Math.sin(a) * 170); ng.rotate(a + 0.6); ng.beginPath(); ng.ellipse(0, 0, 34, 14, 0, 0, 7); ng.fill(); ng.restore(); }
  ng.strokeStyle = "#e9c24a"; ng.lineWidth = 10; ng.strokeRect(14, 14, 484, 484);
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshStandardMaterial({ map: tex(nc), roughness: 0.8 })); niche.position.set(0, 4.3, -6.78); scene.add(niche);

  // green runner with a cream meander border, from the dais to the camera
  const [rc, rg] = makeCanvas(256, 1024);
  rg.fillStyle = "#e9dcc0"; rg.fillRect(0, 0, 256, 1024); rg.fillStyle = "#2f6a4a"; rg.fillRect(30, 0, 196, 1024);
  rg.fillStyle = "#e9dcc0"; for (let y = 0; y < 1024; y += 48) { rg.fillRect(36, y, 24, 8); rg.fillRect(52, y, 8, 30); rg.fillRect(196, y + 20, 24, 8); rg.fillRect(196, y, 8, 28); }
  rg.fillStyle = "#e9c46a"; for (let y = 90; y < 1024; y += 180) { rg.beginPath(); rg.arc(128, y, 26, 0, 7); rg.fill(); rg.fillStyle = "#2f6a4a"; rg.beginPath(); rg.arc(128, y, 14, 0, 7); rg.fill(); rg.fillStyle = "#e9c46a"; }
  mottle(rg, 256, 1024, 2, 0.04, 80);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 9.6), new THREE.MeshStandardMaterial({ map: tex(rc), roughness: 0.95 }));
  runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.006, 0.7); runner.receiveShadow = true; scene.add(runner);

  // props: laurels and lamp stands by the throne, tripods by the taster, couches, busts
  laurelTree(scene, -2.75, 0, -5.0); laurelTree(scene, 2.75, 0, -5.0);
  const flames = [lampStand(scene, -1.62, DAIS, -5.62), lampStand(scene, 1.62, DAIS, -5.62), lampStand(scene, -2.9, 0, -1.6, false), lampStand(scene, 2.9, 0, -1.6, false)];
  const braziers = [tripod(scene, -2.5, 2.2), tripod(scene, 1.7, 2.6)];
  couch(scene, -3.0, -0.6, Math.PI / 2); couch(scene, 3.0, -0.6, -Math.PI / 2);
  bust(scene, -4.4, -6.3); bust(scene, 4.4, -6.3);
  laurelTree(scene, -4.4, 0, 4.6, 1.1); laurelTree(scene, 4.4, 0, 4.6, 1.1);

  // serving table next to the taster: low marble table with bread, grapes, roast, a silver dish of mushrooms, jug
  const table = new THREE.Group();
  const tmar = mat(plainMarble(44, "#efe8dc"), undefined, { roughness: 0.45 });
  table.add(box(1.1, 0.08, 0.66, tmar, 0, 0.78, 0));
  for (const sx of [-0.45, 0.45]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.74, 10), gold); leg.position.set(sx, 0.38, 0); table.add(leg); }
  const silver = new THREE.MeshStandardMaterial({ color: "#d6dbe2", metalness: 0.8, roughness: 0.25 });
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.04, 24), silver); dish.position.set(0.25, 0.84, 0.05); table.add(dish);
  for (let i = 0; i < 6; i++) { // mushrooms: cream stem, brown cap
    const a = i * 1.05, r = i ? 0.1 : 0;
    const cap = inked(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#a8673a", roughness: 0.6 })), 1.08);
    cap.position.set(0.25 + Math.cos(a) * r, 0.9, 0.05 + Math.sin(a) * r); table.add(cap);
  }
  const bread = inked(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: "#d89a4a", roughness: 0.7 }))); bread.scale.set(1.2, 0.6, 1.2); bread.position.set(-0.28, 0.88, 0.12); table.add(bread);
  for (let i = 0; i < 9; i++) { const gr = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: "#6a2a7a", roughness: 0.3 })); gr.position.set(-0.05 + (i % 3) * 0.05, 0.86 + Math.floor(i / 3) * 0.035, -0.12 + (i % 2) * 0.02); table.add(gr); }
  const roast = inked(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshStandardMaterial({ color: "#a8562a", roughness: 0.45 }))); roast.scale.set(1.3, 0.75, 0.9); roast.position.set(-0.05, 0.95, -0.18); table.add(roast);
  const jug = inked(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: "#b8572e", roughness: 0.7 }))); jug.scale.set(1, 1.4, 1); jug.position.set(0.42, 0.95, -0.18); table.add(jug);
  shadows(table); table.position.set(-1.85, 0, 1.3); table.userData.solid = "table"; scene.add(table);
  // an amphora leaning by the table
  const amph = inked(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: "#c0683a", roughness: 0.75 }))); amph.scale.set(0.8, 1.7, 0.8); amph.position.set(-2.55, 0.34, 0.85); amph.castShadow = true; scene.add(amph);

  // LIGHT: warm sun from the skylight (crisp shadows), warm lamps as practicals, a bright warm/violet fill
  const key = new THREE.DirectionalLight("#fff0d6", 2.7);
  key.position.set(2.5, 10, 4); key.target.position.set(-0.5, 0, -1.5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight("#fff6e8", "#9a7ab0", 1.4));
  const fill = new THREE.DirectionalLight("#d0dcff", 0.4); fill.position.set(-5, 4, 3); scene.add(fill);

  // dust motes in the sun shaft
  const N = 220, pos = new Float32Array(N * 3);
  const [dc, dg] = makeCanvas(32, 32);
  const rgd = dg.createRadialGradient(16, 16, 0, 16, 16, 16); rgd.addColorStop(0, "rgba(255,240,210,1)"); rgd.addColorStop(1, "rgba(255,240,210,0)");
  dg.fillStyle = rgd; dg.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.045, map: new THREE.CanvasTexture(dc), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); scene.add(dust);

  const update = (f: number) => {
    const t = f / 30;
    for (let i = 0; i < N; i++) {
      pos[i * 3] = -1.6 + 3.6 * hash(i) + 0.12 * Math.sin(t * 0.5 + i);
      pos[i * 3 + 1] = ((0.3 + 6 * hash(i + 99) + t * 0.06 * (0.5 + hash(i + 7))) % 6.5) + 0.2;
      pos[i * 3 + 2] = -2.6 + 3.4 * hash(i + 33) + 0.12 * Math.cos(t * 0.4 + i);
    }
    dust.geometry.attributes.position.needsUpdate = true;
    flames.forEach((fl, i) => { const s = 1 + 0.18 * Math.sin(f * 0.9 + i * 2.1) + 0.1 * Math.sin(f * 1.7 + i); fl.scale.set(1, s, 1); });
    braziers.forEach((b, j) => {
      b.fire.forEach((fl, i) => { const s = 0.8 + 0.35 * Math.abs(Math.sin(f * 0.45 + i * 1.9 + j)); fl.scale.set(1, s, 1); fl.rotation.z = 0.15 * Math.sin(f * 0.3 + i); });
      b.L.intensity = 4 + 0.6 * Math.sin(f * 0.8 + j * 2);
    });
  };
  return { scene, DAIS, throne, table, update };
}
