// shared helpers for vol3 street poster
function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const R = rng(2077);
export const rr = (a, b) => a + R() * (b - a);
export const pick = a => a[Math.floor(R() * a.length)];
export const st = s => { const e = document.getElementById('st'); if (e) e.textContent = s; };
export const tick = () => new Promise(r => setTimeout(r, 0));
export function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); a *= 0.5; f *= 2.03; } return s / 0.9375; }
export function boxBlur(src, w, h, r, passes) {
  let a = src;
  for (let p = 0; p < passes; p++) {
    const b = new Float32Array(w * h), c = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { c[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    a = c;
  }
  return a;
}
export function vblur(src, w, h, r, passes) {
  let a = src;
  for (let p = 0; p < passes; p++) {
    const c = new Float32Array(w * h), n = 2 * r + 1;
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { c[y * w + x] = s / n; s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; } }
    a = c;
  }
  return a;
}
export function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
export function mixc(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export function mkc(w, h) { const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w)); c.height = Math.max(4, Math.round(h)); return [c, c.getContext('2d')]; }

// ---- lettering on canvases ----
const VCH = ch => ch === 'ー' ? '｜' : ch;
export function gtext(x, txt, px, py, size, family, col, o = {}) {
  const { neon = true, align = 'center', core = 0.72, weight = '400', dim = false } = o;
  x.save(); x.font = `${weight} ${size}px "${family}"`; x.textAlign = align; x.textBaseline = 'middle';
  if (dim) { x.fillStyle = 'rgba(80,62,74,0.95)'; x.fillText(txt, px, py); x.restore(); return; }
  if (neon) {
    x.shadowColor = col; x.fillStyle = col; x.shadowBlur = size * 0.4; x.fillText(txt, px, py);
    x.shadowBlur = size * 0.12; x.fillText(txt, px, py); x.shadowBlur = 0;
    x.fillStyle = `rgba(255,250,246,${core})`; x.fillText(txt, px, py);
    x.strokeStyle = col; x.lineWidth = Math.max(1, size * 0.055); x.lineJoin = 'round'; x.strokeText(txt, px, py);
  } else { x.fillStyle = col; x.fillText(txt, px, py); }
  x.restore();
}
export function vtext(x, txt, cx, y0, y1, family, col, o = {}) {
  const ch = [...txt].map(VCH), n = ch.length, step = (y1 - y0) / n, size = Math.min(o.max ?? 1e9, step * 0.9);
  ch.forEach((c, i) => gtext(x, c, cx, y0 + step * (i + 0.5), size, family, col, { ...o, dim: o.broken === i }));
}
export function grime(x, w, h, a = 0.3) {
  for (let i = 0; i < 18; i++) {
    const gx = rr(0, w), gy = rr(-h * 0.1, h * 0.6), gw = rr(1, Math.max(2, w * 0.025)), gh = rr(h * 0.1, h * 0.8);
    const gr = x.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, `rgba(30,24,20,${rr(0.05, a)})`); gr.addColorStop(1, 'rgba(30,24,20,0)');
    x.fillStyle = gr; x.fillRect(gx, gy, gw, gh);
  }
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(30,24,20,${rr(0.03, a * 0.4)})`; x.beginPath(); x.ellipse(rr(0, w), rr(0, h), rr(w * 0.05, w * 0.3), rr(h * 0.02, h * 0.1), 0, 0, 7); x.fill(); }
}
export function neonPlate(x, w, h, bg, border) {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); grime(x, w, h, 0.4);
  if (border) { x.save(); x.strokeStyle = border; x.shadowColor = border; x.shadowBlur = Math.min(w, h) * 0.08; x.lineWidth = Math.max(2, Math.min(w, h) * 0.03); const m = Math.min(w, h) * 0.07; x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.restore(); }
}
export function boxPlate(x, w, h, bg, edge = '#2a2a30') {
  const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, bg); gr.addColorStop(1, mixc(bg, '#000000', 0.14)); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  grime(x, w, h, 0.22); x.strokeStyle = edge; x.lineWidth = Math.max(3, Math.min(w, h) * 0.04); x.strokeRect(0, 0, w, h);
}
