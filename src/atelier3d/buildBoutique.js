// src/atelier3d/buildBoutique.js
// Constructs the Carats by Grace 3D flagship diamond atelier in architectural layers:
// - Exterior boulevard, stone facade, carved "CARATS BY GRACE" sign, entrance doors
// - Marble floor & rotunda medallion, lime plaster walls, walnut beams & reed ceiling (toggleable for Floor Plan)
// - 1-of-1 Vault arched niches & carved jali lattice screens
// - Rear courtyard glass wall & animated reflecting pool
// - IGI Gemology ribbed walnut bar, brass stools, velvet banquette lounge
// - 20 interactive glass vitrines pairing gleaming 3D faceted diamond sculptures
//   with illuminated brass-framed studio product photography & engraved brass nameplates

import * as THREE from 'three';
import { createJewellerySculpture, createShapedDiamondMesh } from './diamondGeometry';

function createSignCanvasTexture(title, subtitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2A0814';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Brass border
  ctx.strokeStyle = '#D4B26F';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF6F1';
  ctx.font = '500 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, canvas.width / 2, 132);

  ctx.fillStyle = '#E0C88F';
  ctx.font = '500 24px "Jost", sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(showcase) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18110E';
  ctx.fillRect(0, 0, 512, 176);
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 156);

  const badge = showcase.status === 'exclusive' ? '1-OF-1 EXCLUSIVE' : 'IGI CERTIFIED';
  ctx.fillStyle = '#E0C88F';
  ctx.font = '600 18px "Jost", sans-serif';
  ctx.fillText(badge, 28, 44);

  ctx.fillStyle = '#FAF6F1';
  ctx.font = '500 28px "Cormorant Garamond", Georgia, serif';
  const shortTitle =
    showcase.product.name.length > 30
      ? showcase.product.name.slice(0, 28) + '…'
      : showcase.product.name;
  ctx.fillText(shortTitle, 28, 94);

  ctx.fillStyle = '#C6A15B';
  ctx.font = '400 20px "Jost", sans-serif';
  const metalText = showcase.product.metal || '18KT Gold';
  const angleCount = showcase.product.images?.length || 1;
  const subLabel = angleCount > 1 ? `${metalText}  ·  ${angleCount} angles` : metalText;
  ctx.fillText(subLabel, 28, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Renders a razor-sharp, centered studio product photo onto a clean warm-ivory
 * gallery card with a delicate gold inner hairline (no jagged alpha cutouts).
 */
function loadFramedProductTexture(imageUrl, fallbackTitle, onReady) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Soft ivory-white museum backing
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#E6DCD0';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 484);

  ctx.fillStyle = '#8F7A52';
  ctx.textAlign = 'center';
  ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(fallbackTitle.slice(0, 26), 256, 262);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if (imageUrl && typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Pure luminous white mat keeps diamonds bright and gold true-to-tone
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 512, 512);

      // Fit full product cleanly with balanced breathing margin
      const pad = 28;
      const maxDim = 512 - pad * 2;
      const scale = Math.min(maxDim / img.width, maxDim / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (512 - dw) / 2, (512 - dh) / 2, dw, dh);

      // Subtle inner museum hairline
      ctx.strokeStyle = 'rgba(198, 161, 91, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(12, 12, 488, 488);

      tex.needsUpdate = true;
      onReady?.(tex);
    };
    img.src = imageUrl;
  }

  return tex;
}

function createArtworkTexture(imageUrl, fallbackTitle, textureLoader, onReady) {
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = 512;
  fallbackCanvas.height = 640;
  const ctx = fallbackCanvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, '#3D0617');
  grad.addColorStop(1, '#17120F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 592);
  ctx.fillStyle = '#FAF6F1';
  ctx.textAlign = 'center';
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(fallbackTitle, 256, 320);

  const tex = new THREE.CanvasTexture(fallbackCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (imageUrl) {
    textureLoader.load(
      imageUrl,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        onReady(loaded);
      },
      undefined,
      () => {}
    );
  }
  return tex;
}

