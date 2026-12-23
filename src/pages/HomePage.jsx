// src/pages/HomePage.jsx
// Carats by Grace — Recreated Luxury Editorial Homepage
// Cohesive alternating rhythm · Restrained 3D perspective banners · Zero clutter

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Box,
  CircleDollarSign,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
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
import Tilt3DStage from '../components/home/Tilt3DStage';
import styles from './HomePage.module.css';

const FILTER_TABS = [
  { key: 'all', label: 'All new pieces' },
  { key: 'rings', label: 'Rings' },
  { key: 'bangles', label: 'Bangles' },
  { key: 'bracelets', label: 'Bracelets' },
  { key: 'earrings', label: 'Earrings' },
];

const SILHOUETTES = [
  { name: 'Rings', slug: 'rings', img: '/assets/model1/m1_8252_final.webp' },
  { name: 'Bangles', slug: 'bangles', img: '/assets/model1/m1_8256_final.webp' },
  { name: 'Bracelets', slug: 'bracelets', img: '/assets/model2/m2_8124.webp' },
  { name: 'Earrings', slug: 'earrings', img: '/assets/model1/m1_8440_final.webp' },
  { name: 'Necklaces', slug: 'necklaces', img: '/assets/model2/cg_jewellers8471.webp' },
  { name: 'Pendants', slug: 'pendants', img: '/assets/model1/m1_8444_final.webp' },
];

const LOOKBOOK_FRAMES = [
  {
    src: '/assets/model2/m2_8090.webp',
    caption: 'The Nocturne Edit',
    to: '/collections/the-nocturne-edit',
    spanClass: 'lookA',
  },
  {
    src: '/assets/model1/m1_8403_final.webp',
    caption: 'Evenings in Rose & Gold',
    to: '/collections/necklaces',
    spanClass: 'lookB',
  },
  {
    src: '/assets/model2/m2_8153.webp',
    caption: 'Architectural Rings',
    to: '/collections/rings',
    spanClass: 'lookC',
  },
  {
    src: '/assets/model2/m2_8365.webp',
    caption: 'Emerald & Diamond Suites',
    to: '/collections/the-empress',
    spanClass: 'lookD',
  },
  {
    src: '/assets/model1/m1_8446_final.webp',
    caption: 'Signature Bridal Layering',
    to: '/collections',
    spanClass: 'lookE',
  },
];

