// src/components/editorial3d/AtelierFilmStage.jsx
// Dual mode:
// - Default (CraftsmanshipPage): Landscape Atelier Campaign Film ("Feel the fire") with drifting couture stills
// - showCategories (HomePage): Main editorial centerpiece image inside gold brackets flanked by
//   continuously scrolling category columns (left: Rings, Bangles, Bracelets · right: Earrings, Necklaces, Pendants)

import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, VolumeX, ArrowUpRight } from 'lucide-react';
import ScrollReveal from '../ui/ScrollReveal';
import './editorial3d.css';

const LEFT_STILLS = [
  '/assets/model1/m1_8201_final.webp',
  '/assets/model1/m1_8403_final.webp',
  '/assets/model2/m2_8153.webp',
  '/assets/model1/m1_8446_final.webp',
];

const RIGHT_STILLS = [
  '/assets/model2/cg_jewellers8471.webp',
  '/assets/model1/m1_8424_final.webp',
  '/assets/model2/m2_8090.webp',
  '/assets/model2/m2_8463.webp',
];

const LEFT_CATEGORIES = [
  { name: 'Rings', slug: 'rings', img: '/assets/categories/cat_rings.webp' },
  { name: 'All Jewellery', slug: '', img: '/assets/categories/cat_bangles.webp' },
  { name: 'Bracelets', slug: 'bracelets', img: '/assets/categories/cat_bracelets.webp' },
];

const RIGHT_CATEGORIES = [
  { name: 'Earrings', slug: 'earrings', img: '/assets/categories/cat_earrings.webp' },
  { name: 'Necklaces', slug: 'necklaces', img: '/assets/categories/cat_necklaces.webp' },
  { name: 'Mangalsutras', slug: 'mangalsutras', img: 'https://drive.google.com/thumbnail?id=1jHnUqQgGOC8u2MB9j38D6fUO8nCSR9Yf&sz=w1600' },
];

const ALL_CATEGORIES = [...LEFT_CATEGORIES, ...RIGHT_CATEGORIES];

