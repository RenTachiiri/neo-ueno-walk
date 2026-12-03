import { R, rr, gtext, vtext, neonPlate, boxPlate, grime } from './st-lib.js';
import { signTex } from './st-tex.js';

const SKC = 'Saira Extra Condensed', DG = 'Dela Gothic One', ZK = 'Zen Kaku Gothic New', ZM = 'Zen Old Mincho';
// s: side (-1 left / 1 right), z, y = bottom height, w/h in metres, L = light colour, box = lightbox, flush = on facade
export const SIGNS = [
  // ---- left ----
  { s: -1, z: -10.2, y: 2.8, w: 1.2, h: 3.7, box: true, L: '#d8ffd0', d: (x, w, h) => { boxPlate(x, w, h, '#f3ecd6', '#2a3a20'); x.strokeStyle = '#1d7a3a'; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { x.lineWidth = w * 0.035; x.beginPath(); let px = w * (0.1 + i * 0.05), py = h * 0.98; x.moveTo(px, py); for (let j = 0; j < 7; j++) { px += Math.sin(j * 1.4 + i) * w * 0.05; py -= h * 0.11; x.lineTo(px, py); } x.stroke(); } vtext(x, '超強力わかめ', w * 0.62, h * 0.04, h * 0.84, DG, '#1d7a3a', { neon: false, max: w * 0.54 }); gtext(x, '毎日食べよう', w * 0.5, h * 0.92, w * 0.13, ZK, '#c0302a', { neon: false, weight: '900' }); } },
  { s: -1, z: -12.6, y: 7.0, w: 0.95, h: 3.4, L: '#ff3040', d: (x, w, h) => { neonPlate(x, w, h, '#16080a', '#ff3a3a'); vtext(x, '電脳ラーメン', w / 2, h * 0.05, h * 0.95, DG, '#ff4646', { max: w * 0.66 }); } },
  { s: -1, z: -15.5, y: 4.2, w: 0.85, h: 3.0, box: true, L: '#7ff0ff', d: (x, w, h) => { boxPlate(x, w, h, '#e4f8ff'); x.fillStyle = '#0a6fa0'; x.fillRect(0, 0, w, h * 0.15); gtext(x, '24h', w / 2, h * 0.075, w * 0.38, SKC, '#ffffff', { neon: false, weight: '800' }); vtext(x, '義体クリニック', w / 2, h * 0.17, h * 0.97, ZK, '#0b4f78', { neon: false, weight: '900', max: w * 0.6 }); } },
  { s: 1, z: -25.0, y: 6.8, w: 1.0, h: 3.2, L: '#ff5fc8', d: (x, w, h) => { neonPlate(x, w, h, '#14071a', '#ff5fc8'); vtext(x, '猫カフェ', w * 0.6, h * 0.06, h * 0.62, 'RocknRoll One', '#ff6fd0', { max: w * 0.52 }); vtext(x, 'シュレディンガー', w * 0.2, h * 0.06, h * 0.66, ZK, '#c8f4ff', { weight: '700', max: w * 0.2 }); gtext(x, '営業中', w / 2, h * 0.75, w * 0.17, ZK, '#ffffff', { weight: '700', core: 0.9 }); gtext(x, 'かつ休業中', w / 2, h * 0.87, w * 0.15, ZK, '#ffffff', { weight: '700', core: 0.9 }); } },
  { s: -1, z: -23.0, y: 10.0, w: 1.1, h: 3.6, L: '#ffae3d', d: (x, w, h) => { neonPlate(x, w, h, '#140d05', '#ffae3d'); vtext(x, '学術バーQ', w / 2, h * 0.05, h * 0.8, DG, '#ffb547', { max: w * 0.64 }); gtext(x, '4F', w / 2, h * 0.895, w * 0.42, SKC, '#fff0d0', { neon: false, weight: '800' }); } },
  { s: -1, z: -27, y: 3.4, w: 1.0, h: 3.1, L: '#6ad0ff', d: (x, w, h) => { neonPlate(x, w, h, '#061018', '#6ad0ff'); vtext(x, 'WIRED', w * 0.62, h * 0.05, h * 0.78, 'Orbitron', '#7fe0ff', { weight: '900', max: w * 0.5 }); vtext(x, 'ネットカフェ', w * 0.2, h * 0.06, h * 0.78, ZK, '#ffffff', { weight: '700', max: w * 0.2 }); gtext(x, '1h ¥500', w / 2, h * 0.89, w * 0.2, 'DotGothic16', '#ffd36a'); } },
  { s: -1, z: -27.5, y: 9.4, w: 0.9, h: 2.9, L: '#5dff9a', d: (x, w, h) => { neonPlate(x, w, h, '#07140c', '#5dff9a'); vtext(x, 'カラオケ', w / 2, h * 0.06, h * 0.94, 'RocknRoll One', '#5dff9a', { max: w * 0.66, broken: 2 }); } },
  { s: -1, z: -37, y: 4.4, w: 0.8, h: 2.0, box: true, L: '#ffffff', I: 8, d: (x, w, h) => { boxPlate(x, w, h, '#fbf8f0'); vtext(x, '質屋', w / 2, h * 0.08, h * 0.92, ZM, '#c01a24', { neon: false, weight: '900', max: w * 0.72 }); } },
  { s: -1, z: -44, y: 6.2, w: 0.95, h: 3.2, L: '#b07bff', d: (x, w, h) => { neonPlate(x, w, h, '#0e0818', '#b07bff'); vtext(x, '占い', w * 0.6, h * 0.08, h * 0.6, ZM, '#c79bff', { weight: '900', max: w * 0.55 }); vtext(x, '量子もつれ', w * 0.22, h * 0.08, h * 0.92, ZK, '#ffe9a8', { weight: '700', max: w * 0.24 }); } },
  { s: -1, z: -60, y: 7.5, w: 0.9, h: 2.8, L: '#ff5a5a', d: (x, w, h) => { neonPlate(x, w, h, '#14080a', '#40e0ff'); vtext(x, 'サイバー寿司', w / 2, h * 0.05, h * 0.95, 'Train One', '#ff5a5a', { max: w * 0.66 }); } },
  // ---- right ----
  { s: 1, z: -13.8, y: 5.0, w: 1.3, h: 3.8, box: true, L: '#c0d0ff', d: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a1850'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ecd8'; x.beginPath(); x.arc(w / 2, h * 0.17, w * 0.34, 0, 7); x.fill(); x.fillStyle = 'rgba(150,140,130,0.4)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(w / 2 + rr(-0.2, 0.2) * w, h * 0.17 + rr(-0.2, 0.2) * w, w * rr(0.02, 0.06), 0, 7); x.fill(); } vtext(x, '月面旅行', w / 2, h * 0.36, h * 0.84, DG, '#ffffff', { neon: false, max: w * 0.52 }); gtext(x, 'ご予約受付中', w / 2, h * 0.92, w * 0.13, ZK, '#ffe08a', { neon: false, weight: '900' }); x.strokeStyle = '#8090c0'; x.lineWidth = 6; x.strokeRect(0, 0, w, h); } },
  { s: 1, z: -18.0, y: 5.6, w: 1.0, h: 3.3, L: '#ff3a3a', d: (x, w, h) => { neonPlate(x, w, h, '#0c0a0e', '#ff3a3a'); vtext(x, '三体ゲーム', w / 2, h * 0.05, h * 0.8, DG, '#ff3a3a', { max: w * 0.62 }); gtext(x, 'VR', w / 2, h * 0.9, w * 0.3, 'Orbitron', '#ffe080', { weight: '900' }); } },
  { s: 1, z: -18.5, y: 9.6, w: 0.95, h: 3.2, L: '#a07bff', d: (x, w, h) => { neonPlate(x, w, h, '#0c0816', '#a07bff'); vtext(x, 'バベル図書館', w * 0.6, h * 0.05, h * 0.95, ZM, '#b493ff', { weight: '900', max: w * 0.52 }); vtext(x, '全冊在庫アリ', w * 0.2, h * 0.08, h * 0.7, ZK, '#fff3c0', { weight: '700', max: w * 0.2 }); } },
  { s: 1, z: -22.5, y: 3.4, w: 0.9, h: 2.9, box: true, L: '#ffe060', d: (x, w, h) => { boxPlate(x, w, h, '#ffe24a'); x.fillStyle = '#d01c2c'; x.fillRect(0, 0, w, h * 0.13); gtext(x, 'SLEEVE', w / 2, h * 0.066, w * 0.3, SKC, '#ffffff', { neon: false, weight: '800' }); vtext(x, '中古ボディ買取', w / 2, h * 0.15, h * 0.97, ZK, '#111111', { neon: false, weight: '900', max: w * 0.62 }); } },
  { s: 1, z: -30.5, y: 5.4, w: 1.1, h: 1.5, L: '#ff5a3a', d: (x, w, h) => { neonPlate(x, w, h, '#160806', '#ff7a3a'); gtext(x, '酒', w / 2, h / 2, w * 0.72, ZM, '#ff5a3a', { weight: '900' }); } },
  { s: 1, z: -33, y: 4.0, w: 1.0, h: 3.2, box: true, L: '#ffd27a', d: (x, w, h) => { boxPlate(x, w, h, '#f6ecd0'); x.fillStyle = '#b02040'; x.fillRect(0, 0, w, h * 0.14); gtext(x, 'RECALL', w / 2, h * 0.07, w * 0.22, 'Orbitron', '#ffffff', { neon: false, weight: '900' }); vtext(x, '記憶旅行', w / 2, h * 0.17, h * 0.97, ZK, '#202030', { neon: false, weight: '900', max: w * 0.62 }); } },
  { s: 1, z: -37, y: 8.0, w: 0.95, h: 3.5, L: '#3fe6ff', d: (x, w, h) => { neonPlate(x, w, h, '#061216', '#3fe6ff'); vtext(x, 'カプセル旅館', w / 2, h * 0.05, h * 0.95, ZK, '#3fe6ff', { weight: '900', max: w * 0.64 }); } },
  { s: 1, z: -41, y: 4.3, w: 0.9, h: 3.0, L: '#ff4fb0', d: (x, w, h) => { neonPlate(x, w, h, '#150612', '#ffe060'); vtext(x, 'パチンコ', w / 2, h * 0.05, h * 0.95, 'Rampart One', '#ff4fb0', { max: w * 0.7, broken: 3 }); } },
  { s: 1, z: -49, y: 6.8, w: 0.9, h: 3.0, L: '#40ffd0', d: (x, w, h) => { neonPlate(x, w, h, '#061410', '#40ffd0'); vtext(x, '電脳化手術', w / 2, h * 0.05, h * 0.95, ZK, '#40ffd0', { weight: '900', max: w * 0.64 }); } },
  { s: 1, z: -57, y: 3.5, w: 0.9, h: 3.2, d: (x, w, h) => { neonPlate(x, w, h, '#14120a', '#ffe060'); vtext(x, 'ゲームセンター', w / 2, h * 0.05, h * 0.95, 'DotGothic16', '#ffe060', { max: w * 0.62 }); } },
];

function rabbit(x, cx, cy, s) { x.save(); x.fillStyle = 'rgba(245,245,245,0.92)'; for (const [ex, ey, rx, ry, rot] of [[0, 0.25, 0.38, 0.3, 0], [0.32, -0.08, 0.17, 0.15, 0], [0.3, -0.42, 0.05, 0.24, -0.15], [0.4, -0.4, 0.05, 0.22, 0.2]]) { x.beginPath(); x.ellipse(cx + ex * s, cy + ey * s, rx * s, ry * s, rot, 0, 7); x.fill(); } x.restore(); }
export const dumpsterTex = () => signTex(2.0, 1.25, (x, w, h) => {
  x.fillStyle = '#2f5040'; x.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(20,30,25,0.45)'; x.fillRect(i * w / 10, 0, 4, h); }
  grime(x, w, h, 0.4); x.fillStyle = 'rgba(140,70,30,0.35)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(rr(0, w), rr(h * 0.5, h), rr(5, 30), rr(3, 12), 0, 0, 7); x.fill(); }
  for (let i = 0; i < 6; i++) { x.save(); x.strokeStyle = ['#e8e8e8', '#40d0ff', '#ffe040', '#80ff60', '#ff80c0', '#202020'][i]; x.lineWidth = rr(4, 8); x.globalAlpha = 0.8; x.lineCap = 'round'; x.beginPath(); let px = rr(0, w * 0.8), py = rr(h * 0.1, h * 0.9); x.moveTo(px, py); for (let j = 0; j < 5; j++) { const nx = px + rr(10, 40), ny = py + rr(-25, 25); x.quadraticCurveTo(px + rr(-15, 35), py + rr(-35, 35), nx, ny); px = nx; py = ny; } x.stroke(); x.restore(); }
  x.save(); x.translate(w * 0.38, h * 0.36); x.rotate(-0.06); gtext(x, 'KANEDA', 0, 0, h * 0.3, 'Rampart One', '#ff3446', { neon: false }); x.restore();
  rabbit(x, w * 0.78, h * 0.62, h * 0.48);
  gtext(x, 'FOLLOW', w * 0.8, h * 0.92, h * 0.1, 'Yusei Magic', '#ffffff', { neon: false });
  gtext(x, 'WAKE UP', w * 0.3, h * 0.76, h * 0.15, 'Yusei Magic', '#7aff7a', { neon: false });
});
export const ghostTex = () => signTex(4.2, 1.0, (x, w, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, h); grime(x, w, h, 0.15); x.fillStyle = '#c01a24'; x.fillRect(0, 0, w, h * 0.08); x.fillRect(0, h * 0.92, w, h * 0.08); gtext(x, 'ゴーストハックに注意！', w * 0.5, h * 0.42, h * 0.36, ZK, '#c01a24', { neon: false, weight: '900' }); gtext(x, 'ネオ上野警察署', w * 0.5, h * 0.76, h * 0.2, ZK, '#1a2a6a', { neon: false, weight: '900' }); });
export const psychoTex = () => signTex(3.0, 0.6, (x, w, h) => { boxPlate(x, w, h, '#e8f6ff', '#0a5a8a'); x.fillStyle = '#0a5a8a'; x.fillRect(0, 0, w * 0.22, h); gtext(x, '公安局', w * 0.11, h * 0.5, h * 0.36, ZK, '#ffffff', { neon: false, weight: '900' }); gtext(x, '色相チェック実施中', w * 0.6, h * 0.5, h * 0.42, ZK, '#0a3a6a', { neon: false, weight: '900' }); });

