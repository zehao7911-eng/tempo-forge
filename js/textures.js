import * as THREE from '../vendor/three.module.min.js';

// Handcrafted Japanese Master Blacksmith Workshop PBR Texture Pack + Sobel Normal Maps
// Warm scarred timber, hammer-pitted cast iron, folded Damascus steel, glowing charcoal hearth!

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function heightToNormal(hCanvas, strength = 2.4) {
  const w = hCanvas.width;
  const h = hCanvas.height;
  const src = hCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const oCtx = out.getContext('2d');
  const img = oCtx.createImageData(w, h);
  const dst = img.data;
  const s = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (s(x + 1, y - 1) + 2 * s(x + 1, y) + s(x + 1, y + 1) - (s(x - 1, y - 1) + 2 * s(x - 1, y) + s(x - 1, y + 1))) * strength;
      const dy = (s(x - 1, y + 1) + 2 * s(x, y + 1) + s(x + 1, y + 1) - (s(x - 1, y - 1) + 2 * s(x, y - 1) + s(x + 1, y - 1))) * strength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const k = (y * w + x) * 4;
      dst[k] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      dst[k + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      dst[k + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      dst[k + 3] = 255;
    }
  }
  oCtx.putImageData(img, 0, 0);
  return out;
}

function toTex(c, { rx = 1, ry = 1, srgb = true, clamp = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// 1. Rich Oiled Dark Japanese Keyaki / Charred Oak Workbench (Wide satin slabs, zero noisy striping!)
function createCharredOakPack() {
  const s = 256;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const r = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = mulberry32(307);

  ctx.fillStyle = '#2b1b12';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#787878'; // Smooth oiled satin wood catching warm overhead light!
  rCtx.fillRect(0, 0, s, s);

  // Broad artisanal timber planks (only 2 wide slabs per tile — serene, luxurious, zero harsh stripes!)
  for (let py = 0; py < s; py += 128) {
    const tone = Math.floor((rand() - 0.5) * 10);
    ctx.fillStyle = `rgb(${46 + tone}, ${29 + tone}, ${19 + tone})`;
    ctx.fillRect(0, py + 2, s, 124);
    ctx.fillStyle = '#140b06';
    ctx.fillRect(0, py, s, 2.5);
    hCtx.fillStyle = '#484848';
    hCtx.fillRect(0, py, s, 2.5);
    rCtx.fillStyle = '#c4c4c4';
    rCtx.fillRect(0, py, s, 2.5);
  }

  // Soft flowing dark wood grain ribbons
  for (let i = 0; i < 120; i++) {
    const y = rand() * s;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(92, 58, 34, 0.14)' : 'rgba(16, 8, 4, 0.18)';
    ctx.lineWidth = 1.5 + rand() * 3.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(s * 0.33, y + (rand() - 0.5) * 10, s * 0.66, y + (rand() - 0.5) * 10, s, y);
    ctx.stroke();

    hCtx.strokeStyle = rand() > 0.5 ? '#909090' : '#707070';
    hCtx.lineWidth = 1.5;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(s, y + (rand() - 0.5) * 3);
    hCtx.stroke();
  }

  // Subtle burnished oiled wear sheen & occasional subtle forge ember marks
  for (let i = 0; i < 12; i++) {
    const sx = rand() * s;
    const sy = rand() * s;
    const ang = (rand() - 0.5) * 0.4;
    rCtx.fillStyle = 'rgba(52, 52, 52, 0.22)';
    rCtx.beginPath();
    rCtx.ellipse(sx, sy, 22 + rand() * 24, 10 + rand() * 12, ang, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: toTex(col, { rx: 1, ry: 1, srgb: true }),
    normalMap: toTex(heightToNormal(h, 0.95), { rx: 1, ry: 1, srgb: false }),
    roughnessMap: toTex(r, { rx: 1, ry: 1, srgb: false })
  };
}

// 2. Hammer-Pitted Cast Iron (Anvil & Blacksmith Hammerhead)
function createForgedIronPack() {
  const s = 256;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(419);

  ctx.fillStyle = '#343942';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#848484';
  hCtx.fillRect(0, 0, s, s);

  // Subtle metallic forged hammer dimples & burnished bright anvil face streaks
  for (let i = 0; i < 420; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 2.5 + rand() * 9;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rad);
    if (rand() > 0.46) {
      g.addColorStop(0, 'rgba(130, 142, 160, 0.26)');
      g.addColorStop(1, 'rgba(50, 56, 66, 0)');
    } else {
      g.addColorStop(0, 'rgba(18, 20, 26, 0.34)');
      g.addColorStop(1, 'rgba(50, 56, 66, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const hg = hCtx.createRadialGradient(x, y, 0.5, x, y, rad);
    hg.addColorStop(0, rand() > 0.5 ? 'rgba(215,215,215,0.45)' : 'rgba(42,42,42,0.5)');
    hg.addColorStop(1, 'rgba(128,128,128,0)');
    hCtx.fillStyle = hg;
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Fine bright steel scuff marks across the striking face
  for (let i = 0; i < 55; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const len = 8 + rand() * 28;
    const a = rand() * Math.PI;
    ctx.strokeStyle = 'rgba(210, 222, 238, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 2.5), { rx: 2, ry: 2, srgb: false })
  };
}

// 3. Folded Japanese Damascus Steel + Wave Hamon Pattern!
function createDamascusPack() {
  const s = 256;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');

  ctx.fillStyle = '#bcc6d6';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  // Flowing folded steel grain ribbons
  for (let y = 0; y < s; y += 4) {
    const bright = Math.sin(y * 0.24) * 26;
    ctx.strokeStyle = `rgb(${182 + bright}, ${192 + bright}, ${210 + bright})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= s; x += 8) {
      const wy = y + Math.sin(x * 0.055 + y * 0.04) * 8 + Math.cos(x * 0.12 - y * 0.02) * 3;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    const hv = Math.round(128 + bright * 1.4);
    hCtx.strokeStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.lineWidth = 2.4;
    hCtx.beginPath();
    for (let x = 0; x <= s; x += 8) {
      const wy = y + Math.sin(x * 0.055 + y * 0.04) * 8;
      if (x === 0) hCtx.moveTo(x, wy);
      else hCtx.lineTo(x, wy);
    }
    hCtx.stroke();
  }

  // Gleaming undulating silver-white Hamon temper line along the cutting edge!
  const hamon = ctx.createLinearGradient(0, s * 0.65, 0, s);
  hamon.addColorStop(0, 'rgba(255, 252, 240, 0)');
  hamon.addColorStop(0.45, 'rgba(255, 250, 236, 0.55)');
  hamon.addColorStop(1, 'rgba(246, 250, 255, 0.85)');
  ctx.fillStyle = hamon;
  ctx.fillRect(0, s * 0.65, s, s * 0.35);

  return {
    map: toTex(col, { rx: 3, ry: 1, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.8), { rx: 3, ry: 1, srgb: false })
  };
}

// 4. Incandescent Roaring Charcoal Furnace Bed
function createGlowingCoalsTex() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(555);

  // Fiery glowing magma-orange bed underneath dark charcoal chunks
  const bg = ctx.createRadialGradient(128, 128, 14, 128, 128, 138);
  bg.addColorStop(0, '#fff4a8');
  bg.addColorStop(0.35, '#ff8624');
  bg.addColorStop(0.75, '#c42e12');
  bg.addColorStop(1, '#3b0e08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 160; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rx = 8 + rand() * 14;
    const ry = 6 + rand() * 11;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = rand() > 0.25 ? 'rgba(28, 16, 14, 0.88)' : 'rgba(255, 164, 48, 0.65)';
    ctx.beginPath();
    ctx.roundRect(-rx * 0.5, -ry * 0.5, rx, ry, 4);
    ctx.fill();
    ctx.restore();
  }
  return toTex(c, { rx: 1, ry: 1, srgb: true });
}

// 5. Aged Japanese Shikkui Workshop Plaster + Warm Cedar Slats
function createPlasterPack() {
  const s = 256;
  const c = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(612);

  ctx.fillStyle = '#4a3d35';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 360; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 6 + rand() * 18;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(98, 82, 68, 0.14)' : 'rgba(28, 22, 18, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    hCtx.fillStyle = rand() > 0.5 ? 'rgba(160,160,160,0.2)' : 'rgba(90,90,90,0.2)';
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  return {
    map: toTex(c, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.5), { rx: 2, ry: 2, srgb: false })
  };
}

function createCedarTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7c4c2e';
  ctx.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 24) {
    ctx.fillStyle = x % 48 === 0 ? '#8c5836' : '#724428';
    ctx.fillRect(x + 2, 0, 21, s);
    ctx.fillStyle = '#2d180c';
    ctx.fillRect(x, 0, 2, s);
  }
  return toTex(c, { rx: 2, ry: 1, srgb: true });
}

// 6. Crisp Radial Glow, Spark Streak & Volumetric Steam Sprites
function createRadialTex(c0, c1, c2) {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, c0);
  g.addColorStop(0.36, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return toTex(c, { clamp: true, srgb: true });
}

function createSparkTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 56);
  g.addColorStop(0, 'rgba(255,255,244,1)');
  g.addColorStop(0.26, 'rgba(255,212,96,0.92)');
  g.addColorStop(0.62, 'rgba(255,112,24,0.42)');
  g.addColorStop(1, 'rgba(255,60,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return toTex(c, { clamp: true, srgb: true });
}

function createSteamTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(909);
  for (let i = 0; i < 9; i++) {
    const x = 64 + (rand() - 0.5) * 34;
    const y = 64 + (rand() - 0.5) * 34;
    const r = 24 + rand() * 24;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(232, 240, 252, 0.34)');
    g.addColorStop(0.55, 'rgba(206, 220, 240, 0.14)');
    g.addColorStop(1, 'rgba(190, 210, 235, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { clamp: true, srgb: true });
}

// 7. Dramatic Warm Forge + Cool Skylight Studio PMREM Environment Map (Makes Steel & Iron Gleam!)
export function createForgeEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(36, 16, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main(){
          float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 forge = vec3(0.85, 0.32, 0.08);
          vec3 wall = vec3(0.14, 0.11, 0.14);
          vec3 roof = vec3(0.18, 0.28, 0.46);
          vec3 col = mix(forge, wall, smoothstep(0.15, 0.52, h));
          col = mix(col, roof, smoothstep(0.58, 0.92, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  envScene.add(dome);

  // Overhead warm smithy strip light (like Zangeki Tofu's crisp overhead reflection down the counter!)
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.4, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8 })
  );
  strip.position.set(0, 14, 0);
  envScene.add(strip);

  // Roaring orange hearth light card behind the Master
  const hearthCard = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff7c24 })
  );
  hearthCard.position.set(0, 2, -18);
  envScene.add(hearthCard);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

let PACK = null;
export function getTextures() {
  if (PACK) return PACK;
  PACK = {
    charredOak: createCharredOakPack(),
    forgedIron: createForgedIronPack(),
    damascus: createDamascusPack(),
    glowingCoals: createGlowingCoalsTex(),
    plaster: createPlasterPack(),
    cedar: createCedarTex(),
    spark: createSparkTex(),
    steam: createSteamTex(),
    glowWarm: createRadialTex('rgba(255,244,200,0.95)', 'rgba(255,146,38,0.48)', 'rgba(255,70,10,0)'),
    glowCyan: createRadialTex('rgba(232,255,255,0.95)', 'rgba(84,230,255,0.48)', 'rgba(40,160,240,0)')
  };
  return PACK;
}