function createPottedOliveTree(mats) {
  const tree = new THREE.Group();

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.58, 20), mats.brass);
  pot.position.y = 0.29;
  pot.castShadow = true;
  pot.receiveShadow = true;
  tree.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.95 })
  );
  soil.position.y = 0.56;
  tree.add(soil);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4635, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.35, 10), trunkMat);
  trunk.position.y = 1.22;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x566844, roughness: 0.75 });
  const leafClusters = [
    [0, 2.05, 0, 0.56],
    [-0.36, 1.85, 0.22, 0.42],
    [0.36, 1.9, -0.2, 0.44],
    [0.14, 2.35, 0.24, 0.38],
    [-0.2, 2.25, -0.24, 0.38],
  ];
  for (const [lx, ly, lz, r] of leafClusters) {
    const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
    foliage.position.set(lx, ly, lz);
    foliage.scale.set(1.15, 0.85, 1.15);
    foliage.castShadow = true;
    tree.add(foliage);
  }

  return tree;
}

function createWovenPendantLamp(mats) {
  const lamp = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 8), mats.darkBronze);
  cord.position.y = 0.48;
  lamp.add(cord);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xb98a4c,
    roughness: 0.68,
    metalness: 0.15,
    wireframe: false,
  });
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), shadeMat);
  shade.scale.set(1.1, 0.82, 1.1);
  lamp.add(shade);

  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 24), mats.brass);
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = -0.18;
  lamp.add(brassRim);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), mats.warmGlow);
  bulb.position.y = -0.04;
  lamp.add(bulb);

  return lamp;
}