const FILM_CSS = `
.af-section {
  padding: clamp(64px, 8vw, 120px) 0;
  position: relative;
}
.af-container {
  max-width: 1280px;
  margin: 0 auto;
  padding-inline: 64px;
}
.af-stage {
  position: relative;
  display: grid;
  grid-template-columns: 200px 1fr 200px;
  gap: 32px;
  align-items: center;
  margin-top: 40px;
}
.af-col {
  height: 480px;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(180deg, transparent 0%, black 12%, black 88%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, black 12%, black 88%, transparent 100%);
}
.af-col-track {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.af-col-track.up {
  animation: afDriftUp 28s linear infinite;
}
.af-col-track.down {
  animation: afDriftDown 28s linear infinite;
}
.af-col:hover .af-col-track,
.af-col:focus-within .af-col-track {
  animation-play-state: paused;
}
@keyframes afDriftUp {
  from { transform: translateY(0); }
  to { transform: translateY(-50%); }
}
@keyframes afDriftDown {
  from { transform: translateY(-50%); }
  to { transform: translateY(0); }
}
.af-still {
  display: block;
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 2px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.28);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.42);
  text-decoration: none;
  background: #1B0B10;
}
.af-still img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.5s ease;
}
.af-still:hover img {
  transform: scale(1.04);
}
.af-still-label {
  position: absolute;
  inset: auto 0 0 0;
  padding: 36px 14px 12px;
  background: linear-gradient(180deg, transparent 0%, rgba(16, 6, 10, 0.88) 100%);
  color: #FAF6F1;
  font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
  font-size: 1.2rem;
  font-weight: 400;
  letter-spacing: 0.01em;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.af-still-label svg {
  color: #DFC282;
  opacity: 0.85;
  flex-shrink: 0;
}
.af-center-shell {
  position: relative;
  border-radius: 4px;
  padding: 12px;
}
/* Blurred ambient glow halo behind centerpiece */
.af-glow-media {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
  object-fit: cover;
  filter: blur(44px) saturate(1.3);
  opacity: 0.45;
  pointer-events: none;
  z-index: 0;
}
.af-center-frame {
  position: relative;
  z-index: 2;
  aspect-ratio: 3 / 2;
  border-radius: 2px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.48);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.65);
  background: #14080C;
}
.af-center-frame-video {
  aspect-ratio: 16 / 9;
}
.af-center-frame video,
.af-center-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 35% 22%;
}
.af-center-overlay {
  position: absolute;
  inset: auto 0 0 0;
  padding: 64px 28px 24px;
  background: linear-gradient(180deg, transparent 0%, rgba(18, 7, 11, 0.84) 100%);
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 3;
  pointer-events: none;
}
.af-center-eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #DFC282;
  font-weight: 500;
}
.af-center-heading {
  font-family: var(--font-serif, "Cormorant Garamond", Georgia, serif);
  font-weight: 400;
  font-size: clamp(1.65rem, 2.8vw, 2.5rem);
  line-height: 1.08;
  color: #FAF6F1;
  margin: 0;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.5);
}
/* Gold L-shaped corner brackets */
.af-bracket {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: #E0C88F;
  border-style: solid;
  z-index: 3;
  pointer-events: none;
}
.af-b-tl { top: 0; left: 0; border-width: 1.5px 0 0 1.5px; }
.af-b-tr { top: 0; right: 0; border-width: 1.5px 1.5px 0 0; }
.af-b-bl { bottom: 0; left: 0; border-width: 0 0 1.5px 1.5px; }
.af-b-br { bottom: 0; right: 0; border-width: 0 1.5px 1.5px 0; }

.af-sound-chip {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  background: rgba(18, 8, 12, 0.8);
  border: 1px solid rgba(224, 200, 143, 0.5);
  color: #FAF6F1;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

/* Mobile fallback grid for all 6 categories */
.af-mobile-cats {
  display: none;
}

@media (max-width: 1080px) {
  .af-container {
    padding-inline: 40px;
  }
  .af-stage {
    grid-template-columns: 160px 1fr 160px;
    gap: 20px;
  }
  .af-col {
    height: 400px;
  }
}

@media (max-width: 860px) {
  .af-container {
    padding-inline: 20px;
  }
  .af-stage {
    grid-template-columns: 1fr;
    margin-top: 28px;
  }
  .af-col {
    display: none;
  }
  .af-mobile-cats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin-top: 28px;
  }
  .af-still-label {
    font-size: 1.125rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .af-col-track.up,
  .af-col-track.down {
    animation: none;
  }
  .af-still img {
    transition: none;
  }
}
`;

