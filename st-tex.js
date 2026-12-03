import * as THREE from 'three';
import { R, rr, pick, mkc, mixc, gtext, vtext, grime, neonPlate, boxPlate } from './st-lib.js';

export function ctex(c, rep) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export function signTex(wm, hm, draw) { const k = Math.min(260, 1500 / Math.max(wm, hm)); const [c, x] = mkc(wm * k, hm * k); draw(x, c.width, c.height); return ctex(c); }

const FONTS_J = [['Dela Gothic One', '400'], ['RocknRoll One', '400'], ['Rampart One', '400'], ['Zen Old Mincho', '900'], ['Train One', '400'], ['Zen Kaku Gothic New', '900'], ['DotGothic16', '400']];
export function fillerTex(txt, col, style, w, h) {
  return signTex(w, h, (x, cw, ch) => {
    const [fam, wt] = pick(FONTS_J);
    if (style === 'box') {
      boxPlate(x, cw, ch, pick(['#f4f0e6', '#ffe36a', '#e8f4ff', '#ffffff']));
      vtext(x, txt, cw / 2, ch * 0.06, ch * 0.94, fam, mixc(col, '#000000', 0.5), { neon: false, weight: wt, max: cw * 0.66 });
    } else {
      neonPlate(x, cw, ch, '#100c16', col);
      vtext(x, txt, cw / 2, ch * 0.06, ch * 0.94, fam, col, { weight: wt, max: cw * 0.64, broken: R() < 0.25 ? Math.floor(R() * [...txt].length) : -1 });
    }
  });
}

function staticNoise(x, ex, sx, sy, sw, sh, bars) {
  const w = Math.max(2, sw | 0), h = Math.max(2, sh | 0), img = x.createImageData(w, h), d = img.data;
  const CB = [[230, 230, 230], [230, 230, 40], [40, 230, 230], [40, 230, 40], [230, 40, 230], [230, 40, 40], [40, 40, 230]];
  for (let i = 0; i < w * h; i++) { const q = i * 4; if (bars) { const c = CB[Math.floor((i % w) / w * 7)]; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; } else { const v = 70 + R() * 170; d[q] = v; d[q + 1] = v; d[q + 2] = v + 10; } d[q + 3] = 255; }
  x.putImageData(img, sx | 0, sy | 0); ex.putImageData(img, sx | 0, sy | 0);
}
function graffiti(x, gx, gy, gw, gh, kind) {
  for (let i = 0; i < 4; i++) {
    x.save(); x.strokeStyle = pick(['#e8e8e8', '#ff4060', '#40d0ff', '#ffe040', '#80ff60', '#202020']); x.lineWidth = rr(3, 6); x.globalAlpha = 0.8; x.lineCap = 'round';
    x.beginPath(); let px = gx + rr(0, gw * 0.8), py = gy + rr(gh * 0.2, gh * 0.85); x.moveTo(px, py);
    for (let j = 0; j < 5; j++) { const nx = px + rr(8, 30), ny = py + rr(-20, 20); x.quadraticCurveTo(px + rr(-15, 35), py + rr(-35, 35), nx, ny); px = nx; py = ny; }
    x.stroke(); x.restore();
  }
  if (kind === 'kaneda') { x.save(); x.translate(gx + gw * 0.5, gy + gh * 0.42); x.rotate(-0.07); gtext(x, 'KANEDA', 0, 0, Math.min(gh * 0.24, gw * 0.16), 'Rampart One', '#ff3446', { neon: false }); x.restore(); }
  if (kind === 'rabbit') {
    const s = gh * 0.42, cx = gx + gw * 0.3, cy = gy + gh * 0.55; x.save(); x.fillStyle = 'rgba(245,245,245,0.92)';
    for (const [ex_, ey, rx, ry, rot] of [[0, 0.25, 0.38, 0.3, 0], [0.32, -0.08, 0.17, 0.15, 0], [0.3, -0.42, 0.05, 0.24, -0.15], [0.4, -0.4, 0.05, 0.22, 0.2]]) { x.beginPath(); x.ellipse(cx + ex_ * s, cy + ey * s, rx * s, ry * s, rot, 0, 7); x.fill(); }
    x.restore(); gtext(x, 'FOLLOW', gx + gw * 0.68, gy + gh * 0.55, gh * 0.13, 'Yusei Magic', '#ffffff', { neon: false });
  }
  if (kind === 'wake') gtext(x, 'WAKE UP', gx + gw * 0.5, gy + gh * 0.32, gh * 0.18, 'Yusei Magic', '#7aff7a', { neon: false });
}

