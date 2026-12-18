// Throne room for the 5 s hook, built to sit next to the reference ("The Ancient Jar") frame by frame:
// bright stone hall, rose window, red curtains and a gold throne, blue carpet with a red border, gold candelabras,
// fire braziers. Brighter and higher-key than the starter hall (reference L50 >= 52). Built once from small functions.
import * as THREE from "three";
import { hash, makeCanvas } from "../anim";
import { paintTexture, type Paint } from "../world";

const std = (p: Paint, seed: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ map: paintTexture(p, seed), roughness: 0.85, metalness: 0, ...extra });
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b;
};
const INK = new THREE.MeshBasicMaterial({ color: "#1b1622", side: THREE.BackSide });
/** inverted-hull ink outline, like the reference's black contour on props */
const inked = (m: THREE.Mesh, k = 1.04) => { const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(k); m.add(o); return m; };

/** stone blocks with mortar, 3-5 painted tones (reference walls are light grey-beige blocks) */
function stoneWall(seed: number, rep: [number, number]) {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#b9ad9c"; g.fillRect(0, 0, 512, 512);
  const tones = ["#c9bfae", "#a89c8b", "#d4cbbb", "#9d9282", "#bfb3a1"];
  const rows = 8, bh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? 64 : 0;
    for (let x = -off; x < 512; x += 128) {
      g.fillStyle = tones[Math.floor(hash(seed + r * 13 + x) * tones.length)];
      g.fillRect(x + 3, r * bh + 3, 122, bh - 6);
      g.fillStyle = "rgba(255,250,240,0.25)"; g.fillRect(x + 3, r * bh + 3, 122, 4);        // lit top bevel
      g.fillStyle = "rgba(60,40,60,0.18)"; g.fillRect(x + 3, r * bh + bh - 8, 122, 5);      // violet shadow under
      for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(80,60,70,${0.05 + 0.06 * hash(seed + r + x + k)})`; g.beginPath(); g.arc(x + 20 + 90 * hash(r * 7 + x + k), r * bh + 10 + 40 * hash(x + k * 3 + r), 3 + 6 * hash(k + r), 0, 7); g.fill(); }
    }
  }
  const ao = g.createLinearGradient(0, 512, 0, 400); ao.addColorStop(0, "rgba(70,45,70,0.35)"); ao.addColorStop(1, "rgba(70,45,70,0)");
  g.fillStyle = ao; g.fillRect(0, 400, 512, 112);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
}

/** rose window: emissive stained glass in a stone ring */
function roseWindow() {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#3a2a3a"; g.fillRect(0, 0, 512, 512);
  const cols = ["#4a8fe0", "#e04a4a", "#f2c230", "#5fc27a", "#9b6be0", "#4ad0e0"];
  for (let ring = 3; ring >= 1; ring--) for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
    g.fillStyle = cols[(i + ring) % cols.length]; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, ring * 78, a0 + 0.03, a1 - 0.03); g.closePath(); g.fill();
  }
  g.fillStyle = "#f2c230"; g.beginPath(); g.arc(256, 256, 40, 0, 7); g.fill();
  g.strokeStyle = "#2a2028"; g.lineWidth = 10; for (let r = 40; r <= 240; r += 78) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.4 });
}

/** red velvet with gold fleur pattern (reference throne back and curtains) */
function velvet(seed: number, motif = true) {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "#b3202a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${i % 2 ? "255,120,120" : "70,0,20"},0.06)`; g.fillRect(hash(seed + i) * 256, hash(seed + i * 3) * 256, 40, 18); }
  if (motif) { g.fillStyle = "rgba(242,194,48,0.75)"; for (let x = 32; x < 256; x += 64) for (let y = 32; y < 256; y += 64) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 8, y); g.lineTo(x, y + 12); g.lineTo(x - 8, y); g.fill(); } }
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(60,0,20,0.18)"; g.fillRect(x, 0, 6, 256); } // folds
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function candelabra(scene: THREE.Scene, x: number, y: number, z: number, light = true) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: "#e0a92e", metalness: 0.75, roughness: 0.28 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 1.6, 12), gold); pole.position.y = 0.8;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 16), gold); base.position.y = 0.04;
  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 24, Math.PI), gold); arm.rotation.z = Math.PI; arm.position.y = 1.62;
  g.add(pole, base, arm);
  const flameM = new THREE.MeshStandardMaterial({ color: "#fff0b0", emissive: "#ffb040", emissiveIntensity: 3 });
  const waxM = new THREE.MeshStandardMaterial({ color: "#f6efe0", roughness: 0.6 });
  const flames: THREE.Mesh[] = [];
  for (const dx of [-0.28, 0, 0.28]) {
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10), waxM); wax.position.set(dx, dx === 0 ? 1.75 : 1.72, 0);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 8), flameM); fl.position.set(dx, wax.position.y + 0.14, 0);
    g.add(wax, fl); flames.push(fl);
  }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  if (light) { const L = new THREE.PointLight("#ffc070", 2.2, 4.5, 1.8); L.position.set(0, 1.9, 0.1); g.add(L); }
  g.position.set(x, y, z); g.userData.solid = "candelabra"; scene.add(g);
  return flames;
}

