# Árbol de Navidad 3D Interactivo

Escena WebGL interactiva construida con **Three.js**, **Vite** y **Tailwind CSS v4**. Incluye postprocesado HDR Bloom, construcción en espiral animada, caja musical procedural con **Web Audio API**, tres paletas de color en tiempo real y un saludo navideño 3D/HUD personalizable.

**Demo en vivo:** https://moirod7-a11y.github.io/arbol-navidad-3d/

## Características

- **Renderizado 3D optimizado:** follaje instanciado (`InstancedMesh`), esferas PBR con `clearcoat`, entorno `PMREMGenerator` y nieve con deriva sinusoidal.
- **Postprocesado cinematográfico:** `EffectComposer` + `UnrealBloomPass` + `OutputPass` (ACES Filmic).
- **Saludo 3D y HUD personalizable:** cinta curvada con `CanvasTexture` sincronizada con el tema activo, edición en vivo guardada en `localStorage` y enlaces compartibles (`?t=...&m=...&f=...`).
- **Seguridad frontend:** sanitización de parámetros y renderizado seguro con `textContent` / Canvas 2D para evitar inyección XSS.
- **Caja musical procedural:** melodía navideña sintetizada con `Web Audio API` (sin archivos MP3 externos) y campanillas al desplegar la estrella.
- **Tres paletas dinámicas:** *Clásico* (azul petróleo y ámbar), *Nórdico* y *Bosque*.

## Atajos de teclado

| Tecla | Acción |
| :--- | :--- |
| `R` | Repetir animación desde cero |
| `Espacio` | Pausar / reanudar |
| `M` | Activar / silenciar música |
| `H` | Mostrar / ocultar tarjeta de mensaje |
| `1` / `2` / `3` | Cambiar entre Clásico, Nórdico y Bosque |

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
npm run preview
```

## Stack tecnológico

- Three.js (`^0.188.0`)
- Vite (`^8.4.5`)
- Tailwind CSS (`^4.3.5`) con `@tailwindcss/vite`
- JavaScript (ES Modules) y Web Audio API
- GitHub Actions + GitHub Pages

## Autor

Creado por **Moisés Rodríguez** ([@moirod7-a11y](https://github.com/moirod7-a11y)).