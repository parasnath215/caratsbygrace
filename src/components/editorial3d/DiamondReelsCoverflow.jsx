// src/components/editorial3d/DiamondReelsCoverflow.jsx
// Inspired by ideas 2 (08-lip-reels.png & 09-reel-viewer.png)
// 9:16 Reels Coverflow under dashed sprocket line + Full-Screen Stories Reel Viewer

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
  MessageCircle,
  Instagram,
} from 'lucide-react';
import { buildWhatsAppUrl, INSTAGRAM_LINK } from '../../utils/whatsapp';
import './editorial3d.css';

const ATELIER_REELS = [
  {
    id: 'reel-01',
    num: 'REEL 01',
    duration: '0:24',
    tag: 'STUDIO LIVE',
    title: '0% Making Charges Reveal',
    sub: 'Mahanagar Studio',
    videoSrc: '/video/reel-carats-original.mp4',
    poster: '/video/reel-carats-original-poster.jpg',
    productSlug: 'the-sovereign-2-04-ct-marquise-diamond-twisted-solitaire-ring-24p009432',
    blurb: 'Live studio reveal from our Mahanagar, Lucknow atelier featuring signature grown diamond solitaires.',
  },
  {
    id: 'reel-02',
    num: 'REEL 02',
    duration: '0:18',
    tag: 'ATELIER BENCH',
    title: 'Setting a 2.04 ct Marquise',
    sub: '18KT Rose Gold',
    videoSrc: '/video/reel-1.mp4',
    poster: '/assets/model1/m1_8403_final.webp',
    productSlug: 'elysian-1-21-ct-oval-diamond-micro-pave-halo-ring-24p009705',
    blurb: 'Precision micro-pavé hand-setting under 20x loupe magnification at our Lucknow bench.',
  },
  {
    id: 'reel-03',
    num: 'REEL 03',
    duration: '0:21',
    tag: 'THE EMPRESS',
    title: 'Rivière Suite in Motion',
    sub: '8.22 ct TW · Type IIa',
    videoSrc: '/video/reel-2.mp4',
    poster: '/assets/model2/cg_jewellers8471.webp',
    productSlug: 'the-empress-8-22-ct-oval-diamond-riviere-statement-necklace-25p011471',
    blurb: 'Graduated oval grown diamonds moving like liquid light in 18KT & 9KT white gold.',
  },
  {
    id: 'reel-04',
    num: 'REEL 04',
    duration: '0:15',
    tag: 'CAMPAIGN',
    title: 'Nocturne Evening Edit',
    sub: 'Gala Brilliance',
    videoSrc: '/video/hero-mobile.mp4',
    poster: '/assets/model2/m2_8090.webp',
    productSlug: 'the-majestic-9-66-ct-marquise-brilliant-diamond-riviere-necklace-26p005584',
    blurb: 'Evening-lit solitaire and chandelier silhouettes curated for black-tie moments.',
  },
  {
    id: 'reel-05',
    num: 'REEL 05',
    duration: '0:19',
    tag: '1-OF-1',
    title: 'Designs That Never Repeat',
    sub: 'One Owner Only',
    videoSrc: '/video/hero-desktop.mp4',
    poster: '/assets/model1/m1_8306_final.webp',
    productSlug: 'the-sovereign-4-66-ct-pear-emerald-diamond-ear-pendants-24p008478',
    blurb: 'Singular archival creations crafted once in the history of Carats by Grace.',
  },
];

