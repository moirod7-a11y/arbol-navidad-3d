# Árbol de Navidad 3D Interactivo

Escena navideña interactiva construida con **Three.js**, **Vite** y **Tailwind CSS v4**. Permite explorar un árbol 3D con postprocesado *bloom*, abrir cajas de regalo con interior hueco real, cambiar entre tres atmósferas dinámicas, personalizar y compartir mensajes, activar el modo **Año Nuevo 2027** con fuegos artificiales y descargar una postal en PNG.

![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=three.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4.5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222222?style=flat-square&logo=github&logoColor=white)

## 🌐 Demo en vivo

**[Ver Árbol de Navidad 3D →](https://moirod7-a11y.github.io/arbol-navidad-3d/)**

---

## Características

### Escena 3D y renderizado
- **Iluminación y postprocesado:** entorno metálico procedural (`RoomEnvironment` + `PMREMGenerator`), sombras suaves (`PCFSoftShadowMap`), *tone mapping* `ACESFilmicToneMapping` y pase de brillo (`EffectComposer` + `RenderPass` + `UnrealBloomPass` + `OutputPass`).
- **Cámara interactiva:** `OrbitControls` con amortiguamiento, límites de distancia/ángulo y rotación automática al finalizar la animación de armado.
- **Audio procedural:** caja musical generada con la **Web Audio API**, incluyendo efecto sonoro al revelarse la estrella.

### Regalos 3D interactivos con interior hueco
- **6 cajas en la base** armadas con **5 paredes independientes con grosor real** (sin tapa sólida superior), tanto en el cuerpo como en la tapa con bisagra trasera.
- **Profundidad interior realista:** textura con degradado vertical oscuro, `envMapIntensity` reducido para evitar que el reflejo del entorno aclare el hueco, borde tipo cartón y cintas colocadas únicamente en el exterior con doblez superior.
- **Interacción con `Raycaster`:** distingue clic de arrastre (`> 6 px`) para poder orbitar la cámara sin abrir cajas por accidente.
- **Efectos y retroalimentación:** cursor *pointer* con escala suave en *hover*, resplandor radial discreto en el fondo, ráfaga de 42 chispas al abrir, notificación *toast* con dedicatoria y progreso `Regalos abiertos: X/6`.

### Temas y atmósferas dinámicas
Tres paletas completas (**Clásico**, **Nórdico** y **Bosque**) que actualizan de forma sincronizada el fondo, la niebla, la iluminación, las luces del árbol, los colores de las cajas de regalo y la atmósfera 3D:
- **Clásico:** estrellas fugaces.
- **Nórdico:** aurora boreal.
- **Bosque:** luciérnagas flotantes.

> Los regalos, la atmósfera y los fuegos artificiales usan `rawDt`, por lo que siguen respondiendo incluso cuando la animación del árbol está en pausa.

### Cuenta regresiva y modo Año Nuevo 2027
- **Reloj en tiempo real** hacia **Navidad 2026** y **Año Nuevo 2027**, con botón para alternar entre ambos objetivos (`Ver 2027` / `Ver Navidad`).
- **Fuegos artificiales 3D:** activables manualmente desde el botón `🎆 2027` o de forma automática al llegar el 1 de enero de 2027, con cohetes ascendentes y ráfagas esféricas de 90 partículas aditivas.

### Postal PNG y mensaje compartible
- **Descarga de postal PNG:** el botón `📸 Postal` genera y guarda una imagen con la escena actual, el título, el mensaje, la firma y el estado del tema / modo 2027.
- **Editor de dedicatoria:** modal para personalizar título, mensaje y firma (sincronizado con el HUD y la cinta 3D), persistencia local y generación de enlace compartible por URL.

### Rendimiento, identidad visual y seguridad
- **Sin destello inicial (*FOUC*):** `./src/style.css` enlazado directamente en `<head>` de `index.html` (sin import duplicado en `main.js`).
- **Identidad y SEO:** favicon SVG propio (`public/favicon.svg`) y metadatos **Open Graph** para vistas previas al compartir.
- **Renderizado seguro en el DOM:** actualización del saludo y del *toast* de regalos exclusivamente mediante `textContent` (sin `innerHTML`), previniendo inyecciones XSS.
- **Interfaz limpia:** `#holiday-dock` en la esquina inferior derecha y `#gift-toast` sin solaparse con la tarjeta de saludo, el selector de temas ni los controles de reproducción.

---

## Controles y atajos de teclado

| Acción / Tecla | Función |
| --- | --- |
| **Clic en regalo** | Abrir o cerrar la tapa (con chispas y dedicatoria) |
| **Arrastrar / Rueda** | Orbitar y hacer zoom en la escena |
| **`Espacio`** | Pausar o reanudar la animación del árbol |
| **`R`** | Reiniciar la animación desde cero |
| **`M`** | Activar o silenciar la música |
| **`H`** | Ocultar o mostrar la tarjeta de mensaje (HUD) |
| **`1` / `2` / `3`** | Cambiar tema: Clásico, Nórdico o Bosque |
| **`Esc`** | Cerrar el modal de edición de mensaje |

---

## 🗂️ Estructura del proyecto

```text
arbol-navidad-3d/
├── public/
│   └── favicon.svg          # Favicon SVG del árbol navideño
├── src/
│   ├── js/
│   │   ├── atmosphere.js    # Estrellas fugaces, aurora boreal y luciérnagas por tema
│   │   ├── audio.js         # Audio procedural con Web Audio API
│   │   ├── config.js        # Configuración de escena, cámara, bloom y temas
│   │   ├── countdown.js     # Cuenta regresiva 2026/2027 y fuegos artificiales 3D
│   │   ├── gifts.js         # Regalos huecos de 5 paredes, Raycaster y chispas
│   │   ├── greeting.js      # Persistencia local y enlaces compartibles de saludo
│   │   ├── main.js          # Orquestación de Three.js, eventos, HUD y loop principal
│   │   ├── postcard.js      # Exportación de postal PNG desde el renderizado 3D
│   │   ├── textures.js      # Texturas procedurales y fondos degradados por tema
│   │   └── treeBuilder.js   # Construcción y animación del árbol, estrella y cinta
│   └── style.css            # Estilos base con Tailwind CSS v4
├── index.html               # Markup, metadatos Open Graph, dock, modal y toasts
├── package.json
└── package-lock.json
```

---

## Instalación y uso local

### Requisitos
- **Node.js** y **npm**
- Navegador moderno con soporte para **WebGL**

### Comandos

```bash
# Clonar el repositorio
git clone [https://github.com/moirod7-a11y/arbol-navidad-3d.git](https://github.com/moirod7-a11y/arbol-navidad-3d.git)
cd arbol-navidad-3d

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción (genera dist/)
npm run build

# Previsualizar el build de producción
npm run preview
```

### Referencia de build actual (Vite 8.4.5)
- `dist/index.html` — `19.18 kB` (`4.36 kB` gzip)
- `dist/assets/*.css` — `29.48 kB` (`5.86 kB` gzip)
- `dist/assets/*.js` — `656.20 kB` (`165.45 kB` gzip)

*(El aviso de Vite por chunk mayor a `500 kB` es normal al empaquetar Three.js; la descarga real comprimida con gzip es de ~`165 kB`.)*

---

## Stack tecnológico

- **Three.js** — escena WebGL, geometría procedural, `Raycaster`, partículas y postprocesado.
- **Vite 8.4.5** — servidor de desarrollo y empaquetado de producción.
- **Tailwind CSS v4** — estilos utilitarios, diseño adaptable y controles flotantes.
- **Web Audio API** — síntesis de música y campana de estrella sin archivos externos.
- **GitHub Pages** — publicación estática de la demo.

---

## Autor

**Moisés Rodríguez** — [@moirod7-a11y](https://github.com/moirod7-a11y)