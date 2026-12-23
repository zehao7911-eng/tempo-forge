import * as THREE from '../vendor/three.module.min.js';
import { getTextures } from './textures.js';

// TEMPO FORGE V2 — Studio-Grade Architectural Japanese Tatara Swordsmith Workshop
// ZERO primitive toy figures — every hero asset is sculpted with ExtrudeGeometry bevels,
// LatheGeometry turned profiles, TubeGeometry curves, and custom GLSL fire/water/blackbody shaders!

export const ANVIL_TOP_Y = 0.98;
export const ANVIL_Z = 0.34;
export const TROUGH_POS = new THREE.Vector3(0.64, 0.34, 1.04);

// ---- Custom GLSL Procedural Volumetric Fire Shader for the Arched Stone Hearth ----
function createFireShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uBeat: { value: 0 },
      uSpirit: { value: 0 } // 0..1 shifts flames into radiant Forge Spirit gold-cyan!
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBeat;
      uniform float uSpirit;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float x = (uv.x - 0.5) * 2.0;
        float y = uv.y;

        // Rising swirling flame turbulence
        vec2 q = vec2(x * 2.1, y * 3.0 - uTime * (2.6 + uSpirit * 1.2));
        float n = fbm(q + vec2(fbm(q * 1.4 + uTime * 0.6) * 0.85, 0.0));

        // Sculpted flame silhouette tapering upwards
        float heightCap = 0.78 + uBeat * 0.14 + uSpirit * 0.12;
        float widthMask = 1.0 - smoothstep(0.10, 0.92 - y * 0.55, abs(x + (n - 0.5) * 0.52));
        float vertMask = smoothstep(0.0, 0.16, y) * (1.0 - smoothstep(0.28, heightCap, y + (n - 0.45) * 0.42));
        float flame = clamp(widthMask * vertMask * (0.85 + n * 1.15), 0.0, 1.0);

        if (flame < 0.03) discard;

        // Blackbody fire palette: deep crimson outer -> blazing orange -> white-gold core (or dragon-blue spirit!)
        vec3 outer = mix(vec3(0.95, 0.22, 0.03), vec3(0.18, 0.58, 1.0), uSpirit * 0.72);
        vec3 mid   = mix(vec3(1.0, 0.58, 0.10), vec3(0.55, 0.88, 1.0), uSpirit * 0.42);
        vec3 core  = vec3(1.0, 0.96, 0.78);

        vec3 col = mix(outer, mid, smoothstep(0.18, 0.62, flame));
        col = mix(col, core, smoothstep(0.68, 0.96, flame));

        // Balanced alpha so 3 layered flame planes stay rich & sculptural without clipping to solid white!
        gl_FragColor = vec4(col * (0.92 + uBeat * 0.22), flame * 0.54);
      }
    `
  });
}

// ---- Custom GLSL Shimmering Dark-Pond Water Shader for Coopered Oke Bucket ----
function createWaterShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uQuench: { value: 0 },
      uBeat: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uQuench;
      uniform float uBeat;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        if (r > 1.0) discard;

        float w1 = sin(r * 18.0 - uTime * (3.0 + uQuench * 14.0));
        float w2 = sin(p.x * 20.0 + uTime * 2.2) * cos(p.y * 20.0 - uTime * 1.9);
        float ripple = (w1 * 0.58 + w2 * 0.42) * (0.14 + uQuench * 0.48);

        // Deep nocturnal ink-teal reflection pool
        vec3 deepCol = vec3(0.02, 0.08, 0.13);
        vec3 midCol  = vec3(0.05, 0.19, 0.28);
        vec3 col = mix(midCol, deepCol, smoothstep(0.15, 0.96, r));

        // Warm hearth fire shimmer & cool moonlit rim reflection on the water!
        float warmRef = smoothstep(0.28, -0.36, p.y + ripple * 0.10) * (0.34 + uBeat * 0.12);
        col += vec3(0.84, 0.44, 0.14) * warmRef * (1.0 - uQuench * 0.55);
        float coolRef = smoothstep(-0.1, 0.42, -p.x + ripple * 0.08) * 0.18;
        col += vec3(0.32, 0.58, 0.92) * coolRef;

        // Specular ripple glints
        float spec = pow(max(0.0, ripple + 0.52), 4.2) * (0.24 + uQuench * 0.58);
        col += mix(vec3(0.58, 0.84, 0.96), vec3(0.76, 0.99, 1.0), uQuench) * spec;

        // Boiling luminous cyan-white rings right around the plunged red-hot steel!
        float boil = smoothstep(0.68, 0.04, r) * uQuench;
        float foam = smoothstep(0.45, 0.86, sin(r * 28.0 - uTime * 20.0) * 0.5 + 0.5) * boil;
        col += vec3(0.22, 0.88, 1.0) * boil * 0.78 + vec3(0.95, 0.99, 1.0) * foam * 0.62;

        // Deep rim ambient occlusion along the cedar staves
        col *= mix(0.34, 1.0, smoothstep(1.0, 0.76, r));

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

// ---- Custom GLSL Moonlit Shoji Washi Screen Shader (Soft Indigo Moonlight + Bamboo Shadow!) ----
function createShojiShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        // Cool nocturnal indigo-silver moonlit paper gradient
        vec3 topCol = vec3(0.42, 0.62, 0.94);
        vec3 botCol = vec3(0.16, 0.26, 0.46);
        vec3 col = mix(botCol, topCol, smoothstep(0.08, 0.92, uv.y));

        // Soft luminous moonlight disc behind the paper
        float moon = smoothstep(0.48, 0.06, length(uv - vec2(0.55, 0.72)));
        col += vec3(0.32, 0.44, 0.66) * moon;

        // Subtle swaying silhouette of a bamboo branch outside the window!
        float sway = sin(uTime * 0.85) * 0.015;
        float stem = smoothstep(0.028, 0.008, abs((uv.x + sway * uv.y) - (0.34 + uv.y * 0.18)));
        float leaf1 = smoothstep(0.045, 0.012, length((uv - vec2(0.46 + sway, 0.58)) * vec2(1.0, 3.2)));
        float leaf2 = smoothstep(0.045, 0.012, length((uv - vec2(0.32 + sway, 0.72)) * vec2(1.2, 2.8)));
        float shadow = clamp(stem * 0.55 + (leaf1 + leaf2) * 0.45, 0.0, 0.65);
        col *= (1.0 - shadow * 0.58);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

// ---- Soft Grounded Contact Shadow Decal Helper (Zero Floating Props!) ----
function createContactShadow(radiusX, radiusZ, opacity = 0.62) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(0.6, `rgba(0,0,0,${opacity * 0.42})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

// ---- Procedural Diagonal Twisted Straw Braid Texture for Sacred Shimenawa Rope ----
function createHempBraidTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a6824e';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = -128; i < 256; i += 14) {
    ctx.strokeStyle = '#d4b279';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
    ctx.strokeStyle = '#624622';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(i + 5, 0);
    ctx.lineTo(i + 133, 128);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---- Custom GLSL Volcanic Charcoal Crust + Pulsing Molten Fissures (Zero White Clipping!) ----