const REELS_CSS = `
.dr-section {
  padding: clamp(64px, 8vw, 108px) 0;
}
.dr-sprocket {
  height: 10px;
  width: 100%;
  margin: 10px 0 34px;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(250, 246, 241, 0.25) 0 12px,
    transparent 12px 34px
  );
  opacity: 0.7;
}
.dr-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.dr-ctrl-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(250, 246, 241, 0.26);
  background: rgba(255, 255, 255, 0.06);
  color: #FAF6F1;
  display: grid;
  place-items: center;
  cursor: pointer;
}
.dr-ctrl-btn.primary {
  width: 42px;
  height: 42px;
  background: #FAF6F1;
  color: #17120F;
}
.dr-coverflow {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: clamp(12px, 2vw, 24px);
  padding: 18px 20px 28px;
  overflow: hidden;
  perspective: 1100px;
}
.dr-card {
  position: relative;
  width: clamp(190px, 18vw, 260px);
  aspect-ratio: 9 / 16;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.28);
  background: #14080C;
  flex-shrink: 0;
  cursor: pointer;
  transition: transform 0.45s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.45s ease, box-shadow 0.4s ease;
  box-shadow: 0 24px 54px rgba(0, 0, 0, 0.5);
}
.dr-card.center {
  width: clamp(230px, 21vw, 290px);
  border-color: rgba(224, 200, 143, 0.72);
  box-shadow: 0 32px 76px rgba(0, 0, 0, 0.68);
  z-index: 3;
}
.dr-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.dr-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(14, 6, 9, 0.42) 0%, transparent 38%, rgba(14, 6, 9, 0.9) 100%);
}
.dr-card-top {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  font-size: 0.64rem;
  letter-spacing: 0.14em;
  color: #FAF6F1;
}
.dr-badge {
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(18, 8, 12, 0.72);
  border: 1px solid rgba(250, 246, 241, 0.2);
}
.dr-play-orb {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 3;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(250, 246, 241, 0.92);
  color: #17120F;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}
.dr-card-foot {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 14px;
  z-index: 2;
}
.dr-card-tag {
  font-size: 0.62rem;
  letter-spacing: 0.18em;
  color: #E0C88F;
  display: block;
  margin-bottom: 4px;
}
.dr-card-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  font-size: 1.25rem;
  color: #FAF6F1;
  margin: 0 0 2px;
}
.dr-card-sub {
  font-size: 0.72rem;
  color: rgba(250, 246, 241, 0.7);
}

/* Fullscreen Stories Viewer Modal (09-reel-viewer.png) */
.dr-viewer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(12, 5, 8, 0.92);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.dr-viewer-stage {
  display: flex;
  align-items: center;
  gap: 24px;
  max-width: 1000px;
  width: 100%;
  justify-content: center;
}
.dr-viewer-peek {
  width: 190px;
  aspect-ratio: 9 / 16;
  border-radius: 14px;
  overflow: hidden;
  opacity: 0.42;
  cursor: pointer;
  border: 1px solid rgba(250, 246, 241, 0.18);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.dr-viewer-peek:hover {
  opacity: 0.75;
  transform: scale(1.03);
}
.dr-viewer-peek img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.dr-viewer-main {
  position: relative;
  width: min(390px, 88vw);
  aspect-ratio: 9 / 16;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.45);
  background: #0D0508;
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.75);
}
.dr-viewer-main video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.dr-story-bars {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 4;
  display: grid;
  gap: 5px;
}
.dr-story-seg {
  height: 2.5px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.28);
  overflow: hidden;
}
.dr-story-seg.done { background: #FAF6F1; }
.dr-story-seg.active { background: #E0C88F; }
.dr-viewer-hud {
  position: absolute;
  top: 24px;
  left: 14px;
  right: 14px;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.dr-viewer-overlay {
  position: absolute;
  inset: auto 0 0 0;
  z-index: 4;
  padding: 20px 18px 18px;
  background: linear-gradient(180deg, transparent 0%, rgba(12, 4, 8, 0.94) 55%);
}
@media (max-width: 860px) {
  .dr-viewer-peek { display: none; }
  .dr-card:not(.center) { opacity: 0.55; }
}
`;

