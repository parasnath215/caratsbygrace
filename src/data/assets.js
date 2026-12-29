// src/data/assets.js
// Carats by Grace — Centralized Brand Asset Registry
// All images and videos sourced exclusively from the official brand assets.

export const HERO_ASSETS = {
  videoDesktop: "/video/hero-desktop.mp4",
  videoMobile: "/video/hero-mobile.mp4",
  posterDesktop: "/video/hero-poster.jpg",
  posterMobile: "/video/hero-poster.jpg",
};

export const CATEGORY_ASSETS = {
  rings: {
    name: "Rings",
    img: "/assets/categories/cat_rings.webp",
    fullImg: "/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg",
    count: "48 Designs",
    tagline: "Cocktail, solitaires & bands",
    slug: "rings",
    alignment: "50% 30%",
  },
  earrings: {
    name: "Earrings",
    img: "/assets/categories/cat_earrings.webp",
    fullImg: "/assets/products/cg-new-emerald-diamond-bracelet-1.jpeg",
    count: "36 Designs",
    tagline: "Drops, chandeliers & studs",
    slug: "earrings",
    alignment: "50% 15%",
  },
  necklaces: {
    name: "Necklaces",
    img: "/assets/categories/cat_necklaces.webp",
    fullImg: "/assets/products/cg-new-dome-pave-bangle-1.jpeg",
    count: "29 Designs",
    tagline: "Chokers, pendants & lariats",
    slug: "necklaces",
    alignment: "50% 35%",
  },
  bracelets: {
    name: "Bracelets",
    img: "/assets/categories/cat_bracelets.webp",
    fullImg: "/assets/products/cg-new-screw-motif-bangle-1.jpeg",
    count: "22 Designs",
    tagline: "Tennis cuffs & delicate chains",
    slug: "bracelets",
    alignment: "50% 65%",
  },
  bangles: {
    name: "Bangles",
    img: "/assets/categories/cat_bangles.webp",
    fullImg: "/assets/products/cg-new-quad-link-bangle-1.jpeg",
    count: "18 Designs",
    tagline: "Diamond kadas & eternity wraps",
    slug: "bangles",
    alignment: "50% 60%",
  },
  mangalsutras: {
    name: "Mangalsutras",
    img: "https://drive.google.com/thumbnail?id=1jHnUqQgGOC8u2MB9j38D6fUO8nCSR9Yf&sz=w1600",
    fullImg: "/assets/products/cg-new-pear-floral-studs-1.jpeg",
    count: "8 Designs",
    tagline: "Contemporary diamond mangalsutras",
    slug: "mangalsutras",
    alignment: "50% 40%",
  },
};

export const CATEGORIES_LIST = Object.values(CATEGORY_ASSETS);

export const EDITORIAL_ASSETS = {
  campaignSplit: "/assets/products/cg-new-marquise-toi-et-moi-ring.jpeg",
  story1: "/assets/products/cg-new-olive-leaf-ring.jpeg",
  story2: "/assets/categories/cat_rings.webp",
  craft: "/assets/categories/cat_earrings.webp",
  bridalA: "/assets/categories/cat_necklaces.webp",
  bridalB: "/assets/categories/cat_bracelets.webp",
  bridalC: "/assets/categories/cat_bangles.webp",
  visitAtelier: "/assets/products/cg-new-pear-floral-studs-1.jpeg",
  headerMegaMenu: "/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg",
};

export const LIMITED_EDITIONS = [
  { name: "The Nocturne Edit", img: "/assets/products/cg-new-emerald-diamond-bracelet-1.jpeg", tag: "Limited Edition" },
  { name: "The Ruby Hours", img: "/assets/products/cg-new-dome-pave-bangle-1.jpeg", tag: "Limited Edition" },
  { name: "Gilded Veil", img: "/assets/products/cg-new-screw-motif-bangle-1.jpeg", tag: "Limited Edition" },
  { name: "The Emerald Suite", img: "/assets/products/cg-new-quad-link-bangle-1.jpeg", tag: "Limited Edition" },
  { name: "Midnight Bloom", img: "/assets/products/cg-new-pear-floral-studs-1.jpeg", tag: "Limited Edition" },
];

export const INSTAGRAM_GALLERY = [
  { src: "/assets/products/cg-new-marquise-toi-et-moi-ring.jpeg", alt: "Client style: Diamond choker & cluster bracelet" },
  { src: "/assets/products/cg-new-olive-leaf-ring.jpeg", alt: "Editorial: Diamond eternity band and mesh cuff" },
  { src: "/assets/categories/cat_rings.webp", alt: "Haute joaillerie: Emerald cocktail ring & chandelier earrings" },
  { src: "/assets/categories/cat_earrings.webp", alt: "Private view: Teardrop emerald suite" },
  { src: "/assets/categories/cat_necklaces.webp", alt: "Campaign: Yellow diamond pear pendant & layered suite" },
  { src: "/assets/categories/cat_bracelets.webp", alt: "Evening edit: Double tennis necklace in 14K white gold" },
];

export const PRODUCT_ASSETS = {
  Rings: [],
  Earrings: [],
  Necklaces: [],
  Bracelets: [],
  Mangalsutras: [],
};