function createEmberCoreShader() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uBeat: { value: 0 }, uSpirit: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime;
      uniform float uBeat;
      uniform float uSpirit;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float centerHeat = smoothstep(1.05, 0.12, r);
        float n = noise(vUv * 12.0 + vec2(0.0, uTime * 0.15)) * 0.65 + noise(vUv * 24.0) * 0.35;
        float crack = smoothstep(0.36, 0.78, n) * centerHeat;
        float pulse = 0.82 + 0.18 * sin(uTime * 5.0 + n * 6.0) + uBeat * 0.24;

        // Dark charred coal crust with rich molten-amber fissures (never blows out to white!)
        vec3 crust = vec3(0.11, 0.04, 0.03);
        vec3 ember = mix(vec3(0.95, 0.26, 0.03), vec3(0.24, 0.62, 0.98), uSpirit * 0.38);
        vec3 hot   = vec3(1.00, 0.66, 0.16);
        vec3 col = mix(crust, ember, smoothstep(0.08, 0.52, crack));
        col = mix(col, hot, smoothstep(0.58, 0.94, crack));
        gl_FragColor = vec4(col * pulse, 1.0);
      }
    `
  });
}

// ---- Sculpted Folded White Shide Paper Lightning Talisman (for Sacred Shimenawa Rope!) ----
function createShideMesh(mat) {
  const s = new THREE.Shape();
  s.moveTo(-0.025, 0);
  s.lineTo(0.025, 0);
  s.lineTo(0.036, -0.09);
  s.lineTo(-0.008, -0.09);
  s.lineTo(0.024, -0.18);
  s.lineTo(-0.024, -0.18);
  s.lineTo(0.012, -0.27);
  s.lineTo(-0.038, -0.25);
  s.lineTo(-0.004, -0.16);
  s.lineTo(-0.042, -0.16);
  s.lineTo(-0.014, -0.07);
  s.lineTo(-0.032, -0.07);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
  return new THREE.Mesh(geo, mat);
}

// 1. ARCHITECTURAL JAPANESE TATARA SWORDSMITH SHRINE WORKSHOP
export function createForgeWorkshop() {
  const tex = getTextures();
  const root = new THREE.Group();

  const oakMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    normalMap: tex.charredOak.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: tex.charredOak.roughnessMap,
    roughness: 0.44, // Luxurious oiled satin counter catching warm fire + cool moonlight!
    metalness: 0.10
  });

  const timberMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    color: 0x3b2619,
    roughness: 0.78,
    metalness: 0.05
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    map: tex.plaster.map,
    normalMap: tex.plaster.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: 0x4b3d35,
    roughness: 0.92
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stone.map,
    normalMap: tex.stone.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    color: 0x766860,
    roughness: 0.88,
    metalness: 0.06
  });

  const ironMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: tex.forgedIron.roughnessMap,
    color: 0x48505e,
    roughness: 0.36,
    metalness: 0.88
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xd49c42,
    roughness: 0.28,
    metalness: 0.90
  });

  const cedarMat = new THREE.MeshStandardMaterial({
    map: tex.cedar,
    color: 0xc2926c,
    roughness: 0.68,
    metalness: 0.04
  });

  // ---- Oiled Dark Keyaki Foreground Workbench with Chamfered Front Molding ----
  const bench = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 3.8), oakMat);
  bench.position.set(0, -0.12, 1.05);
  bench.receiveShadow = true;
  root.add(bench);

  const benchTrim = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.06, 0.08), bronzeMat);
  benchTrim.position.set(0, -0.02, 2.94);
  root.add(benchTrim);

  // Dark stone smithy floor behind workbench
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x18120f, roughness: 0.92 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.45, -1.8);
  floor.receiveShadow = true;
  root.add(floor);

  // ---- Architectural Smithy Walls & Heavy Timber Framing ----
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 5.4), plasterMat);
  backWall.position.set(0, 2.1, -3.45);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), plasterMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-2.15, 2.1, -0.4);
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), plasterMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(2.15, 2.1, -0.4);
  root.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x15100e, roughness: 0.96 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.3, -0.4);
  root.add(ceiling);

  // Heavy Timber Pillars & Overhead Crossbeams
  for (const px of [-1.96, -1.08, 1.08, 1.96]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.9, 0.18), timberMat);
    post.position.set(px, 1.95, -3.32);
    root.add(post);
  }
  const mainLintBeam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.24), timberMat);
  mainLintBeam.position.set(0, 2.58, -2.28);
  root.add(mainLintBeam);

  for (const pz of [-2.28, -0.95, 0.55, 1.95]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.18, 0.18), timberMat);
    cross.position.set(0, 3.72, pz);
    root.add(cross);
  }

  // ---- Moonlit Indigo Japanese Shoji Lattice Window (Framed Cleanly Inside Portrait Left Wall!) ----
  const shojiGroup = new THREE.Group();
  shojiGroup.position.set(-1.38, 1.88, -2.02);
  shojiGroup.rotation.y = 0.56;
  root.add(shojiGroup);

  const shojiMat = createShojiShaderMaterial();
  const shojiPaper = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.48), shojiMat);
  shojiGroup.add(shojiPaper);

  // Authentic Kumiko cedar wood window frame + crisp lattice grid bars
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 0.06), timberMat);
  frameT.position.y = 0.75;
  shojiGroup.add(frameT);
  const frameB = frameT.clone();
  frameB.position.y = -0.75;
  shojiGroup.add(frameB);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.54, 0.06), timberMat);
  frameL.position.x = -0.60;
  shojiGroup.add(frameL);
  const frameR = frameL.clone();
  frameR.position.x = 0.60;
  shojiGroup.add(frameR);

  for (let gx = -0.30; gx <= 0.31; gx += 0.30) {
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.48, 0.03), timberMat);
    barV.position.set(gx, 0, 0.015);
    shojiGroup.add(barV);
  }
  for (let gy = -0.48; gy <= 0.49; gy += 0.32) {
    const barH = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.022, 0.03), timberMat);
    barH.position.set(0, gy, 0.015);
    shojiGroup.add(barH);
  }

  // ---- Center-Back Sculpted Arched Stone Forge Hearth (ExtrudeGeometry Arch + GLSL Flames!) ----
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(0, 0, -2.55);
  root.add(hearthGroup);

  // Monumental stone hearth base plinth
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.10, 1.15), stoneMat);
  hearthBase.position.set(0, 0.16, 0);
  hearthGroup.add(hearthBase);

  // Carved Stone Archway Surround via ExtrudeGeometry with bevels!
  const archShape = new THREE.Shape();
  archShape.moveTo(-1.02, 0);
  archShape.lineTo(1.02, 0);
  archShape.lineTo(1.02, 1.46);
  archShape.lineTo(-1.02, 1.46);
  archShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-0.68, 0);
  archHole.lineTo(-0.68, 0.62);
  archHole.absarc(0, 0.62, 0.68, Math.PI, 0, true);
  archHole.lineTo(0.68, 0);
  archHole.closePath();
  archShape.holes.push(archHole);

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3
  });
  const archWall = new THREE.Mesh(archGeo, stoneMat);
  archWall.position.set(0, 0.68, 0.08);
  hearthGroup.add(archWall);

  // Dark recess stone backplate inside the hearth chamber
  const fireBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 1.48, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1c120e, roughness: 0.95 })
  );
  fireBack.position.set(0, 1.40, -0.44);
  hearthGroup.add(fireBack);

  // Heavy bevelled iron flue hood crowning the stone arch
  const hoodCap = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.10, 0.84), ironMat);
  hoodCap.position.set(0, 2.20, 0.18);
  hearthGroup.add(hoodCap);
  const hoodBrass = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.036, 0.86), bronzeMat);
  hoodBrass.position.set(0, 2.15, 0.18);
  hearthGroup.add(hoodBrass);

  // Sculpted Glowing Charcoal Mound: Smooth Pulsing Magma Shader Core + 32 3D Faceted Coal Chunks!
  const emberCoreMat = createEmberCoreShader();
  const coalCore = new THREE.Mesh(new THREE.SphereGeometry(0.66, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), emberCoreMat);
  coalCore.scale.set(1.05, 0.36, 0.65);
  coalCore.position.set(0, 0.66, -0.02);
  hearthGroup.add(coalCore);

  const chunkGeo = new THREE.DodecahedronGeometry(0.088, 0);
  const darkCoalMat = new THREE.MeshStandardMaterial({
    color: 0x1c1513,
    emissive: new THREE.Color(0xff4208),
    emissiveIntensity: 0.42,
    roughness: 0.92,
    metalness: 0.08
  });
  for (let i = 0; i < 32; i++) {
    const c = new THREE.Mesh(chunkGeo, darkCoalMat);
    const ring = Math.floor(i / 8);
    const a = ((i % 8) / 8) * Math.PI * 2 + ring * 0.38;
    const rad = 0.14 + ring * 0.145;
    c.position.set(Math.cos(a) * rad * 1.12, 0.72 + Math.max(0, 0.22 - rad * 0.34), -0.02 + Math.sin(a) * rad * 0.56);
    c.scale.set(0.85 + (i % 3) * 0.32, 0.58 + (i % 2) * 0.32, 0.85 + ((i + 1) % 3) * 0.26);
    c.rotation.set(i * 1.15, i * 0.72, i * 0.54);
    hearthGroup.add(c);
  }

  // Multi-Plane Animated GLSL Volumetric Fire Flames Roaring Inside the Arch!
  const fireMat = createFireShaderMaterial();
  const flamePlanes = [];
  for (let f = 0; f < 3; f++) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.18 - f * 0.18, 1.15 - f * 0.10), fireMat);
    fp.position.set((f - 1) * 0.16, 1.24, -0.04 + f * 0.08);
    fp.rotation.y = (f - 1) * 0.22;
    hearthGroup.add(fp);
    flamePlanes.push(fp);
  }

  const hearthGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowWarm,
      color: 0xff7e20,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  hearthGlowSprite.position.set(0, 1.32, 0.12);
  hearthGlowSprite.scale.set(2.35, 1.65, 1);
  hearthGroup.add(hearthGlowSprite);

  // ---- Sacred Braided Japanese Shimenawa Rope + 5 Folded White Shide Streamers! ----
  const shimenawaGroup = new THREE.Group();
  shimenawaGroup.position.set(0, 2.34, -2.02);
  root.add(shimenawaGroup);

  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.26, 0.18, 0),
    new THREE.Vector3(-0.62, -0.02, 0.04),
    new THREE.Vector3(0.0, -0.09, 0.06),
    new THREE.Vector3(0.62, -0.02, 0.04),
    new THREE.Vector3(1.26, 0.18, 0)
  ]);
  const ropeGeo = new THREE.TubeGeometry(ropeCurve, 32, 0.056, 10, false);
  // Taper rope gracefully thicker in center, slender at ends (authentic Tatara Shimenawa silhouette!)
  const rPos = ropeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const centerWeight = Math.cos(THREE.MathUtils.clamp(x / 1.32, -1, 1) * Math.PI * 0.5);
    const pt = ropeCurve.getPoint(THREE.MathUtils.clamp((x + 1.26) / 2.52, 0, 1));
    const radialScale = 0.52 + centerWeight * 0.85;
    rPos.setY(i, pt.y + (rPos.getY(i) - pt.y) * radialScale);
    rPos.setZ(i, pt.z + (rPos.getZ(i) - pt.z) * radialScale);
  }
  rPos.needsUpdate = true;
  ropeGeo.computeVertexNormals();

  const hempBraidTex = createHempBraidTex();
  const hempMat = new THREE.MeshStandardMaterial({
    map: hempBraidTex,
    bumpMap: hempBraidTex,
    bumpScale: 0.025,
    color: 0xc29e68,
    roughness: 0.88,
    metalness: 0.02
  });
  const ropeMesh = new THREE.Mesh(ropeGeo, hempMat);
  shimenawaGroup.add(ropeMesh);

  // Vermilion braided binding cords around the Shimenawa
  const redCordMat = new THREE.MeshStandardMaterial({ color: 0xac221b, roughness: 0.72 });
  const shideMat = new THREE.MeshStandardMaterial({
    color: 0xf7f1e3,
    emissive: new THREE.Color(0x3a2614),
    emissiveIntensity: 0.25,
    roughness: 0.65,
    side: THREE.DoubleSide
  });

  const shides = [];
  for (const t of [0.16, 0.33, 0.50, 0.67, 0.84]) {
    const pt = ropeCurve.getPoint(t);
    const knot = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.014, 6, 12), redCordMat);
    knot.rotation.y = Math.PI / 2;
    knot.position.copy(pt);
    shimenawaGroup.add(knot);

    const sh = createShideMesh(shideMat);
    sh.position.set(pt.x, pt.y - 0.04, pt.z + 0.03);
    shimenawaGroup.add(sh);
    shides.push(sh);
  }

  // ---- Sculpted Ribbed Chochin Paper Lanterns (LatheGeometry with Bamboo Ribs & Tassels!) ----
  const lanterns = [];
  const lanternBodyMat = new THREE.MeshStandardMaterial({
    color: 0xffe0aa,
    emissive: new THREE.Color(0xff7d1e),
    emissiveIntensity: 1.38,
    roughness: 0.58
  });

  const lanternPts = [];
  for (let i = 0; i <= 20; i++) {
    const v = i / 20;
    const rib = Math.sin(v * Math.PI * 7) * 0.008;
    const rad = Math.max(0.045, Math.sin(v * Math.PI) * 0.165 + rib);
    lanternPts.push(new THREE.Vector2(rad, (v - 0.5) * 0.44));
  }
  const lanternGeo = new THREE.LatheGeometry(lanternPts, 20);

  for (const side of [-1, 1]) {
    const lg = new THREE.Group();
    lg.position.set(side * 1.02, 2.48, -1.78);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.92, 6), ironMat);
    cord.position.y = 0.62;
    lg.add(cord);

    const body = new THREE.Mesh(lanternGeo, lanternBodyMat);
    lg.add(body);

    // Lacquered top & bottom collars + dark horizontal bamboo ribs
    for (const ry of [-0.14, -0.07, 0, 0.07, 0.14]) {
      const rRad = Math.sin(((ry / 0.44) + 0.5) * Math.PI) * 0.166;
      const rib = new THREE.Mesh(new THREE.TorusGeometry(rRad, 0.005, 5, 18), timberMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.y = ry;
      lg.add(rib);
    }
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.045, 16), ironMat);
    capT.position.y = 0.22;
    lg.add(capT);
    const capB = capT.clone();
    capB.position.y = -0.22;
    lg.add(capB);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 8), redCordMat);
    tassel.position.y = -0.31;
    lg.add(tassel);

    const lGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowWarm,
        color: 0xff9834,
        transparent: true,
        opacity: 0.40,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    lGlow.scale.set(0.95, 0.95, 1);
    lg.add(lGlow);
    root.add(lg);
    lanterns.push(lg);
  }

  // ---- Right Wall Mounted Katana Weapon Rack (Authentic Swordsmith Heritage!) ----
  const rackGroup = new THREE.Group();
  rackGroup.position.set(1.52, 1.54, -2.05);
  rackGroup.rotation.y = -0.72;
  root.add(rackGroup);
  for (let k = 0; k < 2; k++) {
    const sy = k * 0.28;
    const scabbard = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.048, 0.036),
      new THREE.MeshStandardMaterial({ color: k === 0 ? 0x161214 : 0x6b1416, roughness: 0.22, metalness: 0.35 })
    );
    scabbard.position.set(0, sy, 0);
    rackGroup.add(scabbard);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.014, 14), bronzeMat);
    guard.rotation.z = Math.PI / 2;
    guard.position.set(-0.34, sy, 0);
    rackGroup.add(guard);
  }

  // ---- Foreground Right: Round Coopered Cedar Oke Water Bucket (LatheGeometry + Bronze Hoops + GLSL Water!) ----
  const troughGroup = new THREE.Group();
  troughGroup.position.copy(TROUGH_POS);
  root.add(troughGroup);

  // Turned coopered wooden barrel wall (LatheGeometry with chamfered lip & inner cavity!)
  const okeProfile = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.28, -0.34),
    new THREE.Vector2(0.35, 0.20),
    new THREE.Vector2(0.35, 0.24),
    new THREE.Vector2(0.31, 0.24),
    new THREE.Vector2(0.26, -0.22),
    new THREE.Vector2(0.0, -0.22)
  ];
  const okeMesh = new THREE.Mesh(new THREE.LatheGeometry(okeProfile, 24), cedarMat);
  okeMesh.castShadow = true;
  okeMesh.receiveShadow = true;
  troughGroup.add(okeMesh);

  // Twin Hammered Bronze Binding Hoops around the Oke Bucket
  for (const [hy, hr] of [[-0.14, 0.308], [0.10, 0.340]]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.014, 8, 28), bronzeMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    troughGroup.add(hoop);
  }

  // Ground contact shadow beneath the water bucket
  const troughShadow = createContactShadow(0.40, 0.40, 0.65);
  troughShadow.position.set(TROUGH_POS.x, 0.004, TROUGH_POS.z);
  root.add(troughShadow);

  // GLSL Shimmering Dark-Pond Ripple Water Disc inside the Oke Bucket
  const waterMat = createWaterShaderMaterial();
  const waterSurf = new THREE.Mesh(new THREE.CircleGeometry(0.315, 28), waterMat);
  waterSurf.rotation.x = -Math.PI / 2;
  waterSurf.position.y = 0.145;
  troughGroup.add(waterSurf);

  // ---- Foreground Left: Handcrafted Whetstone (Toishi) + Bamboo Ladle Framed Cleanly Inside Portrait! ----
  const whetGroup = new THREE.Group();
  whetGroup.position.set(-0.62, 0.0, 0.96);
  whetGroup.rotation.y = 0.42;
  root.add(whetGroup);

  const whetCradle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.19), timberMat);
  whetCradle.position.y = 0.028;
  whetCradle.castShadow = true;
  whetGroup.add(whetCradle);

  // Chamfered whetstone via ExtrudeGeometry!
  const wsShape = new THREE.Shape();
  wsShape.moveTo(-0.17, -0.06); wsShape.lineTo(0.17, -0.06);
  wsShape.lineTo(0.17, 0.06); wsShape.lineTo(-0.17, 0.06); wsShape.closePath();
  const wsGeo = new THREE.ExtrudeGeometry(wsShape, {
    depth: 0.055, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2
  });
  wsGeo.rotateX(-Math.PI / 2);
  const whetStone = new THREE.Mesh(
    wsGeo,
    new THREE.MeshStandardMaterial({ color: 0xbcb09a, roughness: 0.58, metalness: 0.06 })
  );
  whetStone.position.y = 0.055;
  whetStone.castShadow = true;
  whetGroup.add(whetStone);

  // Bamboo Ladle (Hishaku) resting gracefully across the corner!
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xc29e5a, roughness: 0.55 });
  const ladleCup = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.0, 0), new THREE.Vector2(0.048, 0),
      new THREE.Vector2(0.054, 0.085), new THREE.Vector2(0.046, 0.085),
      new THREE.Vector2(0.042, 0.01)
    ], 16),
    bambooMat
  );
  ladleCup.position.set(-0.22, 0.0, -0.18);
  whetGroup.add(ladleCup);
  const ladleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.36, 8), bambooMat);
  ladleStem.rotation.z = Math.PI / 2 - 0.14;
  ladleStem.rotation.y = 0.45;
  ladleStem.position.set(-0.08, 0.065, -0.14);
  whetGroup.add(ladleStem);

  const whetShadow = createContactShadow(0.32, 0.24, 0.52);
  whetShadow.position.set(-0.62, 0.004, 0.96);
  root.add(whetShadow);

  return {
    root,
    waterMat,
    waterSurf,
    troughGroup,
    update(time, beatPulse, quenchGlow, spiritLevel = 0) {
      emberCoreMat.uniforms.uTime.value = time;
      emberCoreMat.uniforms.uBeat.value = beatPulse;
      emberCoreMat.uniforms.uSpirit.value = spiritLevel;
      darkCoalMat.emissiveIntensity = 0.32 + beatPulse * 0.25 + spiritLevel * 0.18;
      fireMat.uniforms.uTime.value = time;
      fireMat.uniforms.uBeat.value = beatPulse;
      fireMat.uniforms.uSpirit.value = spiritLevel;

      hearthGlowSprite.material.opacity = 0.44 + beatPulse * 0.24 + spiritLevel * 0.14;
      hearthGlowSprite.material.color.setHex(spiritLevel > 0.5 ? 0xffb858 : 0xff7e20);
      const hs = 2.25 + beatPulse * 0.30 + spiritLevel * 0.25;
      hearthGlowSprite.scale.set(hs, hs * 0.72, 1);

      shojiMat.uniforms.uTime.value = time;
      waterMat.uniforms.uTime.value = time;
      waterMat.uniforms.uQuench.value = quenchGlow;
      waterMat.uniforms.uBeat.value = beatPulse;
      waterSurf.position.y = 0.145 + quenchGlow * Math.sin(time * 28.0) * 0.008;

      for (let i = 0; i < lanterns.length; i++) {
        lanterns[i].rotation.z = Math.sin(time * 1.3 + i * 2.1) * 0.032;
      }
      for (let i = 0; i < shides.length; i++) {
        shides[i].rotation.x = Math.sin(time * 3.4 + i * 1.1) * (0.08 + beatPulse * 0.10 + spiritLevel * 0.12);
      }
    }
  };
}

// 2. SCULPTED ARTISAN CAST-IRON ANVIL ON OCTAGONAL KEYAKI TIMBER BLOCK (ExtrudeGeometry + LatheGeometry!)
export function createAnvil() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, 0, ANVIL_Z);

  const stumpMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    normalMap: tex.charredOak.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: 0x523420,
    roughness: 0.78
  });
  const ironMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: tex.forgedIron.roughnessMap,
    color: 0x566172,
    roughness: 0.34,
    metalness: 0.90
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    color: 0xa4b0c4,
    roughness: 0.18,
    metalness: 0.96
  });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xdaa346, roughness: 0.28, metalness: 0.92 });

  // Ground contact shadow anchoring the heavy oak block firmly to the workbench!
  const shadow = createContactShadow(0.62, 0.56, 0.72);
  shadow.position.y = 0.005;
  root.add(shadow);

  // Hand-Hewn Octagonal Keyaki Timber Anvil Block + Chamfered Crown Cap!
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.54, 8), stumpMat);
  stump.position.y = 0.27;
  stump.rotation.y = Math.PI / 8;
  stump.castShadow = true;
  stump.receiveShadow = true;
  root.add(stump);

  const stumpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.04, 8), stumpMat);
  stumpCap.position.y = 0.55;
  stumpCap.rotation.y = Math.PI / 8;
  root.add(stumpCap);

  // Forged Iron Octagonal Hoop Straps + Brass Rivet Studs!
  for (const [hy, rad] of [[0.14, 0.505], [0.42, 0.476]]) {
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad + 0.008, 0.055, 8, 1, true), ironMat);
    hoop.position.y = hy;
    hoop.rotation.y = Math.PI / 8;
    root.add(hoop);
    for (let r = 0; r < 8; r++) {
      const ang = (r / 8) * Math.PI * 2;
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), bronzeMat);
      rivet.position.set(Math.cos(ang) * rad * 0.93, hy, Math.sin(ang) * rad * 0.93);
      root.add(rivet);
    }
  }

  // Sculpted Contoured Anvil Body Group (ExtrudeGeometry with genuine concave waist & arched foot!)
  const anvilBody = new THREE.Group();
  anvilBody.position.y = 0.57;
  root.add(anvilBody);

  const aShape = new THREE.Shape();
  aShape.moveTo(-0.44, 0.0);
  aShape.lineTo(-0.18, 0.0);
  aShape.quadraticCurveTo(0.0, 0.055, 0.18, 0.0); // Sculpted under-foot arch!
  aShape.lineTo(0.44, 0.0);
  aShape.lineTo(0.44, 0.075);
  aShape.quadraticCurveTo(0.28, 0.13, 0.29, 0.25); // Concave waist curve!
  aShape.lineTo(0.50, 0.30);
  aShape.lineTo(0.50, 0.385);
  aShape.lineTo(-0.44, 0.385);
  aShape.lineTo(-0.44, 0.30);
  aShape.lineTo(-0.30, 0.25);
  aShape.quadraticCurveTo(-0.28, 0.13, -0.44, 0.075);
  aShape.closePath();

  const anvilGeo = new THREE.ExtrudeGeometry(aShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 3
  });
  anvilGeo.translate(0, 0, -0.17);
  const bodyMesh = new THREE.Mesh(anvilGeo, ironMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  anvilBody.add(bodyMesh);

  // Mirror-Burnished Steel Striking Table (top flush at y = 0.57 + 0.41 = 0.98 = ANVIL_TOP_Y!)
  const faceShape = new THREE.Shape();
  faceShape.moveTo(-0.43, -0.17); faceShape.lineTo(0.49, -0.17);
  faceShape.lineTo(0.49, 0.17); faceShape.lineTo(-0.43, 0.17); faceShape.closePath();
  const faceGeo = new THREE.ExtrudeGeometry(faceShape, {
    depth: 0.026, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2
  });
  faceGeo.rotateX(-Math.PI / 2);
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, 0.384, 0);
  faceMesh.receiveShadow = true;
  anvilBody.add(faceMesh);

  // Smooth LatheGeometry Tapered Sweeping Horn extending left!
  const hornGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.006, 0.46),
    new THREE.Vector2(0.038, 0.34),
    new THREE.Vector2(0.078, 0.18),
    new THREE.Vector2(0.116, 0.0)
  ], 18);
  hornGeo.rotateZ(Math.PI / 2);
  const horn = new THREE.Mesh(hornGeo, ironMat);
  horn.position.set(-0.42, 0.325, 0);
  horn.scale.set(1.0, 0.85, 0.92);
  horn.castShadow = true;
  anvilBody.add(horn);

  // Hardy & Pritchel Holes on Heel + Embossed Bronze Artisan Medallion on Waist!
  const darkHoleMat = new THREE.MeshBasicMaterial({ color: 0x0b0c10 });
  const hardy = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.036, 0.055), darkHoleMat);
  hardy.position.set(0.36, 0.398, 0);
  anvilBody.add(hardy);
  const pritchel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.036, 10), darkHoleMat);
  pritchel.position.set(0.43, 0.398, 0);
  anvilBody.add(pritchel);

  // Sculpted 3D Bevelled Bronze Artisan Crest Medallion on Anvil Waist (True 3D Relief, zero flat decal!)
  const emblemBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.066, 0.016, 16),
    new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.65, metalness: 0.7 })
  );
  emblemBack.rotation.x = Math.PI / 2;
  emblemBack.position.set(0.02, 0.18, 0.188);
  anvilBody.add(emblemBack);
  const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.011, 8, 22), bronzeMat);
  emblemRing.position.set(0.02, 0.18, 0.198);
  anvilBody.add(emblemRing);
  const emblemBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.022, 6), bronzeMat);
  emblemBoss.rotation.x = Math.PI / 2;
  emblemBoss.position.set(0.02, 0.18, 0.198);
  anvilBody.add(emblemBoss);

  // Radiant Heat Pool Glow + Double Shockwave Impact Rings on Striking Face!
  const faceHeatMat = new THREE.MeshBasicMaterial({
    map: tex.glowWarm,
    color: 0xff7b20,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const faceHeat = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.42), faceHeatMat);
  faceHeat.rotation.x = -Math.PI / 2;
  faceHeat.position.set(0.03, 0.415, 0);
  anvilBody.add(faceHeat);

  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xfff0a2,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.19, 32), shockMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, 0.422, 0);
  anvilBody.add(shockRing);

  let recoil = 0;
  let shockT = 1.0;

  return {
    root,
    anvilBody,
    triggerImpact(strength = 1.0, hitX = 0, isPerfect = false) {
      recoil = Math.max(recoil, 0.034 * strength);
      shockT = 0;
      shockRing.position.x = hitX;
      shockMat.color.setHex(isPerfect ? 0xfff8c8 : 0xff9d36);
    },
    update(dt, heat) {
      recoil = THREE.MathUtils.lerp(recoil, 0, Math.min(1, dt * 22));
      anvilBody.position.y = 0.57 - recoil;
      faceHeatMat.opacity = 0.10 + heat * 0.38;

      if (shockT < 1.0) {
        shockT = Math.min(1.0, shockT + dt * 4.4);
        shockRing.scale.setScalar(0.65 + shockT * 2.9);
        shockMat.opacity = (1 - shockT) * 0.90;
      } else {
        shockMat.opacity = 0;
      }
    }
  };
}

// 3. REAL-TIME DEFORMING & GPU THERMAL-WAVE SHADED 3D KATANA + FORGED TONGS + FILIGREE TSUBA!
export function createForgingBlade() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, ANVIL_TOP_Y + 0.036, ANVIL_Z);

  const SEGS = 20;
  const RING = 6;
  const vertCount = (SEGS + 1) * RING + 2;
  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let i = 0; i <= SEGS; i++) {
    const u = i / SEGS;
    for (let j = 0; j < RING; j++) {
      const idx = i * RING + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = j / RING;
    }
  }
  const buttCenter = (SEGS + 1) * RING;
  const tipCenter = buttCenter + 1;
  uvs[buttCenter * 2] = 0; uvs[buttCenter * 2 + 1] = 0.5;
  uvs[tipCenter * 2] = 1; uvs[tipCenter * 2 + 1] = 0.5;

  for (let i = 0; i < SEGS; i++) {
    for (let j = 0; j < RING; j++) {
      const jn = (j + 1) % RING;
      const a = i * RING + j;
      const b = (i + 1) * RING + j;
      const c = (i + 1) * RING + jn;
      const d = i * RING + jn;
      indices.push(a, c, b, a, d, c);
    }
  }
  for (let j = 0; j < RING; j++) {
    indices.push(buttCenter, j, (j + 1) % RING);
  }
  const baseTip = SEGS * RING;
  for (let j = 0; j < RING; j++) {
    indices.push(tipCenter, baseTip + ((j + 1) % RING), baseTip + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  // Custom GPU Thermal Impact Wave Uniforms injected cleanly into PBR MeshStandardMaterial!
  const thermalUniforms = {
    uHitX: { value: 0.0 },
    uHitWave: { value: 0.0 },
    uHitRadius: { value: 0.0 }
  };

  const bladeMat = new THREE.MeshStandardMaterial({
    map: tex.damascus.map,
    normalMap: tex.damascus.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0xff520a),
    emissiveIntensity: 0.72,
    roughness: 0.30,
    metalness: 0.88
  });

  bladeMat.onBeforeCompile = (shader) => {
    shader.uniforms.uHitX = thermalUniforms.uHitX;
    shader.uniforms.uHitWave = thermalUniforms.uHitWave;
    shader.uniforms.uHitRadius = thermalUniforms.uHitRadius;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocalPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocalPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uHitX;\nuniform float uHitWave;\nuniform float uHitRadius;\nvarying vec3 vLocalPos;'
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float hitDist = abs(vLocalPos.x - uHitX);
        float spotGlow = exp(-hitDist * hitDist * 18.0) * uHitWave;
        float ringWave = exp(-pow((hitDist - uHitRadius) * 14.0, 2.0)) * uHitWave * 0.85;
        totalEmissiveRadiance += vec3(1.85, 1.12, 0.35) * spotGlow + vec3(1.4, 0.72, 0.16) * ringWave;
        `
      );
  };

  const bladeMesh = new THREE.Mesh(geo, bladeMat);
  bladeMesh.castShadow = true;
  bladeMesh.receiveShadow = true;
  root.add(bladeMesh);

  // Subtle warm molten aura hugging the steel
  const heatHaloMat = new THREE.SpriteMaterial({
    map: tex.glowWarm,
    color: 0xff6e18,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const heatHalo = new THREE.Sprite(heatHaloMat);
  heatHalo.scale.set(1.24, 0.30, 1);
  root.add(heatHalo);

  // ---- Sculpted Forged-Iron Blacksmith Tongs Gripping the Tang During Forging & Quench! ----
  const tongsGroup = new THREE.Group();
  const tongIronMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    color: 0x525a68,
    roughness: 0.36,
    metalness: 0.90
  });
  const brassPinMat = new THREE.MeshStandardMaterial({ color: 0xdfa648, roughness: 0.25, metalness: 0.92 });
  for (const s of [-1, 1]) {
    // Curved forging jaw gripping the steel tang
    const jawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0, s * 0.036),
      new THREE.Vector3(-0.04, 0, s * 0.052),
      new THREE.Vector3(-0.14, 0, 0),
      new THREE.Vector3(-0.62, 0.04, -s * 0.042)
    ]);
    const jawMesh = new THREE.Mesh(new THREE.TubeGeometry(jawCurve, 18, 0.015, 8, false), tongIronMat);
    jawMesh.castShadow = true;
    tongsGroup.add(jawMesh);
  }
  const pivotBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.052, 12), brassPinMat);
  pivotBolt.position.set(-0.14, 0, 0);
  tongsGroup.add(pivotBolt);
  root.add(tongsGroup);

  // ---- Ornate Pierced-Filigree Brass Tsuba + Habaki + Diamond-Wrapped Crimson Tsuka Hilt! ----
  const hiltGroup = new THREE.Group();
  hiltGroup.visible = false;
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8b94e, roughness: 0.22, metalness: 0.94 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0x9b181b, roughness: 0.68, metalness: 0.08 });
  const sameMat = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.72 }); // White rayskin under-wrap!

  const habaki = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.040, 0.098), goldMat);
  habaki.position.set(0.038, 0, 0);
  hiltGroup.add(habaki);

  // Pierced Filigree Tsuba Handguard via ExtrudeGeometry with 4 ornamental wave cutouts!
  const tsubaShape = new THREE.Shape();
  tsubaShape.absellipse(0, 0, 0.098, 0.118, 0, Math.PI * 2, false, 0);
  for (let h = 0; h < 4; h++) {
    const a = (h / 4) * Math.PI * 2 + Math.PI / 4;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.056, Math.sin(a) * 0.068, 0.021, 0, Math.PI * 2, true);
    tsubaShape.holes.push(hole);
  }
  const tsubaGeo = new THREE.ExtrudeGeometry(tsubaShape, {
    depth: 0.016, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2
  });
  tsubaGeo.rotateY(Math.PI / 2);
  const tsuba = new THREE.Mesh(tsubaGeo, goldMat);
  tsuba.position.set(-0.016, 0, 0);
  hiltGroup.add(tsuba);

  // Rayskin core + crisp diamond silk Tsuka-ito cross wraps!
  const tsuka = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.034, 0.066), sameMat);
  tsuka.position.set(-0.18, 0, 0);
  hiltGroup.add(tsuka);

  for (let w = 0; w < 7; w++) {
    const bx = -0.048 - w * 0.042;
    const bandA = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.041, 0.074), wrapMat);
    bandA.position.set(bx, 0, 0);
    bandA.rotation.x = 0.36;
    hiltGroup.add(bandA);
    const bandB = bandA.clone();
    bandB.rotation.x = -0.36;
    hiltGroup.add(bandB);
  }
  const fuchi = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.042, 0.076), goldMat);
  fuchi.position.set(-0.026, 0, 0);
  hiltGroup.add(fuchi);
  const kashira = fuchi.clone();
  kashira.position.set(-0.345, 0, 0);
  hiltGroup.add(kashira);
  root.add(hiltGroup);

  const dentProfile = new Float32Array(SEGS + 1);
  const bendProfile = new Float32Array(SEGS + 1);
  let totalDents = 0;
  let lastProgress = 0;

  function reshape({ progress = 0, sharpness = 0, heat = 0.85, temper = 0 } = {}) {
    lastProgress = progress;
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const sh = THREE.MathUtils.clamp(sharpness, 0, 1);
    const h = THREE.MathUtils.clamp(heat, 0, 1);
    const tmp = THREE.MathUtils.clamp(temper, 0, 1);

    const dentPenalty = Math.min(0.42, totalDents * 0.040);
    const len = THREE.MathUtils.lerp(0.58, 1.26 - dentPenalty * 0.72, p);
    const halfLen = len * 0.5;
    const baseThick = THREE.MathUtils.lerp(0.070, 0.017 + dentPenalty * 0.034, p);
    const baseWidth = THREE.MathUtils.lerp(0.118, 0.088 + dentPenalty * 0.04, p);
    const curveAmp = p * (0.105 - dentPenalty * 0.08);

    const pos = geo.attributes.position;
    const col = geo.attributes.color;

    for (let i = 0; i <= SEGS; i++) {
      const u = i / SEGS;
      const x = -halfLen + u * len;
      const tipFactor = u > 0.80 ? Math.max(0.04, 1.0 - Math.pow((u - 0.80) / 0.20, 1.35) * (0.56 + p * 0.42)) : 1.0;
      const buttTaper = u < 0.08 ? 0.82 + (u / 0.08) * 0.18 : 1.0;

      const dLump = dentProfile[i];
      const bWiggle = bendProfile[i];

      const w = baseWidth * tipFactor * buttTaper * (1.0 + dLump * 0.50);
      const t = baseThick * (0.65 + 0.35 * tipFactor) * (1.0 + Math.abs(dLump) * 0.65);
      const curveZ = -Math.pow(u, 1.85) * curveAmp + bWiggle * 0.092;
      const curveY = Math.sin(u * Math.PI) * bWiggle * 0.045;

      const edgeThick = THREE.MathUtils.lerp(t * 0.84, 0.0016, sh * 0.88 + p * 0.12);
      const ridgeZ = THREE.MathUtils.lerp(0.0, -w * 0.20, sh);

      const pts = [
        [-w * 0.50,  t * 0.85],
        [ ridgeZ,    t * 1.16],
        [ w * 0.56,  edgeThick * 0.35],
        [ ridgeZ,   -t * 1.16],
        [-w * 0.50, -t * 0.85],
        [-w * 0.55,  0.0]
      ];

      const dentDark = Math.min(0.45, Math.abs(dLump) * 0.42);
      const heatProfile = h * (0.52 + 0.48 * Math.sin(u * Math.PI));

      for (let j = 0; j < RING; j++) {
        const idx = i * RING + j;
        pos.setXYZ(idx, x, pts[j][1] + curveY, pts[j][0] + curveZ);

        const isEdge = j === 2;
        const isRidge = j === 1 || j === 3;
        const coolR = isEdge ? 0.98 : isRidge ? 0.84 : 0.38;
        const coolG = isEdge ? 0.99 : isRidge ? 0.88 : 0.42;
        const coolB = isEdge ? 1.00 : isRidge ? 0.96 : 0.52;

        const hotR = isEdge ? 1.00 : isRidge ? 0.94 : 0.34;
        const hotG = isEdge ? 0.72 : isRidge ? 0.38 : 0.16;
        const hotB = isEdge ? 0.20 : isRidge ? 0.08 : 0.09;

        const blendH = heatProfile * (1 - tmp * 0.48);
        col.setXYZ(
          idx,
          THREE.MathUtils.lerp(coolR, hotR, blendH) * (1 - dentDark),
          THREE.MathUtils.lerp(coolG, hotG, blendH) * (1 - dentDark),
          THREE.MathUtils.lerp(coolB, hotB, blendH) * (1 - dentDark)
        );
      }
    }

    pos.setXYZ(buttCenter, -halfLen - 0.01, 0, bendProfile[0] * 0.05);
    pos.setXYZ(tipCenter, halfLen + 0.016 * (0.4 + p), bendProfile[SEGS] * 0.02, -curveAmp + bendProfile[SEGS] * 0.09);
    col.setXYZ(buttCenter, 0.32, 0.22, 0.20);
    col.setXYZ(tipCenter, 0.96, 0.82, 0.56);

    pos.needsUpdate = true;
    col.needsUpdate = true;
    geo.computeVertexNormals();

    hiltGroup.position.set(-halfLen + 0.02, 0, bendProfile[0] * 0.05);
    tongsGroup.position.set(-halfLen + 0.01, 0, bendProfile[0] * 0.05);

    const emCol = new THREE.Color().setRGB(
      1.0,
      THREE.MathUtils.lerp(0.18, 0.48, h),
      THREE.MathUtils.lerp(0.02, 0.10, h)
    );
    bladeMat.emissive.copy(emCol);
    bladeMat.emissiveIntensity = Math.pow(h, 1.35) * 0.90 * (1 - tmp * 0.38);
    bladeMat.roughness = THREE.MathUtils.lerp(0.42, 0.12, tmp * 0.65 + sh * 0.35);
    bladeMat.metalness = THREE.MathUtils.lerp(0.72, 0.98, tmp * 0.6 + p * 0.4);

    heatHaloMat.opacity = h * 0.14;
    heatHalo.scale.set(len * 1.10, 0.22 + h * 0.12, 1);
  }

  function triggerThermalWave(hitX = 0, strength = 1.0) {
    thermalUniforms.uHitX.value = hitX;
    thermalUniforms.uHitWave.value = Math.min(1.5, strength);
    thermalUniforms.uHitRadius.value = 0.04;
  }

  function updateThermal(dt) {
    if (thermalUniforms.uHitWave.value > 0.005) {
      thermalUniforms.uHitWave.value = Math.max(0, thermalUniforms.uHitWave.value - dt * 2.4);
      thermalUniforms.uHitRadius.value += dt * 1.55;
    }
  }

  function addDent(normPos = 0.5, severity = 1.0) {
    totalDents += severity;
    const center = Math.round(THREE.MathUtils.clamp(normPos, 0.12, 0.9) * SEGS);
    const dir = (Math.random() > 0.5 ? 1 : -1) * severity;
    for (let i = 0; i <= SEGS; i++) {
      const dist = Math.abs(i - center);
      if (dist <= 3) {
        const w = Math.cos((dist / 3.2) * Math.PI * 0.5);
        dentProfile[i] = THREE.MathUtils.clamp(dentProfile[i] + (Math.random() > 0.4 ? 0.65 : -0.45) * w * severity, -0.7, 1.45);
        bendProfile[i] = THREE.MathUtils.clamp(bendProfile[i] + dir * 0.60 * w, -1.6, 1.6);
      }
    }
  }

  function smoothDents(amount = 0.22) {
    for (let i = 0; i <= SEGS; i++) {
      dentProfile[i] *= (1 - amount);
      bendProfile[i] *= (1 - amount);
    }
    totalDents = Math.max(0, totalDents * (1 - amount * 0.65));
  }

  function reset() {
    dentProfile.fill(0);
    bendProfile.fill(0);
    totalDents = 0;
    hiltGroup.visible = false;
    tongsGroup.visible = true;
    root.position.set(0, ANVIL_TOP_Y + 0.036, ANVIL_Z);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1.0);
    thermalUniforms.uHitWave.value = 0;
    reshape({ progress: 0, sharpness: 0, heat: 0.90, temper: 0 });
  }

  reset();

  return {
    root,
    bladeMesh,
    hiltGroup,
    tongsGroup,
    reshape,
    triggerThermalWave,
    updateThermal,
    addDent,
    smoothDents,
    reset,
    getLength() { return THREE.MathUtils.lerp(0.58, 1.26, lastProgress); },
    getDentCount() { return totalDents; }
  };
}

