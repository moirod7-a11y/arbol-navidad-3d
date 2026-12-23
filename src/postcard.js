/**
 * Dibuja un rectángulo con bordes redondeados compatible con todos los navegadores.
 */
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Divide un texto en líneas que quepan dentro de maxWidth.
 */
function wrapText(ctx, text, maxWidth, maxLines = 3) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

const ACCENT_BY_THEME = {
  clasico: '#facc15',
  nordico: '#67e8f9',
  bosque: '#fbbf24',
};

function normalizeThemeKey(raw = 'clasico') {
  const key = String(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (key.includes('nord')) return 'nordico';
  if (key.includes('bosq') || key.includes('forest')) return 'bosque';
  return 'clasico';
}

/**
 * Captura el estado actual de la escena 3D en un PNG estilizado y dispara su descarga.
 * No requiere preserveDrawingBuffer: true porque renderiza y copia en el mismo tick.
 */
export function downloadPostcard({
  renderer,
  composer = null,
  scene,
  camera,
  greeting = {},
  themeKey = 'clasico',
  isNewYear = false,
  filename,
}) {
  if (!renderer || !scene || !camera) return Promise.resolve(false);

  // 1. Render sincrónico inmediato antes de leer el búfer WebGL
  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }

  const source = renderer.domElement;
  const width = source.width || 1280;
  const height = source.height || 720;

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');

  // 2. Copiar escena 3D
  ctx.drawImage(source, 0, 0, width, height);

  // 3. Viñeta inferior sutil para legibilidad de la dedicatoria
  const vignette = ctx.createLinearGradient(0, height * 0.62, 0, height);
  vignette.addColorStop(0, 'rgba(6, 12, 24, 0)');
  vignette.addColorStop(1, 'rgba(6, 12, 24, 0.78)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);

  // 4. Marco fino exterior
  const baseUnit = Math.min(width, height);
  const frameInset = Math.round(baseUnit * 0.028);
  const accent = ACCENT_BY_THEME[normalizeThemeKey(themeKey)] || '#facc15';

  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = Math.max(1.5, baseUnit * 0.0028);
  drawRoundedRect(
    ctx,
    frameInset,
    frameInset,
    width - frameInset * 2,
    height - frameInset * 2,
    Math.round(baseUnit * 0.024)
  );
  ctx.stroke();

  // 5. Tarjeta inferior de saludo
  const title = (greeting.title || (isNewYear ? '¡Feliz Año Nuevo 2027!' : '¡Feliz Navidad!')).trim();
  const message = (
    greeting.message ||
    (isNewYear
      ? 'Que el 2027 llegue lleno de salud, paz y nuevos logros.'
      : 'Que esta Navidad llene tu hogar de paz, luz y grandes momentos.')
  ).trim();
  const from = (greeting.from || '').trim();

  const pad = Math.round(baseUnit * 0.03);
  const cardWidth = Math.min(width - frameInset * 4, Math.round(baseUnit * 0.88));
  const titleSize = Math.max(20, Math.round(baseUnit * 0.044));
  const bodySize = Math.max(14, Math.round(baseUnit * 0.025));
  const metaSize = Math.max(12, Math.round(baseUnit * 0.02));

  ctx.font = `400 ${bodySize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const lines = wrapText(ctx, message, cardWidth - pad * 2, 3);
  const lineHeight = Math.round(bodySize * 1.38);
  const cardHeight =
    pad * 1.5 + titleSize * 1.2 + lines.length * lineHeight + (from ? metaSize * 1.8 : metaSize * 0.6);

  const cardX = Math.round((width - cardWidth) / 2);
  const cardY = height - frameInset - pad * 0.8 - cardHeight;

  ctx.fillStyle = 'rgba(8, 16, 30, 0.72)';
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, Math.round(baseUnit * 0.022));
  ctx.fill();

  ctx.strokeStyle = `${accent}44`;
  ctx.lineWidth = Math.max(1, baseUnit * 0.002);
  ctx.stroke();

  const centerX = width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  let cursorY = cardY + Math.round(pad * 0.75);
  ctx.fillStyle = accent;
  ctx.font = `italic 700 ${titleSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(title, centerX, cursorY, cardWidth - pad * 2);

  cursorY += Math.round(titleSize * 1.25);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `400 ${bodySize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  for (const line of lines) {
    ctx.fillText(line, centerX, cursorY, cardWidth - pad * 2);
    cursorY += lineHeight;
  }

  if (from) {
    cursorY += Math.round(metaSize * 0.45);
    ctx.fillStyle = `${accent}e6`;
    ctx.font = `600 ${metaSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(`— ${from}`, centerX, cursorY, cardWidth - pad * 2);
  }

  // Sello discreto en la esquina superior derecha
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = `500 ${Math.max(11, Math.round(baseUnit * 0.018))}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(
    isNewYear ? 'Año Nuevo 2027' : 'Navidad 2026',
    width - frameInset - Math.round(pad * 0.6),
    frameInset + Math.round(pad * 0.5)
  );

  // 6. Exportación segura mediante Blob
  const safeName =
    filename || `postal-${isNewYear ? 'ano-nuevo-2027' : 'navidad-2026'}.png`;

  return new Promise((resolve) => {
    out.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = safeName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve(true);
    }, 'image/png');
  });
}