import * as THREE from '../vendor/three.module.min.js';
import { ForgeAudio, TRACKS, TRACK_LIST } from './audio.js';
import { getTextures, createForgeEnvMap } from './textures.js';
import { ForgePostFX } from './postfx.js';
import {
  ANVIL_TOP_Y,
  ANVIL_Z,
  TROUGH_POS,
  createForgeWorkshop,
  createAnvil,
  createForgingBlade,
  createHammerRig,
  createMasterSmith,
  createTelegraphRig,
  createSwordStand
} from './forge.js';

// TEMPO FORGE — 3D Rhythm Master Blacksmith
// Beat-synced TAP Strike + SWIPE Edge-Shear + HOLD/RELEASE Steam Quench + Real-Time 3D Mesh Deformation!

const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && window.innerWidth <= 920);
const MAX_DPR = IS_MOBILE ? 1.35 : 1.75;

const PHASE_NAMES = ['INGOT', 'BLADE', 'EDGE', 'TEMPER'];

// ---- DOM Elements ----
const viewport = document.getElementById('viewport');
const canvas = document.getElementById('game-canvas');
const phaseKickerEl = document.getElementById('phase-kicker');
const qualityValueEl = document.getElementById('quality-value');
const stageFills = [0, 1, 2, 3].map((i) => document.getElementById(`seg-${i}`));
const comboChip = document.getElementById('combo-chip');
const comboNumEl = document.getElementById('combo-num');
const btnSound = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const cueBanner = document.getElementById('cue-banner');
const cueIconEl = document.getElementById('cue-icon');
const cueTextEl = document.getElementById('cue-text');
const feedbackBadge = document.getElementById('feedback-badge');
const feedbackGradeEl = document.getElementById('feedback-grade');
const feedbackSubEl = document.getElementById('feedback-sub');

const readyOverlay = document.getElementById('ready-overlay');
const btnStart = document.getElementById('btn-start');
const trackPills = Array.from(document.querySelectorAll('.track-pill'));

const resultOverlay = document.getElementById('result-overlay');
const resultRankEl = document.getElementById('result-rank');
const resultKickerEl = document.getElementById('result-kicker');
const resultBladeNameEl = document.getElementById('result-blade-name');
const resultQuoteEl = document.getElementById('result-quote');
const resQualityEl = document.getElementById('res-quality');
const resScoreEl = document.getElementById('res-score');
const resComboEl = document.getElementById('res-combo');
const resDetailEl = document.getElementById('res-detail');
const btnRetry = document.getElementById('btn-retry');
const btnNextTrack = document.getElementById('btn-next-track');

// ---- Three.js Scene & Mobile-Hardened Renderer ----
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
  alpha: false,
  stencil: false
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NoToneMapping; // Handled in ForgePostFX ACES Filmic pass!
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x130d0b);
scene.fog = new THREE.FogExp2(0x160f0c, 0.088);

const envMap = createForgeEnvMap(renderer);
scene.environment = envMap;

const camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 40);
camera.position.set(0, 2.36, 4.30);
camera.lookAt(0, 1.06, -0.35);

const postfx = new ForgePostFX(renderer, { isMobile: IS_MOBILE });
const audio = new ForgeAudio();
const textures = getTextures();

// ---- Dramatic Smithy Lighting Rig (Warm Overhead Key + Roaring Hearth Rim + Cool Skylight Fill!) ----
const hemiLight = new THREE.HemisphereLight(0x88a2cc, 0x4a2414, 0.58);
scene.add(hemiLight);

// Overhead warm artisan work lamp (casts grounded shadows on workbench & anvil)
const overheadKey = new THREE.DirectionalLight(0xffdfb0, 1.45);
overheadKey.position.set(0.6, 5.2, 2.4);
overheadKey.castShadow = true;
overheadKey.shadow.mapSize.set(IS_MOBILE ? 512 : 1024, IS_MOBILE ? 512 : 1024);
overheadKey.shadow.camera.near = 1.0;
overheadKey.shadow.camera.far = 12.0;
overheadKey.shadow.camera.left = -2.4;
overheadKey.shadow.camera.right = 2.4;
overheadKey.shadow.camera.top = 2.6;
overheadKey.shadow.camera.bottom = -2.2;
overheadKey.shadow.bias = -0.0012;
scene.add(overheadKey);

// Roaring Orange Charcoal Hearth Back-Rim Light (outlines Master Blacksmith's shoulders dramatically!)
const hearthLight = new THREE.PointLight(0xff6b1a, 5.2, 10.5, 1.4);
hearthLight.position.set(0, 1.48, -2.85);
scene.add(hearthLight);

// Molten Steel Anvil Glow Light (pulses white-gold on every heavy strike!)
const steelLight = new THREE.PointLight(0xff8e28, 2.6, 4.2, 1.5);
steelLight.position.set(0, ANVIL_TOP_Y + 0.34, ANVIL_Z + 0.12);
scene.add(steelLight);

// Cool Cyan Quench Trough Accent Light (ignites when quenching hot steel!)
const quenchLight = new THREE.PointLight(0x52e2ff, 0.4, 3.8, 1.6);
quenchLight.position.set(TROUGH_POS.x, TROUGH_POS.y + 0.46, TROUGH_POS.z);
scene.add(quenchLight);

// ---- Build 3D World Objects ----
const workshop = createForgeWorkshop();
scene.add(workshop.root);

const anvil = createAnvil();
scene.add(anvil.root);

const blade = createForgingBlade();
scene.add(blade.root);

const hammer = createHammerRig();
scene.add(hammer.root);

const master = createMasterSmith();
scene.add(master.root);

const telegraphs = createTelegraphRig();
scene.add(telegraphs.root);

const swordStand = createSwordStand();
scene.add(swordStand.root);

// ---- 3D Bouncing Physics Sparks Pool + Volumetric Steam Pool + Ambient Hearth Embers ----
const MAX_SPARKS = IS_MOBILE ? 64 : 96;
const sparks = [];
const sparkGroup = new THREE.Group();
scene.add(sparkGroup);

for (let i = 0; i < MAX_SPARKS; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.spark,
    color: 0xffd268,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.visible = false;
  sparkGroup.add(sp);
  sparks.push({
    sprite: sp,
    mat,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    life: 0,
    maxLife: 0.6,
    size: 0.08
  });
}
let sparkCursor = 0;

