// The night feast (part 4 on): the same hall after dark (moon in the skylight, warm torch and candle light), a long
// banquet table on the dais crowded with food, two side tables for the guests, and the emperor's favourite dish:
// a mountain of small mushrooms on a silver platter with ONE big, juicy mushroom on top in the middle.
import * as THREE from "three";
import { makeCanvas } from "../anim";
import { buildRomanHall } from "./world6";

const INKC = "#1b1622";
const INK = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
const inked = <T extends THREE.Mesh>(m: T, k = 1.06) => { const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(k); m.add(o); return m; };
const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const shadows = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** one mushroom: cream stem + domed cap (size s = cap radius) */
export function mushroom(s: number, cap = "#a8673a", gloss = 0.55) {
  const g = new THREE.Group();
  const stem = inked(new THREE.Mesh(new THREE.CylinderGeometry(s * 0.38, s * 0.48, s * 0.9, 10), std("#f1e6cf")), 1.08); stem.position.y = s * 0.45;
  const c = inked(new THREE.Mesh(new THREE.SphereGeometry(s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(cap, { roughness: 1 - gloss })), 1.07);
  c.scale.y = 0.75; c.position.y = s * 0.82;
  const under = new THREE.Mesh(new THREE.CircleGeometry(s * 0.98, 16), std("#d8b890")); under.rotation.x = Math.PI / 2; under.position.y = s * 0.82; g.add(under);
  g.add(stem, c);
  return g;
}

/** the emperor's favourite: a heap of small mushrooms on a silver platter, one big juicy one on top */
export function mushroomMountain() {
  const g = new THREE.Group();
  const silver = std("#dfe4ea", { metalness: 0.85, roughness: 0.22 });
  const platter = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.035, 32), silver), 1.04); platter.position.y = 0.018;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.06, 20), silver); foot.position.y = -0.02;
  g.add(platter, foot);
  const small: THREE.Group[] = [];
  // heap: rings getting smaller as they rise
  const rings = [[0.24, 12, 0.03], [0.18, 10, 0.085], [0.12, 7, 0.14], [0.06, 4, 0.19]];
  let k = 0;
  for (const [r, n, y] of rings) for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + y * 9;
    const m = mushroom(0.042 + 0.012 * hash(k), hash(k + 3) > 0.5 ? "#a8673a" : "#946034");
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set((hash(k + 1) - 0.5) * 0.7, hash(k + 2) * 6, (hash(k + 5) - 0.5) * 0.7);
    g.add(m); small.push(m); k++;
  }
  // THE big one: glossy, red-brown, sits right in the middle on top
  const big = mushroom(0.095, "#b8442a", 0.85); big.position.set(0, 0.2, 0); g.add(big);
  // a glint on its cap
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" })); glint.position.set(-0.035, 0.29, 0.05); g.add(glint);
  shadows(g);
  return { group: g, big, small, glint };
}