function StudioProductCard({ product }) {
  const images = product.images?.length ? product.images : [];
  const [angleIdx, setAngleIdx] = useState(0);
  const currentSrc = images[angleIdx] || images[0];

  return (
    <Link
      to={`/products/${product.slug}`}
      className={styles.productCard}
      onMouseEnter={() => {
        if (images.length > 1) setAngleIdx(1);
      }}
      onMouseLeave={() => setAngleIdx(0)}
    >
      <div className={styles.productMedia}>
        <img
          src={currentSrc}
          alt={product.name}
          className={styles.productImg}
          loading="lazy"
        />
        {images.length > 1 && (
          <>
            <span className={styles.angleCountPill}>{images.length} angles</span>
            <div className={styles.cardAngles}>
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View angle ${idx + 1} of ${product.name}`}
                  className={`${styles.cardAngleDot} ${
                    idx === angleIdx ? styles.cardAngleDotActive : ''
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setAngleIdx(idx);
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className={styles.productInfo}>
        <h3 className={styles.productName}>{product.name}</h3>
        <p className={styles.productMeta}>
          {product.metal} · {product.diamondShape}
        </p>
      </div>
    </Link>
  );
}

export default function HomePage() {
  useDocumentTitle('Carats by Grace — Grown Diamond Fine Jewellery Atelier');

  const catalog = useMemo(() => getStoredProducts(), []);
  const newStudioProducts = useMemo(
    () => catalog.filter((p) => p.isStudioNew),
    [catalog]
  );

  const multiAngleProducts = useMemo(
    () => newStudioProducts.filter((p) => (p.images?.length || 0) > 1),
    [newStudioProducts]
  );

  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedInspectIdx, setSelectedInspectIdx] = useState(0);
  const [inspectAngleIdx, setInspectAngleIdx] = useState(0);
  const [isMobileHero, setIsMobileHero] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Scroll-linked 3D hero refs (updated directly via rAF for 60fps smoothness)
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

      // Background subtle 3D zoom-back + scrim deepen
      if (heroBgRef.current) {
        const bgScale = 1 + p * 0.065;
        heroBgRef.current.style.transform = `translate3d(0, 0, 0) scale(${bgScale.toFixed(4)})`;
      }
      if (heroScrimRef.current) {
        heroScrimRef.current.style.opacity = (seg(p, 0.04, 0.56) * 0.82).toFixed(3);
      }

      // Scroll cue fades out right away
      if (heroCueRef.current) {
        const cueOut = seg(p, 0.0, 0.14);
        heroCueRef.current.style.opacity = (1 - cueOut).toFixed(3);
        heroCueRef.current.style.transform = `translate(-50%, ${(cueOut * 16).toFixed(1)}px)`;
      }

      // Kicker enters from the left in 3D
      if (heroKickerRef.current) {
        const t = seg(p, 0.08, 0.42);
        const inv = 1 - t;
        heroKickerRef.current.style.opacity = t.toFixed(3);
        heroKickerRef.current.style.transform = `translate3d(${(-inv * 90).toFixed(1)}px, 0, ${(-inv * 110).toFixed(1)}px) rotateY(${(inv * 22).toFixed(2)}deg)`;
      }

      // Main headline swings in powerfully from the left in 3D
      if (heroTitleRef.current) {
        const t = seg(p, 0.16, 0.54);
        const inv = 1 - t;
        heroTitleRef.current.style.opacity = t.toFixed(3);
        heroTitleRef.current.style.transform = `translate3d(${(-inv * 150).toFixed(1)}px, 0, ${(-inv * 180).toFixed(1)}px) rotateY(${(inv * 28).toFixed(2)}deg)`;
      }

      // Champagne hairline expands from center
      if (heroRuleRef.current) {
        const t = seg(p, 0.34, 0.66);
        heroRuleRef.current.style.opacity = t.toFixed(3);
        heroRuleRef.current.style.transform = `scaleX(${t.toFixed(3)})`;
      }

      // Subtitle swings in from the right in 3D
      if (heroSubRef.current) {
        const t = seg(p, 0.28, 0.64);
        const inv = 1 - t;
        heroSubRef.current.style.opacity = t.toFixed(3);
        heroSubRef.current.style.transform = `translate3d(${(inv * 150).toFixed(1)}px, 0, ${(-inv * 180).toFixed(1)}px) rotateY(${(-inv * 28).toFixed(2)}deg)`;
      }

      // Action buttons tilt up forward in 3D and become clickable once revealed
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

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'all') return newStudioProducts;
    return newStudioProducts.filter((p) => p.category === activeFilter);
  }, [activeFilter, newStudioProducts]);

  const duoRingA = catalog.find((p) => p.id === 'cg-new-olive-leaf-ring') || newStudioProducts[0];
  const duoRingB = catalog.find((p) => p.id === 'cg-new-petal-bypass-ring') || newStudioProducts[1];

  const vaultPieceA =
    catalog.find((p) => p.id === 'cg-new-marquise-toi-et-moi-ring') || newStudioProducts[0];
  const vaultPieceB =
    catalog.find((p) => p.id === 'cg-new-emerald-diamond-bracelet') || newStudioProducts[1];

  const atelierCardA =
    catalog.find((p) => p.id === 'cg-new-dome-pave-bangle') || newStudioProducts[0];
  const atelierCardB =
    catalog.find((p) => p.id === 'cg-new-emerald-diamond-bracelet') || newStudioProducts[1];
  const atelierCardC =
    catalog.find((p) => p.id === 'cg-new-pear-floral-studs') || newStudioProducts[2];

  const activeInspect = multiAngleProducts[selectedInspectIdx] || multiAngleProducts[0];
  const activeInspectImages = activeInspect?.images || [];

  const handleSelectInspect = (idx) => {
    setSelectedInspectIdx(idx);
    setInspectAngleIdx(0);
  };

  return (
    <main className={styles.page}>
      {/* ============================================================
          1. HERO — FULL-BLEED VIDEO WITH SCROLL-LINKED 3D TEXT REVEAL
          (Pure video on load; no product card; text enters in 3D on scroll)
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
                alt="Carats by Grace fine grown diamond jewellery"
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
              rings, hinged bangles, bracelets, and floral studs — captured from
              every angle and crafted in BIS-hallmarked 18KT gold.
            </p>
            <div
              ref={heroCtasRef}
              className={`${styles.heroCtas} ${styles.heroAnimItem}`}
            >
              <a href="#new-release" className={styles.btnGold}>
                Explore the new edit
                <ArrowRight size={16} />
              </a>
              <Link to="/atelier" className={styles.btnGhostLight}>
                <Box size={16} />
                Enter 3D Atelier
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
          2. NEW STUDIO ARRIVALS (All 13 Grouped New Creations)
          ============================================================ */}
      <section
        id="new-release"
        className={`${styles.section} ${styles.sectionIvory}`}
      >
        <div className={styles.wrap}>
          <div className={styles.sectionHeadRow}>
            <div>
              <span className={styles.kicker}>Atelier release</span>
              <h2 className={styles.heading}>New studio arrivals</h2>
              <p className={styles.lead}>
                Thirteen newly photographed creations, with multi-angle studio
                views grouped directly inside each piece.
              </p>
            </div>
            <Link to="/collections" className={styles.btnOutline}>
              Browse full catalogue
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.filterTabs} role="tablist" aria-label="Filter new arrivals">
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
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.productGrid}>
            {filteredProducts.map((product) => (
              <StudioProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. 3D COUTURE × STUDIO DUO BANNER
          ============================================================ */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.wrap}>
          <div className={styles.duoGrid}>
            <div className={styles.duoMediaStack}>
              <Tilt3DStage className={styles.duoMainStage} maxTilt={5}>
                <img
                  src="/assets/model1/m1_8247_final.webp"
                  alt="Model wearing Carats by Grace diamond suite in burgundy couture"
                  className={styles.duoMainImg}
                  loading="lazy"
                />
              </Tilt3DStage>
              <Tilt3DStage className={styles.duoInset} maxTilt={6}>
                <img
                  src="/assets/model1/m1_8252_final.webp"
                  alt="Close-up diamond cocktail ring and choker"
                  loading="lazy"
                />
              </Tilt3DStage>
            </div>

            <div>
              <span className={styles.kicker}>Sculpted for movement</span>
              <h2 className={styles.heading}>
                Botanical light in 18KT gold.
              </h2>
              <p className={styles.lead}>
                Balanced proportions and airy openwork galleries allow every
                diamond to gather light naturally—whether worn quietly during
                the day or layered beside couture silk at dusk.
              </p>

              <div className={styles.duoMiniProducts}>
                {[duoRingA, duoRingB].filter(Boolean).map((ring) => (
                  <Link
                    key={ring.id}
                    to={`/products/${ring.slug}`}
                    className={styles.duoMiniCard}
                  >
                    <div className={styles.duoMiniImgWrap}>
                      <img src={ring.images[0]} alt={ring.name} loading="lazy" />
                    </div>
                    <div className={styles.duoMiniBody}>
                      <h3 className={styles.duoMiniTitle}>{ring.name}</h3>
                      <p className={styles.duoMiniSub}>{ring.metal}</p>
                    </div>
                  </Link>
                ))}
              </div>

              <Link to="/collections/rings" className={styles.btnSolid}>
                Explore all rings
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          4. FULL-BLEED 3D WALKABLE ATELIER BANNER
          ============================================================ */}
      <section className={styles.atelierBanner} aria-label="Interactive 3D Atelier">
        <img
          src="/assets/model2/m2_8371.webp"
          alt="Emerald and diamond high jewellery campaign"
          className={styles.atelierBg}
          loading="lazy"
        />
        <div className={styles.atelierScrim} aria-hidden="true" />

        <div className={styles.atelierInner}>
          <div className={styles.atelierCardsWrap}>
            {atelierCardA && (
              <Link
                to={`/atelier?piece=${atelierCardA.id}`}
                className={`${styles.atelierFloatCard} ${styles.floatA}`}
              >
                <img src={atelierCardA.images[0]} alt={atelierCardA.name} loading="lazy" />
                <span className={styles.atelierFloatCaption}>Dome Pavé Bangle</span>
              </Link>
            )}
            {atelierCardB && (
              <Link
                to={`/atelier?piece=${atelierCardB.id}`}
                className={`${styles.atelierFloatCard} ${styles.floatB}`}
              >
                <img src={atelierCardB.images[0]} alt={atelierCardB.name} loading="lazy" />
                <span className={styles.atelierFloatCaption}>Verdi Emerald Bracelet</span>
              </Link>
            )}
            {atelierCardC && (
              <Link
                to={`/atelier?piece=${atelierCardC.id}`}
                className={`${styles.atelierFloatCard} ${styles.floatC}`}
              >
                <img src={atelierCardC.images[0]} alt={atelierCardC.name} loading="lazy" />
                <span className={styles.atelierFloatCaption}>Solaris Floral Studs</span>
              </Link>
            )}
          </div>

          <div className={styles.atelierCopy}>
            <span className={`${styles.kicker} ${styles.kickerLight}`}>
              Interactive virtual salon
            </span>
            <h2 className={`${styles.heading} ${styles.headingLight}`}>
              Walk our diamond atelier in 3D.
            </h2>
            <p className={`${styles.lead} ${styles.leadLight}`}>
              Step inside our digital boutique to explore every newly added ring,
              hinged bangle, emerald tennis bracelet, and floral stud inside its
              own glass vitrine—complete with multi-angle studio previews.
            </p>
            <div className={styles.atelierActions}>
              <Link to="/atelier" className={styles.btnGold}>
                <Box size={16} />
                Enter 3D Atelier
              </Link>
              <Link to="/contact" className={styles.btnGhostLight}>
                Book a private viewing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          5. SHOP BY SILHOUETTE (Clean 6-Column Strip)
          ============================================================ */}
      <section className={`${styles.section} ${styles.sectionIvory}`}>
        <div className={styles.wrap}>
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
            <span className={styles.kicker}>Curated silhouettes</span>
            <h2 className={styles.heading}>Explore by category</h2>
          </div>

          <div className={styles.silhouetteGrid}>
            {SILHOUETTES.map((item) => (
              <Link
                key={item.slug}
                to={`/collections/${item.slug}`}
                className={styles.silhouetteCard}
              >
                <div className={styles.silhouetteThumb}>
                  <img src={item.img} alt={item.name} loading="lazy" />
                </div>
                <h3 className={styles.silhouetteName}>{item.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          6. MULTI-ANGLE 3D INSPECTION STAGE
          ============================================================ */}
      {activeInspect && (
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.wrap}>
            <div className={styles.angleGrid}>
              <div>
                <span className={styles.kicker}>Every clasp and profile</span>
                <h2 className={styles.heading}>Inspect from every angle.</h2>
                <p className={styles.lead}>
                  Select a creation below to tilt the studio plate in 3D and
                  switch cleanly between front, standing profile, and open-clasp
                  photographs.
                </p>

                <div className={styles.angleList}>
                  {multiAngleProducts.map((piece, idx) => (
                    <button
                      key={piece.id}
                      type="button"
                      className={`${styles.angleListItem} ${
                        idx === selectedInspectIdx ? styles.angleListItemActive : ''
                      }`}
                      onClick={() => handleSelectInspect(idx)}
                    >
                      <div>
                        <span className={styles.angleItemName}>{piece.name}</span>
                        <span className={styles.angleItemSub}>
                          {piece.metal} · {piece.images.length} studio angles
                        </span>
                      </div>
                      <ArrowRight size={16} />
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.angleStageOuter}>
                <Tilt3DStage
                  className={styles.angleStageCard}
                  maxTilt={9}
                  perspective={1100}
                  glareColor="rgba(198, 161, 91, 0.22)"
                >
                  <img
                    src={activeInspectImages[inspectAngleIdx] || activeInspectImages[0]}
                    alt={`${activeInspect.name} — angle ${inspectAngleIdx + 1}`}
                    className={styles.angleStageImg}
                  />
                </Tilt3DStage>

                <div className={styles.angleControls}>
                  <div className={styles.angleThumbs}>
                    {activeInspectImages.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        aria-label={`Show angle ${idx + 1}`}
                        className={`${styles.angleThumbBtn} ${
                          idx === inspectAngleIdx ? styles.angleThumbBtnActive : ''
                        }`}
                        onClick={() => setInspectAngleIdx(idx)}
                      >
                        <img src={src} alt="" />
                      </button>
                    ))}
                  </div>

                  <div className={styles.angleLinks}>
                    <Link
                      to={`/products/${activeInspect.slug}`}
                      className={styles.textAction}
                    >
                      Open product page
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to={`/atelier?piece=${activeInspect.id}`}
                      className={styles.textAction}
                    >
                      View in 3D Atelier
                      <Box size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          7. ONE-OF-ONE PRIVATE VAULT (Wine-Deep Band)
          ============================================================ */}
      <section className={`${styles.section} ${styles.sectionWine}`}>
        <div className={styles.wrap}>
          <div className={styles.vaultGrid}>
            <div>
              <span className={`${styles.kicker} ${styles.kickerLight}`}>
                One design, one owner
              </span>
              <h2 className={`${styles.heading} ${styles.headingLight}`}>
                Designs that never repeat.
              </h2>
              <p className={`${styles.lead} ${styles.leadLight}`}>
                Our archive pieces are conceived as singular works of artistry.
                Once a creation finds its owner, it is retired from our benches
                permanently.
              </p>
              <blockquote className={styles.vaultQuote}>
                “True luxury isn’t owning something rare—it’s owning something
                no one else can.”
              </blockquote>
              <Link to="/exclusive-designs" className={styles.btnGold}>
                Explore exclusive archive
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className={styles.vaultVisuals}>
              <Tilt3DStage className={styles.vaultHeroStage} maxTilt={5}>
                <img
                  src="/assets/model1/m1_8306_final.webp"
                  alt="One-of-one emerald and diamond haute joaillerie"
                  loading="lazy"
                />
              </Tilt3DStage>

              <div className={styles.vaultSideCol}>
                {[vaultPieceA, vaultPieceB].filter(Boolean).map((piece) => (
                  <Link
                    key={piece.id}
                    to={`/products/${piece.slug}`}
                    className={styles.vaultPieceCard}
                  >
                    <img src={piece.images[0]} alt={piece.name} loading="lazy" />
                    <span className={styles.vaultPieceName}>{piece.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          8. THE ATELIER LOOKBOOK (Model 1 & Model 2 Portraits)
          ============================================================ */}
      <section className={`${styles.section} ${styles.sectionIvory}`}>
        <div className={styles.wrap}>
          <div className={styles.sectionHeadRow}>
            <div>
              <span className={styles.kicker}>Editorial archive</span>
              <h2 className={styles.heading}>Portraits of grace</h2>
              <p className={styles.lead}>
                A quiet look across our signature diamond campaigns—captured in
                warm studio light.
              </p>
            </div>
            <Link to="/exclusive-collection" className={styles.btnOutline}>
              View exclusive collection
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.lookbookGrid}>
            {LOOKBOOK_FRAMES.map((frame) => (
              <Tilt3DStage
                key={frame.src}
                className={`${styles.lookTile} ${styles[frame.spanClass]}`}
                maxTilt={4}
                glareColor="rgba(255, 244, 222, 0.16)"
              >
                <Link
                  to={frame.to}
                  style={{ display: 'block', width: '100%', height: '100%' }}
                >
                  <img src={frame.src} alt={frame.caption} loading="lazy" />
                  <span className={styles.lookCaption}>{frame.caption}</span>
                </Link>
              </Tilt3DStage>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          9. ASSURANCE & FLAGSHIP SALON (Mahanagar, Lucknow)
          ============================================================ */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.wrap}>
          <div className={styles.assuranceRow}>
            <div className={styles.assuranceItem}>
              <Award size={22} className={styles.assuranceIcon} strokeWidth={1.6} />
              <h3 className={styles.assuranceTitle}>IGI certified diamonds</h3>
              <p className={styles.assuranceDesc}>
                Independent grading verifying cut, VVS clarity, colour, and
                origin on every centerpiece.
              </p>
            </div>
            <div className={styles.assuranceItem}>
              <ShieldCheck size={22} className={styles.assuranceIcon} strokeWidth={1.6} />
              <h3 className={styles.assuranceTitle}>BIS hallmarked gold</h3>
              <p className={styles.assuranceDesc}>
                Crafted exclusively in verified 18KT yellow, rose, and white
                gold with complete purity assurance.
              </p>
            </div>
            <div className={styles.assuranceItem}>
              <RefreshCw size={22} className={styles.assuranceIcon} strokeWidth={1.6} />
              <h3 className={styles.assuranceTitle}>Lifetime exchange</h3>
              <p className={styles.assuranceDesc}>
                Evolve your collection gracefully with transparent atelier
                exchange terms.
              </p>
            </div>
            <div className={styles.assuranceItem}>
              <CircleDollarSign size={22} className={styles.assuranceIcon} strokeWidth={1.6} />
              <h3 className={styles.assuranceTitle}>Assured buyback</h3>
              <p className={styles.assuranceDesc}>
                Long-term confidence backed by clear buyback documentation on
                every purchase.
              </p>
            </div>
          </div>

          <div className={styles.salonGrid}>
            <div>
              <span className={styles.kicker}>Flagship salon</span>
              <h2 className={styles.heading}>Visit us in Mahanagar, Lucknow.</h2>
              <p className={styles.lead}>
                Experience our grown diamond creations in natural light with a
                private consultation guided by founders Nishi and Prateek.
              </p>

              <div className={styles.salonMeta}>
                <div className={styles.salonMetaItem}>
                  <MapPin size={18} />
                  <span>{SHOWROOM_ADDRESS}</span>
                </div>
                <div className={styles.salonMetaItem}>
                  <Phone size={18} />
                  <a
                    href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}
                    style={{ color: 'var(--burgundy)', fontWeight: 500 }}
                  >
                    {SHOWROOM_PHONE}
                  </a>
                </div>
              </div>

              <div className={styles.salonActions}>
                <a
                  href={buildWhatsAppUrl({ type: 'consultation' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSolid}
                >
                  <MessageCircle size={16} />
                  Book private viewing
                </a>
                <a
                  href={GOOGLE_MAPS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnOutline}
                >
                  <ExternalLink size={15} />
                  Get directions
                </a>
              </div>
            </div>

            <Tilt3DStage className={styles.salonMedia} maxTilt={4}>
              <img
                src="/assets/model2/m2_8339.webp"
                alt="Carats by Grace emerald and diamond high jewellery portrait"
                loading="lazy"
              />
            </Tilt3DStage>
          </div>
        </div>
      </section>
    </main>
  );
}