function spawnSparks(origin, count, { dirX = 0, speed = 2.6, spread = 1.8, color = 0xffe484, upBoost = 1.6 } = {}) {
  for (let i = 0; i < count; i++) {
    const p = sparks[sparkCursor];
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    p.pos.copy(origin);
    p.pos.x += (Math.random() - 0.5) * 0.14;
    p.pos.y += Math.random() * 0.06;
    p.pos.z += (Math.random() - 0.5) * 0.08;

    const ang = Math.random() * Math.PI * 2;
    const spd = speed * (0.45 + Math.random() * 0.85);
    p.vel.set(
      Math.cos(ang) * spd * spread + dirX * (1.8 + Math.random() * 2.2),
      upBoost + Math.random() * speed * 1.15,
      Math.sin(ang) * spd * 0.85 + 0.45
    );
    p.maxLife = 0.36 + Math.random() * 0.52;
    p.life = p.maxLife;
    p.size = 0.055 + Math.random() * 0.085;
    p.mat.color.setHex(color);
    p.sprite.visible = true;
  }
}

// Volumetric 3D Steam Plumes (billows dramatically from water trough on Quench!)
const MAX_STEAM = IS_MOBILE ? 24 : 36;
const steamPuffs = [];
const steamGroup = new THREE.Group();
scene.add(steamGroup);

for (let i = 0; i < MAX_STEAM; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.steam,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.visible = false;
  steamGroup.add(sp);
  steamPuffs.push({
    sprite: sp,
    mat,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    life: 0,
    maxLife: 1.2,
    baseScale: 0.45
  });
}
let steamCursor = 0;

function spawnSteam(origin, count = 3, intensity = 1.0) {
  for (let i = 0; i < count; i++) {
    const p = steamPuffs[steamCursor];
    steamCursor = (steamCursor + 1) % MAX_STEAM;
    p.pos.set(
      origin.x + (Math.random() - 0.5) * 0.24,
      origin.y + 0.16 + Math.random() * 0.06,
      origin.z + (Math.random() - 0.5) * 0.22
    );
    p.vel.set(
      (Math.random() - 0.5) * 0.22,
      (0.45 + Math.random() * 0.42) * intensity,
      (Math.random() - 0.5) * 0.18
    );
    p.maxLife = 0.72 + Math.random() * 0.55;
    p.life = p.maxLife;
    // Delicate layered rising steam wisps (NEVER an opaque grey blob blocking the anvil!)
    p.baseScale = (0.14 + Math.random() * 0.15) * Math.min(1.25, intensity);
    p.mat.color.setHex(intensity > 1.05 ? 0xd2f7ff : 0xeaf2fa);
    p.sprite.visible = true;
  }
}

// Ambient Drifting Hearth Embers (makes the entire workshop breathe from Frame 1!)
const AMBIENT_COUNT = 22;
const ambientEmbers = [];
for (let i = 0; i < AMBIENT_COUNT; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.spark,
    color: 0xff8c2c,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.setScalar(0.05 + Math.random() * 0.045);
  sp.position.set((Math.random() - 0.5) * 3.4, Math.random() * 3.2, -3.4 + Math.random() * 3.8);
  scene.add(sp);
  ambientEmbers.push({
    sprite: sp,
    speed: 0.28 + Math.random() * 0.42,
    phase: Math.random() * Math.PI * 2,
    drift: 0.18 + Math.random() * 0.3
  });
}

// ---- Beat-Choreographed 4-Phase Forging Chart Builder ----
function buildForgeChart(trackId) {
  const tr = TRACKS[trackId] || TRACKS.ember;
  const notes = [];
  let idCounter = 1;
  const spots = [-0.24, 0.0, 0.24];

  const addStrike = (beat, spotIdx = 1, phase = 0) => {
    notes.push({
      id: idCounter++,
      type: 'strike',
      beat,
      cueBeat: beat - 1.0,
      hitX: spots[spotIdx % spots.length],
      phase,
      cued: false,
      judged: false
    });
  };

  const addSwipe = (beat, dir = 1, phase = 1) => {
    notes.push({
      id: idCounter++,
      type: 'swipe',
      beat,
      cueBeat: beat - 1.0,
      dir,
      hitX: 0,
      phase,
      cued: false,
      judged: false
    });
  };

  const addQuench = (beat, holdBeats = 2.0, phase = 0) => {
    notes.push({
      id: idCounter++,
      type: 'quench',
      beat,
      cueBeat: beat - 1.5,
      holdBeats,
      hitX: 0,
      phase,
      cued: false,
      holding: false,
      judged: false
    });
  };

  if (trackId === 'ember') {
    // 84 beats (~45s @ 112 BPM) — Inviting, rhythmic, triumphant!
    // Phase 0: INGOT (beats 4..20)
    [4, 6, 8, 10, 12, 13, 14, 16].forEach((b, i) => addStrike(b, i % 3, 0));
    addQuench(18, 2.0, 0);

    // Phase 1: BLADE (beats 23..41)
    addStrike(23, 0, 1); addStrike(24, 2, 1); addSwipe(26, 1, 1);
    addStrike(28, 1, 1); addStrike(30, 0, 1); addStrike(31, 2, 1); addSwipe(33, -1, 1);
    addStrike(35, 1, 1); addStrike(36, 0, 1); addSwipe(38, 1, 1);
    addQuench(40, 2.0, 1);

    // Phase 2: EDGE (beats 45..63)
    addStrike(45, 0, 2); addStrike(46, 1, 2); addStrike(47, 2, 2); addSwipe(49, 1, 2);
    addSwipe(51, -1, 2);
    addStrike(53, 2, 2); addStrike(54, 0, 2); addStrike(55, 1, 2); addSwipe(57, 1, 2);
    addStrike(59, 0, 2); addStrike(60, 2, 2);
    addQuench(62, 2.0, 2);

    // Phase 3: TEMPER FINALE (beats 67..81)
    addStrike(67, 0, 3); addStrike(68, 1, 3); addStrike(69, 2, 3); addSwipe(70.5, 1, 3);
    addStrike(72, 2, 3); addStrike(73, 1, 3); addStrike(74, 0, 3); addSwipe(75.5, -1, 3);
    addStrike(77, 1, 3);
    addQuench(79, 2.5, 3);
  } else if (trackId === 'iron') {
    // 92 beats (~44.5s @ 124 BPM) — Brisk call-and-response syncopation!
    // Phase 0: INGOT
    [4, 6, 7, 8, 10, 12, 13, 14, 16, 17, 18].forEach((b, i) => addStrike(b, i % 3, 0));
    addQuench(20, 2.0, 0);

    // Phase 1: BLADE
    addStrike(25, 0, 1); addStrike(26, 2, 1); addSwipe(28, 1, 1);
    addStrike(30, 1, 1); addStrike(31, 0, 1); addStrike(32, 2, 1); addSwipe(34, -1, 1);
    addStrike(36, 0, 1); addStrike(37, 1, 1); addStrike(38, 2, 1); addSwipe(40, 1, 1);
    addQuench(42, 2.0, 1);

    // Phase 2: EDGE
    addStrike(47, 0, 2); addStrike(48, 2, 2); addSwipe(49.5, 1, 2);
    addStrike(51, 1, 2); addStrike(52, 0, 2); addSwipe(53.5, -1, 2);
    addStrike(55, 2, 2); addStrike(56, 1, 2); addStrike(57, 0, 2);
    addSwipe(59, 1, 2); addSwipe(61, -1, 2);
    addQuench(64, 2.0, 2);

    // Phase 3: TEMPER FINALE
    addStrike(69, 0, 3); addStrike(70, 1, 3); addStrike(71, 2, 3); addSwipe(72.5, 1, 3);
    addStrike(74, 2, 3); addStrike(75, 0, 3); addStrike(76, 1, 3); addSwipe(77.5, -1, 3);
    addStrike(79, 0, 3); addStrike(80, 1, 3); addStrike(81, 2, 3); addSwipe(83, 1, 3);
    addQuench(86, 2.5, 3);
  } else {
    // DRAGON FORGE: 100 beats (~44s @ 136 BPM) — Electrifying Master Swordsman challenge!
    // Phase 0: INGOT
    [4, 5, 6, 8, 9, 10, 12, 13, 14, 15, 17, 18, 19].forEach((b, i) => addStrike(b, i % 3, 0));
    addQuench(22, 2.0, 0);

    // Phase 1: BLADE
    addStrike(27, 0, 1); addStrike(28, 1, 1); addSwipe(29.5, 1, 1);
    addStrike(31, 2, 1); addStrike(32, 0, 1); addSwipe(33.5, -1, 1);
    addStrike(35, 1, 1); addStrike(36, 0, 1); addStrike(37, 2, 1);
    addSwipe(39, 1, 1); addSwipe(41, -1, 1);
    addStrike(43, 1, 1);
    addQuench(45, 2.0, 1);

    // Phase 2: EDGE
    addStrike(50, 0, 2); addStrike(51, 2, 2); addStrike(52, 1, 2); addSwipe(53.5, 1, 2);
    addStrike(55, 2, 2); addStrike(56, 0, 2); addStrike(57, 1, 2); addSwipe(58.5, -1, 2);
    addStrike(60, 0, 2); addStrike(61, 1, 2); addStrike(62, 2, 2);
    addSwipe(64, 1, 2); addSwipe(66, -1, 2);
    addQuench(69, 2.0, 2);

    // Phase 3: TEMPER FINALE
    addStrike(74, 0, 3); addStrike(75, 1, 3); addStrike(76, 2, 3); addSwipe(77.5, 1, 3);
    addStrike(79, 2, 3); addStrike(80, 1, 3); addStrike(81, 0, 3); addSwipe(82.5, -1, 3);
    addStrike(84, 0, 3); addStrike(85, 2, 3); addStrike(86, 1, 3); addSwipe(87.5, 1, 3);
    addStrike(89, 1, 3); addSwipe(90.5, -1, 3);
    addQuench(93, 2.5, 3);
  }

  // Sort strictly by beat & prevent cue spam on consecutive quick notes
  notes.sort((a, b) => a.beat - b.beat);
  let lastCue = -10;
  for (const n of notes) {
    if (n.cueBeat - lastCue < 0.85) {
      n.silentCue = true;
    } else {
      lastCue = n.cueBeat;
    }
  }
  return { track: tr, notes };
}