export const roadSignTex = () => signTex(2.3, 1.35, (x, w, h) => {
  x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = h * 0.025; const m = h * 0.04; x.strokeRect(m, m, w - 2 * m, h - 2 * m);
  const rows = [['↑', 'ネオ東京', 'Neo Tokyo', '3km'], ['←', '千葉シティ', 'Chiba City', '40km'], ['→', 'ナイトシティ', 'Night City', '8,900km']];
  rows.forEach((r, i) => { const y = h * (0.2 + i * 0.3); gtext(x, r[0], w * 0.08, y, h * 0.2, ZK, '#ffffff', { neon: false, weight: '900' }); gtext(x, r[1], w * 0.17, y - h * 0.035, h * 0.15, ZK, '#ffffff', { neon: false, weight: '900', align: 'left' }); gtext(x, r[2], w * 0.17, y + h * 0.085, h * 0.075, SKC, '#ffffff', { neon: false, weight: '600', align: 'left' }); gtext(x, r[3], w * 0.95, y, h * 0.12, SKC, '#ffffff', { neon: false, weight: '800', align: 'right' }); });
  grime(x, w, h, 0.18);
});
export const archTex = () => signTex(9.0, 1.3, (x, w, h) => {
  neonPlate(x, w, h, '#0c0a1c', '#ffd060');
  gtext(x, 'ネオ上野', w * 0.3, h * 0.46, h * 0.56, DG, '#ff4fa0');
  gtext(x, '電脳商店街', w * 0.7, h * 0.42, h * 0.46, ZK, '#40e8ff', { weight: '900' });
  gtext(x, 'NEO-UENO CYBER ARCADE', w * 0.7, h * 0.8, h * 0.14, SKC, '#ffd060', { weight: '800' });
});
export const posterTex = (t1, t2, bg, fg) => signTex(0.45, 0.65, (x, w, h) => { boxPlate(x, w, h, bg, '#555'); gtext(x, t1, w / 2, h * 0.35, w * 0.16, ZK, fg, { neon: false, weight: '900' }); gtext(x, t2, w / 2, h * 0.6, w * 0.11, ZK, fg, { neon: false, weight: '700' }); });
export const wakameTex = () => signTex(5.5, 8, (x, w, h) => {
  boxPlate(x, w, h, '#f3ecd6', '#3a3a30');
  x.strokeStyle = '#1d7a3a'; x.lineCap = 'round';
  for (let i = 0; i < 6; i++) { x.lineWidth = w * rr(0.03, 0.06); x.beginPath(); let px = w * rr(0.08, 0.45), py = h * 0.98; x.moveTo(px, py); for (let j = 0; j < 8; j++) { px += Math.sin(j * 1.3 + i) * w * 0.05; py -= h * rr(0.06, 0.1); x.lineTo(px, py); } x.stroke(); }
  vtext(x, '超強力わかめ', w * 0.72, h * 0.06, h * 0.78, DG, '#1d7a3a', { neon: false, max: w * 0.4 });
  gtext(x, '毎日食べよう', w * 0.72, h * 0.88, w * 0.08, ZK, '#c0302a', { neon: false, weight: '900' });
});
export const moonTex = () => signTex(5.5, 8, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a1850'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#f2ecd8'; x.beginPath(); x.arc(w * 0.5, h * 0.34, w * 0.3, 0, 7); x.fill();
  x.fillStyle = 'rgba(150,140,130,0.35)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(w * 0.5 + rr(-0.2, 0.2) * w, h * 0.34 + rr(-0.2, 0.2) * w, w * rr(0.02, 0.06), 0, 7); x.fill(); }
  gtext(x, '月面旅行', w / 2, h * 0.7, w * 0.17, DG, '#ffffff', { neon: false });
  gtext(x, 'ご予約受付中', w / 2, h * 0.8, w * 0.085, ZK, '#ffe08a', { neon: false, weight: '900' });
  gtext(x, 'LUNA TOURS', w / 2, h * 0.9, w * 0.07, SKC, '#a0c0ff', { neon: false, weight: '800' });
});
export const bannerTex = () => signTex(16, 1.6, (x, w, h) => { boxPlate(x, w, h, '#f4efe2', '#202020'); gtext(x, '順列都市', w * 0.2, h * 0.5, h * 0.55, ZM, '#202040', { neon: false, weight: '900' }); gtext(x, '塵理論 分譲中', w * 0.52, h * 0.5, h * 0.46, ZK, '#c02030', { neon: false, weight: '900' }); gtext(x, 'PERMUTATION CITY', w * 0.83, h * 0.5, h * 0.3, SKC, '#202040', { neon: false, weight: '800' }); });
export const blimpTex = () => signTex(12, 2.2, (x, w, h) => { neonPlate(x, w, h, '#06080e', '#40e8ff'); gtext(x, 'オフワールド移住者募集中', w / 2, h * 0.5, h * 0.5, ZK, '#9ff4ff', { weight: '900' }); });
export const holoTex = () => signTex(10, 1.6, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); gtext(x, 'ノーチラス号 体験VR', w / 2, h * 0.4, h * 0.42, ZK, '#5ff0ff', { weight: '900' }); gtext(x, '海底二万里', w / 2, h * 0.82, h * 0.22, ZM, '#9ff8ff', { weight: '900' }); });
export const tofuTex = () => signTex(30, 6, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); gtext(x, 'TOFUSAKA', w / 2, h * 0.52, h * 0.8, SKC, '#ff2d55', { weight: '800' }); });
export const dennouTex = () => signTex(9, 34, (x, w, h) => { neonPlate(x, w, h, '#04121a', '#40e8ff'); vtext(x, '電脳', w / 2, h * 0.05, h * 0.6, ZM, '#40e8ff', { weight: '900', max: w * 0.8 }); vtext(x, '生活', w / 2, h * 0.62, h * 0.95, ZK, '#ff70c0', { weight: '900', max: w * 0.6 }); });
export const oden = () => signTex(1.9, 0.6, (x, w, h) => { x.fillStyle = '#2a2a5a'; x.fillRect(0, 0, w, h); ['お', 'で', 'ん'].forEach((c, i) => { x.fillStyle = '#20204a'; x.fillRect(i * w / 3 + 3, 0, w / 3 - 6, h); gtext(x, c, (i + 0.5) * w / 3, h * 0.55, h * 0.6, ZM, '#f4efe6', { neon: false, weight: '900' }); }); });
export const lanternTex = () => signTex(1.2, 0.6, (x, w, h) => { x.fillStyle = '#e8402a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(80,10,10,0.35)'; x.fillRect(0, i * h / 8, w, 2); } gtext(x, 'おでん', w * 0.25, h * 0.5, h * 0.42, ZM, '#1a1010', { neon: false, weight: '900' }); gtext(x, 'おでん', w * 0.75, h * 0.5, h * 0.42, ZM, '#1a1010', { neon: false, weight: '900' }); });
export const phoneTex = () => signTex(0.9, 0.3, (x, w, h) => { boxPlate(x, w, h, '#2a9a5a', '#114'); gtext(x, '電話', w / 2, h * 0.52, h * 0.62, ZK, '#ffffff', { neon: false, weight: '900' }); });
export const trainTex = () => signTex(60, 3, (x, w, h) => {
  x.fillStyle = '#b8bcc8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a8a5a'; x.fillRect(0, h * 0.72, w, h * 0.08);
  for (let i = 0; i < 40; i++) { const wx = i * w / 40 + w * 0.006; x.fillStyle = R() < 0.85 ? '#fff2d0' : '#e0e8ff'; x.fillRect(wx, h * 0.2, w / 40 * 0.7, h * 0.4); x.fillStyle = 'rgba(30,25,40,0.7)'; if (R() < 0.6) { x.beginPath(); x.ellipse(wx + rr(0.2, 0.5) * w / 40, h * 0.4, w * 0.0025, h * 0.08, 0, 0, 7); x.fill(); x.fillRect(wx + 0.2 * w / 40, h * 0.48, w * 0.008, h * 0.12); } }
});
