import * as THREE from 'three';
import { TREE_CONFIG as CFG, DEFAULT_GREETING } from './config.js';
import { createBannerCanvas } from './greeting.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function getConeRadius(t) {
  return CFG.baseRadius * Math.pow(1 - clamp(t, 0, 1), 0.92);
}

function getHelixPoint(t, target = new THREE.Vector3(), radiusFactor = 1.07) {
  const angle = t * Math.PI * 2 * CFG.spiralTurns;
  const r = getConeRadius(t) * radiusFactor;
  const y = CFG.baseY + t * CFG.height;
  return target.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
}

function createStarGeometry(outerR = 0.48, innerR = 0.21, depth = 0.15) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    points.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 0));
  }

  const front = new THREE.Vector3(0, 0, depth);
  const back = new THREE.Vector3(0, 0, -depth);
  const positions = [];

  for (let i = 0; i < 10; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % 10];
    positions.push(front.x, front.y, front.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    positions.push(back.x, back.y, back.z, p2.x, p2.y, p2.z, p1.x, p1.y, p1.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function createCurvedBannerGeometry(width = 5.2, height = 0.96, arcRadius = 7.5) {
  const geo = new THREE.PlaneGeometry(width, height, 32, 1);
  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const theta = x / arcRadius;
    posAttr.setX(i, Math.sin(theta) * arcRadius);
    posAttr.setZ(i, Math.cos(theta) * arcRadius - arcRadius);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildChristmasScene(
  scene,
  textures,
  initialTheme,
  { onStarReveal, initialTitle = DEFAULT_GREETING.title } = {}
) {
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const dummy = new THREE.Object3D();
  const tempVec = new THREE.Vector3();
  let trailTint = [...initialTheme.trailRgb];
  let currentTheme = initialTheme;
  let currentTitle = initialTitle;

  // 1. Suelo de nieve y sombra de contacto
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 64),
    new THREE.MeshStandardMaterial({
      map: textures.ground,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.2
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.001;
  ground.receiveShadow = true;
  scene.add(ground);

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 48),
    new THREE.MeshBasicMaterial({
      color: 0x021210,
      transparent: true,
      opacity: 0.44,
      depthWrite: false
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.002;
  scene.add(contactShadow);

  // 2. Tronco
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(CFG.trunkTopRadius, CFG.trunkBottomRadius, CFG.trunkHeight, 18),
    new THREE.MeshStandardMaterial({
      map: textures.bark,
      roughness: 0.9,
      metalness: 0.02
    })
  );
  trunk.position.y = CFG.trunkHeight / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  // 3. Follaje instanciado
  const twigGeo = new THREE.PlaneGeometry(0.56, 0.56);
  twigGeo.translate(0, 0.25, 0);

  const foliageMat = new THREE.MeshStandardMaterial({
    map: textures.pine,
    alphaTest: 0.3,
    side: THREE.DoubleSide,
    roughness: 0.84,
    metalness: 0.03,
    envMapIntensity: 0.26,
    color: 0xffffff
  });

  const foliageMesh = new THREE.InstancedMesh(twigGeo, foliageMat, CFG.foliageCount);
  foliageMesh.frustumCulled = false;
  foliageMesh.castShadow = true;
  foliageMesh.receiveShadow = true;
  treeGroup.add(foliageMesh);

  const foliageData = [];
  for (let i = 0; i < CFG.foliageCount; i++) {
    const t = 1 - Math.sqrt(Math.random());
    const maxR = getConeRadius(t);
    const layer = Math.pow(Math.random(), 0.55);
    const anchorR = Math.max(0.02, maxR * (0.08 + layer * 0.78));
    const angle = Math.random() * Math.PI * 2;
    const y = CFG.baseY + t * CFG.height + (Math.random() - 0.5) * 0.14;

    const pos = new THREE.Vector3(Math.cos(angle) * anchorR, y, Math.sin(angle) * anchorR);
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler(
      1.48 + Math.random() * 0.48,
      Math.atan2(pos.x, pos.z) + (Math.random() - 0.5) * 0.85,
      (Math.random() - 0.5) * 0.5,
      'YXZ'
    );
    quat.setFromEuler(euler);

    const targetScale = (1.28 - t * 0.72) * (0.76 + Math.random() * 0.52);

    foliageData.push({
      pos,
      quat,
      targetScale,
      revealT: t * 0.93,
      shadeFactor: Math.min(1, layer * (0.65 + Math.random() * 0.35))
    });
  }

  // 4. Esferas PBR
  const baubleGeo = new THREE.SphereGeometry(1, 20, 20);
  const primaryBaubleMat = new THREE.MeshPhysicalMaterial({
    color: initialTheme.primaryBauble,
    metalness: 0.74,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35
  });
  const accentBaubleMat = new THREE.MeshPhysicalMaterial({
    color: initialTheme.accentBauble,
    metalness: 0.88,
    roughness: 0.15,
    clearcoat: 0.82,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45
  });

  const primaryData = [];
  const accentData = [];
  const goldenAngle = 2.3999632;

  for (let i = 0; i < CFG.baubleCount; i++) {
    const frac = (i + 0.5) / CFG.baubleCount;
    const uArea = 1 - Math.sqrt(1 - frac);
    const t = 0.04 + uArea * 0.9;
    const angle = i * goldenAngle + (Math.random() - 0.5) * 0.25;
    const r = getConeRadius(t) * (0.95 + Math.random() * 0.09);
    const y = CFG.baseY + t * CFG.height;
    const size = (0.145 - t * 0.048) * (0.85 + Math.random() * 0.28);

    const item = {
      pos: new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
      targetScale: size,
      revealT: Math.min(0.96, t * 0.93 + 0.03)
    };

    if (i % 3 === 0) accentData.push(item);
    else primaryData.push(item);
  }

  const primaryBaubleMesh = new THREE.InstancedMesh(baubleGeo, primaryBaubleMat, primaryData.length);
  const accentBaubleMesh = new THREE.InstancedMesh(baubleGeo, accentBaubleMat, accentData.length);
  primaryBaubleMesh.frustumCulled = false;
  accentBaubleMesh.frustumCulled = false;
  treeGroup.add(primaryBaubleMesh, accentBaubleMesh);

  // 5. Guirnalda y luces HDR
  const lightsGroup = new THREE.Group();
  treeGroup.add(lightsGroup);
  const lightsData = [];

  function addFairyLight(pos, t, isGarland) {
    const coreMat = new THREE.SpriteMaterial({
      map: textures.glow,
      color: new THREE.Color(initialTheme.bulbCore).multiplyScalar(1.65),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const haloMat = new THREE.SpriteMaterial({
      map: textures.glow,
      color: initialTheme.bulbHalo,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const core = new THREE.Sprite(coreMat);
    const halo = new THREE.Sprite(haloMat);
    core.position.copy(pos);
    halo.position.copy(pos);
    lightsGroup.add(halo, core);

    lightsData.push({
      core,
      halo,
      baseCore: isGarland ? 0.14 : 0.11,
      baseHalo: isGarland ? 0.44 : 0.34,
      revealT: t * 0.96,
      phase: Math.random() * Math.PI * 2,
      speed: 2.2 + Math.random() * 2.8
    });
  }

  for (let i = 0; i < CFG.garlandLightCount; i++) {
    const t = i / (CFG.garlandLightCount - 1);
    const pt = getHelixPoint(t, new THREE.Vector3(), 1.07);
    pt.y += (Math.random() - 0.5) * 0.04;
    addFairyLight(pt, t, true);
  }

  for (let i = 0; i < CFG.randomLightCount; i++) {
    const t = 1 - Math.sqrt(Math.random() * 0.98);
    const angle = Math.random() * Math.PI * 2;
    const r = getConeRadius(t) * (0.94 + Math.random() * 0.13);
    const pt = new THREE.Vector3(Math.cos(angle) * r, CFG.baseY + t * CFG.height, Math.sin(angle) * r);
    addFairyLight(pt, t, false);
  }

  // 6. Cometa y estela
  const cometCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glow,
      color: new THREE.Color(initialTheme.cometCore).multiplyScalar(1.9),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  const cometHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glow,
      color: initialTheme.cometHalo,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  cometCore.scale.setScalar(0.85);
  cometHalo.scale.setScalar(2.15);
  treeGroup.add(cometHalo, cometCore);

  const trailPositions = new Float32Array(CFG.trailParticleCount * 3);
  const trailColors = new Float32Array(CFG.trailParticleCount * 3);
  const trailOffsets = Array.from({ length: CFG.trailParticleCount }, () => ({
    x: (Math.random() - 0.5) * 0.16,
    y: (Math.random() - 0.5) * 0.16,
    z: (Math.random() - 0.5) * 0.16
  }));

  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
  const trailPoints = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({
      map: textures.glow,
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  trailPoints.frustumCulled = false;
  treeGroup.add(trailPoints);

  // 7. Estrella 3D facetada
  const starGroup = new THREE.Group();
  starGroup.position.set(0, CFG.baseY + CFG.height + 0.22, 0);
  treeGroup.add(starGroup);

  const starMat = new THREE.MeshStandardMaterial({
    color: initialTheme.starColor,
    emissive: initialTheme.starEmissive,
    emissiveIntensity: 1.35,
    metalness: 0.85,
    roughness: 0.14,
    envMapIntensity: 1.5
  });
  const starMesh = new THREE.Mesh(createStarGeometry(0.48, 0.21, 0.15), starMat);
  starGroup.add(starMesh);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glow,
      color: initialTheme.starHalo,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  starHalo.scale.setScalar(2.35);

  const starFlare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.flare,
      color: initialTheme.starFlare,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  starFlare.scale.setScalar(2.7);
  starGroup.add(starHalo, starFlare);

  const starLight = new THREE.PointLight(initialTheme.starLight, 0, 6.2);
  starGroup.add(starLight);

  // 8. Saludo navideño 3D curvado sobre la estrella (FrontSide evita texto invertido al rotar detrás)
  const banner = createBannerCanvas();
  const bannerBaseY = CFG.baseY + CFG.height + 1.37;
  const bannerWidth = 5.2;
  const bannerMat = new THREE.MeshBasicMaterial({
    map: banner.texture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.FrontSide
  });
  const bannerMesh = new THREE.Mesh(createCurvedBannerGeometry(bannerWidth, 0.96, 7.5), bannerMat);
  bannerMesh.position.set(0, bannerBaseY, 0);
  treeGroup.add(bannerMesh);

  let bannerFitScale = 1;

  function setViewportAspect(aspect) {
    const visibleWidthAtOrigin =
      2 * CFG.cameraZ * Math.tan(THREE.MathUtils.degToRad(CFG.cameraFov / 2)) * aspect;
    bannerFitScale = clamp((visibleWidthAtOrigin * 0.86) / bannerWidth, 0.55, 1);
  }

  // 9. Nieve cayendo
  const snowPositions = new Float32Array(CFG.snowCount * 3);
  const snowData = [];
  for (let i = 0; i < CFG.snowCount; i++) {
    const baseX = (Math.random() - 0.5) * 18;
    const baseZ = (Math.random() - 0.5) * 16 - 1;
    const y = Math.random() * 10.5;
    snowPositions[i * 3] = baseX;
    snowPositions[i * 3 + 1] = y;
    snowPositions[i * 3 + 2] = baseZ;
    snowData.push({
      baseX,
      baseZ,
      y,
      speed: 0.35 + Math.random() * 0.65,
      driftAmp: 0.18 + Math.random() * 0.35,
      driftFreq: 0.4 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2
    });
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      map: textures.snow,
      size: 0.11,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    })
  );
  scene.add(snowPoints);

  const innerColor = new THREE.Color();
  const outerColor = new THREE.Color();
  const tmpColor = new THREE.Color();

  function applyTheme(theme) {
    currentTheme = theme;
    innerColor.set(theme.foliageInner);
    outerColor.set(theme.foliageOuter);
    for (let i = 0; i < foliageData.length; i++) {
      tmpColor.copy(innerColor).lerp(outerColor, foliageData[i].shadeFactor);
      foliageMesh.setColorAt(i, tmpColor);
    }
    foliageMesh.instanceColor.needsUpdate = true;

    primaryBaubleMat.color.setHex(theme.primaryBauble);
    accentBaubleMat.color.setHex(theme.accentBauble);

    const bulbCoreBoosted = new THREE.Color(theme.bulbCore).multiplyScalar(1.65);
    for (let i = 0; i < lightsData.length; i++) {
      lightsData[i].core.material.color.copy(bulbCoreBoosted);
      lightsData[i].halo.material.color.setHex(theme.bulbHalo);
    }

    cometCore.material.color.setHex(theme.cometCore).multiplyScalar(1.9);
    cometHalo.material.color.setHex(theme.cometHalo);
    trailTint = [...theme.trailRgb];

    starMat.color.setHex(theme.starColor);
    starMat.emissive.setHex(theme.starEmissive);
    starHalo.material.color.setHex(theme.starHalo);
    starFlare.material.color.setHex(theme.starFlare);
    starLight.color.setHex(theme.starLight);

    banner.render(currentTitle, currentTheme);
  }

  function setGreetingTitle(title) {
    currentTitle = title;
    banner.render(currentTitle, currentTheme);
  }

  let instancesSettled = false;
  let starChimeFired = false;

  function applyBaubleMatrices(mesh, list, tBuild) {
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const local = clamp((tBuild - b.revealT) / 0.1, 0, 1);
      const scale = local <= 0 ? 0 : easeOutBack(local) * b.targetScale;
      dummy.position.copy(b.pos);
      dummy.quaternion.identity();
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function update(elapsed, dt) {
    const tBuild = clamp((elapsed - CFG.introDelay) / CFG.buildDuration, 0, 1);
    const starStart = CFG.introDelay + CFG.buildDuration - 0.15;
    const tStar = clamp((elapsed - starStart) / CFG.starPopDuration, 0, 1);

    if (!instancesSettled) {
      for (let i = 0; i < foliageData.length; i++) {
        const f = foliageData[i];
        const local = clamp((tBuild - f.revealT) / 0.14, 0, 1);
        const scale = local <= 0 ? 0 : easeOutBack(local) * f.targetScale;
        dummy.position.copy(f.pos);
        dummy.quaternion.copy(f.quat);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        foliageMesh.setMatrixAt(i, dummy.matrix);
      }
      foliageMesh.instanceMatrix.needsUpdate = true;

      applyBaubleMatrices(primaryBaubleMesh, primaryData, tBuild);
      applyBaubleMatrices(accentBaubleMesh, accentData, tBuild);

      if (tBuild >= 1) instancesSettled = true;
    }

    for (let i = 0; i < lightsData.length; i++) {
      const l = lightsData[i];
      const local = clamp((tBuild - l.revealT) / 0.08, 0, 1);
      const twinkle = 0.72 + 0.28 * Math.sin(elapsed * l.speed + l.phase);
      l.core.material.opacity = local * (0.85 + 0.15 * twinkle);
      l.halo.material.opacity = local * 0.65 * twinkle;
      l.core.scale.setScalar(l.baseCore * local * (0.88 + 0.2 * twinkle));
      l.halo.scale.setScalar(l.baseHalo * local * (0.85 + 0.25 * twinkle));
    }

    const cometFade =
      tBuild >= 1
        ? clamp(1 - (elapsed - (CFG.introDelay + CFG.buildDuration)) / 0.45, 0, 1)
        : tBuild > 0
          ? 1
          : 0;

    if (cometFade > 0.001) {
      cometCore.visible = true;
      cometHalo.visible = true;
      trailPoints.visible = true;

      getHelixPoint(tBuild, tempVec, 1.09);
      cometCore.position.copy(tempVec);
      cometHalo.position.copy(tempVec);
      cometCore.material.opacity = cometFade;
      cometHalo.material.opacity = cometFade * 0.85;

      const posAttr = trailGeo.attributes.position;
      const colAttr = trailGeo.attributes.color;

      for (let i = 0; i < CFG.trailParticleCount; i++) {
        const tailT = tBuild - (i / CFG.trailParticleCount) * 0.15;
        if (tailT < 0 || tailT > 1) {
          colAttr.setXYZ(i, 0, 0, 0);
          continue;
        }
        getHelixPoint(tailT, tempVec, 1.08);
        const off = trailOffsets[i];
        posAttr.setXYZ(i, tempVec.x + off.x, tempVec.y + off.y, tempVec.z + off.z);
        const fade = (1 - i / CFG.trailParticleCount) * cometFade;
        colAttr.setXYZ(i, fade * trailTint[0], fade * trailTint[1], fade * trailTint[2]);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    } else {
      cometCore.visible = false;
      cometHalo.visible = false;
      trailPoints.visible = false;
    }

    const starScale = tStar <= 0 ? 0 : easeOutBack(tStar);
    starGroup.scale.setScalar(starScale);
    if (tStar > 0) {
      if (!starChimeFired) {
        starChimeFired = true;
        onStarReveal?.();
      }
      const pulse = 0.92 + 0.08 * Math.sin(elapsed * 2.8);
      starHalo.material.opacity = 0.62 * easeOutCubic(tStar) * pulse;
      starFlare.material.opacity = 0.72 * easeOutCubic(tStar) * pulse;
      starFlare.material.rotation += dt * 0.22;
      starLight.intensity = 2.4 * easeOutCubic(tStar) * pulse;

      // Reveal del saludo 3D curvado sobre la estrella
      const tBanner = easeOutCubic(clamp((tStar - 0.12) / 0.88, 0, 1));
      bannerMat.opacity = 0.96 * tBanner;
      bannerMesh.position.y = bannerBaseY + (tBanner - 1) * 0.18 + Math.sin(elapsed * 1.35) * 0.05;
      bannerMesh.scale.setScalar(bannerFitScale * (0.9 + 0.1 * tBanner));
    } else {
      starLight.intensity = 0;
      bannerMat.opacity = 0;
      bannerMesh.scale.setScalar(bannerFitScale * 0.9);
    }

    if (dt > 0) {
      const snowAttr = snowGeo.attributes.position;
      for (let i = 0; i < snowData.length; i++) {
        const s = snowData[i];
        s.y -= s.speed * dt;
        if (s.y < 0) s.y = 10.5;
        const x = s.baseX + Math.sin(elapsed * s.driftFreq + s.phase) * s.driftAmp;
        snowAttr.setXYZ(i, x, s.y, s.baseZ);
      }
      snowAttr.needsUpdate = true;
    }
  }

  function reset() {
    instancesSettled = false;
    starChimeFired = false;
    update(0, 0);
  }

  setViewportAspect(window.innerWidth / window.innerHeight);
  applyTheme(initialTheme);
  reset();

  return {
    update,
    reset,
    applyTheme,
    setGreetingTitle,
    setViewportAspect,
    isFinished: (elapsed) => elapsed > CFG.introDelay + CFG.buildDuration + 0.6
  };
}