const LITC = ['#ffd890', '#ffe6b8', '#cfe8ff', '#ffb0d0', '#a8f0ff', '#ffcf70'];
const NAMES = ['とても良い寿司', '幸福ビール', '電脳銭湯', 'ハッピー金融', '焼肉', '中華', '漫画', '整体', '居酒屋', '新鮮市場', '元気', 'サイバー寿司', '義眼', '麻雀'];
export function randomShop() {
  const t = pick(['glass', 'shutter', 'bar', 'glass', 'noren', 'shutter']);
  return { type: t, fascia: t === 'shutter' ? (R() < 0.5 ? pick(NAMES) : null) : pick(NAMES), noren: pick(['酒', 'やきとり', 'うどん', 'すし']), graf: R() < 0.3 ? 'wake' : null };
}
function paintShop(x, ex, cw, ch, k, s) {
  const gh = 3.4 * k, y0 = ch - gh, fb = 0.6 * k;
  x.fillStyle = '#1d1b24'; x.fillRect(0, y0, cw, gh);
  const lit = (col, rx, ry, rw, rh, a = 1) => { x.fillStyle = col; x.fillRect(rx, ry, rw, rh); ex.globalAlpha = a; ex.fillStyle = col; ex.fillRect(rx, ry, rw, rh); ex.globalAlpha = 1; };
  const t = s.type;
  if (t === 'shutter') {
    x.fillStyle = '#75747c'; x.fillRect(cw * 0.04, y0 + fb, cw * 0.92, gh - fb);
    for (let yy = y0 + fb; yy < ch; yy += 6) { x.fillStyle = 'rgba(25,24,32,0.3)'; x.fillRect(cw * 0.04, yy, cw * 0.92, 2); }
    if (R() < 0.5) lit(pick(['#ffd8a0', '#bfe8ff']), cw * 0.04, ch - 0.32 * k, cw * 0.92, 0.32 * k, 0.8);
    graffiti(x, cw * 0.04, y0 + fb, cw * 0.92, gh - fb, s.graf);
  } else if (t === 'glass' || t === 'conbini') {
    const col = t === 'conbini' ? '#f2f6ff' : pick(['#ffd9a8', '#ffe8c8', '#c8e8ff', '#ffc8d8']);
    lit(col, cw * 0.04, y0 + fb, cw * 0.92, gh - fb - 0.12 * k, 0.5);
    for (let sh = 0; sh < 4; sh++) {
      const sy = y0 + fb + (gh - fb) * (0.28 + sh * 0.17); x.fillStyle = 'rgba(70,60,70,0.55)'; x.fillRect(cw * 0.06, sy, cw * 0.88, 4);
      for (let px = cw * 0.06; px < cw * 0.94; px += 9) { x.fillStyle = pick(['#d04040', '#4090d0', '#e0b040', '#50b060', '#a060c0', '#f0f0f0']); x.globalAlpha = 0.6; const hh = rr(10, 24); x.fillRect(px, sy - hh, 7, hh); }
      x.globalAlpha = 1;
    }
    for (let p = 0; p < 2; p++) if (R() < 0.6) { const px = rr(cw * 0.15, cw * 0.85), py = ch - 0.12 * k; for (const c of [x, ex]) { c.fillStyle = c === x ? 'rgba(30,25,35,0.8)' : '#000'; c.beginPath(); c.ellipse(px, py - 1.55 * k, 0.13 * k, 0.15 * k, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(px, py - 0.75 * k, 0.26 * k, 0.7 * k, 0, 0, 7); c.fill(); } }
    x.fillStyle = '#24222c'; for (let i = 0; i <= 3; i++) x.fillRect(cw * 0.04 + i * cw * 0.92 / 3 - 3, y0 + fb, 6, gh - fb);
  } else if (t === 'noren') {
    x.fillStyle = '#3a2418'; x.fillRect(0, y0 + fb, cw, gh - fb);
    const dw = Math.min(cw * 0.55, 2.4 * k), dx = (cw - dw) / 2;
    lit('#ffcf8a', dx, y0 + fb + 0.2 * k, dw, gh - fb - 0.2 * k, 0.9);
    const chars = [...(s.noren || 'らーめん')], np = chars.length, pw = dw / np;
    for (let i = 0; i < np; i++) {
      x.fillStyle = s.nc || '#1f2a5c'; x.fillRect(dx + i * pw + 2, y0 + fb + 0.2 * k, pw - 4, 1.05 * k);
      ex.fillStyle = '#000'; ex.fillRect(dx + i * pw + 2, y0 + fb + 0.2 * k, pw - 4, 1.05 * k);
      gtext(x, chars[i], dx + i * pw + pw / 2, y0 + fb + 0.72 * k, Math.min(pw * 0.7, 0.6 * k), 'Zen Old Mincho', '#f4efe6', { neon: false, weight: '900' });
    }
    for (const lx of [dx - 0.35 * k, dx + dw + 0.35 * k]) for (const c of [x, ex]) { c.fillStyle = c === x ? '#e03a2a' : '#c03020'; c.beginPath(); c.ellipse(lx, y0 + fb + 0.7 * k, 0.22 * k, 0.34 * k, 0, 0, 7); c.fill(); }
  } else if (t === 'tv') {
    x.fillStyle = '#15141c'; x.fillRect(0, y0 + fb, cw, gh - fb);
    const cols = Math.max(3, Math.floor(cw / (0.75 * k))), rows = 3, tw = cw * 0.9 / cols, th = (gh - fb) * 0.8 / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const tx = cw * 0.05 + c * tw, ty = y0 + fb + (gh - fb) * 0.1 + r * th; x.fillStyle = '#2a2830'; x.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
      staticNoise(x, ex, tx + tw * 0.12, ty + th * 0.15, tw * 0.76, th * 0.66, (r * 7 + c) % 6 === 2);
    }
  } else if (t === 'pachinko') {
    lit('#c8203a', 0, y0 + fb, cw, gh - fb, 0.6);
    for (let yy = y0 + fb + 10; yy < ch - 10; yy += 16) for (let xx = 8; xx < cw; xx += 16) { const col = pick(['#ffe060', '#ff80c0', '#80f0ff', '#ffffff']); for (const c of [x, ex]) { c.fillStyle = col; c.beginPath(); c.arc(xx, yy, 4, 0, 7); c.fill(); } }
    lit('#1a1020', cw * 0.3, y0 + fb + 0.6 * k, cw * 0.4, gh - fb - 0.6 * k, 0);
  } else {
    x.fillStyle = '#16141c'; x.fillRect(0, y0 + fb, cw, gh - fb); lit('#ff9a5a', cw * 0.4, y0 + fb + 0.3 * k, cw * 0.18, gh - fb - 0.3 * k, 0.7);
  }
  if (s.fascia) {
    const fbg = s.fbg || pick(['#f0ead8', '#1a2a6a', '#c02030', '#101010', '#f4d040']), fcol = s.fcol || (['#f0ead8', '#f4d040'].includes(fbg) ? '#c02030' : '#ffffff');
    lit(fbg, 0, y0, cw, fb, 0.75);
    const fs = Math.min(fb * 0.72, cw * 0.88 / [...s.fascia].length), ff = s.ff || 'Zen Kaku Gothic New', fw = s.fw || '900';
    gtext(x, s.fascia, cw / 2, y0 + fb / 2, fs, ff, fcol, { neon: false, weight: fw });
    gtext(ex, s.fascia, cw / 2, y0 + fb / 2, fs, ff, fcol, { neon: false, weight: fw });
  } else { x.fillStyle = '#2a2630'; x.fillRect(0, y0, cw, fb); }
  for (let i = 0; i < 3; i++) if (R() < 0.5) {
    const pw = rr(0.3, 0.55) * k, ph = rr(0.45, 0.75) * k, px = R() < 0.5 ? rr(0, cw * 0.06) : rr(cw * 0.9, cw - pw), py = y0 + fb + rr(0.3, 1.3) * k;
    x.fillStyle = pick(['#e8e0d0', '#f0d040', '#d04050', '#50a0d0']); x.globalAlpha = 0.85; x.fillRect(px, py, pw, ph); x.globalAlpha = 1;
    x.fillStyle = 'rgba(20,20,20,0.6)'; for (let l = 0; l < 4; l++) x.fillRect(px + pw * 0.1, py + ph * (0.2 + l * 0.18), pw * rr(0.4, 0.8), 3);
  }
}

