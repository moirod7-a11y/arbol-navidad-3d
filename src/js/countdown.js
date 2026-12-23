import * as THREE from 'three';

const CHRISTMAS_2026 = new Date(2026, 11, 25, 0, 0, 0);
const NEW_YEAR_2027 = new Date(2027, 0, 1, 0, 0, 0);
const FIREWORK_COLORS = [0xfbbf24, 0xfb7185, 0x38bdf8, 0x34d399, 0xc084fc, 0xfef08a];

function createFireworkSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pad2(num) {
  return String(Math.max(0, num)).padStart(2, '0');
}

export function createCountdownAndFireworks({
  scene,
  labelEl = null,
  timerEl = null,
  switchTargetBtn = null,
  newYearToggleBtn = null,
  onNewYearModeChange = null,
}) {
  const group = new THREE.Group();
  group.name = 'new-year-fireworks';
  scene.add(group);

  const spriteTex = createFireworkSprite();
  const rockets = [];
  const bursts = [];

  const nowInit = Date.now();
  let targetKey = nowInit >= CHRISTMAS_2026.getTime() ? 'newyear' : 'christmas';
  let newYearMode = nowInit >= NEW_YEAR_2027.getTime();
  let rocketTimer = 0.6;

  function launchRocket(customPos = null) {
    const start = customPos
      ? customPos.clone()
      : new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          0.3,
          -5.5 - Math.random() * 6.5
        );

    const colorHex = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([start.x, start.y, start.z]), 3));

    const mat = new THREE.PointsMaterial({
      color: colorHex,
      map: spriteTex,
      size: 0.36,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    group.add(points);

    rockets.push({
      points,
      geo,
      mat,
      colorHex,
      pos: start,
      vel: new THREE.Vector3((Math.random() - 0.5) * 1.4, 7.6 + Math.random() * 2.8, (Math.random() - 0.5) * 0.8),
      targetY: 6.8 + Math.random() * 3.8,
    });
  }

  function spawnBurst(origin, colorHex) {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = origin.x;
      positions[i3 + 1] = origin.y;
      positions[i3 + 2] = origin.z;

      // Distribución esférica uniforme
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const speed = 1.8 + Math.random() * 3.4;

      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.cos(phi) * speed;
      velocities[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: colorHex,
      map: spriteTex,
      size: 0.28,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    group.add(points);

    bursts.push({ points, geo, mat, velocities, age: 0, life: 1.9 + Math.random() * 0.5 });
  }

  function syncButtons() {
    if (newYearToggleBtn) {
      newYearToggleBtn.setAttribute('aria-pressed', String(newYearMode));
      newYearToggleBtn.textContent = newYearMode ? '🎆 2027 ON' : '🎆 2027';
      newYearToggleBtn.classList.toggle('bg-amber-400/25', newYearMode);
      newYearToggleBtn.classList.toggle('border-amber-300/60', newYearMode);
      newYearToggleBtn.classList.toggle('text-amber-200', newYearMode);
    }
    if (switchTargetBtn) {
      switchTargetBtn.textContent = targetKey === 'christmas' ? 'Ver 2027' : 'Ver Navidad';
    }
  }

  function updateClock() {
    const now = new Date();
    const targetDate = targetKey === 'christmas' ? CHRISTMAS_2026 : NEW_YEAR_2027;
    const diff = targetDate.getTime() - now.getTime();

    if (now.getTime() >= NEW_YEAR_2027.getTime() && !newYearMode) {
      setNewYearMode(true);
    }

    if (labelEl) {
      if (newYearMode) {
        labelEl.textContent = '¡Bienvenido 2027!';
      } else {
        labelEl.textContent = targetKey === 'christmas' ? 'Navidad 2026' : 'Año Nuevo 2027';
      }
    }

    if (!timerEl) return;

    if (diff <= 0) {
      timerEl.textContent = targetKey === 'christmas' ? '¡Feliz Navidad!' : '¡Feliz 2027!';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    timerEl.textContent = `${days}d ${pad2(hours)}h ${pad2(mins)}m ${pad2(secs)}s`;
  }

  function setNewYearMode(active) {
    newYearMode = Boolean(active);
    if (newYearMode) {
      rocketTimer = 0.25;
      // Ráfaga inicial de bienvenida
      launchRocket(new THREE.Vector3(-4.2, 0.3, -8));
      launchRocket(new THREE.Vector3(4.2, 0.3, -9));
    }
    syncButtons();
    updateClock();
    if (typeof onNewYearModeChange === 'function') {
      onNewYearModeChange(newYearMode);
    }
  }

  function toggleNewYearMode() {
    setNewYearMode(!newYearMode);
  }

  function handleSwitchTarget() {
    targetKey = targetKey === 'christmas' ? 'newyear' : 'christmas';
    syncButtons();
    updateClock();
  }

  if (switchTargetBtn) switchTargetBtn.addEventListener('click', handleSwitchTarget);
  if (newYearToggleBtn) newYearToggleBtn.addEventListener('click', toggleNewYearMode);

  syncButtons();
  updateClock();
  const intervalId = window.setInterval(updateClock, 1000);

  function update(dt) {
    const safeDt = Math.min(dt, 0.05);

    if (newYearMode) {
      rocketTimer -= safeDt;
      if (rocketTimer <= 0 && rockets.length < 3 && bursts.length < 6) {
        launchRocket();
        rocketTimer = 0.85 + Math.random() * 1.15;
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.vel.y -= 2.2 * safeDt;
      r.pos.addScaledVector(r.vel, safeDt);

      const attr = r.geo.getAttribute('position');
      attr.setXYZ(0, r.pos.x, r.pos.y, r.pos.z);
      attr.needsUpdate = true;

      if (r.pos.y >= r.targetY || r.vel.y <= 0.6) {
        spawnBurst(r.pos, r.colorHex);
        group.remove(r.points);
        r.geo.dispose();
        r.mat.dispose();
        rockets.splice(i, 1);
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += safeDt;
      if (b.age >= b.life) {
        group.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
        continue;
      }

      const attr = b.geo.getAttribute('position');
      const arr = attr.array;
      const drag = Math.exp(-1.2 * safeDt);
      for (let p = 0; p < arr.length; p += 3) {
        b.velocities[p] *= drag;
        b.velocities[p + 1] = b.velocities[p + 1] * drag - 1.9 * safeDt;
        b.velocities[p + 2] *= drag;

        arr[p] += b.velocities[p] * safeDt;
        arr[p + 1] += b.velocities[p + 1] * safeDt;
        arr[p + 2] += b.velocities[p + 2] * safeDt;
      }
      attr.needsUpdate = true;
      const t = b.age / b.life;
      b.mat.opacity = 1 - Math.pow(t, 1.8);
    }
  }

  function dispose() {
    window.clearInterval(intervalId);
    if (switchTargetBtn) switchTargetBtn.removeEventListener('click', handleSwitchTarget);
    if (newYearToggleBtn) newYearToggleBtn.removeEventListener('click', toggleNewYearMode);

    rockets.forEach((r) => {
      group.remove(r.points);
      r.geo.dispose();
      r.mat.dispose();
    });
    bursts.forEach((b) => {
      group.remove(b.points);
      b.geo.dispose();
      b.mat.dispose();
    });
    rockets.length = 0;
    bursts.length = 0;
    spriteTex.dispose();
    scene.remove(group);
  }

  return {
    group,
    isNewYearActive: () => newYearMode,
    setNewYearMode,
    toggleNewYearMode,
    launchRocket,
    update,
    dispose,
  };
}