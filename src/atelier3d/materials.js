// src/atelier3d/materials.js
// Procedural PBR textures, luxury architectural materials, and per-mood studio/sky environments

import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function makeTexture(canvas, { repeatX = 1, repeatY = 1, colorSpace = THREE.SRGBColorSpace } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = colorSpace;
  tex.anisotropy = 8;
  return tex;
}

// 1. Calacatta Gold Veined Marble Floor
function createMarbleTextures() {
  const size = 512;
  const { canvas: diffC, ctx: diff } = createCanvas(size, size);
  const { canvas: roughC, ctx: rough } = createCanvas(size, size);

  // Warm ivory-cream stone base
  diff.fillStyle = '#F3EDE3';
  diff.fillRect(0, 0, size, size);

  rough.fillStyle = '#2A2A2A'; // polished stone
  rough.fillRect(0, 0, size, size);

  // Subtle organic cloudy wash
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 40 + Math.random() * 140;
    const grad = diff.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(215, 200, 178, 0.16)');
    grad.addColorStop(1, 'rgba(243, 237, 227, 0)');
    diff.fillStyle = grad;
    diff.fillRect(0, 0, size, size);
  }

  // Gold & taupe diagonal marble veins
  for (let v = 0; v < 14; v++) {
    diff.beginPath();
    let vx = Math.random() * size;
    let vy = 0;
    diff.moveTo(vx, vy);
    const isGold = v % 3 === 0;
    diff.strokeStyle = isGold
      ? 'rgba(198, 161, 91, 0.28)'
      : 'rgba(148, 134, 118, 0.22)';
    diff.lineWidth = isGold ? 1.4 : 2.2;
    for (let step = 0; step < 12; step++) {
      vx += (Math.random() - 0.35) * 44;
      vy += size / 12;
      diff.lineTo(vx, vy);
    }
    diff.stroke();
  }

  // Large architectural slab tile grid (2x2 slabs per tile)
  const drawJoints = (ctx, stroke, lw) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    for (const pos of [0, size / 2]) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  };
  drawJoints(diff, 'rgba(176, 152, 118, 0.35)', 2);
  drawJoints(rough, '#888888', 2.5);

  return {
    map: makeTexture(diffC, { repeatX: 7, repeatY: 6 }),
    roughnessMap: makeTexture(roughC, { repeatX: 7, repeatY: 6, colorSpace: THREE.NoColorSpace }),
  };
}

// 2. Warm Lime Plaster Walls
function createLimePlasterTexture() {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = '#E6DCD0';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 4 + Math.random() * 24;
    const alpha = 0.02 + Math.random() * 0.04;
    ctx.fillStyle = Math.random() > 0.5
      ? `rgba(255, 250, 244, ${alpha})`
      : `rgba(155, 136, 118, ${alpha})`;
    ctx.fillRect(x, y, w, 2 + Math.random() * 6);
  }

  return makeTexture(canvas, { repeatX: 4, repeatY: 2 });
}

// 3. Carved Walnut Timber
function createWalnutTexture(fluted = false) {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = '#442819';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0
      ? 'rgba(28, 14, 7, 0.28)'
      : 'rgba(102, 63, 38, 0.2)';
    ctx.fillRect(0, y, size, 1 + Math.random() * 4);
  }

  if (fluted) {
    const flutes = 24;
    const w = size / flutes;
    for (let i = 0; i < flutes; i++) {
      const grad = ctx.createLinearGradient(i * w, 0, (i + 1) * w, 0);
      grad.addColorStop(0, 'rgba(18, 9, 4, 0.55)');
      grad.addColorStop(0.5, 'rgba(116, 74, 46, 0.18)');
      grad.addColorStop(1, 'rgba(18, 9, 4, 0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(i * w, 0, w, size);
    }
  }

  return makeTexture(canvas, { repeatX: fluted ? 4 : 2, repeatY: 2 });
}

