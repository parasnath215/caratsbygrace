// src/atelier3d/sceneLayout.js
// Spatial floor plan, boutique zones, curated diamond vitrines, and camera presets
// Dimensions: 26m wide (X: -13..+13) x 20m deep (Z: -10..+10), 4.4m ceiling height.
// Courtyard reflecting pool sits beyond the rear glass wall (Z: -10.5..-16).
// Entrance boulevard sits in front (Z: +10..+19), entrance doors at X: 0, Z: +10.

import { getStoredProducts } from '../data/products';

export const BOUTIQUE_BOUNDS = {
  minX: -12.1,
  maxX: 12.1,
  minZ: -9.1,
  maxZ: 17.5,
  eyeHeight: 1.65,
  ceilingHeight: 4.4,
};

export const BOUTIQUE_ZONES = [
  {
    id: 'rotunda',
    name: 'Grand Solitaire Rotunda',
    shortDesc: 'Signature solitaires & halo rings under the central brass chandelier',
    accentColor: '#E0C88F',
    labelPos: [0, 3.0, 0.7],
    viewPos: [0, 1.65, 5.4],
    viewTarget: [0, 1.25, 0.2],
  },
  {
    id: 'exclusive-vault',
    name: '1-of-1 Exclusive Vault',
    shortDesc: 'Designs That Never Repeat — one-owner archival diamond creations',
    accentColor: '#D47B8C',
    labelPos: [-8.4, 3.0, 0.8],
    viewPos: [-4.6, 1.65, 2.2],
    viewTarget: [-8.5, 1.25, 0.8],
  },
  {
    id: 'bridal-salon',
    name: 'Bridal & Rivière Salon',
    shortDesc: 'High-carat rivière necklaces overlooking the reflecting courtyard',
    accentColor: '#E5B299',
    labelPos: [0.5, 3.0, -6.2],
    viewPos: [0, 1.65, -2.5],
    viewTarget: [0.5, 1.25, -6.5],
  },
  {
    id: 'gallery',
    name: 'Earrings & Tennis Gallery',
    shortDesc: 'Chandelier ear-pendants, studs & graduated diamond bracelets',
    accentColor: '#88C9C3',
    labelPos: [7.6, 3.0, 0.6],
    viewPos: [3.6, 1.65, 1.0],
    viewTarget: [8.0, 1.25, 0.6],
  },
  {
    id: 'igi-lounge',
    name: 'IGI Gemology & Bespoke Bar',
    shortDesc: 'Private diamond loupe inspection, pendants & bespoke consultation',
    accentColor: '#D89A6C',
    labelPos: [0, 3.0, 6.6],
    viewPos: [1.5, 1.65, 3.2],
    viewTarget: [6.8, 1.25, 7.6],
  },
];

