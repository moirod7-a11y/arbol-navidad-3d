import * as THREE from 'three';

const THEME_PALETTES = {
  clasico: [
    { box: 0xb91c1c, ribbon: 0xfacc15 },
    { box: 0x166534, ribbon: 0xfef3c7 },
    { box: 0x1d4ed8, ribbon: 0xe2e8f0 },
    { box: 0x881337, ribbon: 0xf59e0b },
    { box: 0x0f766e, ribbon: 0xfde047 },
    { box: 0x7c2d12, ribbon: 0xfef08a },
  ],
  nordico: [
    { box: 0x0284c7, ribbon: 0xf8fafc },
    { box: 0xe2e8f0, ribbon: 0x38bdf8 },
    { box: 0x334155, ribbon: 0xe0f2fe },
    { box: 0x0e7490, ribbon: 0xfef3c7 },
    { box: 0x64748b, ribbon: 0x7dd3fc },
    { box: 0xcbd5e1, ribbon: 0x0ea5e9 },
  ],
  bosque: [
    { box: 0x15803d, ribbon: 0xfbbf24 },
    { box: 0x9a3412, ribbon: 0xfef3c7 },
    { box: 0x3f6212, ribbon: 0xf59e0b },
    { box: 0x78350f, ribbon: 0xfde68a },
    { box: 0x065f46, ribbon: 0xd97706 },
    { box: 0x57534e, ribbon: 0xfcd34d },
  ],
};

const GIFT_LAYOUT = [
  { angle: 0.35, dist: 2.35, size: [0.72, 0.56, 0.72], rotY: 0.25, note: '🎁 Que la salud y la tranquilidad nunca falten en tu casa.' },
  { angle: 1.25, dist: 2.65, size: [0.58, 0.74, 0.58], rotY: -0.4, note: '✨ Que cada meta que te propongas para el 2027 tome impulso.' },
  { angle: 2.25, dist: 2.45, size: [0.84, 0.48, 0.62], rotY: 0.65, note: '☕ Tiempo de calidad, buenas risas y café caliente.' },
  { angle: 3.35, dist: 2.55, size: [0.66, 0.62, 0.66], rotY: -0.2, note: '🚀 Un año cargado de aprendizaje, código limpio y proyectos cumplidos.' },
  { angle: 4.35, dist: 2.38, size: [0.56, 0.46, 0.78], rotY: 0.5, note: '🌟 Gracias por tomarte un momento para explorar este árbol.' },
  { angle: 5.35, dist: 2.62, size: [0.76, 0.58, 0.68], rotY: -0.6, note: '🎄 ¡Que las luces de hoy iluminen todo tu camino en 2027!' },
];

function normalizeThemeKey(raw = 'clasico') {
  const key = String(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (key.includes('nord')) return 'nordico';
  if (key.includes('bosq') || key.includes('forest')) return 'bosque';
  return 'clasico';
}

function createSparkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,235,170,0.9)');
  grad.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Degradado vertical oscuro (borde más claro → fondo casi negro) para profundidad interior
function createInnerWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, '#332927');
  grad.addColorStop(0.38, '#140f11');
  grad.addColorStop(1.0, '#040305');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Cuerpo hueco de 5 piezas con cintas solo en exterior y borde superior (sin cruzar el vacío)
