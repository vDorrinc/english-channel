/**
 * Canvas textures for Video 04 props (paper, screens, boards). All fictional, no real brands.
 * Static textures are cached by key. Dynamic ones (DynTex) redraw only when their state key changes.
 */
import * as THREE from "three";
import { rng } from "../../lib/util/random";

const cache = new Map<string, THREE.CanvasTexture>();
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTex(key: string, w: number, h: number, draw: Draw) {
  if (cache.has(key)) return cache.get(key)!;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t); return t;
}

export class DynTex {
  canvas = document.createElement("canvas"); tex: THREE.CanvasTexture; private key = "";
  constructor(w: number, h: number) { this.canvas.width = w; this.canvas.height = h; this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
  draw(key: string, fn: Draw) { if (key === this.key) return; this.key = key; const g = this.canvas.getContext("2d")!; g.clearRect(0, 0, this.canvas.width, this.canvas.height); fn(g, this.canvas.width, this.canvas.height); this.tex.needsUpdate = true; }
}

const PAPER = "#F4EEDF", INK = "#24242c", RED = "#C8352B", AMBER = "#E8B04A";
export const paper = (g: CanvasRenderingContext2D, w: number, h: number, lined = false) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  if (lined) { g.strokeStyle = "rgba(90,130,190,0.35)"; g.lineWidth = 2; for (let y = h * 0.12; y < h; y += h * 0.055) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = "rgba(200,80,80,0.45)"; g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.1, h); g.stroke(); }
};
const fakeLines = (g: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap: number, seed: number, color = "rgba(40,40,50,0.55)") => {
  const r = rng(seed); g.fillStyle = color;
  for (let i = 0; i < n; i++) { const lw = w * (0.55 + r() * 0.45); g.fillRect(x, y + i * gap, lw, gap * 0.32); }
};