function loaf(r = 0.11) {
  const b = inked(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), std("#d89a4a", { roughness: 0.75 }))); b.scale.set(1.25, 0.62, 1.1);
  // score marks on top
  for (let i = -1; i <= 1; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(r * 0.12, r * 0.08, r * 1.3), std("#a8642a")); s.position.set(i * r * 0.45, r * 0.95, 0); b.add(s); }
  return b;
}
function grapes(n = 14) {
  const g = new THREE.Group(); const m = std("#6a2a7a", { roughness: 0.25 });
  for (let i = 0; i < n; i++) { const a = i * 2.4, y = 0.11 - Math.floor(i / 4) * 0.03, r = 0.045 * (1 - y * 2); const s = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), m); s.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(s); }
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 4), std("#4a8a3a")); leaf.scale.set(1, 0.2, 0.7); leaf.position.set(0.03, 0.13, 0); g.add(leaf);
  return g;
}
function roastPig() {
  const g = new THREE.Group(); const m = std("#b05a26", { roughness: 0.35 });
  const body = inked(new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), m)); body.scale.set(1.5, 0.8, 0.9);
  const head = inked(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), m)); head.position.set(0.24, 0.02, 0);
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), std("#d83a2a", { roughness: 0.3 })); apple.position.set(0.33, 0.0, 0);
  g.add(body, head, apple);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.03, 28), std("#e8b032", { metalness: 0.75, roughness: 0.3 })); plate.position.y = -0.12; g.add(plate);
  return g;
}
function candelabrum() {
  const g = new THREE.Group(); const m = std("#e8b032", { metalness: 0.75, roughness: 0.3 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.05, 0.36, 10), m); stem.position.y = 0.18; g.add(stem);
  const flames: THREE.Mesh[] = [];
  for (const x of [-0.11, 0, 0.11]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), m); arm.rotation.z = Math.PI / 2; arm.position.set(x / 2, 0.34, 0); g.add(arm);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), std("#f6efe0")); c.position.set(x, 0.4 + (x ? 0 : 0.04), 0); g.add(c);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 8), new THREE.MeshStandardMaterial({ color: "#fff2b0", emissive: "#ffa030", emissiveIntensity: 3 })); fl.position.set(x, 0.475 + (x ? 0 : 0.04), 0); g.add(fl); flames.push(fl);
  }
  const L = new THREE.PointLight("#ffb060", 1.6, 3.2, 1.8); L.position.set(0, 0.55, 0.05); g.add(L);
  return { g, flames, L };
}
function amphora() {
  const m = inked(new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), std("#c0683a", { roughness: 0.75 }))); m.scale.set(0.85, 1.6, 0.85); return m;
}
function table(w: number, d: number, top = "#f0e9dc", cloth = "#7a1f3a") {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), std(top, { roughness: 0.45 })); t.position.y = 0.76; g.add(t);
  // a red cloth runner hanging over the front
  const c = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.012, d + 0.04), std(cloth, { roughness: 0.9 })); c.position.y = 0.8; g.add(c);
  const drape = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.24, 0.012), std(cloth, { roughness: 0.9 })); drape.position.set(0, 0.68, d / 2 + 0.02); g.add(drape);
  const fringe = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.03, 0.016), std("#e8b032", { metalness: 0.6, roughness: 0.4 })); fringe.position.set(0, 0.56, d / 2 + 0.022); g.add(fringe);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.73, 10), std("#e8b032", { metalness: 0.7, roughness: 0.3 })); l.position.set(sx * (w / 2 - 0.08), 0.365, sz * (d / 2 - 0.06)); g.add(l); }
  return g;
}

