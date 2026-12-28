// src/components/editorial3d/MiraScrollHero.jsx
// Exact 14-Card, 8-Beat Scroll-Triggered Bento Choreography:
//   Beat 1: 3 equal-width full-height 9:16 cards (c1, c2, c3) fall one by one from top.
//   Beat 2: c1 reduces from bottom to top-50%, c4 fills bottom-left 50%;
//           c3 reduces from top to bottom-50%, c5 enters from top to top-right 50%.
//   Beat 3: 2 new horizontal split cards (c6 top 50%, c7 bottom 50%) enter from right; c1-c5 exit left.
//   Beat 4: c7 expands upwards to full screen; c6 moves out from top.
//   Beat 5: c7 exits left; new full-screen c8 moves in from right.
//   Beat 6: c8 reduces in half from top & right to bottom-left corner; c9 (top) & c10 (right) fill empty spaces.
//   Beat 7: c8-c10 exit left; 3 new equal-width full-height cards (c11, c12, c13) enter from right;
//           c14 moves in from top reducing c11-c13 height by half.
//   Beat 8: Final card c14 expands to full screen.

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ArrowDown } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import './MiraScrollHero.css';

gsap.registerPlugin(ScrollTrigger);

const BENTO_VIDEOS = {
  card2: {
    src: '/video/1023.mp4',
    poster: '/assets/model1/m1_8201_final.webp',
    alt: 'Carats by Grace diamond jewellery model showcase',
  },
  card6: {
    src: 'https://drive.google.com/uc?export=download&id=1N4oWIeumqig3177NeXG9IwLCrVhWbNzl',
    poster: '/assets/model1/m1_8394_final.webp',
    alt: 'Exclusive one-of-one diamond creation',
  },
  card7: {
    src: '/video/1024.MP4',
    poster: '/assets/model1/m1_8403_final.webp',
    alt: 'Flawless Type IIa grown diamond facets',
  },
  card11: {
    src: 'https://drive.google.com/uc?export=download&id=165r7zrv7AvPqnzZ5Svr3fl81NGg52zRi',
    poster: '/assets/model2/m2_8353.webp',
    alt: 'Handcrafted engagement rings on model',
  },
};

function BentoVideo({ src, poster, alt, ariaLabel }) {
  const [ready, setReady] = useState(false);
  return (
    <>
      <img
        src={poster}
        alt={alt}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: ready ? 0 : 1,
          transition: 'opacity 0.45s ease',
          pointerEvents: 'none',
        }}
      />
      <video
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={ariaLabel || alt}
        onCanPlay={() => setReady(true)}
        onPlaying={() => setReady(true)}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: ready ? 1 : 0,
          transition: 'opacity 0.45s ease',
        }}
      />
    </>
  );
}

