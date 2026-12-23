import * as THREE from '../vendor/three.module.min.js';
import { getTextures } from './textures.js';

// TEMPO FORGE — Handcrafted 3D Japanese Master Blacksmith Workshop (Art-Polished Edition)
// Sculpted Master Blacksmith, shimmering GLSL water trough, vertex-shaded blackbody steel blade,
// brushed metallic anvil & hammer, crisp single-focus 3D telegraphs, and ceremonial Katanakake display stand!

export const ANVIL_TOP_Y = 0.96;
export const ANVIL_Z = 0.22;
export const TROUGH_POS = new THREE.Vector3(0.58, 0.34, 1.02);

function createCalligraphyTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e5d4b3';
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#6e2418';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 10, 112, 236);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120,86,48,0.07)' : 'rgba(255,248,230,0.07)';
    ctx.fillRect(Math.random() * 128, Math.random() * 256, 18, 4);
  }
  ctx.fillStyle = '#1b1411';
  ctx.font = 'bold 84px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('鍛', 64, 112);
  ctx.fillStyle = '#b42419';
  ctx.fillRect(80, 184, 22, 22);
  ctx.strokeStyle = '#f3e5c8';
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 188, 14, 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Custom Animated Dark-Pond Water Shader (Depth, Hearth Amber Reflection & Boiling Quench Ripples!)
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
        float r = length(p);

        // Ambient gentle concentric ripples + vigorous boiling rings during Quench!
        float w1 = sin(r * 26.0 - uTime * (3.2 + uQuench * 12.0));
        float w2 = sin(p.x * 18.0 + uTime * 2.4) * cos(p.y * 18.0 - uTime * 2.1);
        float ripple = (w1 * 0.55 + w2 * 0.45) * (0.14 + uQuench * 0.42);

        // Deep serene dark indigo-teal water with darker edges (depth illusion!)
        vec3 deepCol = vec3(0.03, 0.11, 0.16);
        vec3 midCol  = vec3(0.07, 0.24, 0.33);
        vec3 col = mix(midCol, deepCol, smoothstep(0.10, 0.56, r));

        // Warm amber specular reflection from the roaring hearth & overhead lamp
        float warmRef = smoothstep(0.32, -0.35, p.y + ripple * 0.12) * (0.28 + uBeat * 0.10);
        col += vec3(0.76, 0.42, 0.16) * warmRef * (1.0 - uQuench * 0.5);

        // Shimmering ripple highlight streaks
        float spec = pow(max(0.0, ripple + 0.5), 4.0) * (0.22 + uQuench * 0.55);
        col += mix(vec3(0.55, 0.80, 0.92), vec3(0.72, 0.98, 1.0), uQuench) * spec;

        // Luminous cyan-white boiling ring right around the plunged molten steel!
        float boil = smoothstep(0.34, 0.04, r) * uQuench;
        float foam = smoothstep(0.45, 0.88, sin(r * 38.0 - uTime * 18.0) * 0.5 + 0.5) * boil;
        col += vec3(0.25, 0.88, 1.0) * boil * 0.72 + vec3(0.95, 0.98, 1.0) * foam * 0.55;

        // Soft inner edge contact shadow against the cedar slats
        float edgeShade = smoothstep(0.50, 0.38, max(abs(p.x), abs(p.y)));
        col *= mix(0.42, 1.0, edgeShade);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

