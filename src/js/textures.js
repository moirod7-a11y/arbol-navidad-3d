import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, isColor = true) {
  const texture = new THREE.CanvasTexture(canvas);
  if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createBackdropTexture(centerColor, midColor, edgeColor) {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createRadialGradient(256, 224, 18, 256, 240, 320);
  grad.addColorStop(0, centerColor);
  grad.addColorStop(0.45, midColor);
  grad.addColorStop(1, edgeColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return finalizeTexture(canvas);
}

export function createPineTwigTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  ctx.strokeStyle = '#3a2614';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 122);
  ctx.lineTo(64, 24);
  ctx.stroke();

  const palette = ['#0d3a22', '#175e35', '#238249', '#329f58', '#4db86e'];
  for (let i = 0; i < 64; i++) {
    const progress = i / 63;
    const baseY = 114 - progress * 86;
    const side = i % 2 === 0 ? -1 : 1;
    const length = (1 - progress * 0.45) * (24 + Math.random() * 20);
    const angle = side * (0.45 + Math.random() * 0.72) - Math.PI / 2;

    const endX = 64 + Math.cos(angle) * length;
    const endY = baseY + Math.sin(angle) * length;

    const shadeIdx = Math.min(
      palette.length - 1,
      Math.floor(progress * 3.2 + Math.random() * 1.9)
    );
    ctx.strokeStyle = palette[shadeIdx];
    ctx.lineWidth = 2.6 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(64, baseY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }

  for (let j = -2; j <= 2; j++) {
    ctx.strokeStyle = j === 0 ? '#5bc77b' : '#2e9853';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(64, 30);
    ctx.lineTo(64 + j * 9, 8 + Math.abs(j) * 4);
    ctx.stroke();
  }

  return finalizeTexture(canvas);
}

export function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.45)') {
  const { canvas, ctx } = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.65, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas);
}

export function createStarFlareTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.save();
  ctx.translate(128, 128);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    const ray = ctx.createLinearGradient(-115, 0, 115, 0);
    ray.addColorStop(0, 'rgba(255,255,255,0)');
    ray.addColorStop(0.5, i % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.35)');
    ray.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ray;
    ctx.fillRect(-115, -3, 230, 6);
  }
  ctx.restore();

  return finalizeTexture(canvas);
}

export function createSnowflakeTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(225,245,250,0.8)');
  grad.addColorStop(1, 'rgba(225,245,250,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeTexture(canvas);
}

export function createSnowGroundTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createRadialGradient(256, 256, 15, 256, 256, 252);
  grad.addColorStop(0, 'rgba(205, 228, 240, 0.92)');
  grad.addColorStop(0.36, 'rgba(128, 174, 196, 0.56)');
  grad.addColorStop(0.68, 'rgba(34, 86, 106, 0.24)');
  grad.addColorStop(1, 'rgba(2, 18, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i++) {
    const r = Math.random() * 210;
    const theta = Math.random() * Math.PI * 2;
    const x = 256 + Math.cos(theta) * r;
    const y = 256 + Math.sin(theta) * r;
    const alpha = (1 - r / 220) * (0.08 + Math.random() * 0.18);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + Math.random() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas);
}

export function createBarkTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.fillStyle = '#4e2b18';
  ctx.fillRect(0, 0, 128, 256);

  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 128;
    const w = 1 + Math.random() * 4;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(35,16,7,0.45)' : 'rgba(122,74,42,0.32)';
    ctx.fillRect(x, 0, w, 256);
  }

  const tex = finalizeTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createAllTextures() {
  return {
    pine: createPineTwigTexture(),
    glow: createGlowTexture(),
    flare: createStarFlareTexture(),
    snow: createSnowflakeTexture(),
    ground: createSnowGroundTexture(),
    bark: createBarkTexture()
  };
}