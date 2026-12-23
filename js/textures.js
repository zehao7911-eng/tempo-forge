import * as THREE from '../vendor/three.module.min.js';

// TEMPO FORGE V2 — Studio-Grade 512px Procedural PBR Textures, Sobel Normal Maps & Chiaroscuro PMREM
// Warm oiled Keyaki timber, hand-hammered iron, authentic Damascus wave + crystalline Hamon,
// stone hearth masonry, moonlit Shoji paper, anisotropic spark streak, and soft radial dust/steam!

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

function heightToNormal(hCanvas, strength = 1.6) {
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

// 1. Satin Oiled Dark Japanese Keyaki Timber (512px, wide serene slabs, glossy wear sheen!)
function createKeyakiPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const r = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = mulberry32(311);

  ctx.fillStyle = '#251710';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#6c6c6c';
  rCtx.fillRect(0, 0, s, s);

  // Two monumental wide hand-planed slabs per tile (zero noisy stripe artifacts!)
  for (let py = 0; py < s; py += 256) {
    const tone = Math.floor((rand() - 0.5) * 10);
    const grad = ctx.createLinearGradient(0, py, 0, py + 256);
    grad.addColorStop(0, `rgb(${40 + tone}, ${24 + tone}, ${16 + tone})`);
    grad.addColorStop(0.5, `rgb(${50 + tone}, ${31 + tone}, ${20 + tone})`);
    grad.addColorStop(1, `rgb(${36 + tone}, ${22 + tone}, ${15 + tone})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, py + 3, s, 250);

    // Recessed subtle plank join
    ctx.fillStyle = '#110905';
    ctx.fillRect(0, py, s, 3);
    hCtx.fillStyle = '#404040';
    hCtx.fillRect(0, py, s, 3);
    rCtx.fillStyle = '#d4d4d4';
    rCtx.fillRect(0, py, s, 3);
  }

  // Organic flowing wood cathedral grain
  for (let i = 0; i < 240; i++) {
    const y = rand() * s;
    const amp = 6 + rand() * 16;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(104, 66, 38, 0.14)' : 'rgba(14, 7, 3, 0.22)';
    ctx.lineWidth = 1.2 + rand() * 3.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(s * 0.33, y + (rand() - 0.5) * amp, s * 0.66, y + (rand() - 0.5) * amp, s, y);
    ctx.stroke();

    hCtx.strokeStyle = rand() > 0.5 ? '#8e8e8e' : '#727272';
    hCtx.lineWidth = 1.6;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(s, y + (rand() - 0.5) * 4);
    hCtx.stroke();
  }

  // Hand-oiled glossy patina pools (catches warm hearth & cool moonlit window reflections!)
  for (let i = 0; i < 18; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const g = rCtx.createRadialGradient(x, y, 4, x, y, 36 + rand() * 54);
    g.addColorStop(0, 'rgba(38,38,38,0.38)');
    g.addColorStop(1, 'rgba(108,108,108,0)');
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(x, y, 90, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: toTex(col, { rx: 1, ry: 1, srgb: true }),
    normalMap: toTex(heightToNormal(h, 0.85), { rx: 1, ry: 1, srgb: false }),
    roughnessMap: toTex(r, { rx: 1, ry: 1, srgb: false })
  };
}

// 2. Hand-Hammered Forged Cast Iron (512px micro-dimples + burnished specular face wear!)
function createForgedIronPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const r = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = mulberry32(431);

  ctx.fillStyle = '#3c434f';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 650; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 4 + rand() * 14;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rad);
    if (rand() > 0.45) {
      g.addColorStop(0, 'rgba(136, 148, 168, 0.22)');
      g.addColorStop(1, 'rgba(60, 67, 79, 0)');
    } else {
      g.addColorStop(0, 'rgba(20, 22, 28, 0.30)');
      g.addColorStop(1, 'rgba(60, 67, 79, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const hg = hCtx.createRadialGradient(x, y, 0.5, x, y, rad);
    hg.addColorStop(0, rand() > 0.5 ? 'rgba(195,195,195,0.40)' : 'rgba(55,55,55,0.45)');
    hg.addColorStop(1, 'rgba(128,128,128,0)');
    hCtx.fillStyle = hg;
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();

    rCtx.fillStyle = rand() > 0.5 ? 'rgba(50,50,50,0.22)' : 'rgba(140,140,140,0.18)';
    rCtx.beginPath();
    rCtx.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine brushed steel wear streaks
  for (let i = 0; i < 90; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const len = 14 + rand() * 44;
    const a = (rand() - 0.5) * 0.5;
    ctx.strokeStyle = 'rgba(215, 226, 244, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.8), { rx: 2, ry: 2, srgb: false }),
    roughnessMap: toTex(r, { rx: 2, ry: 2, srgb: false })
  };
}

// 3. Folded Japanese Tamahagane Damascus Steel + Wavy Crystalline Hamon Temper Line! (512px)
function createDamascusPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');

  ctx.fillStyle = '#aeb9cb';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  // Flowing multi-frequency folded steel ripples (Mokume-hada grain)
  for (let y = 0; y < s; y += 5) {
    const wave = Math.sin(y * 0.16) * 30 + Math.cos(y * 0.37) * 12;
    ctx.strokeStyle = `rgb(${Math.round(166 + wave)}, ${Math.round(176 + wave)}, ${Math.round(196 + wave)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= s; x += 8) {
      const wy = y + Math.sin(x * 0.036 + y * 0.028) * 14 + Math.cos(x * 0.085 - y * 0.016) * 5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    const hv = Math.round(128 + wave * 1.25);
    hCtx.strokeStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.lineWidth = 3.0;
    hCtx.beginPath();
    for (let x = 0; x <= s; x += 8) {
      const wy = y + Math.sin(x * 0.036 + y * 0.028) * 14;
      if (x === 0) hCtx.moveTo(x, wy);
      else hCtx.lineTo(x, wy);
    }
    hCtx.stroke();
  }

  // Radiant undulating Gunome-Midare Hamon temper crystal wave along cutting edge!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, s);
  for (let x = 0; x <= s; x += 6) {
    const hy = s * 0.62 + Math.sin(x * 0.048) * 26 + Math.sin(x * 0.11) * 11;
    ctx.lineTo(x, hy);
  }
  ctx.lineTo(s, s);
  ctx.closePath();
  const hg = ctx.createLinearGradient(0, s * 0.52, 0, s);
  hg.addColorStop(0, 'rgba(255, 253, 245, 0.85)');
  hg.addColorStop(0.28, 'rgba(232, 242, 255, 0.72)');
  hg.addColorStop(1, 'rgba(216, 228, 244, 0.90)');
  ctx.fillStyle = hg;
  ctx.fill();
  ctx.restore();

  return {
    map: toTex(col, { rx: 3, ry: 1, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.45), { rx: 3, ry: 1, srgb: false })
  };
}

// 4. Sculpted Stone Hearth Masonry (512px, mortar crevices + soot patina!)
function createStoneMasonryPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(733);

  ctx.fillStyle = '#1b1614';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#282828';
  hCtx.fillRect(0, 0, s, s);

  const rows = 6;
  const rowH = s / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 3 + (r % 2);
    const colW = s / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = 48 + Math.floor(rand() * 26);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 2})`;
      ctx.beginPath();
      ctx.roundRect(bx + 4, by + 4, colW - 8, rowH - 8, 8);
      ctx.fill();

      hCtx.fillStyle = `rgb(${150 + Math.floor(rand() * 45)}, ${150 + Math.floor(rand() * 45)}, ${150 + Math.floor(rand() * 45)})`;
      hCtx.beginPath();
      hCtx.roundRect(bx + 5, by + 5, colW - 10, rowH - 10, 8);
      hCtx.fill();
    }
  }

  // Soot mottling
  for (let i = 0; i < 320; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 6 + rand() * 24;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(18, 12, 10, 0.16)' : 'rgba(96, 82, 72, 0.10)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 2.2), { rx: 2, ry: 2, srgb: false })
  };
}

// 5. Aged Japanese Shikkui Workshop Plaster + Warm Coopered Cedar Staves
function createPlasterPack() {
  const s = 256;
  const c = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(612);

  ctx.fillStyle = '#40352e';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 320; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 8 + rand() * 22;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(84, 70, 58, 0.14)' : 'rgba(20, 16, 14, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    hCtx.fillStyle = rand() > 0.5 ? 'rgba(150,150,150,0.18)' : 'rgba(100,100,100,0.18)';
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  return {
    map: toTex(c, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.2), { rx: 2, ry: 2, srgb: false })
  };
}

function createCedarTex() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7e5232';
  ctx.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 32) {
    const g = ctx.createLinearGradient(x, 0, x + 32, 0);
    g.addColorStop(0, '#5a361e');
    g.addColorStop(0.18, '#8f5e3b');
    g.addColorStop(0.82, '#7d4f2f');
    g.addColorStop(1, '#472a16');
    ctx.fillStyle = g;
    ctx.fillRect(x + 2, 0, 29, s);
    ctx.fillStyle = '#241309';
    ctx.fillRect(x, 0, 2, s);
  }
  return toTex(c, { rx: 2, ry: 1, srgb: true });
}

function createGlowingCoalsTex() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(555);

  const bg = ctx.createRadialGradient(128, 128, 12, 128, 128, 138);
  bg.addColorStop(0, '#fff7be');
  bg.addColorStop(0.32, '#ff8a20');
  bg.addColorStop(0.72, '#bf260c');
  bg.addColorStop(1, '#2c0a06');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 150; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rx = 10 + rand() * 16;
    const ry = 7 + rand() * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = rand() > 0.24 ? 'rgba(22, 14, 12, 0.90)' : 'rgba(255, 174, 58, 0.70)';
    ctx.beginPath();
    ctx.roundRect(-rx * 0.5, -ry * 0.5, rx, ry, 4);
    ctx.fill();
    ctx.restore();
  }
  return toTex(c, { rx: 1, ry: 1, srgb: true });
}

// 6. Crisp Radial Glow, Elongated Directional Spark Streak & Soft Steam Wisps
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
  // Sleek tapered diamond-streak spark sprite (looks like real molten flying iron sparks, not soft dots!)
  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 54);
  g.addColorStop(0, 'rgba(255,255,250,1)');
  g.addColorStop(0.20, 'rgba(255,226,126,0.96)');
  g.addColorStop(0.55, 'rgba(255,118,22,0.45)');
  g.addColorStop(1, 'rgba(255,50,10,0)');
  ctx.save();
  ctx.translate(64, 64);
  ctx.scale(0.45, 1.0);
  ctx.translate(-64, -64);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  ctx.restore();
  return toTex(c, { clamp: true, srgb: true });
}

function createSteamTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(909);
  for (let i = 0; i < 8; i++) {
    const x = 64 + (rand() - 0.5) * 30;
    const y = 64 + (rand() - 0.5) * 30;
    const r = 20 + rand() * 20;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(226, 240, 255, 0.28)');
    g.addColorStop(0.55, 'rgba(196, 218, 240, 0.11)');
    g.addColorStop(1, 'rgba(180, 206, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { clamp: true, srgb: true });
}

// 7. Chiaroscuro Studio PMREM: Warm Charcoal Hearth + Cool Moonlit Shoji Window + Crisp Overhead Strip!
export function createForgeEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(36, 18, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main(){
          float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 forge = vec3(0.90, 0.34, 0.08);
          vec3 mid   = vec3(0.10, 0.10, 0.16);
          vec3 moon  = vec3(0.18, 0.34, 0.62);
          vec3 col = mix(forge, mid, smoothstep(0.16, 0.54, h));
          col = mix(col, moon, smoothstep(0.56, 0.94, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  envScene.add(dome);

  // Crisp overhead warm-white reflection bar (makes steel bevels & oiled timber gleam!)
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.35, 22),
    new THREE.MeshBasicMaterial({ color: 0xffecd0 })
  );
  strip.position.set(0, 14, 0);
  envScene.add(strip);

  // Cool indigo moonlit Shoji window reflection card on the left!
  const moonCard = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 12),
    new THREE.MeshBasicMaterial({ color: 0x6ba6ff, side: THREE.DoubleSide })
  );
  moonCard.rotation.y = Math.PI / 2;
  moonCard.position.set(-16, 4, -2);
  envScene.add(moonCard);

  // Blazing orange hearth card behind the anvil
  const hearthCard = new THREE.Mesh(
    new THREE.SphereGeometry(6.0, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff7b22 })
  );
  hearthCard.position.set(0, 1.5, -18);
  envScene.add(hearthCard);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

let PACK = null;
export function getTextures() {
  if (PACK) return PACK;
  PACK = {
    charredOak: createKeyakiPack(),
    forgedIron: createForgedIronPack(),
    damascus: createDamascusPack(),
    stone: createStoneMasonryPack(),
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