export default function DiamondReelsCoverflow() {
  const [centerIdx, setCenterIdx] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [pausedHover, setPausedHover] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(null);
  const [viewerMuted, setViewerMuted] = useState(false);

  useEffect(() => {
    if (!autoPlay || pausedHover || viewerIdx !== null) return undefined;
    const timer = setInterval(() => {
      setCenterIdx((i) => (i + 1) % ATELIER_REELS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [autoPlay, pausedHover, viewerIdx]);

  const step = (dir) => {
    setCenterIdx((i) => (i + dir + ATELIER_REELS.length) % ATELIER_REELS.length);
  };

  const activeViewer = viewerIdx !== null ? ATELIER_REELS[viewerIdx] : null;
  const prevViewerIdx =
    viewerIdx !== null ? (viewerIdx - 1 + ATELIER_REELS.length) % ATELIER_REELS.length : 0;
  const nextViewerIdx =
    viewerIdx !== null ? (viewerIdx + 1) % ATELIER_REELS.length : 0;

  return (
    <section className="ed-stage-wine ed-crosshair-frame dr-section" aria-label="Atelier Reels">
      <style>{REELS_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div className="ed-section-head">
          <div>
            <span className="ed-eyebrow">ATELIER REELS — FIVE FILMS</span>
            <h2 className="ed-mixed-title">
              ON THE <em>hand</em>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
            <p className="ed-section-sub" style={{ margin: 0 }}>
              Real grown-diamond creations caught in motion — faceted under bench loupes and evening lights.
            </p>
            <div className="dr-controls">
              <button
                type="button"
                className="dr-ctrl-btn"
                onClick={() => step(-1)}
                aria-label="Previous reel"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="dr-ctrl-btn primary"
                onClick={() => setAutoPlay((a) => !a)}
                aria-label={autoPlay ? 'Pause coverflow' : 'Resume coverflow'}
              >
                {autoPlay ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button
                type="button"
                className="dr-ctrl-btn"
                onClick={() => step(1)}
                aria-label="Next reel"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sprocket Line */}
      <div className="dr-sprocket" aria-hidden="true" />

      {/* Coverflow Track */}
      <div
        className="dr-coverflow"
        onMouseEnter={() => setPausedHover(true)}
        onMouseLeave={() => setPausedHover(false)}
      >
        {[-2, -1, 0, 1, 2].map((offset) => {
          const idx = (centerIdx + offset + ATELIER_REELS.length) % ATELIER_REELS.length;
          const reel = ATELIER_REELS[idx];
          const isCenter = offset === 0;
          const rotY = -offset * 14;
          const scale = isCenter ? 1 : 1 - Math.abs(offset) * 0.11;
          const opacity = 1 - Math.abs(offset) * 0.22;

          return (
            <div
              key={`${reel.id}-${offset}`}
              className={`dr-card ${isCenter ? 'center' : ''}`}
              style={{
                transform: `rotateY(${rotY}deg) scale(${scale})`,
                opacity,
              }}
              onClick={() => {
                if (isCenter) setViewerIdx(idx);
                else setCenterIdx(idx);
              }}
            >
              <img src={reel.poster} alt={reel.title} loading="lazy" />

              <div className="dr-card-top">
                <span className="dr-badge">● {reel.num}</span>
                <span className="dr-badge">{reel.duration}</span>
              </div>

              {isCenter && (
                <div className="dr-play-orb" aria-hidden="true">
                  <Play size={20} fill="#17120F" />
                </div>
              )}

              <div className="dr-card-foot">
                <span className="dr-card-tag">{reel.tag}</span>
                <h3 className="dr-card-title">{reel.title}</h3>
                <span className="dr-card-sub">{reel.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="ed-wrap" style={{ textAlign: 'center', marginTop: 18 }}>
        <a
          href={INSTAGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="ed-pill-btn"
        >
          <Instagram size={15} /> Follow @caratsbygrace
        </a>
      </div>

      {/* Stories-Style Fullscreen Reel Viewer */}
      {activeViewer && (
        <div
          className="dr-viewer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeViewer.title}
          onClick={() => setViewerIdx(null)}
        >
          <div className="dr-viewer-stage" onClick={(e) => e.stopPropagation()}>
            <div
              className="dr-viewer-peek"
              onClick={() => setViewerIdx(prevViewerIdx)}
              title="Previous reel"
            >
              <img src={ATELIER_REELS[prevViewerIdx].poster} alt="" />
            </div>

            <div className="dr-viewer-main">
              <div
                className="dr-story-bars"
                style={{ gridTemplateColumns: `repeat(${ATELIER_REELS.length}, 1fr)` }}
              >
                {ATELIER_REELS.map((r, i) => (
                  <div
                    key={r.id}
                    className={`dr-story-seg ${
                      i < viewerIdx ? 'done' : i === viewerIdx ? 'active' : ''
                    }`}
                  />
                ))}
              </div>

              <div className="dr-viewer-hud">
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: '#E0C88F' }}>
                  @CARATSBYGRACE · {activeViewer.num}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="dr-ctrl-btn"
                    style={{ width: 32, height: 32 }}
                    onClick={() => setViewerMuted((m) => !m)}
                    aria-label={viewerMuted ? 'Unmute reel' : 'Mute reel'}
                  >
                    {viewerMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>
                  <button
                    type="button"
                    className="dr-ctrl-btn"
                    style={{ width: 32, height: 32 }}
                    onClick={() => setViewerIdx(null)}
                    aria-label="Close viewer"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <video
                key={activeViewer.id}
                src={activeViewer.videoSrc}
                poster={activeViewer.poster}
                autoPlay
                loop
                muted={viewerMuted}
                playsInline
              />

              <div className="dr-viewer-overlay">
                <span className="dr-card-tag">{activeViewer.tag}</span>
                <h3
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontSize: '1.55rem',
                    margin: '0 0 6px',
                  }}
                >
                  {activeViewer.title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'rgba(250,246,241,0.8)', margin: '0 0 14px' }}>
                  {activeViewer.blurb}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link
                    to={`/products/${activeViewer.productSlug}`}
                    className="ed-pill-btn ed-pill-btn-gold"
                    style={{ flex: 1, height: 38, fontSize: '0.7rem' }}
                  >
                    View Creation
                  </Link>
                  <a
                    href={buildWhatsAppUrl({
                      type: 'general',
                      customMessage: `Hello Carats by Grace! I saw "${activeViewer.title}" in your Atelier Reels and would love details.`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ed-pill-btn"
                    style={{ height: 38, padding: '0 14px', fontSize: '0.7rem' }}
                  >
                    <MessageCircle size={14} /> Enquire
                  </a>
                </div>
              </div>
            </div>

            <div
              className="dr-viewer-peek"
              onClick={() => setViewerIdx(nextViewerIdx)}
              title="Next reel"
            >
              <img src={ATELIER_REELS[nextViewerIdx].poster} alt="" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
