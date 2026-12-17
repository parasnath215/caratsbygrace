// src/atelier3d/buildBoutique.js
// Constructs the Carats by Grace 3D flagship diamond atelier in architectural layers:
// - Exterior boulevard, stone facade, carved "CARATS BY GRACE" sign, entrance doors
// - Marble floor & rotunda medallion, lime plaster walls, walnut beams & reed ceiling (toggleable for Floor Plan)
// - 1-of-1 Vault arched niches & carved jali lattice screens
// - Rear courtyard glass wall & animated reflecting pool
// - IGI Gemology ribbed walnut bar, brass stools, velvet banquette lounge
// - 20 interactive glass vitrines holding 3D faceted diamond pieces from the real catalog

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
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18110E';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 172);

  const badge = showcase.status === 'exclusive' ? '1-OF-1 EXCLUSIVE' : 'IGI CERTIFIED';
  ctx.fillStyle = '#E0C88F';
  ctx.font = '600 20px "Jost", sans-serif';
  ctx.fillText(badge, 32, 48);

  ctx.fillStyle = '#FAF6F1';
  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  const shortTitle =
    showcase.product.name.length > 32
      ? showcase.product.name.slice(0, 30) + '…'
      : showcase.product.name;
  ctx.fillText(shortTitle, 32, 102);

  ctx.fillStyle = '#C6A15B';
  ctx.font = '400 22px "Jost", sans-serif';
  ctx.fillText(`${showcase.product.caratWeight}  ·  ${showcase.product.metal}`, 32, 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  const interactiveObjects = []; // hit meshes for raycasting
  const animatedJewellery = []; // rotating diamond pieces + sparkles
  const vitrineRecords = new Map(); // slotId -> { group, ringMesh, glowMat, spotLight }
  const moodLights = []; // interior warm point/spot lights adjusted per mood

  // -------------------------------------------------------------------------
  // 1. FLOOR, ROTUNDA MEDALLION & EXTERIOR PROMENADE
  // -------------------------------------------------------------------------
  const interiorFloor = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), mats.marbleFloor);
  interiorFloor.rotation.x = -Math.PI / 2;
  interiorFloor.receiveShadow = true;
  interiorFloor.name = 'walkable-floor';
  root.add(interiorFloor);

  // Central Rotunda Brass & Burgundy Medallion
  const medallionOuter = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.44, 64), mats.brass);
  medallionOuter.rotation.x = -Math.PI / 2;
  medallionOuter.position.set(0, 0.004, 0.7);
  root.add(medallionOuter);

  const medallionCarpet = new THREE.Mesh(new THREE.CircleGeometry(3.28, 64), mats.burgundyVelvet);
  medallionCarpet.rotation.x = -Math.PI / 2;
  medallionCarpet.position.set(0, 0.002, 0.7);
  medallionCarpet.receiveShadow = true;
  root.add(medallionCarpet);

  // Walnut plank floor strip under IGI Gemology Bar
  const barFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.4), mats.walnut);
  barFloor.rotation.x = -Math.PI / 2;
  barFloor.position.set(8.8, 0.005, 7.6);
  barFloor.receiveShadow = true;
  root.add(barFloor);

  // Front Exterior Stone Promenade (Z: +10..+22)
  const frontPromenade = new THREE.Mesh(new THREE.PlaneGeometry(46, 14), mats.flagstone);
  frontPromenade.rotation.x = -Math.PI / 2;
  frontPromenade.position.set(0, -0.01, 17);
  frontPromenade.receiveShadow = true;
  frontPromenade.name = 'walkable-floor';
  root.add(frontPromenade);

  // Boulevard road strip beyond promenade
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 12),
    new THREE.MeshStandardMaterial({ color: 0x252427, roughness: 0.85 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.03, 27);
  root.add(road);

  // Rear Courtyard Flagstone Terrace + Animated Reflecting Pool (Z: -10..-24)
  const courtyardTerrace = new THREE.Mesh(new THREE.PlaneGeometry(42, 16), mats.flagstone);
  courtyardTerrace.rotation.x = -Math.PI / 2;
  courtyardTerrace.position.set(0, -0.02, -18);
  courtyardTerrace.receiveShadow = true;
  root.add(courtyardTerrace);

  // Reflecting Pool basin
  const poolBasin = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.25, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x101c22, roughness: 0.4 })
  );
  poolBasin.position.set(0, -0.1, -13.6);
  root.add(poolBasin);

  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.08, 5.0), mats.marbleFloor);
  poolRim.position.set(0, 0.01, -13.6);
  root.add(poolRim);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e4d5c,
    roughness: 0.08,
    metalness: 0.15,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.88,
  });
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(19.6, 4.2, 32, 12), waterMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(0, 0.055, -13.6);
  root.add(poolWater);

  // -------------------------------------------------------------------------
  // 2. WALLS, ENTRANCE FACADE & REAR COURTYARD GLASS
  // -------------------------------------------------------------------------
  const wallH = 4.4;

  // Left & Right Side Walls
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallH, 20), mats.limePlaster);
  leftWall.position.set(-13, wallH / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallH, 20), mats.limePlaster);
  rightWall.position.set(13, wallH / 2, 0);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Front Entrance Wall (Left & Right halves leaving a 4.4m wide glass entrance portal)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(10.8, wallH, 0.4), mats.limePlaster);
  frontLeft.position.set(-7.6, wallH / 2, 10);
  frontLeft.castShadow = true;
  frontLeft.receiveShadow = true;
  root.add(frontLeft);

  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(10.8, wallH, 0.4), mats.limePlaster);
  frontRight.position.set(7.6, wallH / 2, 10);
  frontRight.castShadow = true;
  frontRight.receiveShadow = true;
  root.add(frontRight);

  // Entrance Header Beam + Tall Carved "CARATS BY GRACE" Signboard
  const frontTransom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.3, 0.42), mats.walnut);
  frontTransom.position.set(0, 3.75, 10);
  root.add(frontTransom);

  const signMat = new THREE.MeshStandardMaterial({
    map: createSignCanvasTexture('CARATS BY GRACE', 'GROWN DIAMOND FINE JEWELLERY ATELIER'),
    roughness: 0.35,
    metalness: 0.25,
  });
  const entranceSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), signMat);
  entranceSign.position.set(0, 3.75, 10.23);
  root.add(entranceSign);

  // Brass Entrance Canopy & Warm Strip Light
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.6), mats.darkBronze);
  canopy.position.set(0, 3.05, 10.85);
  canopy.castShadow = true;
  root.add(canopy);

  const canopyStrip = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.04, 0.08), mats.warmGlow);
  canopyStrip.position.set(0, 2.97, 11.4);
  root.add(canopyStrip);

  // Open Sliding Glass Doors (framed in brushed brass)
  for (const dir of [-1, 1]) {
    const doorPane = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.95, 0.05), mats.architecturalGlass);
    doorPane.position.set(dir * 1.65, 1.48, 10.0);
    root.add(doorPane);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.95, 0.08), mats.brass);
    doorFrame.position.set(dir * 1.1, 1.48, 10.0);
    root.add(doorFrame);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 10), mats.brass);
    handle.position.set(dir * 1.18, 1.25, 10.08);
    root.add(handle);
  }

  // Front Flanking Olive Trees & Exterior Bollards
  for (const x of [-3.4, 3.4]) {
    const tree = createPottedOliveTree(mats);
    tree.position.set(x, 0, 11.4);
    root.add(tree);
  }
  for (const x of [-8.5, -4.5, 4.5, 8.5]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 12), mats.darkBronze);
    bollard.position.set(x, 0.42, 13.6);
    root.add(bollard);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 12), mats.warmGlow);
    cap.position.set(x, 0.82, 13.6);
    root.add(cap);
  }

  // Rear Full-Height Walnut & Glass Wall overlooking Courtyard Reflecting Pool
  for (let i = -3; i <= 3; i++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, wallH, 0.24), mats.walnut);
    mullion.position.set(i * 4.2, wallH / 2, -10);
    mullion.castShadow = true;
    root.add(mullion);
  }
  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(25.6, wallH - 0.3), mats.architecturalGlass);
  rearGlass.position.set(0, wallH / 2, -10);
  root.add(rearGlass);

  // Carved Walnut Jali Lattice Screens flanking the Bridal Salon & Exclusive Vault
  for (const jx of [-9.8, -5.2, 5.2, 9.8]) {
    const jali = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.8), mats.jaliScreen);
    jali.position.set(jx, 1.95, -9.3);
    jali.castShadow = true;
    root.add(jali);
  }
  // Jali privacy screens along the 1-of-1 Exclusive Vault
  for (const jz of [4.8, -4.6]) {
    const vaultJali = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.8), mats.jaliScreen);
    vaultJali.rotation.y = Math.PI * 0.5;
    vaultJali.position.set(-5.6, 1.95, jz);
    vaultJali.castShadow = true;
    root.add(vaultJali);
  }

  // -------------------------------------------------------------------------
  // 3. CEILING BEAMS, REED PANELS & GRAND CHANDELIER (ceilingGroup)
  // -------------------------------------------------------------------------
  const ceilingSlab = new THREE.Mesh(new THREE.PlaneGeometry(26.2, 20.2), mats.reedCeiling);
  ceilingSlab.rotation.x = Math.PI / 2;
  ceilingSlab.position.set(0, wallH, 0);
  ceilingGroup.add(ceilingSlab);

  for (let bz = -8; bz <= 8; bz += 4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(26, 0.28, 0.34), mats.walnut);
    beam.position.set(0, wallH - 0.14, bz);
    ceilingGroup.add(beam);
  }
  for (let bx = -10; bx <= 10; bx += 5) {
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 20), mats.walnut);
    crossBeam.position.set(bx, wallH - 0.12, 0);
    ceilingGroup.add(crossBeam);
  }

  // Grand Central Tiered Brass & Diamond Chandelier over the Rotunda
  const chandGroup = new THREE.Group();
  chandGroup.position.set(0, 3.45, 0.7);
  for (const [rad, yOff] of [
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

  // Woven pendant lamps over wings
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
    '/assets/model1/m1_8247_final.webp',
    '/assets/model1/m1_8306_final.webp',
    '/assets/model1/m1_8440_final.webp',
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
    '/assets/model2/m2_8090.webp',
    '/assets/model2/cg_jewellers8471.webp',
    '/assets/model2/m2_8124.webp',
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

  const barTop = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.08, 1.12), mats.marbleFloor);
  barTop.position.set(8.6, 1.06, 8.2);
  barGroup.add(barTop);

  // Brass Foot Rail
  const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.1, 12), mats.brass);
  footRail.rotation.z = Math.PI / 2;
  footRail.position.set(8.6, 0.18, 7.55);
  barGroup.add(footRail);

  // 4 Brass & Burgundy Velvet Consultation Stools
  for (let s = 0; s < 4; s++) {
    const sx = 6.7 + s * 1.25;
    const sz = 7.2;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 18), mats.brass);
    base.position.set(sx, 0.02, sz);
    barGroup.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 12), mats.brass);
    stem.position.set(sx, 0.38, sz);
    barGroup.add(stem);
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.1, 20), mats.burgundyVelvet);
    cushion.position.set(sx, 0.76, sz);
    barGroup.add(cushion);
  }

  // Glowing IGI Certification Wall Sign behind the Bar
  const igiSignMat = new THREE.MeshStandardMaterial({
    map: createSignCanvasTexture('IGI GEMOLOGY BAR', '100% TYPE IIa GROWN DIAMONDS · HUID VERIFIED'),
    roughness: 0.35,
  });
  const igiWallSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.15), igiSignMat);
  igiWallSign.rotation.y = Math.PI;
  igiWallSign.position.set(8.6, 2.35, 9.76);
  barGroup.add(igiWallSign);
  root.add(barGroup);

  // Front-Left Velvet Banquette Lounge Seating (X: -11.4..-5.8, Z: +8.2)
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
  // 8. 20 INTERACTIVE DIAMOND VITRINES (CLICKABLE & HOVERABLE)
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

    // 3D Faceted Diamond Jewellery Piece
    const { group: pieceGroup, sparkles } = createJewellerySculpture(showcase, mats);
    pieceGroup.position.y = 1.055;
    vitrineGroup.add(pieceGroup);
    animatedJewellery.push({
      mesh: pieceGroup,
      baseY: 1.055,
      speed: 0.35 + (showcase.index % 4) * 0.08,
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

    // Front Engraved Plaque (with real Carats by Grace product name & carat)
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: createPlaqueTexture(showcase),
      roughness: 0.32,
      metalness: 0.25,
    });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17), plaqueMat);
    plaque.position.set(0, 0.84, pedWidth / 2 + 0.015);
    plaque.rotation.x = -0.14;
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

    // Invisible slightly generous raycast hit box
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