// ---- Runtime State ----
let state = 'ready'; // 'ready' | 'playing' | 'reveal'
let selectedTrack = 'ember';
let chart = [];
let currentTrack = TRACKS.ember;

let score = 0;
let combo = 0;
let maxCombo = 0;
let perfectCount = 0;
let greatCount = 0;
let goodCount = 0;
let missCount = 0;
let quality = 100.0;
let forgeProgress = 0; // 0..1 blade length & shape evolution
let bladeSharpness = 0; // 0..1 edge bevel & Damascus sheen
let bladeTemper = 0;    // 0..1 quenched mirror temper
let bladeHeat = 0.92;   // 0..1 incandescent glow
let currentPhase = 0;   // 0..3
let phaseQuenched = [false, false, false, false];
let activeQuench = null;
let quenchBlend = 0;    // 0 = on anvil, 1 = plunged in water trough!

let hitStop = 0;
let fxFlash = 0;
let fxHeat = 0;
let fxQuench = 0;
let camShake = 0;
let camPunch = 0;
let revealTimer = 0;

let adaptiveReduced = false; // MUST be declared BEFORE handleResize()!
let frameCounter = 0;
let fpsAccum = 0;
let fpsFrames = 0;
let currentFps = 60;
let lastDrawCalls = 0;
let lastTriangles = 0;

let badgeTimeout = null;

