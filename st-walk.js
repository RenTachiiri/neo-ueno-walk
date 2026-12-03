import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { tick } from './st-lib.js';
import { buildScene } from './st-scene.js';
import * as SG from './st-signs.js';

// ---------------------------------------------------------------- setup
const $ = id => document.getElementById(id);
const say = s => { const e = $('load'); if (e) e.textContent = s; };
const TOUCH = matchMedia('(pointer: coarse)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};
const KEY = 'neo-ueno-walk-found-v1';
const found = new Set(store.get(KEY, []));

const TXT = '電脳ラーメン学術バーQ4F24h義体クリニック猫カフェシュレディンガー営業中かつ休業中WIREDネットカフェ接続1h¥500カラオケ質屋占い量子もつれ記憶旅行のリコール社RECALLサイバー寿司格子計算承ります薬ドラッグカプセル旅館バベル図書館全冊在庫アリ中古ボディ買取SLEEVE酒三体ゲームVR稼働中パチンコ電脳化手術ゲームセンター↑←→ネオ東京千葉シティナイトシティNeoTkyChibaCityNightkm,上野商店街NEO-UENOCYBERARCADE色相チェック実施中おでんらーめん千葉電器順列都市塵理論分譲中PERMUTATIONオフワールド移住者募集中ノーチラス号体験海底二万里超強力わかめ毎日食べよう月面旅行ご予約受付中LUNATOURSTOFUSAKA豆腐坂麻雀整体金融ホテル電気中華焼肉元気新鮮市場義眼銭湯居酒屋漫画時ハッピーとても良い幸福ビール電話KANEDAWAKEUPFOLLOW｜ゴーストハック注意日本語版サイバーパンクを語る夜（上野）途中参加歓迎／#でSF@stigma_foolish、。0123456789:.–生活つめた～いあったか～い酒場やきとりうどんすし24SFから始める学術交流ゴーストハックに注意！ネオ上野警察署公安局指名手配笑い男迷い猫生死不明';
const FAM = [['800', 'Saira Extra Condensed'], ['600', 'Saira Extra Condensed'], ['400', 'Dela Gothic One'], ['900', 'Zen Kaku Gothic New'], ['700', 'Zen Kaku Gothic New'], ['400', 'Rampart One'], ['400', 'RocknRoll One'], ['400', 'DotGothic16'], ['400', 'Yusei Magic'], ['900', 'Zen Old Mincho'], ['400', 'Train One'], ['900', 'Orbitron'], ['700', 'Orbitron']];

// ---------------------------------------------------------------- shaders
const NOISE = /* glsl */`
float hsh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hsh(i), hsh(i + vec2(1, 0)), u.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), u.x), u.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s / .9375; }
`;

// wet asphalt: additive, rippled, vertically smeared mirror of the street
const WetShader = {
  name: 'WetShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, strength: { value: 0.42 } },
  vertexShader: /* glsl */`uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float time, strength; varying vec4 vUv; varying vec3 vW;
    ${NOISE}
    void main(){
      vec2 p = vW.xz;
      float pud = smoothstep(0.47, 0.6, fb(p * 0.3 + 3.1));
      float rough = 1.0 - pud * 0.8;
      vec2 rip = (vec2(vn(p * 7.0 + vec2(time * 1.3, 0.)), vn(p * 7.0 + vec2(4.0, -time * 1.1))) - 0.5) * 0.014 * rough;
      vec3 acc = vec3(0.);
      for (int i = 0; i < 6; i++) { vec4 q = vUv; q.xy += (rip + vec2(0., float(i) * 0.009 * rough)) * q.w; acc += texture2DProj(tDiffuse, q).rgb; }
      acc /= 6.0;
      gl_FragColor = vec4(acc * strength * (0.14 + 0.86 * pud), 1.0);
    }`,
};

// pen-and-wash post: ink from depth creases, soft wash, granulation, deckled paper margin
const InkShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, res: { value: new THREE.Vector2(1, 1) }, cameraNear: { value: 0.1 }, cameraFar: { value: 1500 }, time: { value: 0 }, amount: { value: 1 }, boil: { value: 1 } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`#include <packing>
    uniform sampler2D tDiffuse, tDepth; uniform vec2 res; uniform float cameraNear, cameraFar, time, amount, boil; varying vec2 vUv;
    ${NOISE}
    float vz(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cameraNear, cameraFar); }
    float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
    void main(){
      vec2 px = 1.0 / res, q = vUv * res;
      float sc = res.y / 900.;
      float bt = floor(time * 4.0) * 3.7 * boil;
      vec2 wob = (vec2(fb(q / (70. * sc) + bt), fb(q / (70. * sc) + 5.3 + bt)) - .5) * 3.0 * sc * px;
      vec2 uv = vUv + wob;
      float z0 = vz(uv);
      float s = (z0 < 10. ? 1.6 : 1.0) * max(1., sc);
      float zl = vz(uv - vec2(px.x * s, 0.)), zr = vz(uv + vec2(px.x * s, 0.)), zu = vz(uv + vec2(0., px.y * s)), zd = vz(uv - vec2(0., px.y * s));
      float i0 = 1. / z0;
      float lap = abs(1. / zl + 1. / zr + 1. / zu + 1. / zd - 4. * i0) / i0;
      float e = smoothstep(0.012, 0.05, lap) * exp(-z0 * 0.013);
      e *= 0.7 + 0.3 * vn(q / (5. * sc) + bt);
      vec2 w2 = (vec2(fb(q / (160. * sc)), fb(q / (160. * sc) + 7.7)) - .5) * 2.6 * sc * px * amount;
      vec3 base = texture2D(tDiffuse, vUv + w2).rgb;
      vec2 r = 2.0 * sc * px;
      vec3 a = texture2D(tDiffuse, vUv + w2 + vec2(r.x, .4 * r.y)).rgb, b = texture2D(tDiffuse, vUv + w2 + vec2(-.4 * r.x, r.y)).rgb,
           c = texture2D(tDiffuse, vUv + w2 - vec2(r.x, .4 * r.y)).rgb, d = texture2D(tDiffuse, vUv + w2 - vec2(-.4 * r.x, r.y)).rgb;
      vec3 col = mix(base, (a + b + c + d) * .25, .22 * amount);
      float lg = length(vec2(lum(a) - lum(c), lum(b) - lum(d)));
      col *= 1. - amount * .3 * smoothstep(.05, .3, lg);
      float gr = fb(q / (2.3 * sc)), paper = fb(q / (1.3 * sc) + 11.);
      col *= 1. - amount * .18 * (gr - .5);
      col = mix(col, vec3(.06, .045, .09), clamp(e, 0., 1.) * .85 * amount);
      col *= mix(1., .93 + .1 * paper, amount);
      col *= 1. - .25 * amount * pow(length(vUv - .5) * 1.3, 2.2);
      float m = min(res.x, res.y), dE = min(min(q.x, res.x - q.x), min(q.y, res.y - q.y));
      float bw = m * (.012 + .014 * fb(vec2(q.x + q.y, q.x - q.y) / (90. * sc)));
      float pm = smoothstep(bw - 1., bw + 1., dE);
      vec3 pc = vec3(.93, .895, .835) * (.95 + .05 * paper);
      col = mix(col, pc, (1. - pm) * amount);
      gl_FragColor = vec4(col, 1.);
    }`,
};