// 4. SCULPTED OCTAGONAL JAPANESE TETSU-ZUCHI BLACKSMITH HAMMER (ExtrudeGeometry + Curved TubeGeometry Handle!)
export function createHammerRig() {
  const tex = getTextures();
  const root = new THREE.Group();

  const pivot = new THREE.Group();
  pivot.position.set(0.72, 1.46, 0.84);
  root.add(pivot);

  const oakMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    color: 0x9c6a42,
    roughness: 0.56
  });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0x2c1812, roughness: 0.78 });
  const headMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: tex.forgedIron.roughnessMap,
    color: 0x92a0b4,
    roughness: 0.22,
    metalness: 0.94
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe8b74e, roughness: 0.24, metalness: 0.92 });

  const arm = new THREE.Group();
  pivot.add(arm);

  // Ergonomically Curved Forging Handle via TubeGeometry!
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, -0.02, 0.04),
    new THREE.Vector3(-0.18, 0.02, 0.02),
    new THREE.Vector3(-0.46, 0.01, 0.0),
    new THREE.Vector3(-0.74, -0.01, 0.0)
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 20, 0.026, 10, false), oakMat);
  handle.castShadow = true;
  arm.add(handle);

  // Leather grip rings + brass pommel bolster
  for (let g = 0; g < 4; g++) {
    const gr = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.008, 6, 14), wrapMat);
    gr.rotation.y = Math.PI / 2;
    gr.position.set(0.04 - g * 0.042, -0.01 + g * 0.005, 0.032 - g * 0.005);
    arm.add(gr);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.055, 12), brassMat);
  collar.rotation.z = Math.PI / 2;
  collar.position.set(-0.58, 0.0, 0);
  arm.add(collar);

  // Chamfered Octagonal Japanese Forging Head (ExtrudeGeometry!)
  const octShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * 0.082;
    const y = Math.sin(a) * 0.082;
    if (i === 0) octShape.moveTo(x, y);
    else octShape.lineTo(x, y);
  }
  octShape.closePath();
  const octGeo = new THREE.ExtrudeGeometry(octShape, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 2
  });
  octGeo.rotateX(Math.PI / 2);
  octGeo.translate(-0.68, 0.11, 0);
  const headMesh = new THREE.Mesh(octGeo, headMat);
  headMesh.castShadow = true;
  arm.add(headMesh);

  // Mirror-polished striking crown + cross-peen bevel
  const faceCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.070, 0.074, 0.032, 16),
    new THREE.MeshStandardMaterial({ color: 0xdbe4f2, roughness: 0.14, metalness: 0.98 })
  );
  faceCap.position.set(-0.68, -0.145, 0);
  arm.add(faceCap);

  // Blazing Curved Edge-Shear Slash Ribbon!
  const slashGeo = new THREE.RingGeometry(0.28, 0.84, 28, 1, -Math.PI * 0.44, Math.PI * 0.88);
  const slashMat = new THREE.MeshBasicMaterial({
    color: 0xffe07d,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const slashArc = new THREE.Mesh(slashGeo, slashMat);
  slashArc.rotation.x = -Math.PI * 0.44;
  slashArc.position.set(0, ANVIL_TOP_Y + 0.12, ANVIL_Z + 0.06);
  root.add(slashArc);

  let mode = 'idle';
  let animT = 1.0;
  let targetX = 0;
  let swipeDir = 1;

  return {
    root,
    triggerStrike(hitX = 0) {
      mode = 'strike';
      animT = 0;
      targetX = hitX;
    },
    triggerSwipe(dir = 1) {
      mode = 'swipe';
      animT = 0;
      swipeDir = dir >= 0 ? 1 : -1;
    },
    update(dt, beatPulse, isQuenching) {
      animT = Math.min(1.0, animT + dt * (mode === 'swipe' ? 4.4 : 5.6));

      if (isQuenching) {
        pivot.position.lerp(new THREE.Vector3(1.22, 1.56, 1.05), Math.min(1, dt * 8));
        arm.rotation.set(0, -0.45, -0.60);
        slashMat.opacity = 0;
        return;
      }

      if (mode === 'strike' && animT < 1.0) {
        let swing = 0;
        if (animT < 0.14) {
          const k = animT / 0.14;
          swing = THREE.MathUtils.lerp(-0.50, 0.56, k * k);
        } else {
          const k = (animT - 0.14) / 0.86;
          swing = THREE.MathUtils.lerp(0.56, -0.36, 1 - Math.pow(1 - k, 2.4));
        }
        pivot.position.set(0.70 + targetX * 0.52, 1.40, 0.66);
        arm.rotation.set(0.08, 0.42, swing);
        slashMat.opacity = 0;
      } else if (mode === 'swipe' && animT < 1.0) {
        const k = 1 - Math.pow(1 - animT, 2.2);
        const sweepX = THREE.MathUtils.lerp(-0.56 * swipeDir, 0.62 * swipeDir, k);
        pivot.position.set(0.64 + sweepX * 0.66, 1.26, 0.68);
        arm.rotation.set(0.52, 0.42 - sweepX * 0.85, 0.34);

        slashArc.scale.set(swipeDir, 1, 1);
        slashArc.rotation.z = THREE.MathUtils.lerp(-0.68, 0.58, k) * swipeDir;
        slashMat.opacity = Math.sin(animT * Math.PI) * 0.92;
        slashMat.color.setHex(animT < 0.32 ? 0xfff8d4 : 0xff9b28);
      } else {
        pivot.position.lerp(new THREE.Vector3(0.74, 1.48 + beatPulse * 0.08, 0.82), Math.min(1, dt * 10));
        arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, 0.05, Math.min(1, dt * 10));
        arm.rotation.y = THREE.MathUtils.lerp(arm.rotation.y, 0.42, Math.min(1, dt * 10));
        arm.rotation.z = THREE.MathUtils.lerp(arm.rotation.z, -0.40 - beatPulse * 0.15, Math.min(1, dt * 10));
        slashMat.opacity = Math.max(0, slashMat.opacity - dt * 8);
      }
    }
  };
}