// ---- Resize Handler ----
function handleResize() {
  const rect = viewport.getBoundingClientRect();
  const w = Math.max(300, Math.round(rect.width));
  const h = Math.max(480, Math.round(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1.0 : MAX_DPR);

  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 0.52 ? 47 : 44;
  camera.updateProjectionMatrix();
  postfx.setSize(w, h, dpr);
}
window.addEventListener('resize', handleResize);
handleResize();

// ---- UI Helpers ----
function updateHud() {
  viewport.classList.toggle('state-ready', state === 'ready');
  viewport.classList.toggle('state-reveal', state === 'reveal');
  qualityValueEl.textContent = quality.toFixed(1);
  phaseKickerEl.textContent = `${PHASE_NAMES[currentPhase]} · ${currentPhase + 1}/4`;

  // Update ultra-thin 4-segment forge milestone bar
  for (let i = 0; i < 4; i++) {
    let pct = 0;
    if (i < currentPhase || phaseQuenched[i]) {
      pct = 100;
    } else if (i === currentPhase) {
      const pNotes = chart.filter((n) => n.phase === i);
      const done = pNotes.filter((n) => n.judged).length;
      pct = pNotes.length ? Math.round((done / pNotes.length) * 100) : 0;
    }
    stageFills[i].style.width = `${pct}%`;
    stageFills[i].classList.toggle('quenched', phaseQuenched[i]);
  }

  if (combo >= 2 && state === 'playing') {
    comboChip.classList.remove('hidden');
    comboNumEl.textContent = `${combo}×`;
  } else {
    comboChip.classList.add('hidden');
  }
}

function showFeedback(grade, subText) {
  const cls = grade === 'PERFECT' ? 'grade-perfect'
    : grade === 'GREAT' ? 'grade-great'
    : grade === 'GOOD' ? 'grade-good'
    : 'grade-miss';

  feedbackBadge.className = cls;
  feedbackGradeEl.textContent = grade;
  feedbackSubEl.textContent = subText;
  void feedbackBadge.offsetWidth; // Reflow to restart crisp anti-stacking pop!
  feedbackBadge.classList.add('pop');

  clearTimeout(badgeTimeout);
  badgeTimeout = setTimeout(() => {
    feedbackBadge.classList.add('hidden');
  }, 360);
}

function updateCueBanner(beatFloat, secPerBeat) {
  if (state !== 'playing') {
    cueBanner.classList.add('hidden');
    return;
  }

  if (activeQuench && activeQuench.holding) {
    const prog = (beatFloat - activeQuench.beat) / Math.max(0.5, activeQuench.holdBeats);
    cueBanner.className = 'mode-quench';
    cueIconEl.textContent = prog >= 0.80 ? '✦' : '≋';
    cueTextEl.textContent = prog >= 0.80 ? 'RELEASE!' : 'HOLD · QUENCHING…';
    return;
  }

  // Sync bottom cue banner strictly to the exact same primary note rendered by the 3D telegraph!
  const next = chart.find((n) => !n.judged);
  if (!next || (next.beat - beatFloat) > 2.35 || (next.beat - beatFloat) * secPerBeat < -0.24) {
    cueBanner.classList.add('hidden');
    return;
  }

  if (next.type === 'swipe') {
    cueBanner.className = 'mode-swipe';
    cueIconEl.textContent = next.dir >= 0 ? '»»' : '««';
    cueTextEl.textContent = next.dir >= 0 ? 'SWIPE RIGHT!' : 'SWIPE LEFT!';
  } else if (next.type === 'quench') {
    cueBanner.className = 'mode-quench';
    cueIconEl.textContent = '◈';
    cueTextEl.textContent = 'HOLD · QUENCH!';
  } else {
    cueBanner.className = '';
    cueIconEl.textContent = '◆';
    cueTextEl.textContent = 'TAP · STRIKE!';
  }
}

function syncSoundIcons() {
  iconSoundOn.classList.toggle('hidden', audio.muted);
  iconSoundOff.classList.toggle('hidden', !audio.muted);
}

function selectTrack(id, playPreview = false) {
  selectedTrack = TRACKS[id] ? id : 'ember';
  audio.setTrack(selectedTrack);
  trackPills.forEach((p) => {
    p.classList.toggle('active', p.dataset.track === selectedTrack);
  });
  if (playPreview) audio.playTrackPreview(selectedTrack);
}

// ---- Core Run Lifecycle ----
function startGame() {
  audio.unlock();
  audio.setTrack(selectedTrack);
  const built = buildForgeChart(selectedTrack);
  currentTrack = built.track;
  chart = built.notes;

  state = 'playing';
  score = 0;
  combo = 0;
  maxCombo = 0;
  perfectCount = 0;
  greatCount = 0;
  goodCount = 0;
  missCount = 0;
  quality = 100.0;
  forgeProgress = 0.04;
  bladeSharpness = 0.0;
  bladeTemper = 0.0;
  bladeHeat = 0.94;
  currentPhase = 0;
  phaseQuenched = [false, false, false, false];
  activeQuench = null;
  quenchBlend = 0;
  hitStop = 0;
  fxFlash = 0.25;
  fxHeat = 0;
  fxQuench = 0;

  // Reset 3D stage to active Forging Workshop!
  anvil.root.visible = true;
  anvil.root.position.y = 0;
  hammer.root.visible = true;
  master.root.visible = true;
  swordStand.root.visible = false;
  blade.reset();
  telegraphs.hideAll();

  readyOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  updateHud();

  audio.setIntensity(1, 0);
  audio.startSong();
  // Celebratory opening anvil spark to make start feel instantaneous!
  spawnSparks(new THREE.Vector3(0, ANVIL_TOP_Y + 0.05, ANVIL_Z), 14, { speed: 2.0, color: 0xffd670 });
}

function getAppraisal() {
  if (quality >= 93.5 && missCount <= 2) {
    return {
      rank: 'S+',
      kicker: 'NATIONAL TREASURE APPRAISAL',
      name: 'DRAGONFANG KATANA',
      quote: '"Cuts moonlight in half. The Master bows deeply."',
      isMasterwork: true
    };
  }
  if (quality >= 82.0) {
    return {
      rank: 'S',
      kicker: 'MASTERWORK APPRAISAL',
      name: "SHOGUN'S DAMASCUS",
      quote: '"Balanced, singing steel. Fit for the Shogun."',
      isMasterwork: true
    };
  }
  if (quality >= 68.0) {
    return {
      rank: 'A',
      kicker: 'ARTISAN APPRAISAL',
      name: 'HONEST RONIN BLADE',
      quote: '"A little quirky, yet still slices wind cleanly."',
      isMasterwork: true
    };
  }
  if (quality >= 50.0) {
    return {
      rank: 'B',
      kicker: 'HUMBLE VILLAGE APPRAISAL',
      name: 'STUBBORN CLEAVER',
      quote: '"Heavy, lumpy… honestly superb for firewood."',
      isMasterwork: false
    };
  }
  return {
    rank: 'C',
    kicker: 'SUSPICIOUS SMITHY APPRAISAL',
    name: 'QUESTIONABLE BUTTER KNIFE',
    quote: '"The Master stares at your blade in polite silence."',
    isMasterwork: false
  };
}

function enterReveal() {
  if (state === 'reveal') return;
  state = 'reveal';
  activeQuench = null;
  audio.stopSong();
  telegraphs.hideAll();
  cueBanner.classList.add('hidden');
  comboChip.classList.add('hidden');
  revealTimer = 0;

  // Transition 3D Stage -> Ceremonial Lacquer & Crimson-Velvet Katanakake Spotlight!
  anvil.root.visible = false;
  hammer.root.visible = false;
  swordStand.root.visible = true;

  // Cool blade down to show off its real forged metallic sheen + every curve OR comical dent!
  bladeHeat = 0.08;
  bladeTemper = Math.max(bladeTemper, quality >= 68 ? 0.85 : 0.35);
  blade.hiltGroup.visible = true;
  blade.reshape({
    progress: Math.max(forgeProgress, 0.38),
    sharpness: bladeSharpness,
    heat: bladeHeat,
    temper: bladeTemper
  });

  // Mount YOUR actual forged 3D blade squarely in the crimson velvet cradles (fits pommel-to-tip on 390px!)
  blade.root.scale.setScalar(0.84);
  blade.root.position.set(0.14, 0.79, ANVIL_Z);
  blade.root.rotation.set(Math.PI / 2, 0, 0); // Display blade profile & sori curve majestically to the camera!

  const app = getAppraisal();
  resultRankEl.textContent = app.rank;
  resultKickerEl.textContent = app.kicker;
  resultBladeNameEl.textContent = app.name;
  resultQuoteEl.textContent = app.quote;

  resQualityEl.textContent = `${quality.toFixed(1)}%`;
  resScoreEl.textContent = Math.round(score).toLocaleString();
  resComboEl.textContent = `${maxCombo}×`;
  resDetailEl.textContent = `PERFECT ${perfectCount} · GREAT ${greatCount} · DENTS ${missCount}`;

  const nextTr = TRACKS[currentTrack.next];
  btnNextTrack.textContent = `PLAY ${nextTr.shortLabel}`;

  resultOverlay.classList.remove('hidden');
  updateHud();
  audio.playSwordReveal(app.isMasterwork);
  master.react(app.isMasterwork ? 1 : -1);
  fxFlash = app.isMasterwork ? 0.55 : 0.12;

  if (app.isMasterwork) {
    spawnSparks(new THREE.Vector3(0, 0.88, ANVIL_Z), 26, { speed: 2.2, upBoost: 2.0, color: 0xffe994 });
  }
}

// ---- Hit Grading & Real-Time Physical Blade Deformation ----
function applyHitResult(note, grade, extraSub = '') {
  note.judged = true;
  const totalNotes = Math.max(1, chart.length);
  const progStep = 1.0 / totalNotes;

  if (grade === 'MISS') {
    missCount++;
    combo = 0;
    quality = Math.max(12.0, quality - (note.type === 'quench' ? 7.5 : 4.8));
    // Permanently dent & bend the 3D steel vertices right where you missed!
    const normX = THREE.MathUtils.clamp((note.hitX + 0.35) / 0.70, 0.15, 0.85);
    blade.addDent(normX, note.type === 'quench' ? 1.25 : 0.92);
    bladeHeat = Math.max(0.28, bladeHeat - 0.10);
    forgeProgress = Math.min(1, forgeProgress + progStep * 0.45);
    audio.playClankMiss();
    master.react(-1);
    camShake = 0.065;
    showFeedback('DENT!', extraSub || 'OFF BEAT CLANK');
    spawnSparks(new THREE.Vector3(note.hitX, ANVIL_TOP_Y + 0.04, ANVIL_Z), 7, { speed: 1.4, color: 0xff5a28, upBoost: 0.9 });
  } else {
    combo++;
    if (combo > maxCombo) maxCombo = combo;

    const mult = currentTrack.scoreMult * (1 + Math.min(combo, 25) * 0.04);
    if (grade === 'PERFECT') {
      perfectCount++;
      score += 320 * mult;
      quality = Math.min(100.0, quality + 0.55);
      blade.smoothDents(0.18); // Masterful strike hammers out earlier minor dents!
      forgeProgress = Math.min(1, forgeProgress + progStep * 1.15);
      hitStop = 0.032; // Crisp 32ms physical impact crunch!
      fxFlash = Math.max(fxFlash, 0.48);
      camPunch = 0.085;
    } else if (grade === 'GREAT') {
      greatCount++;
      score += 210 * mult;
      quality = Math.max(20.0, quality - 0.35);
      forgeProgress = Math.min(1, forgeProgress + progStep * 0.95);
      hitStop = 0.018;
      fxFlash = Math.max(fxFlash, 0.24);
      camPunch = 0.048;
    } else {
      goodCount++;
      score += 120 * mult;
      quality = Math.max(20.0, quality - 1.25);
      forgeProgress = Math.min(1, forgeProgress + progStep * 0.78);
      camPunch = 0.025;
    }

    bladeHeat = Math.min(1.0, bladeHeat + 0.08);
    if (note.type === 'swipe') {
      bladeSharpness = Math.min(1.0, bladeSharpness + (grade === 'PERFECT' ? 0.14 : 0.09));
    } else if (note.type === 'quench') {
      bladeTemper = Math.min(1.0, bladeTemper + 0.28);
      bladeHeat = 0.48; // Cooled & gleaming right after steam quench, then reheats!
      phaseQuenched[note.phase] = true;
      currentPhase = Math.min(3, note.phase + 1);
    }

    if (combo >= 4 && combo % 4 === 0) master.react(1);
    showFeedback(grade, extraSub || (combo >= 6 ? `${combo}× FORGE FLOW` : 'RINGING STEEL'));
  }

  blade.reshape({
    progress: forgeProgress,
    sharpness: bladeSharpness,
    heat: bladeHeat,
    temper: bladeTemper
  });
  audio.setIntensity(currentPhase + 1, combo);
  updateHud();
}

function getBeatContext() {
  const info = audio.getBeatInfo();
  return info;
}

function tryJudgeStrike() {
  if (state !== 'playing') return;
  const { beatFloat, secPerBeat } = getBeatContext();
  const tr = currentTrack;

  // Find closest unjudged STRIKE note within generous hit window
  let best = null;
  let bestAbs = Infinity;
  for (const n of chart) {
    if (n.judged || n.type !== 'strike') continue;
    const diffSec = (beatFloat - n.beat) * secPerBeat;
    const absSec = Math.abs(diffSec);
    if (absSec <= tr.goodWin + 0.08 && absSec < bestAbs) {
      best = n;
      bestAbs = absSec;
    }
  }

  if (!best) {
    // Allow responsive visual hammer tap even between notes (doesn't punish casual idle taps unless right near a note!)
    hammer.triggerStrike(0, true);
    anvil.triggerImpact(0.45);
    spawnSparks(new THREE.Vector3(0, ANVIL_TOP_Y + 0.04, ANVIL_Z), 5, { speed: 1.2, color: 0xffaa44, upBoost: 0.8 });
    return;
  }

  let grade = 'GOOD';
  if (bestAbs <= tr.perfectWin) grade = 'PERFECT';
  else if (bestAbs <= tr.greatWin) grade = 'GREAT';

  hammer.triggerStrike(best.hitX);
  anvil.triggerImpact(grade === 'PERFECT' ? 1.18 : 0.85, best.hitX, grade === 'PERFECT');
  audio.playAnvilStrike(grade, combo + 1);

  const count = grade === 'PERFECT' ? 36 : grade === 'GREAT' ? 22 : 14;
  spawnSparks(new THREE.Vector3(best.hitX, ANVIL_TOP_Y + 0.05, ANVIL_Z), count, {
    speed: grade === 'PERFECT' ? 3.5 : 2.5,
    upBoost: grade === 'PERFECT' ? 2.2 : 1.6,
    color: grade === 'PERFECT' ? 0xfff2a8 : 0xffaa38
  });

  applyHitResult(best, grade, grade === 'PERFECT' ? 'MOLTEN STRIKE!' : 'FORGED!');
}

function tryJudgeSwipe(dir = 1) {
  if (state !== 'playing') return;
  const { beatFloat, secPerBeat } = getBeatContext();
  const tr = currentTrack;

  let best = null;
  let bestAbs = Infinity;
  for (const n of chart) {
    if (n.judged || n.type !== 'swipe') continue;
    const absSec = Math.abs((beatFloat - n.beat) * secPerBeat);
    if (absSec <= tr.goodWin + 0.14 && absSec < bestAbs) {
      best = n;
      bestAbs = absSec;
    }
  }

  hammer.triggerSwipe(dir);

  if (!best) {
    // If player swiped during a nearby Strike note instead, gracefully catch it as a Strike!
    const nearStrike = chart.find((n) => !n.judged && n.type === 'strike' && Math.abs((beatFloat - n.beat) * secPerBeat) <= tr.goodWin);
    if (nearStrike) {
      tryJudgeStrike();
    }
    return;
  }

  const exactDir = (dir === best.dir);
  let grade = 'GOOD';
  if (bestAbs <= tr.perfectWin + 0.035 && exactDir) grade = 'PERFECT';
  else if (bestAbs <= tr.greatWin + 0.05) grade = 'GREAT';

  audio.playEdgeSwipe(grade, combo + 1);
  spawnSparks(new THREE.Vector3(0, ANVIL_TOP_Y + 0.07, ANVIL_Z), grade === 'PERFECT' ? 34 : 22, {
    dirX: dir * 1.45,
    speed: 2.8,
    spread: 1.2,
    upBoost: 1.4,
    color: 0xfff4b2
  });

  applyHitResult(best, grade, grade === 'PERFECT' ? 'RAZOR EDGE!' : 'SHARPENED!');
}

function tryBeginQuench() {
  if (state !== 'playing' || activeQuench) return false;
  const { beatFloat, secPerBeat } = getBeatContext();

  const q = chart.find(
    (n) => !n.judged && n.type === 'quench' &&
      (beatFloat - n.beat) * secPerBeat >= -0.45 &&
      (beatFloat - n.beat) * secPerBeat <= 0.55
  );
  if (!q) return false;

  activeQuench = q;
  q.holding = true;
  audio.startQuenchHiss();
  spawnSteam(TROUGH_POS, 9, 1.35);
  return true;
}

function finishQuench(q, autoCompleted = false) {
  if (!q || q.judged) return;
  const { beatFloat, secPerBeat } = getBeatContext();
  q.holding = false;
  if (activeQuench === q) activeQuench = null;

  const targetEnd = q.beat + q.holdBeats;
  const diffSec = Math.abs((beatFloat - targetEnd) * secPerBeat);
  const holdProg = (beatFloat - q.beat) / Math.max(0.5, q.holdBeats);

  let grade = 'GOOD';
  if (autoCompleted) {
    grade = 'GREAT';
  } else if (holdProg < 0.35) {
    grade = 'MISS';
  } else if (diffSec <= currentTrack.perfectWin + 0.08 || (holdProg >= 0.85 && holdProg <= 1.25)) {
    grade = 'PERFECT';
  } else if (holdProg >= 0.62) {
    grade = 'GREAT';
  }

  if (grade === 'MISS') {
    audio.stopQuenchHiss();
    applyHitResult(q, 'MISS', 'RELEASED TOO EARLY');
  } else {
    audio.playQuenchRelease(grade);
    spawnSteam(TROUGH_POS, 12, 1.45);
    spawnSparks(new THREE.Vector3(TROUGH_POS.x, TROUGH_POS.y + 0.25, TROUGH_POS.z), 18, {
      speed: 2.0,
      upBoost: 2.2,
      color: 0x9cf4ff
    });
    applyHitResult(q, grade, 'TEMPERED STEEL!');
  }
}

// ---- Unified Mobile Touch + Mouse + Keyboard Controls ----
let pointerActive = false;
let pointerMode = 'none'; // 'none' | 'quench' | 'swipeWait' | 'done'
let downX = 0;
let downY = 0;

function onCanvasPointerDown(e) {
  if (e.button !== undefined && e.button !== 0) return;
  audio.unlock();

  if (state === 'ready') {
    startGame();
    return;
  }
  if (state !== 'playing') return;

  pointerActive = true;
  downX = e.clientX;
  downY = e.clientY;
  pointerMode = 'none';

  // 1. Check Quench Hold window first!
  if (tryBeginQuench()) {
    pointerMode = 'quench';
    return;
  }

  // 2. If next upcoming active note is SWIPE, wait for horizontal drag so swipe feels silky smooth!
  const { beatFloat, secPerBeat } = getBeatContext();
  const upcoming = chart.find((n) => !n.judged && (beatFloat - n.beat) * secPerBeat <= currentTrack.goodWin + 0.12);
  if (upcoming && upcoming.type === 'swipe' && Math.abs((beatFloat - upcoming.beat) * secPerBeat) <= 0.42) {
    pointerMode = 'swipeWait';
    return;
  }

  // 3. Zero-latency Strike judgment right on pointerdown!
  pointerMode = 'done';
  tryJudgeStrike();
}

function onCanvasPointerMove(e) {
  if (!pointerActive || state !== 'playing') return;
  if (pointerMode === 'quench' || pointerMode === 'done') return;

  const dx = e.clientX - downX;
  if (Math.abs(dx) >= 26) {
    pointerMode = 'done';
    tryJudgeSwipe(dx > 0 ? 1 : -1);
  }
}

function onCanvasPointerUp() {
  if (!pointerActive) return;
  pointerActive = false;

  if (pointerMode === 'quench' && activeQuench && activeQuench.holding) {
    finishQuench(activeQuench, false);
  } else if (pointerMode === 'swipeWait' && state === 'playing') {
    // Player tapped instead of swiping during a swipe window: still give visual feedback!
    tryJudgeStrike();
  }
  pointerMode = 'none';
}

canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
window.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
window.addEventListener('pointerup', onCanvasPointerUp, { passive: true });
window.addEventListener('pointercancel', onCanvasPointerUp, { passive: true });

// Mobile browser gesture & scroll guards (never block UI button clicks!)
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Desktop Keyboard Controls (Space = Tap/Hold Quench, Left/Right or A/D = Swipe!)
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (state === 'ready' && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    startGame();
    return;
  }
  if (state === 'reveal' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR')) {
    e.preventDefault();
    startGame();
    return;
  }
  if (state !== 'playing') return;

  if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyJ' || e.code === 'KeyK') {
    e.preventDefault();
    if (!tryBeginQuench()) tryJudgeStrike();
  } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    e.preventDefault();
    tryJudgeSwipe(-1);
  } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    e.preventDefault();
    tryJudgeSwipe(1);
  }
});

