// src/pages/HomePage.jsx
// Carats by Grace — Cohesive Editorial Homepage
// Hero rebuilt as a face-safe film title card; Sections 2–9 use SectionReveal scroll animations.

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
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
import MiraScrollHero from '../components/editorial3d/MiraScrollHero';
import AtelierFilmStage from '../components/editorial3d/AtelierFilmStage';
import PromiseSection from '../components/home/PromiseSection';
import DiamondSpecsSection from '../components/home/DiamondSpecsSection';
import InstagramReelsSection from '../components/home/InstagramReelsSection';
import styles from './HomePage.module.css';

// Fixed unique product assignments so NO product appears in more than one section
const BOTANICAL_IDS = ['cg-new-olive-leaf-ring', 'cg-new-petal-bypass-ring'];
const ONE_OF_ONE_IDS = ['cg-new-dome-pave-bangle', 'cg-new-emerald-diamond-bracelet'];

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

/**
 * HeroStyles
 * Injects the new face-safe hero CSS once, scoped under `.cgHeroFilm`
 * so no external CSS file changes are required.
 */
function HeroStyles() {
  return (
    <style>{`
      .cgHeroFilm {
        position: relative;
        height: 320vh;
        background: #0a0a0a;
      }
      .cgHeroFilm .cgSticky {
        position: sticky;
        top: 0;
        height: 100vh;
        overflow: hidden;
        color: #f6f2ea;
      }
      .cgHeroFilm .cgBgWrap {
        position: absolute;
        inset: 0;
        z-index: 0;
        will-change: transform;
        transform-origin: center center;
      }
      .cgHeroFilm .cgBgImg {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
      }
      .cgHeroFilm .cgScrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(
          95% 80% at 0% 100%,
          rgba(8, 7, 6, 0.88) 0%,
          rgba(8, 7, 6, 0.62) 26%,
          rgba(8, 7, 6, 0.22) 50%,
          rgba(8, 7, 6, 0) 72%
        );
        will-change: opacity;
      }
      .cgHeroFilm .cgTopRail {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 4;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 24px;
        padding: clamp(18px, 2.6vw, 36px) clamp(20px, 4vw, 56px);
        background: linear-gradient(
          to bottom,
          rgba(0, 0, 0, 0.42) 0%,
          rgba(0, 0, 0, 0) 100%
        );
      }
      .cgHeroFilm .cgSlug {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        font-size: 10.5px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: rgba(246, 242, 234, 0.86);
        white-space: nowrap;
      }
      .cgHeroFilm .cgSlugDot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #d4b483;
        box-shadow: 0 0 10px rgba(212, 180, 131, 0.9);
      }
      .cgHeroFilm .cgStage {
        position: absolute;
        left: clamp(20px, 4vw, 56px);
        bottom: clamp(56px, 8vh, 96px);
        z-index: 4;
        max-width: min(560px, 52vw);
        display: flex;
        flex-direction: column;
        gap: clamp(10px, 1.2vw, 16px);
        perspective: 1200px;
      }
      .cgHeroFilm .cgKicker {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-size: 10.5px;
        letter-spacing: 0.26em;
        text-transform: uppercase;
        color: #d4b483;
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgKicker::before {
        content: "";
        width: 22px;
        height: 1px;
        background: #d4b483;
      }
      .cgHeroFilm .cgTitle {
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.04em;
        font-family: "Cormorant Garamond", "Playfair Display", Georgia, serif;
        font-weight: 400;
        font-size: clamp(2.1rem, 4.6vw, 4rem);
        line-height: 1.02;
        letter-spacing: -0.012em;
        color: #f6f2ea;
        text-shadow: 0 2px 26px rgba(0, 0, 0, 0.4);
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgTitleLine {
        display: block;
      }
      .cgHeroFilm .cgTitleItalic {
        font-style: italic;
        color: #e7d3ad;
      }
      .cgHeroFilm .cgRule {
        width: 96px;
        height: 1px;
        background: linear-gradient(
          to right,
          #d4b483 0%,
          rgba(212, 180, 131, 0) 100%
        );
        transform-origin: left center;
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgSub {
        margin: 0;
        max-width: 40ch;
        font-size: clamp(0.86rem, 0.98vw, 0.96rem);
        line-height: 1.62;
        color: rgba(246, 242, 234, 0.86);
        text-shadow: 0 1px 14px rgba(0, 0, 0, 0.5);
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgCtas {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 18px;
        margin-top: 2px;
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgBtnPrimary {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 14px 24px;
        background: #f6f2ea;
        color: #0f0d0b;
        font-size: 11.5px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        text-decoration: none;
        border-radius: 2px;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
          background 0.3s ease, box-shadow 0.3s ease;
        box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.7);
      }
      .cgHeroFilm .cgBtnPrimary:hover {
        transform: translateY(-2px);
        background: #ffffff;
        box-shadow: 0 16px 38px -14px rgba(0, 0, 0, 0.8);
      }
      .cgHeroFilm .cgBtnPrimary svg {
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .cgHeroFilm .cgBtnPrimary:hover svg {
        transform: translateX(3px);
      }
      .cgHeroFilm .cgBtnText {
        display: inline-flex;
        align-items: center;
        padding: 6px 0;
        color: #f6f2ea;
        font-size: 11.5px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        text-decoration: none;
        border-bottom: 1px solid rgba(246, 242, 234, 0.42);
        transition: color 0.3s ease, border-color 0.3s ease;
      }
      .cgHeroFilm .cgBtnText:hover {
        color: #e7d3ad;
        border-bottom-color: #d4b483;
      }
      .cgHeroFilm .cgCue {
        position: absolute;
        left: 50%;
        bottom: clamp(16px, 2.4vh, 26px);
        transform: translate(-50%, 0);
        z-index: 5;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        color: rgba(246, 242, 234, 0.68);
        font-size: 9.5px;
        letter-spacing: 0.34em;
        text-transform: uppercase;
        pointer-events: none;
        will-change: transform, opacity;
      }
      .cgHeroFilm .cgCueLabel {
        display: block;
      }
      .cgHeroFilm .cgCueLine {
        position: relative;
        width: 1px;
        height: 46px;
        background: rgba(246, 242, 234, 0.22);
        overflow: hidden;
      }
      .cgHeroFilm .cgCueLine::after {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 42%;
        background: linear-gradient(to bottom, rgba(212, 180, 131, 0), #d4b483);
        animation: cgCueTravel 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
      }
      @keyframes cgCueTravel {
        0%   { transform: translateY(-100%); opacity: 0; }
        35%  { opacity: 1; }
        100% { transform: translateY(280%); opacity: 0; }
      }
      .cgHeroFilm.cgReduced .cgCueLine::after {
        animation: none;
      }
      @media (max-width: 760px) {
        .cgHeroFilm .cgTopRail {
          padding: 16px 20px;
        }
        .cgHeroFilm .cgSlug {
          font-size: 9px;
          letter-spacing: 0.16em;
        }
        .cgHeroFilm .cgSlug:last-child {
          display: none;
        }
        .cgHeroFilm .cgStage {
          left: 20px;
          right: 20px;
          bottom: 68px;
          max-width: none;
        }
        .cgHeroFilm .cgTitle {
          font-size: clamp(1.9rem, 8.4vw, 2.7rem);
        }
        .cgHeroFilm .cgCtas {
          gap: 14px;
        }
        .cgHeroFilm .cgBtnPrimary {
          padding: 13px 20px;
        }
      }
    `}</style>
  );
}

