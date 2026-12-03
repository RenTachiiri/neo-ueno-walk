import * as THREE from 'three';
import { R, rr, pick, mkc, vnoise } from './st-lib.js';
import { ctex, fillerTex, facadeTex, sideTex, groundTex, noiseTex, tileTex, towerTex, vendTex, softTex } from './st-tex.js';
import * as SG from './st-signs.js';

export function buildScene(W, H, opt = {}) {
  const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
  const HIDE = [];   // hidden in aux (ink) passes
  // walk-mode bookkeeping (never consumes R, so the poster layout is unchanged)
  const W8 = !!opt.walk, OBS = [], PEDL = [], SIGNM = [], POS = {}, ANIM = {};
  const obsBox = (x0, x1, z0, z1) => OBS.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  const obsC = (x, z, r) => obsBox(x - r, x + r, z - r, z + r);
  const [skc, skx] = mkc(16, 512); { const g = skx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1a1234'); g.addColorStop(0.45, '#3b2152'); g.addColorStop(0.7, '#7a4068'); g.addColorStop(1, '#3a2450'); skx.fillStyle = g; skx.fillRect(0, 0, 16, 512); }
  scene.background = ctex(skc);
  scene.fog = new THREE.FogExp2('#3a2450', 0.0062);
  const cam = new THREE.PerspectiveCamera(opt.fov ?? 62, W / H, 0.1, 1500); cam.position.set(-0.6, 1.6, 0); cam.lookAt(...(opt.look ?? [0.6, 9.0, -40]));
  root.add(new THREE.AmbientLight('#5a5080', 1.1)); root.add(new THREE.HemisphereLight('#7a64a8', '#1a1420', 0.7));
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const DARK = lam('#2a2633'), FRAME = lam('#1a1820'), ARM = lam('#3a3640'), WIREM = new THREE.MeshBasicMaterial({ color: '#0e0c14' });
  const boxM = (w, h, d, mat, x, y, z, p = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); p.add(m); return m; };
  const cyl = (r0, r1, h, mat, x, y, z, p = root) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 10), mat); m.position.set(x, y, z); p.add(m); return m; };
  const plight = (col, I, x, y, z, dist = 11) => { const l = new THREE.PointLight(col, I, dist, 1.6); l.position.set(x, y, z); root.add(l); return l; };
  const glowMat = (tex, k = 1.7, o = {}) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(k), toneMapped: false, ...o });
  const plane = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };

  // ---- ground ----
  const gn = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), lam('#ffffff', { map: groundTex() })); gn.rotation.x = -Math.PI / 2; gn.position.set(0, 0, -16); gn.userData.ground = 1; root.add(gn);
  const gf = new THREE.Mesh(new THREE.PlaneGeometry(200, 400), lam('#ffffff', { map: noiseTex('#3a3844', 3000, [40, 80]) })); gf.rotation.x = -Math.PI / 2; gf.position.set(0, -0.005, -236); gf.userData.ground = 1; root.add(gf);
  for (const s of [-1, 1]) { const m = boxM(1.6, 0.15, 204, lam('#ffffff', { map: tileTex([1, 120]) }), s * 3.8, 0.075, -98); m.userData.ground = 2; }

  // ---- buildings ----
  const BLD = [], WALLC = ['#6a6878', '#5e6474', '#76696c', '#5c586c', '#66707a', '#7a6a5e', '#585e6e', '#6e6a80'];
  for (const side of [-1, 1]) {
    let z = 4, prevH = 0;
    while (z > -175) {
      if (z < -73 && z > -83) { z = -83; prevH = 0; continue; }
      const d = rr(5, 10.5), far = z < -60 ? 1 : 0, floors = Math.max(3, Math.floor(rr(3, 8.5) + far * rr(1, 5))), h = 3.4 + (floors - 1) * 3.2 + rr(0.4, 1.4);
      const set = R() < 0.28 ? rr(0.5, 1.3) : rr(-0.1, 0.2);
      BLD.push({ side, z0: z, z1: z - d, d, h, floors, xf: side * (4.6 + set), wid: 14, base: pick(WALLC), prevH });
      prevH = h; z -= d + (R() < 0.12 ? rr(1.2, 2.5) : 0);
    }
  }
  const bAt = (side, z) => BLD.find(b => b.side === side && z <= b.z0 && z >= b.z1);
  const setShop = (side, z, s) => { const b = bAt(side, z); if (b) b.shop = s; };
  setShop(-1, -10.2, { type: 'noren', noren: 'らーめん', fascia: '電脳ラーメン', fbg: '#c02030', fcol: '#ffffff', ff: 'Dela Gothic One', fw: '400' });
  setShop(1, -16, { type: 'tv', fascia: '千葉電器', fbg: '#1a2a6a', fcol: '#ffe060' });
  setShop(-1, -30, { type: 'conbini', fascia: 'ハッピー24', fbg: '#28a060', fcol: '#ffffff' });
  setShop(1, -41, { type: 'pachinko', fascia: 'パチンコ 電脳', fbg: '#ffe060', fcol: '#c0102a', ff: 'Rampart One', fw: '400' });
  setShop(1, -24, { type: 'shutter', graf: 'kaneda' });
  setShop(-1, -21.5, { type: 'shutter', graf: 'rabbit' });
  setShop(-1, -44, { type: 'bar', fascia: '酒場 塵', fbg: '#101010', fcol: '#ffb050' });
  if (opt.wide) for (const z of [-1, -4, -7, -10]) setShop(1, z, { type: 'shutter', graf: z === -7 ? 'wake' : null });
  for (const b of BLD) {
    const ft = facadeTex(b), st = new THREE.MeshLambertMaterial({ map: ft.map, emissive: '#ffffff', emissiveMap: ft.emi, emissiveIntensity: 0.8 });
    let fr = DARK; if (b.h > b.prevH + 2) { const t = sideTex(b); fr = new THREE.MeshLambertMaterial({ map: t.map, emissive: '#ffffff', emissiveMap: t.emi }); }
    const mats = [DARK, DARK, DARK, DARK, fr, DARK]; mats[b.side < 0 ? 0 : 1] = st;
    boxM(b.wid, b.h, b.d, mats, b.xf + b.side * b.wid / 2, b.h / 2, b.z0 - b.d / 2);
    const bays = Math.max(1, Math.round(b.d / 2.6));
    for (let f = 1; f < b.floors; f++) for (let j = 0; j < bays; j++) if (R() < 0.14) boxM(0.34, 0.6, 0.8, lam('#b4b2ac'), b.xf - b.side * 0.17, 3.4 + (f - 1) * 3.2 + 0.5, b.z0 - (j + 0.5) * b.d / bays + rr(-0.4, 0.4));
    if (R() < 0.6) cyl(0.06, 0.06, b.h, lam('#4a4448'), b.xf - b.side * 0.08, b.h / 2, b.z0 - rr(0.3, b.d - 0.3));
    if (R() < 0.35) { cyl(0.9, 0.9, 1.6, lam('#7a7a80'), b.xf + b.side * rr(2, 6), b.h + 1.3, b.z0 - b.d / 2); }
    if (R() < 0.4) { const ax = b.xf + b.side * rr(1, 4), ah = rr(3, 6); cyl(0.04, 0.04, ah, ARM, ax, b.h + ah / 2, b.z0 - rr(1, b.d - 1)); }
  }

  // ---- signs ----
  const occ = { '-1': [], '1': [] };
  function blade(side, z, y, w, h, tex, o = {}) {
    const b = bAt(side, z), xf = b ? b.xf : side * 4.6, out = o.out ?? 0.25, cx = xf - side * (out + w / 2), cy = y + h / 2;
    boxM(w + 0.1, h + 0.1, 0.18, FRAME, cx, cy, z);
    const gm = glowMat(tex, o.box ? 0.95 : 1.08); plane(w, h, gm, cx, cy, z + 0.095);
    if (W8) { plane(w, h, gm, cx, cy, z - 0.095, Math.PI); SIGNM.push(gm); }
    for (const ay of [y + 0.3, y + h - 0.3]) boxM(out + 0.05, 0.07, 0.07, ARM, xf - side * out / 2, ay, z);
    if (o.L) plight(o.L, (o.I ?? 14) * 0.6, cx, cy, z + 1.0);
    occ[side].push([z, y, y + h]);
    return [cx, cy, z];
  }
  function flush(side, z, y, w, h, tex, o = {}) {
    const b = bAt(side, z), xf = b ? b.xf : side * 4.6;
    boxM(0.12, h + 0.1, w + 0.1, FRAME, xf - side * 0.06, y + h / 2, z);
    plane(w, h, glowMat(tex, o.box ? 0.95 : 1.05), xf - side * 0.125, y + h / 2, z, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    if (o.L) plight(o.L, (o.I ?? 12) * 0.6, xf - side * 1.2, y + h / 2, z);
    occ[side].push([z, y, y + h, w]);
    return [xf - side * 0.125, y + h / 2, z];
  }
  for (const s of SG.SIGNS) { const tex = signTexWrap(s); s.pos = (s.flush ? flush : blade)(s.s, s.z, s.y, s.w, s.h, tex, s); }
  function signTexWrap(s) { const k = Math.min(260, 1500 / Math.max(s.w, s.h)); const [c, x] = mkc(s.w * k, s.h * k); s.d(x, c.width, c.height); return ctex(c); }
  const FILL = [['寿司', '#ff4a4a'], ['酒', '#ff7a3a'], ['麻雀', '#5dff9a'], ['整体', '#7ff0ff'], ['ハッピー金融', '#ffe060'], ['ホテル', '#ff5fd2'], ['電気', '#7fb0ff'], ['中華', '#ff4040'], ['焼肉', '#ff8a3a'], ['漫画', '#ffd040'], ['とても良い寿司', '#ff6060'], ['幸福ビール', '#ffd060'], ['電脳銭湯', '#60e0ff'], ['義眼', '#b07bff'], ['居酒屋', '#ff7040'], ['新鮮', '#80ff80'], ['元気', '#ff60a0'], ['24時', '#ffffff'], ['サイバー', '#40ffe0']];
  for (const b of BLD) {
    for (let n = 0; n < 2; n++) {
      if (R() > (b.z0 < -28 ? 0.68 : 0.12)) continue;
      const [txt, col] = pick(FILL), len = [...txt].length, h = Math.min(4, Math.max(1.4, 0.72 * len + 0.6)), w = rr(0.7, 0.95), z = b.z0 - rr(0.6, b.d - 0.6), y = rr(3.6, Math.max(3.7, b.h - h - 0.5));
      if (occ[b.side].some(([oz, y0, y1]) => Math.abs(oz - z) < 2.2 && y < y1 + 0.6 && y + h > y0 - 0.6)) continue;
      blade(b.side, z, y, w, h, fillerTex(txt, col, R() < 0.35 ? 'box' : 'neon', w, h), { box: false });
    }
  }
  // posters
  POS.laugh = flush(-1, -14.2, 1.1, 0.45, 0.65, SG.posterTex('指名手配', '笑い男', '#f0f0e8', '#202060'), { box: true });
  POS.cat = flush(1, -26.2, 1.2, 0.45, 0.65, SG.posterTex('迷い猫', '生死不明', '#e8f6ff', '#0a5a8a'), { box: true });
  if (W8) { const sh = (s, z) => { const b = bAt(s, z); return b ? [b.xf - s * 0.05, 1.4, b.z0 - b.d / 2] : [s * 4.6, 1.4, z]; };
    POS.kaneda = sh(1, -24); POS.rabbit = sh(-1, -21.5); POS.tv = sh(1, -16); }
  // big ads on exposed front faces
  for (const [side, kind] of []) {
    const b = BLD.find(q => q.side === side && q.z0 < -14 && q.z0 > -60 && q.h - q.prevH > 9);
    if (!b) continue; const ah = Math.min(8, b.h - b.prevH - 1.5), aw = ah * 0.69;
    plane(aw, ah, glowMat(kind === 'wakame' ? SG.wakameTex() : SG.moonTex(), 1.05), b.xf + side * (aw / 2 + 0.8), b.h - 0.8 - ah / 2, b.z0 + 0.04);
    plight(kind === 'wakame' ? '#d0ffd0' : '#c0d0ff', 10, b.xf + side * 3, b.h - 1 - ah / 2, b.z0 + 2.5, 9);
  }
  // road sign
  cyl(0.06, 0.06, 3.9, ARM, 4.3, 1.95, -12.0);
  boxM(2.36, 1.41, 0.08, FRAME, 3.4, 3.2, -12.0); plane(2.3, 1.35, glowMat(SG.roadSignTex(), 1.0), 3.4, 3.2, -11.955);
  boxM(1.0, 0.06, 0.06, ARM, 3.9, 3.7, -12.0); boxM(1.0, 0.06, 0.06, ARM, 3.9, 2.7, -12.0);
  POS.road = [3.4, 3.2, -12.0]; obsC(4.3, -12.0, 0.15);
  if (W8) plane(2.3, 1.35, lam('#2a2833'), 3.4, 3.2, -12.045, Math.PI);
  // arch
  for (const s of [-1, 1]) cyl(0.18, 0.18, 7.3, lam('#40384a'), s * 4.1, 3.65, -31);
  boxM(9.4, 1.5, 0.45, FRAME, 0, 7.0, -31); { const am = glowMat(SG.archTex(), 1.1); plane(9.0, 1.3, am, 0, 7.0, -30.77); if (W8) plane(9.0, 1.3, am, 0, 7.0, -31.23, Math.PI); }
  for (const s of [-1, 1]) obsC(s * 4.1, -31, 0.25);
  for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 1.2), toneMapped: false })); m.position.set(-4.6 + i * 0.4, 7.82, -31); root.add(m); }
  plight('#ff4fa0', 18, -2, 6.4, -29.8, 12); plight('#40e8ff', 18, 2.4, 6.4, -29.8, 12);
  plane(0.4, 0.58, glowMat(SG.posterTex('ネオ上野', '電脳商店街', '#ffe060', '#c01030'), 1.0), -4.1, 2.2, -30.8);
  // vending machines (left) + origami unicorn
  { const b = bAt(-1, -11.5), xf = b ? b.xf : -4.6;
    for (const vz of [-11.0, -12.0]) { const mats = [new THREE.MeshBasicMaterial({ map: vendTex(), color: new THREE.Color().setScalar(0.9), toneMapped: false }), DARK, DARK, DARK, DARK, DARK]; boxM(0.75, 1.83, 0.95, mats, xf + 0.42, 0.915, vz); }
    plight('#dfefff', 6, xf + 1.4, 1.3, -11.5, 6); obsBox(xf, xf + 0.85, -12.55, -10.45);
    POS.unicorn = [0.1, 0.25, -6.6];
    const ug = new THREE.Group(), um = lam('#f4f4f0', { side: THREE.DoubleSide }), tri = (pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); ug.add(new THREE.Mesh(g, um)); };
    tri([[0, 0.05, 0], [0.12, 0.06, 0.02], [0.06, 0.1, -0.02]]); tri([[0.12, 0.06, 0.02], [0.16, 0.14, 0], [0.1, 0.1, 0.01]]); tri([[0.16, 0.14, 0], [0.2, 0.2, 0], [0.15, 0.13, 0.02]]); tri([[0.01, 0.05, 0], [0.02, 0, 0.01], [0.04, 0.05, 0]]); tri([[0.1, 0.06, 0], [0.11, 0, 0.01], [0.12, 0.06, 0]]);
    ug.position.set(0.1, 0.01, -6.6); ug.rotation.y = 0.5; ug.scale.setScalar(2.2); root.add(ug);
    // phone booth
    const pb = bAt(-1, -13.7), px = (pb ? pb.xf : -4.6) + 0.75;
    boxM(0.95, 2.25, 0.95, new THREE.MeshLambertMaterial({ color: '#9fffd0', transparent: true, opacity: 0.35, emissive: '#2a8a5a', emissiveIntensity: 0.6 }), px, 1.125, -13.7);
    boxM(0.25, 0.4, 0.2, lam('#20a060'), px - 0.3, 1.3, -13.7);
    plane(0.9, 0.3, glowMat(SG.phoneTex(), 1.2), px, 2.4, -13.22); plight('#a0ffd0', 5, px + 0.8, 1.5, -13.7, 6);
    POS.phone = [px, 1.3, -13.7]; obsBox(px - 0.5, px + 0.5, -14.2, -13.2);
  }
  // yatai (oden) on the right
  { const yx = 2.3, yz = -18;
    boxM(1.0, 0.9, 1.9, lam('#6a4a30'), yx, 0.7, yz); boxM(1.25, 0.08, 2.0, lam('#8a6a48'), yx - 0.1, 1.18, yz);
    for (const [dx, dz] of [[-0.45, 0.9], [-0.45, -0.9], [0.45, 0.9], [0.45, -0.9]]) boxM(0.06, 1.0, 0.06, lam('#5a3a28'), yx + dx, 1.7, yz + dz);
    boxM(1.4, 0.1, 2.2, lam('#7a2a20'), yx, 2.22, yz);
    plane(1.9, 0.6, glowMat(SG.oden(), 0.9), yx - 0.62, 1.88, yz, -Math.PI / 2);
    for (const dz of [-0.75, 0.75]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 14), glowMat(SG.lanternTex(), 1.6)); m.position.set(yx - 0.7, 1.95, yz + dz); root.add(m); }
    for (const dz of [-0.5, 0.4]) cyl(0.16, 0.16, 0.5, lam('#3a3a40'), yx - 1.0, 0.25, yz + dz);
    plight('#ff9050', 4, yx - 1.2, 1.7, yz, 6); obsBox(yx - 1.2, yx + 0.65, yz - 1.1, yz + 1.1);
    // traffic cones + manhole steam
    for (const [cx, cz] of []) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.7, 12), lam('#ff6a20')); c.position.set(cx, 0.35, cz); root.add(c); }
  }
  // utility poles + wires
  const tube = (a, b, sag, r = 0.016) => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); } root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 4), WIREM)); };
  const PZ = [-8.2, -21.0, -33.5, -47, -63, -90, -105, -120];
  for (const s of [-1, 1]) {
    PZ.forEach((pz, i) => {
      const px = s * 4.0; cyl(0.13, 0.17, 10.5, lam('#5a5660'), px, 5.25, pz); boxM(1.5, 0.12, 0.12, lam('#4a4650'), px, 9.7, pz); obsC(px, pz, 0.22);
      if (R() < 0.45) cyl(0.28, 0.28, 0.85, lam('#6a6a72'), px - s * 0.35, 7.6, pz);
      const nz = PZ[i + 1]; if (nz !== undefined) { for (const dx of [-0.65, 0, 0.65]) tube([px + dx, 9.76, pz], [px + dx, 9.76, nz], rr(0.3, 0.6)); tube([px, 8.5, pz], [px, 8.5, nz], rr(0.5, 0.9), 0.035); }
      const b = bAt(s, pz + rr(-2, 2)); if (b) tube([px, 8.4, pz], [b.xf, rr(5, 8), pz + rr(-2, 2)], 0.2, 0.014);
    });
  }
  PZ.forEach((pz, i) => { if (i % 2 === 0) tube([-4.0, 9.7, pz], [4.0, 9.7, pz + rr(-3, 3)], rr(0.5, 0.9)); });
  // viaduct + train + banner
  boxM(120, 1.8, 7, lam('#4a4652'), 0, 9.7, -78);
  for (const px of [-16, -5.4, 5.4, 16]) boxM(1.4, 8.8, 1.4, lam('#4a4652'), px, 4.4, -78);
  boxM(120, 0.7, 0.3, lam('#3a3642'), 0, 10.95, -74.6);
  { const m = boxM(60, 3, 2.9, [DARK, DARK, DARK, DARK, new THREE.MeshBasicMaterial({ map: SG.trainTex(), color: new THREE.Color().setScalar(0.95), toneMapped: false }), DARK], 8, 12.1, -78); ANIM.train = m; }
  plane(16, 1.6, glowMat(SG.bannerTex(), 1.15), 0, 9.7, -74.48); plight('#fff0d0', 14, 0, 8, -72, 14);
  POS.banner = [0, 9.7, -74.5];
  for (const px of [-5.4, 5.4]) obsC(px, -78, 0.8);
  // far megatowers
  const TW = [[30, -330, 40, 210, 'tofu'], [-45, -360, 36, 260, 'dennou'], [-110, -400, 45, 230], [95, -420, 50, 280], [-15, -460, 40, 200], [150, -380, 40, 170], [-170, -350, 40, 160]];
  for (const [tx, tz, tw, th, kind] of TW) {
    const t = towerTex(tw, th), mat = new THREE.MeshLambertMaterial({ map: t.map, emissive: '#ffffff', emissiveMap: t.emi });
    boxM(tw, th, tw * 0.8, [mat, mat, DARK, DARK, mat, mat], tx, th / 2, tz);
    if (kind === 'tofu') { plane(30, 6, glowMat(SG.tofuTex(), 2.2, { blending: THREE.AdditiveBlending, transparent: true, fog: false }), tx, th - 20, tz + tw * 0.4 + 0.5); POS.tofu = [tx, th - 20, tz + tw * 0.4 + 0.5]; }
    if (kind === 'dennou') { plane(9, 34, glowMat(SG.dennouTex(), 1.8, { fog: false }), tx + tw * 0.25, th * 0.62, tz + tw * 0.4 + 0.5); }
  }
  // blimp
  { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), lam('#5a5866')); hull.scale.set(14, 3.6, 3.6); g.add(hull);
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.2), glowMat(SG.blimpTex(), 1.15)); ad.position.set(0, -0.3, 3.62); g.add(ad);
    for (const lx of [-13, 13]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.4, 0.4), toneMapped: false })); l.position.set(lx, 0, 0); g.add(l); }
    g.position.set(6, 45, -85); g.rotation.y = -0.1; root.add(g); ANIM.blimp = g; POS.blimp = [6, 45, -85]; }
  // hologram nautilus
  { const g = new THREE.Group(), hm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.1, 1.3), transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), lm = new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 1.6, 1.8), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const parts = [[new THREE.SphereGeometry(1, 20, 10), [9, 1.6, 1.6], [0, 0, 0]], [new THREE.BoxGeometry(2.2, 1.4, 1.0), [1, 1, 1], [1, 1.7, 0]], [new THREE.ConeGeometry(0.5, 3.4, 8), [1, 1, 1], [10.5, 0, 0]], [new THREE.BoxGeometry(0.2, 2.4, 0.2), [1, 1, 1], [-8.4, 0, 0]], [new THREE.BoxGeometry(0.2, 0.2, 3.6), [1, 1, 1], [-8.4, 0, 0]]];
    for (const [geo, sc, pos] of parts) { const m = new THREE.Mesh(geo, hm); m.scale.set(...sc); m.position.set(...pos); if (geo.type === 'ConeGeometry') m.rotation.z = -Math.PI / 2; g.add(m); const l = new THREE.LineSegments(new THREE.WireframeGeometry(geo), lm); l.scale.copy(m.scale); l.position.copy(m.position); l.rotation.copy(m.rotation); g.add(l); }
    const tx = new THREE.Mesh(new THREE.PlaneGeometry(15, 2.4), glowMat(SG.holoTex(), 1.5, { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); tx.position.set(0.5, 20.6, -43); root.add(tx); HIDE.push(tx);
    g.position.set(0.5, 16.4, -45); g.rotation.y = 1.0; g.scale.setScalar(0.8); root.add(g); HIDE.push(g);
    ANIM.holo = { g, tx, hm, lm }; POS.holo = [0.5, 17.5, -45]; }
  // ---- pedestrians (human-ish proportions) ----
  const COAT = ['#2a2632', '#3a2c2a', '#232a34', '#40343c', '#262830', '#4a3c30', '#3a3a44'];
  const PEDS = [[-3.2, -10.4, 'dark', 1], [2.0, -16.4, 'clear', 1], [-1.6, -17.8, 'led', 0], [0.4, -21, 'dark', 1], [-2.4, -24, 'clear', 0], [1.4, -28, 'led', 1], [-0.8, -32, 'none', 1], [2.6, -35, 'dark', 0], [0.0, -39, 'clear', 1], [-1.8, -44, 'led', 1], [1.8, -50, 'dark', 0], [-0.4, -57, 'dark', 1], [0.9, -64, 'clear', 1]];
  const bodyGeo = new THREE.LatheGeometry([[0.001, 0.6], [0.2, 0.6], [0.24, 0.76], [0.23, 1.0], [0.21, 1.2], [0.245, 1.37], [0.2, 1.45], [0.09, 1.5], [0.055, 1.55]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
  for (const [px, pz, umb, away] of PEDS) {
    const g = new THREE.Group(); g.position.set(px, Math.abs(px) > 3.0 ? 0.15 : 0, pz); g.rotation.y = away ? Math.PI + rr(-0.35, 0.35) : rr(-0.35, 0.35); g.scale.setScalar(rr(0.93, 1.06)); root.add(g);
    const coat = lam(pick(COAT)), dark = lam('#141218'), hair = lam('#16121a'), st = rr(0.12, 0.32);
    const legs = [];
    for (const [sx, a] of [[-0.09, st], [0.09, -st]]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.7, 4, 8), dark); leg.position.set(sx, 0.42, 0); leg.rotation.x = a; g.add(leg);
      legs.push([leg, boxM(0.1, 0.07, 0.24, dark, sx, 0.04, 0.05 - Math.sin(a) * 0.42, g)]);
    }
    PEDL.push({ g, legs, away, umb, phase: st * 7 });
    const body = new THREE.Mesh(bodyGeo, coat); body.scale.z = 0.7; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), hair); head.position.set(0, 1.66, 0); g.add(head);
    if (umb === 'none') { const hood = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), coat); hood.position.set(0, 1.66, -0.01); g.add(hood); }
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), coat); armL.position.set(-0.25, 1.15, 0); armL.rotation.z = 0.1; armL.rotation.x = -st * 0.6; g.add(armL);
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), coat);
    if (umb !== 'none') { armR.position.set(0.2, 1.3, 0.12); armR.rotation.x = -1.0; } else { armR.position.set(0.25, 1.15, 0); armR.rotation.z = -0.1; armR.rotation.x = st * 0.6; }
    g.add(armR);
    if (R() < 0.4) boxM(0.08, 0.24, 0.3, dark, -0.3, 0.88, 0, g);
    if (umb !== 'none') {
      cyl(0.011, 0.011, 0.85, dark, 0.12, 1.75, 0.2, g);
      const um = umb === 'clear' ? new THREE.MeshLambertMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.3, depthWrite: false }) : lam(pick(['#1c1a24', '#2a1a2a', '#1a2430', '#3a1e28']));
      const u = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), um); u.scale.y = 0.6; u.position.set(0.1, 1.86, 0.15); g.add(u);
      if (umb === 'led') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.543, 0.016, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(...pick([[3, 0.4, 1.8], [0.4, 2.4, 3]])), toneMapped: false })); t.rotation.x = Math.PI / 2; t.position.set(0.1, 1.86 + 0.084, 0.15); g.add(t); }
    }
  }
  // ---- trash ----
  const BAGC = [['#1a1c24', 1], ['#d8dade', 0.85], ['#c8d0e0', 0.8], ['#2a3a5a', 1], ['#e0d890', 0.85]];
  const curb = x => (Math.abs(x) > 3.0 ? 0.15 : 0);
  function bag(x, z, s) {
    const geo = new THREE.SphereGeometry(0.3, 12, 9), p = geo.attributes.position, sd = rr(0, 50);
    for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), k = 1 + 0.35 * (vnoise(vx * 6 + sd, vy * 6 + vz * 4) - 0.5); p.setXYZ(i, vx * k, vy * k, vz * k); }
    geo.computeVertexNormals(); const [c, op] = pick(BAGC), mat = new THREE.MeshLambertMaterial({ color: c, transparent: op < 1, opacity: op });
    const m = new THREE.Mesh(geo, mat); m.scale.set(s, s * 0.8, s); m.position.set(x, 0.22 * s + curb(x), z); m.rotation.y = rr(0, 3); root.add(m);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.14 * s, 6), mat); knot.position.set(x, m.position.y + 0.26 * s, z); root.add(knot);
  }
  function cardboard(x, z, w, h, d, ry) { const m = boxM(w, h, d, lam('#8a6a48'), x, h / 2 + curb(x), z); m.rotation.y = ry; }
  { const dx = 3.5, dz = -13.5, dm = lam('#2a4a3a');
    boxM(2.0, 1.25, 1.1, [dm, dm, dm, DARK, new THREE.MeshLambertMaterial({ map: SG.dumpsterTex(), emissive: '#ffffff', emissiveMap: SG.dumpsterTex(), emissiveIntensity: 0.3 }), DARK], dx, 0.15 + 0.625, dz);
    boxM(2.06, 0.08, 1.16, lam('#1a2a22'), dx, 0.15 + 1.29, dz);
    for (let i = 0; i < 7; i++) bag(rr(2.6, 4.4), dz + rr(0.75, 1.6), rr(0.8, 1.15));
    cardboard(2.8, dz + 1.4, 0.55, 0.4, 0.45, 0.4); cardboard(4.1, dz + 1.9, 0.5, 0.35, 0.4, -0.3);
    POS.dumpster = [dx, 0.8, dz]; obsBox(dx - 1.05, dx + 1.1, dz - 0.6, dz + 2.1); }
  for (const [cx, cz, n] of [[-3.5, -12.8, 3], [-3.7, -18.6, 4], [3.7, -25.5, 3], [-3.6, -29, 2], [3.6, -40, 3], [-3.6, -47, 3]]) {
    obsC(cx, cz, 0.55);
    for (let i = 0; i < n; i++) bag(cx + rr(-0.4, 0.4), cz + rr(-0.6, 0.6), rr(0.8, 1.1));
    if (R() < 0.7) cardboard(cx + rr(-0.3, 0.3), cz + rr(-0.5, 0.5), 0.5, 0.36, 0.42, rr(0, 1));
  }
  for (let i = 0; i < 34; i++) {
    const x = rr(-2.7, 2.7), z = rr(-5.5, -26);
    if (R() < 0.5) { const c = cyl(0.033, 0.033, 0.12, lam(pick(['#c03030', '#3070c0', '#d0d0d0', '#40a050'])), x, 0.033, z); c.rotation.z = Math.PI / 2; c.rotation.y = rr(0, 3); }
    else { const p = new THREE.Mesh(new THREE.PlaneGeometry(rr(0.15, 0.3), rr(0.2, 0.35)), lam(pick(['#e8e4da', '#f0e8c0', '#d8e0e8']), { side: THREE.DoubleSide })); p.rotation.x = -Math.PI / 2; p.rotation.z = rr(0, 3); p.position.set(x, 0.012, z); root.add(p); }
  }
  // ---- cross-street banner + arch sign ----
  { const bz = -12.6; tube([-4.7, 5.15, bz], [4.7, 5.15, bz], 0.05, 0.012);
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({ map: SG.ghostTex(), color: new THREE.Color().setScalar(0.85), side: THREE.DoubleSide })); bn.position.set(-0.9, 4.6, bz); root.add(bn); POS.ghost = [-0.9, 4.6, bz]; }
  boxM(3.1, 0.66, 0.1, FRAME, 0, 5.9, -30.8); plane(3.0, 0.6, glowMat(SG.psychoTex(), 1.0), 0, 5.9, -30.74); POS.psycho = [0, 5.9, -30.74];
  for (const hx of [-1.3, 1.3]) boxM(0.04, 0.5, 0.04, ARM, hx, 6.4, -30.8);
  // steam + humid haze
  const soft = softTex();
  for (const [sx, sy, sz, sc, op] of [[0.8, 1.2, -8.6, 3.2, 0.12], [1.0, 2.6, -9.2, 4.5, 0.08], [2.0, 2.9, -18, 3.5, 0.28], [-3.6, 3.4, -14.5, 3, 0.16], [3.8, 5, -27, 4, 0.14], [0, 3, -45, 22, 0.05], [0, 6, -70, 34, 0.045], [-2, 1.5, -25, 12, 0.04]]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#e0d4f0', transparent: true, opacity: op, depthWrite: false })); s.position.set(sx, sy, sz); s.scale.set(sc, sc, 1); root.add(s); HIDE.push(s);
  }
  // rain
  { const n = 3200, pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rr(-6, 6), y = rr(0, 22), z = rr(-1.5, -40), L = rr(0.35, 0.7); pos.set([x, y, z, x + 0.04, y - L, z + 0.03], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#b0c0e8', transparent: true, opacity: 0.2, depthWrite: !W8 })); root.add(rain); HIDE.push(rain); ANIM.rain = rain; }
  // walk mode: close the street behind the start point with one more facade
  if (W8) {
    const b = { side: -1, z0: 0, z1: -10, d: 10, h: 17.8, floors: 5, xf: 0, wid: 14, base: '#5e6474', prevH: 0, shop: { type: 'shutter', graf: 'wake' } };
    const ft = facadeTex(b), fm = new THREE.MeshLambertMaterial({ map: ft.map, emissive: '#ffffff', emissiveMap: ft.emi, emissiveIntensity: 0.8 });
    boxM(10, b.h, 6, [DARK, DARK, DARK, DARK, DARK, fm], 0, b.h / 2, 7); POS.wake = [0, 1.4, 4];
    for (const [txt, col, x, y] of [['電脳銭湯', '#60e0ff', -2.7, 4.6], ['ホテル', '#ff5fd2', 2.8, 6.8], ['24時', '#ffffff', 1.2, 10.4]]) {
      const h = 0.72 * [...txt].length + 0.6, w = 0.9;
      boxM(w + 0.1, h + 0.1, 0.12, FRAME, x, y + h / 2, 3.93);
      const gm = glowMat(fillerTex(txt, col, 'neon', w, h), 1.08); plane(w, h, gm, x, y + h / 2, 3.86, Math.PI); SIGNM.push(gm);
      plight(col, 9, x, y + h / 2, 2.4, 9);
    }
    plight('#ffb070', 8, 0, 3.4, 2.0, 9);
    obsBox(-5, 5, 3.6, 10);
  }
  return { scene, root, cam, HIDE, OBS, PEDL, SIGNM, POS, ANIM, BLD };
}
