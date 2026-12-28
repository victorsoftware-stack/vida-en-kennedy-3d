import * as THREE from 'three';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerpColor(target, hexA, hexB, t) {
  target.set(hexA).lerp(new THREE.Color(hexB), t);
  return target;
}

function buildProceduralEnvMap(renderer) {
  if (!renderer) return null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            float y = vDir.y * 0.5 + 0.5;
            vec3 ground = vec3(0.24, 0.23, 0.21);
            vec3 horizon = vec3(0.76, 0.80, 0.84);
            vec3 zenith = vec3(0.32, 0.52, 0.78);
            vec3 col = y < 0.5
              ? mix(ground, horizon, smoothstep(0.25, 0.5, y))
              : mix(horizon, zenith, smoothstep(0.5, 0.92, y));
            float sunDot = max(dot(normalize(vDir), normalize(vec3(0.6, 0.55, 0.35))), 0.0);
            col += vec3(1.0, 0.96, 0.88) * pow(sunDot, 22.0) * 0.65;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    envScene.add(dome);
    const target = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return target.texture;
  } catch {
    return null;
  }
}

export function createSkyAndLighting(scene, renderer = null) {
  const envTex = buildProceduralEnvMap(renderer);
  if (envTex) {
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
  }

  // Custom GLSL sky dome with authentic Bogotá savanna cumulus clouds & night starfield
  const skyGeo = new THREE.SphereGeometry(960, 48, 32);
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color('#3b73a8') },
    uHorizonColor: { value: new THREE.Color('#d9dfe5') },
    uSunColor: { value: new THREE.Color('#fff2cf') },
    uSunDir: { value: new THREE.Vector3(0.7, 0.55, 0.25).normalize() },
    uNightFactor: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNightFactor;
      uniform float uTime;
      varying vec3 vWorldPos;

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
        float a = 0.54;
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p *= 2.08;
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        float grad = pow(h, 0.48);
        vec3 sky = mix(uHorizonColor, uZenithColor, grad);

        // Soft Andean savanna horizon atmospheric scattering belt
        float horizonBelt = exp(-abs(dir.y) * 9.5);
        vec3 beltColor = mix(vec3(0.95, 0.96, 0.98), uSunColor, 0.35);
        sky = mix(sky, beltColor, horizonBelt * (1.0 - uNightFactor * 0.72) * 0.38);

        vec3 sunDirN = normalize(uSunDir);
        float sunAmt = max(dot(dir, sunDirN), 0.0);
        float sunHalo = pow(sunAmt, 10.0) * (1.0 - uNightFactor * 0.92);
        float sunDisc = smoothstep(0.9962, 0.9988, sunAmt) * (1.0 - uNightFactor);
        sky += uSunColor * sunHalo * 0.48;
        sky += vec3(1.0, 0.97, 0.89) * sunDisc * 1.45;

        // Glowing Andean night moon opposite the sun
        if (uNightFactor > 0.06) {
          vec3 moonDir = normalize(vec3(-sunDirN.x * 0.85, 0.52, -sunDirN.z * 0.85 - 0.25));
          float moonAmt = max(dot(dir, moonDir), 0.0);
          float moonHalo = pow(moonAmt, 18.0) * uNightFactor;
          float moonDisc = smoothstep(0.9974, 0.9989, moonAmt) * uNightFactor;
          sky += vec3(0.62, 0.76, 0.95) * moonHalo * 0.38;
          sky += vec3(0.94, 0.96, 1.0) * moonDisc * 1.15;
        }

        // Two-layer Bogotá Savanna clouds: sculpted cumulus + high wispy Andean cirrus
        if (dir.y > 0.025) {
          float fadeLow = smoothstep(0.025, 0.18, dir.y);
          vec2 uvLow = dir.xz / (dir.y + 0.24) * 1.18 + vec2(uTime * 0.0042, uTime * 0.0016);
          float baseC = fbm(uvLow);
          float detailC = fbm(uvLow * 2.15 - vec2(1.9, 2.8) + vec2(uTime * 0.0018, 0.0));
          float cumulus = smoothstep(0.39, 0.74, baseC * 0.72 + detailC * 0.28) * fadeLow;

          // High altitude wispy cirrus streaks
          vec2 uvHigh = dir.xz / (dir.y + 0.45) * 2.4 + vec2(uTime * 0.0022, -uTime * 0.0014);
          float cirrus = smoothstep(0.56, 0.84, fbm(uvHigh * vec2(1.8, 0.75))) * smoothstep(0.12, 0.45, dir.y) * 0.32;

          // Sunlit silver-gold lining on cloud edges facing the sun
          float rimLight = pow(sunAmt, 4.0) * (1.0 - uNightFactor * 0.85);
          vec3 cloudBright = mix(vec3(0.98, 0.99, 1.0), uSunColor, 0.28 + rimLight * 0.38);
          vec3 cloudShade = mix(vec3(0.58, 0.65, 0.74), uSunColor * 0.78, 0.18);
          vec3 cloudCol = mix(cloudShade, cloudBright, smoothstep(0.28, 0.74, detailC + rimLight * 0.24));
          cloudCol = mix(cloudCol, vec3(0.14, 0.19, 0.28), uNightFactor * 0.84);

          sky = mix(sky, cloudCol, clamp(cumulus * 0.82 + cirrus * 0.55, 0.0, 0.88));
        }

        // Crisp high-altitude Bogotá night starfield
        if (uNightFactor > 0.05 && dir.y > 0.06) {
          vec2 starUv = floor(dir.xz / (dir.y + 0.32) * 210.0);
          float s = hash(starUv);
          float twinkle = 0.62 + 0.38 * sin(uTime * 2.1 + s * 45.0);
          float star = smoothstep(0.9935, 0.9994, s) * twinkle * smoothstep(0.06, 0.32, dir.y);
          sky += vec3(0.92, 0.96, 1.0) * star * uNightFactor * 0.95;
        }

        if (dir.y < 0.0) {
          sky = mix(uHorizonColor, uHorizonColor * 0.52, clamp(-dir.y * 4.0, 0.0, 1.0));
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  skyMesh.matrixAutoUpdate = false;
  skyMesh.updateMatrix();
  scene.add(skyMesh);

  const fog = new THREE.FogExp2('#cfd8e0', 0.0024);
  scene.fog = fog;

  // Player-following crisp 1024x1024 shadow frustum (2x sharper up close, 4x faster on mobile GPU!)
  const sunLight = new THREE.DirectionalLight('#fff4dd', 2.55);
  sunLight.position.set(52, 64, 34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 8;
  sunLight.shadow.camera.far = 210;
  const s = 44;
  sunLight.shadow.camera.left = -s;
  sunLight.shadow.camera.right = s;
  sunLight.shadow.camera.top = s;
  sunLight.shadow.camera.bottom = -s;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Single dynamic warm streetlight following the player at night (replaces 20+ heavy PointLights)
  const nightStreetLight = new THREE.PointLight('#ffc974', 0.0, 34, 1.35);
  nightStreetLight.position.set(0, 7.5, 0);
  scene.add(nightStreetLight);

  const hemiLight = new THREE.HemisphereLight('#c2dbf2', '#646858', 1.05);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight('#f4f1ea', 0.2);
  scene.add(ambientLight);

  // Cerros Orientales de Bogotá (east +X horizon)
  const cerrosGroup = new THREE.Group();
  const buildMountainLayer = ({ distX, spanZ, baseHeight, color, seed, depth }) => {
    const segs = 64;
    const shape = new THREE.Shape();
    shape.moveTo(-spanZ / 2, -18);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = -spanZ / 2 + t * spanZ;
      const ridge =
        Math.sin(t * Math.PI * 5.2 + seed) * 14 +
        Math.sin(t * Math.PI * 11.4 + seed * 1.9) * 6 +
        Math.cos(t * Math.PI * 2.1 + seed * 0.5) * 18 +
        Math.exp(-Math.pow((t - 0.44) * 9, 2)) * 16 +
        Math.exp(-Math.pow((t - 0.58) * 11, 2)) * 14;
      const endFade = Math.sin(t * Math.PI);
      const y = Math.max(2, (baseHeight + ridge) * (0.28 + 0.72 * endFade));
      shape.lineTo(z, y);
    }
    shape.lineTo(spanZ / 2, -18);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.96, metalness: 0.0, fog: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(distX, -4, 0);
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    return { mesh, mat };
  };

  const frontRidge = buildMountainLayer({ distX: 590, spanZ: 1480, baseHeight: 82, color: '#335340', seed: 0.8, depth: 32 });
  const backRidge = buildMountainLayer({ distX: 685, spanZ: 1650, baseHeight: 118, color: '#405b54', seed: 2.3, depth: 40 });
  // Iconic white Santuario de Monserrate atop the eastern ridge (glows warmly at night!)
  const monserrateMat = new THREE.MeshStandardMaterial({
    color: '#f8f6f0',
    emissive: new THREE.Color('#ffda8a'),
    emissiveIntensity: 0.18,
    roughness: 0.55,
    fog: false,
  });
  const monserrateChapel = new THREE.Mesh(new THREE.BoxGeometry(8, 12, 18), monserrateMat);
  monserrateChapel.position.set(594, 102, -88);
  monserrateChapel.matrixAutoUpdate = false;
  monserrateChapel.updateMatrix();
  cerrosGroup.add(frontRidge.mesh, backRidge.mesh, monserrateChapel);
  cerrosGroup.matrixAutoUpdate = false;
  cerrosGroup.updateMatrix();
  scene.add(cerrosGroup);

  // Subtle distant Bogotá city silhouettes beyond Kennedy boundaries (Fontibón, Bosa, Puente Aranda horizon)
  const cityMat = new THREE.MeshStandardMaterial({ color: '#9c9288', roughness: 0.92 });
  const cityBrickMat = new THREE.MeshStandardMaterial({ color: '#a06853', roughness: 0.92 });
  const dummy = new THREE.Object3D();
  const bgStd = [];
  const bgBrick = [];
  let sSeed = 2026;
  const rnd = () => {
    sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
    return sSeed / 4294967296;
  };
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    const radius = 620 + rnd() * 90;
    const x = -45 + Math.cos(angle) * radius;
    const z = 5 + Math.sin(angle) * radius;
    // Leave eastern mountain view corridor open toward Cerros Orientales
    if (x > 520 && Math.abs(z) < 420) continue;
    const entry = { x, z, w: 18 + rnd() * 18, d: 16 + rnd() * 16, h: 12 + rnd() * 22 };
    if (rnd() > 0.42) bgBrick.push(entry);
    else bgStd.push(entry);
  }
  const bgGeo = new THREE.BoxGeometry(1, 1, 1);
  const addInstancedCity = (arr, mat) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(bgGeo, mat, arr.length);
    arr.forEach((b, idx) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
    });
    im.matrixAutoUpdate = false;
    im.updateMatrix();
    scene.add(im);
  };
  addInstancedCity(bgStd, cityMat);
  addInstancedCity(bgBrick, cityBrickMat);

  // Pre-allocated scratch colors (zero GC per frame)
  const tmpColor = new THREE.Color();
  const lerpFast = (target, hexA, hexB, t) => {
    target.set(hexA);
    tmpColor.set(hexB);
    return target.lerp(tmpColor, t);
  };
  const blendHex = (target, hex, t) => {
    tmpColor.set(hex);
    return target.lerp(tmpColor, t);
  };

  const cZenith = new THREE.Color();
  const cHorizon = new THREE.Color();
  const cSun = new THREE.Color();
  const cFog = new THREE.Color();
  const cHemiSky = new THREE.Color();
  const cHemiGround = new THREE.Color();
  const cFrontRidge = new THREE.Color();
  const cBackRidge = new THREE.Color();

  const sunOffset = new THREE.Vector3(52, 64, 34);
  let anchorX = 0;
  let anchorZ = 0;
  let lastComputedHour = -999;
  let cachedInfo = null;

  function formatClock(hour) {
    const h = ((hour % 24) + 24) % 24;
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  function getPeriodLabel(hour) {
    if (hour >= 5.5 && hour < 10.5) return 'Mañana';
    if (hour >= 10.5 && hour < 16.5) return 'Día';
    if (hour >= 16.5 && hour < 19.0) return 'Tarde';
    return 'Noche';
  }

  function updateShadowAnchor(worldPos) {
    if (!worldPos) return;
    // Snap shadow camera anchor to 2m steps to eliminate shadow shimmer while keeping crisp shadows near player
    const nx = Math.round(worldPos.x / 2) * 2;
    const nz = Math.round(worldPos.z / 2) * 2;
    if (nx !== anchorX || nz !== anchorZ) {
      anchorX = nx;
      anchorZ = nz;
      sunLight.target.position.set(anchorX, 0, anchorZ);
      sunLight.position.set(anchorX + sunOffset.x, sunOffset.y, anchorZ + sunOffset.z);
    }
    nightStreetLight.position.set(worldPos.x, worldPos.y + 7.2, worldPos.z);
  }

  function updateTimeOfDay(rawHour, elapsed = 0) {
    const hour = ((rawHour % 24) + 24) % 24;
    skyUniforms.uTime.value = elapsed;

    // Fast path when hour hasn't changed (saves 100% of color/light math at 60 FPS!)
    if (cachedInfo && Math.abs(hour - lastComputedHour) < 0.002) {
      return cachedInfo;
    }
    lastComputedHour = hour;

    const dayAngle = ((hour - 6) / 12) * Math.PI;
    const isSunUp = hour >= 5.2 && hour <= 18.8;
    const elevation = Math.sin(dayAngle);
    sunOffset.set(
      Math.cos(dayAngle) * 84,
      isSunUp ? Math.max(12, elevation * 92) : Math.max(28, -elevation * 62),
      34
    );
    sunLight.position.set(anchorX + sunOffset.x, sunOffset.y, anchorZ + sunOffset.z);
    skyUniforms.uSunDir.value.set(Math.cos(dayAngle), Math.max(0.02, elevation), 0.28).normalize();

    const noonT = smoothstep(8.0, 12.0, hour) * (1 - smoothstep(14.5, 17.5, hour));
    const sunsetT = smoothstep(16.0, 17.9, hour) * (1 - smoothstep(18.1, 19.6, hour));
    const sunriseT = smoothstep(5.0, 6.2, hour) * (1 - smoothstep(6.4, 8.2, hour));
    const goldenT = Math.min(1, sunsetT + sunriseT * 0.85);
    const nightFactor = 1 - smoothstep(5.2, 6.9, hour) * (1 - smoothstep(17.7, 19.4, hour));

    lerpFast(cZenith, '#3870a6', '#2864a0', noonT);
    lerpFast(cHorizon, '#d8e2ea', '#cfe0ec', noonT);
    lerpFast(cSun, '#fff2d4', '#fff9eb', noonT);
    lerpFast(cFog, '#d3dde6', '#d8e3ec', noonT);
    lerpFast(cHemiSky, '#bdd6ec', '#d0e2f2', noonT);
    lerpFast(cHemiGround, '#5d6154', '#686d5e', noonT);

    if (goldenT > 0.001) {
      blendHex(cZenith, '#3b4c78', goldenT * 0.78);
      blendHex(cHorizon, '#ef9158', goldenT * 0.86);
      blendHex(cSun, '#ff8c42', goldenT * 0.9);
      blendHex(cFog, '#d99b76', goldenT * 0.65);
      blendHex(cHemiSky, '#f0a978', goldenT * 0.55);
      blendHex(cHemiGround, '#47372e', goldenT * 0.5);
    }

    if (nightFactor > 0.001) {
      blendHex(cZenith, '#0c1524', nightFactor);
      blendHex(cHorizon, '#1d2a3d', nightFactor);
      blendHex(cSun, '#9bb5d6', nightFactor);
      blendHex(cFog, '#17202c', nightFactor);
      blendHex(cHemiSky, '#2c3d59', nightFactor);
      blendHex(cHemiGround, '#181a1f', nightFactor);
    }

    skyUniforms.uZenithColor.value.copy(cZenith);
    skyUniforms.uHorizonColor.value.copy(cHorizon);
    skyUniforms.uSunColor.value.copy(cSun);
    skyUniforms.uNightFactor.value = nightFactor;

    fog.color.copy(cFog);
    fog.density = 0.0014 + goldenT * 0.0005 + nightFactor * 0.0009;

    sunLight.color.copy(cSun);
    sunLight.intensity = THREE.MathUtils.lerp(2.55, 0.55, nightFactor) * (1 - goldenT * 0.08);
    nightStreetLight.intensity = nightFactor * 4.2;
    hemiLight.color.copy(cHemiSky);
    hemiLight.groundColor.copy(cHemiGround);
    hemiLight.intensity = THREE.MathUtils.lerp(1.05, 0.36, nightFactor);
    ambientLight.intensity = THREE.MathUtils.lerp(0.2, 0.12, nightFactor);

    if (envTex) {
      scene.environmentIntensity = THREE.MathUtils.lerp(0.72, 0.18, nightFactor);
    }

    lerpFast(cFrontRidge, '#325340', '#121d1a', nightFactor);
    lerpFast(cBackRidge, '#426059', '#17232c', nightFactor);
    if (goldenT > 0.01) {
      blendHex(cFrontRidge, '#5a4742', goldenT * 0.42);
      blendHex(cBackRidge, '#735852', goldenT * 0.48);
    }
    frontRidge.mat.color.copy(cFrontRidge);
    backRidge.mat.color.copy(cBackRidge);
    monserrateMat.emissiveIntensity = 0.14 + goldenT * 0.55 + nightFactor * 1.65;

    cachedInfo = {
      hour,
      isNight: nightFactor > 0.45,
      nightFactor,
      goldenFactor: goldenT,
      formattedTime: formatClock(hour),
      periodLabel: getPeriodLabel(hour),
    };
    return cachedInfo;
  }

  return { updateTimeOfDay, updateShadowAnchor, sunLight, fog };
}
