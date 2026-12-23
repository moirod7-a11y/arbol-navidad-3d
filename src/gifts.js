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
  const gifts = [];
  const bursts = [];

  let hoveredIndex = -1;
  let pointerDownPos = null;
  let currentTheme = normalizeThemeKey(initialTheme);

  const bowGeo = new THREE.TorusGeometry(0.11, 0.032, 10, 20);
  const palette = THEME_PALETTES[currentTheme];

  GIFT_LAYOUT.forEach((spec, index) => {
    const [w, h, d] = spec.size;
    const colors = palette[index % palette.length];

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

    // Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    base.position.y = h / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    giftGroup.add(base);

    // Resplandor interior cálido visible al abrir la tapa
    const innerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.86, d * 0.86),
      new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerGlow.rotation.x = -Math.PI / 2;
    innerGlow.position.y = h - 0.015;
    giftGroup.add(innerGlow);

    // Cintas cruzadas en la base
    const rThickness = Math.min(w, d) * 0.16;
    const ribA = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.016, h + 0.004, rThickness),
      ribbonMat
    );
    ribA.position.y = h / 2;
    giftGroup.add(ribA);

    const ribB = new THREE.Mesh(
      new THREE.BoxGeometry(rThickness, h + 0.004, d + 0.016),
      ribbonMat
    );
    ribB.position.y = h / 2;
    giftGroup.add(ribB);

    // Tapa con bisagra en el borde trasero (-d / 2)
    const lidH = Math.max(0.11, h * 0.24);
    const lidW = w * 1.07;
    const lidD = d * 1.07;

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, h, -lidD / 2);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, lidD), boxMat);
    lidMesh.position.set(0, lidH / 2, lidD / 2);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    const lidRibA = new THREE.Mesh(
      new THREE.BoxGeometry(lidW + 0.016, lidH + 0.012, rThickness),
      ribbonMat
    );
    lidRibA.position.set(0, lidH / 2, lidD / 2);
    lidPivot.add(lidRibA);

    const lidRibB = new THREE.Mesh(
      new THREE.BoxGeometry(rThickness, lidH + 0.012, lidD + 0.016),
      ribbonMat
    );
    lidRibB.position.set(0, lidH / 2, lidD / 2);
    lidPivot.add(lidRibB);

    // Lazos sobre la tapa
    const bowA = new THREE.Mesh(bowGeo, ribbonMat);
    bowA.position.set(-0.07, lidH + 0.055, lidD / 2);
    bowA.rotation.set(Math.PI / 3, 0.3, 0.35);
    lidPivot.add(bowA);

    const bowB = new THREE.Mesh(bowGeo, ribbonMat);
    bowB.position.set(0.07, lidH + 0.055, lidD / 2);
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

      const targetGlow = gift.opened ? 0.65 : 0;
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

    bowGeo.dispose();
    sparkTexture.dispose();

    group.traverse((child) => {
      if (child.isMesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
    scene.remove(group);
  }

  return { group, setTheme, update, resetAll, getOpenedCount, dispose };
}