export function buildDiamondBoutique(scene, mats, showcases) {
  const textureLoader = new THREE.TextureLoader();
  const root = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  const interactiveObjects = [];
  const animatedJewellery = [];
  const vitrineRecords = new Map();
  const moodLights = [];

  // -------------------------------------------------------------------------
  // 1. FLOOR, EXTERIOR BOULEVARD & COURTYARD REFLECTING POOL
  // -------------------------------------------------------------------------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), mats.travertineFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Central Rotunda Brass Medallion Ring
  const medallionInner = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.28, 64),
    mats.brass
  );
  medallionInner.rotation.x = -Math.PI / 2;
  medallionInner.position.set(0, 0.008, 0.7);
  root.add(medallionInner);

  const medallionOuter = new THREE.Mesh(
    new THREE.RingGeometry(3.55, 3.63, 64),
    mats.brass
  );
  medallionOuter.rotation.x = -Math.PI / 2;
  medallionOuter.position.set(0, 0.008, 0.7);
  root.add(medallionOuter);

  // Front Exterior Entrance Boulevard (Z: +10..+24)
  const boulevard = new THREE.Mesh(
    new THREE.PlaneGeometry(38, 16),
    mats.exteriorStone
  );
  boulevard.rotation.x = -Math.PI / 2;
  boulevard.position.set(0, -0.02, 18);
  boulevard.receiveShadow = true;
  root.add(boulevard);

  // Rear Courtyard Terrace & Reflecting Pool (Z: -10..-20)
  const terrace = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 12),
    mats.exteriorStone
  );
  terrace.rotation.x = -Math.PI / 2;
  terrace.position.set(0, -0.02, -16);
  terrace.receiveShadow = true;
  root.add(terrace);

  const poolBasin = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.14, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x1e2c2e, roughness: 0.5 })
  );
  poolBasin.position.set(0, 0.0, -14.2);
  root.add(poolBasin);

  const poolWater = new THREE.Mesh(
    new THREE.PlaneGeometry(15.6, 4.8),
    mats.water
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(0, 0.055, -14.2);
  root.add(poolWater);

  // -------------------------------------------------------------------------
  // 2. ARCHITECTURAL WALLS, FRONT FACADE & GLASS COURTYARD
  // -------------------------------------------------------------------------
  const wallH = 4.4;

  // Left Wall (X = -13)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, wallH, 20), mats.plasterWall);
  leftWall.position.set(-13, wallH / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // Right Wall (X = +13)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, wallH, 20), mats.plasterWall);
  rightWall.position.set(13, wallH / 2, 0);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Front Wall split with open 4.4m Entrance Portal (X: -2.2..+2.2)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(10.8, wallH, 0.42), mats.plasterWall);
  frontLeft.position.set(-7.6, wallH / 2, 10);
  frontLeft.castShadow = true;
  frontLeft.receiveShadow = true;
  root.add(frontLeft);

  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(10.8, wallH, 0.42), mats.plasterWall);
  frontRight.position.set(7.6, wallH / 2, 10);
  frontRight.castShadow = true;
  frontRight.receiveShadow = true;
  root.add(frontRight);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.0, 0.46), mats.plasterWall);
  lintel.position.set(0, 3.9, 10);
  root.add(lintel);

  // Carved Brass Entrance Arch & Open Glass Doors
  for (const side of [-2.22, 2.22]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.45, 0.56), mats.brass);
    jamb.position.set(side, 1.725, 10);
    root.add(jamb);
  }
  const topArch = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.16, 0.56), mats.brass);
  topArch.position.set(0, 3.45, 10);
  root.add(topArch);

  for (const dir of [-1, 1]) {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(dir * 2.1, 0, 9.8);
    doorPivot.rotation.y = dir * 1.15;
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.3, 0.04), mats.windowGlass);
    doorGlass.position.set(-dir * 0.7, 1.65, 0);
    doorPivot.add(doorGlass);
    const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 10), mats.brass);
    doorHandle.position.set(-dir * 1.24, 1.32, 0.06);
    doorPivot.add(doorHandle);
    root.add(doorPivot);
  }

  // Facade Signboard "CARATS BY GRACE"
  const signTex = createSignCanvasTexture('CARATS BY GRACE', 'DIAMOND ATELIER  ·  LUCKNOW');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.28,
    metalness: 0.35,
    emissive: new THREE.Color(0x2a0814),
    emissiveIntensity: 0.35,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.3, 0.18), signMat);
  signBoard.position.set(0, 4.95, 10.22);
  root.add(signBoard);

  // Exterior Potted Olive Trees flanking the portal
  for (const tx of [-3.6, 3.6]) {
    const tree = createPottedOliveTree(mats);
    tree.position.set(tx, 0, 11.4);
    root.add(tree);
  }

  // Rear Courtyard Window Wall (Z = -10)
  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(25.6, 3.9), mats.windowGlass);
  rearGlass.position.set(0, 2.05, -9.98);
  root.add(rearGlass);

  // Brass Mullions across the rear glass wall
  for (let mx = -12; mx <= 12; mx += 4) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallH, 0.22), mats.darkBronze);
    mullion.position.set(mx, wallH / 2, -10);
    root.add(mullion);
  }
  const rearHeader = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.45, 0.35), mats.darkBronze);
  rearHeader.position.set(0, 4.18, -10);
  root.add(rearHeader);

  // -------------------------------------------------------------------------
  // 3. CEILING, WALNUT BEAMS & CHANDELIER (Hidden in Floor Plan Cutaway)
  // -------------------------------------------------------------------------
  const ceilingSlab = new THREE.Mesh(
    new THREE.PlaneGeometry(26.4, 20.4),
    new THREE.MeshStandardMaterial({ color: 0xe6dac9, roughness: 0.88 })
  );
  ceilingSlab.rotation.x = Math.PI / 2;
  ceilingSlab.position.y = wallH;
  ceilingGroup.add(ceilingSlab);

  for (let bx = -10; bx <= 10; bx += 5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 20), mats.flutedWalnut);
    beam.position.set(bx, wallH - 0.12, 0);
    ceilingGroup.add(beam);
  }

  // Grand Brass Ring Chandelier over Rotunda
  const chandGroup = new THREE.Group();
  chandGroup.position.set(0, 3.35, 0.7);
  for (const [rad, yOff] of [
    [1.95, 0.26],
    [1.45, 0],
    [0.95, -0.26],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.032, 12, 48), mats.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yOff;
    chandGroup.add(ring);

    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(rad - 0.03, 0.015, 8, 48), mats.warmGlow);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = yOff - 0.02;
    chandGroup.add(glowRing);
  }
  ceilingGroup.add(chandGroup);

  for (const [px, pz] of [
    [-8.5, 0.8],
    [8.5, 0.8],
    [-3.2, -6.2],
    [3.2, -6.2],
    [8.4, 7.6],
  ]) {
    const pendant = createWovenPendantLamp(mats);
    pendant.position.set(px, 3.25, pz);
    ceilingGroup.add(pendant);
  }
  root.add(ceilingGroup);

  // -------------------------------------------------------------------------
  // 4. CENTRAL ROTUNDA DIAMOND SCULPTURE PLINTH
  // -------------------------------------------------------------------------
  const centerPlinth = new THREE.Group();
  centerPlinth.position.set(0, 0, 0.7);
  const plinthBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 1.05, 32), mats.flutedWalnut);
  plinthBase.position.y = 0.525;
  plinthBase.castShadow = true;
  plinthBase.receiveShadow = true;
  centerPlinth.add(plinthBase);

  const plinthTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.06, 32), mats.brass);
  plinthTrim.position.y = 1.06;
  centerPlinth.add(plinthTrim);

  const heroGiantDiamond = createShapedDiamondMesh('Round Brilliant', 2.8, mats.diamond);
  heroGiantDiamond.position.y = 1.52;
  centerPlinth.add(heroGiantDiamond);
  animatedJewellery.push({ mesh: heroGiantDiamond, baseY: 1.52, speed: 0.45, sparkles: [] });

  const rotundaGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.85, 24), mats.vitrineGlass);
  rotundaGlass.position.y = 1.5;
  centerPlinth.add(rotundaGlass);
  root.add(centerPlinth);

  // -------------------------------------------------------------------------
  // 5. 1-OF-1 EXCLUSIVE VAULT ARCHED NICHES (Left Wall X = -12.7)
  // -------------------------------------------------------------------------
  const vaultBackPanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 12.6), mats.burgundyVelvet);
  vaultBackPanel.position.set(-12.74, 1.9, 0.5);
  root.add(vaultBackPanel);

  const leftGalleryArt = [
    '/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg',
    '/assets/products/cg-new-emerald-diamond-bracelet-1.jpeg',
    '/assets/products/cg-new-dome-pave-bangle-1.jpeg',
  ];
  for (let i = 0; i < 3; i++) {
    const nz = -3.0 + i * 3.5;
    const archFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 1.8), mats.brass);
    archFrame.position.set(-12.66, 1.85, nz);
    root.add(archFrame);

    const artMat = new THREE.MeshStandardMaterial({ roughness: 0.4 });
    artMat.map = createArtworkTexture(leftGalleryArt[i], '1-OF-1 ARCHIVE', textureLoader, (loaded) => {
      artMat.map = loaded;
      artMat.needsUpdate = true;
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 2.18), artMat);
    artMesh.rotation.y = Math.PI / 2;
    artMesh.position.set(-12.52, 1.85, nz);
    root.add(artMesh);

    const nicheLight = new THREE.PointLight(0xffcf88, 1.6, 5.5, 1.6);
    nicheLight.position.set(-11.8, 2.9, nz);
    root.add(nicheLight);
    moodLights.push({ light: nicheLight, base: 1.6 });
  }

  // Right Wall Editorial Portrait Frames (X = +12.7)
  const rightGalleryArt = [
    '/assets/products/cg-new-screw-motif-bangle-1.jpeg',
    '/assets/products/cg-new-quad-link-bangle-1.jpeg',
    '/assets/products/cg-new-pear-floral-studs-1.jpeg',
  ];
  for (let i = 0; i < 3; i++) {
    const nz = -3.0 + i * 3.5;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.65), mats.brass);
    frame.position.set(12.72, 1.95, nz);
    root.add(frame);

    const artMat = new THREE.MeshStandardMaterial({ roughness: 0.42 });
    artMat.map = createArtworkTexture(rightGalleryArt[i], 'ATELIER GALLERY', textureLoader, (loaded) => {
      artMat.map = loaded;
      artMat.needsUpdate = true;
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.0), artMat);
    artMesh.rotation.y = -Math.PI / 2;
    artMesh.position.set(12.6, 1.95, nz);
    root.add(artMesh);
  }

  // -------------------------------------------------------------------------
  // 6. IGI GEMOLOGY & BESPOKE BAR (Front-Right X: +6..+11.2, Z: +8.2)
  // -------------------------------------------------------------------------
  const barGroup = new THREE.Group();
  const barCounter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.04, 0.95), mats.flutedWalnut);
  barCounter.position.set(8.6, 0.52, 8.2);
  barCounter.castShadow = true;
  barCounter.receiveShadow = true;
  barGroup.add(barCounter);

  const barTop = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.08, 1.12), mats.brass);
  barTop.position.set(8.6, 1.06, 8.2);
  barGroup.add(barTop);

  for (const sx of [6.9, 8.6, 10.3]) {
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.68, 10), mats.brass);
    stoolLeg.position.set(sx, 0.34, 7.2);
    barGroup.add(stoolLeg);
    const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.1, 20), mats.burgundyVelvet);
    stoolSeat.position.set(sx, 0.72, 7.2);
    barGroup.add(stoolSeat);
  }

  const igiSignTex = createSignCanvasTexture('IGI GEMOLOGY BAR', 'PRIVATE LOUPE CONSULTATION');
  const igiSignMat = new THREE.MeshStandardMaterial({
    map: igiSignTex,
    roughness: 0.35,
    emissive: new THREE.Color(0x2a0814),
    emissiveIntensity: 0.28,
  });
  const igiWallSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.15), igiSignMat);
  igiWallSign.rotation.y = Math.PI;
  igiWallSign.position.set(8.6, 2.35, 9.76);
  barGroup.add(igiWallSign);
  root.add(barGroup);

  const banquette = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.48, 1.15), mats.burgundyVelvet);
  banquette.position.set(-8.6, 0.24, 8.7);
  banquette.castShadow = true;
  root.add(banquette);
  const banquetteBack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.95, 0.24), mats.burgundyVelvet);
  banquetteBack.position.set(-8.6, 0.65, 9.2);
  root.add(banquetteBack);

  // -------------------------------------------------------------------------
  // 7. COURTYARD OLIVE TREES OUTSIDE GLASS WALL
  // -------------------------------------------------------------------------
  for (const [tx, tz] of [
    [-8.5, -17.2],
    [8.5, -17.2],
    [-11.2, -12.8],
    [11.2, -12.8],
  ]) {
    const tree = createPottedOliveTree(mats);
    tree.position.set(tx, 0, tz);
    root.add(tree);
  }

  // -------------------------------------------------------------------------
  // 8. 20 INTERACTIVE VITRINES:
  //    - Gleaming 3D faceted diamond sculpture rotating inside crystal hood
  //    - Illuminated brass-framed studio product photo mounted cleanly on front
  //    - Engraved brass nameplate underneath
  // -------------------------------------------------------------------------
  showcases.forEach((showcase) => {
    const [vx, vy, vz] = showcase.position;
    const vitrineGroup = new THREE.Group();
    vitrineGroup.position.set(vx, vy, vz);
    vitrineGroup.rotation.y = showcase.facingAngle || 0;

    // Pedestal Base (Fluted Walnut + Brass Collar)
    const pedWidth = showcase.displayType === 'necklace' ? 0.66 : 0.56;
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(pedWidth, 1.0, pedWidth),
      showcase.zoneId === 'exclusive-vault' ? mats.burgundyVelvet : mats.flutedWalnut
    );
    ped.position.y = 0.5;
    ped.castShadow = true;
    ped.receiveShadow = true;
    vitrineGroup.add(ped);

    const brassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(pedWidth + 0.04, 0.05, pedWidth + 0.04),
      mats.brass
    );
    brassTrim.position.y = 1.01;
    vitrineGroup.add(brassTrim);

    // Velvet interior presentation deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(pedWidth - 0.06, 0.03, pedWidth - 0.06),
      showcase.zoneId === 'bridal-salon' ? mats.champagneVelvet : mats.burgundyVelvet
    );
    deck.position.y = 1.04;
    vitrineGroup.add(deck);

    // Gleaming 3D Faceted Diamond Jewellery Sculpture under crystal glass
    const { group: pieceGroup, sparkles } = createJewellerySculpture(showcase, mats);
    pieceGroup.position.y = 1.055;
    vitrineGroup.add(pieceGroup);
    animatedJewellery.push({
      mesh: pieceGroup,
      baseY: 1.055,
      speed: 0.38 + (showcase.index % 4) * 0.08,
      sparkles,
    });

    // Crystal Glass Display Hood
    const hoodSize = pedWidth - 0.05;
    const hoodH = 0.5;
    const glassHood = new THREE.Mesh(
      new THREE.BoxGeometry(hoodSize, hoodH, hoodSize),
      mats.vitrineGlass
    );
    glassHood.position.y = 1.04 + hoodH / 2;
    vitrineGroup.add(glassHood);

    // Brass corner micro-posts on glass hood
    const cornerOffset = hoodSize / 2;
    for (const cx of [-cornerOffset, cornerOffset]) {
      for (const cz of [-cornerOffset, cornerOffset]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, hoodH, 6),
          mats.brass
        );
        post.position.set(cx, 1.04 + hoodH / 2, cz);
        vitrineGroup.add(post);
      }
    }

    // Illuminated Brass-Beveled Studio Product Photo Frame on Front of Pedestal
    const photoSize = pedWidth - 0.14;
    const frameDepth = 0.024;
    const photoFrame = new THREE.Mesh(
      new THREE.BoxGeometry(photoSize + 0.038, photoSize + 0.038, frameDepth),
      mats.brass
    );
    photoFrame.position.set(0, 0.67, pedWidth / 2 + 0.014);
    vitrineGroup.add(photoFrame);

    const photoTex = loadFramedProductTexture(
      showcase.product?.images?.[0],
      showcase.product?.name || 'Carats by Grace'
    );
    const photoMat = new THREE.MeshBasicMaterial({ map: photoTex });
    const photoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(photoSize, photoSize),
      photoMat
    );
    photoPlane.position.set(0, 0.67, pedWidth / 2 + 0.014 + frameDepth / 2 + 0.003);
    vitrineGroup.add(photoPlane);

    // Engraved Brass & Charcoal Nameplate beneath the framed photo
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: createPlaqueTexture(showcase),
      roughness: 0.3,
      metalness: 0.25,
    });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(photoSize + 0.038, 0.155), plaqueMat);
    plaque.position.set(0, 0.33, pedWidth / 2 + 0.016);
    vitrineGroup.add(plaque);

    // Floor Highlight Halo Ring (glows when hovered/selected)
    const haloColor =
      showcase.status === 'exclusive'
        ? 0xe0c88f
        : showcase.status === 'reserved'
          ? 0xc96c84
          : 0x9bd6c8;
    const haloMat = new THREE.MeshBasicMaterial({
      color: haloColor,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 32), haloMat);
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = 0.012;
    vitrineGroup.add(haloRing);

    // Generous raycast hit box
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(pedWidth + 0.18, 1.65, pedWidth + 0.18),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.825;
    hitBox.userData = { slotId: showcase.slotId, showcase };
    vitrineGroup.add(hitBox);
    interactiveObjects.push(hitBox);

    vitrineRecords.set(showcase.slotId, {
      group: vitrineGroup,
      haloMat,
      pieceGroup,
    });

    root.add(vitrineGroup);
  });

  // -------------------------------------------------------------------------
  // 9. AMBIENT INTERIOR FILL POINT LIGHTS
  // -------------------------------------------------------------------------
  const poolPositions = [
    [0, 3.2, 0.7, 2.8, 11],
    [-8.5, 3.1, 0.8, 2.0, 10],
    [8.5, 3.1, 0.8, 2.0, 10],
    [0, 3.1, -6.2, 2.2, 11],
    [8.4, 3.0, 7.2, 2.2, 10],
  ];
  for (const [lx, ly, lz, intensity, dist] of poolPositions) {
    const pLight = new THREE.PointLight(0xffdfb0, intensity, dist, 1.4);
    pLight.position.set(lx, ly, lz);
    root.add(pLight);
    moodLights.push({ light: pLight, base: intensity });
  }

  scene.add(root);

  return {
    root,
    ceilingGroup,
    interactiveObjects,
    animatedJewellery,
    vitrineRecords,
    moodLights,
    poolWater,
  };
}