// 1. Atmospheric One-Point Perspective Japanese Blacksmith Workshop
export function createForgeWorkshop() {
  const tex = getTextures();
  const root = new THREE.Group();

  // Luxurious dark satin Keyaki timber workbench (smooth, calm, zero noisy stripes!)
  const oakMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    normalMap: tex.charredOak.normalMap,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: tex.charredOak.roughnessMap,
    roughness: 0.52,
    metalness: 0.08
  });

  const beamMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    color: 0x4c3425,
    roughness: 0.86,
    metalness: 0.04
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    map: tex.plaster.map,
    normalMap: tex.plaster.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    color: 0x5c4a3e,
    roughness: 0.92,
    metalness: 0.02
  });

  // Clean brushed dark bronze-slate iron (zero noisy black streak artifacts!)
  const hoodMetalMat = new THREE.MeshStandardMaterial({
    color: 0x3b404c,
    roughness: 0.42,
    metalness: 0.78
  });

  const ironDarkMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    color: 0x454c58,
    roughness: 0.38,
    metalness: 0.84
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdca74c,
    roughness: 0.28,
    metalness: 0.90
  });

  const cedarMat = new THREE.MeshStandardMaterial({
    map: tex.cedar,
    color: 0xb68664,
    roughness: 0.72,
    metalness: 0.04
  });

  // ---- Oiled Dark Japanese Workbench ----
  const bench = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 3.6), oakMat);
  bench.position.set(0, -0.12, 0.92);
  bench.receiveShadow = true;
  root.add(bench);

  const benchLip = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 0.16), beamMat);
  benchLip.position.set(0, -0.34, 2.66);
  root.add(benchLip);

  // Dark earthen-stone smithy floor behind workbench
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x1e1713, roughness: 0.94, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.45, -2.1);
  floor.receiveShadow = true;
  root.add(floor);

  // ---- Enclosed Architectural Walls & Ceiling ----
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.2), plasterMat);
  backWall.position.set(0, 2.05, -4.15);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 5.2), plasterMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-2.35, 2.05, -0.8);
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 5.2), plasterMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(2.35, 2.05, -0.8);
  root.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x19120f, roughness: 0.96 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.35, -0.8);
  root.add(ceiling);

  // Traditional Timber Columns & Overhead Beams
  for (const px of [-2.22, -1.16, 1.16, 2.22]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.9, 0.16), beamMat);
    post.position.set(px, 1.9, -4.02);
    root.add(post);
  }
  for (const pz of [-2.8, -1.35, 0.25, 1.85]) {
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.9, 0.18), beamMat);
    lp.position.set(-2.24, 1.9, pz);
    root.add(lp);
    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.9, 0.18), beamMat);
    rp.position.set(2.24, 1.9, pz);
    root.add(rp);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.20, 0.20), beamMat);
    cross.position.set(0, 3.82, pz);
    root.add(cross);
  }

  // Overhead Warm Linear Workshop Light Fixture
  const lampHousing = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.24), hoodMetalMat);
  lampHousing.position.set(0, 3.66, 0.28);
  root.add(lampHousing);
  const lampTube = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.05, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xffe9c2 })
  );
  lampTube.position.set(0, 3.61, 0.28);
  root.add(lampTube);

  // ---- Center-Back Roaring Charcoal Hearth (Hodo) ----
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(0, 0, -3.45);
  root.add(hearthGroup);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.plaster.map,
    normalMap: tex.plaster.normalMap,
    color: 0x3e3531,
    roughness: 0.90
  });
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.16, 1.05), stoneMat);
  hearthBase.position.set(0, 0.14, 0);
  hearthGroup.add(hearthBase);

  const hearthRimL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.98), stoneMat);
  hearthRimL.position.set(-0.91, 0.88, 0);
  hearthGroup.add(hearthRimL);
  const hearthRimR = hearthRimL.clone();
  hearthRimR.position.x = 0.91;
  hearthGroup.add(hearthRimR);
  const hearthBack = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.65, 0.26), stoneMat);
  hearthBack.position.set(0, 1.48, -0.42);
  hearthGroup.add(hearthBack);

  // Clean Brushed Iron Chimney Hood + Brass Rim Trim Band (sleek & architectural!)
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.12, 1.42, 4), hoodMetalMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(0, 2.74, 0.04);
  hearthGroup.add(hood);

  const hoodTrim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 1.62), brassMat);
  hoodTrim.position.set(0, 2.04, 0.04);
  hearthGroup.add(hoodTrim);

  // Incandescent Coal Bed
  const coalMat = new THREE.MeshStandardMaterial({
    map: tex.glowingCoals,
    emissive: new THREE.Color(0xff5a12),
    emissiveMap: tex.glowingCoals,
    emissiveIntensity: 1.95,
    roughness: 0.75
  });
  const coalBed = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.72), coalMat);
  coalBed.position.set(0, 0.74, 0.06);
  hearthGroup.add(coalBed);

  // Soft Warm Hearth Glow Halo behind the Master
  const hearthGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowWarm,
      color: 0xff8226,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  hearthGlowSprite.position.set(0, 1.18, 0.14);
  hearthGlowSprite.scale.set(2.2, 1.55, 1);
  hearthGroup.add(hearthGlowSprite);

  // Wooden Box Bellows (Fuigo) tucked neatly beside the hearth
  const bellows = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.50, 0.68), cedarMat);
  bellows.position.set(-1.38, 0.08, -3.26);
  root.add(bellows);
  const bellowsHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.30, 8), ironDarkMat);
  bellowsHandle.rotation.x = Math.PI / 2;
  bellowsHandle.position.set(-1.38, 0.18, -2.84);
  root.add(bellowsHandle);

  // ---- Hanging Calligraphy Scroll ("鍛" Forge) Clear of Chimney Hood underneath Left Lantern! ----
  const scrollGroup = new THREE.Group();
  scrollGroup.position.set(-1.34, 1.94, -3.72);
  scrollGroup.scale.setScalar(0.72);
  const scrollPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 1.08),
    new THREE.MeshStandardMaterial({ map: createCalligraphyTex(), roughness: 0.85 })
  );
  scrollGroup.add(scrollPaper);
  const rollerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.64, 8), beamMat);
  rollerTop.rotation.z = Math.PI / 2;
  rollerTop.position.y = 0.55;
  scrollGroup.add(rollerTop);
  const rollerBot = rollerTop.clone();
  rollerBot.position.y = -0.55;
  scrollGroup.add(rollerBot);
  root.add(scrollGroup);

  // ---- Side Wall Shelves, Warm Paper Lanterns (Framed Cleanly!), Sake Jars & Swords ----
  const lanterns = [];
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffd79e,
    emissive: new THREE.Color(0xff7d22),
    emissiveIntensity: 1.35,
    roughness: 0.55
  });

  for (const side of [-1, 1]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 2.4), beamMat);
    shelf.position.set(side * 2.02, 1.78, -2.05);
    root.add(shelf);

    // Warm Chochin Lantern hung cleanly inside the portrait framing!
    const lg = new THREE.Group();
    lg.position.set(side * 1.14, 2.58, -2.55);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.85, 6), ironDarkMat);
    cord.position.y = 0.52;
    lg.add(cord);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), lanternMat);
    body.scale.set(1, 1.34, 1);
    lg.add(body);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 10), ironDarkMat);
    capT.position.y = 0.21;
    lg.add(capT);
    const capB = capT.clone();
    capB.position.y = -0.21;
    lg.add(capB);
    const lGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowWarm,
        color: 0xff9b3c,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    lGlow.scale.set(0.95, 0.95, 1);
    lg.add(lGlow);
    root.add(lg);
    lanterns.push(lg);

    const ceramicMat = new THREE.MeshStandardMaterial({
      color: side < 0 ? 0x6b4735 : 0x3b4d5a,
      roughness: 0.36,
      metalness: 0.08
    });
    for (let j = 0; j < 3; j++) {
      const jar = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.06, 0),
          new THREE.Vector2(0.11, 0.10),
          new THREE.Vector2(0.10, 0.22),
          new THREE.Vector2(0.05, 0.29),
          new THREE.Vector2(0.06, 0.33)
        ], 10),
        ceramicMat
      );
      jar.position.set(side * 1.98, 1.81, -2.75 + j * 0.48);
      jar.scale.setScalar(0.85 + (j % 2) * 0.22);
      root.add(jar);
    }

    for (let k = 0; k < 2; k++) {
      const scabbard = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.06, 1.38),
        new THREE.MeshStandardMaterial({ color: k === 0 ? 0x1e1818 : 0x6f1a18, roughness: 0.28, metalness: 0.22 })
      );
      scabbard.position.set(side * 2.18, 2.38 + k * 0.26, -1.65);
      root.add(scabbard);
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.30), brassMat);
      hilt.position.set(side * 2.18, 2.38 + k * 0.26, -0.84);
      root.add(hilt);
    }
  }

  // ---- Foreground Right: Cedar Water Quench Trough with Shimmering GLSL Water Shader! ----
  const troughGroup = new THREE.Group();
  troughGroup.position.copy(TROUGH_POS);
  troughGroup.rotation.y = -0.24;
  root.add(troughGroup);

  const tW = 0.66, tH = 0.42, tD = 0.74, wall = 0.055;
  const tBot = new THREE.Mesh(new THREE.BoxGeometry(tW, 0.06, tD), cedarMat);
  tBot.position.y = -tH / 2 + 0.03;
  troughGroup.add(tBot);
  const tFront = new THREE.Mesh(new THREE.BoxGeometry(tW, tH, wall), cedarMat);
  tFront.position.z = tD / 2 - wall / 2;
  troughGroup.add(tFront);
  const tBack = tFront.clone();
  tBack.position.z = -tD / 2 + wall / 2;
  troughGroup.add(tBack);
  const tLeft = new THREE.Mesh(new THREE.BoxGeometry(wall, tH, tD - wall * 2), cedarMat);
  tLeft.position.x = -tW / 2 + wall / 2;
  troughGroup.add(tLeft);
  const tRight = tLeft.clone();
  tRight.position.x = tW / 2 - wall / 2;
  troughGroup.add(tRight);

  for (const hy of [-0.10, 0.11]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(tW + 0.025, 0.036, tD + 0.025), ironDarkMat);
    band.position.y = hy;
    troughGroup.add(band);
  }

  const waterMat = createWaterShaderMaterial();
  const waterSurf = new THREE.Mesh(new THREE.PlaneGeometry(tW - 0.11, tD - 0.11), waterMat);
  waterSurf.rotation.x = -Math.PI / 2;
  waterSurf.position.y = 0.135;
  troughGroup.add(waterSurf);

  // ---- Foreground Left: Authentic Japanese Whetstone (Toishi) on Timber Cradle + Brass Oil Vessel ----
  const whetGroup = new THREE.Group();
  whetGroup.position.set(-0.68, 0.0, 1.06);
  whetGroup.rotation.y = 0.34;
  root.add(whetGroup);

  const whetCradle = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.06, 0.18), beamMat);
  whetCradle.position.y = 0.03;
  whetCradle.castShadow = true;
  whetGroup.add(whetCradle);

  const whetStone = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.075, 0.13),
    new THREE.MeshStandardMaterial({ color: 0xb9ac96, roughness: 0.86, metalness: 0.05 })
  );
  whetStone.position.y = 0.088;
  whetStone.castShadow = true;
  whetGroup.add(whetStone);

  // Small hammered brass oil cup beside whetstone
  const oilCup = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.035, 0),
      new THREE.Vector2(0.058, 0.035),
      new THREE.Vector2(0.052, 0.08),
      new THREE.Vector2(0.044, 0.09)
    ], 14),
    brassMat
  );
  oilCup.position.set(-0.26, 0, -0.14);
  whetGroup.add(oilCup);

  return {
    root,
    coalMat,
    hearthGlowSprite,
    waterMat,
    waterSurf,
    troughGroup,
    lanterns,
    update(time, beatPulse, quenchGlow) {
      const flicker = 0.90 + Math.sin(time * 9.5) * 0.06 + Math.sin(time * 16.3) * 0.04;
      coalMat.emissiveIntensity = (1.75 + beatPulse * 0.85) * flicker;
      hearthGlowSprite.material.opacity = 0.44 + beatPulse * 0.22 + Math.sin(time * 7.2) * 0.05;
      const hs = 2.05 + beatPulse * 0.28;
      hearthGlowSprite.scale.set(hs, hs * 0.70, 1);

      waterMat.uniforms.uTime.value = time;
      waterMat.uniforms.uQuench.value = quenchGlow;
      waterMat.uniforms.uBeat.value = beatPulse;
      waterSurf.position.y = 0.135 + quenchGlow * Math.sin(time * 26.0) * 0.008;

      for (let i = 0; i < lanterns.length; i++) {
        lanterns[i].rotation.z = Math.sin(time * 1.3 + i * 2.1) * 0.032;
      }
    }
  };
}

