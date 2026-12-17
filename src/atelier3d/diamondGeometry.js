// src/atelier3d/diamondGeometry.js
// Faceted 3D diamond geometries (Brilliant, Marquise, Oval, Pear, Princess)
// and bespoke jewellery mounts (rings, necklaces, earrings, bracelets, pendants)

import * as THREE from 'three';

let sparkleSpriteTex = null;

function getSparkleTexture() {
  if (sparkleSpriteTex) return sparkleSpriteTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const half = size / 2;
  // Soft radial core
  const rad = ctx.createRadialGradient(half, half, 0, half, half, half);
  rad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  rad.addColorStop(0.18, 'rgba(255, 246, 224, 0.85)');
  rad.addColorStop(0.5, 'rgba(224, 200, 143, 0.25)');
  rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // 4-point star flare
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.moveTo(half, 6);
  ctx.quadraticCurveTo(half + 4, half - 4, size - 6, half);
  ctx.quadraticCurveTo(half + 4, half + 4, half, size - 6);
  ctx.quadraticCurveTo(half - 4, half + 4, 6, half);
  ctx.quadraticCurveTo(half - 4, half - 4, half, 6);
  ctx.fill();

  sparkleSpriteTex = new THREE.CanvasTexture(canvas);
  sparkleSpriteTex.colorSpace = THREE.SRGBColorSpace;
  return sparkleSpriteTex;
}

/**
 * Creates a faceted brilliant-cut diamond BufferGeometry.
 * Proportions: flat table, angled crown facets, sharp pavilion point.
 */