// ------------------------------------------------------------------ bedroom
export const clockTex = (txt: string) => canvasTex("clock" + txt, 256, 128, (g, w, h) => {
  g.fillStyle = "#0b0b10"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ff3b30"; g.shadowColor = "#ff3b30"; g.shadowBlur = 18; g.font = "700 78px Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4);
  g.font = "700 18px Consolas, monospace"; g.fillText(txt.startsWith("12") || txt.startsWith("11") ? (txt === "11:59" ? "PM" : "AM") : "", w - 30, 22);
});
export const spiralTex = () => canvasTex("spiral", 256, 256, (g, w, h) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#FFB44A"; g.lineWidth = 9; g.lineCap = "round"; g.shadowColor = "#FF9A2A"; g.shadowBlur = 16; g.beginPath();
  for (let a = 0; a < Math.PI * 7; a += 0.05) { const r = 6 + a * 5.2; const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
});
export const quizTex = () => canvasTex("quiz", 512, 660, (g, w, h) => {
  paper(g, w, h, true);
  g.fillStyle = INK; g.font = "800 34px Nunito, sans-serif"; g.fillText("CALCULUS · QUIZ 3", 66, 58);
  g.font = "600 22px Nunito, sans-serif"; g.fillText("Name: Max Hale", 66, 96);
  fakeLines(g, 66, 150, 360, 12, 38, 5, "rgba(40,40,60,0.45)");
  g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.arc(400, 120, 70, 0, Math.PI * 2); g.stroke();
  g.fillStyle = RED; g.font = "900 120px Nunito, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("C", 400, 128);
  g.font = "800 26px Nunito, sans-serif"; g.save(); g.translate(260, 610); g.rotate(-0.05); g.fillText("see me after class", 0, 0); g.restore();
});
export const bookTex = (i: number) => canvasTex("book" + i, 128, 256, (g, w, h) => {
  const cols = ["#7a3b3b", "#2f5d7a", "#5a7a3a", "#7a5a2a", "#4a3a6a", "#2a6a6a", "#8a6a3a", "#3a4a7a"];
  g.fillStyle = cols[i % cols.length]; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 26, w, 10); g.fillRect(0, h - 40, w, 8);
  g.fillStyle = "#F6F1E7"; g.font = "800 18px Nunito"; g.textAlign = "center"; g.fillText(["PHYSICS", "HISTORY", "BIOLOGY", "POEMS", "CHEMISTRY", "ATLAS", "LAW", "MATH"][i % 8], w / 2, h / 2);
});
export const manualTex = () => canvasTex("manual", 256, 340, (g, w, h) => {
  g.fillStyle = "#e9e6de"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a6ea5"; g.fillRect(0, 0, w, 70);
  g.fillStyle = "#fff"; g.font = "900 26px Nunito"; g.fillText("MICROWAVE", 18, 34); g.font = "800 18px Nunito"; g.fillText("OWNER'S MANUAL", 18, 58);
  g.strokeStyle = "#555"; g.lineWidth = 4; g.strokeRect(60, 120, 136, 90); g.strokeRect(70, 130, 90, 70); fakeLines(g, 24, 240, 200, 4, 22, 2);
});
export function shorthandDraw(g: CanvasRenderingContext2D, w: number, h: number, progress: number, seed: number, englishLine?: string, englishK = 0) {
  paper(g, w, h, true);
  const r = rng(seed); g.strokeStyle = "#1d2a55"; g.lineWidth = 3.2; g.lineCap = "round"; g.lineJoin = "round";
  const rows = 15, perRow = 9, total = rows * perRow, n = Math.floor(total * progress);
  let k = 0;
  for (let row = 0; row < rows; row++) for (let c = 0; c < perRow; c++, k++) {
    if (k >= n) break;
    if (englishLine && row >= 7 && row <= 8) continue;
    const x0 = w * 0.13 + c * (w * 0.092), y0 = h * 0.12 + row * h * 0.055 + h * 0.035;
    g.beginPath(); g.moveTo(x0, y0);
    const loops = 1 + Math.floor(r() * 3);
    for (let j = 0; j <= 24 * loops; j++) { const a = (j / 24) * Math.PI * 2; const rr = 6 + r() * 2; g.lineTo(x0 + j * (w * 0.07) / (24 * loops) + Math.cos(a) * rr * 0.6, y0 - Math.abs(Math.sin(a)) * rr * (0.8 + (j % 7) / 9)); }
    if (r() > 0.6) { g.moveTo(x0 + 4, y0 - 16); g.lineTo(x0 + 14, y0 - 22); }
    g.stroke();
  }
  if (englishLine && englishK > 0) {
    g.save(); g.globalAlpha = englishK; g.fillStyle = "#1d2a55"; g.font = "900 64px 'Segoe Print', 'Comic Sans MS', cursive"; g.textAlign = "center";
    g.translate(w / 2, h * 0.12 + 7.9 * h * 0.055); g.rotate(-0.035); g.fillText(englishLine, 0, 0); g.restore();
  }
}
export const phoneTex = (msg: string, k: number, time = "12:01", date = "Thursday, December 4") => (g: CanvasRenderingContext2D, w: number, h: number) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1b2a4e"); gr.addColorStop(1, "#0d1428"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#F6F1E7"; g.font = "800 64px Nunito"; g.textAlign = "center"; g.fillText(time, w / 2, 120); g.font = "700 22px Nunito"; g.fillText(date, w / 2, 160);
  if (k > 0) {
    g.globalAlpha = Math.min(1, k * 2); g.fillStyle = "rgba(246,241,231,0.92)"; const y = 220; g.beginPath(); (g as CanvasRenderingContext2D & { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(24, y, w - 48, 150, 22); g.fill();
    g.fillStyle = "#1F2F5E"; g.textAlign = "left"; g.font = "900 22px Nunito"; g.fillText("Unknown number", 44, y + 38);
    g.fillStyle = "#24242c"; g.font = "700 26px Nunito"; wrap(g, msg, 44, y + 76, w - 88, 32);
  }
};
function wrap(g: CanvasRenderingContext2D, s: string, x: number, y: number, mw: number, lh: number) {
  const ws = s.split(" "); let line = ""; ws.forEach((wd) => { const tl = line ? line + " " + wd : wd; if (g.measureText(tl).width > mw) { g.fillText(line, x, y); y += lh; line = wd; } else line = tl; }); g.fillText(line, x, y);
}

// ------------------------------------------------------------------ kitchen / loan
export const envelopeTex = () => canvasTex("envelope", 512, 300, (g, w, h) => {
  g.fillStyle = "#efe6d2"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
  g.save(); g.translate(w * 0.5, h * 0.66); g.rotate(-0.08); g.strokeStyle = RED; g.lineWidth = 7; g.strokeRect(-170, -40, 340, 80);
  g.fillStyle = RED; g.font = "900 50px Nunito"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FINAL NOTICE", 0, 3); g.restore();
  g.fillStyle = "rgba(40,40,50,0.5)"; g.fillRect(40, 40, 150, 12); g.fillRect(40, 60, 110, 10);
});
export const loanPageTex = (page: number, dup: boolean) => canvasTex("loan" + page + dup, 512, 660, (g, w, h) => {
  paper(g, w, h); g.fillStyle = INK; g.font = "900 24px Nunito"; g.fillText("HOME LOAN AGREEMENT", 40, 54); g.font = "700 18px Nunito"; g.fillText(`Page ${page} of 46`, w - 150, 54);
  g.fillStyle = "rgba(40,40,50,0.25)"; g.fillRect(40, 70, w - 80, 3);
  if (!dup) { fakeLines(g, 40, 100, w - 80, 20, 26, page * 7); return; }
  fakeLines(g, 40, 100, w - 80, 6, 26, 31);
  g.fillStyle = INK; g.font = "800 22px Consolas, monospace";
  const rows = [["Monthly payment", "$1,180.00"], ["Escrow", "$312.00"], ["LATE FEE", "$2,400.00"], ["LATE FEE", "$2,400.00"], ["Interest", "$498.20"]];
  rows.forEach(([a, b], i) => { const y = 290 + i * 40; g.fillText(a, 50, y); g.textAlign = "right"; g.fillText(b, w - 50, y); g.textAlign = "left"; });
  fakeLines(g, 40, 520, w - 80, 4, 26, 99);
});
export const correctedTex = () => canvasTex("corrected", 512, 660, (g, w, h) => {
  paper(g, w, h); g.fillStyle = INK; g.font = "900 24px Nunito"; g.fillText("ACCOUNT NOTICE", 40, 54); fakeLines(g, 40, 100, w - 80, 7, 26, 12);
  g.save(); g.translate(w / 2, 400); g.rotate(-0.12); g.strokeStyle = "#2f8a4a"; g.lineWidth = 9; g.strokeRect(-200, -55, 400, 110);
  g.fillStyle = "#2f8a4a"; g.font = "900 44px Nunito"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ACCOUNT", 0, -18); g.fillText("CORRECTED", 0, 28); g.restore();
  fakeLines(g, 40, 500, w - 80, 4, 26, 13);
});

// ------------------------------------------------------------------ lecture
export function boardDraw(g: CanvasRenderingContext2D, w: number, h: number, sol: number) {
  g.fillStyle = "#f4f6f4"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#2f4a8a"; g.lineWidth = 4; g.font = "700 40px 'Segoe Print', 'Comic Sans MS', cursive"; g.fillStyle = "#2f4a8a";
  ["d/dx [x² sin x]", "= 2x sin x + x² cos x", "∫₀¹ x eˣ dx = 1", "lim (1+1/n)ⁿ = e"].forEach((l, i) => g.fillText(l, 60, 100 + i * 70));
  // the taped corner
  const bx = w * 0.62, by = 40, bw = w * 0.34, bh = h * 0.8;
  g.strokeStyle = "#d9b04a"; g.lineWidth = 16; g.setLineDash([40, 10]); g.strokeRect(bx, by, bw, bh); g.setLineDash([]);
  g.fillStyle = "#b03a2e"; g.font = "900 34px Nunito"; g.fillText("BONUS · UNSOLVED SINCE 1994", bx + 24, by + 56);
  g.fillStyle = "#1d1d24"; g.font = "700 38px 'Segoe Print', 'Comic Sans MS', cursive";
  ["Find every f such that", "f(f(x)) = x² − 2", "for all real x  ?"].forEach((l, i) => g.fillText(l, bx + 30, by + 130 + i * 56));
  // cobweb in the corner
  g.strokeStyle = "rgba(120,120,120,0.6)"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(bx + bw, by); g.lineTo(bx + bw - 120 * Math.cos(i / 5 * Math.PI / 2), by + 120 * Math.sin(i / 5 * Math.PI / 2)); g.stroke(); }
  for (let r = 30; r < 120; r += 28) { g.beginPath(); g.arc(bx + bw, by, r, Math.PI / 2, Math.PI); g.stroke(); }
  // MAX's solution (fictional, written progressively)
  if (sol > 0) {
    const lines = ["Let g = f∘f ...", "fixed pts of x²−2: x=2, x=−1", "f permutes {2, −1} → contradiction", "∴ no such f exists.   ∎"];
    g.fillStyle = "#c0392b"; g.font = "700 34px 'Segoe Print', 'Comic Sans MS', cursive";
    const chars = Math.floor(lines.join("").length * sol); let used = 0;
    lines.forEach((l, i) => { const take = Math.max(0, Math.min(l.length, chars - used)); used += l.length; if (take) g.fillText(l.slice(0, take), bx + 30, by + 330 + i * 54); });
  }
}

