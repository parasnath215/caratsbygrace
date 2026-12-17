// src/components/editorial3d/AtelierFilmStage.jsx
// Inspired by ideas 2 (06-muse-film.png): Landscape Atelier Film inside gold brackets with blurred halo & drifting stills

import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, VolumeX, ArrowUpRight } from 'lucide-react';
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

const FILM_CSS = `
.af-section {
  padding: clamp(64px, 8vw, 108px) 0;
  position: relative;
}
.af-stage {
  position: relative;
  display: grid;
  grid-template-columns: 190px 1fr 190px;
  gap: 28px;
  align-items: center;
  margin-top: 28px;
}
.af-col {
  height: 440px;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%);
}
.af-col-track {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.af-col-track.up {
  animation: afDriftUp 26s linear infinite;
}
.af-col-track.down {
  animation: afDriftDown 26s linear infinite;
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
  width: 100%;
  aspect-ratio: 4 / 5;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.25);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.38);
}
.af-still img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.af-video-shell {
  position: relative;
  border-radius: 16px;
  padding: 10px;
}
/* Blurred video glow halo behind the main player */
.af-glow-video {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
  object-fit: cover;
  filter: blur(42px) saturate(1.4);
  opacity: 0.55;
  pointer-events: none;
  z-index: 0;
}
.af-video-frame {
  position: relative;
  z-index: 2;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.45);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.65);
  background: #14080C;
}
.af-video-frame video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
/* Gold L-shaped corner brackets */
.af-bracket {
  position: absolute;
  width: 18px;
  height: 18px;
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
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(18, 8, 12, 0.78);
  border: 1px solid rgba(224, 200, 143, 0.5);
  color: #FAF6F1;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

@media (max-width: 960px) {
  .af-stage {
    grid-template-columns: 1fr;
  }
  .af-col {
    display: none;
  }
}
`;

export default function AtelierFilmStage() {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  const toggleAudio = () => {
    if (!videoRef.current) return;
    const next = !muted;
    videoRef.current.muted = next;
    setMuted(next);
  };

  return (
    <section className="ed-stage-dark ed-crosshair-frame af-section" aria-label="Atelier Campaign Film">
      <style>{FILM_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div style={{ textAlign: 'center' }}>
          <span className="ed-eyebrow">ATELIER CAMPAIGN FILM</span>
          <h2 className="ed-mixed-title" style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4rem)' }}>
            Feel the <em>fire</em>
          </h2>
        </div>

        <div className="af-stage">
          {/* Left Drifting Stills */}
          <div className="af-col" aria-hidden="true">
            <div className="af-col-track up">
              {[...LEFT_STILLS, ...LEFT_STILLS].map((src, i) => (
                <div key={i} className="af-still">
                  <img src={src} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>

          {/* Center Landscape Film + Blurred Glow Backdrop */}
          <div className="af-video-shell">
            <span className="af-bracket af-b-tl" />
            <span className="af-bracket af-b-tr" />
            <span className="af-bracket af-b-bl" />
            <span className="af-bracket af-b-br" />

            <video
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
              className="af-glow-video"
            >
              <source src="/video/hero-desktop.mp4" type="video/mp4" />
            </video>

            <div className="af-video-frame">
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
                {muted ? <VolumeX size={14} color="#E0C88F" /> : <Volume2 size={14} color="#E0C88F" />}
                <span>{muted ? 'Sound Off' : 'Sound On'}</span>
              </button>
            </div>
          </div>

          {/* Right Drifting Stills */}
          <div className="af-col" aria-hidden="true">
            <div className="af-col-track down">
              {[...RIGHT_STILLS, ...RIGHT_STILLS].map((src, i) => (
                <div key={i} className="af-still">
                  <img src={src} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/collections" className="ed-pill-btn">
            Shop The Collection <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