export default function AtelierFilmStage({ showCategories = false }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  const toggleAudio = () => {
    if (!videoRef.current) return;
    const next = !muted;
    videoRef.current.muted = next;
    setMuted(next);
  };

  return (
    <section
      className="ed-stage-dark ed-crosshair-frame af-section"
      aria-label={showCategories ? 'Explore by category' : 'Showroom Campaign Film'}
    >
      <style>{FILM_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="af-container">
        <ScrollReveal style={{ textAlign: 'center' }}>
          <span className="ed-eyebrow">
            {showCategories ? 'EXPLORE BY CATEGORY' : 'SHOWROOM CAMPAIGN FILM'}
          </span>
          <h2 className="ed-mixed-title" style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4rem)' }}>
            Feel the <em>fire</em>
          </h2>
        </ScrollReveal>

        <div className="af-stage">
          {/* Left Scrolling Column */}
          {showCategories ? (
            <ScrollReveal direction="left" delay={140} className="af-col" aria-label="Featured jewellery categories">
              <div className="af-col-track up">
                {[...LEFT_CATEGORIES, ...LEFT_CATEGORIES].map((cat, i) => (
                  <Link
                    key={`${cat.slug}-${i}`}
                    to={`/collections/${cat.slug}`}
                    className="af-still"
                  >
                    <img src={cat.img} alt={cat.name} loading="lazy" decoding="async" />
                    <span className="af-still-label">
                      <span>{cat.name}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal direction="left" delay={140} className="af-col" aria-hidden="true">
              <div className="af-col-track up">
                {[...LEFT_STILLS, ...LEFT_STILLS].map((src, i) => (
                  <div key={i} className="af-still">
                    <img src={src} alt="" loading="lazy" />
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {/* Center Main Image (categories mode) or Campaign Film (default) */}
          <ScrollReveal scaleFrom={1.05} delay={80} duration={1.0} className="af-center-shell">
            <span className="af-bracket af-b-tl" />
            <span className="af-bracket af-b-tr" />
            <span className="af-bracket af-b-bl" />
            <span className="af-bracket af-b-br" />

            {showCategories ? (
              <>
                <img
                  src="/assets/model2/m2_8371.webp"
                  alt=""
                  aria-hidden="true"
                  className="af-glow-media"
                />
                <div className="af-center-frame">
                  <img
                    src="/assets/model2/m2_8371.webp"
                    alt="Carats by Grace emerald and diamond suite campaign"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="af-center-overlay">
                    <span className="af-center-eyebrow">Carats by Grace</span>
                    <h3 className="af-center-heading">Premium Categories</h3>
                  </div>
                </div>
              </>
            ) : (
              <>
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-hidden="true"
                  className="af-glow-media"
                >
                  <source src="/video/hero-desktop.mp4" type="video/mp4" />
                </video>
                <div className="af-center-frame af-center-frame-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    loop
                    muted={muted}
                    playsInline
                    poster="/video/hero-desktop-poster.webp"
                  >
                    <source src="/video/hero-desktop.mp4" type="video/mp4" />
                  </video>

                  <button type="button" className="af-sound-chip" onClick={toggleAudio}>
                    {muted ? (
                      <VolumeX size={14} color="#E0C88F" />
                    ) : (
                      <Volume2 size={14} color="#E0C88F" />
                    )}
                    <span>{muted ? 'Sound Off' : 'Sound On'}</span>
                  </button>
                </div>
              </>
            )}
          </ScrollReveal>

          {/* Right Scrolling Column */}
          {showCategories ? (
            <ScrollReveal direction="right" delay={140} className="af-col" aria-label="More jewellery categories">
              <div className="af-col-track down">
                {[...RIGHT_CATEGORIES, ...RIGHT_CATEGORIES].map((cat, i) => (
                  <Link
                    key={`${cat.slug}-${i}`}
                    to={`/collections/${cat.slug}`}
                    className="af-still"
                  >
                    <img src={cat.img} alt={cat.name} loading="lazy" decoding="async" />
                    <span className="af-still-label">
                      <span>{cat.name}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal direction="right" delay={140} className="af-col" aria-hidden="true">
              <div className="af-col-track down">
                {[...RIGHT_STILLS, ...RIGHT_STILLS].map((src, i) => (
                  <div key={i} className="af-still">
                    <img src={src} alt="" loading="lazy" />
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}
        </div>

        {/* Mobile Static 2x3 Category Grid */}
        {showCategories && (
          <div className="af-mobile-cats">
            {ALL_CATEGORIES.map((cat, idx) => (
              <ScrollReveal key={cat.slug} delay={idx * 60}>
                <Link
                  to={`/collections/${cat.slug}`}
                  className="af-still"
                >
                  <img src={cat.img} alt={cat.name} loading="lazy" decoding="async" />
                  <span className="af-still-label">
                    <span>{cat.name}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}

        <ScrollReveal delay={200} distance={18} style={{ textAlign: 'center', marginTop: 36 }}>
          <Link to="/collections" className="ed-pill-btn">
            {showCategories ? 'View all jewellery' : 'Shop The Collection'}{' '}
            <ArrowUpRight size={15} />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