// 2. Massive Cast-Iron Horned Anvil + Impact Shockwave Ring!
export function createAnvil() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, 0, ANVIL_Z);

  const stumpMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    normalMap: tex.charredOak.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    color: 0x563926,
    roughness: 0.80,
    metalness: 0.04
  });
  const ironMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: 0x566070,
    roughness: 0.34,
    metalness: 0.88
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    color: 0x9aa6b8,
    roughness: 0.20,
    metalness: 0.94
  });

  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.50, 0.56, 18), stumpMat);
  stump.position.y = 0.28;
  stump.castShadow = true;
  stump.receiveShadow = true;
  root.add(stump);

  for (const hy of [0.14, 0.44]) {
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.475, 0.485, 0.055, 18, 1, true), ironMat);
    hoop.position.y = hy;
    root.add(hoop);
  }

  const anvilBody = new THREE.Group();
  anvilBody.position.y = 0.56;
  root.add(anvilBody);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.10, 0.42), ironMat);
  foot.position.y = 0.05;
  foot.castShadow = true;
  anvilBody.add(foot);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.30), ironMat);
  waist.position.y = 0.17;
  waist.castShadow = true;
  anvilBody.add(waist);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.13, 0.38), ironMat);
  crown.position.set(0.04, 0.305, 0);
  crown.castShadow = true;
  crown.receiveShadow = true;
  anvilBody.add(crown);

  const face = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.032, 0.36), faceMat);
  face.position.set(0.04, 0.384, 0);
  face.receiveShadow = true;
  anvilBody.add(face);

  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.46, 12), ironMat);
  horn.rotation.z = Math.PI / 2;
  horn.position.set(-0.62, 0.33, 0);
  horn.castShadow = true;
  anvilBody.add(horn);

  const hardy = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.04, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x0e1015 })
  );
  hardy.position.set(0.38, 0.388, 0);
  anvilBody.add(hardy);

  const faceHeatMat = new THREE.MeshBasicMaterial({
    map: tex.glowWarm,
    color: 0xff7b20,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const faceHeat = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.42), faceHeatMat);
  faceHeat.rotation.x = -Math.PI / 2;
  faceHeat.position.set(0.02, 0.404, 0);
  anvilBody.add(faceHeat);

  // Expanding Golden Anvil Impact Shockwave Ring (visceral hit confirmation!)
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xffe894,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.21, 32), shockMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, 0.415, 0);
  anvilBody.add(shockRing);

  let recoil = 0;
  let shockT = 1.0;

  return {
    root,
    anvilBody,
    triggerImpact(strength = 1.0, hitX = 0, isPerfect = false) {
      recoil = Math.max(recoil, 0.032 * strength);
      shockT = 0;
      shockRing.position.x = hitX;
      shockMat.color.setHex(isPerfect ? 0xfff4b0 : 0xff9b32);
    },
    update(dt, heat) {
      recoil = THREE.MathUtils.lerp(recoil, 0, Math.min(1, dt * 22));
      anvilBody.position.y = 0.56 - recoil;
      faceHeatMat.opacity = 0.12 + heat * 0.36;

      if (shockT < 1.0) {
        shockT = Math.min(1.0, shockT + dt * 4.2);
        const s = 0.7 + shockT * 2.6;
        shockRing.scale.setScalar(s);
        shockMat.opacity = (1 - shockT) * 0.85;
      } else {
        shockMat.opacity = 0;
      }
    }
  };
}

