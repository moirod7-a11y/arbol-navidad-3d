export const TREE_CONFIG = {
  // Dimensiones del árbol
  baseY: 0.55,
  height: 4.9,
  baseRadius: 2.05,
  trunkHeight: 0.92,
  trunkTopRadius: 0.14,
  trunkBottomRadius: 0.26,

  // Cámara principal (con margen superior para el saludo 3D)
  cameraFov: 42,
  cameraY: 3.25,
  cameraZ: 12.1,
  targetY: 3.15,

  // Espiral de construcción y guirnalda
  spiralTurns: 7.2,

  // Cantidades (ajusta aquí densidad/rendimiento)
  foliageCount: 3400,
  baubleCount: 92,
  garlandLightCount: 190,
  randomLightCount: 70,
  trailParticleCount: 180,
  snowCount: 650,

  // Tiempos de animación en segundos
  introDelay: 0.35,
  buildDuration: 6.8,
  starPopDuration: 0.75,

  // Postprocesado UnrealBloomPass
  bloom: {
    strength: 0.36,
    radius: 0.48,
    threshold: 0.85
  }
};

export const DEFAULT_GREETING = {
  title: '¡Feliz Navidad!',
  message: 'Que esta Navidad llene tu hogar de paz, luz y grandes proyectos para el 2027.',
  from: 'Moisés'
};

export const THEMES = {
  clasico: {
    label: 'Clásico',
    backdropCenter: '#0a3d45',
    backdropMid: '#05232a',
    backdropEdge: '#010d12',
    fog: 0x041d23,
    foliageInner: '#1f422b',
    foliageOuter: '#62b372',
    primaryBauble: 0xcc141d,
    accentBauble: 0xeab642,
    bulbCore: 0xfff2bd,
    bulbHalo: 0xffa824,
    starColor: 0xffd54f,
    starEmissive: 0xff9900,
    starHalo: 0xffc43d,
    starFlare: 0xffe394,
    starLight: 0xffca54,
    cometCore: 0xfff4c2,
    cometHalo: 0xffa620,
    trailRgb: [1.0, 0.68, 0.22],
    rimLight: 0x2f8da3,
    innerGlow: 0xffb03a,
    bannerGlow: '#ffb733'
  },
  nordico: {
    label: 'Nórdico',
    backdropCenter: '#16425b',
    backdropMid: '#0a2233',
    backdropEdge: '#030c14',
    fog: 0x081c2b,
    foliageInner: '#2e4d59',
    foliageOuter: '#b4dce6',
    primaryBauble: 0x57b2e0,
    accentBauble: 0xdce7f2,
    bulbCore: 0xf0f9ff,
    bulbHalo: 0x7dd3fc,
    starColor: 0xe8f4ff,
    starEmissive: 0x60a5fa,
    starHalo: 0x93c5fd,
    starFlare: 0xe0f2fe,
    starLight: 0x93c5fd,
    cometCore: 0xf0f9ff,
    cometHalo: 0x38bdf8,
    trailRgb: [0.65, 0.88, 1.0],
    rimLight: 0x67e8f9,
    innerGlow: 0x93c5fd,
    bannerGlow: '#7dd3fc'
  },
  bosque: {
    label: 'Bosque',
    backdropCenter: '#3b2d22',
    backdropMid: '#1e1712',
    backdropEdge: '#0d0907',
    fog: 0x1a130e,
    foliageInner: '#2d4a35',
    foliageOuter: '#8abf84',
    primaryBauble: 0xc97a40,
    accentBauble: 0xf1dec0,
    bulbCore: 0xfff7e6,
    bulbHalo: 0xf59e0b,
    starColor: 0xf7d8a8,
    starEmissive: 0xd97706,
    starHalo: 0xf59e0b,
    starFlare: 0xfde68a,
    starLight: 0xfcd34d,
    cometCore: 0xfff3d6,
    cometHalo: 0xd97706,
    trailRgb: [1.0, 0.65, 0.35],
    rimLight: 0xd6a16c,
    innerGlow: 0xf59e0b,
    bannerGlow: '#f59e0b'
  }
};

export const DEFAULT_THEME = 'clasico';