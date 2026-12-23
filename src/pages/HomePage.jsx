// src/pages/HomePage.jsx
// Carats by Grace — Cohesive Editorial Homepage
// Hero unchanged (scroll-linked 3D video opening); Sections 2–9 follow global 1280px/8px system

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getStoredProducts } from '../data/products';
import { HERO_ASSETS } from '../data/assets';
import {
  buildWhatsAppUrl,
  GOOGLE_MAPS_LINK,
  SHOWROOM_ADDRESS,
  SHOWROOM_PHONE,
} from '../utils/whatsapp';
import ScrollReveal from '../components/ui/ScrollReveal';
import styles from './HomePage.module.css';

// Fixed unique product assignments so NO product appears in more than one section
const BOTANICAL_IDS = ['cg-new-olive-leaf-ring', 'cg-new-petal-bypass-ring'];
const ONE_OF_ONE_IDS = ['cg-new-dome-pave-bangle', 'cg-new-emerald-diamond-bracelet'];

const CATEGORIES = [
  { name: 'Rings', slug: 'rings', img: '/assets/categories/cat_rings.webp' },
  { name: 'Bangles', slug: 'bangles', img: '/assets/categories/cat_bangles.webp' },
  { name: 'Bracelets', slug: 'bracelets', img: '/assets/categories/cat_bracelets.webp' },
  { name: 'Earrings', slug: 'earrings', img: '/assets/categories/cat_earrings.webp' },
  { name: 'Necklaces', slug: 'necklaces', img: '/assets/categories/cat_necklaces.webp' },
  { name: 'Pendants', slug: 'pendants', img: '/assets/categories/cat_pendants.webp' },
];

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'rings', label: 'Rings' },
  { key: 'bangles', label: 'Bangles' },
  { key: 'bracelets', label: 'Bracelets' },
  { key: 'earrings', label: 'Earrings' },
];

const PORTRAITS = [
  { src: '/assets/model2/m2_8090.webp', caption: 'The Nocturne Edit', to: '/collections/the-nocturne-edit', cls: 'p1' },
  { src: '/assets/model1/m1_8403_final.webp', caption: 'Evening Suites', to: '/collections/necklaces', cls: 'p2' },
  { src: '/assets/model2/m2_8153.webp', caption: 'Sculpted Rings', to: '/collections/rings', cls: 'p3' },
  { src: '/assets/model2/m2_8365.webp', caption: 'Emerald & Diamonds', to: '/collections/the-empress', cls: 'p4' },
  { src: '/assets/model1/m1_8446_final.webp', caption: 'Bridal Layering', to: '/collections', cls: 'p5' },
];

function ArrivalGalleryCard({ product }) {
  const images = product.images?.length ? product.images : [];
  const [angleIdx, setAngleIdx] = useState(0);
  const currentSrc = images[angleIdx] || images[0];

  return (
    <article
      className={styles.arrivalCard}
      onMouseEnter={() => {
        if (images.length > 1) setAngleIdx(1);
      }}
      onMouseLeave={() => setAngleIdx(0)}
    >
      <Link to={`/products/${product.slug}`} className={styles.arrivalMedia}>
        <img
          src={currentSrc}
          alt={product.name}
          className={styles.arrivalImg}
          loading="lazy"
          decoding="async"
          width="800"
          height="1000"
        />

        {images.length > 1 && (
          <span className={styles.arrivalViewsTag}>{images.length} views</span>
        )}

        {images.length > 1 && (
          <div className={styles.arrivalBars} role="group" aria-label="Switch product angle">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View angle ${idx + 1} of ${product.name}`}
                aria-pressed={idx === angleIdx}
                className={`${styles.arrivalBar} ${
                  idx === angleIdx ? styles.arrivalBarActive : ''
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setAngleIdx(idx);
                }}
              />
            ))}
          </div>
        )}
      </Link>

      <Link to={`/products/${product.slug}`} className={styles.arrivalBody}>
        <span className={styles.arrivalEyebrow}>
          {product.metal} · {product.diamondShape}
        </span>
        <h3 className={styles.arrivalTitle}>{product.name}</h3>
        <span className={styles.arrivalAction}>
          View piece
          <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}