// 3. REAL-TIME VERTEX-DEFORMING & BLACKBODY-SHADED 3D FORGING BLADE!
// Vertex colors preserve razor-sharp bevels, dark forge scale, magma-orange core, and gleaming Damascus edge (ZERO whiteout!)
export function createForgingBlade() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, ANVIL_TOP_Y + 0.036, ANVIL_Z);

  const SEGS = 16;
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

  const bladeMat = new THREE.MeshStandardMaterial({
    map: tex.damascus.map,
    normalMap: tex.damascus.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0xff5208),
    emissiveIntensity: 0.72,
    roughness: 0.34,
    metalness: 0.82
  });

  const bladeMesh = new THREE.Mesh(geo, bladeMat);
  bladeMesh.castShadow = true;
  bladeMesh.receiveShadow = true;
  root.add(bladeMesh);

  // Subtle warm molten aura hugging the steel (never blows out bevel geometry!)
  const heatHaloMat = new THREE.SpriteMaterial({
    map: tex.glowWarm,
    color: 0xff6e18,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const heatHalo = new THREE.Sprite(heatHaloMat);
  heatHalo.scale.set(1.22, 0.34, 1);
  root.add(heatHalo);

  // Ceremonial Katana Hilt Assembly (Brass Habaki + Tsuba + Crimson Silk Tsuka!)
  const hiltGroup = new THREE.Group();
  hiltGroup.visible = false;
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b850, roughness: 0.24, metalness: 0.92 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0x991c1e, roughness: 0.70, metalness: 0.08 });
  const darkGripMat = new THREE.MeshStandardMaterial({ color: 0x1a161b, roughness: 0.65 });

  const habaki = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.038, 0.095), goldMat);
  habaki.position.set(0.036, 0, 0);
  hiltGroup.add(habaki);

  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.018, 18), goldMat);
  tsuba.rotation.z = Math.PI / 2;
  tsuba.scale.set(1, 1, 1.25);
  tsuba.position.set(-0.008, 0, 0);
  hiltGroup.add(tsuba);

  const tsuka = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.034, 0.068), darkGripMat);
  tsuka.position.set(-0.175, 0, 0);
  hiltGroup.add(tsuka);

  for (let w = 0; w < 6; w++) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.040, 0.074), wrapMat);
    band.position.set(-0.055 - w * 0.046, 0, 0);
    band.rotation.x = 0.28;
    hiltGroup.add(band);
  }
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.040, 0.074), goldMat);
  pommel.position.set(-0.34, 0, 0);
  hiltGroup.add(pommel);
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

    const dentPenalty = Math.min(0.42, totalDents * 0.042);
    const len = THREE.MathUtils.lerp(0.56, 1.24 - dentPenalty * 0.72, p);
    const halfLen = len * 0.5;
    const baseThick = THREE.MathUtils.lerp(0.072, 0.018 + dentPenalty * 0.035, p);
    const baseWidth = THREE.MathUtils.lerp(0.118, 0.090 + dentPenalty * 0.04, p);
    const curveAmp = p * (0.10 - dentPenalty * 0.08);

    const pos = geo.attributes.position;
    const col = geo.attributes.color;

    for (let i = 0; i <= SEGS; i++) {
      const u = i / SEGS;
      const x = -halfLen + u * len;
      const tipFactor = u > 0.80 ? Math.max(0.05, 1.0 - Math.pow((u - 0.80) / 0.20, 1.35) * (0.55 + p * 0.42)) : 1.0;
      const buttTaper = u < 0.08 ? 0.82 + (u / 0.08) * 0.18 : 1.0;

      const dLump = dentProfile[i];
      const bWiggle = bendProfile[i];

      const w = baseWidth * tipFactor * buttTaper * (1.0 + dLump * 0.52);
      const t = baseThick * (0.65 + 0.35 * tipFactor) * (1.0 + Math.abs(dLump) * 0.68);
      const curveZ = -Math.pow(u, 1.85) * curveAmp + bWiggle * 0.095;
      const curveY = Math.sin(u * Math.PI) * bWiggle * 0.048;

      const edgeThick = THREE.MathUtils.lerp(t * 0.85, 0.0018, sh * 0.88 + p * 0.12);
      const ridgeZ = THREE.MathUtils.lerp(0.0, -w * 0.18, sh);

      const pts = [
        [-w * 0.50,  t * 0.85], // 0 spine top-back (darker forge scale!)
        [ ridgeZ,    t * 1.15], // 1 shinogi ridge top (gleaming bevel crest!)
        [ w * 0.56,  edgeThick * 0.35], // 2 white-gold / razor silver cutting edge!
        [ ridgeZ,   -t * 1.15], // 3 shinogi ridge bottom
        [-w * 0.50, -t * 0.85], // 4 spine bot-back
        [-w * 0.55,  0.0]       // 5 mune back spine
      ];

      // Rich sculptural forge shading per cross-section vertex!
      // Cool tempered steel: dark slate spine -> mirror-silver ridge -> radiant hamon cutting edge
      // Hot forging steel: dark scale spine -> fiery orange body -> bright amber-gold cutting edge
      const dentDark = Math.min(0.45, Math.abs(dLump) * 0.42);
      const heatProfile = h * (0.55 + 0.45 * Math.sin(u * Math.PI));

      for (let j = 0; j < RING; j++) {
        const idx = i * RING + j;
        pos.setXYZ(idx, x, pts[j][1] + curveY, pts[j][0] + curveZ);

        const isEdge = j === 2;
        const isRidge = j === 1 || j === 3;
        const coolR = isEdge ? 0.96 : isRidge ? 0.82 : 0.42;
        const coolG = isEdge ? 0.98 : isRidge ? 0.86 : 0.46;
        const coolB = isEdge ? 1.00 : isRidge ? 0.94 : 0.54;

        const hotR = isEdge ? 1.00 : isRidge ? 0.92 : 0.38;
        const hotG = isEdge ? 0.72 : isRidge ? 0.40 : 0.18;
        const hotB = isEdge ? 0.22 : isRidge ? 0.08 : 0.10;

        const blendH = heatProfile * (1 - tmp * 0.45);
        const rC = THREE.MathUtils.lerp(coolR, hotR, blendH) * (1 - dentDark);
        const gC = THREE.MathUtils.lerp(coolG, hotG, blendH) * (1 - dentDark);
        const bC = THREE.MathUtils.lerp(coolB, hotB, blendH) * (1 - dentDark);
        col.setXYZ(idx, rC, gC, bC);
      }
    }

    pos.setXYZ(buttCenter, -halfLen - 0.01, 0, bendProfile[0] * 0.05);
    pos.setXYZ(tipCenter, halfLen + 0.015 * (0.4 + p), bendProfile[SEGS] * 0.02, -curveAmp + bendProfile[SEGS] * 0.09);
    col.setXYZ(buttCenter, 0.35, 0.25, 0.22);
    col.setXYZ(tipCenter, 0.95, 0.78, 0.52);

    pos.needsUpdate = true;
    col.needsUpdate = true;
    geo.computeVertexNormals();

    hiltGroup.position.set(-halfLen + 0.02, 0, bendProfile[0] * 0.05);

    // Sculptural emissive intensity: glowing molten warmth WITHOUT blowing out into flat cream!
    const emCol = new THREE.Color().setRGB(
      1.0,
      THREE.MathUtils.lerp(0.18, 0.48, h),
      THREE.MathUtils.lerp(0.02, 0.10, h)
    );
    bladeMat.emissive.copy(emCol);
    bladeMat.emissiveIntensity = Math.pow(h, 1.35) * 0.95 * (1 - tmp * 0.35);
    bladeMat.roughness = THREE.MathUtils.lerp(0.46, 0.14, tmp * 0.65 + sh * 0.35);
    bladeMat.metalness = THREE.MathUtils.lerp(0.68, 0.96, tmp * 0.6 + p * 0.4);

    heatHaloMat.opacity = h * 0.16;
    heatHalo.scale.set(len * 1.12, 0.24 + h * 0.14, 1);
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
        bendProfile[i] = THREE.MathUtils.clamp(bendProfile[i] + dir * 0.62 * w, -1.6, 1.6);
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
    root.position.set(0, ANVIL_TOP_Y + 0.036, ANVIL_Z);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1.0);
    reshape({ progress: 0, sharpness: 0, heat: 0.90, temper: 0 });
  }

  reset();

  return {
    root,
    bladeMesh,
    hiltGroup,
    reshape,
    addDent,
    smoothDents,
    reset,
    getLength() { return THREE.MathUtils.lerp(0.56, 1.24, lastProgress); },
    getDentCount() { return totalDents; }
  };
}