export function facadeTex(b) {
  const k = b.z0 > -40 ? 40 : b.z0 > -90 ? 28 : 18, cw = Math.max(80, Math.round(b.d * k)), ch = Math.round(b.h * k);
  const [c, x] = mkc(cw, ch), [e, ex] = mkc(cw, ch);
  ex.fillStyle = '#000'; ex.fillRect(0, 0, cw, ch);
  x.fillStyle = b.base; x.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 14; i++) { x.globalAlpha = rr(0.05, 0.14); x.fillStyle = pick(['#2a2238', '#9a8a90', '#3c4a60', '#6a4a4a', '#4a5a4a', '#1a1828']); x.beginPath(); x.ellipse(rr(0, cw), rr(0, ch), rr(cw * 0.2, cw * 0.8), rr(ch * 0.05, ch * 0.3), rr(-0.3, 0.3), 0, 7); x.fill(); }
  x.globalAlpha = 1;
  if (R() < 0.5) { x.strokeStyle = 'rgba(20,18,28,0.16)'; x.lineWidth = 1; for (let yy = 0; yy < ch; yy += 0.4 * k) { x.beginPath(); x.moveTo(0, yy); x.lineTo(cw, yy); x.stroke(); } }
  const gy = ch - 3.4 * k;
  for (let f = 0; f < b.floors - 1; f++) { const y = gy - f * 3.2 * k; x.fillStyle = 'rgba(18,15,26,0.45)'; x.fillRect(0, y - 5, cw, 7); x.fillStyle = 'rgba(200,190,200,0.12)'; x.fillRect(0, y - 7, cw, 2); }
  const bays = Math.max(1, Math.round(b.d / 2.6)), bw = cw / bays;
  for (let f = 1; f < b.floors; f++) {
    const yb = gy - (f - 1) * 3.2 * k - 0.75 * k, wh = 1.5 * k, ww = Math.min(bw * 0.66, 1.7 * k);
    for (let j = 0; j < bays; j++) {
      const wx = j * bw + (bw - ww) / 2, wy = yb - wh, r = R();
      if (r < 0.34) {
        const col = pick(LITC); x.fillStyle = col; x.fillRect(wx, wy, ww, wh); ex.fillStyle = mixc(col, '#000000', 0.25); ex.fillRect(wx, wy, ww, wh);
        if (R() < 0.5) { for (const cc of [x, ex]) { cc.fillStyle = cc === x ? 'rgba(40,30,40,0.35)' : 'rgba(0,0,0,0.35)'; for (let s = 0; s < wh; s += 7) cc.fillRect(wx, wy + s, ww, 2); } }
        else if (R() < 0.35) { for (const cc of [x, ex]) { cc.fillStyle = cc === x ? 'rgba(20,15,25,0.85)' : '#000'; const px = wx + ww * rr(0.3, 0.7); cc.beginPath(); cc.ellipse(px, wy + wh * 0.5, ww * 0.09, wh * 0.12, 0, 0, 7); cc.fill(); cc.fillRect(px - ww * 0.16, wy + wh * 0.62, ww * 0.32, wh * 0.38); } }
      } else if (r < 0.9) {
        const gr = x.createLinearGradient(wx, wy, wx + ww, wy + wh); gr.addColorStop(0, '#2a2a40'); gr.addColorStop(1, '#141322'); x.fillStyle = gr; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(150,140,190,0.12)'; x.fillRect(wx + ww * 0.15, wy, ww * 0.12, wh);
      } else { x.fillStyle = '#3a3230'; x.fillRect(wx, wy, ww, wh); }
      x.strokeStyle = 'rgba(14,12,22,0.9)'; x.lineWidth = 3; x.strokeRect(wx, wy, ww, wh); x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.stroke();
      x.fillStyle = 'rgba(190,185,190,0.5)'; x.fillRect(wx - 3, wy + wh, ww + 6, 4);
      for (let s = 0; s < 3; s++) { const sx = wx + rr(0, ww), L = rr(20, 110), gr = x.createLinearGradient(0, wy + wh, 0, wy + wh + L); gr.addColorStop(0, 'rgba(25,20,28,0.35)'); gr.addColorStop(1, 'rgba(25,20,28,0)'); x.fillStyle = gr; x.fillRect(sx, wy + wh + 4, rr(2, 6), L); }
    }
  }
  grime(x, cw, ch, 0.28);
  paintShop(x, ex, cw, ch, k, b.shop || randomShop());
  return { map: ctex(c), emi: ctex(e) };
}