window.addEventListener('keyup', (e) => {
  if (state === 'playing' && activeQuench && activeQuench.holding) {
    if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyJ' || e.code === 'KeyK') {
      finishQuench(activeQuench, false);
    }
  }
});

// UI Button Bindings
btnSound.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  audio.toggleMute();
  syncSoundIcons();
  if (!audio.muted) audio.playUiClick();
});

trackPills.forEach((pill) => {
  pill.addEventListener('click', (e) => {
    e.stopPropagation();
    selectTrack(pill.dataset.track, true);
  });
});

btnStart.addEventListener('click', (e) => {
  e.stopPropagation();
  startGame();
});

btnRetry.addEventListener('click', (e) => {
  e.stopPropagation();
  startGame();
});

btnNextTrack.addEventListener('click', (e) => {
  e.stopPropagation();
  selectTrack(currentTrack.next, false);
  startGame();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.suspendForBackground();
  else audio.resumeFromBackground();
});

// ---- Main Animation & Fixed-Quality Render Loop ----
let lastTs = performance.now();
let steamEmitAcc = 0;

function tick(now) {
  requestAnimationFrame(tick);

  const rawDt = Math.min((now - lastTs) / 1000, 0.05);
  lastTs = now;
  const time = now / 1000;

  // Lightweight live FPS tracking + adaptive mobile DPR safety valve
  fpsAccum += rawDt;
  fpsFrames++;
  if (fpsAccum >= 0.5) {
    currentFps = Math.round(fpsFrames / fpsAccum);
    if (IS_MOBILE && currentFps < 36 && !adaptiveReduced) {
      adaptiveReduced = true;
      handleResize();
    }
    fpsAccum = 0;
    fpsFrames = 0;
  }

  // Hit-stop crunch pauses rapid anvil motion briefly while keeping particles shimmering!
  let dt = rawDt;
  if (hitStop > 0) {
    hitStop = Math.max(0, hitStop - rawDt);
    dt = rawDt * 0.18;
  }

  const { beatFloat, secPerBeat, beatPulse } = audio.getBeatInfo();

  // ---- Gameplay Chart Progression & Missed-Note Detection ----
  if (state === 'playing') {
    for (const n of chart) {
      // Master Blacksmith upbeat call cue ("tink!")
      if (!n.cued && !n.judged && beatFloat >= n.cueBeat) {
        n.cued = true;
        master.triggerCue();
        if (!n.silentCue) audio.playMasterCue(n.type);
      }

      if (n.judged) continue;

      if (n.type === 'quench') {
        if (n.holding) {
          // Auto-complete gracefully if player holds slightly past release window
          if (beatFloat >= n.beat + n.holdBeats + 0.42) {
            finishQuench(n, true);
          }
        } else if ((beatFloat - n.beat) * secPerBeat > 0.52) {
          // Missed starting the quench completely
          applyHitResult(n, 'MISS', 'MISSED QUENCH');
        }
      } else {
        const lateSec = (beatFloat - n.beat) * secPerBeat;
        if (lateSec > currentTrack.goodWin + 0.08) {
          applyHitResult(n, 'MISS', n.type === 'swipe' ? 'DULL EDGE!' : 'DENTED STEEL!');
        }
      }
    }

    // Reheat blade gradually between hits so molten metal always glows richly
    if (!activeQuench) {
      bladeHeat = THREE.MathUtils.lerp(bladeHeat, 0.72 + Math.min(combo, 16) * 0.016, dt * 1.1);
    }

    // Check song finish (after final note or durationBeats)
    const allDone = chart.every((n) => n.judged);
    if (beatFloat >= currentTrack.durationBeats || (allDone && beatFloat >= chart[chart.length - 1].beat + 3.2)) {
      enterReveal();
    }
  }

  // ---- Animate Quench Dip, Blade Glow, Master, Hammer & Telegraphs ----
  const isQuenching = Boolean(activeQuench && activeQuench.holding);
  quenchBlend = THREE.MathUtils.lerp(quenchBlend, isQuenching ? 1 : 0, Math.min(1, rawDt * 9.5));

  if (state === 'playing' || state === 'ready') {
    // Plunge blade cleanly NOSE-DOWN into the center of the cedar water trough (zero wooden-wall clipping!)
    const bx = THREE.MathUtils.lerp(0, TROUGH_POS.x - 0.10, quenchBlend);
    const by = THREE.MathUtils.lerp(ANVIL_TOP_Y + 0.036, TROUGH_POS.y + 0.42, quenchBlend);
    const bz = THREE.MathUtils.lerp(ANVIL_Z, TROUGH_POS.z - 0.04, quenchBlend);
    blade.root.position.set(bx, by, bz);
    blade.root.rotation.set(quenchBlend * 0.14, -quenchBlend * 0.25, -quenchBlend * 1.12);

    if (state === 'ready') {
      // Gentle living molten breathing glow while waiting on Ready screen
      blade.reshape({
        progress: 0.22 + Math.sin(time * 0.8) * 0.04,
        sharpness: 0.18,
        heat: 0.82 + beatPulse * 0.14,
        temper: 0.1
      });
    } else if (isQuenching) {
      bladeHeat = Math.max(0.25, bladeHeat - rawDt * 0.45);
      blade.reshape({
        progress: forgeProgress,
        sharpness: bladeSharpness,
        heat: bladeHeat,
        temper: bladeTemper
      });
    }

    anvil.update(dt, bladeHeat * (1 - quenchBlend));
    hammer.update(dt, beatPulse, isQuenching);

    const upcoming = state === 'playing' ? chart.filter((n) => !n.judged) : [];
    telegraphs.update(beatFloat, secPerBeat, upcoming, activeQuench, time);
    updateCueBanner(beatFloat, secPerBeat);
  } else if (state === 'reveal') {
    revealTimer += rawDt;
    // Gentle ceremonial float & light glint on your finished sword!
    blade.root.position.y = 0.79 + Math.sin(revealTimer * 1.8) * 0.008;
    swordStand.beamMat.opacity = 0.042 + Math.sin(revealTimer * 2.2) * 0.012;
  }

  master.update(dt, time, beatPulse, isQuenching);
  workshop.update(time, beatPulse, quenchBlend);

  // ---- Dynamic Lighting & PostFX Accents ----
  fxFlash = Math.max(0, fxFlash - rawDt * 2.6);
  const targetHeat = state === 'playing' ? THREE.MathUtils.clamp((combo - 3) / 14, 0, 1) : 0;
  fxHeat = THREE.MathUtils.lerp(fxHeat, targetHeat, Math.min(1, rawDt * 4));
  fxQuench = THREE.MathUtils.lerp(fxQuench, quenchBlend, Math.min(1, rawDt * 8));

  hearthLight.intensity = 4.6 + beatPulse * 1.9 + Math.sin(time * 13.0) * 0.4;
  steelLight.intensity = state === 'reveal'
    ? 2.2
    : (1.8 + bladeHeat * 2.1 + fxFlash * 3.2) * (1 - quenchBlend * 0.65);
  steelLight.color.setHex(state === 'reveal' ? 0xffe4b4 : 0xff8c28);
  quenchLight.intensity = 0.35 + quenchBlend * 4.4;

  // ---- Physics Bouncing Sparks Update (Bounces off Anvil Face & Workbench!) ----
  for (let i = 0; i < MAX_SPARKS; i++) {
    const p = sparks[i];
    if (p.life <= 0) continue;
    p.life -= rawDt;
    if (p.life <= 0) {
      p.sprite.visible = false;
      continue;
    }
    p.vel.y -= 9.8 * rawDt;
    p.pos.addScaledVector(p.vel, rawDt);

    // Bounce crisply off Anvil Top Surface!
    if (
      p.pos.y < ANVIL_TOP_Y + 0.02 &&
      p.pos.y > ANVIL_TOP_Y - 0.18 &&
      Math.abs(p.pos.x) < 0.58 &&
      Math.abs(p.pos.z - ANVIL_Z) < 0.24 &&
      p.vel.y < 0
    ) {
      p.pos.y = ANVIL_TOP_Y + 0.02;
      p.vel.y *= -0.52;
      p.vel.x *= 0.84;
      p.vel.z *= 0.84;
    } else if (p.pos.y < 0.03 && p.vel.y < 0) {
      // Bounce off scarred oak foreground workbench!
      p.pos.y = 0.03;
      p.vel.y *= -0.44;
      p.vel.x *= 0.78;
      p.vel.z *= 0.78;
    }

    const ratio = p.life / p.maxLife;
    const speedMag = Math.min(3.5, p.vel.length());
    p.sprite.position.copy(p.pos);
    // Elongated fiery spark streak scaled by live velocity!
    p.sprite.scale.set(p.size * (0.45 + ratio * 0.65), p.size * (0.75 + speedMag * 0.48), 1);
    p.mat.opacity = Math.min(1, ratio * 1.55);
  }

  // ---- Volumetric Steam Plumes Update ----
  steamEmitAcc += rawDt;
  const emitInterval = isQuenching ? 0.08 : 0.62;
  if (steamEmitAcc >= emitInterval && state !== 'reveal') {
    steamEmitAcc = 0;
    spawnSteam(TROUGH_POS, isQuenching ? 2 : 1, isQuenching ? 1.15 : 0.65);
  }
  for (let i = 0; i < MAX_STEAM; i++) {
    const p = steamPuffs[i];
    if (p.life <= 0) continue;
    p.life -= rawDt;
    if (p.life <= 0) {
      p.sprite.visible = false;
      continue;
    }
    p.pos.addScaledVector(p.vel, rawDt);
    p.pos.x += Math.sin(time * 2.6 + i) * rawDt * 0.12;
    const progress = 1 - p.life / p.maxLife;
    p.sprite.position.copy(p.pos);
    p.sprite.scale.setScalar(p.baseScale * (0.75 + progress * 1.15));
    p.mat.opacity = Math.sin(progress * Math.PI) * 0.34;
  }

  // ---- Ambient Drifting Hearth Embers ----
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    const e = ambientEmbers[i];
    e.sprite.position.y += e.speed * rawDt;
    e.sprite.position.x += Math.sin(time * 1.6 + e.phase) * e.drift * rawDt;
    if (e.sprite.position.y > 3.55) {
      e.sprite.position.y = 0.55;
      e.sprite.position.x = (Math.random() - 0.5) * 3.0;
    }
  }

  // ---- Cinematic Camera Choreography ----
  camShake = Math.max(0, camShake - rawDt * 0.35);
  camPunch = Math.max(0, camPunch - rawDt * 0.55);

  if (state === 'reveal') {
    // Sleek museum showcase orbit framing YOUR ENTIRE forged sword (pommel to kissaki tip) cleanly on 390px!
    const orbit = Math.sin(revealTimer * 0.55) * 0.42;
    const tx = Math.sin(orbit) * 2.86;
    const ty = 1.46 + Math.cos(revealTimer * 0.4) * 0.06;
    const tz = ANVIL_Z + Math.cos(orbit) * 2.88;
    camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, rawDt * 3.8));
    camera.lookAt(0, 0.74, ANVIL_Z);
  } else {
    // Iconic one-point perspective looking across scarred workbench & anvil toward Master & Hearth!
    const shakeX = (Math.random() - 0.5) * camShake;
    const shakeY = (Math.random() - 0.5) * camShake;
    const qPanX = quenchBlend * 0.34;
    const qPanY = -quenchBlend * 0.22;
    const targetCam = new THREE.Vector3(
      Math.sin(time * 0.45) * 0.04 + qPanX + shakeX,
      2.34 + qPanY - camPunch * 0.55 + shakeY,
      4.26 - camPunch * 1.15 - quenchBlend * 0.24
    );
    camera.position.lerp(targetCam, Math.min(1, rawDt * 7.5));
    camera.lookAt(qPanX * 0.8, 1.06 - quenchBlend * 0.26, -0.32 + quenchBlend * 0.42);
  }

  // Update shadows every 2nd frame for ultra-smooth 100+ FPS on phones!
  frameCounter++;
  if (frameCounter % 2 === 1) {
    renderer.shadowMap.needsUpdate = true;
  }

  const stats = postfx.render(scene, camera, {
    heat: fxHeat,
    flash: fxFlash,
    quench: fxQuench
  });
  lastDrawCalls = stats.calls;
  lastTriangles = stats.triangles;
}