function createHollowGiftBody({
  width,
  height,
  depth,
  wallThickness = 0.042,
  rimFoldH = 0.004,
  outerMat,
  innerWallMat,
  innerBottomMat,
  rimMat,
  ribbonMat,
  ribbonWidth,
}) {
  const bodyGroup = new THREE.Group();
  const w = width;
  const h = height;
  const d = depth;
  const t = Math.min(wallThickness, w * 0.12, d * 0.12, h * 0.25);
  const innerW = w - t * 2;
  const innerD = d - t * 2;

  // Orden de caras en BoxGeometry: [+x, -x, +y, -y, +z, -z]
  const front = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, t),
    [outerMat, outerMat, rimMat, outerMat, outerMat, innerWallMat]
  );
  front.position.set(0, h / 2, d / 2 - t / 2);

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, t),
    [outerMat, outerMat, rimMat, outerMat, innerWallMat, outerMat]
  );
  back.position.set(0, h / 2, -d / 2 + t / 2);

  const right = new THREE.Mesh(
    new THREE.BoxGeometry(t, h, innerD),
    [outerMat, innerWallMat, rimMat, outerMat, outerMat, outerMat]
  );
  right.position.set(w / 2 - t / 2, h / 2, 0);

  const left = new THREE.Mesh(
    new THREE.BoxGeometry(t, h, innerD),
    [innerWallMat, outerMat, rimMat, outerMat, outerMat, outerMat]
  );
  left.position.set(-w / 2 + t / 2, h / 2, 0);

  const bottom = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, t, innerD),
    [innerBottomMat, innerBottomMat, innerBottomMat, outerMat, innerBottomMat, innerBottomMat]
  );
  bottom.position.set(0, t / 2, 0);

  [front, back, right, left, bottom].forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    bodyGroup.add(mesh);
  });

  // Cintas exteriores y doblez sobre el filo del borde superior
  const rt = 0.008;
  const rw = Math.min(ribbonWidth, innerW * 0.45, innerD * 0.45);
  const strips = [
    // Caras laterales externas
    { geo: [rw, h, rt], pos: [0, h / 2, d / 2 + rt / 2] },
    { geo: [rw, h, rt], pos: [0, h / 2, -d / 2 - rt / 2] },
    { geo: [rt, h, rw], pos: [w / 2 + rt / 2, h / 2, 0] },
    { geo: [rt, h, rw], pos: [-w / 2 - rt / 2, h / 2, 0] },
    // Doblez sobre el grosor de cada pared
    { geo: [rw, rimFoldH, t + rt], pos: [0, h + rimFoldH / 2, d / 2 - t / 2 + rt / 2] },
    { geo: [rw, rimFoldH, t + rt], pos: [0, h + rimFoldH / 2, -d / 2 + t / 2 - rt / 2] },
    { geo: [t + rt, rimFoldH, rw], pos: [w / 2 - t / 2 + rt / 2, h + rimFoldH / 2, 0] },
    { geo: [t + rt, rimFoldH, rw], pos: [-w / 2 + t / 2 - rt / 2, h + rimFoldH / 2, 0] },
  ];

  strips.forEach(({ geo, pos }) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(...geo), ribbonMat);
    strip.position.set(...pos);
    strip.castShadow = false;
    strip.receiveShadow = true;
    bodyGroup.add(strip);
  });

  return { group: bodyGroup, innerW, innerD, bottomTopY: t };
}