// Curated showcase placements linking real Carats by Grace SKU IDs to 3D vitrine coordinates
const SHOWCASE_SLOTS = [
  // Zone 1: Grand Solitaire Rotunda (New 2026 Studio Rings)
  {
    slotId: 'vitrine-01',
    productId: 'cg-new-wishbone-solitaire-ring',
    zoneId: 'rotunda',
    position: [-2.1, 0, -0.8],
    facingAngle: Math.PI * 0.2,
    pedestalStyle: 'rotunda',
    displayType: 'ring',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-02',
    productId: 'cg-new-marquise-toi-et-moi-ring',
    zoneId: 'rotunda',
    position: [2.1, 0, -0.8],
    facingAngle: -Math.PI * 0.2,
    pedestalStyle: 'rotunda',
    displayType: 'ring',
    status: 'available',
  },
  {
    slotId: 'vitrine-03',
    productId: 'cg-new-petal-bypass-ring',
    zoneId: 'rotunda',
    position: [-2.1, 0, 2.2],
    facingAngle: Math.PI * 0.78,
    pedestalStyle: 'rotunda',
    displayType: 'ring',
    status: 'available',
  },
  {
    slotId: 'vitrine-04',
    productId: 'cg-new-marquise-quatrefoil-ring',
    zoneId: 'rotunda',
    position: [2.1, 0, 2.2],
    facingAngle: -Math.PI * 0.78,
    pedestalStyle: 'rotunda',
    displayType: 'ring',
    status: 'available',
  },

  // Zone 2: 1-of-1 Exclusive Vault (Left Wing — New Rings & Hinged Bangles)
  {
    slotId: 'vitrine-05',
    productId: 'cg-new-olive-leaf-ring',
    zoneId: 'exclusive-vault',
    position: [-8.6, 0, 3.4],
    facingAngle: Math.PI * 0.5,
    pedestalStyle: 'vault',
    displayType: 'ring',
    status: 'available',
  },
  {
    slotId: 'vitrine-06',
    productId: 'cg-new-floral-cluster-ring',
    zoneId: 'exclusive-vault',
    position: [-8.6, 0, 0.8],
    facingAngle: Math.PI * 0.5,
    pedestalStyle: 'vault',
    displayType: 'ring',
    status: 'available',
  },
  {
    slotId: 'vitrine-07',
    productId: 'cg-new-dome-pave-bangle',
    zoneId: 'exclusive-vault',
    position: [-8.6, 0, -1.8],
    facingAngle: Math.PI * 0.5,
    pedestalStyle: 'vault',
    displayType: 'bracelet',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-08',
    productId: 'cg-new-screw-motif-bangle',
    zoneId: 'exclusive-vault',
    position: [-6.4, 0, -3.8],
    facingAngle: Math.PI * 0.22,
    pedestalStyle: 'vault',
    displayType: 'bracelet',
    status: 'exclusive',
  },

  // Zone 3: Bridal & Rivière Salon (Rear Courtyard Glass)
  {
    slotId: 'vitrine-09',
    productId: 'cg-25p011471',
    zoneId: 'bridal-salon',
    position: [-3.2, 0, -6.2],
    facingAngle: 0,
    pedestalStyle: 'salon',
    displayType: 'necklace',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-10',
    productId: 'cg-26p005584',
    zoneId: 'bridal-salon',
    position: [0.0, 0, -6.5],
    facingAngle: 0,
    pedestalStyle: 'salon',
    displayType: 'necklace',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-11',
    productId: 'cg-26p006235',
    zoneId: 'bridal-salon',
    position: [3.2, 0, -6.2],
    facingAngle: 0,
    pedestalStyle: 'salon',
    displayType: 'necklace',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-12',
    productId: 'cg-26p009963',
    zoneId: 'bridal-salon',
    position: [6.2, 0, -5.6],
    facingAngle: -Math.PI * 0.18,
    pedestalStyle: 'salon',
    displayType: 'necklace',
    status: 'exclusive',
  },

  // Zone 4: Earrings & Tennis Gallery (Right Wing)
  {
    slotId: 'vitrine-13',
    productId: 'cg-new-pear-floral-studs',
    zoneId: 'gallery',
    position: [8.6, 0, -2.0],
    facingAngle: -Math.PI * 0.5,
    pedestalStyle: 'gallery',
    displayType: 'earrings',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-14',
    productId: 'cg-25p000271',
    zoneId: 'gallery',
    position: [8.6, 0, 0.7],
    facingAngle: -Math.PI * 0.5,
    pedestalStyle: 'gallery',
    displayType: 'earrings',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-15',
    productId: 'cg-25p011468',
    zoneId: 'gallery',
    position: [8.6, 0, 3.4],
    facingAngle: -Math.PI * 0.5,
    pedestalStyle: 'gallery',
    displayType: 'earrings',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-16',
    productId: 'cg-new-emerald-diamond-bracelet',
    zoneId: 'gallery',
    position: [5.6, 0, 1.8],
    facingAngle: -Math.PI * 0.6,
    pedestalStyle: 'gallery',
    displayType: 'bracelet',
    status: 'exclusive',
  },
  {
    slotId: 'vitrine-17',
    productId: 'cg-new-quad-link-bangle',
    zoneId: 'gallery',
    position: [5.6, 0, -1.2],
    facingAngle: -Math.PI * 0.4,
    pedestalStyle: 'gallery',
    displayType: 'bracelet',
    status: 'available',
  },

  // Zone 5: IGI Gemology & Bespoke Bar (Front Corners)
  {
    slotId: 'vitrine-18',
    productId: 'cg-new-rope-circle-bracelet',
    zoneId: 'igi-lounge',
    position: [4.8, 0, 6.0],
    facingAngle: -Math.PI * 0.85,
    pedestalStyle: 'lounge',
    displayType: 'bracelet',
    status: 'available',
  },
  {
    slotId: 'vitrine-19',
    productId: 'cg-new-pear-charm-bracelet',
    zoneId: 'igi-lounge',
    position: [-4.8, 0, 6.0],
    facingAngle: Math.PI * 0.85,
    pedestalStyle: 'lounge',
    displayType: 'bracelet',
    status: 'available',
  },
  {
    slotId: 'vitrine-20',
    productId: 'cg-25p011467',
    zoneId: 'igi-lounge',
    position: [8.2, 0, 6.0],
    facingAngle: Math.PI,
    pedestalStyle: 'lounge',
    displayType: 'pendant',
    status: 'exclusive',
  },
];