// ------------------------------------------------------------------ park / cafe
export const signTex = () => canvasTex("sign", 512, 300, (g, w, h) => {
  g.fillStyle = "#c79a62"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 38, w, 3);
  g.fillStyle = "#1d1d24"; g.font = "900 70px 'Segoe Print', 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("BEAT ME", w / 2, 120); g.fillStyle = "#2f7a3a"; g.fillText("WIN $20", w / 2, 220);
});
export function chessDraw(g: CanvasRenderingContext2D, w: number, h: number, move: number) {
  const s = w / 8;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#6b4a35" : "#e9d6b4"; g.fillRect(i * s, j * s, s, s); }
  const r = rng(7 + move * 13);
  const white = ["♔", "♕", "♖", "♗", "♘", "♙", "♙", "♙", "♙"], black = ["♚", "♛", "♜", "♝", "♞", "♟", "♟", "♟"];
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = `${s * 0.8}px 'Segoe UI Symbol', serif`;
  const used = new Set<number>();
  const put = (gl: string, col: string) => { let c; do c = Math.floor(r() * 64); while (used.has(c)); used.add(c); g.fillStyle = col; g.strokeStyle = col === "#fff" ? "#222" : "#ddd"; g.lineWidth = 2; g.strokeText(gl, (c % 8 + 0.5) * s, (Math.floor(c / 8) + 0.55) * s); g.fillText(gl, (c % 8 + 0.5) * s, (Math.floor(c / 8) + 0.55) * s); };
  white.slice(0, 9 - Math.floor(move / 4)).forEach((p) => put(p, "#fff"));
  black.slice(0, Math.max(2, 8 - Math.floor(move / 1.6))).forEach((p) => put(p, "#111"));
  if (move >= 11) { g.fillStyle = "rgba(232,176,74,0.35)"; g.fillRect(0, 0, w, h); }
}
export const menuTex = () => canvasTex("menu", 512, 256, (g, w, h) => {
  g.fillStyle = "#24302a"; g.fillRect(0, 0, w, h); g.fillStyle = "#F6F1E7"; g.font = "900 34px Nunito"; g.fillText("MENU", 30, 48);
  g.font = "700 24px Nunito"; [["Coffee", "3"], ["Oat latte", "5"], ["Tea", "2"], ["Muffin", "3"], ["Bagel", "4"]].forEach(([a, b], i) => { g.fillText(a, 30, 90 + i * 34); g.fillText(b, w - 60, 90 + i * 34); });
});
export const bubbleTex = (txt: string) => canvasTex("bub" + txt, 512, 200, (g, w, h) => {
  g.fillStyle = "#F6F1E7"; g.strokeStyle = "#1F2F5E"; g.lineWidth = 8;
  const rr = g as CanvasRenderingContext2D & { roundRect: (x: number, y: number, w: number, h: number, r: number) => void };
  g.beginPath(); rr.roundRect(10, 10, w - 20, h - 60, 40); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w / 2 - 25, h - 52); g.lineTo(w / 2, h - 10); g.lineTo(w / 2 + 25, h - 52); g.fill(); g.stroke();
  g.fillStyle = "#1F2F5E"; g.font = "900 46px Nunito"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, (h - 50) / 2 + 6);
});

