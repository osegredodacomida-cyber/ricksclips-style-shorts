// A palace hall built ONCE from small functions. Every piece is reusable for the next short:
// change the colours and the counts, never rebuild by hand.
// Reference-style rules baked in:
// - painted textures with 3-5 tones, joints, worn edges and dirt in the corners: nothing flat or plastic;
// - lamps are REAL lights: each throws a warm pool and a real shadow; shadows are cool violet, never grey or blue-black;
// - a closed set: walls never cut off anywhere the camera travels;
// - one finishing pass shared by every set: fog by distance and dust floating in the light.
import * as THREE from "three";
import { hash, makeCanvas } from "./anim";

export type Paint = { base: string; tones: string[]; kind: "tiles" | "lacquer" | "wood" | "plaster" | "stone"; rep?: [number, number] };

export function paintTexture(p: Paint, seed = 1) {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = p.base; g.fillRect(0, 0, 512, 512);
  // painted blotches in the given tones (the painterly look)
  for (let i = 0; i < 220; i++) {
    g.globalAlpha = 0.06 + 0.08 * hash(seed * 13 + i);
    g.fillStyle = p.tones[i % p.tones.length];
    const x = hash(seed + i * 3.1) * 512, y = hash(seed + i * 7.7) * 512, r = 18 + 60 * hash(i * 1.3 + seed);
    g.beginPath(); g.ellipse(x, y, r, r * (0.4 + hash(i) * 0.6), hash(i * 2) * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  if (p.kind === "tiles" || p.kind === "stone") {
    const n = p.kind === "tiles" ? 4 : 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const s = 512 / n;
      g.fillStyle = `rgba(${hash(i * 9 + j) > 0.5 ? "255,240,220" : "40,20,30"},${0.04 + 0.06 * hash(i * 5 + j * 3)})`;
      g.fillRect(i * s, j * s, s, s);
      // bevelled edge that catches the light + dark joint
      g.fillStyle = "rgba(255,240,220,0.18)"; g.fillRect(i * s + 4, j * s + 4, s - 8, 5);
      g.fillStyle = "rgba(30,15,25,0.55)"; g.fillRect(i * s, j * s, s, 4); g.fillRect(i * s, j * s, 4, s);
    }
  }
  if (p.kind === "wood") {
    g.strokeStyle = "rgba(40,20,10,0.25)"; g.lineWidth = 2;
    for (let y = 0; y < 512; y += 9) { g.beginPath(); g.moveTo(0, y + 4 * Math.sin(y)); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y + 3 * Math.cos(y)); g.stroke(); }
    g.fillStyle = "rgba(20,10,5,0.5)"; for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 4);
  }
  if (p.kind === "lacquer") {
    // glossy streak + worn edges
    const gr = g.createLinearGradient(0, 0, 512, 0);
    gr.addColorStop(0.3, "rgba(255,255,255,0)"); gr.addColorStop(0.42, "rgba(255,235,220,0.16)"); gr.addColorStop(0.5, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  }
  // dirt in the bottom and the corners (AO painted)
  const ao = g.createLinearGradient(0, 512, 0, 380);
  ao.addColorStop(0, "rgba(30,12,24,0.35)"); ao.addColorStop(1, "rgba(30,12,24,0)");
  g.fillStyle = ao; g.fillRect(0, 380, 512, 132);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (p.rep) t.repeat.set(p.rep[0], p.rep[1]);
  return t;
}
const mat = (p: Paint, seed = 1, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ map: paintTexture(p, seed), roughness: p.kind === "lacquer" ? 0.38 : 0.85, metalness: 0, ...extra });

const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b;
};

/** Column: stone base, lacquered shaft, gold bands. */
function column(x: number, z: number, h: number, red: THREE.Material, gold: THREE.Material, stone: THREE.Material) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.3, 24), stone); base.position.y = 0.15;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, h, 28), red); shaft.position.y = h / 2 + 0.3;
  g.add(base, shaft);
  for (const y of [0.55, h - 0.2]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.12, 28), gold); b.position.y = y; g.add(b); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  g.position.set(x, 0, z); g.userData.solid = "column";
  return g;
}

/** Lantern = a mesh you can see + a REAL warm light that throws a pool and a shadow. */
function lantern(x: number, y: number, z: number, scene: THREE.Scene, power = 14) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 16), new THREE.MeshStandardMaterial({ color: "#ffcf8a", emissive: "#ff9a3c", emissiveIntensity: 2.2, roughness: 0.6 }));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.26, 0.1, 16), new THREE.MeshStandardMaterial({ color: "#3a1e14" }));
  cap.position.y = 0.26; g.add(shell, cap);
  const L = new THREE.PointLight("#ffb066", power, 10, 1.6);
  L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.004; L.shadow.radius = 4;
  L.position.set(0, -0.05, 0.05); g.add(L);
  // soft halo (additive sprite) so the lamp glows like a painting
  const [hc, hg] = makeCanvas(128, 128);
  const r = hg.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,200,130,0.9)"); r.addColorStop(0.35, "rgba(255,150,70,0.25)"); r.addColorStop(1, "rgba(255,120,40,0)");
  hg.fillStyle = r; hg.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(1.6, 1.6, 1); g.add(halo);
  g.position.set(x, y, z); scene.add(g);
  return L;
}

