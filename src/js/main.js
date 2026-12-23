import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TREE_CONFIG as CFG, THEMES, DEFAULT_THEME } from './config.js';
import { createAllTextures, createBackdropTexture } from './textures.js';
import { createMusicBoxAudio } from './audio.js';
import { buildChristmasScene } from './treeBuilder.js';
import {
  loadGreeting,
  saveGreeting,
  clearSavedGreeting,
  buildShareUrl
} from './greeting.js';
import { downloadPostcard } from './postcard.js';
import { createGiftSystem } from './gifts.js';
import { createThemeAtmosphere } from './atmosphere.js';
import { createCountdownAndFireworks } from './countdown.js';

const canvas = document.getElementById('scene');
const btnReplay = document.getElementById('btn-replay');
const btnToggle = document.getElementById('btn-toggle');
const btnAudio = document.getElementById('btn-audio');
const btnHudToggle = document.getElementById('btn-hud-toggle');
const iconPause = document.getElementById('icon-pause');
const iconPlay = document.getElementById('icon-play');
const iconAudioOff = document.getElementById('icon-audio-off');
const iconAudioOn = document.getElementById('icon-audio-on');
const iconEyeOn = document.getElementById('icon-eye-on');
const iconEyeOff = document.getElementById('icon-eye-off');
const themeButtons = document.querySelectorAll('.theme-btn');

// Elementos del HUD y modal de saludo
const greetingHud = document.getElementById('greeting-hud');
const hudTitle = document.getElementById('hud-title');
const hudMessage = document.getElementById('hud-message');
const hudFrom = document.getElementById('hud-from');
const btnEditGreeting = document.getElementById('btn-edit-greeting');
const btnShareGreeting = document.getElementById('btn-share-greeting');
const shareToast = document.getElementById('share-toast');
const greetingModal = document.getElementById('greeting-modal');
const greetingForm = document.getElementById('greeting-form');
const inputTitle = document.getElementById('input-title');
const inputMessage = document.getElementById('input-message');
const inputFrom = document.getElementById('input-from');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const btnResetGreeting = document.getElementById('btn-reset-greeting');

// Elementos del toast de regalos y postal
const giftToast = document.getElementById('gift-toast');
const giftToastText = document.getElementById('gift-toast-text');
const giftToastCount = document.getElementById('gift-toast-count');
const postcardBtn = document.getElementById('btn-download-postcard');

let currentThemeId = DEFAULT_THEME;
const initialTheme = THEMES[DEFAULT_THEME];
let currentGreeting = loadGreeting();
let isHudHidden = false;
let isModalOpen = false;
let toastTimer = null;
let giftToastTimeout = null;

// Escena y renderizador
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(initialTheme.fog, 0.045);

const camera = new THREE.PerspectiveCamera(
  CFG.cameraFov,
  window.innerWidth / window.innerHeight,
  0.1,
  60
);
camera.position.set(0, CFG.cameraY, CFG.cameraZ);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Entorno procedural para reflejos metálicos
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.48;
pmrem.dispose();

// Iluminación fría superior integrada al fondo azul petróleo
const hemiLight = new THREE.HemisphereLight(0x7fbcd1, 0x06191f, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
keyLight.position.set(4.5, 8.5, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -4;
keyLight.shadow.camera.right = 4;
keyLight.shadow.camera.top = 7;
keyLight.shadow.camera.bottom = -2;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(initialTheme.rimLight, 0.85);
rimLight.position.set(-5, 5, -6);
scene.add(rimLight);

const innerGlow = new THREE.PointLight(initialTheme.innerGlow, 1.35, 7.5);
innerGlow.position.set(0, 2.7, 1.2);
scene.add(innerGlow);

// Postprocesado: Bloom HDR + Tone Mapping sRGB final
const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
composer.setSize(window.innerWidth, window.innerHeight);

const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  CFG.bloom.strength,
  CFG.bloom.radius,
  CFG.bloom.threshold
);
const outputPass = new OutputPass();

composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// Controles de cámara
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, CFG.targetY, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4.5;
controls.maxDistance = 17;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.45;
controls.update();

// Audio y árbol
const audio = createMusicBoxAudio();
const textures = createAllTextures();
const tree = buildChristmasScene(scene, textures, initialTheme, {
  onStarReveal: () => audio.playStarChime(),
  initialTitle: currentGreeting.title
});

// Sincroniza el saludo en el HUD (solo textContent) y en la cinta 3D
function syncGreetingUI() {
  hudTitle.textContent = currentGreeting.title;
  hudMessage.textContent = currentGreeting.message;
  if (currentGreeting.from) {
    hudFrom.textContent = `— ${currentGreeting.from}`;
    hudFrom.classList.remove('hidden');
  } else {
    hudFrom.textContent = '';
    hudFrom.classList.add('hidden');
  }
  tree.setGreetingTitle(currentGreeting.title);
}

function showToast(text) {
  shareToast.textContent = text;
  shareToast.classList.remove('opacity-0');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    shareToast.classList.add('opacity-0');
  }, 2200);
}