// 4. Sculpted Metallic 3D Blacksmith Hammer Rig + Blazing Edge-Shear Swipe Arc!
export function createHammerRig() {
  const tex = getTextures();
  const root = new THREE.Group();

  const pivot = new THREE.Group();
  pivot.position.set(0.68, 1.38, 0.72);
  root.add(pivot);

  const oakMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    color: 0x8d5f3c,
    roughness: 0.64
  });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0x3b2119, roughness: 0.82 });
  // Gleaming brushed forged steel hammerhead (reads crisply against the warm dark smithy!)
  const headMat = new THREE.MeshStandardMaterial({
    map: tex.forgedIron.map,
    normalMap: tex.forgedIron.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0x8794a8,
    roughness: 0.24,
    metalness: 0.92
  });
  const brassRingMat = new THREE.MeshStandardMaterial({ color: 0xe3b14a, roughness: 0.28, metalness: 0.92 });

  const arm = new THREE.Group();
  pivot.add(arm);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.78, 10), oakMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(-0.32, 0, 0);
  handle.castShadow = true;
  arm.add(handle);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.035, 0.24, 10), wrapMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(-0.04, 0, 0);
  arm.add(grip);

  // Brass reinforcement collar where oak handle meets steel head
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 12), brassRingMat);
  collar.rotation.z = Math.PI / 2;
  collar.position.set(-0.58, 0, 0);
  arm.add(collar);

  // Heavy Bevelled Forged Hammerhead
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.25, 0.145), headMat);
  head.position.set(-0.68, -0.02, 0);
  head.castShadow = true;
  arm.add(head);

  const faceCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.035, 14),
    new THREE.MeshStandardMaterial({ color: 0xd0daea, roughness: 0.16, metalness: 0.96 })
  );
  faceCap.position.set(-0.68, -0.155, 0);
  arm.add(faceCap);

  const peen = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.074, 0.09, 4), headMat);
  peen.rotation.y = Math.PI / 4;
  peen.position.set(-0.68, 0.145, 0);
  arm.add(peen);

  // Blazing Curved Swipe Slash Ribbon
  const slashGeo = new THREE.RingGeometry(0.30, 0.78, 24, 1, -Math.PI * 0.42, Math.PI * 0.84);
  const slashMat = new THREE.MeshBasicMaterial({
    color: 0xffd268,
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
      animT = Math.min(1.0, animT + dt * (mode === 'swipe' ? 4.4 : 5.4));

      if (isQuenching) {
        // Neatly park the hammer completely off to the side during Quench!
        pivot.position.lerp(new THREE.Vector3(1.18, 1.56, 0.98), Math.min(1, dt * 8));
        arm.rotation.set(0, -0.45, -0.58);
        slashMat.opacity = 0;
        return;
      }

      if (mode === 'strike' && animT < 1.0) {
        let swing = 0;
        if (animT < 0.15) {
          const k = animT / 0.15;
          swing = THREE.MathUtils.lerp(-0.48, 0.56, k * k);
        } else {
          const k = (animT - 0.15) / 0.85;
          swing = THREE.MathUtils.lerp(0.56, -0.34, 1 - Math.pow(1 - k, 2.4));
        }
        pivot.position.set(0.68 + targetX * 0.52, 1.38, 0.56);
        arm.rotation.set(0.08, 0.42, swing);
        slashMat.opacity = 0;
      } else if (mode === 'swipe' && animT < 1.0) {
        const k = 1 - Math.pow(1 - animT, 2.2);
        const sweepX = THREE.MathUtils.lerp(-0.56 * swipeDir, 0.62 * swipeDir, k);
        pivot.position.set(0.62 + sweepX * 0.65, 1.24, 0.58);
        arm.rotation.set(0.52, 0.42 - sweepX * 0.85, 0.34);

        slashArc.scale.set(swipeDir, 1, 1);
        slashArc.rotation.z = THREE.MathUtils.lerp(-0.65, 0.55, k) * swipeDir;
        slashMat.opacity = Math.sin(animT * Math.PI) * 0.90;
        slashMat.color.setHex(animT < 0.35 ? 0xfff5c4 : 0xff9b28);
      } else {
        pivot.position.lerp(new THREE.Vector3(0.72, 1.44 + beatPulse * 0.08, 0.68), Math.min(1, dt * 10));
        arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, 0.05, Math.min(1, dt * 10));
        arm.rotation.y = THREE.MathUtils.lerp(arm.rotation.y, 0.42, Math.min(1, dt * 10));
        arm.rotation.z = THREE.MathUtils.lerp(arm.rotation.z, -0.38 - beatPulse * 0.14, Math.min(1, dt * 10));
        slashMat.opacity = Math.max(0, slashMat.opacity - dt * 8);
      }
    }
  };
}