function brazier(scene: THREE.Scene, x: number, z: number) {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: "#3a3036", metalness: 0.5, roughness: 0.5 });
  const bowl = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.22, 18, 1, true), iron), 1.05); bowl.position.y = 0.92;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.85, 10), iron); leg.position.y = 0.42;
  const coal = new THREE.Mesh(new THREE.CircleGeometry(0.32, 18), new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: "#ff5a10", emissiveIntensity: 2.2 }));
  coal.rotation.x = -Math.PI / 2; coal.position.y = 0.98;
  const fire: THREE.Mesh[] = [];
  const fm = new THREE.MeshStandardMaterial({ color: "#ffd060", emissive: "#ff8a20", emissiveIntensity: 2.6, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 8), fm); f.position.set(Math.cos(i * 1.3) * 0.14, 1.18, Math.sin(i * 1.3) * 0.12); g.add(f); fire.push(f); }
  g.add(bowl, leg, coal);
  const L = new THREE.PointLight("#ff9a40", 4.5, 6, 1.7); L.position.set(0, 1.4, 0); L.castShadow = false; g.add(L);
  g.position.set(x, 0, z); g.userData.solid = "brazier"; scene.add(g);
  return { fire, L };
}

export function buildThroneRoom() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#cdbfae");
  scene.fog = new THREE.Fog("#d8cbbb", 9, 22); // haze only by distance, the colour of the far wall

  const wall = stoneWall(4, [4, 2]);
  const wallSide = stoneWall(7, [5, 2]);
  const floorM = std({ base: "#b8a68e", tones: ["#cbb99f", "#a3907a", "#d6c6ae", "#998672"], kind: "stone", rep: [7, 8] }, 21);
  const gold = new THREE.MeshStandardMaterial({ color: "#e8b032", metalness: 0.7, roughness: 0.3 });
  const darkWood = std({ base: "#6a3a22", tones: ["#7e4a2c", "#55301c", "#8a5634"], kind: "wood" }, 9);

  // floor, closed room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(box(14, 8, 0.4, wall, 0, 4, -7));
  scene.add(box(0.4, 8, 18, wallSide, -5.2, 4, 1), box(0.4, 8, 18, wallSide, 5.2, 4, 1));
  scene.add(box(14, 0.4, 18, std({ base: "#8a6a50", tones: ["#9a7a5c", "#7a5a44"], kind: "wood", rep: [6, 6] }, 5), 0, 8, 1));
  for (let z = -6; z <= 8; z += 2) scene.add(box(10.4, 0.3, 0.3, darkWood, 0, 7.7, z)); // ceiling beams
  scene.add(box(14, 0.3, 0.25, darkWood, 0, 0.15, -6.75)); // skirting

  // columns with capitals along both sides (reference: arcade of stone columns)
  const colM = std({ base: "#c4b8a6", tones: ["#d2c7b6", "#ab9f8e", "#b8ac9b"], kind: "stone" }, 12);
  for (const x of [-3.9, 3.9]) for (const z of [-5.2, -2.2, 0.8, 3.8]) {
    const c = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 6.4, 20), colM); shaft.position.y = 3.4;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), colM); base.position.y = 0.15;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.32, 0.4, 20), colM); cap.position.y = 6.75;
    c.add(shaft, base, cap); c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    c.position.set(x, 0, z); c.userData.solid = "column"; scene.add(c);
  }
  // arches between columns on the back wall + rose window above the throne
  const rose = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), roseWindow()); rose.position.set(0, 6.1, -6.78); scene.add(rose);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 10, 48), colM); ring.position.copy(rose.position); scene.add(ring);
  // tall side windows letting daylight in (bright, high-key like the reference)
  const glassM = new THREE.MeshStandardMaterial({ color: "#cfe6ff", emissive: "#bfe0ff", emissiveIntensity: 1.3 });
  for (const x of [-2.6, 2.6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.6), glassM); w.position.set(x, 4.6, -6.78); scene.add(w); const top = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24, 0, Math.PI), glassM); top.position.set(x, 5.9, -6.78); scene.add(top); }

  // throne dais: 3 steps
  const stepM = std({ base: "#a89880", tones: ["#bcab92", "#958570"], kind: "stone" }, 31);
  for (let i = 0; i < 3; i++) scene.add(box(5.2 - i * 0.9, 0.18, 2.6 - i * 0.45, stepM, 0, 0.09 + i * 0.18, -5.3 + i * 0.12));
  const DAIS = 0.54;
  // curtains + canopy behind the throne
  const vt = velvet(3); vt.repeat.set(2, 2);
  const curtainM = new THREE.MeshStandardMaterial({ map: vt, roughness: 0.75, side: THREE.DoubleSide });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.2), curtainM); back.position.set(0, DAIS + 2.6, -6.6); scene.add(back);
  for (const sx of [-1, 1]) {
    const geo = new THREE.CylinderGeometry(0.42, 0.62, 5.4, 18, 1, true, 0, Math.PI);
    const drape = new THREE.Mesh(geo, curtainM); drape.position.set(sx * 2.05, DAIS + 2.7, -6.35); drape.rotation.y = Math.PI; drape.castShadow = true; scene.add(drape);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 20), gold); tie.position.set(sx * 2.05, DAIS + 1.6, -6.3); tie.rotation.x = Math.PI / 2; scene.add(tie);
  }
  scene.add(box(4.6, 0.4, 0.5, gold, 0, DAIS + 5.3, -6.3));
  // gold gothic throne with red tufted back
  const throne = new THREE.Group();
  const vt2 = velvet(5, false); const redPad = new THREE.MeshStandardMaterial({ map: vt2, roughness: 0.6 });
  throne.add(box(1.5, 0.55, 0.9, gold, 0, 0.28, 0), box(1.25, 0.12, 0.8, redPad, 0, 0.6, 0.02));
  const backM = box(1.3, 2.1, 0.16, redPad, 0, 1.6, -0.38); throne.add(backM);
  throne.add(box(1.6, 0.16, 0.24, gold, 0, 2.72, -0.38), box(0.16, 2.6, 0.24, gold, -0.74, 1.4, -0.38), box(0.16, 2.6, 0.24, gold, 0.74, 1.4, -0.38));
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 4), gold); spire.position.set(0, 3.15, -0.38); throne.add(spire);
  for (const sx of [-0.74, 0.74]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), gold); k.position.set(sx, 2.78, -0.38); throne.add(k); }
  // heraldic shield on the throne back (blue field, gold rim, gold fleur), like the reference's throne crest
  const shield = (w: number, h: number) => { const sh = new THREE.Shape(); sh.moveTo(-w, h); sh.lineTo(w, h); sh.lineTo(w, 0); sh.quadraticCurveTo(w, -h * 0.75, 0, -h); sh.quadraticCurveTo(-w, -h * 0.75, -w, 0); sh.lineTo(-w, h); return new THREE.ShapeGeometry(sh, 12); };
  const rim = new THREE.Mesh(shield(0.17, 0.2), gold); rim.position.set(0, 2.2, -0.295); throne.add(rim);
  const crest = new THREE.Mesh(shield(0.135, 0.165), new THREE.MeshStandardMaterial({ color: "#2d5cc4", roughness: 0.5 })); crest.position.set(0, 2.2, -0.29); throne.add(crest);
  const fleur = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), gold); fleur.position.set(0, 2.22, -0.285); throne.add(fleur);
  throne.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  throne.position.set(0, DAIS, -5.55); scene.add(throne);

  // blue carpet with red and gold border, from the dais to the camera
  const [cc, cg] = makeCanvas(256, 1024);
  cg.fillStyle = "#c0262c"; cg.fillRect(0, 0, 256, 1024);
  cg.fillStyle = "#e8b032"; cg.fillRect(18, 0, 10, 1024); cg.fillRect(228, 0, 10, 1024);
  cg.fillStyle = "#24479e"; cg.fillRect(34, 0, 188, 1024);
  for (let y = 60; y < 1024; y += 170) { cg.fillStyle = "#c0262c"; cg.beginPath(); cg.moveTo(128, y - 40); cg.lineTo(170, y); cg.lineTo(128, y + 40); cg.lineTo(86, y); cg.fill(); cg.fillStyle = "#e8b032"; cg.beginPath(); cg.arc(128, y, 10, 0, 7); cg.fill(); }
  for (let i = 0; i < 120; i++) { cg.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,30"},0.04)`; cg.fillRect(hash(i) * 256, hash(i + 9) * 1024, 30, 12); }
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 10), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.95 }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.006, 0.9); carpet.receiveShadow = true; scene.add(carpet);

  // candelabras on the dais and along the carpet, braziers by the taster
  const flames = [
    ...candelabra(scene, -1.62, DAIS, -5.62), ...candelabra(scene, 1.62, DAIS, -5.62),
    ...candelabra(scene, -2.9, 0, -1.6, false), ...candelabra(scene, 2.9, 0, -1.6, false),
  ];
  const braziers = [brazier(scene, -2.5, 2.2), brazier(scene, 1.7, 2.6)];
  // banners hanging on the side walls (red with a gold crest)
  const bannerM = new THREE.MeshStandardMaterial({ map: velvet(8), side: THREE.DoubleSide, roughness: 0.8 });
  for (const sx of [-1, 1]) for (const z of [-3.7, -0.7, 2.3]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.2), bannerM); b.position.set(sx * 4.98, 4.6, z); b.rotation.y = -sx * Math.PI / 2; scene.add(b); }
  // a small serving table next to the taster with dishes (the dishes he tastes)
  const table = new THREE.Group();
  table.add(box(1.0, 0.08, 0.6, darkWood, 0, 0.78, 0), box(1.06, 0.03, 0.66, new THREE.MeshStandardMaterial({ color: "#f3ead6" }), 0, 0.83, 0));
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.24, 0.24]) table.add(box(0.07, 0.76, 0.07, darkWood, sx, 0.38, sz));
  const plateM = new THREE.MeshStandardMaterial({ color: "#e8b032", metalness: 0.7, roughness: 0.3 });
  for (const [dx, col] of [[-0.3, "#d86a2a"], [0.05, "#9ad04a"], [0.32, "#e8c040"]] as [number, string][]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.05, 20), plateM); p.position.set(dx, 0.87, 0.02);
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); food.scale.y = 0.55; food.position.set(dx, 0.92, 0.02);
    table.add(p, food);
  }
  const roast = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: "#a8562a", roughness: 0.45 })); roast.scale.set(1.3, 0.75, 0.9); roast.position.set(0.05, 0.98, -0.16); table.add(roast);
  table.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  table.position.set(-1.85, 0, 1.3); table.userData.solid = "table"; scene.add(table);

  // LIGHT: one key (daylight through the windows, crisp shadows), warm candles/braziers as practicals,
  // a bright warm/violet hemisphere fill: high-key like the reference, shadows lean violet, never brown or grey.
  const key = new THREE.DirectionalLight("#fff1dc", 2.6);
  key.position.set(3.5, 9, 6); key.target.position.set(-0.5, 0, -1.5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight("#fff4e6", "#8a74b0", 1.35));
  const fill = new THREE.DirectionalLight("#cfd8ff", 0.45); fill.position.set(-5, 4, 2); scene.add(fill);

  // dust motes in the window light
  const N = 260, pos = new Float32Array(N * 3);
  const [dc, dg] = makeCanvas(32, 32);
  const rg = dg.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, "rgba(255,240,210,1)"); rg.addColorStop(1, "rgba(255,240,210,0)");
  dg.fillStyle = rg; dg.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.045, map: new THREE.CanvasTexture(dc), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); scene.add(dust);

  const update = (f: number) => {
    const t = f / 30;
    for (let i = 0; i < N; i++) {
      pos[i * 3] = -4 + 8 * hash(i) + 0.12 * Math.sin(t * 0.5 + i);
      pos[i * 3 + 1] = ((0.3 + 5 * hash(i + 99) + t * 0.06 * (0.5 + hash(i + 7))) % 5.5) + 0.2;
      pos[i * 3 + 2] = -6 + 11 * hash(i + 33) + 0.12 * Math.cos(t * 0.4 + i);
    }
    dust.geometry.attributes.position.needsUpdate = true;
    flames.forEach((fl, i) => { const s = 1 + 0.18 * Math.sin(f * 0.9 + i * 2.1) + 0.1 * Math.sin(f * 1.7 + i); fl.scale.set(1, s, 1); });
    braziers.forEach((b, j) => {
      b.fire.forEach((fl, i) => { const s = 0.8 + 0.35 * Math.abs(Math.sin(f * 0.45 + i * 1.9 + j)); fl.scale.set(1, s, 1); fl.rotation.z = 0.15 * Math.sin(f * 0.3 + i); });
      b.L.intensity = 4.5 + 0.6 * Math.sin(f * 0.8 + j * 2); // flicker is real light, not a flash
    });
  };
  return { scene, DAIS, throne, table, update };
}