const SkyMat = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  vertexShader: /* glsl */`varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
  fragmentShader: /* glsl */`varying vec3 vD;
    void main(){ float y = vD.y;
      vec3 c0 = vec3(.227, .141, .314), c1 = vec3(.478, .251, .408), c2 = vec3(.231, .129, .322), c3 = vec3(.102, .071, .204);
      vec3 c = y < .12 ? mix(c0, c1, smoothstep(0., .12, y)) : y < .45 ? mix(c1, c2, smoothstep(.12, .45, y)) : mix(c2, c3, smoothstep(.45, 1., y));
      gl_FragColor = vec4(pow(c, vec3(2.2)), 1.); }`,
});

// ---------------------------------------------------------------- the easter eggs
const sg = (s, z) => SG.SIGNS.find(q => q.s === s && q.z === z)?.pos;
function spotList(P) {
  return [
    { id: 'wakame', name: '超強力わかめ', work: 'ブレードランナー', note: '街頭広告の「強力わかめ」', hint: '左の看板・手前', p: sg(-1, -10.2) },
    { id: 'moon', name: '月面旅行 ご予約受付中', work: 'サイバーパンク エッジランナーズ', note: 'いつか月へ行くという夢', hint: '右の看板・手前', p: sg(1, -13.8) },
    { id: 'road', name: '行き先標識', work: 'AKIRA／ニューロマンサー／サイバーパンク2020', note: 'ネオ東京、千葉シティ、ナイトシティ', hint: '右の歩道', p: P.road },
    { id: 'tv', name: '千葉電器の砂嵐', work: 'ニューロマンサー', note: '冒頭の「空きチャンネルの色」の空', hint: '右の店先', p: P.tv, d: 12 },
    { id: 'phone', name: '電話ボックス', work: 'マトリックス', note: '鳴る電話が現実への出口', hint: '左の歩道', p: P.phone, d: 14 },
    { id: 'rabbit', name: '白ウサギの落書き', work: 'マトリックス', note: '白ウサギについて行け', hint: '左のシャッター', p: P.rabbit, d: 14 },
    { id: 'kaneda', name: 'KANEDA', work: 'AKIRA', note: 'シャッターに金田の名前', hint: '右のシャッター', p: P.kaneda, d: 14 },
    { id: 'dump', name: 'ゴミ箱の落書き', work: 'AKIRA／マトリックス', note: 'KANEDA、白ウサギ、FOLLOW、WAKE UP', hint: '右の歩道', p: P.dumpster, d: 10 },
    { id: 'wake', name: 'WAKE UP', work: 'マトリックス', note: '行き止まりのシャッター', hint: 'ふり返る', p: P.wake, d: 16 },
    { id: 'unicorn', name: '折り紙のユニコーン', work: 'ブレードランナー', note: 'ガフが置いていく折り紙', hint: '足もと', p: P.unicorn, d: 7, ang: 15 },
    { id: 'blimp', name: 'オフワールド移住者募集中', work: 'ブレードランナー', note: '空をゆく広告飛行船', hint: '空', p: P.blimp, d: 110, ang: 9 },
    { id: 'gitai', name: '義体クリニック', work: '攻殻機動隊', note: '体の修理は町医者で', hint: '左の看板', p: sg(-1, -15.5) },
    { id: 'ghost', name: 'ゴーストハックに注意！', work: '攻殻機動隊', note: 'ネオ上野警察署の横断幕', hint: '頭上', p: P.ghost },
    { id: 'laugh', name: '指名手配 笑い男', work: '攻殻機動隊 S.A.C.', note: '壁の手配書', hint: '左の壁の貼り紙', p: P.laugh, d: 9, ang: 14 },
    { id: 'wired', name: 'WIRED ネットカフェ', work: 'serial experiments lain', note: '接続 1h ¥500', hint: '左の看板', p: sg(-1, -27) },
    { id: 'psycho', name: '色相チェック実施中', work: 'PSYCHO-PASS', note: '公安局の検問', hint: 'アーチの下', p: P.psycho },
    { id: 'recall', name: '記憶旅行のリコール社', work: 'トータル・リコール', note: '行かなくても思い出は買える', hint: '右の看板', p: sg(1, -33) },
    { id: 'sleeve', name: 'SLEEVE 中古ボディ買取', work: 'オルタード・カーボン', note: '体は着替えるもの', hint: '右の看板', p: sg(1, -22.5) },
    { id: 'holo', name: 'ノーチラス号 体験VR', work: '海底二万里（VOL.1）', note: '空に浮かぶホログラム', hint: '空', p: P.holo, d: 70, ang: 14 },
    { id: 'santai', name: '三体ゲーム VR', work: '三体（VOL.1）', note: '稼働中', hint: '右の看板', p: sg(1, -18) },
    { id: 'perm', name: '順列都市 塵理論分譲中', work: '順列都市（VOL.1）', note: '高架の横断幕', hint: '奥の高架', p: P.banner, d: 60 },
    { id: 'babel', name: 'バベル図書館 全冊在庫アリ', work: 'ボルヘス「バベルの図書館」', note: 'ありうる本がすべてある', hint: '右の看板・高い所', p: sg(1, -18.5) },
    { id: 'neko', name: '猫カフェ シュレディンガー', work: 'シュレディンガーの猫', note: '営業中かつ休業中', hint: '右の看板', p: sg(1, -25) },
    { id: 'maigo', name: '迷い猫 生死不明', work: 'シュレディンガーの猫', note: '箱を開けるまでわからない', hint: '右の壁の貼り紙', p: P.cat, d: 9, ang: 14 },
    { id: 'uranai', name: '占い 量子もつれ', work: '量子力学', note: '二人の運命は離れていても相関', hint: '左の看板・奥', p: sg(-1, -44) },
    { id: 'q', name: '学術バーQ 4F', work: 'SF NIGHT 会場', note: '12月8日はここで', hint: '左の看板・高い所', p: sg(-1, -23) },
    { id: 'tofu', name: 'TOFUSAKA', work: 'サイバーパンク2020の荒坂', note: '遠くの摩天楼のロゴ', hint: 'はるか遠く', p: P.tofu, d: 800, ang: 4 },
  ].filter(s => s.p);
}

// ---------------------------------------------------------------- audio (synthesised rain)
let actx = null, master = null;
function startAudio() {
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0; master.connect(actx.destination);
    const mk = (fn) => { const n = actx.sampleRate * 4, buf = actx.createBuffer(2, n, actx.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = fn(w, b); d[i] = b; } } const s = actx.createBufferSource(); s.buffer = buf; s.loop = true; return s; };
    const hiss = mk(w => w), rumble = mk((w, b) => (b + 0.02 * w) / 1.02);
    const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    const g1 = actx.createGain(); g1.gain.value = 0.09;
    hiss.connect(hp).connect(lp).connect(g1).connect(master);
    const lp2 = actx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 260;
    const g2 = actx.createGain(); g2.gain.value = 1.1;
    rumble.connect(lp2).connect(g2).connect(master);
    hiss.start(); rumble.start();
  } catch { actx = null; }
}
function setAudio(on) {
  if (on) startAudio();
  if (!actx) return;
  if (on) actx.resume();
  master.gain.setTargetAtTime(on ? 1 : 0, actx.currentTime, 0.4);
}

// ---------------------------------------------------------------- main
async function main() {
  { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) { say('このブラウザでは3D表示（WebGL）が使えません。PCかスマホのChrome・Safariで開いてください。'); return; } }
  say('フォントを読み込み中…');
  await Promise.race([Promise.all(FAM.map(([w, f]) => document.fonts.load(`${w} 40px "${f}"`, TXT))), new Promise(r => setTimeout(r, 9000))]);
  say('街を建設中…（数秒かかります）');
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));
  const S = buildScene(innerWidth, innerHeight, { walk: true });
  const { scene, cam } = S;
  cam.fov = 68; cam.rotation.order = 'YXZ';
  scene.background = null;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), SkyMat()); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  S.root.traverse(o => {
    const p = o.geometry?.parameters;
    if (o.isMesh && p && p.width === 120 && o.geometry.type === 'BoxGeometry') o.scale.x = 3.6;
    // road paint (止まれ, lane lines) catches the neon: let the asphalt texture glow a little
    if (o.isMesh && o.userData.ground && o.material.map) { o.material.emissive = new THREE.Color('#ffffff'); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = o.userData.ground === 1 ? 0.2 : 0.1; o.material.needsUpdate = true; }
  });
  const SPOTS = spotList(S.POS);
  await tick();

  say('描画の準備中…');
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4);
  const composer = new EffectComposer(renderer, rt);
  composer.renderTarget2.depthTexture = new THREE.DepthTexture(4, 4);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.6, 0.9);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  const ink = new ShaderPass(InkShader); composer.addPass(ink);
  ink.uniforms.cameraNear.value = cam.near; ink.uniforms.cameraFar.value = cam.far; ink.uniforms.boil.value = REDUCE ? 0 : 1;

  const refl = new Reflector(new THREE.PlaneGeometry(6.0, 150), { textureWidth: 512, textureHeight: 512, clipBias: 0.003, shader: WetShader });
  refl.rotation.x = -Math.PI / 2; refl.position.set(0, 0.004, -60);
  Object.assign(refl.material, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  S.root.add(refl);

  // quality
  const QL = { high: '高', normal: '標準', light: '軽量' };
  let quality = store.get('neo-ueno-q', TOUCH ? 'light' : 'normal'); if (!QL[quality]) quality = 'normal';
  let PR = 1, autoQ = store.get('neo-ueno-q', null) == null;
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(PR); renderer.setSize(w, h); composer.setPixelRatio(PR); composer.setSize(w, h);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    ink.uniforms.res.value.set(Math.round(w * PR), Math.round(h * PR));
    refl.getRenderTarget().setSize(Math.max(64, Math.round(w * PR * 0.5)), Math.max(64, Math.round(h * PR * 0.5)));
  }
  function applyQuality(q, save) {
    quality = q; if (save) { store.set('neo-ueno-q', q); autoQ = false; }
    PR = q === 'high' ? Math.min(devicePixelRatio || 1, 1.6) : q === 'normal' ? Math.min(devicePixelRatio || 1, 1) : 0.7;
    refl.visible = q !== 'light';
    $('bQ').textContent = '画質 ' + QL[q];
    resize();
  }
  addEventListener('resize', resize);
  applyQuality(quality, false);

  // ink / wash toggle
  let water = store.get('neo-ueno-water', true);
  const setWater = on => { water = on; ink.uniforms.amount.value = on ? 1 : 0; $('bW').setAttribute('aria-pressed', String(on)); store.set('neo-ueno-water', on); };
  setWater(water);
  let sound = true;
  const setSound = on => { sound = on; $('bS').setAttribute('aria-pressed', String(on)); $('bS').textContent = on ? '雨音 ON' : '雨音 OFF'; if (started) setAudio(on); };

  // ---------------------------------------------------------------- player + input
  const P = { x: 0, z: 0.6, yaw: 0, pitch: 0.14, bobT: 0 };
  const keys = new Set(), joy = { id: null, f: 0, s: 0 };
  let started = false, dexOpen = false, drag = null;
  const look = (dx, dy) => { const k = TOUCH ? 0.0058 : 0.0032; P.yaw -= dx * k; P.pitch = Math.max(-1.25, Math.min(1.35, P.pitch - dy * k)); };
  canvas.addEventListener('pointerdown', e => { if (!started || dexOpen) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch {} canvas.classList.add('drag'); });
  canvas.addEventListener('pointermove', e => {
    if (document.pointerLockElement === canvas) { look(e.movementX, e.movementY); return; }
    if (!drag || e.pointerId !== drag.id) return; look(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = e => { if (drag && e.pointerId === drag.id) { drag = null; canvas.classList.remove('drag'); } };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('dblclick', () => { if (TOUCH || !started) return; try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch { /* not allowed here */ } });
  addEventListener('keydown', e => {
    if (!started) { if ((e.code === 'Enter' || e.code === 'Space') && !$('go').disabled) { e.preventDefault(); begin(); } return; }
    if (e.code === 'Tab') { e.preventDefault(); toggleDex(); return; }
    if (e.code === 'Escape' && dexOpen) { toggleDex(false); return; }
    if (dexOpen) return;
    if (e.code === 'KeyV') setWater(!water);
    if (e.code === 'KeyM') setSound(!sound);
    if (/^Arrow/.test(e.code) || e.code === 'Space') e.preventDefault();
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const stick = $('stick'), knob = $('knob');
  const joyMove = e => { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.min(1, Math.hypot(dx, dy) / 46), a = Math.atan2(dy, dx); joy.s = Math.cos(a) * m; joy.f = -Math.sin(a) * m; knob.style.transform = `translate(${Math.cos(a) * m * 40}px, ${Math.sin(a) * m * 40}px)`; };
  stick.addEventListener('pointerdown', e => { e.stopPropagation(); joy.id = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch {} joyMove(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyMove(e); });
  const joyEnd = e => { if (e.pointerId === joy.id) { joy.id = null; joy.f = joy.s = 0; knob.style.transform = ''; } };
  stick.addEventListener('pointerup', joyEnd); stick.addEventListener('pointercancel', joyEnd);

  const inObs = (x, z, r) => { for (const [x0, x1, z0, z1] of S.OBS) if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true; return false; };
  function blocked(x, z, ox, oz) {
    if (Math.abs(x) > 4.15 || z > 3.4 || z < -108) return true;
    if (inObs(x, z, 0.28) && !inObs(ox, oz, 0.28)) return true;
    for (const p of S.PEDL) { const q = p.g.position, dn = (q.x - x) ** 2 + (q.z - z) ** 2, d0 = (q.x - ox) ** 2 + (q.z - oz) ** 2; if (dn < 0.22 && dn < d0) return true; }
    return false;
  }

  // ---------------------------------------------------------------- HUD
  const reticle = $('reticle'), scanLbl = $('scan');
  const tags = [...document.querySelectorAll('.tag')];
  let toastTimer = 0;
  function toast(k, n, w, o) {
    const el = $('toast'); el.querySelector('.k').textContent = k; el.querySelector('.n').textContent = n; el.querySelector('.w').textContent = w; el.querySelector('.o').textContent = o || '';
    el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 4200);
  }
  const pad = n => String(n).padStart(2, '0');
  function renderCount() { $('cnt').textContent = `${pad(found.size)}/${pad(SPOTS.length)}`; }
  function renderDex() {
    const g = $('grid'); g.textContent = '';
    SPOTS.forEach((sp, i) => {
      const f = found.has(sp.id), li = document.createElement('li'); li.className = 'it' + (f ? ' f' : '');
      const no = document.createElement('span'); no.className = 'no'; no.textContent = `No.${pad(i + 1)}　${f ? '記録済み' : 'ヒント：' + sp.hint}`;
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = f ? sp.name : '？？？';
      li.append(no, nm);
      if (f) { const wk = document.createElement('span'); wk.className = 'wk'; wk.textContent = sp.work; const nt = document.createElement('span'); nt.className = 'nt'; nt.textContent = sp.note; li.append(wk, nt); }
      g.append(li);
    });
    $('dexCnt').textContent = `${found.size} / ${SPOTS.length}`;
    $('dexDone').hidden = found.size < SPOTS.length;
  }
  function toggleDex(force) {
    dexOpen = force ?? !dexOpen; $('dex').hidden = !dexOpen; keys.clear(); document.body.classList.toggle('dexopen', dexOpen);
    if (dexOpen) { renderDex(); if (document.pointerLockElement) document.exitPointerLock(); $('dexClose').focus(); } else canvas.focus();
  }
  function discover(sp) {
    found.add(sp.id); store.set(KEY, [...found]); renderCount();
    toast(`ネタ発見　${pad(found.size)}/${pad(SPOTS.length)}`, sp.name, sp.work, sp.note);
    if (found.size === SPOTS.length) setTimeout(() => toast('全ネタ発見', 'コンプリート！', '答え合わせは 12.8 TUE 学術バーQで', '図鑑は Tab（スマホは右上のボタン）'), 4600);
  }
  $('dexBtn').addEventListener('click', () => toggleDex(true));
  $('dexClose').addEventListener('click', () => toggleDex(false));
  $('dexReset').addEventListener('click', () => { found.clear(); store.set(KEY, []); renderCount(); renderDex(); });
  $('bW').addEventListener('click', () => setWater(!water));
  $('bS').addEventListener('click', () => setSound(!sound));
  $('bQ').addEventListener('click', () => applyQuality(quality === 'light' ? 'normal' : quality === 'normal' ? 'high' : 'light', true));
  renderCount();

  function begin() {
    if (started) return; started = true;
    $('intro').hidden = true; $('hud').hidden = false; document.body.classList.add('playing');
    if (sound) setAudio(true);
    P.yaw = 0; P.pitch = 0.14; canvas.focus();
  }
  $('go').addEventListener('click', begin);

  // ---------------------------------------------------------------- per-frame updates
  const fwd = new THREE.Vector3(), v3 = new THREE.Vector3();
  let scanT = null, scan = 0, flick = null;
  function update(dt, t) {
    // player
    let f = 0, s = 0, turn = 0;
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (started && !dexOpen) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('KeyD')) s += 1; if (keys.has('KeyA')) s -= 1;
      if (keys.has('ArrowLeft') || keys.has('KeyQ')) turn += 1; if (keys.has('ArrowRight') || keys.has('KeyE')) turn -= 1;
      f += joy.f; s += joy.s;
    }
    P.yaw += turn * 1.7 * dt;
    const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
    const sp = run ? 4.8 : 2.1, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
    const vx = (-sy * f + cy * s) * sp * dt, vz = (-cy * f - sy * s) * sp * dt;
    if (vx && !blocked(P.x + vx, P.z, P.x, P.z)) P.x += vx;
    if (vz && !blocked(P.x, P.z + vz, P.x, P.z)) P.z += vz;
    if (len > 0.05) P.bobT += dt * sp * 3.0;
    const bob = REDUCE ? 0 : Math.sin(P.bobT) * 0.028 * Math.min(1, len) * (run ? 1.4 : 1);
    if (!started) { P.yaw = Math.sin(t * 0.12) * 0.22; P.pitch = 0.16 + Math.sin(t * 0.07) * 0.05; }
    cam.position.set(P.x, 1.62 + bob, P.z); cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    sky.position.copy(cam.position);

    // pedestrians
    for (const p of S.PEDL) {
      const g = p.g;
      if (p.dir === undefined) { p.dir = p.away ? -1 : 1; p.sp = 0.95 + Math.random() * 0.35; g.rotation.y = p.away ? Math.PI : 0; p.y0 = g.position.y; }
      const x = g.position.x, z = g.position.z, nz = z + p.dir * p.sp * dt;
      let walk = true;
      if ((P.x - x) ** 2 + (P.z - nz) ** 2 < 1.2 && (P.z - z) * p.dir > 0) walk = false;
      else if (nz < -72 || nz > 2.8 || (inObs(x, nz, 0.3) && !inObs(x, z, 0.3))) { p.dir *= -1; g.rotation.y += Math.PI; walk = false; }
      if (walk) { g.position.z = nz; p.phase += dt * p.sp * 5.2; }
      const a = Math.sin(p.phase) * 0.32;
      p.legs.forEach(([leg, foot], i) => { const ai = i ? -a : a; leg.rotation.x = ai; foot.position.z = 0.05 - Math.sin(ai) * 0.42; foot.position.y = 0.04 + 0.42 * (1 - Math.cos(ai)); });
      g.position.y = p.y0 + Math.abs(Math.cos(p.phase)) * 0.018;
    }

    // city life
    const A = S.ANIM;
    if (A.rain) A.rain.position.set(0, -((t * 12) % 11), P.z + 19);
    if (A.holo) { A.holo.g.rotation.y = 1.0 + t * 0.12; const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 3.1); A.holo.hm.opacity = 0.055 * fl; A.holo.lm.opacity = 0.5 * fl; A.holo.tx.material.opacity = Math.random() < 0.015 ? 0.35 : 1; }
    if (A.train) { const c = t % 44; A.train.visible = c < 23; A.train.position.x = -205 + c * 18.5; }
    if (A.blimp) { A.blimp.position.x = 6 + Math.sin(t * 0.02) * 18; A.blimp.children.slice(-2).forEach(l => { l.visible = (t % 1.6) < 0.22; }); }
    if (!flick) flick = S.SIGNM.filter((_, i) => i % 6 === 2).map(m => ({ m, base: m.color.r, off: 0 }));
    for (const q of flick) {
      if (q.off > 0) { q.off -= dt; q.m.color.setScalar(q.base * (Math.random() < 0.5 ? 0.2 : 0.75)); if (q.off <= 0) q.m.color.setScalar(q.base); }
      else if (Math.random() < dt * 0.12) q.off = 0.06 + Math.random() * 0.4;
    }
    refl.material.uniforms.time.value = t;

    // discovery
    cam.getWorldDirection(fwd);
    let best = null, bestA = 1e9;
    if (started && !dexOpen) for (const spt of SPOTS) {
      if (found.has(spt.id)) continue;
      const dx = spt.p[0] - cam.position.x, dy = spt.p[1] - cam.position.y, dz = spt.p[2] - cam.position.z, d = Math.hypot(dx, dy, dz);
      if (d > (spt.d ?? 20)) continue;
      const ang = Math.acos(Math.min(1, (dx * fwd.x + dy * fwd.y + dz * fwd.z) / d)) * 57.2958;
      if (ang < (spt.ang ?? 11) && ang < bestA) { best = spt; bestA = ang; }
    }
    if (best && best === scanT) { scan += dt / 0.55; if (scan >= 1) { discover(best); scan = 0; scanT = null; } }
    else { scanT = best; scan = 0; }
    reticle.style.setProperty('--p', scan.toFixed(3)); reticle.classList.toggle('on', !!best); scanLbl.hidden = !best;

    // AR tags on already-found spots
    let n = 0;
    if (started && !dexOpen) for (const spt of SPOTS) {
      if (n >= tags.length) break;
      if (!found.has(spt.id)) continue;
      const dx = spt.p[0] - cam.position.x, dy = spt.p[1] - cam.position.y, dz = spt.p[2] - cam.position.z, d = Math.hypot(dx, dy, dz);
      if (d > (spt.d ?? 16)) continue;
      if ((dx * fwd.x + dy * fwd.y + dz * fwd.z) / d < 0.8) continue;
      v3.set(spt.p[0], spt.p[1], spt.p[2]).project(cam);
      if (Math.abs(v3.x) > 0.92 || Math.abs(v3.y) > 0.88) continue;
      const el = tags[n++]; el.hidden = false; el.textContent = spt.name;
      el.style.transform = `translate(${((v3.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((-v3.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%, -140%)`;
    }
    for (; n < tags.length; n++) tags[n].hidden = true;
  }

  // ---------------------------------------------------------------- loop
  say('シェーダーを準備中…'); await tick();
  update(0, 0);
  try { renderer.compile(scene, cam); } catch { /* compile lazily */ }
  const clock = new THREE.Clock();
  let acc = 0, frames = 0, shotName = null, shotDone = null, stats = '';
  const SHOT = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URLSearchParams(location.search).get('shot') : null; // dev only: local render server
  if (SHOT) renderer.info.autoReset = false;
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    update(dt, t);
    const tgt = composer.readBuffer;
    if (SHOT) renderer.info.reset();
    renderer.setRenderTarget(tgt); renderer.render(scene, cam);
    if (SHOT) stats = renderer.info.render.calls + '-tri-' + renderer.info.render.triangles;
    ink.uniforms.tDepth.value = tgt.depthTexture; ink.uniforms.time.value = t;
    composer.render(dt);
    if (shotName) { const nm = shotName; shotName = null; canvas.toBlob(b => fetch('/upload?name=' + nm, { method: 'POST', body: b }).then(() => shotDone && shotDone()), 'image/png'); }
    // step quality down once or twice if the machine struggles
    if (autoQ && started) { acc += dt; frames++; if (acc > 2.5) { const fps = frames / acc; acc = 0; frames = 0; if (fps < 26 && quality !== 'light') { applyQuality(quality === 'high' ? 'normal' : 'light', false); toast('設定', `画質を「${QL[quality]}」に下げました`, '右下のボタンで変更できます', ''); } else if (fps >= 26) autoQ = false; } }
  }
  frame();
  say('準備完了');
  const go = $('go'); go.disabled = false; go.textContent = '歩きはじめる';
  window.__walk = { S, P, cam, renderer, SPOTS, found, begin, toggleDex };

  // dev-only: ?shot=name:x,z,yaw,pitch[,water];...  renders fixed views and posts them to the local render server
  if (SHOT) {
    autoQ = false; const q = new URLSearchParams(location.search).get('q'); if (q && QL[q]) applyQuality(q, false);
    begin(); setAudio(false);
    for (const item of SHOT.split(';')) {
      const [nm, args] = item.split(':'), [x, z, yaw, pitch, w] = args.split(',').map(Number);
      P.x = x; P.z = z; P.yaw = yaw; P.pitch = pitch; setWater(w !== 0);
      for (let i = 0; i < 6; i++) await new Promise(r => requestAnimationFrame(r));
      await new Promise(r => { shotDone = r; shotName = `walk-${nm}.png`; });
    }
    await fetch('/upload?name=walk-calls-' + stats + '.png', { method: 'POST', body: new Blob(['x']) });
    document.title = 'shots done';
  }
}

main().catch(e => { console.error(e); say('読み込みに失敗しました。ページを再読み込みしてください（' + (e.message || e) + '）'); });