export function buildHall() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2c1a26");
  scene.fog = new THREE.Fog("#3b2432", 9, 24); // haze ONLY by distance

  const floorM = mat({ base: "#8a5a3c", tones: ["#a06a44", "#6e4430", "#b98a5c", "#5a3424"], kind: "tiles", rep: [6, 5] }, 2);
  const redM = mat({ base: "#8a2019", tones: ["#a8301f", "#5e1410", "#b8462e"], kind: "lacquer", rep: [1, 2] }, 3);
  const wallM = mat({ base: "#5e2320", tones: ["#74302a", "#461816", "#86402e", "#3a1c22"], kind: "plaster", rep: [3, 1] }, 4);
  const goldM = new THREE.MeshStandardMaterial({ color: "#d9a441", roughness: 0.35, metalness: 0.6 });
  const stoneM = mat({ base: "#9a8a78", tones: ["#b3a18a", "#7a6a5c", "#c8b8a0"], kind: "stone" }, 5);
  const woodM = mat({ base: "#5a3020", tones: ["#6e3a24", "#42221a", "#7a4a2e"], kind: "wood" }, 6);

  // floor + closed room (back, sides, ceiling beams): no wall ever ends inside the camera path
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(box(16, 6, 0.3, wallM, 0, 3, -5));
  scene.add(box(0.3, 6, 14, wallM, -8, 3, 2), box(0.3, 6, 14, wallM, 8, 3, 2));
  for (let x = -7; x <= 7; x += 2) scene.add(box(0.35, 0.3, 14, woodM, x, 5.6, 2));
  // wall panels with gold moldings and a skirting (construction detail the reference always has)
  for (let x = -6; x <= 6; x += 3) {
    scene.add(box(2.4, 3.0, 0.08, redM, x, 2.6, -4.8));
    scene.add(box(2.6, 0.08, 0.12, goldM, x, 4.15, -4.78), box(2.6, 0.08, 0.12, goldM, x, 1.05, -4.78));
  }
  scene.add(box(16, 0.35, 0.2, woodM, 0, 0.17, -4.85));
  for (const x of [-4.5, -1.5, 1.5, 4.5]) scene.add(column(x, -3.6, 4.8, redM, goldM, stoneM));
  for (const x of [-6.5, 6.5]) scene.add(column(x, 1.5, 4.8, redM, goldM, stoneM));
  // a platform and a low table: props with bevels that catch the light
  scene.add(box(5, 0.35, 2.2, stoneM, 0, 0.17, -3.2), box(5.3, 0.06, 2.4, goldM, 0, 0.36, -3.2));
  const table = new THREE.Group();
  table.add(box(1.6, 0.1, 0.8, redM, 0, 0.62, 0), box(1.7, 0.04, 0.9, goldM, 0, 0.69, 0));
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.32, 0.32]) table.add(box(0.1, 0.6, 0.1, woodM, sx, 0.3, sz));
  table.position.set(2.4, 0, 0.3); table.userData.solid = "table"; scene.add(table);
  // blue and white vase (lathe)
  const prof = [[0, 0], [0.16, 0], [0.24, 0.2], [0.26, 0.45], [0.14, 0.7], [0.12, 0.8], [0.17, 0.9]].map(([r, y]) => new THREE.Vector2(r, y));
  const vase = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshStandardMaterial({ color: "#eef2fb", roughness: 0.25, map: paintTexture({ base: "#eef2fb", tones: ["#2a4fa8", "#3d66c4", "#dfe6f6"], kind: "plaster" }, 9) }));
  vase.position.set(-2.6, 0, -1.2); vase.castShadow = true; vase.userData.solid = "vase"; scene.add(vase);

  // LIGHT: two real lanterns (warm pools + shadows), a soft key from above, a violet-cool fill
  const lamps = [lantern(-1.5, 2.05, -0.3, scene, 9), lantern(2.7, 2.15, -0.7, scene, 8)];
  // lantern stands, so the lamps sit inside the shot
  for (const [x, z] of [[-1.5, -0.3], [2.7, -0.7]]) { const st = box(0.06, 1.8, 0.06, woodM, x, 0.9, z); st.userData.solid = "lamp stand"; scene.add(st, box(0.4, 0.05, 0.4, woodM, x, 0.03, z)); }
  const key = new THREE.SpotLight("#ffd9a8", 32, 18, 0.5, 0.6, 1.4);
  key.position.set(-1.5, 7, 4); key.target.position.set(0, 0.8, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 3;
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight("#ffe7cf", "#5a4680", 0.55)); // shadows lean violet, never grey

  // FINISHING PASS (built once, every set uses it): dust motes floating in the light
  const N = 420, pos = new Float32Array(N * 3);
  const [dc, dg] = makeCanvas(32, 32);
  const rg = dg.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, "rgba(255,230,190,1)"); rg.addColorStop(1, "rgba(255,230,190,0)");
  dg.fillStyle = rg; dg.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.05, map: new THREE.CanvasTexture(dc), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: "#ffd8a0" }));
  dust.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); scene.add(dust);
  const updateDust = (f: number) => {
    for (let i = 0; i < N; i++) {
      const t = f / 30;
      pos[i * 3] = -6 + 12 * hash(i) + 0.15 * Math.sin(t * 0.4 + i);
      pos[i * 3 + 1] = ((0.3 + 4.5 * hash(i + 99) + t * 0.05 * (0.5 + hash(i + 7))) % 4.8) + 0.2;
      pos[i * 3 + 2] = -4 + 8 * hash(i + 33) + 0.15 * Math.cos(t * 0.3 + i);
    }
    dust.geometry.attributes.position.needsUpdate = true;
  };
  return { scene, lamps, key, table, updateDust };
}