// Lightweight QA & Inspection Bridge
window.__TEMPO_FORGE__ = {
  getState: () => ({
    state,
    track: selectedTrack,
    bpm: currentTrack.bpm,
    phase: PHASE_NAMES[currentPhase],
    quality: Number(quality.toFixed(1)),
    score: Math.round(score),
    combo,
    maxCombo,
    perfectCount,
    greatCount,
    goodCount,
    missCount,
    dents: Number(blade.getDentCount().toFixed(2)),
    bladeLength: Number(blade.getLength().toFixed(2)),
    forgeProgress: Number(forgeProgress.toFixed(2)),
    fps: currentFps,
    drawCalls: lastDrawCalls,
    triangles: lastTriangles,
    muted: audio.muted
  }),
  getNextNote: () => {
    const { beatFloat, secPerBeat } = audio.getBeatInfo();
    const n = chart.find((item) => !item.judged);
    if (!n) return null;
    return {
      type: n.type,
      dir: n.dir || 0,
      beat: n.beat,
      beatFloat: Number(beatFloat.toFixed(2)),
      secUntil: Number(((n.beat - beatFloat) * secPerBeat).toFixed(3)),
      holding: Boolean(n.holding),
      holdBeats: n.holdBeats || 0
    };
  },
  // Preview ceremonial reveal after gameplay testing
  triggerRevealNow: () => enterReveal()
};

selectTrack('ember', false);
syncSoundIcons();
updateHud();
requestAnimationFrame(tick);