export default function MiraScrollHero() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);

  const introLogoRef = useRef(null);
  const groupARef = useRef(null);
  const groupCRef = useRef(null);
  const groupDThreeRef = useRef(null);

  // Refs for all 14 cards
  const c1Ref = useRef(null);
  const c2Ref = useRef(null);
  const c3Ref = useRef(null);
  const c4Ref = useRef(null);
  const c5Ref = useRef(null);
  const c6Ref = useRef(null);
  const c7Ref = useRef(null);
  const c7TextRef = useRef(null);
  const c8Ref = useRef(null);
  const c9Ref = useRef(null);
  const c10Ref = useRef(null);
  const c11Ref = useRef(null);
  const c12Ref = useRef(null);
  const c13Ref = useRef(null);
  const c14Ref = useRef(null);
  const c14ActionsRef = useRef(null);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = pinRef.current;
    if (!sectionEl || !pinEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const vw = window.innerWidth;
    const isMobile = vw < 768;
    const isTablet = vw >= 768 && vw < 1024;
    const scrollDistance = isMobile ? '+=440%' : isTablet ? '+=580%' : '+=720%';

    const ctx = gsap.context(() => {
      // ── Initial Coordinates for All 14 Cards ──────────────────────────────
      // Beat 1: c1, c2, c3 (3 equal columns: 33.333% each, full 100% height, above top edge)
      gsap.set(groupARef.current, { xPercent: 0 });
      gsap.set(c1Ref.current, { left: '0%', top: '0%', width: '33.3333%', height: '100%', yPercent: -108, xPercent: 0 });
      gsap.set(c2Ref.current, { left: '33.3333%', top: '0%', width: '33.3334%', height: '100%', yPercent: -108, xPercent: 0 });
      gsap.set(c3Ref.current, { left: '66.6667%', top: '0%', width: '33.3333%', height: '100%', yPercent: -108, xPercent: 0 });

      // Beat 2: c4 (bottom-left 50% off-bottom) & c5 (top-right 50% off-top)
      gsap.set(c4Ref.current, { left: '0%', top: '50%', width: '33.3333%', height: '50%', yPercent: 108, xPercent: 0 });
      gsap.set(c5Ref.current, { left: '66.6667%', top: '0%', width: '33.3333%', height: '50%', yPercent: -108, xPercent: 0 });

      // Beat 3: c6 (top 50%) & c7 (bottom 50%) off-right
      gsap.set(c6Ref.current, { left: '0%', top: '0%', width: '100%', height: '50%', xPercent: 105, yPercent: 0 });
      gsap.set(c7Ref.current, { left: '0%', top: '50%', width: '100%', height: '50%', xPercent: 105, yPercent: 0 });
      gsap.set(c7TextRef.current, { opacity: 0, y: 18 });

      // Beat 5 & 6: Group C (c8 full screen off-right, c9 top off-top, c10 bottom-right off-right)
      gsap.set(groupCRef.current, { xPercent: 0 });
      gsap.set(c8Ref.current, { left: '0%', top: '0%', width: '100%', height: '100%', xPercent: 105, yPercent: 0 });
      gsap.set(c9Ref.current, { left: '0%', top: '0%', width: '100%', height: '50%', yPercent: -108, xPercent: 0 });
      gsap.set(c10Ref.current, { left: '50%', top: '50%', width: '50%', height: '50%', xPercent: 108, yPercent: 0 });

      // Beat 7: c11, c12, c13 inside groupDThreeRef off-right & c14 (top 100%x50% off-top)
      gsap.set(groupDThreeRef.current, { xPercent: 105, yPercent: 0 });
      gsap.set(c11Ref.current, { left: '0%', top: '0%', width: '33.3333%', height: '100%' });
      gsap.set(c12Ref.current, { left: '33.3333%', top: '0%', width: '33.3334%', height: '100%' });
      gsap.set(c13Ref.current, { left: '66.6667%', top: '0%', width: '33.3333%', height: '100%' });
      gsap.set(c14Ref.current, { left: '0%', top: '0%', width: '100%', height: '50%', yPercent: -108, xPercent: 0 });
      gsap.set(c14ActionsRef.current, { opacity: 0, y: 14 });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: sectionEl,
          pin: pinEl,
          start: 'top top',
          end: scrollDistance,
          scrub: 0.95,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // ── BEAT 1 (0 -> 18): Intro Logo Gently Fades as 3 Equal-Width Cards Fall One by One from Top ──
      tl.to(introLogoRef.current, { autoAlpha: 0, scale: 0.94, duration: 7, ease: 'power2.in' }, 0)
        .to(c1Ref.current, { yPercent: 0, duration: 7, ease: 'power3.out' }, 0.5)
        .to(c2Ref.current, { yPercent: 0, duration: 7, ease: 'power3.out' }, 5)
        .to(c3Ref.current, { yPercent: 0, duration: 7, ease: 'power3.out' }, 9.5);

      // ── BEAT 2 (19 -> 32): Card 1 Shrinks from Bottom + Card 4 Enters Bottom;
      //                      Card 3 Shrinks from Top + Card 5 Enters Top ──
      tl.to(c1Ref.current, { height: '50%', duration: 10 }, 19)
        .to(c4Ref.current, { yPercent: 0, duration: 10 }, 19)
        .to(c3Ref.current, { top: '50%', height: '50%', duration: 10 }, 21)
        .to(c5Ref.current, { yPercent: 0, duration: 10 }, 21);

      // ── BEAT 3 (34 -> 46): Previous 5 Cards Exit Left in unison; 2 Vertical-Split Cards (c6, c7) Enter Right ──
      tl.to(groupARef.current, { xPercent: -105, duration: 11 }, 34)
        .to(c6Ref.current, { xPercent: 0, duration: 11 }, 34)
        .to(c7Ref.current, { xPercent: 0, duration: 11 }, 34);

      // ── BEAT 4 (48 -> 60): Lower Card (c7) Expands Upwards to Full Screen; Upper Card (c6) Exits Top ──
      tl.to(c6Ref.current, { yPercent: -108, duration: 10 }, 48)
        .to(c7Ref.current, { top: '0%', height: '100%', duration: 11 }, 48)
        .to(c7TextRef.current, { opacity: 1, y: 0, duration: 7 }, 52);

      // ── BEAT 5 (63 -> 74): Card 7 Exits Left; New Full-Screen Card 8 Moves In from Right ──
      tl.to(c7Ref.current, { xPercent: -105, duration: 11 }, 63)
        .to(c8Ref.current, { xPercent: 0, duration: 11 }, 63);

      // ── BEAT 6 (76 -> 89): Card 8 Shrinks from Top & Right to Bottom-Left Corner;
      //                      Card 9 Enters from Top; Card 10 Enters from Right ──
      tl.to(
        c8Ref.current,
        { top: '50%', left: '0%', width: '50%', height: '50%', duration: 11 },
        76
      )
        .to(c9Ref.current, { yPercent: 0, duration: 10 }, 77.5)
        .to(c10Ref.current, { xPercent: 0, duration: 10 }, 78.5);

      // ── BEAT 7 (92 -> 114): Group C (c8-c10) Exits Left in unison;
      //                       3 Equal-Width Cards (c11-c13) Enter Right;
      //                       c14 Enters from Top Reducing c11-c13 Height by Half ──
      tl.to(groupCRef.current, { xPercent: -105, duration: 11 }, 92)
        .to(groupDThreeRef.current, { xPercent: 0, duration: 11 }, 92)
        // c14 enters from top while c11, c12, c13 halve in height to bottom 50%
        .to(c14Ref.current, { yPercent: 0, duration: 11 }, 105)
        .to(
          [c11Ref.current, c12Ref.current, c13Ref.current],
          { top: '50%', height: '50%', duration: 11 },
          105
        );

      // ── BEAT 8 (118 -> 132): Final Card (c14) Expands to Full Screen ──
      tl.to(groupDThreeRef.current, { yPercent: 60, opacity: 0, duration: 10 }, 118)
        .to(c14Ref.current, { height: '100%', duration: 12 }, 118)
        .to(c14ActionsRef.current, { opacity: 1, y: 0, duration: 7 }, 124);
    }, sectionRef);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, []);

  const handleSkipToArrivals = () => {
    const target = document.getElementById('new-arrivals');
    if (!target) return;
    const header = document.querySelector('header');
    const headerPos = header ? window.getComputedStyle(header).position : '';
    const headerOffset =
      header && (headerPos === 'fixed' || headerPos === 'sticky')
        ? header.offsetHeight
        : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  };

  if (reducedMotion) {
    return (
      <section className="msh-section" aria-label="Carats by Grace Hero Showcase">
        <div className="msh-reduced-grid">
          <div className="msh-card" style={{ aspectRatio: '9 / 16' }}>
            <img
              src="/assets/model2/m2_8153.webp"
              alt="Model wearing Carats by Grace diamond jewellery"
            />
          </div>
          <div className="msh-card" style={{ aspectRatio: '9 / 16' }}>
            <BentoVideo {...BENTO_VIDEOS.card2} />
          </div>
          <div className="msh-card msh-editorial" style={{ aspectRatio: '9 / 16' }}>
            <div>
              <p className="msh-eyebrow">CARATS BY GRACE</p>
              <h1 className="msh-card-h2">Crafted to outlast time.</h1>
            </div>
            <Link to="/collections" className="msh-btn-gold">
              <span>EXPLORE COLLECTION</span>
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={handleSkipToArrivals}
              className="msh-skip-btn"
              style={{ marginTop: 10, justifyContent: 'center' }}
            >
              <span>Skip to New Arrivals</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="msh-section"
      aria-label="Carats by Grace — Scroll-Triggered Showcase"
    >
      <div ref={pinRef} className="msh-pin-stage">
        <div className="msh-stage">
          {/* ── INTRO: Full Big White Brand Logo in Center Before Cards Enter ── */}
          <div ref={introLogoRef} className="msh-intro-logo">
            <img
              src="/brand/logo-stacked-light.png"
              alt="Carats by Grace"
              className="msh-intro-logo-img"
            />
            <span className="msh-intro-scroll" aria-hidden="true">
              SCROLL TO DISCOVER ↓
            </span>
            <button
              type="button"
              onClick={handleSkipToArrivals}
              className="msh-intro-skip"
              aria-label="Skip bento animation and jump to New Arrivals"
            >
              <span>Skip to New Arrivals</span>
              <ArrowDown size={13} aria-hidden="true" />
            </button>
          </div>

          {/* ── GROUP A (Cards 1–5) ── */}
          <div ref={groupARef} className="msh-group" style={{ zIndex: 2 }}>
            <div ref={c1Ref} className="msh-slot">
              <div className="msh-card">
                <img
                  src="/assets/model2/m2_8153.webp"
                  alt="Model wearing Carats by Grace diamond jewellery"
                />
              </div>
            </div>

            <div ref={c2Ref} className="msh-slot">
              <div className="msh-card">
                <BentoVideo {...BENTO_VIDEOS.card2} />
              </div>
            </div>

            <div ref={c3Ref} className="msh-slot">
              <div className="msh-card">
                <img
                  src="/assets/covers/cover_exclusive_designs.webp"
                  alt="Carats by Grace diamond setting artistry"
                />
              </div>
            </div>

            <div ref={c4Ref} className="msh-slot">
              <div className="msh-card msh-editorial">
                <div>
                  <p className="msh-eyebrow">THE SHOWROOM PROMISE</p>
                  <h2 className="msh-card-h2">
                    We design every piece with love and intention.
                  </h2>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Link
                    to="/craftsmanship"
                    className="msh-card-arrow"
                    aria-label="Explore craftsmanship"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>

            <div ref={c5Ref} className="msh-slot">
              <div className="msh-card">
                <img
                  src="/assets/covers/cover_solitaire.webp"
                  alt="Type IIa diamond solitaire ring"
                />
              </div>
            </div>
          </div>

          {/* ── GROUP B (Cards 6–7) ── */}
          <div ref={c6Ref} className="msh-slot" style={{ zIndex: 3 }}>
            <div className="msh-card">
              <BentoVideo {...BENTO_VIDEOS.card6} />
            </div>
          </div>

          <div ref={c7Ref} className="msh-slot" style={{ zIndex: 4 }}>
            <div className="msh-card">
              <BentoVideo
                {...BENTO_VIDEOS.card7}
                ariaLabel="Flawless Type IIa grown diamond facets"
              />
              <div className="msh-scrim msh-scrim--center" />
              <div ref={c7TextRef} className="msh-overlay-copy msh-overlay-copy--center">
                <p className="msh-eyebrow">VVS D–F COLOURLESS</p>
                <h2 className="msh-display-title">
                  ONLY THE FINEST, MOST FLAWLESS DIAMONDS.
                </h2>
              </div>
            </div>
          </div>

          {/* ── GROUP C (Cards 8–10) ── */}
          <div ref={groupCRef} className="msh-group" style={{ zIndex: 5 }}>
            <div ref={c8Ref} className="msh-slot" style={{ zIndex: 1 }}>
              <div className="msh-card">
                <img
                  src="https://drive.google.com/thumbnail?id=15hZtmM6_KGdaQocverAXun0MUa_6wTkn&sz=w1600"
                  alt="Carats by Grace diamond jewellery"
                />
                <div className="msh-scrim" />
                <div className="msh-overlay-copy msh-overlay-copy--top">
                  <p className="msh-eyebrow">EVERYDAY BRILLIANCE</p>
                  <h2 className="msh-display-title">MAKE IT YOURS TODAY.</h2>
                </div>
              </div>
            </div>

            <div ref={c9Ref} className="msh-slot" style={{ zIndex: 2 }}>
              <div className="msh-card msh-editorial msh-editorial--warm">
                <div>
                  <p className="msh-eyebrow">TIMELESS HERITAGE</p>
                  <h2 className="msh-card-h2">A Favorite for a Reason</h2>
                  <p className="msh-card-p">
                    From everyday elegance to unforgettable milestones — every
                    creation is hallmarked in 18KT gold and independently IGI certified.
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Link
                    to="/exclusive-collection"
                    className="msh-card-arrow"
                    aria-label="Explore Exclusive Collection"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>

            <div ref={c10Ref} className="msh-slot" style={{ zIndex: 2 }}>
              <div className="msh-card">
                <img
                  src="/assets/products/cg-new-pear-floral-studs-1.jpeg"
                  alt="Pear floral diamond studs"
                />
              </div>
            </div>
          </div>

          {/* ── GROUP D (Cards 11–13 + Final Card 14) ── */}
          <div ref={groupDThreeRef} className="msh-group" style={{ zIndex: 6 }}>
            <div ref={c11Ref} className="msh-slot">
              <div className="msh-card">
                <BentoVideo {...BENTO_VIDEOS.card11} />
              </div>
            </div>

            <div ref={c12Ref} className="msh-slot">
              <div className="msh-card msh-editorial">
                <div>
                  <p className="msh-eyebrow">ONE DESIGN · ONE OWNER</p>
                  <h2 className="msh-card-h2">One-of-One Showroom</h2>
                  <p className="msh-card-p">
                    Every exclusive creation is crafted once and never repeated.
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Link
                    to="/exclusive-collection"
                    className="msh-card-arrow"
                    aria-label="Explore Exclusive Collection"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>

            <div ref={c13Ref} className="msh-slot">
              <div className="msh-card">
                <img
                  src="/assets/covers/cover_brand_philosophy.webp"
                  alt="Carats by Grace brand philosophy"
                />
              </div>
            </div>
          </div>

          <div ref={c14Ref} className="msh-slot" style={{ zIndex: 7 }}>
            <div className="msh-card">
              <img
                src="/assets/model2/cg_jewellers8625.webp"
                alt="Carats by Grace signature fine jewellery"
              />
              <div className="msh-scrim" />
              <div className="msh-overlay-copy">
                <p className="msh-eyebrow">NISHI &amp; PRATEEK · FOUNDERS</p>
                <h1 className="msh-display-title">
                  EVERY PIECE CARRIES A STORY THAT OUTLASTS TIME.
                </h1>
                <div ref={c14ActionsRef} className="msh-finale-actions">
                  <Link to="/collections" className="msh-btn-gold">
                    <span>EXPLORE COLLECTIONS</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link to="/contact" className="msh-btn-outline">
                    <span>BOOK A PRIVATE VISIT</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Persistent Bottom Strip */}
        <div className="msh-bottom-bar">
          <div className="msh-bottom-brand">
            <BrandLogo variant="light" height={28} alt="Carats by Grace" />
            <p className="msh-bottom-desc">
              Carats by Grace brings thoughtfully designed grown diamond
              jewellery that blends modern aesthetics with heirloom precision.
            </p>
          </div>
          <div className="msh-bottom-actions">
            <button
              type="button"
              onClick={handleSkipToArrivals}
              className="msh-skip-btn"
              aria-label="Skip bento animation and jump to New Arrivals"
            >
              <span className="msh-skip-label-desktop">Skip to New Arrivals</span>
              <span className="msh-skip-label-mobile">Skip</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
            <Link to="/collections" className="msh-pill-cta">
              EXPLORE MORE
            </Link>
            <Link
              to="/collections"
              className="msh-pill-arrow"
              aria-label="Browse all collections"
            >
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