function ProductCard({ product, darkSurface = false }) {
  const images = product.images?.length ? product.images : [];
  const primary = images[0];
  const secondary = images[1];

  return (
    <Link
      to={`/products/${product.slug}`}
      className={`${styles.cardLink} ${secondary ? styles.hasHover : ''}`}
    >
      <div className={`${styles.productMedia} ${darkSurface ? styles.productMediaDark : ''}`}>
        <img
          src={primary}
          alt={product.name}
          className={styles.productImg}
          loading="lazy"
          decoding="async"
          width="800"
          height="1000"
        />
        {secondary && (
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            className={styles.productImgHover}
            loading="lazy"
            decoding="async"
            width="800"
            height="1000"
          />
        )}
      </div>

      <div className={styles.cardCaption}>
        <h3 className={`${styles.cardTitle} ${darkSurface ? styles.cardTitleLight : ''}`}>
          {product.name}
        </h3>
        <div className={styles.cardMetaRow}>
          <p className={`${styles.cardMeta} ${darkSurface ? styles.cardMetaLight : ''}`}>
            {product.metal} · {product.diamondShape}
          </p>
          {images.length > 1 && (
            <span className={`${styles.angleCount} ${darkSurface ? styles.angleCountLight : ''}`}>
              {images.length} views
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  useDocumentTitle('Carats by Grace — Grown Diamond Fine Jewellery');

  const catalog = useMemo(() => getStoredProducts(), []);
  const newStudioProducts = useMemo(
    () => catalog.filter((p) => p.isStudioNew),
    [catalog]
  );

  // Strict non-overlapping pools
  const reservedIds = useMemo(
    () => new Set([...BOTANICAL_IDS, ...ONE_OF_ONE_IDS]),
    []
  );

  const arrivalsPool = useMemo(
    () => newStudioProducts.filter((p) => !reservedIds.has(p.id)),
    [newStudioProducts, reservedIds]
  );

  const botanicalProducts = useMemo(
    () => BOTANICAL_IDS.map((id) => catalog.find((p) => p.id === id)).filter(Boolean),
    [catalog]
  );

  const oneOfOneProducts = useMemo(
    () =>
      ONE_OF_ONE_IDS.map((id) =>
        catalog.find((p) => p.id === id && p.isOneOfOne)
      ).filter(Boolean),
    [catalog]
  );

  const [activeFilter, setActiveFilter] = useState('all');
  const arrivalsRowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const tabCounts = useMemo(() => {
    const counts = { all: arrivalsPool.length };
    arrivalsPool.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [arrivalsPool]);

  const visibleArrivals = useMemo(() => {
    return activeFilter === 'all'
      ? arrivalsPool
      : arrivalsPool.filter((p) => p.category === activeFilter);
  }, [activeFilter, arrivalsPool]);

  const updateScrollControls = () => {
    const el = arrivalsRowRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  };

  useEffect(() => {
    const el = arrivalsRowRef.current;
    if (!el) return undefined;
    el.scrollLeft = 0;
    const id = requestAnimationFrame(updateScrollControls);
    const onResize = () => updateScrollControls();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', onResize);
    };
  }, [activeFilter, visibleArrivals.length]);

  const scrollArrivals = (dir) => {
    const el = arrivalsRowRef.current;
    if (!el) return;
    const slide = el.querySelector(`.${styles.arrivalsSlide}`);
    const step = slide ? slide.getBoundingClientRect().width + 24 : Math.round(el.clientWidth * 0.72);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // Hero state & scroll-linked 3D choreography (unchanged)
  const [isMobileHero, setIsMobileHero] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const heroTrackRef = useRef(null);
  const heroBgRef = useRef(null);
  const heroScrimRef = useRef(null);
  const heroCueRef = useRef(null);
  const heroKickerRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroRuleRef = useRef(null);
  const heroSubRef = useRef(null);
  const heroCtasRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mqMobile = window.matchMedia('(max-width: 760px)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobile = (e) => setIsMobileHero(e.matches);
    const onReduce = (e) => setReduceMotion(e.matches);
    mqMobile.addEventListener?.('change', onMobile);
    mqReduce.addEventListener?.('change', onReduce);
    return () => {
      mqMobile.removeEventListener?.('change', onMobile);
      mqReduce.removeEventListener?.('change', onReduce);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || reduceMotion) return undefined;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const seg = (p, start, end) => {
      const raw = (p - start) / (end - start);
      return easeOutCubic(Math.max(0, Math.min(1, raw)));
    };

    let rafId = null;
    const update = () => {
      rafId = null;
      const track = heroTrackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      if (heroBgRef.current) {
        const bgScale = 1 + p * 0.065;
        heroBgRef.current.style.transform = `translate3d(0, 0, 0) scale(${bgScale.toFixed(4)})`;
      }
      if (heroScrimRef.current) {
        heroScrimRef.current.style.opacity = (seg(p, 0.04, 0.56) * 0.82).toFixed(3);
      }
      if (heroCueRef.current) {
        const cueOut = seg(p, 0.0, 0.14);
        heroCueRef.current.style.opacity = (1 - cueOut).toFixed(3);
        heroCueRef.current.style.transform = `translate(-50%, ${(cueOut * 16).toFixed(1)}px)`;
      }
      if (heroKickerRef.current) {
        const t = seg(p, 0.08, 0.42);
        const inv = 1 - t;
        heroKickerRef.current.style.opacity = t.toFixed(3);
        heroKickerRef.current.style.transform = `translate3d(${(-inv * 90).toFixed(1)}px, 0, ${(-inv * 110).toFixed(1)}px) rotateY(${(inv * 22).toFixed(2)}deg)`;
      }
      if (heroTitleRef.current) {
        const t = seg(p, 0.16, 0.54);
        const inv = 1 - t;
        heroTitleRef.current.style.opacity = t.toFixed(3);
        heroTitleRef.current.style.transform = `translate3d(${(-inv * 150).toFixed(1)}px, 0, ${(-inv * 180).toFixed(1)}px) rotateY(${(inv * 28).toFixed(2)}deg)`;
      }
      if (heroRuleRef.current) {
        const t = seg(p, 0.34, 0.66);
        heroRuleRef.current.style.opacity = t.toFixed(3);
        heroRuleRef.current.style.transform = `scaleX(${t.toFixed(3)})`;
      }
      if (heroSubRef.current) {
        const t = seg(p, 0.28, 0.64);
        const inv = 1 - t;
        heroSubRef.current.style.opacity = t.toFixed(3);
        heroSubRef.current.style.transform = `translate3d(${(inv * 150).toFixed(1)}px, 0, ${(-inv * 180).toFixed(1)}px) rotateY(${(-inv * 28).toFixed(2)}deg)`;
      }
      if (heroCtasRef.current) {
        const t = seg(p, 0.44, 0.78);
        const inv = 1 - t;
        heroCtasRef.current.style.opacity = t.toFixed(3);
        heroCtasRef.current.style.transform = `translate3d(0, ${(inv * 56).toFixed(1)}px, ${(-inv * 120).toFixed(1)}px) rotateX(${(inv * 24).toFixed(2)}deg)`;
        heroCtasRef.current.style.pointerEvents = t > 0.35 ? 'auto' : 'none';
      }
    };

    const onScrollOrResize = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [reduceMotion]);

  return (
    <main className={styles.page}>
      {/* ============================================================
          1. HERO (Unchanged)
          ============================================================ */}
      <section
        ref={heroTrackRef}
        className={`${styles.heroTrack} ${reduceMotion ? styles.heroReduced : ''}`}
        aria-label="Carats by Grace featured film"
      >
        <div className={styles.heroSticky}>
          <div ref={heroBgRef} className={styles.heroBgWrap}>
            {reduceMotion ? (
              <img
                src={isMobileHero ? HERO_ASSETS.posterMobile : HERO_ASSETS.posterDesktop}
                alt="Carats by Grace grown diamond fine jewellery"
                className={styles.heroBgImg}
              />
            ) : (
              <video
                key={isMobileHero ? 'hero-mobile' : 'hero-desktop'}
                src={isMobileHero ? HERO_ASSETS.videoMobile : HERO_ASSETS.videoDesktop}
                poster={isMobileHero ? HERO_ASSETS.posterMobile : HERO_ASSETS.posterDesktop}
                className={styles.heroBgImg}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
              />
            )}
          </div>
          <div ref={heroScrimRef} className={styles.heroScrim} aria-hidden="true" />

          <div className={styles.heroRevealStage}>
            <span
              ref={heroKickerRef}
              className={`${styles.heroKicker} ${styles.heroAnimItem}`}
            >
              Mahanagar, Lucknow · Certified Grown Diamonds
            </span>
            <h1
              ref={heroTitleRef}
              className={`${styles.heroTitle} ${styles.heroAnimItem}`}
            >
              Quiet radiance, sculpted to endure.
            </h1>
            <div ref={heroRuleRef} className={styles.heroRule} aria-hidden="true" />
            <p
              ref={heroSubRef}
              className={`${styles.heroSub} ${styles.heroAnimItem}`}
            >
              Discover our newest studio release of IGI-certified grown diamond
              rings, hinged bangles, bracelets, and floral studs — crafted in
              BIS-hallmarked 18KT gold.
            </p>
            <div
              ref={heroCtasRef}
              className={`${styles.heroCtas} ${styles.heroAnimItem}`}
            >
              <a href="#new-arrivals" className={styles.btnPrimaryLight}>
                Explore the new edit
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link to="/contact" className={styles.btnSecondaryLight}>
                Book a visit
              </Link>
            </div>
          </div>

          <div ref={heroCueRef} className={styles.scrollCue} aria-hidden="true">
            <span>Scroll</span>
            <span className={styles.scrollCueLine} />
          </div>
        </div>
      </section>

      {/* ============================================================
          2. EXPLORE BY CATEGORY (Ivory)
          ============================================================ */}
      <section className={`${styles.section} ${styles.ivory}`} aria-labelledby="cat-heading">
        <div className={styles.container}>
          <ScrollReveal className={styles.sectionHeader}>
            <div className={styles.headerText}>
              <p className={styles.eyebrow}>Categories</p>
              <h2 id="cat-heading" className={styles.h2}>Explore by category</h2>
              <p className={styles.body}>
                Six core silhouettes, crafted in hallmarked 18KT gold with certified grown diamonds.
              </p>
            </div>
            <Link to="/collections" className={`${styles.textLink} ${styles.headerAction}`}>
              View all jewellery
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <div className={styles.categoryGrid}>
            {CATEGORIES.map((cat, idx) => (
              <ScrollReveal key={cat.slug} delay={idx * 80}>
                <Link to={`/collections/${cat.slug}`} className={styles.cardLink}>
                  <div className={styles.categoryMedia}>
                    <img
                      src={cat.img}
                      alt={`${cat.name} fine diamond jewellery`}
                      loading="lazy"
                      decoding="async"
                      width="600"
                      height="800"
                    />
                  </div>
                  <div className={styles.cardCaption}>
                    <h3 className={`${styles.cardTitle} ${styles.categoryLabel}`}>{cat.name}</h3>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. NEW ARRIVALS (White, editorial gallery carousel)
          ============================================================ */}
      <section
        id="new-arrivals"
        className={`${styles.section} ${styles.white}`}
        aria-labelledby="arrivals-heading"
      >
        <div className={styles.container}>
          <ScrollReveal className={styles.sectionHeader}>
            <div className={styles.headerText}>
              <p className={styles.eyebrow}>Latest release</p>
              <h2 id="arrivals-heading" className={styles.h2}>New arrivals</h2>
              <p className={styles.body}>
                Nine newly photographed pieces in hallmarked 18KT gold. Scroll across or switch angles inside any card.
              </p>
            </div>
            <div className={styles.rowControls}>
              <span className={styles.arrivalCounter} aria-live="polite">
                {String(visibleArrivals.length).padStart(2, '0')} pieces
              </span>
              <button
                type="button"
                className={styles.scrollBtn}
                onClick={() => scrollArrivals(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll new arrivals left"
              >
                <ChevronLeft size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.scrollBtn}
                onClick={() => scrollArrivals(1)}
                disabled={!canScrollRight}
                aria-label="Scroll new arrivals right"
              >
                <ChevronRight size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>

          <div className={styles.arrivalsToolbar}>
            <div className={styles.filterBar} role="tablist" aria-label="Filter new arrivals">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.key}
                  className={`${styles.filterTab} ${
                    activeFilter === tab.key ? styles.filterTabActive : ''
                  }`}
                  onClick={() => setActiveFilter(tab.key)}
                >
                  <span>{tab.label}</span>
                  <span className={styles.filterCount}>{tabCounts[tab.key] || 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            ref={arrivalsRowRef}
            className={styles.arrivalsRow}
            onScroll={updateScrollControls}
            role="region"
            aria-label="New arrivals gallery"
          >
            {visibleArrivals.map((product) => (
              <div key={product.id} className={styles.arrivalsSlide}>
                <ArrivalGalleryCard product={product} />
              </div>
            ))}
          </div>

          <div className={styles.arrivalsBottom}>
            <div className={styles.progressTrack} aria-hidden="true">
              <div
                className={styles.progressFill}
                style={{ width: `${Math.max(18, Math.round(scrollProgress * 100))}%` }}
              />
            </div>
            <Link to="/collections" className={styles.btnSecondary}>
              Browse full catalogue
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          4. BOTANICAL COLLECTION (Ivory, 6-col model + 5-col copy & 2 products)
          ============================================================ */}
      <section className={`${styles.section} ${styles.ivory}`} aria-labelledby="botanical-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <ScrollReveal className={`${styles.col6} ${styles.botanicalMedia}`}>
              <img
                src="/assets/model1/m1_8247_final.webp"
                alt="Model wearing diamond ring, bangle, and necklace in burgundy gown"
                loading="lazy"
                decoding="async"
                width="960"
                height="1200"
              />
            </ScrollReveal>

            <ScrollReveal delay={80} className={styles.colStart8}>
              <div className={styles.splitCopy}>
                <p className={styles.eyebrow}>Botanical collection</p>
                <h2 id="botanical-heading" className={styles.h2}>
                  Leaf and petal forms in 18KT gold
                </h2>
                <p className={styles.body}>
                  Slim everyday rings shaped after olive leaves and flower petals, set with round brilliant diamonds.
                </p>
                <div className={styles.duoProducts}>
                  {botanicalProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <div style={{ paddingTop: 16 }}>
                  <Link to="/collections/rings" className={styles.btnPrimary}>
                    View all rings
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          7. ONE-OF-ONE ARCHIVE (Maroon, genuine unique pieces only)
          ============================================================ */}
      <section className={`${styles.section} ${styles.maroon}`} aria-labelledby="archive-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <ScrollReveal className={`${styles.col5} ${styles.splitCopy}`}>
              <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>One-of-one archive</p>
              <h2 id="archive-heading" className={`${styles.h2} ${styles.h2Light}`}>
                Designs that never repeat
              </h2>
              <p className={`${styles.body} ${styles.bodyLight}`}>
                Each piece in this archive is made once for a single owner and retired once sold.
              </p>
              <div className={styles.duoProducts}>
                {oneOfOneProducts.map((product) => (
                  <ProductCard key={product.id} product={product} darkSurface />
                ))}
              </div>
              <div style={{ paddingTop: 16 }}>
                <Link to="/exclusive-designs" className={styles.btnPrimaryLight}>
                  View the archive
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal scaleFrom={1.05} delay={80} className={`${styles.colStart7} ${styles.archiveMedia}`}>
              <img
                src="/assets/model1/m1_8306_final.webp"
                alt="One-of-one emerald and diamond necklace, earrings, and ring"
                loading="lazy"
                decoding="async"
                width="960"
                height="1200"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          8. PORTRAITS (Ivory, 5 asymmetric images, 16px gaps, aligned edges)
          ============================================================ */}
      <section className={`${styles.section} ${styles.ivory}`} aria-labelledby="portraits-heading">
        <div className={styles.container}>
          <ScrollReveal className={styles.sectionHeader}>
            <div className={styles.headerText}>
              <p className={styles.eyebrow}>Campaign</p>
              <h2 id="portraits-heading" className={styles.h2}>Portraits</h2>
              <p className={styles.body}>
                Highlights from our latest diamond campaigns, styled for evening and bridal wear.
              </p>
            </div>
            <Link to="/exclusive-collection" className={`${styles.textLink} ${styles.headerAction}`}>
              See exclusive collection
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <div className={styles.portraitsGrid}>
            {PORTRAITS.map((item, idx) => (
              <ScrollReveal key={item.src} delay={idx * 80} className={styles[item.cls]}>
                <Link to={item.to} className={styles.portraitTile} style={{ height: '100%' }}>
                  <img
                    src={item.src}
                    alt={item.caption}
                    loading="lazy"
                    decoding="async"
                    width="800"
                    height="1000"
                  />
                  <span className={styles.portraitCaption}>{item.caption}</span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          9. SHOWROOM VISIT (White, text 5 cols, image 7 cols)
          ============================================================ */}
      <section className={`${styles.section} ${styles.white}`} aria-labelledby="showroom-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <ScrollReveal className={`${styles.col5} ${styles.splitCopy}`}>
              <p className={styles.eyebrow}>Lucknow showroom</p>
              <h2 id="showroom-heading" className={styles.h2}>Visit our showroom</h2>
              <p className={styles.body}>
                See our grown diamonds in natural light during a private appointment at Mahanagar, Lucknow.
              </p>

              <div className={styles.showroomMeta}>
                <div className={styles.showroomRow}>
                  <MapPin size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>{SHOWROOM_ADDRESS}</span>
                </div>
                <div className={styles.showroomRow}>
                  <Phone size={18} strokeWidth={1.6} aria-hidden="true" />
                  <a
                    href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}
                    className={styles.showroomPhone}
                  >
                    {SHOWROOM_PHONE}
                  </a>
                </div>
              </div>

              <div className={styles.splitActions}>
                <a
                  href={buildWhatsAppUrl({ type: 'consultation' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  Book private viewing
                </a>
                <a
                  href={GOOGLE_MAPS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSecondary}
                >
                  Get directions
                </a>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80} className={`${styles.col7} ${styles.showroomMedia}`}>
              <img
                src="/assets/model2/m2_8339.webp"
                alt="Carats by Grace emerald and diamond high jewellery campaign"
                loading="lazy"
                decoding="async"
                width="1280"
                height="800"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
  );
}
