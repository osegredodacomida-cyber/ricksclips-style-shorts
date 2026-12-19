// "Bean" character: our own cast design (not the reference's). Built from the Cartoon Shorts kit's design language:
// - bean-shaped body (clothes ARE the body, one thick ink outline), long thin ink legs with small pointed feet,
//   ink stick arms with dot hands;
// - hand-drawn oval head card (never a perfect circle) that always faces the camera; faces swap in one frame;
// - eyes = black half-ovals hanging under a thick slanted lid, heavy wedge brows, crescent mouth with tooth tiles.
// Same API as Puppet (group, hand[], H, setFace, update, handMeshes, halfWidth) so direction code can use either.
import * as THREE from "three";
import { makeCanvas } from "../anim";
import type { Face, Pose } from "../puppet";

export type Outfit = "taster" | "emperor" | "guard" | "doctor" | "senator" | "empress";
export type BFace = Face | "sly" | "queasy";
export type BeanOpts = {
  outfit: Outfit; height?: number; wide?: number; seed?: number;
  tunic: string; accent: string; hair?: string; moustache?: boolean; stubble?: boolean;
};

const INK = "#1b1622";
const SKIN = "#fdf7f1";
const canvas = makeCanvas;

// wobbly hand-drawn oval (soft corners, fuller jaw, a bit lopsided)
function headPts(cx: number, cy: number, rx: number, ry: number, n = 96): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.028 * Math.cos(4 * a + Math.PI) + 0.02 * Math.cos(3 * a + Math.PI / 2) + 0.006 * Math.cos(5 * a + 0.9);
    p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 1.03 : 1)]);
  }
  return p;
}
function path(g: CanvasRenderingContext2D, p: [number, number][]) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
// brush stroke: thin on the top-left, heavy on the bottom-right (like the kit's brush outlines)
function brush(g: CanvasRenderingContext2D, p: [number, number][], w: number, closed = false) {
  g.strokeStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1;
    const d = (nx / L) * 0.6 + (ny / L) * 0.8;            // which way this edge faces
    const taper = closed ? 1 : Math.min(1, (i + 1) / 4, (p.length - 1 - i) / 4 + 0.25);
    g.lineWidth = w * (1.2 + 0.7 * d) * taper;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
}