export function createBrilliantDiamondGeometry(radius = 0.08, segments = 12) {
  const tableR = radius * 0.56;
  const crownH = radius * 0.28;
  const pavilionH = radius * 0.88;

  const positions = [];
  const pushTri = (a, b, c) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const tableCenter = [0, crownH, 0];
  const culet = [0, -pavilionH, 0];

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;

    const t0 = [Math.cos(a0) * tableR, crownH, Math.sin(a0) * tableR];
    const t1 = [Math.cos(a1) * tableR, crownH, Math.sin(a1) * tableR];
    const g0 = [Math.cos(a0) * radius, 0, Math.sin(a0) * radius];
    const g1 = [Math.cos(a1) * radius, 0, Math.sin(a1) * radius];

    // Table facet
    pushTri(tableCenter, t1, t0);
    // Crown bevel
    pushTri(t0, t1, g1);
    pushTri(t0, g1, g0);
    // Pavilion facet
    pushTri(g0, g1, culet);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Scales a brilliant geometry into Marquise, Oval, Pear, or Princess silhouettes
 */
export function createShapedDiamondMesh(shapeName = 'Round Brilliant', scale = 1, material) {
  const lower = (shapeName || '').toLowerCase();
  let geom;
  if (lower.includes('princess') || lower.includes('emerald')) {
    geom = createBrilliantDiamondGeometry(0.08 * scale, 4);
  } else {
    geom = createBrilliantDiamondGeometry(0.08 * scale, 12);
  }

  const mesh = new THREE.Mesh(geom, material);
  if (lower.includes('marquise')) {
    mesh.scale.set(0.75, 1.0, 1.55);
  } else if (lower.includes('oval')) {
    mesh.scale.set(0.84, 1.0, 1.32);
  } else if (lower.includes('pear')) {
    mesh.scale.set(0.82, 1.0, 1.38);
  } else if (lower.includes('princess')) {
    mesh.rotation.y = Math.PI / 4;
  }
  return mesh;
}

export function pickMetalMaterial(metalString, mats) {
  const m = (metalString || '').toLowerCase();
  if (m.includes('rose')) return mats.roseGold;
  if (m.includes('white') || m.includes('platinum')) return mats.whiteGold;
  return mats.yellowGold;
}

export function createSparkleSprite(scale = 0.22) {
  const spriteMat = new THREE.SpriteMaterial({
    map: getSparkleTexture(),
    color: 0xfff8e6,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

/**
 * Builds a complete 3D jewellery piece sculpture for display inside a glass vitrine
 * Returns { group, sparkleTarget }
 */
export function createJewellerySculpture(showcase, mats) {
  const { product, displayType } = showcase;
  const metalMat = pickMetalMaterial(product.metal, mats);
  const group = new THREE.Group();
  const sparkles = [];

  if (displayType === 'ring') {
    // Velvet ring cone / cushion
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.085, 0.14, 24),
      mats.burgundyVelvet
    );
    cone.position.y = 0.07;
    group.add(cone);

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.18, 0);
    ringGroup.rotation.x = Math.PI * 0.18;

    // 18K Gold Band
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 16, 48), metalMat);
    ringGroup.add(band);

    // Gallery prongs & centre diamond
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.025, 0.045, 8), metalMat);
    crownBase.position.set(0, 0.125, 0);
    ringGroup.add(crownBase);

    const centreDiamond = createShapedDiamondMesh(product.diamondShape, 1.15, mats.diamond);
    centreDiamond.position.set(0, 0.165, 0);
    ringGroup.add(centreDiamond);

    // Subtle pavé side stones
    for (const dir of [-1, 1]) {
      for (let s = 1; s <= 3; s++) {
        const pavé = createShapedDiamondMesh('round', 0.24, mats.diamond);
        const angle = dir * s * 0.22;
        pavé.position.set(Math.sin(angle) * 0.125, Math.cos(angle) * 0.125, 0);
        pavé.rotation.z = -angle;
        ringGroup.add(pavé);
      }
    }

    const sp = createSparkleSprite(0.24);
    sp.position.set(0.03, 0.21, 0.03);
    ringGroup.add(sp);
    sparkles.push(sp);

    group.add(ringGroup);
  } else if (displayType === 'necklace') {
    // Sculpted velvet bust
    const bustStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.11, 0.28, 24),
      mats.champagneVelvet
    );
    bustStand.position.y = 0.14;
    group.add(bustStand);

    const collarBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.08, 0.09, 24),
      mats.champagneVelvet
    );
    collarBase.position.y = 0.24;
    collarBase.scale.set(1.15, 1, 0.85);
    group.add(collarBase);

    // Graduated Rivière Diamond Collar
    const stones = 15;
    for (let i = 0; i < stones; i++) {
      const t = (i / (stones - 1)) * 2 - 1; // -1 to 1
      const angle = t * Math.PI * 0.62;
      const x = Math.sin(angle) * 0.135;
      const z = Math.cos(angle) * 0.105;
      const y = 0.255 - Math.cos(angle) * 0.045;
      const size = 0.55 - Math.abs(t) * 0.26;

      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * size, 0.02 * size, 0.012, 8), metalMat);
      bezel.position.set(x, y, z);
      group.add(bezel);

      const d = createShapedDiamondMesh(product.diamondShape, size * 0.65, mats.diamond);
      d.position.set(x, y + 0.012, z);
      d.rotation.x = 0.5;
      d.rotation.y = angle;
      group.add(d);
    }

    // Center drop diamond
    const dropD = createShapedDiamondMesh(product.diamondShape, 0.85, mats.diamond);
    dropD.position.set(0, 0.19, 0.125);
    dropD.rotation.x = Math.PI * 0.42;
    group.add(dropD);

    const sp = createSparkleSprite(0.26);
    sp.position.set(0.02, 0.21, 0.16);
    group.add(sp);
    sparkles.push(sp);
  } else if (displayType === 'earrings') {
    // T-bar brass & velvet earring stand
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 24), mats.brass);
    base.position.y = 0.015;
    group.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 12), mats.brass);
    stem.position.y = 0.18;
    group.add(stem);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 12), mats.brass);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.34;
    group.add(bar);

    for (const side of [-0.075, 0.075]) {
      const stud = createShapedDiamondMesh('round', 0.45, mats.diamond);
      stud.position.set(side, 0.31, 0.02);
      stud.rotation.x = Math.PI / 2;
      group.add(stud);

      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), metalMat);
      link.position.set(side, 0.27, 0.02);
      group.add(link);

      const drop = createShapedDiamondMesh(product.diamondShape, 0.85, mats.diamond);
      drop.position.set(side, 0.21, 0.025);
      drop.rotation.x = Math.PI * 0.45;
      group.add(drop);

      const sp = createSparkleSprite(0.2);
      sp.position.set(side, 0.22, 0.05);
      group.add(sp);
      sparkles.push(sp);
    }
  } else if (displayType === 'bracelet') {
    // Horizontal velvet roll cushion for tennis bracelet
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.24, 24),
      mats.burgundyVelvet
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.1;
    group.add(roll);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.12), mats.brass);
    foot.position.y = 0.02;
    group.add(foot);

    // Tennis diamond band wrapped around the roll
    const goldLoop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.01, 12, 40), metalMat);
    goldLoop.rotation.y = Math.PI / 2;
    goldLoop.position.y = 0.1;
    group.add(goldLoop);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = createShapedDiamondMesh(product.diamondShape, 0.42, mats.diamond);
      d.position.set(0, 0.1 + Math.sin(a) * 0.095, Math.cos(a) * 0.095);
      d.rotation.x = -a + Math.PI / 2;
      group.add(d);
    }

    const sp = createSparkleSprite(0.22);
    sp.position.set(0.02, 0.21, 0.02);
    group.add(sp);
    sparkles.push(sp);
  } else {
    // Pendant display
    const easel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.03), mats.burgundyVelvet);
    easel.position.set(0, 0.14, -0.02);
    easel.rotation.x = -0.25;
    group.add(easel);

    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.005, 8, 32, Math.PI), metalMat);
    chain.position.set(0, 0.2, 0.01);
    chain.rotation.z = Math.PI;
    chain.rotation.x = -0.25;
    group.add(chain);

    const pendantGem = createShapedDiamondMesh(product.diamondShape, 0.95, mats.diamond);
    pendantGem.position.set(0, 0.125, 0.035);
    pendantGem.rotation.x = Math.PI * 0.35;
    group.add(pendantGem);

    const sp = createSparkleSprite(0.22);
    sp.position.set(0.02, 0.14, 0.06);
    group.add(sp);
    sparkles.push(sp);
  }

  return { group, sparkles };
}