export function buildNightFeast() {
  const room = buildRomanHall();
  const { scene, DAIS: D } = room;
  // ---- NIGHT: dark violet sky, moon in the skylight, moonlight + warm practicals
  scene.background = new THREE.Color("#141226");
  scene.fog = new THREE.Fog("#1a1630", 9, 22);
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.material instanceof THREE.MeshBasicMaterial) {
      const c = m.material.color.getHexString();
      if (c === "8cc8f0") m.material.color.set("#121a3c");                                   // sky
      if (c === "fff0c8") { m.material.color.set("#8ea4ff"); m.material.opacity = 0.05; }       // moon shaft
    }
    if (o instanceof THREE.Points) (o.material as THREE.PointsMaterial).opacity = 0.3;
    if (o instanceof THREE.DirectionalLight) { if (o.castShadow) { o.color.set("#9fb2ff"); o.intensity = 0.95; } else { o.intensity = 0.25; } }
    if (o instanceof THREE.HemisphereLight) { o.color.set("#7a74b8"); o.groundColor.set("#4a2a3a"); o.intensity = 0.75; }
    if (o instanceof THREE.PointLight) { o.intensity *= 1.9; o.distance *= 1.5; }
  });
  // stars + moon on the skylight
  const [sc, sg] = makeCanvas(512, 512);
  sg.fillStyle = "#121a3c"; sg.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { sg.fillStyle = `rgba(255,255,240,${0.4 + 0.6 * hash(i)})`; sg.beginPath(); sg.arc(hash(i + 1) * 512, hash(i + 2) * 512, 1 + 2 * hash(i + 3), 0, 7); sg.fill(); }
  const mg = sg.createRadialGradient(330, 200, 10, 330, 200, 120); mg.addColorStop(0, "rgba(255,250,220,0.5)"); mg.addColorStop(1, "rgba(255,250,220,0)"); sg.fillStyle = mg; sg.fillRect(0, 0, 512, 512);
  sg.fillStyle = "#fff8dc"; sg.beginPath(); sg.arc(330, 200, 56, 0, 7); sg.fill(); sg.fillStyle = "rgba(200,190,160,0.5)"; for (const [x, y, r] of [[310, 185, 12], [350, 220, 9], [338, 176, 6]]) { sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); }
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const stars = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3), new THREE.MeshBasicMaterial({ map: st })); stars.rotation.x = Math.PI / 2; stars.position.set(0, 8.28, -0.5); scene.add(stars);
  // the old serving table has gone into the kitchen
  room.table.visible = false;

  // ---- the banquet table on the dais, in front of the throne
  const T = table(2.6, 0.5); T.position.set(0.05, D, -4.45); T.userData.solid = "banquet"; scene.add(T);
  const top = D + 0.81;
  const pig = roastPig(); pig.position.set(-0.45, top + 0.12, -4.5); pig.rotation.y = 0.3; scene.add(pig);
  const mm = mushroomMountain(); mm.group.position.set(0.24, top + 0.035, -4.5); scene.add(mm.group);
  const bread = loaf(); bread.position.set(0.62, top + 0.06, -4.52); scene.add(bread);
  const bread2 = loaf(0.08); bread2.position.set(0.74, top + 0.045, -4.38); bread2.rotation.y = 0.8; scene.add(bread2);
  const g1 = grapes(); g1.position.set(-0.95, top + 0.02, -4.45); scene.add(g1);
  const g2 = grapes(10); g2.position.set(1.22, top + 0.02, -4.5); scene.add(g2);
  const cand = candelabrum(); cand.g.position.set(-0.98, top, -4.6); scene.add(cand.g);
  const cand2 = candelabrum(); cand2.g.position.set(1.32, top, -4.62); scene.add(cand2.g);
  const jug = new THREE.Group();
  { const m = std("#e8b032", { metalness: 0.75, roughness: 0.28 }); const b = inked(new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), m)); b.scale.set(1, 1.3, 1); b.position.y = 0.09;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.08, 12), m); n.position.y = 0.2; const lip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.04, 3), m); lip.rotation.z = -Math.PI / 2; lip.position.set(0.04, 0.23, 0); jug.add(b, n, lip); }
  jug.position.set(-0.08, top, -4.36); scene.add(jug);
  // ---- guests' side tables on the floor, left and right
  const side: THREE.Group[] = [];
  for (const [x, flip] of [[-1.8, 1], [1.85, -1]] as [number, number][]) {
    const st2 = table(1.1, 0.5, "#efe6d6", flip > 0 ? "#2f5a44" : "#2a3f7a"); st2.position.set(x, 0, -2.95); st2.userData.solid = "sidetable"; scene.add(st2); side.push(st2);
    const p = roastPig(); p.scale.setScalar(0.65); p.position.set(x - 0.15 * flip, 0.88, -2.98); scene.add(p);
    const gr = grapes(10); gr.position.set(x + 0.3 * flip, 0.82, -2.95); scene.add(gr);
    const lf = loaf(0.07); lf.position.set(x + 0.15 * flip, 0.85, -2.85); scene.add(lf);
    const a = amphora(); a.position.set(x + 0.75 * flip, 0.2, -3.2); scene.add(a);
  }
  shadows(T); side.forEach(shadows);
  const cands = [cand, cand2];
  const update = (f: number) => {
    room.update(f);
    cands.forEach((c, j) => { c.flames.forEach((fl, i) => fl.scale.set(1, 1 + 0.25 * Math.sin(f * 1.1 + i * 2 + j), 1)); c.L.intensity = 1.6 * (1 + 0.12 * Math.sin(f * 0.9 + j)); });
    mm.glint.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(f * 0.21)));
  };
  return { ...room, scene, update, banquet: T, mm, bread, jug, top };
}