// 5. 3D SPATIAL DESCENDING RHYTHM-EMBER TELEGRAPH SYSTEM!
// Players literally watch luminous 3D Spirit-Ember notes plunge straight down into the exact steel target zone!
export function createTelegraphRig() {
  const tex = getTextures();
  const root = new THREE.Group();

  // ---- A. 3D Descending Strike Beacons (Up to 2 upcoming Strike notes!) ----
  const strikeBeacons = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    g.visible = false;

    // Grounded target ring sitting flush above the glowing steel
    const darkRimMat = new THREE.MeshBasicMaterial({
      color: 0x160a06,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const darkRim = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.165, 32), darkRimMat);
    darkRim.rotation.x = -Math.PI / 2;
    g.add(darkRim);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff2ba,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.114, 0.146, 32), innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.006;
    g.add(inner);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xff7218,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.124, 0.168, 32), outerMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.012;
    g.add(outer);

    // Graceful Top-Fading Vertical Guide Thread (stays cleanly BELOW Shimenawa rope & HUD!)
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uOpacity: { value: 0.28 }, uColor: { value: new THREE.Color(0xffc864) } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main(){
          float fade = smoothstep(1.0, 0.18, vUv.y) * smoothstep(0.0, 0.10, vUv.y);
          gl_FragColor = vec4(uColor, fade * uOpacity);
        }
      `
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.015, 0.88, 8, 1, true), beamMat);
    beam.position.y = 0.44;
    g.add(beam);

    // High-Contrast Sculpted 3D Spirit-Ember Diamond (Dark Obsidian Rim + Bright Gold Core pops over fire!)
    const dropGroup = new THREE.Group();
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x240b06, side: THREE.BackSide });
    const orbRim = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), rimMat);
    dropGroup.add(orbRim);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.054, 0), orbMat);
    dropGroup.add(orb);
    const orbHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowWarm,
        color: 0xff8c1c,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    orbHalo.scale.set(0.28, 0.28, 1);
    dropGroup.add(orbHalo);
    g.add(dropGroup);

    root.add(g);
    strikeBeacons.push({ group: g, darkRimMat, innerMat, outer, outerMat, beamMat, dropGroup, orb, orbRim, orbMat });
  }

  // ---- B. SWIPE Elevated 3D Fire-Steel Arc Track + Converging Timing Gates! ----
  const swipeGroup = new THREE.Group();
  swipeGroup.position.set(0, ANVIL_TOP_Y + 0.24, ANVIL_Z + 0.04);
  swipeGroup.visible = false;

  const swipeShadowRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.018, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x140806, transparent: true, opacity: 0.76, depthWrite: false })
  );
  swipeGroup.add(swipeShadowRail);

  const swipeRailMat = new THREE.MeshBasicMaterial({
    color: 0xffd058,
    transparent: true,
    opacity: 0.96,
    depthWrite: false
  });
  const swipeRail = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.020, 0.044), swipeRailMat);
  swipeRail.position.y = 0.012;
  swipeGroup.add(swipeRail);

  const chevShape = new THREE.Shape();
  chevShape.moveTo(-0.085, -0.11);
  chevShape.lineTo(0.10, 0);
  chevShape.lineTo(-0.085, 0.11);
  chevShape.lineTo(-0.02, 0);
  chevShape.closePath();
  const chevGeo = new THREE.ShapeGeometry(chevShape);

  const swipeChevrons = [];
  for (let i = 0; i < 3; i++) {
    const cm = new THREE.MeshBasicMaterial({
      color: 0xfff5b8,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const m = new THREE.Mesh(chevGeo, cm);
    m.rotation.x = -Math.PI * 0.32;
    swipeGroup.add(m);
    swipeChevrons.push({ mesh: m, mat: cm });
  }

  const swipeGateMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98, depthWrite: false });
  const swipeGateL = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.032, 0.26), swipeGateMat);
  const swipeGateR = swipeGateL.clone();
  swipeGroup.add(swipeGateL, swipeGateR);
  root.add(swipeGroup);

  // ---- C. QUENCH 3D Cyan-Gold Halo Ring above Coopered Oke Water Bucket! ----
  const quenchGroup = new THREE.Group();
  quenchGroup.position.set(TROUGH_POS.x, TROUGH_POS.y + 0.28, TROUGH_POS.z);
  quenchGroup.visible = false;

  const qBaseMat = new THREE.MeshBasicMaterial({
    color: 0x62e6ff,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const qBase = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.245, 36), qBaseMat);
  qBase.rotation.x = -Math.PI / 2;
  quenchGroup.add(qBase);

  const qContractMat = new THREE.MeshBasicMaterial({
    color: 0xd8fcff,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const qContract = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.27, 36), qContractMat);
  qContract.rotation.x = -Math.PI / 2;
  qContract.position.y = 0.012;
  quenchGroup.add(qContract);

  const qFillMat = new THREE.MeshBasicMaterial({
    color: 0x7ef2ff,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const qFill = new THREE.Mesh(new THREE.CircleGeometry(0.195, 32), qFillMat);
  qFill.rotation.x = -Math.PI / 2;
  qFill.position.y = 0.005;
  quenchGroup.add(qFill);
  root.add(quenchGroup);

  return {
    root,
    hideAll() {
      strikeBeacons.forEach((b) => { b.group.visible = false; });
      swipeGroup.visible = false;
      quenchGroup.visible = false;
    },
    update(beatFloat, secPerBeat, upcomingNotes, activeQuenchNote, time) {
      strikeBeacons.forEach((b) => { b.group.visible = false; });
      swipeGroup.visible = false;
      quenchGroup.visible = false;

      if (!upcomingNotes.length) return;
      const primary = activeQuenchNote || upcomingNotes[0];
      const beatsLeft = primary.beat - beatFloat;
      const secLeft = beatsLeft * secPerBeat;

      if (primary.type === 'quench') {
        if (beatsLeft <= 2.6 && !primary.judged) {
          quenchGroup.visible = true;
          const isHolding = activeQuenchNote === primary && primary.holding;
          if (!isHolding) {
            const t = THREE.MathUtils.clamp(beatsLeft / 2.2, 0, 1);
            qContract.scale.setScalar(1.0 + t * 1.55);
            qContractMat.color.setHex(Math.abs(secLeft) <= 0.16 ? 0xffffff : 0x72eeff);
            qFill.scale.setScalar(0.01);
            qFillMat.opacity = 0;
          } else {
            const holdProg = THREE.MathUtils.clamp((beatFloat - primary.beat) / Math.max(0.5, primary.holdBeats), 0, 1);
            qFill.scale.setScalar(Math.max(0.05, holdProg));
            qFillMat.opacity = 0.54;
            const nearRel = holdProg >= 0.80;
            qContract.scale.setScalar(nearRel ? 1.08 + Math.sin(time * 24) * 0.08 : 1.02);
            qContractMat.color.setHex(nearRel ? 0xfff7c4 : 0x7ef2ff);
            qBaseMat.color.setHex(nearRel ? 0xffe478 : 0x62e6ff);
          }
        }
        return;
      }

      if (primary.type === 'swipe') {
        if (beatsLeft <= 2.35 && secLeft >= -0.24) {
          swipeGroup.visible = true;
          const dir = primary.dir || 1;
          const t = THREE.MathUtils.clamp(beatsLeft / 1.95, 0, 1);
          const inSweet = Math.abs(secLeft) <= 0.14;

          swipeRailMat.color.setHex(inSweet ? 0xffffff : 0xffbe3e);
          const gateOffset = 0.04 + t * 0.55;
          swipeGateL.position.x = -gateOffset;
          swipeGateR.position.x = gateOffset;

          for (let c = 0; c < swipeChevrons.length; c++) {
            const ch = swipeChevrons[c];
            const phase = ((time * 3.0 + c * 0.33) % 1.0);
            ch.mesh.position.set((-0.44 + phase * 0.88) * dir, 0.036, 0);
            ch.mesh.scale.set(dir * (inSweet ? 1.35 : 1.08), inSweet ? 1.35 : 1.08, 1);
            ch.mat.opacity = Math.sin(phase * Math.PI) * (inSweet ? 1.0 : 0.94);
            ch.mat.color.setHex(inSweet ? 0xffffff : 0xffe680);
          }
        }
        return;
      }

      // Primary is STRIKE — render 3D Descending Spirit-Ember Diamonds plunging onto the steel!
      let slot = 0;
      for (let i = 0; i < Math.min(2, upcomingNotes.length); i++) {
        const n = upcomingNotes[i];
        if (n.type !== 'strike') break;
        const bl = n.beat - beatFloat;
        const sl = bl * secPerBeat;
        if (bl > 2.35 || sl < -0.22) continue;

        const b = strikeBeacons[slot++];
        b.group.visible = true;
        // Elevated cleanly above the sculpted steel spine so rings NEVER clip into molten billet!
        b.group.position.set(n.hitX, ANVIL_TOP_Y + 0.125, ANVIL_Z + 0.02);

        const isPrimary = i === 0;
        const t = THREE.MathUtils.clamp(bl / 1.95, 0, 1);
        b.outer.scale.setScalar(1.0 + t * 1.65);

        // Descends gracefully within hearth arch height (0.86m -> 0.04m) — NEVER pierces Shimenawa or HUD!
        b.dropGroup.position.y = Math.pow(t, 1.12) * 0.84 + 0.04;
        b.orb.rotation.y = time * 4.2;
        b.orb.rotation.x = time * 2.1;
        b.orbRim.rotation.copy(b.orb.rotation);

        const inSweet = Math.abs(sl) <= 0.11;
        b.dropGroup.scale.setScalar(isPrimary ? (inSweet ? 1.36 : 1.0) : 0.56);
        b.darkRimMat.opacity = isPrimary ? 0.84 : 0.25;
        b.innerMat.color.setHex(inSweet ? 0xffffff : 0xffe490);
        b.innerMat.opacity = isPrimary ? 0.98 : 0.34;
        b.outerMat.color.setHex(inSweet ? 0xfff8d6 : 0xff6b1c);
        b.outerMat.opacity = isPrimary ? (1.0 - t * 0.32) : 0.24;
        b.beamMat.uniforms.uOpacity.value = isPrimary ? 0.32 : 0.10;
        b.orbMat.color.setHex(inSweet ? 0xffffff : 0xffdc78);
      }
    }
  };
}

// 6. SCULPTED CURVED BLACK-LACQUER & CRIMSON-VELVET KATANAKAKE STAND (Zero Milky Haze Cone!)
export function createSwordStand() {
  const root = new THREE.Group();
  root.position.set(0, 0.0, ANVIL_Z);
  root.visible = false;

  const lacquerMat = new THREE.MeshStandardMaterial({
    color: 0x120d10,
    roughness: 0.12,
    metalness: 0.42
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x8f1218,
    roughness: 0.88
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xebb94a,
    roughness: 0.22,
    metalness: 0.94
  });

  // Ground shadow under lacquer exhibition plinth
  const sh = createContactShadow(0.72, 0.36, 0.72);
  sh.position.y = 0.005;
  root.add(sh);

  // Bevelled Stepped Lacquer Plinth via ExtrudeGeometry!
  const bShape = new THREE.Shape();
  bShape.moveTo(-0.56, -0.20); bShape.lineTo(0.56, -0.20);
  bShape.lineTo(0.56, 0.20); bShape.lineTo(-0.56, 0.20); bShape.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: 0.09, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: 3
  });
  baseGeo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(baseGeo, lacquerMat);
  base.position.y = 0.016;
  base.receiveShadow = true;
  root.add(base);

  const goldInlay = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.014, 0.42), goldMat);
  goldInlay.position.y = 0.092;
  root.add(goldInlay);

  const velvetPad = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.022, 0.32), velvetMat);
  velvetPad.position.y = 0.122;
  root.add(velvetPad);

  // Sweeping Curved Traditional S-Scroll Side Arms (ExtrudeGeometry!)
  const armShape = new THREE.Shape();
  armShape.moveTo(-0.07, 0);
  armShape.lineTo(0.07, 0);
  armShape.quadraticCurveTo(0.05, 0.32, 0.065, 0.62);
  armShape.lineTo(0.042, 0.68);
  armShape.quadraticCurveTo(0.0, 0.61, -0.042, 0.68); // Smooth sculpted U-cradle notch!
  armShape.lineTo(-0.065, 0.62);
  armShape.quadraticCurveTo(-0.05, 0.32, -0.07, 0);
  armShape.closePath();
  const armGeo = new THREE.ExtrudeGeometry(armShape, {
    depth: 0.048, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.008, bevelSegments: 2
  });
  armGeo.rotateY(Math.PI / 2);

  for (const sx of [-0.32, 0.32]) {
    const arm = new THREE.Mesh(armGeo, lacquerMat);
    arm.position.set(sx - 0.024, 0.12, 0);
    arm.castShadow = true;
    root.add(arm);

    // Crimson velvet cradle liner pad inside the U-notch
    const pad = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 12, Math.PI), velvetMat);
    pad.rotation.z = Math.PI;
    pad.rotation.y = Math.PI / 2;
    pad.position.set(sx, 0.77, 0);
    root.add(pad);
  }

  // Sweeping Curved Cross-Bar + Embossed Gold Samurai Mon Crest!
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.072, 0.042), lacquerMat);
  crossBar.position.set(0, 0.36, 0);
  root.add(crossBar);

  const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 22), goldMat);
  crestRing.position.set(0, 0.36, 0.025);
  root.add(crestRing);
  const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 6), goldMat);
  crestCore.rotation.x = Math.PI / 2;
  crestCore.position.set(0, 0.36, 0.024);
  root.add(crestCore);

  return { root };
}