// ------------------------------------------------------------------ garage / dad
export const boxLabelTex = () => canvasTex("danny", 256, 96, (g, w, h) => {
  g.fillStyle = "#d8cfa8"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d1d24"; g.font = "900 58px 'Segoe Print', 'Comic Sans MS', cursive"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DANNY", w / 2, h / 2 + 4);
});
export function spiralPageDraw(g: CanvasRenderingContext2D, w: number, h: number, seed: number, decode: number, msg: string, msgK: number) {
  g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, w, h);
  const r = rng(seed); const cols = 4, rows = 5;
  for (let i = 0; i < cols * rows; i++) {
    const cx = (i % cols + 0.5) * (w / cols), cy = (Math.floor(i / cols) + 0.5) * (h / rows) + 10, turns = 1 + Math.floor(r() * 7);
    const lit = decode > i / (cols * rows);
    g.strokeStyle = lit ? "#E8B04A" : "#4a3020"; g.lineWidth = 4; g.lineCap = "round"; g.shadowColor = lit ? "#FFB44A" : "transparent"; g.shadowBlur = lit ? 14 : 0;
    g.beginPath(); for (let a = 0; a < turns * Math.PI * 2; a += 0.12) { const rr = 3 + a * (34 / (turns * Math.PI * 2)) * 1.0; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.shadowBlur = 0;
    if (lit && msgK <= 0) { g.fillStyle = "#1F2F5E"; g.font = "900 28px Nunito"; g.textAlign = "center"; g.fillText(String(turns), cx, cy - 46); g.fillStyle = "#b0402e"; g.fillText(String.fromCharCode(64 + ((turns * 3 + i) % 26) + 1), cx + 28, cy + 50); }
  }
  if (msgK > 0) {
    g.fillStyle = `rgba(233,220,192,${Math.min(0.92, msgK * 1.5)})`; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1F2F5E"; g.font = "900 34px Nunito"; g.textAlign = "left";
    const words = msg.split(" "), n = Math.ceil(words.length * msgK); let line = "", y = 80;
    words.slice(0, n).forEach((wd) => { const tl = line ? line + " " + wd : wd; if (g.measureText(tl).width > w - 90) { g.fillText(line, 45, y); y += 48; line = wd; } else line = tl; }); g.fillText(line, 45, y);
  }
}
export const coordsTex = () => canvasTex("coords", 512, 660, (g, w, h) => {
  g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#4a3020"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 70, 560, 22, 0, Math.PI * 1.7); g.stroke(); }
  g.fillStyle = "#b0402e"; g.font = "900 46px Consolas, monospace"; g.textAlign = "center"; g.shadowColor = "#ffb44a"; g.shadowBlur = 20;
  g.fillText("N 35°01′", w / 2, 220); g.fillText("W 115°44′", w / 2, 290); g.shadowBlur = 0;
  g.fillStyle = "#1F2F5E"; g.font = "900 40px Nunito"; g.fillText("DEC 24", w / 2, 390); g.font = "900 34px Nunito"; g.fillText("COME ALONE.", w / 2, 450);
});
