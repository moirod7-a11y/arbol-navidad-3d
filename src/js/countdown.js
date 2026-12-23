import * as THREE from 'three';

function normalizeThemeKey(raw = 'clasico') {
  const key = String(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (key.includes('nord')) return 'nordico';
  if (key.includes('bosq') || key.includes('forest')) return 'bosque';
  return 'clasico';
}

function createSoftGlowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, inner.replace(/[\d.]+\)$/, '0.55)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStreakAlphaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255, 252, 235, 1)');
  g.addColorStop(0.2, 'rgba(255, 235, 180, 0.78)');
  g.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createThemeAtmosphere({ scene, initialTheme = 'clasico' }) {
  const group = new THREE.Group();
  group.name = 'theme-atmosphere';
  scene.add(group);

  let targetTheme = normalizeThemeKey(initialTheme);
  const weights = {
    clasico: targetTheme === 'clasico' ? 1 : 0,
    nordico: targetTheme === 'nordico' ? 1 : 0,
    bosque: targetTheme === 'bosque' ? 1 : 0,
  };

  // --- 1. Aurora boreal (Nórdico) ---
  const auroraGeo = new THREE.CylinderGeometry(17.5, 17.5, 10.5, 96, 1, true);
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: weights.nordico },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float angle = vUv.x * 6.2831853;
        float w1 = sin(angle * 4.0 + uTime * 0.35 + sin(angle * 2.0 - uTime * 0.2));
        float w2 = sin(angle * 7.0 - uTime * 0.48 + vUv.y * 2.8);
        float ribbon = smoothstep(0.1, 0.92, 0.5 + 0.35 * w1 + 0.22 * w2);

        float vFade = smoothstep(0.02, 0.32, vUv.y) * smoothstep(0.98, 0.55, vUv.y);
        float shimmer = 0.72 + 0.28 * sin(angle * 18.0 + uTime * 0.9);

        vec3 emerald = vec3(0.16, 0.95, 0.62);
        vec3 cyan = vec3(0.14, 0.78, 0.98);
        vec3 violet = vec3(0.55, 0.38, 0.96);

        vec3 col = mix(emerald, cyan, smoothstep(0.15, 0.6, vUv.y));
        col = mix(col, violet, smoothstep(0.55, 0.95, vUv.y));

        float alpha = ribbon * vFade * shimmer * 0.38 * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.position.y = 8.8;
  group.add(auroraMesh);

  // --- 2. Luciérnagas (Bosque) ---
  const fireflyCount = 72;
  const fireflyGeo = new THREE.BufferGeometry();
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflyColors = new Float32Array(fireflyCount * 3);
  const fireflySeeds = [];

  for (let i = 0; i < fireflyCount; i++) {
    const r = 1.6 + Math.random() * 4.4;
    const angle = Math.random() * Math.PI * 2;
    const y = 0.45 + Math.random() * 6.0;
    const isGold = Math.random() > 0.4;
    fireflySeeds.push({
      radius: r,
      angle,
      y,
      speed: (0.08 + Math.random() * 0.16) * (Math.random() > 0.5 ? 1 : -1),
      bobAmp: 0.25 + Math.random() * 0.45,
      bobSpeed: 0.6 + Math.random() * 1.1,
      twinkleSpeed: 1.3 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      baseR: isGold ? 1.0 : 0.72,
      baseG: isGold ? 0.88 : 1.0,
      baseB: isGold ? 0.32 : 0.42,
    });

    const i3 = i * 3;
    fireflyPos[i3] = Math.cos(angle) * r;
    fireflyPos[i3 + 1] = y;
    fireflyPos[i3 + 2] = Math.sin(angle) * r;
  }

  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  fireflyGeo.setAttribute('color', new THREE.BufferAttribute(fireflyColors, 3));

  const fireflyTex = createSoftGlowTexture('rgba(255,250,190,1)', 'rgba(200,255,100,0)');
  const fireflyMat = new THREE.PointsMaterial({
    map: fireflyTex,
    size: 0.24,
    vertexColors: true,
    transparent: true,
    opacity: weights.bosque,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
  group.add(fireflyPoints);

  // --- 3. Estrellas fugaces (Clásico) ---
  const streakTex = createStreakAlphaTexture();
  const streakGeo = new THREE.CylinderGeometry(0.012, 0.055, 2.8, 6, 1, true);
  const upVec = new THREE.Vector3(0, 1, 0);
  const shootingStars = [];
  let spawnTimer = 1.4;

  function spawnShootingStar() {
    const startAngle = Math.random() * Math.PI * 2;
    const radius = 14 + Math.random() * 4;
    const start = new THREE.Vector3(
      Math.cos(startAngle) * radius,
      9 + Math.random() * 4,
      Math.sin(startAngle) * radius
    );

    const tangent = new THREE.Vector3(-Math.sin(startAngle), 0, Math.cos(startAngle));
    if (Math.random() > 0.5) tangent.negate();

    const dir = tangent.clone().multiplyScalar(0.85).add(new THREE.Vector3(0, -0.46, 0)).normalize();
    const speed = 13 + Math.random() * 6;

    const mat = new THREE.MeshBasicMaterial({
      map: streakTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(streakGeo, mat);
    mesh.position.copy(start);
    mesh.quaternion.setFromUnitVectors(upVec, dir);
    group.add(mesh);

    shootingStars.push({ mesh, mat, dir, speed, age: 0, life: 1.0 + Math.random() * 0.4 });
  }

  function setTheme(themeKey) {
    targetTheme = normalizeThemeKey(themeKey);
  }

  function update(dt, elapsed = performance.now() * 0.001) {
    const safeDt = Math.min(dt, 0.05);
    const fadeRate = 1 - Math.exp(-3.0 * safeDt);

    for (const key of ['clasico', 'nordico', 'bosque']) {
      const target = targetTheme === key ? 1 : 0;
      weights[key] += (target - weights[key]) * fadeRate;
    }

    // Actualizar aurora
    auroraMat.uniforms.uTime.value = elapsed;
    auroraMat.uniforms.uOpacity.value = weights.nordico;
    auroraMesh.visible = weights.nordico > 0.01;

    // Actualizar luciérnagas
    fireflyMat.opacity = weights.bosque;
    fireflyPoints.visible = weights.bosque > 0.01;
    if (fireflyPoints.visible) {
      const posAttr = fireflyGeo.getAttribute('position');
      const colAttr = fireflyGeo.getAttribute('color');
      const pArr = posAttr.array;
      const cArr = colAttr.array;

      for (let i = 0; i < fireflyCount; i++) {
        const s = fireflySeeds[i];
        const i3 = i * 3;
        const a = s.angle + elapsed * s.speed;
        const rad = s.radius + Math.sin(elapsed * 0.4 + s.phase) * 0.3;

        pArr[i3] = Math.cos(a) * rad;
        pArr[i3 + 1] = s.y + Math.sin(elapsed * s.bobSpeed + s.phase) * s.bobAmp;
        pArr[i3 + 2] = Math.sin(a) * rad;

        const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.phase), 2.2);
        cArr[i3] = s.baseR * twinkle;
        cArr[i3 + 1] = s.baseG * twinkle;
        cArr[i3 + 2] = s.baseB * twinkle;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    // Actualizar estrellas fugaces
    if (weights.clasico > 0.2) {
      spawnTimer -= safeDt;
      if (spawnTimer <= 0 && shootingStars.length < 3) {
        spawnShootingStar();
        spawnTimer = 2.6 + Math.random() * 3.4;
      }
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const star = shootingStars[i];
      star.age += safeDt;
      if (star.age >= star.life) {
        group.remove(star.mesh);
        star.mat.dispose();
        shootingStars.splice(i, 1);
        continue;
      }
      star.mesh.position.addScaledVector(star.dir, star.speed * safeDt);
      const t = star.age / star.life;
      const env = Math.sin(t * Math.PI);
      star.mat.opacity = env * 0.9 * weights.clasico;
    }
  }

  function dispose() {
    shootingStars.forEach((star) => {
      group.remove(star.mesh);
      star.mat.dispose();
    });
    shootingStars.length = 0;

    auroraGeo.dispose();
    auroraMat.dispose();
    fireflyGeo.dispose();
    fireflyMat.dispose();
    fireflyTex.dispose();
    streakGeo.dispose();
    streakTex.dispose();
    scene.remove(group);
  }

  return { group, setTheme, update, dispose };
}