/**
 * SectionReveal
 * Wraps a block in a scroll-triggered reveal with a configurable
 * direction and easing. Falls back gracefully when reduced motion is on.
 */
function SectionReveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  duration = 0.9,
  distance = 40,
  direction = 'up', // 'up' | 'down' | 'left' | 'right' | 'none'
  scaleFrom = 1,
  once = true,
  threshold = 0.18,
  style,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  const getTransform = () => {
    if (visible) return 'translate3d(0, 0, 0) scale(1)';
    switch (direction) {
      case 'up':
        return `translate3d(0, ${distance}px, 0) scale(${scaleFrom})`;
      case 'down':
        return `translate3d(0, -${distance}px, 0) scale(${scaleFrom})`;
      case 'left':
        return `translate3d(${distance}px, 0, 0) scale(${scaleFrom})`;
      case 'right':
        return `translate3d(-${distance}px, 0, 0) scale(${scaleFrom})`;
      case 'none':
        return `scale(${scaleFrom})`;
      default:
        return `translate3d(0, ${distance}px, 0) scale(${scaleFrom})`;
    }
  };

  return (
    <Tag
      ref={ref}
      className={`${styles.sectionReveal} ${visible ? styles.sectionRevealVisible : ''} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: `${duration}s`,
        transform: getTransform(),
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

function ArrivalGalleryCard({ product }) {
  const images = product.images?.length ? product.images : [];
  const [angleIdx, setAngleIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const currentSrc = images[angleIdx] || images[0];

  useEffect(() => {
    if (!hovered || images.length <= 1) return undefined;
    setAngleIdx((prev) => (prev + 1) % images.length);
    if (images.length <= 2) return undefined;
    const id = window.setInterval(() => {
      setAngleIdx((prev) => (prev + 1) % images.length);
    }, 1400);
    return () => window.clearInterval(id);
  }, [hovered, images.length]);

  return (
    <article
      className={styles.arrivalCard}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setAngleIdx(0);
      }}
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
          <div className={styles.arrivalBars} role="group" aria-label="Switch product angle">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View angle ${idx + 1} of ${product.name}`}
                aria-pressed={idx === angleIdx}
                className={`${styles.arrivalBar} ${idx === angleIdx ? styles.arrivalBarActive : ''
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
        <p className={`${styles.cardMeta} ${darkSurface ? styles.cardMetaLight : ''}`}>
          {product.metal} · {product.diamondShape}
        </p>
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
  const [scrollProgress, setScrollProgress] = useState(0);

  const visibleArrivals = useMemo(() => {
    return activeFilter === 'all'
      ? arrivalsPool
      : arrivalsPool.filter((p) => p.category === activeFilter);
  }, [activeFilter, arrivalsPool]);

  const updateScrollProgress = () => {
    const el = arrivalsRowRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  };

  useEffect(() => {
    const el = arrivalsRowRef.current;
    if (!el) return undefined;
    el.scrollLeft = 0;
    const id = requestAnimationFrame(updateScrollProgress);
    const onResize = () => updateScrollProgress();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', onResize);
    };
  }, [activeFilter, visibleArrivals.length]);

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
      <HeroStyles />

      {/* ============================================================
          1. HERO — face-safe film title card
          ============================================================ */}
      <section
        ref={heroTrackRef}
        className={`cgHeroFilm ${reduceMotion ? 'cgReduced' : ''}`}
        aria-label="Carats by Grace featured film"
      >
        <div className="cgSticky">
          <div ref={heroBgRef} className="cgBgWrap">
            {reduceMotion ? (
              <img
                src={isMobileHero ? HERO_ASSETS.posterMobile : HERO_ASSETS.posterDesktop}
                alt="Carats by Grace grown diamond fine jewellery"
                className="cgBgImg"
              />
            ) : (
              <video
                key={isMobileHero ? 'hero-mobile' : 'hero-desktop'}
                src={isMobileHero ? HERO_ASSETS.videoMobile : HERO_ASSETS.videoDesktop}
                poster={isMobileHero ? HERO_ASSETS.posterMobile : HERO_ASSETS.posterDesktop}
                className="cgBgImg"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
              />
            )}
          </div>

          <div ref={heroScrimRef} className="cgScrim" aria-hidden="true" />

          <div className="cgTopRail" aria-hidden="true">
            <span className="cgSlug">
              <span className="cgSlugDot" />
              Mahanagar, Lucknow
            </span>
            <span className="cgSlug">IGI Certified · 18KT Gold</span>
          </div>

          <div className="cgStage">
            <span ref={heroKickerRef} className="cgKicker">
              New studio release
            </span>

            <h1 ref={heroTitleRef} className="cgTitle">
              <span className="cgTitleLine">Quiet radiance,</span>
              <span className="cgTitleLine cgTitleItalic">sculpted to endure.</span>
            </h1>

            <div ref={heroRuleRef} className="cgRule" aria-hidden="true" />

            <p ref={heroSubRef} className="cgSub">
              IGI-certified grown diamond rings, hinged bangles, bracelets and
              floral studs — set in BIS-hallmarked 18KT gold.
            </p>

            <div ref={heroCtasRef} className="cgCtas">
              <a href="#new-arrivals" className="cgBtnPrimary">
                Explore the new edit
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              <Link to="/contact" className="cgBtnText">
                Book a private visit
              </Link>
            </div>
          </div>

          <div ref={heroCueRef} className="cgCue" aria-hidden="true">
            <span className="cgCueLabel">Scroll</span>
            <span className="cgCueLine" />
          </div>
        </div>
      </section>

      {/* ============================================================
          2. SCROLL-TRIGGERED BENTO HERO SHOWCASE
          ============================================================ */}
      <MiraScrollHero />

      {/* ============================================================
          3. FEEL THE FIRE × EXPLORE BY CATEGORY (Combined Film Stage)
          ============================================================ */}
      <AtelierFilmStage showCategories />

      {/* ============================================================
          3. NEW ARRIVALS (White, clean editorial gallery carousel)
          ============================================================ */}
      <section
        id="new-arrivals"
        className={`${styles.section} ${styles.white}`}
        aria-labelledby="arrivals-heading"
      >
        <div className={styles.container}>
          <SectionReveal direction="up" distance={28} className={styles.sectionHeader}>
            <div className={styles.headerText}>
              <p className={styles.eyebrow}>Latest release</p>
              <h2 id="arrivals-heading" className={styles.h2}>New arrivals</h2>
            </div>
            <Link to="/collections" className={`${styles.textLink} ${styles.headerAction}`}>
              Browse full catalogue
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </SectionReveal>

          <SectionReveal delay={80} direction="up" distance={20} className={styles.arrivalsToolbar}>
            <div className={styles.filterBar} role="tablist" aria-label="Filter new arrivals">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.key}
                  className={`${styles.filterTab} ${activeFilter === tab.key ? styles.filterTabActive : ''
                    }`}
                  onClick={() => setActiveFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </SectionReveal>

          <SectionReveal delay={140} direction="up" distance={40}>
            <div
              ref={arrivalsRowRef}
              className={styles.arrivalsRow}
              onScroll={updateScrollProgress}
              role="region"
              aria-label="New arrivals gallery"
            >
              {visibleArrivals.map((product) => (
                <div key={product.id} className={styles.arrivalsSlide}>
                  <ArrivalGalleryCard product={product} />
                </div>
              ))}
            </div>
          </SectionReveal>

          <SectionReveal delay={200} direction="up" distance={16} className={styles.arrivalsBottom}>
            <div className={styles.progressTrack} aria-hidden="true">
              <div
                className={styles.progressFill}
                style={{ width: `${Math.max(18, Math.round(scrollProgress * 100))}%` }}
              />
            </div>
            <Link to="/collections" className={styles.btnSecondary}>
              Browse full catalogue
            </Link>
          </SectionReveal>
        </div>
      </section>

      {/* ============================================================
          CARATS BY GRACE PROMISE (Burgundy 3-column / mobile scroll cards)
          ============================================================ */}
      <PromiseSection />

      {/* ============================================================
          4. BOTANICAL COLLECTION (Ivory, 6-col model + 5-col copy & 2 products)
          ============================================================ */}
      <section className={`${styles.section} ${styles.ivory}`} aria-labelledby="botanical-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <SectionReveal
              direction="right"
              distance={60}
              scaleFrom={1.05}
              duration={1.05}
              className={`${styles.col6} ${styles.botanicalMedia}`}
            >
              <img
                src="/assets/model1/m1_8247_final.webp"
                alt="Model wearing diamond ring, bangle, and necklace in burgundy gown"
                loading="lazy"
                decoding="async"
                width="960"
                height="1200"
              />
            </SectionReveal>

            <div className={styles.colStart8}>
              <div className={styles.splitCopy}>
                <SectionReveal direction="left" distance={50} delay={60} className={styles.splitCopy}>
                  <p className={styles.eyebrow}>Botanical collection</p>
                  <h2 id="botanical-heading" className={styles.h2}>
                    Leaf and petal forms in 18KT gold
                  </h2>
                  <p className={styles.body}>
                    Slim everyday rings shaped after olive leaves and flower petals, set with round brilliant diamonds.
                  </p>
                </SectionReveal>
                <div className={styles.duoProducts}>
                  {botanicalProducts.map((product, idx) => (
                    <SectionReveal key={product.id} direction="up" distance={36} delay={150 + idx * 90}>
                      <ProductCard product={product} />
                    </SectionReveal>
                  ))}
                </div>
                <SectionReveal delay={280} direction="up" distance={16} style={{ paddingTop: 16 }}>
                  <Link to="/collections/rings" className={styles.btnPrimary}>
                    View all rings
                  </Link>
                </SectionReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          7. ONE-OF-ONE ARCHIVE (Maroon, genuine unique pieces only)
          ============================================================ */}
      <section className={`${styles.section} ${styles.maroon}`} aria-labelledby="archive-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <div className={`${styles.col5} ${styles.splitCopy}`}>
              <SectionReveal direction="right" distance={50} className={styles.splitCopy}>
                <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>One-of-one archive</p>
                <h2 id="archive-heading" className={`${styles.h2} ${styles.h2Light}`}>
                  Designs that never repeat
                </h2>
                <p className={`${styles.body} ${styles.bodyLight}`}>
                  Each piece in this archive is made once for a single owner and retired once sold.
                </p>
              </SectionReveal>
              <div className={styles.duoProducts}>
                {oneOfOneProducts.map((product, idx) => (
                  <SectionReveal key={product.id} direction="up" distance={36} delay={110 + idx * 90}>
                    <ProductCard product={product} darkSurface />
                  </SectionReveal>
                ))}
              </div>
              <SectionReveal delay={250} direction="up" distance={16} style={{ paddingTop: 16 }}>
                <Link to="/exclusive-designs" className={styles.btnPrimaryLight}>
                  View the archive
                </Link>
              </SectionReveal>
            </div>

            <SectionReveal
              direction="left"
              distance={60}
              scaleFrom={1.06}
              delay={120}
              duration={1.1}
              className={`${styles.colStart7} ${styles.archiveMedia}`}
            >
              <img
                src="/assets/model1/m1_8306_final.webp"
                alt="One-of-one emerald and diamond necklace, earrings, and ring"
                loading="lazy"
                decoding="async"
                width="960"
                height="1200"
              />
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          8. PORTRAITS (Ivory, 5 asymmetric images, 16px gaps, aligned edges)
          ============================================================ */}
      <section className={`${styles.section} ${styles.ivory}`} aria-labelledby="portraits-heading">
        <div className={styles.container}>
          <SectionReveal direction="up" distance={28} className={styles.sectionHeader}>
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
          </SectionReveal>

          <div className={styles.portraitsGrid}>
            {PORTRAITS.map((item, idx) => (
              <SectionReveal
                key={item.src}
                delay={idx * 90}
                direction={idx % 2 === 0 ? 'up' : 'down'}
                distance={40}
                scaleFrom={1.04}
                duration={0.95}
                className={styles[item.cls]}
              >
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
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          DIAMOND STANDARDS (Ivory off-white radial callout section)
          ============================================================ */}
      <DiamondSpecsSection />

      {/* ============================================================
          7. SHOWROOM VISIT (White, text 5 cols, image 7 cols)
          ============================================================ */}
      <section className={`${styles.section} ${styles.white}`} aria-labelledby="showroom-heading">
        <div className={styles.container}>
          <div className={styles.grid12}>
            <div className={`${styles.col5} ${styles.splitCopy}`}>
              <SectionReveal direction="right" distance={50} className={styles.splitCopy}>
                <p className={styles.eyebrow}>Lucknow showroom</p>
                <h2 id="showroom-heading" className={styles.h2}>Visit our showroom</h2>
                <p className={styles.body}>
                  See our grown diamonds in natural light during a private appointment at Mahanagar, Lucknow.
                </p>
              </SectionReveal>

              <SectionReveal delay={100} direction="right" distance={30} className={styles.showroomMeta}>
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
              </SectionReveal>

              <SectionReveal delay={180} direction="up" distance={16} className={styles.splitActions}>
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
              </SectionReveal>
            </div>

            <SectionReveal
              direction="left"
              distance={60}
              scaleFrom={1.05}
              delay={120}
              duration={1.05}
              className={`${styles.col7} ${styles.showroomMedia}`}
            >
              <img
                src="/assets/model2/m2_8339.webp"
                alt="Carats by Grace emerald and diamond high jewellery campaign"
                loading="lazy"
                decoding="async"
                width="1280"
                height="800"
              />
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          8. INSTAGRAM REELS (Ivory, 6 embedded reels just before Footer)
          ============================================================ */}
      <InstagramReelsSection />
    </main>
  );
}