function showGiftToast(note, openedCount, total) {
  if (!giftToast || !giftToastText) return;
  giftToastText.textContent = note;
  if (giftToastCount) {
    giftToastCount.textContent = `Regalos abiertos: ${openedCount}/${total}`;
  }
  giftToast.classList.remove('opacity-0', '-translate-y-2');
  giftToast.classList.add('opacity-100', 'translate-y-0');

  if (giftToastTimeout) clearTimeout(giftToastTimeout);
  giftToastTimeout = window.setTimeout(() => {
    giftToast.classList.add('opacity-0', '-translate-y-2');
    giftToast.classList.remove('opacity-100', 'translate-y-0');
  }, 4600);
}

function openModal() {
  isModalOpen = true;
  inputTitle.value = currentGreeting.title;
  inputMessage.value = currentGreeting.message;
  inputFrom.value = currentGreeting.from;
  greetingModal.classList.remove('hidden');
  greetingModal.classList.add('flex');
  inputTitle.focus();
}

function closeModal() {
  isModalOpen = false;
  greetingModal.classList.add('hidden');
  greetingModal.classList.remove('flex');
}

function toggleHud() {
  isHudHidden = !isHudHidden;
  greetingHud.classList.toggle('pointer-events-auto', !isHudHidden);
  greetingHud.classList.toggle('opacity-0', isHudHidden);
  greetingHud.classList.toggle('pointer-events-none', isHudHidden);
  iconEyeOn.classList.toggle('hidden', isHudHidden);
  iconEyeOff.classList.toggle('hidden', !isHudHidden);
  btnHudToggle.setAttribute('aria-pressed', String(isHudHidden));
  btnHudToggle.setAttribute(
    'aria-label',
    isHudHidden ? 'Mostrar tarjeta de mensaje' : 'Ocultar tarjeta de mensaje'
  );
}

async function copyShareLink() {
  const shareUrl = buildShareUrl(currentGreeting);
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('¡Enlace copiado!');
  } catch {
    const temp = document.createElement('textarea');
    temp.value = shareUrl;
    temp.setAttribute('readonly', '');
    temp.className = 'fixed -top-full opacity-0';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast('¡Enlace copiado!');
  }
}

// 1. Regalos interactivos (ajusta floorY / radiusScale si el suelo no está en y = 0)
const giftSystem = createGiftSystem({
  scene,
  camera,
  domElement: renderer.domElement,
  floorY: 0,
  radiusScale: 1,
  initialTheme: currentThemeId,
  onGiftOpen: ({ note, openedCount, total }) => showGiftToast(note, openedCount, total)
});

// 2. Ambiente propio por tema (estrellas fugaces, aurora boreal, luciérnagas)
const atmosphere = createThemeAtmosphere({
  scene,
  initialTheme: currentThemeId
});

// 3. Cuenta regresiva y modo Año Nuevo 2027
const countdown = createCountdownAndFireworks({
  scene,
  labelEl: document.getElementById('countdown-label'),
  timerEl: document.getElementById('countdown-timer'),
  switchTargetBtn: document.getElementById('btn-switch-target'),
  newYearToggleBtn: document.getElementById('btn-new-year')
});

// 4. Botón de descarga de postal PNG
if (postcardBtn) {
  postcardBtn.addEventListener('click', async () => {
    postcardBtn.disabled = true;
    const originalLabel = postcardBtn.textContent;
    postcardBtn.textContent = 'Guardando...';
    await downloadPostcard({
      renderer,
      composer,
      scene,
      camera,
      greeting: {
        title: currentGreeting.title,
        message: currentGreeting.message,
        from: currentGreeting.from
      },
      themeKey: currentThemeId,
      isNewYear: countdown.isNewYearActive()
    });
    postcardBtn.textContent = originalLabel;
    postcardBtn.disabled = false;
  });
}