export function buildShowcasesFromCatalog() {
  const catalog = getStoredProducts();
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const zoneById = new Map(BOUTIQUE_ZONES.map((z) => [z.id, z]));

  return SHOWCASE_SLOTS.map((slot, index) => {
    const product = byId.get(slot.productId) || catalog[index % catalog.length];
    const zone = zoneById.get(slot.zoneId) || BOUTIQUE_ZONES[0];
    const isSold = product?.status === 'sold';
    const resolvedStatus = isSold
      ? 'reserved'
      : product?.isExclusiveCollection || product?.isOneOfOne
        ? 'exclusive'
        : 'available';

    return {
      ...slot,
      index,
      zone,
      product,
      status: resolvedStatus,
    };
  }).filter((item) => Boolean(item.product));
}

// Curated camera angles for the "Photo views" quick-jump gallery
export const CURATED_CAMERA_VIEWS = [
  {
    id: 'entrance',
    title: 'Atelier Facade',
    subtitle: 'Mahanagar entrance portal & carved brass crest',
    position: [0, 1.65, 14.8],
    target: [0, 1.8, 5.0],
  },
  {
    id: 'rotunda',
    title: 'Grand Solitaire Rotunda',
    subtitle: 'Central marble medallion & woven chandelier',
    position: [0, 1.65, 6.2],
    target: [0, 1.35, -0.5],
  },
  {
    id: 'exclusive-vault',
    title: '1-of-1 Exclusive Vault',
    subtitle: 'Burgundy velvet arched niches & jali screens',
    position: [-3.8, 1.65, 2.8],
    target: [-8.6, 1.35, 0.6],
  },
  {
    id: 'bridal-salon',
    title: 'Bridal & Courtyard Pool',
    subtitle: 'Rivière necklaces facing the reflecting water terrace',
    position: [-1.4, 1.65, -2.2],
    target: [0.4, 1.25, -8.0],
  },
  {
    id: 'gallery',
    title: 'Earrings & Tennis Gallery',
    subtitle: 'Sculptural ear-pendants & articulated diamond cuffs',
    position: [3.2, 1.65, -1.6],
    target: [8.4, 1.35, 1.2],
  },
  {
    id: 'igi-bar',
    title: 'IGI Gemology & Bespoke Bar',
    subtitle: 'Fluted walnut counter, brass stools & consultation lounge',
    position: [2.2, 1.7, 3.2],
    target: [8.5, 1.35, 8.2],
  },
];

// Wall & furniture collision boxes [minX, maxX, minZ, maxZ]
// Entrance gap at X: -2.2..+2.2 on Z = +10 wall so guest can walk inside smoothly
export const WALL_COLLIDERS = [
  // Front wall left & right of entrance doors
  { minX: -13.0, maxX: -2.2, minZ: 9.55, maxZ: 10.45 },
  { minX: 2.2, maxX: 13.0, minZ: 9.55, maxZ: 10.45 },
  // Rear glass wall overlooking courtyard pool
  { minX: -13.0, maxX: 13.0, minZ: -10.45, maxZ: -9.55 },
  // Left & Right side walls
  { minX: -13.4, maxX: -12.4, minZ: -10.5, maxZ: 10.5 },
  { minX: 12.4, maxX: 13.4, minZ: -10.5, maxZ: 10.5 },
  // Central centerpiece diamond sculpture plinth
  { minX: -0.75, maxX: 0.75, minZ: -0.05, maxZ: 1.45 },
  // IGI Consultation walnut bar (front-right)
  { minX: 5.5, maxX: 11.4, minZ: 7.4, maxZ: 9.2 },
  // Velvet Banquette lounge seating (front-left)
  { minX: -11.6, maxX: -5.5, minZ: 7.5, maxZ: 9.2 },
];