// 5. Charismatic, Expressive 3D Japanese Master Blacksmith Behind the Anvil!
export function createMasterSmith() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, -0.18, -1.04);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xedb88f, roughness: 0.58, metalness: 0.02 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x202c42, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc92c22, roughness: 0.65 });
  const apronMat = new THREE.MeshStandardMaterial({
    map: tex.charredOak.map,
    color: 0x6b3e24,
    roughness: 0.72
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x768296,
    roughness: 0.28,
    metalness: 0.90
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf0be52, roughness: 0.24, metalness: 0.92 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x261f1e, roughness: 0.84 });

  const body = new THREE.Group();
  root.add(body);

  // Broad Sculpted Artisan Torso + Rounded Kimono Shoulders!
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.37, 0.94, 14), robeMat);
  torso.position.y = 1.04;
  torso.scale.set(1.20, 1, 0.76);
  torso.castShadow = true;
  body.add(torso);

  // Rounded shoulder deltoids so silhouette reads organically (zero peg-doll edges!)
  for (const sx of [-0.38, 0.38]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), robeMat);
    sh.position.set(sx, 1.40, 0.02);
    sh.scale.set(1.05, 0.92, 0.95);
    body.add(sh);
  }

  // Crisp Folded Kimono Collar V-Trim + White Undershirt Hint
  const underShirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.04), new THREE.MeshStandardMaterial({ color: 0xeae0ce, roughness: 0.85 }));
  underShirt.position.set(0, 1.44, 0.22);
  body.add(underShirt);

  const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.06), trimMat);
  collarL.position.set(-0.095, 1.35, 0.24);
  collarL.rotation.z = -0.34;
  body.add(collarL);
  const collarR = collarL.clone();
  collarR.position.x = 0.095;
  collarR.rotation.z = 0.34;
  body.add(collarR);

  // Heavy Leather Forging Apron + Brass Harness Buckles
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.74, 0.06), apronMat);
  apron.position.set(0, 0.92, 0.27);
  body.add(apron);
  for (const sx of [-0.18, 0.18]) {
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.075), brassMat);
    buckle.position.set(sx, 1.26, 0.27);
    body.add(buckle);
  }
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.56), trimMat);
  belt.position.set(0, 0.94, 0.0);
  body.add(belt);

  // ---- Expressive Sculpted Master Head (Clear Face, Catchlight Eyes, Sculpted Samurai Brow & Goatee!) ----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.74, 0.05);
  body.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.18, 10), skinMat);
  neck.position.y = -0.16;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 16), skinMat);
  head.scale.set(0.94, 1.06, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Ears catching warm furnace side-light
  for (const sx of [-0.22, 0.22]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    ear.position.set(sx, -0.01, 0.0);
    ear.scale.set(0.55, 1.15, 0.85);
    headGroup.add(ear);
  }

  // Sculpted Hair Crown (cleanly ABOVE forehead & headband — NEVER covers eyes!)
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.242, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.39), hairMat);
  hairCap.position.y = 0.055;
  headGroup.add(hairCap);

  // Back hair wrap + Samurai Topknot Bun with brass hair tie!
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.238, 14, 10, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.35), hairMat);
  backHair.position.set(0, 0.02, -0.045);
  headGroup.add(backHair);

  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), hairMat);
  bun.position.set(0, 0.285, -0.06);
  headGroup.add(bun);
  const bunTie = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 6, 14), brassMat);
  bunTie.rotation.x = Math.PI / 2;
  bunTie.position.set(0, 0.245, -0.05);
  headGroup.add(bunTie);

  // Iconic Crimson Hachimaki Headband sitting cleanly on forehead (y = +0.115)!
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.028, 8, 22), trimMat);
  headband.rotation.x = Math.PI / 2 - 0.14;
  headband.position.set(0, 0.115, 0.01);
  headGroup.add(headband);

  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.26, 0.014), trimMat);
  tailL.position.set(-0.20, 0.02, -0.20);
  tailL.rotation.z = -0.35;
  headGroup.add(tailL);
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.22, 0.014), trimMat);
  tailR.position.set(-0.26, 0.00, -0.18);
  tailR.rotation.z = -0.58;
  headGroup.add(tailR);

  // Expressive Thick Eyebrows clearly visible below the headband!
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.026, 0.028), hairMat);
  browL.position.set(-0.082, 0.052, 0.212);
  headGroup.add(browL);
  const browR = browL.clone();
  browR.position.x = 0.082;
  headGroup.add(browR);

  // Expressive Eyes + Crisp White Sparkle Catchlights!
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161110, roughness: 0.15 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  for (const sx of [-0.078, 0.078]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeMat);
    eye.position.set(sx, 0.004, 0.210);
    headGroup.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), glintMat);
    glint.position.set(sx + 0.008, 0.012, 0.230);
    headGroup.add(glint);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.072, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.040, 0.232);
  headGroup.add(nose);

  // Sculpted Artisan Mustache + Chin Beard (framed cleanly around jaw!)
  const mustacheL = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.028, 0.03), hairMat);
  mustacheL.position.set(-0.044, -0.088, 0.205);
  mustacheL.rotation.z = 0.16;
  headGroup.add(mustacheL);
  const mustacheR = mustacheL.clone();
  mustacheR.position.x = 0.044;
  mustacheR.rotation.z = -0.16;
  headGroup.add(mustacheR);

  const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.14, 10), hairMat);
  goatee.rotation.x = Math.PI;
  goatee.position.set(0, -0.168, 0.155);
  headGroup.add(goatee);

  // ---- Master's Left Arm + Heavy Iron Tongs (Follows Blade into Quench Trough!) ----
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.38, 0.06);
  body.add(leftArm);

  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.42, 10), robeMat);
  sleeveL.rotation.x = Math.PI / 2 - 0.35;
  sleeveL.position.set(-0.04, -0.12, 0.22);
  leftArm.add(sleeveL);

  const foreArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.42, 10), skinMat);
  foreArmL.rotation.x = Math.PI / 2 - 0.15;
  foreArmL.position.set(-0.05, -0.22, 0.56);
  leftArm.add(foreArmL);

  const tongA = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 0.62), ironMat);
  tongA.position.set(-0.04, -0.23, 0.94);
  leftArm.add(tongA);
  const tongB = tongA.clone();
  tongB.position.x = -0.08;
  leftArm.add(tongB);

  // ---- Master's Right Arm + Brass Cue-Hammer ----
  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.38, 0.06);
  body.add(rightArm);

  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.42, 10), robeMat);
  sleeveR.rotation.x = Math.PI / 2 - 0.35;
  sleeveR.position.set(0.04, -0.12, 0.22);
  rightArm.add(sleeveR);

  const foreArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.38, 10), skinMat);
  foreArmR.rotation.x = Math.PI / 2 - 0.25;
  foreArmR.position.set(0.05, -0.20, 0.52);
  rightArm.add(foreArmR);

  // Visible sculpted fists gripping the tools cleanly
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
  handR.position.set(0.05, -0.23, 0.72);
  rightArm.add(handR);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
  handL.position.set(-0.05, -0.24, 0.76);
  leftArm.add(handL);

  const cueWoodMat = new THREE.MeshStandardMaterial({ color: 0xc99258, roughness: 0.62 });
  const cueShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.021, 0.44, 8), cueWoodMat);
  cueShaft.rotation.x = Math.PI / 2 - 0.55;
  cueShaft.position.set(0.05, -0.14, 0.80);
  rightArm.add(cueShaft);
  const cueHead = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.11, 10), brassMat);
  cueHead.rotation.z = Math.PI / 2;
  cueHead.position.set(0.05, -0.02, 0.94);
  rightArm.add(cueHead);

  let cueAnim = 0;
  let mood = 0;
  let moodTimer = 0;

  return {
    root,
    triggerCue() {
      cueAnim = 1.0;
    },
    react(val) {
      mood = val;
      moodTimer = 0.65;
    },
    update(dt, time, beatPulse, isQuenching) {
      cueAnim = Math.max(0, cueAnim - dt * 5.2);
      if (moodTimer > 0) {
        moodTimer = Math.max(0, moodTimer - dt);
        if (moodTimer === 0) mood = 0;
      }

      body.position.y = Math.sin(time * 2.4) * 0.016 - beatPulse * 0.022;
      headGroup.rotation.x = 0.10 + beatPulse * 0.08 + (mood < 0 ? 0.16 : mood > 0 ? -0.08 : 0);
      headGroup.rotation.z = mood < 0 ? Math.sin(time * 28) * 0.09 : Math.sin(time * 1.5) * 0.03;

      const browTilt = mood < 0 ? -0.34 : mood > 0 ? 0.16 : -0.10;
      browL.rotation.z = browTilt;
      browR.rotation.z = -browTilt;

      tailL.rotation.z = -0.35 + Math.sin(time * 7.5) * 0.14;
      tailR.rotation.z = -0.58 + Math.cos(time * 8.4) * 0.16;

      // Master smoothly pivots & reaches tongs straight over the cedar trough during Quench!
      const targetBodyYaw = isQuenching ? 0.28 : 0.0;
      body.rotation.y = THREE.MathUtils.lerp(body.rotation.y, targetBodyYaw, Math.min(1, dt * 8));
      const targetLeftX = isQuenching ? 0.34 : 0.0;
      const targetLeftY = isQuenching ? 0.56 : 0.14;
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, targetLeftX, Math.min(1, dt * 8));
      leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, targetLeftY, Math.min(1, dt * 8));

      const cueLift = Math.sin(cueAnim * Math.PI) * 0.62;
      rightArm.rotation.x = -cueLift + (mood > 0 ? -0.25 : 0);
      rightArm.rotation.y = -0.14;
    }
  };
}

