# 🎄 Árbol de Navidad 3D Interactivo

Experiencia web 3D interactiva desarrollada con **Three.js**, **Vite**, **Tailwind CSS v4** y **Web Audio API**. Permite personalizar el mensaje navideño en un banner curvo 3D sobre la estrella, cambiar entre tres temas visuales en tiempo real y compartir una versión personalizada mediante enlace.

![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188.0-000000?style=flat-square&logo=three.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Live-222222?style=flat-square&logo=githubpages&logoColor=white)

### 🔗 Demo en vivo
👉 **[Ver Árbol de Navidad 3D Interactivo](https://moirod7-a11y.github.io/arbol-navidad-3d/)**

<!-- Cuando guardes una captura en public/preview.png, quita este comentario para mostrarla aquí:
![Vista previa del Árbol de Navidad 3D](./public/preview.png)
-->

---

## ✨ Características

* **Escena 3D interactiva:** árbol renderizado con **Three.js** (`0.188.0`), nieve animada y efecto de resplandor HDR (*bloom*) mediante `UnrealBloomPass`.
* **Banner de saludo curvo 3D:** texto personalizado generado de forma procedural sobre la estrella usando `CanvasTexture`.
* **3 temas en tiempo real:** **Clásico**, **Nórdico** y **Bosque**.
* **Personalización persistente:** panel/modal de configuración guardado automáticamente en `localStorage`.
* **Enlaces compartibles:** genera URLs con parámetros (`?t=...&m=...&f=...`) para enviar el árbol con tu propio mensaje y tema.
* **Audio procedural:** sonido generado dinámicamente en el navegador con **Web Audio API**.

## 🛠️ Tecnologías

* **HTML5** y **JavaScript modular (ES Modules)**
* **Vite** para desarrollo y empaquetado
* **Three.js** (`0.188.0`) para gráficos WebGL 3D y postprocesado
* **Tailwind CSS v4** (`@tailwindcss/vite`) para la interfaz y el modal
* **Web Audio API** para el audio en tiempo real
* **GitHub Actions + GitHub Pages** para despliegue automático

## 📁 Estructura del proyecto

```text
arbol-navidad-3d/
├── .github/workflows/
│   └── deploy.yml          # Despliegue automático en GitHub Pages
├── public/
│   └── favicon.svg         # Favicon vectorial del árbol navideño
├── src/
│   ├── js/
│   │   ├── audio.js        # Audio procedural (Web Audio API)
│   │   ├── config.js       # Configuración y temas
│   │   ├── greeting.js     # Banner curvo 3D con CanvasTexture
│   │   ├── main.js         # Escena, cámara, postprocesado y HUD
│   │   ├── textures.js     # Texturas procedurales
│   │   └── treeBuilder.js  # Construcción modular del árbol y luces
│   └── style.css           # Estilos con Tailwind CSS v4
├── index.html
├── package.json
└── vite.config.js