syncGreetingUI();

// Cambio de temas
let currentBackdrop = null;

function setTheme(themeId) {
  const theme = THEMES[themeId];
  if (!theme) return;

  currentThemeId = themeId;

  const nextBackdrop = createBackdropTexture(
    theme.backdropCenter,
    theme.backdropMid,
    theme.backdropEdge
  );
  if (currentBackdrop) currentBackdrop.dispose();
  currentBackdrop = nextBackdrop;
  scene.background = currentBackdrop;

  scene.fog.color.setHex(theme.fog);
  rimLight.color.setHex(theme.rimLight);
  innerGlow.color.setHex(theme.innerGlow);
  tree.applyTheme(theme);
  giftSystem.setTheme(themeId);
  atmosphere.setTheme(themeId);

  themeButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.theme === themeId));
  });
}

setTheme(DEFAULT_THEME);

// Estado de reproducción
let elapsed = 0;
let ambientElapsed = 0;
let isPaused = false;
const clock = new THREE.Clock();

function syncToggleUI() {
  iconPause.classList.toggle('hidden', isPaused);
  iconPlay.classList.toggle('hidden', !isPaused);
  btnToggle.setAttribute('aria-pressed', String(isPaused));
  btnToggle.setAttribute('aria-label', isPaused ? 'Reanudar animación' : 'Pausar animación');
}

function syncAudioUI(playing) {
  iconAudioOff.classList.toggle('hidden', playing);
  iconAudioOn.classList.toggle('hidden', !playing);
  btnAudio.setAttribute('aria-pressed', String(playing));
  btnAudio.setAttribute('aria-label', playing ? 'Silenciar música navideña' : 'Activar música navideña');
}

function replayAnimation() {
  elapsed = 0;
  isPaused = false;
  controls.autoRotate = false;
  tree.reset();
  syncToggleUI();
}

function togglePause() {
  isPaused = !isPaused;
  syncToggleUI();
}

async function toggleAudio() {
  const playing = await audio.toggle();
  syncAudioUI(playing);
}

// Eventos
btnReplay.addEventListener('click', replayAnimation);
btnToggle.addEventListener('click', togglePause);
btnAudio.addEventListener('click', toggleAudio);
btnHudToggle.addEventListener('click', toggleHud);
btnEditGreeting.addEventListener('click', openModal);
btnShareGreeting.addEventListener('click', copyShareLink);
btnCancelModal.addEventListener('click', closeModal);

greetingModal.addEventListener('click', (e) => {
  if (e.target === greetingModal) closeModal();
});

greetingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  currentGreeting = saveGreeting({
    title: inputTitle.value,
    message: inputMessage.value,
    from: inputFrom.value
  });
  syncGreetingUI();
  closeModal();
  showToast('Mensaje actualizado');
});

btnResetGreeting.addEventListener('click', () => {
  currentGreeting = clearSavedGreeting();
  syncGreetingUI();
  closeModal();
  showToast('Mensaje restablecido');
});

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => setTheme(btn.dataset.theme));
});

const themeKeys = Object.keys(THEMES);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isModalOpen) {
    closeModal();
    return;
  }
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || isModalOpen) return;

  const key = e.key.toLowerCase();
  if (e.code === 'Space') {
    e.preventDefault();
    togglePause();
  } else if (key === 'r') {
    replayAnimation();
  } else if (key === 'm') {
    toggleAudio();
  } else if (key === 'h') {
    toggleHud();
  } else if (['1', '2', '3'].includes(key)) {
    setTheme(themeKeys[Number(key) - 1]);
  }
});

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const aspect = width / height;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(width, height);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  bloomPass.setSize(width, height);
  tree.setViewportAspect(aspect);
});

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const dt = isPaused ? 0 : rawDt;
  ambientElapsed += rawDt;

  if (!isPaused) {
    elapsed += dt;
    tree.update(elapsed, dt);
    controls.autoRotate = tree.isFinished(elapsed);
  }

  giftSystem.update(rawDt);
  atmosphere.update(rawDt, ambientElapsed);
  countdown.update(rawDt);
  controls.update();
  composer.render();
}

animate();