// Tapa hueca con origen local en y = 0 (borde inferior), z ∈ [0, lidD] (bisagra atrás en z = 0)
function createHollowGiftLid({
  width,
  height,
  depth,
  wallThickness = 0.032,
  outerMat,
  innerLidWallMat,
  innerBottomMat,
  rimMat,
  ribbonMat,
  ribbonWidth,
}) {
  const lidGroup = new THREE.Group();
  const w = width;
  const h = height;
  const d = depth;
  const t = Math.min(wallThickness, w * 0.12, d * 0.12, h * 0.45);
  const skirtH = Math.max(0.02, h - t);
  const innerD = d - t * 2;
  const centerZ = d / 2;

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(w, t, d),
    [outerMat, outerMat, outerMat, innerBottomMat, outerMat, outerMat]
  );
  top.position.set(0, h - t / 2, centerZ);

  const front = new THREE.Mesh(
    new THREE.BoxGeometry(w, skirtH, t),
    [outerMat, outerMat, outerMat, rimMat, outerMat, innerLidWallMat]
  );
  front.position.set(0, skirtH / 2, d - t / 2);

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(w, skirtH, t),
    [outerMat, outerMat, outerMat, rimMat, innerLidWallMat, outerMat]
  );
  back.position.set(0, skirtH / 2, t / 2);

  const right = new THREE.Mesh(
    new THREE.BoxGeometry(t, skirtH, innerD),
    [outerMat, innerLidWallMat, outerMat, rimMat, outerMat, outerMat]
  );
  right.position.set(w / 2 - t / 2, skirtH / 2, centerZ);

  const left = new THREE.Mesh(
    new THREE.BoxGeometry(t, skirtH, innerD),
    [innerLidWallMat, outerMat, outerMat, rimMat, outerMat, outerMat]
  );
  left.position.set(-w / 2 + t / 2, skirtH / 2, centerZ);

  [top, front, back, right, left].forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    lidGroup.add(mesh);
  });

  // Cintas solo por fuera de la tapa (con +0.001 en el cruce superior para evitar Z-fighting)
  const rt = 0.008;
  const rw = Math.min(ribbonWidth, (w - t * 2) * 0.45, innerD * 0.45);
  const lidStrips = [
    // Tiras superiores
    { geo: [w + rt * 2, rt, rw], pos: [0, h + rt / 2, centerZ] },
    { geo: [rw, rt + 0.001, d + rt * 2], pos: [0, h + (rt + 0.001) / 2, centerZ] },
    // Faldón lateral exterior
    { geo: [rw, h, rt], pos: [0, h / 2, d + rt / 2] },
    { geo: [rw, h, rt], pos: [0, h / 2, -rt / 2] },
    { geo: [rt, h, rw], pos: [w / 2 + rt / 2, h / 2, centerZ] },
    { geo: [rt, h, rw], pos: [-w / 2 - rt / 2, h / 2, centerZ] },
  ];

  lidStrips.forEach(({ geo, pos }) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(...geo), ribbonMat);
    strip.position.set(...pos);
    strip.castShadow = false;
    strip.receiveShadow = true;
    lidGroup.add(strip);
  });

  return { group: lidGroup, ribbonTopY: h + rt };
}