function drawHead(face: BFace, o: BeanOpts): HTMLCanvasElement {
  const [c, g] = canvas(512, 512);
  const cx = 250, cy = 300, rx = 150, ry = 156;
  const P = headPts(cx, cy, rx, ry);
  // ---- behind the head: helmet crest / hair back
  if (o.outfit === "guard") { // red horsehair crest on a bronze ridge, front-on
    g.fillStyle = "#c8262a"; g.beginPath(); g.ellipse(cx, cy - ry - 20, 46, 92, 0, 0, 7); g.fill(); brush(g, headPts(cx, cy - ry - 20, 46, 92, 40), 5, true);
    g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * 14, cy - ry - 100); g.lineTo(cx + k * 16, cy - ry + 30); g.stroke(); }
  }
  if (o.outfit === "empress") { // high bun and hanging curls behind the head
    g.fillStyle = o.hair ?? "#5a2a1c";
    g.beginPath(); g.ellipse(cx, cy - ry - 28, 78, 62, 0, 0, 7); g.fill(); brush(g, headPts(cx, cy - ry - 28, 78, 62, 40), 5, true);
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * (rx + 4), cy + 20, 34, 88, 0, 0, 7); g.fill(); brush(g, headPts(cx + sx * (rx + 4), cy + 20, 34, 88, 30), 4, true); }
    g.fillStyle = "#e9c24a"; g.beginPath(); g.ellipse(cx, cy - ry - 28, 80, 12, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); // gold band round the bun
  }
  // ---- head fill: warm radial + one soft shade crescent
  const gr = g.createRadialGradient(cx - 45, cy - 55, 10, cx - 45, cy - 55, 230);
  gr.addColorStop(0, SKIN); gr.addColorStop(1, "#efe1d8");
  g.fillStyle = gr; path(g, P); g.fill();
  g.save(); path(g, P); g.clip();
  g.fillStyle = "rgba(228,211,203,0.6)"; g.beginPath(); g.ellipse(cx + 70, cy + 40, 115, 150, 0, 0, 7); g.fill();
  if (face === "sick" || face === "queasy") { g.fillStyle = face === "queasy" ? "rgba(120,200,80,0.62)" : "rgba(130,205,95,0.5)"; g.fillRect(0, 0, 512, 512); }
  if (o.stubble) { g.fillStyle = "#6a6070"; for (let i = 0; i < 80; i++) { const a = 0.35 + (i * 0.618 % 1) * 2.4, r = 0.62 + ((i * 0.37) % 0.33); g.beginPath(); g.arc(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 3.2, 0, 7); g.fill(); } }
  // hair inside the head outline
  if (o.outfit === "taster") { // short dark mop with a cowlick
    g.fillStyle = o.hair ?? "#3a2a22"; g.beginPath(); g.ellipse(cx, cy - ry + 40, rx * 1.05, 100, 0, Math.PI, 0); g.fill();
    g.beginPath(); for (let k = 0; k < 6; k++) { const x = cx - 135 + k * 54; g.moveTo(x - 32, cy - ry + 40); g.quadraticCurveTo(x - 4, cy - ry + 112, x + 26, cy - ry + 40); } g.fill();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * (rx - 14), cy - 50, 24, 60, 0, 0, 7); g.fill(); }
  }
  if (o.outfit === "empress") { // hair parted in the middle, waves down to the ears
    g.fillStyle = o.hair ?? "#5a2a1c";
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy - ry - 6); g.quadraticCurveTo(cx + sx * 150, cy - ry + 10, cx + sx * (rx + 6), cy + 10); g.lineTo(cx + sx * (rx - 40), cy - 20); g.quadraticCurveTo(cx + sx * 70, cy - ry + 70, cx + sx * 6, cy - ry + 52); g.closePath(); g.fill(); }
    g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 5; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 30, cy - ry + 20); g.quadraticCurveTo(cx + sx * 100, cy - ry + 30, cx + sx * 128, cy - 40); g.stroke(); }
  }
  if (o.outfit === "emperor" || o.outfit === "doctor" || o.outfit === "senator") { // grey/white curls at the sides, bald top
    g.fillStyle = o.hair ?? "#9a929e";
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx + sx * (rx - 18), cy - 70 + k * 42, 30, 0, 7); g.fill(); }
  }
  g.restore();
  brush(g, P, 6.5, true);
  // ---- hats / headgear in front
  if (o.outfit === "emperor") { // laurel wreath: two branches of gold-green leaves meeting at the front
    for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) {
      const a = Math.PI + sx * (0.15 + k * 0.2) * -1, x = cx + Math.cos(a - Math.PI) * rx * 0.98 * -sx * -1, y = cy - 88 - Math.sin(k * 0.45) * 8 + k * 14;
      const lx = cx + sx * (30 + k * 20), ly = cy - ry + 34 + k * k * 2.4;
      void x; void y;
      g.fillStyle = k % 2 ? "#e2bd34" : "#f2d250"; g.beginPath(); g.ellipse(lx, ly, 32, 15, sx * (0.5 + k * 0.12), 0, 7); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
    }
  }
  if (o.outfit === "guard") { // bronze bowl helmet with cheek guards
    g.fillStyle = "#c9a04a"; g.beginPath(); g.ellipse(cx, cy - 60, rx * 1.06, 120, 0, Math.PI, 0); g.closePath(); g.fill(); brush(g, [[cx - rx * 1.06, cy - 60], ...Array.from({ length: 30 }, (_, i) => { const a = Math.PI + (i / 29) * Math.PI; return [cx + Math.cos(a) * rx * 1.06, cy - 60 + Math.sin(a) * 120] as [number, number]; })], 5);
    g.fillStyle = "#a88334"; g.fillRect(cx - rx * 1.1, cy - 68, rx * 2.2, 22); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(cx - rx * 1.1, cy - 68, rx * 2.2, 22);
    for (const sx of [-1, 1]) { g.fillStyle = "#c9a04a"; g.beginPath(); g.moveTo(cx + sx * rx * 0.98, cy - 50); g.lineTo(cx + sx * rx * 0.72, cy + 40); g.lineTo(cx + sx * rx * 0.98, cy + 60); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(cx - 60, cy - 130, 40, 12, -0.3, 0, 7); g.fill();
  }
  if (o.outfit === "empress") { // gold diadem with a red stone, gold drop earrings
    g.fillStyle = "#f0c84a"; g.beginPath(); g.moveTo(cx - 92, cy - ry + 38); g.quadraticCurveTo(cx, cy - ry - 6, cx + 92, cy - ry + 38); g.lineTo(cx + 80, cy - ry + 52); g.quadraticCurveTo(cx, cy - ry + 20, cx - 80, cy - ry + 52); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.beginPath(); g.moveTo(cx - 22, cy - ry + 22); g.lineTo(cx, cy - ry - 18); g.lineTo(cx + 22, cy - ry + 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#c8203a"; g.beginPath(); g.arc(cx, cy - ry + 10, 10, 0, 7); g.fill(); g.stroke();
    for (const sx of [-1, 1]) { const x = cx + sx * (rx - 2), y = cy + 56; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x, y); g.stroke(); g.fillStyle = "#f0c84a"; g.beginPath(); g.arc(x, y + 12, 13, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  }
  if (o.outfit === "doctor") { // white linen headband
    g.fillStyle = "#f4f1ea"; g.fillRect(cx - rx * 0.98, cy - 112, rx * 1.96, 26); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(cx - rx * 0.98, cy - 112, rx * 1.96, 26);
  }

  // ---- face. eyes: black half-oval under a slanted lid; ew = wide-round, eo = openness, arc = happy squeeze
  type E = { eo: number; ew: number; arc?: number; look?: number; brow: number; lift: number; x?: boolean };
  const EX: Record<BFace, E> = {
    calm: { eo: 0.75, ew: 0.2, brow: 0, lift: 0 },
    smug: { eo: 0.5, ew: 0, look: 0.6, brow: -0.25, lift: 0.1 },
    smirk: { eo: 0.45, ew: 0, look: 0.0, brow: -0.3, lift: 0.25 },
    shock: { eo: 1, ew: 1, brow: 0.35, lift: 0.8 },
    grin: { eo: 0, ew: 0, arc: 1, brow: 0.1, lift: 0.3 },
    yum: { eo: 0, ew: 0, arc: 1, brow: 0.2, lift: 0.35 },
    chew: { eo: 0.4, ew: 0, look: 0.2, brow: 0.1, lift: 0.1 },
    angry: { eo: 0.6, ew: 0.2, brow: -0.6, lift: -0.2 },
    sick: { eo: 0, ew: 0, brow: 0.2, lift: 0.2, x: true },
    sly: { eo: 0.38, ew: 0, look: 1, brow: -0.4, lift: 0.1 },
    queasy: { eo: 1, ew: 1, look: 0, brow: 0.45, lift: 0.7 },
  };
  const e = EX[face];
  const eyeY = cy - 10;
  for (const [sx, ex] of [[-1, cx - 58], [1, cx + 54]] as [number, number][]) {
    if (e.x) { g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = "round"; g.beginPath(); g.moveTo(ex - 28, eyeY - 28); g.lineTo(ex + 28, eyeY + 28); g.moveTo(ex + 28, eyeY - 28); g.lineTo(ex - 28, eyeY + 28); g.stroke(); }
    else if (e.arc) { brush(g, [[ex - 30, eyeY + 6], [ex - 12, eyeY - 16], [ex + 12, eyeY - 16], [ex + 30, eyeY + 6]], 7); }
    else if (e.ew > 0.5) { // wide round eyes with a dot pupil
      g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ex, eyeY, 30, 36, 0, 0, 7); g.fill(); brush(g, headPts(ex, eyeY, 30, 36, 40), 4, true);
      g.fillStyle = INK; g.beginPath(); g.arc(ex + (e.look ?? 0) * 8, eyeY + 4, 10, 0, 7); g.fill();
    } else { // the kit's eye: thick slanted lid with a black half-oval hanging under it
      const h = 30 * e.eo + 6, slant = sx * 6 * (1 - e.eo);
      g.fillStyle = INK; g.beginPath(); g.ellipse(ex + (e.look ?? 0) * 7, eyeY - 6, 20, h, 0, 0, Math.PI); g.fill();
      brush(g, [[ex - 30, eyeY - 6 - slant], [ex + 30, eyeY - 6 + slant]], 6);
    }
    if (o.outfit === "empress" && !e.x) { const ly = eyeY - 6 - (e.arc ? 14 : 0); for (let k = 0; k < 3; k++) brush(g, [[ex + sx * (14 + k * 9), ly - 2], [ex + sx * (22 + k * 12), ly - 18 - (k === 2 ? 4 : 0)]], 3.2); }
    // heavy wedge brow: thick inner end tapering outward
    const by = eyeY - 58 - e.lift * 22 - ((face === "smirk" || face === "sly") && sx > 0 ? 16 : 0);
    const inner: [number, number] = [ex - sx * 26, by + e.brow * -20 * 1], outer: [number, number] = [ex + sx * 34, by - e.brow * -6];
    g.fillStyle = INK; g.beginPath(); g.moveTo(inner[0], inner[1] - 9); g.lineTo(outer[0], outer[1] - 2); g.lineTo(outer[0], outer[1] + 2); g.lineTo(inner[0], inner[1] + 9); g.closePath(); g.fill();
  }
  // cheeks flush when happy
  if (face === "yum" || face === "grin" || face === "smirk" || o.outfit === "empress") { g.fillStyle = "rgba(240,138,138,0.45)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 92, cy + 44, 26, 14, 0, 0, 7); g.fill(); } }
  // mouth: crescent with a row of tooth tiles along the top lip
  const my = cy + 70;
  const mouth = (w: number, open: number, smile: number, asym = 0, tongue = false) => {
    const L: [number, number] = [cx - w + 4, my - smile * 22 - asym * 18], R: [number, number] = [cx + w, my - smile * 22 + asym * 18];
    g.fillStyle = "#1f1a2c"; g.beginPath(); g.moveTo(L[0], L[1]);
    g.quadraticCurveTo(cx, my - 8 + smile * 6, R[0], R[1]); g.quadraticCurveTo(cx, my + 14 + open * 70, L[0], L[1]); g.closePath(); g.fill();
    g.save(); g.clip();
    g.fillStyle = "#fbf8f0"; const n = 5; for (let k = 0; k < n; k++) { const x = cx - w * 0.75 + (k / n) * w * 1.5; g.fillRect(x + 2, my - 30, w * 1.5 / n - 5, 30 + 4); }
    if (tongue || open > 0.5) { g.fillStyle = "#d84a5c"; g.beginPath(); g.ellipse(cx + 6, my + 14 + open * 60, w * 0.45, 22, 0, 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = o.outfit === "empress" ? "#b01e3c" : INK; g.lineWidth = o.outfit === "empress" ? 8 : 6; g.beginPath(); g.moveTo(L[0], L[1]); g.quadraticCurveTo(cx, my - 8 + smile * 6, R[0], R[1]); g.quadraticCurveTo(cx, my + 14 + open * 70, L[0], L[1]); g.stroke();
  };
  if (face === "calm" && o.outfit === "empress") mouth(36, 0.05, 0.5, 0);
  else if (face === "calm") brush(g, [[cx - 34, my + 4], [cx, my + 12], [cx + 36, my + 2]], 6);
  else if (face === "smug") mouth(52, 0.15, 0.6, -0.5);
  else if (face === "smirk") mouth(58, 0.12, 0.5, -0.9);
  else if (face === "sly") mouth(54, 0.08, 0.55, -1.0);
  else if (face === "queasy") { // wavy pressed lips, puffed cheeks, sweat
    brush(g, [[cx - 46, my + 10], [cx - 26, my - 2], [cx - 8, my + 12], [cx + 10, my - 2], [cx + 28, my + 12], [cx + 46, my]], 6);
    g.fillStyle = "rgba(90,160,60,0.5)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 92, cy + 50, 30, 22, 0, 0, 7); g.fill(); }
  }
  else if (face === "grin" || face === "yum") mouth(76, 0.75, 0.9, 0, true);
  else if (face === "shock") { g.fillStyle = "#1f1a2c"; g.beginPath(); g.ellipse(cx, my + 16, 26, 36, 0, 0, 7); g.fill(); brush(g, headPts(cx, my + 16, 26, 36, 30), 4, true); }
  else if (face === "chew") { brush(g, [[cx - 30, my + 8], [cx - 10, my], [cx + 10, my + 10], [cx + 32, my + 2]], 6); g.fillStyle = "rgba(240,138,138,0.45)"; g.beginPath(); g.ellipse(cx + 96, my - 14, 30, 22, 0, 0, 7); g.fill(); brush(g, [[cx + 86, my - 40], [cx + 120, my - 20], [cx + 110, my + 10]], 4); }
  else if (face === "angry") mouth(60, 0.3, -0.4);
  else if (face === "sick") { mouth(50, 0.5, -0.5, 0.3, true); }
  if (o.moustache) { // handlebar moustache over the mouth
    g.fillStyle = INK; g.beginPath(); g.moveTo(cx, my - 26);
    g.bezierCurveTo(cx - 40, my - 44, cx - 70, my - 10, cx - 92, my - 30); g.bezierCurveTo(cx - 74, my - 4, cx - 34, my - 6, cx, my - 14);
    g.bezierCurveTo(cx + 34, my - 6, cx + 74, my - 4, cx + 92, my - 30); g.bezierCurveTo(cx + 70, my - 10, cx + 40, my - 44, cx, my - 26); g.fill();
  }
  if (face === "shock" || face === "queasy") { g.fillStyle = "#a8dcf8"; g.beginPath(); g.moveTo(cx + 150, cy - 110); g.quadraticCurveTo(cx + 178, cy - 52, cx + 150, cy - 44); g.quadraticCurveTo(cx + 122, cy - 52, cx + 150, cy - 110); g.fill(); brush(g, [[cx + 150, cy - 110], [cx + 176, cy - 56], [cx + 150, cy - 44], [cx + 124, cy - 56], [cx + 150, cy - 110]], 3, true); }
  // the fixed glossy shine (top-left)
  g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(cx - 80, cy - 100, 30, 13, -0.6, 0, 7); g.fill();
  return c;
}

// clothes drawn around the bean: x = angle (front = x 0 / 1024 after the offset), y = top..bottom
function drawClothes(o: BeanOpts): HTMLCanvasElement {
  const [c, g] = canvas(1024, 512);
  const F = 512; // front centre on the canvas (texture offset 0.5 brings it to the front)
  g.fillStyle = o.tunic; g.fillRect(0, 0, 1024, 512);
  // painted variation, never flat
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},0.04)`; g.fillRect((i * 97) % 1024, (i * 53) % 512, 110, 50); }
  const stroke = (w = 7) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  if (o.outfit === "taster") {
    // tunic with two vertical red stripes (clavi), leather belt with a bronze buckle, white napkin tucked at the neck
    g.fillStyle = o.accent; for (const sx of [-1, 1]) g.fillRect(F + sx * 70 - 14, 0, 28, 512);
    g.fillStyle = "#6b3f22"; g.fillRect(0, 318, 1024, 38); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 350, 1024, 6);
    g.fillStyle = "#e0b04a"; g.fillRect(F - 26, 312, 52, 50); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(F - 26, 312, 52, 50); g.fillStyle = "#6b3f22"; g.fillRect(F - 12, 325, 24, 24);
    // white napkin tucked in at the neck (his job), a big triangle on the chest
    g.fillStyle = "#fbf8f0"; g.beginPath(); g.moveTo(F - 150, 110); g.lineTo(F + 150, 110); g.lineTo(F + 10, 300); g.closePath(); g.fill(); stroke(6);
    brush(g, [[F - 50, 140], [F - 8, 250]], 3.5); brush(g, [[F + 52, 138], [F + 12, 240]], 3.5);
    g.fillStyle = "#d84a3a"; g.beginPath(); g.arc(F + 30, 180, 10, 0, 7); g.fill(); g.beginPath(); g.arc(F - 30, 160, 7, 0, 7); g.fill(); // food stains
    g.fillStyle = "#f4ebd8"; for (let x = 0; x < 1024; x += 150) { g.beginPath(); g.ellipse(x + 40, 470, 9, 9, 0, 0, 7); g.fill(); } // hem stitch dots
    g.fillStyle = INK; g.fillRect(0, 490, 1024, 22 * 0 + 10);
  }
  if (o.outfit === "emperor" || o.outfit === "senator") {
    // purple toga draped from the left shoulder across the body, gold border, gold brooch, white undertunic at the neck
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(F - 90, 60); g.lineTo(F + 90, 60); g.lineTo(F, 170); g.closePath(); g.fill(); stroke(5);
    g.fillStyle = o.accent; g.beginPath(); g.moveTo(F - 230, 90); g.lineTo(F - 180, 60); g.lineTo(F + 260, 420); g.lineTo(F + 220, 460); g.closePath(); g.fill(); stroke(5);
    g.fillStyle = "rgba(0,0,0,0.18)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(F - 260 + k * 30, 120 + k * 20); g.quadraticCurveTo(F - 80 + k * 40, 300, F + 120 + k * 40, 512); g.lineWidth = 10; g.strokeStyle = "rgba(0,0,0,0.16)"; g.stroke(); }
    g.fillStyle = "#e9c24a"; g.beginPath(); g.arc(F - 190, 100, 28, 0, 7); g.fill(); stroke(5); g.fillStyle = "#c8262a"; g.beginPath(); g.arc(F - 190, 100, 11, 0, 7); g.fill();
    g.fillStyle = "#e9c24a"; g.fillRect(0, 476, 1024, 24); g.fillStyle = INK; g.fillRect(0, 474, 1024, 4);
  }
  if (o.outfit === "guard") {
    // red tunic, segmented steel armour bands over the chest, leather strips at the waist
    // steel shoulders up top, segmented armour bands across the middle, belt and leather strips below
    g.fillStyle = "#c9d0d8"; g.fillRect(0, 0, 1024, 150);
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#d4dae2" : "#9aa3ae"; g.fillRect(0, 150 + k * 40, 1024, 36); g.fillStyle = INK; g.fillRect(0, 186 + k * 40, 1024, 5); }
    g.fillStyle = "#e0b04a"; for (let x = F - 300; x < F + 320; x += 75) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, 168 + k * 40, 7, 0, 7); g.fill(); }
    g.fillStyle = "#6b3f22"; g.fillRect(0, 312, 1024, 28); g.fillStyle = "#e0b04a"; g.fillRect(F - 22, 308, 44, 36);
    for (let x = 0; x < 1024; x += 46) { g.fillStyle = "#7a4a28"; g.fillRect(x + 4, 340, 34, 100); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x + 4, 340, 34, 100); g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(x + 21, 425, 5, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(F - 150, 40, 30, 200);
  }
  if (o.outfit === "doctor") {
    // white tunic, blue sash across, leather satchel strap, little bronze pendant
    g.fillStyle = o.accent; g.beginPath(); g.moveTo(F + 220, 60); g.lineTo(F + 260, 100); g.lineTo(F - 200, 440); g.lineTo(F - 240, 400); g.closePath(); g.fill(); stroke(5);
    g.fillStyle = "#6b3f22"; g.beginPath(); g.moveTo(F - 220, 60); g.lineTo(F - 190, 60); g.lineTo(F + 240, 400); g.lineTo(F + 210, 420); g.closePath(); g.fill(); stroke(4);
    g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(F, 150, 18, 0, 7); g.fill(); stroke(4);
  }
  if (o.outfit === "empress") {
    // long stola with a gold neckline and hem band, a palla (shawl) over the left shoulder, a jewelled necklace
    g.fillStyle = "#f0c84a"; g.beginPath(); g.ellipse(F, 40, 170, 70, 0, 0, Math.PI); g.fill(); stroke(5);
    g.fillStyle = o.tunic; g.beginPath(); g.ellipse(F, 30, 140, 50, 0, 0, Math.PI); g.fill();
    g.fillStyle = "#e9c24a"; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(F + k * 34, 92 - Math.abs(k) * 6, 10, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = "#c8203a"; g.beginPath(); g.arc(F, 98, 13, 0, 7); g.fill(); stroke(3);
    g.fillStyle = o.accent; g.beginPath(); g.moveTo(F - 280, 60); g.lineTo(F - 120, 50); g.quadraticCurveTo(F - 40, 260, F + 240, 512); g.lineTo(F - 60, 512); g.quadraticCurveTo(F - 220, 300, F - 280, 60); g.closePath(); g.fill(); stroke(5);
    g.strokeStyle = "rgba(0,0,0,0.16)"; g.lineWidth = 9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(F - 230 + k * 30, 90); g.quadraticCurveTo(F - 120 + k * 40, 300, F + k * 50, 512); g.stroke(); }
    g.fillStyle = "#f0c84a"; g.fillRect(0, 462, 1024, 30); g.fillStyle = INK; g.fillRect(0, 460, 1024, 4); g.fillRect(0, 490, 1024, 4);
  }
  // shine stripe on the cloth and ink rims
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(F - 130, 30, 22, 200);
  return c;
}

export class Bean {
  group = new THREE.Group();
  private card = new THREE.Group();
  private head: THREE.Mesh;
  private body: THREE.Mesh;
  private legs: THREE.Group[] = [];
  private arms: { pivot: THREE.Group; elbow: THREE.Group; hand: THREE.Mesh }[] = [];
  private faces: Partial<Record<BFace, THREE.Texture>> = {};
  readonly H: number;
  readonly shoulderY = 0.66;    // shoulder height (fraction of H), used by the acting code
  hand: THREE.Group[] = [];

  constructor(public o: BeanOpts) {
    const H = (this.H = o.height ?? 1.6), Wd = o.wide ?? 1;
    const faceList: BFace[] = ["calm", "shock", "grin", "angry", "chew", "smug", "sick", "yum", "smirk", "sly", "queasy"];
    for (const f of faceList) { const t = new THREE.CanvasTexture(drawHead(f, o)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.faces[f] = t; }
    // head card: canvas 512 = headS; head oval centre at canvas (250,300)
    const headS = H * 0.5;
    const hm = new THREE.MeshLambertMaterial({ map: this.faces.calm!, emissiveMap: this.faces.calm!, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.5, alphaTest: 0.5, side: THREE.DoubleSide });
    this.head = new THREE.Mesh(new THREE.PlaneGeometry(headS, headS), hm);
    this.head.customDepthMaterial = new THREE.MeshDepthMaterial({ map: this.faces.calm!, alphaTest: 0.5, depthPacking: THREE.RGBADepthPacking });
    this.head.castShadow = true; this.head.receiveShadow = true;
    this.head.position.set(0.0, 0, 0.05);
    this.headY = H * 0.845 + headS * (44 / 512);
    // bean body: flattened capsule, clothes wrapped around it, thick ink outline (inverted hull, offset to the bottom-right)
    const r = H * 0.088 * Wd, bodyTop = 0.71, bodyBot = 0.37, len = Math.max(0.01, H * (bodyTop - bodyBot) - 2 * r);
    const tex = new THREE.CanvasTexture(drawClothes(o)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.offset.x = 0.5;
    this.body = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 40), new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.18 }));
    this.body.scale.z = 0.62; this.body.position.y = H * (bodyTop + bodyBot) / 2; this.body.castShadow = true; this.body.receiveShadow = true;
    const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    const hullB = new THREE.Mesh(this.body.geometry, ink); hullB.scale.set(1.07, 1.035, 1.07); hullB.position.set(r * 0.05, -r * 0.03, 0); this.body.add(hullB);
    if (o.outfit === "empress") { // the stola flares down to the ankles
      const sk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.32, H * 0.3, 40, 1, true), new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.18, side: THREE.DoubleSide }));
      sk.scale.z = 0.66; sk.position.y = H * 0.24; sk.castShadow = true;
      const skH = new THREE.Mesh(sk.geometry, ink); skH.scale.set(1.06, 1.0, 1.06); sk.add(skH);
      this.card.add(sk);
    }
    // long thin ink legs with small pointed feet
    const legM = new THREE.MeshLambertMaterial({ color: INK });
    const legR = H * 0.0095, hipY = H * 0.42;
    for (const sx of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(sx * r * 0.42, hipY, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(legR, legR * 0.9, hipY, 8), legM); leg.position.y = -hipY / 2; leg.castShadow = true;
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 1.3, H * 0.035, 4, 8), legM); foot.rotation.z = Math.PI / 2; foot.rotation.y = sx * 0.5;
      foot.position.set(sx * H * 0.012, -hipY + legR, H * 0.012); foot.castShadow = true;
      hip.add(leg, foot); this.card.add(hip); this.legs.push(hip);
    }
    // stick arms with dot hands (L1 0.15 H, L2 0.14 H)
    const armR = H * 0.0095;
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * r * 0.92, H * this.shoulderY, 0.04);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(armR, armR, H * 0.15, 8), legM); up.position.y = -H * 0.075;
      const elbow = new THREE.Group(); elbow.position.y = -H * 0.15;
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(armR, armR, H * 0.14, 8), legM); lo.position.y = -H * 0.07;
      const ej = new THREE.Mesh(new THREE.SphereGeometry(armR, 8, 6), legM);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(H * 0.024, 14, 10), legM); hand.position.y = -H * 0.14;
      const hg = new THREE.Group(); hg.position.copy(hand.position);
      for (const m of [up, lo, hand]) m.castShadow = true;
      elbow.add(lo, ej, hand, hg); pivot.add(up, elbow); this.card.add(pivot);
      this.arms.push({ pivot, elbow, hand }); this.hand.push(hg);
    }
    this.card.add(this.body, this.head);
    this.group.add(this.card);
  }
  private headY: number;

  get handMeshes() { return this.arms.map((a) => a.hand); }
  get halfWidth() { return this.H * 0.088 * (this.o.wide ?? 1); }

  setFace(f: BFace) {
    const m = this.head.material as THREE.MeshLambertMaterial, t = this.faces[f]!;
    if (m.map !== t) { m.map = t; m.emissiveMap = t; (this.head.customDepthMaterial as THREE.MeshDepthMaterial).map = t; }
  }

  update(camera: THREE.Camera, p: Pose & { legs?: [number, number] } = {}) {
    const wp = this.group.getWorldPosition(new THREE.Vector3());
    const cp = camera.getWorldPosition(new THREE.Vector3());
    this.group.rotation.y = Math.atan2(cp.x - wp.x, cp.z - wp.z);
    const yaw = p.yaw ?? 0;
    this.body.scale.x = 0.7 + 0.3 * Math.abs(Math.cos(yaw));
    this.card.rotation.x = p.lean ?? 0;
    this.card.rotation.z = p.roll ?? 0;
    this.card.scale.set(p.sx ?? 1, p.sy ?? 1, 1);
    this.head.rotation.z = p.headTilt ?? 0;
    this.head.position.y = this.headY - this.H * 0.1 * (p.headDrop ?? 0);
    const A = [p.armL ?? [-0.12, -0.08], p.armR ?? [0.12, 0.08]];
    this.arms.forEach((a, i) => { a.pivot.rotation.z = A[i][0]; a.elbow.rotation.z = A[i][1]; });
    const L = p.legs ?? [0, 0];
    this.legs.forEach((l, i) => { l.rotation.z = L[i]; });
  }
}