// 6. High-Contrast Single-Focus 3D Spatial Beat Telegraphs (Zero Simultaneous Confusion!)
export function createTelegraphRig() {
  const root = new THREE.Group();

  // ---- A. STRIKE Ring Pool (Dark Contrast Backing + Crisp White-Gold Bullseye + Contracting Ember Ring!) ----
  const strikeRings = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    g.visible = false;

    // Dark contrast halo beneath bullseye so ring ALWAYS pops over glowing hot steel!
    const darkRimMat = new THREE.MeshBasicMaterial({
      color: 0x160a06,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const darkRim = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.168, 32), darkRimMat);
    darkRim.rotation.x = -Math.PI / 2;
    g.add(darkRim);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff0b2,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.116, 0.150, 32), innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.005;
    g.add(inner);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xff6218,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.126, 0.176, 32), outerMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.012;
    g.add(outer);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.044, 16), coreMat);
    core.rotation.x = -Math.PI / 2;
    core.position.y = 0.014;
    g.add(core);

    root.add(g);
    strikeRings.push({ group: g, darkRimMat, innerMat, outer, outerMat, core, coreMat });
  }

  // ---- B. SWIPE High-Contrast Elevated Directional Slash Track! ----
  const swipeGroup = new THREE.Group();
  swipeGroup.position.set(0, ANVIL_TOP_Y + 0.22, ANVIL_Z + 0.05);
  swipeGroup.visible = false;

  const swipeShadowRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.016, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x160a06, transparent: true, opacity: 0.72, depthWrite: false })
  );
  swipeGroup.add(swipeShadowRail);

  const swipeRailMat = new THREE.MeshBasicMaterial({
    color: 0xffc84a,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });
  const swipeRail = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.018, 0.042), swipeRailMat);
  swipeRail.position.y = 0.01;
  swipeGroup.add(swipeRail);

  const chevShape = new THREE.Shape();
  chevShape.moveTo(-0.08, -0.105);
  chevShape.lineTo(0.095, 0);
  chevShape.lineTo(-0.08, 0.105);
  chevShape.lineTo(-0.018, 0);
  chevShape.closePath();
  const chevGeo = new THREE.ShapeGeometry(chevShape);

  const swipeChevrons = [];
  for (let i = 0; i < 3; i++) {
    const cm = new THREE.MeshBasicMaterial({
      color: 0xfff2a8,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const m = new THREE.Mesh(chevGeo, cm);
    m.rotation.x = -Math.PI * 0.34;
    swipeGroup.add(m);
    swipeChevrons.push({ mesh: m, mat: cm });
  }

  const swipeGateMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.98,
    depthWrite: false
  });
  const swipeGateL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.26), swipeGateMat);
  const swipeGateR = swipeGateL.clone();
  swipeGroup.add(swipeGateL, swipeGateR);
  root.add(swipeGroup);

  // ---- C. QUENCH Crisp Cyan-Gold Ring above the Cedar Water Trough! ----
  const quenchGroup = new THREE.Group();
  quenchGroup.position.set(TROUGH_POS.x, TROUGH_POS.y + 0.26, TROUGH_POS.z);
  quenchGroup.visible = false;

  const qBaseMat = new THREE.MeshBasicMaterial({
    color: 0x62e6ff,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const qBase = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.232, 36), qBaseMat);
  qBase.rotation.x = -Math.PI / 2;
  quenchGroup.add(qBase);

  const qContractMat = new THREE.MeshBasicMaterial({
    color: 0xd6fcff,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const qContract = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.26, 36), qContractMat);
  qContract.rotation.x = -Math.PI / 2;
  qContract.position.y = 0.01;
  quenchGroup.add(qContract);

  const qFillMat = new THREE.MeshBasicMaterial({
    color: 0x7ef2ff,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const qFill = new THREE.Mesh(new THREE.CircleGeometry(0.185, 32), qFillMat);
  qFill.rotation.x = -Math.PI / 2;
  qFill.position.y = 0.005;
  quenchGroup.add(qFill);
  root.add(quenchGroup);

  return {
    root,
    hideAll() {
      strikeRings.forEach((r) => { r.group.visible = false; });
      swipeGroup.visible = false;
      quenchGroup.visible = false;
    },
    update(beatFloat, secPerBeat, upcomingNotes, activeQuenchNote, time) {
      strikeRings.forEach((r) => { r.group.visible = false; });
      swipeGroup.visible = false;
      quenchGroup.visible = false;

      if (!upcomingNotes.length) return;
      const primary = activeQuenchNote || upcomingNotes[0];
      const beatsLeft = primary.beat - beatFloat;
      const secLeft = beatsLeft * secPerBeat;

      // Single-Focus Rule: NEVER display Strike ring & Swipe track simultaneously!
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
            qFillMat.opacity = 0.52;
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

          swipeRailMat.color.setHex(inSweet ? 0xffffff : 0xffb838);
          const gateOffset = 0.04 + t * 0.54;
          swipeGateL.position.x = -gateOffset;
          swipeGateR.position.x = gateOffset;

          for (let c = 0; c < swipeChevrons.length; c++) {
            const ch = swipeChevrons[c];
            const phase = ((time * 2.9 + c * 0.33) % 1.0);
            ch.mesh.position.set((-0.44 + phase * 0.88) * dir, 0.032, 0);
            ch.mesh.scale.set(dir * (inSweet ? 1.32 : 1.06), inSweet ? 1.32 : 1.06, 1);
            ch.mat.opacity = Math.sin(phase * Math.PI) * (inSweet ? 1.0 : 0.92);
            ch.mat.color.setHex(inSweet ? 0xffffff : 0xffe478);
          }
        }
        return;
      }

      // Primary is STRIKE — show primary crisp ring + subtle ghost ONLY if next note is also STRIKE!
      let slot = 0;
      for (let i = 0; i < Math.min(2, upcomingNotes.length); i++) {
        const n = upcomingNotes[i];
        if (n.type !== 'strike') break;
        const bl = n.beat - beatFloat;
        const sl = bl * secPerBeat;
        if (bl > 2.35 || sl < -0.22) continue;

        const r = strikeRings[slot++];
        r.group.visible = true;
        r.group.position.set(n.hitX, ANVIL_TOP_Y + 0.11, ANVIL_Z + 0.02);

        const isPrimary = i === 0;
        const t = THREE.MathUtils.clamp(bl / 1.9, 0, 1);
        r.outer.scale.setScalar(1.0 + t * 1.80);

        const inSweet = Math.abs(sl) <= 0.11;
        r.darkRimMat.opacity = isPrimary ? 0.78 : 0.25;
        r.innerMat.color.setHex(inSweet ? 0xffffff : 0xffe28a);
        r.innerMat.opacity = isPrimary ? 0.98 : 0.34;
        r.outerMat.color.setHex(inSweet ? 0xfff8d6 : 0xff6b1c);
        r.outerMat.opacity = isPrimary ? (1.0 - t * 0.36) : 0.26;
        r.coreMat.opacity = isPrimary ? (inSweet ? 1.0 : 0.82) : 0.20;
        r.core.scale.setScalar(inSweet ? 1.55 : 0.95);
      }
    }
  };
}

