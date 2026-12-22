import * as THREE from 'three';
import { DEFAULT_GREETING } from './config.js';

const STORAGE_KEY = 'arbol-navidad-3d:greeting';

export const GREETING_LIMITS = {
  title: 28,
  message: 110,
  from: 24
};

export function sanitizeField(value, maxLen, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
  return cleaned || fallback;
}

export function normalizeGreeting(raw = {}) {
  return {
    title: sanitizeField(raw.title, GREETING_LIMITS.title, DEFAULT_GREETING.title),
    message: sanitizeField(raw.message, GREETING_LIMITS.message, DEFAULT_GREETING.message),
    from: sanitizeField(raw.from, GREETING_LIMITS.from, '')
  };
}

export function loadGreeting() {
  const params = new URLSearchParams(window.location.search);
  const hasUrlParams = params.has('t') || params.has('m') || params.has('f');

  if (hasUrlParams) {
    return {
      title: sanitizeField(params.get('t'), GREETING_LIMITS.title, DEFAULT_GREETING.title),
      message: sanitizeField(params.get('m'), GREETING_LIMITS.message, DEFAULT_GREETING.message),
      from: sanitizeField(params.get('f'), GREETING_LIMITS.from, DEFAULT_GREETING.from)
    };
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeGreeting(JSON.parse(saved));
    }
  } catch {
    // localStorage bloqueado o corrupto: usar valores por defecto
  }

  return { ...DEFAULT_GREETING };
}

export function saveGreeting(greeting) {
  const safe = normalizeGreeting(greeting);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
  return safe;
}

export function clearSavedGreeting() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin acción si localStorage no está disponible
  }
  return { ...DEFAULT_GREETING };
}

export function buildShareUrl(greeting) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set('t', greeting.title);
  url.searchParams.set('m', greeting.message);
  if (greeting.from) url.searchParams.set('f', greeting.from);
  return url.toString();
}

export function createBannerCanvas() {
  const width = 1024;
  const height = 192;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  function render(rawTitle, theme) {
    const text = sanitizeField(rawTitle, GREETING_LIMITS.title, DEFAULT_GREETING.title);
    const glowColor = theme.bannerGlow || '#ffb733';

    ctx.clearRect(0, 0, width, height);

    // Resplandor horizontal suave detrás del saludo
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(1, 0.28);
    const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, width * 0.44);
    aura.addColorStop(0, `${glowColor}44`);
    aura.addColorStop(0.55, `${glowColor}16`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Autoajuste tipográfico para textos largos
    let fontSize = 86;
    const maxTextWidth = width - 170;
    do {
      ctx.font = `italic 700 ${fontSize}px Georgia, "Palatino Linotype", "Book Antiqua", serif`;
      if (ctx.measureText(text).width <= maxTextWidth || fontSize <= 46) break;
      fontSize -= 2;
    } while (fontSize > 46);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Ornamentos laterales finos en sintonía con el tamaño del texto
    const textHalf = Math.min(maxTextWidth / 2, ctx.measureText(text).width / 2);
    const lineStart = textHalf + 26;
    const lineEnd = Math.min(width / 2 - 28, lineStart + 68);
    if (lineEnd > lineStart + 12) {
      ctx.save();
      ctx.strokeStyle = glowColor;
      ctx.fillStyle = '#fff9e6';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;

      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(width / 2 + dir * lineStart, height / 2);
        ctx.lineTo(width / 2 + dir * lineEnd, height / 2);
        ctx.stroke();

        const dx = width / 2 + dir * lineStart;
        ctx.beginPath();
        ctx.moveTo(dx, height / 2 - 5);
        ctx.lineTo(dx + 5, height / 2);
        ctx.lineTo(dx, height / 2 + 5);
        ctx.lineTo(dx - 5, height / 2);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    // Capa de halo cálido
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 24;
    ctx.fillStyle = glowColor;
    ctx.fillText(text, width / 2, height / 2 + 2);
    ctx.restore();

    // Capa frontal nítida
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#fffdf4';
    ctx.fillText(text, width / 2, height / 2 + 2);
    ctx.restore();

    texture.needsUpdate = true;
  }

  return {
    texture,
    render,
    dispose: () => texture.dispose()
  };
}