export function sideTex(b) {
  const k = 22, cw = Math.round(b.wid * k), ch = Math.round(b.h * k); const [c, x] = mkc(cw, ch), [e, ex] = mkc(cw, ch);
  ex.fillStyle = '#000'; ex.fillRect(0, 0, cw, ch);
  x.fillStyle = mixc(b.base, '#20202a', 0.35); x.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 10; i++) { x.globalAlpha = rr(0.05, 0.14); x.fillStyle = pick(['#2a2238', '#8a7a80', '#3c4a60', '#5a3a3a']); x.beginPath(); x.ellipse(rr(0, cw), rr(0, ch), rr(cw * 0.1, cw * 0.5), rr(ch * 0.05, ch * 0.3), 0, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  const nearRight = b.side < 0;
  for (let f = 1; f < b.floors; f++) for (let j = 0; j < 2; j++) {
    if (R() < 0.4) continue;
    const wx = nearRight ? cw - (1.2 + j * 2.2) * k - 1.1 * k : (1.2 + j * 2.2) * k, wy = ch - (3.4 + (f - 1) * 3.2) * k - 2.1 * k, ww = 1.1 * k, wh = 1.3 * k;
    const lit = R() < 0.3, col = pick(LITC);
    x.fillStyle = lit ? col : '#1a1828'; x.fillRect(wx, wy, ww, wh); if (lit) { ex.fillStyle = mixc(col, '#000000', 0.3); ex.fillRect(wx, wy, ww, wh); }
    x.strokeStyle = 'rgba(14,12,22,0.9)'; x.lineWidth = 2; x.strokeRect(wx, wy, ww, wh);
  }
  grime(x, cw, ch, 0.38);
  return { map: ctex(c), emi: ctex(e) };
}

export function groundTex() {
  const GWd = 2048, GHt = 2732, [c, x] = mkc(GWd, GHt), sx = GWd / 30, sz = GHt / 40, X = wx => (wx + 15) * sx, Y = wz => (wz + 36) * sz;
  x.fillStyle = '#3a3844'; x.fillRect(0, 0, GWd, GHt);
  for (let i = 0; i < 30000; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; x.fillRect(rr(0, GWd), rr(0, GHt), rr(1, 4), rr(1, 4)); }
  for (let i = 0; i < 10; i++) { x.fillStyle = `rgba(20,18,26,${rr(0.15, 0.35)})`; x.fillRect(rr(0, GWd * 0.88), rr(0, GHt * 0.95), rr(80, 400), rr(80, 320)); }
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(10,10,16,${rr(0.15, 0.3)})`; x.beginPath(); x.ellipse(rr(GWd * 0.15, GWd * 0.85), rr(0, GHt), rr(60, 240), rr(20, 80), 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(15,12,20,0.6)'; x.lineWidth = 3;
  for (let i = 0; i < 25; i++) { x.beginPath(); let px = rr(0, GWd), py = rr(0, GHt); x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += rr(-25, 25); py += rr(-25, 25); x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = 'rgba(235,232,225,0.85)';
  for (const ex_ of [-2.9, 2.9]) x.fillRect(X(ex_) - 8, 0, 16, GHt);
  x.fillRect(X(-2.8), Y(-12.4), X(2.8) - X(-2.8), 0.45 * sz);
  const ch = ['止', 'ま', 'れ'], zc = [-10.6, -8.0, -5.4];
  ch.forEach((t, i) => { x.save(); x.translate(X(0.15), Y(zc[i])); x.scale(1, 2.35); x.font = `900 ${1.05 * sx}px "Zen Kaku Gothic New"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(238,235,228,0.9)'; x.fillText(t, 0, 0); x.restore(); });
  for (let i = 0; i < 2500; i++) { x.fillStyle = 'rgba(58,56,68,0.5)'; x.fillRect(rr(X(-2.8), X(2.8)), rr(Y(-12.5), Y(-4)), rr(3, 10), rr(3, 10)); }
  for (const [mx, mz] of [[-1.6, -15], [1.9, -24], [-0.4, -31]]) { x.fillStyle = '#262430'; x.beginPath(); x.ellipse(X(mx), Y(mz), 0.32 * sx, 0.32 * sz, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(120,115,130,0.6)'; x.lineWidth = 2; for (let r = 0.1; r < 0.32; r += 0.07) { x.beginPath(); x.ellipse(X(mx), Y(mz), r * sx, r * sz, 0, 0, 7); x.stroke(); } }
  for (let i = 0; i < 60; i++) { x.fillStyle = pick(['rgba(230,225,215,0.5)', 'rgba(200,60,70,0.4)', 'rgba(60,140,200,0.4)']); x.fillRect(rr(X(-4.5), X(4.5)), rr(0, GHt), rr(6, 16), rr(4, 12)); }
  return ctex(c);
}
export function noiseTex(base, n, rep) {
  const [c, x] = mkc(256, 256); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.14)'; x.fillRect(rr(0, 256), rr(0, 256), rr(1, 4), rr(1, 4)); }
  return ctex(c, rep);
}
export function tileTex(rep) {
  const [c, x] = mkc(256, 256); x.fillStyle = '#56586a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${rr(60, 110)},${rr(60, 110)},${rr(80, 120)},0.5)`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  grime(x, 256, 256, 0.3); return ctex(c, rep);
}
export function towerTex(w, h) {
  const k = 6, cw = Math.round(w * k), ch = Math.round(h * k); const [c, x] = mkc(cw, ch), [e, ex] = mkc(cw, ch);
  x.fillStyle = '#1a1828'; x.fillRect(0, 0, cw, ch); ex.fillStyle = '#000'; ex.fillRect(0, 0, cw, ch);
  const tint = pick(['#cfe8ff', '#ffe0b0', '#a8f0ff', '#ffc0e0']);
  for (let y = 4; y < ch - 4; y += 4 * k / 1.6) for (let xx = 3; xx < cw - 3; xx += 2 * k / 1.3) {
    if (R() < 0.42) { const col = R() < 0.8 ? tint : pick(LITC); x.fillStyle = col; x.fillRect(xx, y, 5, 7); ex.fillStyle = mixc(col, '#000000', 0.2); ex.fillRect(xx, y, 5, 7); }
    else { x.fillStyle = '#25233a'; x.fillRect(xx, y, 5, 7); }
  }
  return { map: ctex(c), emi: ctex(e) };
}
export function vendTex() {
  const [c, x] = mkc(256, 512);
  x.fillStyle = pick(['#e8e8ee', '#d83a3a']); x.fillRect(0, 0, 256, 512);
  x.fillStyle = '#f8fbff'; x.fillRect(16, 16, 224, 290);
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 6; i++) { x.fillStyle = pick(['#d04040', '#4090d0', '#e0b040', '#50b060', '#a06040', '#202020', '#f0f0f0']); x.fillRect(24 + i * 36, 30 + r * 92, 24, 50); x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(27 + i * 36, 34 + r * 92, 5, 40); }
    x.fillStyle = r === 2 ? '#d02020' : '#1060d0'; x.fillRect(20, 88 + r * 92, 216, 14);
    gtext(x, r === 2 ? 'あったか～い' : 'つめた～い', 128, 95 + r * 92, 12, 'Zen Kaku Gothic New', '#ffffff', { neon: false, weight: '900' });
  }
  x.fillStyle = '#202028'; x.fillRect(40, 330, 176, 60); x.fillStyle = '#101014'; x.fillRect(30, 420, 196, 60);
  return ctex(c);
}
export function softTex() {
  const [c, x] = mkc(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return ctex(c);
}