// 7. Ceremonial Lacquer & Crimson-Velvet Sword Stand (Katanakake) for the Finale Reveal!
export function createSwordStand() {
  const root = new THREE.Group();
  root.position.set(0, 0.0, ANVIL_Z);
  root.visible = false;

  const lacquerMat = new THREE.MeshStandardMaterial({
    color: 0x161113,
    roughness: 0.16,
    metalness: 0.35
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x8b1419,
    roughness: 0.88
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe8b84c,
    roughness: 0.24,
    metalness: 0.92
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.44), lacquerMat);
  base.position.y = 0.06;
  base.receiveShadow = true;
  root.add(base);

  const velvetPad = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.022, 0.34), velvetMat);
  velvetPad.position.y = 0.13;
  root.add(velvetPad);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.02, 0.46), goldMat);
  trim.position.y = 0.105;
  root.add(trim);

  for (const sx of [-0.32, 0.32]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.62, 0.12), lacquerMat);
    pillar.position.set(sx, 0.43, 0);
    pillar.castShadow = true;
    root.add(pillar);

    const jawF = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.10, 0.032), velvetMat);
    jawF.position.set(sx, 0.76, 0.055);
    root.add(jawF);
    const jawB = jawF.clone();
    jawB.position.z = -0.055;
    root.add(jawB);
  }

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.075, 0.05), lacquerMat);
  bar.position.set(0, 0.34, 0);
  root.add(bar);
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 16), goldMat);
  crest.rotation.x = Math.PI / 2;
  crest.position.set(0, 0.34, 0.005);
  root.add(crest);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.045,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.58, 2.7, 20, 1, true), beamMat);
  beam.position.set(0, 2.02, 0);
  root.add(beam);

  return {
    root,
    beamMat
  };
}