export function createGiftSystem({
  scene,
  camera,
  domElement,
  floorY = 0,
  radiusScale = 1,
  initialTheme = 'clasico',
  onGiftOpen = null,
  onGiftClose = null,
}) {
  const group = new THREE.Group();
  group.name = 'interactive-gifts';
  scene.add(group);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const sparkTexture = createSparkTexture();
  const innerWallTex = createInnerWallTexture();
  const gifts = [];
  const bursts = [];

  // Materiales compartidos del interior hueco (envMapIntensity bajo para que no se ilumine de más)
  const innerWallMat = new THREE.MeshStandardMaterial({
    map: innerWallTex,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.04,
  });

  const innerBottomMat = new THREE.MeshStandardMaterial({
    color: 0x040305,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0.02,
  });

  const innerLidWallMat = new THREE.MeshStandardMaterial({
    color: 0x161113,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.04,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x8c7a6b,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  let hoveredIndex = -1;
  let pointerDownPos = null;
  let currentTheme = normalizeThemeKey(initialTheme);

  const bowGeo = new THREE.TorusGeometry(0.11, 0.032, 10, 20);
  const palette = THEME_PALETTES[currentTheme];
  const rimFoldH = 0.004;

  GIFT_LAYOUT.forEach((spec, index) => {
    const [w, h, d] = spec.size;
    const colors = palette[index % palette.length];
    const rThickness = Math.min(w, d) * 0.16;

    const boxMat = new THREE.MeshStandardMaterial({
      color: colors.box,
      roughness: 0.42,
      metalness: 0.08,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: colors.ribbon,
      roughness: 0.25,
      metalness: 0.65,
      emissive: colors.ribbon,
      emissiveIntensity: 0.08,
    });

    const giftGroup = new THREE.Group();
    giftGroup.position.set(
      Math.cos(spec.angle) * spec.dist * radiusScale,
      floorY,
      Math.sin(spec.angle) * spec.dist * radiusScale
    );
    giftGroup.rotation.y = spec.rotY;
    giftGroup.userData.giftIndex = index;

    // Base hueca de 5 paredes
    const { group: bodyGroup, innerW, innerD, bottomTopY } = createHollowGiftBody({
      width: w,
      height: h,
      depth: d,
      wallThickness: 0.042,
      rimFoldH,
      outerMat: boxMat,
      innerWallMat,
      innerBottomMat,
      rimMat,
      ribbonMat,
      ribbonWidth: rThickness,
    });
    giftGroup.add(bodyGroup);

    // Resplandor radial sutil en el fondo del hueco (no tapa el vacío ni se ve plano)
    const innerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(innerW * 0.92, innerD * 0.92),
      new THREE.MeshBasicMaterial({
        map: sparkTexture,
        color: 0xffe49e,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerGlow.rotation.x = -Math.PI / 2;
    innerGlow.position.y = bottomTopY + 0.006;
    giftGroup.add(innerGlow);

    // Tapa hueca con bisagra en el borde trasero (-lidD / 2)
    const lidH = Math.max(0.11, h * 0.24);
    const lidW = w * 1.07;
    const lidD = d * 1.07;

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, h + rimFoldH, -lidD / 2);

    const { group: lidGroup, ribbonTopY } = createHollowGiftLid({
      width: lidW,
      height: lidH,
      depth: lidD,
      wallThickness: 0.032,
      outerMat: boxMat,
      innerLidWallMat,
      innerBottomMat,
      rimMat,
      ribbonMat,
      ribbonWidth: rThickness,
    });
    lidPivot.add(lidGroup);

    // Lazos sobre la tapa
    const bowA = new THREE.Mesh(bowGeo, ribbonMat);
    bowA.position.set(-0.07, ribbonTopY + 0.052, lidD / 2);
    bowA.rotation.set(Math.PI / 3, 0.3, 0.35);
    lidPivot.add(bowA);

    const bowB = new THREE.Mesh(bowGeo, ribbonMat);
    bowB.position.set(0.07, ribbonTopY + 0.052, lidD / 2);
    bowB.rotation.set(Math.PI / 3, -0.3, -0.35);
    lidPivot.add(bowB);

    giftGroup.add(lidPivot);
    group.add(giftGroup);

    // Asignar referencia giftIndex a cada malla hija para facilitar el Raycaster
    giftGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData.giftIndex = index;
      }
    });

    gifts.push({
      group: giftGroup,
      lidPivot,
      innerGlow,
      boxMat,
      ribbonMat,
      height: h,
      note: spec.note,
      opened: false,
      lidAngle: 0,
      scale: 1,
    });
  });

  function spawnSparkBurst(worldPos, ribbonColor) {
    const count = 42;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = worldPos.x;
      positions[i3 + 1] = worldPos.y;
      positions[i3 + 2] = worldPos.z;

      const theta = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 1.6;
      velocities[i3] = Math.cos(theta) * speed;
      velocities[i3 + 1] = 2.0 + Math.random() * 2.4;
      velocities[i3 + 2] = Math.sin(theta) * speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: ribbonColor,
      map: sparkTexture,
      size: 0.28,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    bursts.push({ points, geo, mat, velocities, age: 0, life: 1.4 });
  }

  function updatePointer(event) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickGiftIndex(event) {
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(group.children, true);
    for (const hit of hits) {
      if (typeof hit.object.userData.giftIndex === 'number') {
        return hit.object.userData.giftIndex;
      }
    }
    return -1;
  }

  function handlePointerMove(event) {
    const idx = pickGiftIndex(event);
    hoveredIndex = idx;
    if (idx >= 0) {
      domElement.style.cursor = 'pointer';
    } else if (domElement.style.cursor === 'pointer') {
      domElement.style.cursor = '';
    }
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerDownPos = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event) {
    if (!pointerDownPos) return;
    const dx = event.clientX - pointerDownPos.x;
    const dy = event.clientY - pointerDownPos.y;
    pointerDownPos = null;

    // Ignorar si fue un arrastre para orbitar la cámara (> 6px)
    if (dx * dx + dy * dy > 36) return;

    const idx = pickGiftIndex(event);
    if (idx < 0) return;

    const gift = gifts[idx];
    gift.opened = !gift.opened;

    if (gift.opened) {
      const origin = new THREE.Vector3(0, gift.height + 0.08, 0);
      gift.group.localToWorld(origin);
      spawnSparkBurst(origin, gift.ribbonMat.color.getHex());
      if (typeof onGiftOpen === 'function') {
        onGiftOpen({ index: idx, note: gift.note, openedCount: getOpenedCount(), total: gifts.length });
      }
    } else if (typeof onGiftClose === 'function') {
      onGiftClose({ index: idx, openedCount: getOpenedCount(), total: gifts.length });
    }
  }

  domElement.addEventListener('pointermove', handlePointerMove);
  domElement.addEventListener('pointerdown', handlePointerDown);
  domElement.addEventListener('pointerup', handlePointerUp);

  function setTheme(themeKey) {
    currentTheme = normalizeThemeKey(themeKey);
    const pal = THEME_PALETTES[currentTheme];
    gifts.forEach((gift, i) => {
      const c = pal[i % pal.length];
      gift.boxMat.color.setHex(c.box);
      gift.ribbonMat.color.setHex(c.ribbon);
      gift.ribbonMat.emissive.setHex(c.ribbon);
    });
  }

  function update(dt) {
    const safeDt = Math.min(dt, 0.05);
    const lerpSpeed = 1 - Math.exp(-8 * safeDt);

    gifts.forEach((gift, idx) => {
      const targetAngle = gift.opened ? -2.05 : 0;
      gift.lidAngle += (targetAngle - gift.lidAngle) * lerpSpeed;
      gift.lidPivot.rotation.x = gift.lidAngle;

      const targetGlow = gift.opened ? 0.22 : 0;
      gift.innerGlow.material.opacity += (targetGlow - gift.innerGlow.material.opacity) * lerpSpeed;

      const targetScale = hoveredIndex === idx ? 1.07 : 1;
      gift.scale += (targetScale - gift.scale) * (1 - Math.exp(-10 * safeDt));
      gift.group.scale.setScalar(gift.scale);
    });

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += safeDt;
      if (b.age >= b.life) {
        scene.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
        continue;
      }

      const attr = b.geo.getAttribute('position');
      const arr = attr.array;
      for (let p = 0; p < arr.length; p += 3) {
        b.velocities[p + 1] -= 4.2 * safeDt;
        arr[p] += b.velocities[p] * safeDt;
        arr[p + 1] += b.velocities[p + 1] * safeDt;
        arr[p + 2] += b.velocities[p + 2] * safeDt;
      }
      attr.needsUpdate = true;
      const t = b.age / b.life;
      b.mat.opacity = 1 - t * t;
    }
  }

  function getOpenedCount() {
    return gifts.reduce((acc, g) => acc + (g.opened ? 1 : 0), 0);
  }

  function resetAll() {
    gifts.forEach((g) => {
      g.opened = false;
    });
  }

  function dispose() {
    domElement.removeEventListener('pointermove', handlePointerMove);
    domElement.removeEventListener('pointerdown', handlePointerDown);
    domElement.removeEventListener('pointerup', handlePointerUp);
    domElement.style.cursor = '';

    bursts.forEach((b) => {
      scene.remove(b.points);
      b.geo.dispose();
      b.mat.dispose();
    });
    bursts.length = 0;

    const geometries = new Set([bowGeo]);
    const materials = new Set([innerWallMat, innerBottomMat, innerLidWallMat, rimMat]);

    group.traverse((child) => {
      if (child.isMesh) {
        geometries.add(child.geometry);
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => materials.add(m));
        } else {
          materials.add(child.material);
        }
      }
    });

    geometries.forEach((geo) => geo.dispose());
    materials.forEach((mat) => mat.dispose());

    innerWallTex.dispose();
    sparkTexture.dispose();
    scene.remove(group);
  }

  return { group, setTheme, update, resetAll, getOpenedCount, dispose };
}