// 4. Carved Jali Lattice Screen Alpha Map
function createJaliAlphaTexture() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // Diamond / lattice cutouts (black = transparent)
  const cells = 6;
  const step = size / cells;
  ctx.fillStyle = '#000000';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const cx = (c + 0.5) * step;
      const cy = (r + 0.5) * step;
      const rad = step * 0.31;
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad);
      ctx.lineTo(cx + rad, cy);
      ctx.lineTo(cx, cy + rad);
      ctx.lineTo(cx - rad, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  return makeTexture(canvas, { repeatX: 2, repeatY: 3, colorSpace: THREE.NoColorSpace });
}

// 5. Woven Brass Ceiling Slats Texture
function createReedCeilingTexture() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = '#6D4A2A';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(38, 22, 10, 0.45)' : 'rgba(155, 114, 65, 0.25)';
    ctx.fillRect(0, y, size, 4);
  }
  return makeTexture(canvas, { repeatX: 8, repeatY: 8 });
}

// 6. Courtyard Flagstone Paving
function createFlagstoneTexture() {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = '#4B443E';
  ctx.fillRect(0, 0, size, size);

  const cols = 6;
  const rows = 6;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 64 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 4})`;
      const offset = r % 2 === 0 ? 0 : cw * 0.45;
      ctx.fillRect((c * cw + offset) % size + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }
  return makeTexture(canvas, { repeatX: 6, repeatY: 5 });
}

// 7. Procedural Equirectangular Sky / Studio Environment Texture per Mood
export function createMoodSkyTexture(mood) {
  const width = 1024;
  const height = 512;
  const { canvas, ctx } = createCanvas(width, height);

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (mood === 'day') {
    grad.addColorStop(0.0, '#4A7EB5');
    grad.addColorStop(0.32, '#8EBBE3');
    grad.addColorStop(0.52, '#F7EFE2');
    grad.addColorStop(0.62, '#D9CFC2');
    grad.addColorStop(1.0, '#3C322C');
  } else if (mood === 'sunset') {
    grad.addColorStop(0.0, '#271E3D');
    grad.addColorStop(0.24, '#6E3B56');
    grad.addColorStop(0.42, '#D47B51');
    grad.addColorStop(0.52, '#FFE0A3');
    grad.addColorStop(0.60, '#8A4E3B');
    grad.addColorStop(1.0, '#1B1210');
  } else {
    // Gala Night
    grad.addColorStop(0.0, '#070914');
    grad.addColorStop(0.35, '#131932');
    grad.addColorStop(0.52, '#2B1F2E');
    grad.addColorStop(0.65, '#1B1416');
    grad.addColorStop(1.0, '#090708');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft horizon sun/moon glow & specular studio highlight bands for diamond fire
  if (mood === 'sunset') {
    const sunX = width * 0.52;
    const sunY = height * 0.46;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210);
    sunGrad.addColorStop(0, 'rgba(255, 246, 214, 0.98)');
    sunGrad.addColorStop(0.2, 'rgba(255, 198, 118, 0.72)');
    sunGrad.addColorStop(1, 'rgba(255, 140, 80, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);
  } else if (mood === 'day') {
    const sunX = width * 0.38;
    const sunY = height * 0.25;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 180);
    sunGrad.addColorStop(0, 'rgba(255, 255, 248, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 248, 224, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 248, 224, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Warm atelier chandelier sparkles + cool moonlight in night env map
    const moonX = width * 0.52;
    const moonY = height * 0.24;
    const moonGrad = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 130);
    moonGrad.addColorStop(0, 'rgba(220, 232, 255, 0.9)');
    moonGrad.addColorStop(1, 'rgba(140, 170, 240, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars
    ctx.fillStyle = 'rgba(255, 248, 235, 0.75)';
    for (let s = 0; s < 140; s++) {
      ctx.fillRect(Math.random() * width, Math.random() * (height * 0.46), 1.6, 1.6);
    }
  }

  // Soft studio highlight dots for diamond scintillation reflections
  const sparkleColor = mood === 'day' ? 'rgba(255,255,255,0.65)' : 'rgba(255,232,188,0.65)';
  ctx.fillStyle = sparkleColor;
  for (let i = 0; i < 18; i++) {
    const sx = (i / 18) * width + 24;
    const sy = height * (0.28 + (i % 3) * 0.08);
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + (i % 4) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Build the complete Material Library
export function createBoutiqueMaterials() {
  const marbleTex = createMarbleTextures();
  const plasterTex = createLimePlasterTexture();
  const walnutTex = createWalnutTexture(false);
  const flutedWalnutTex = createWalnutTexture(true);
  const jaliAlpha = createJaliAlphaTexture();
  const reedTex = createReedCeilingTexture();
  const flagstoneTex = createFlagstoneTexture();

  const marbleFloor = new THREE.MeshStandardMaterial({
    map: marbleTex.map,
    roughnessMap: marbleTex.roughnessMap,
    roughness: 0.26,
    metalness: 0.06,
  });

  const limePlaster = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  const walnut = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.56,
    metalness: 0.04,
  });

  const flutedWalnut = new THREE.MeshStandardMaterial({
    map: flutedWalnutTex,
    roughness: 0.52,
    metalness: 0.06,
  });

  // Note from ideas/docs/how-we-made-it.md: Velvet must NOT use a roughness map
  const burgundyVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x5d0a24,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.9,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xc96c84),
  });

  const champagneVelvet = new THREE.MeshPhysicalMaterial({
    color: 0xdfd3c3,
    roughness: 0.8,
    metalness: 0.0,
    sheen: 0.85,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xfff5e6),
  });

  const oliveVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x5c5b3b,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.8,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x9b9968),
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xc8a258,
    metalness: 0.9,
    roughness: 0.24,
  });

  const darkBronze = new THREE.MeshStandardMaterial({
    color: 0x2b2019,
    metalness: 0.72,
    roughness: 0.36,
  });

  const jaliScreen = new THREE.MeshStandardMaterial({
    map: walnutTex,
    alphaMap: jaliAlpha,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.6,
  });

  const reedCeiling = new THREE.MeshStandardMaterial({
    map: reedTex,
    roughness: 0.84,
  });

  const flagstone = new THREE.MeshStandardMaterial({
    map: flagstoneTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const vitrineGlass = new THREE.MeshPhysicalMaterial({
    color: 0xf6fbff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    metalness: 0.08,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  const architecturalGlass = new THREE.MeshPhysicalMaterial({
    color: 0xeef5fa,
    transparent: true,
    opacity: 0.18,
    roughness: 0.06,
    metalness: 0.1,
    reflectivity: 0.9,
    depthWrite: false,
  });

  const warmGlow = new THREE.MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: new THREE.Color(0xffc878),
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });

  const roseGold = new THREE.MeshStandardMaterial({
    color: 0xdfb297,
    metalness: 0.94,
    roughness: 0.16,
  });

  const yellowGold = new THREE.MeshStandardMaterial({
    color: 0xe8c474,
    metalness: 0.94,
    roughness: 0.16,
  });

  const whiteGold = new THREE.MeshStandardMaterial({
    color: 0xe7eaef,
    metalness: 0.96,
    roughness: 0.12,
  });

  // High-dispersion diamond material
  const diamond = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.05,
    roughness: 0.02,
    ior: 2.417,
    reflectivity: 1.0,
    iridescence: 0.85,
    iridescenceIOR: 1.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.8,
    flatShading: true,
  });

  return {
    marbleFloor,
    limePlaster,
    walnut,
    flutedWalnut,
    burgundyVelvet,
    champagneVelvet,
    oliveVelvet,
    brass,
    darkBronze,
    jaliScreen,
    reedCeiling,
    flagstone,
    vitrineGlass,
    architecturalGlass,
    warmGlow,
    roseGold,
    yellowGold,
    whiteGold,
    diamond,
    textures: {
      marbleTex,
      plasterTex,
      walnutTex,
      flutedWalnutTex,
      jaliAlpha,
      reedTex,
      flagstoneTex,
    },
  };
}
