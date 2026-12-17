// src/components/editorial3d/PedestalHeroStage.jsx
// Inspired by ideas 2 (01-sale-hero.png): Spotlit Burgundy Atelier Room with central tiered 3D Diamond Pedestal,
// glowing lightboxes, flanking tilted diamond creations, and Prev/Next piece selector.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, MessageCircle } from 'lucide-react';
import { getStoredProducts } from '../../data/products';
import { createBoutiqueMaterials, createMoodSkyTexture } from '../../atelier3d/materials';
import { createJewellerySculpture } from '../../atelier3d/diamondGeometry';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import './editorial3d.css';

const HERO_CSS = `
.ph-hero {
  position: relative;
  min-height: clamp(620px, 90vh, 840px);
  background: radial-gradient(circle at 50% 44%, #821233 0%, #4C081D 48%, #21030D 100%);
  color: #FAF6F1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(28px, 4vw, 48px) 0 clamp(32px, 4.5vw, 52px);
}

/* Two glowing vertical atelier lightboxes (matching 01-sale-hero.png) */
.ph-lightbox {
  position: absolute;
  top: 22%;
  width: clamp(92px, 10vw, 148px);
  height: clamp(240px, 42vh, 380px);
  background: linear-gradient(180deg, rgba(255, 251, 240, 0.96) 0%, rgba(250, 238, 210, 0.92) 100%);
  border: 4px solid #15070B;
  box-shadow: 0 0 70px rgba(255, 232, 180, 0.32);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 1;
}
.ph-lightbox.left {
  left: clamp(4%, 13vw, 18%);
  transform: rotate(-3deg);
}
.ph-lightbox.right {
  right: clamp(4%, 13vw, 18%);
  transform: rotate(3deg);
}
.ph-lightbox span {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  font-family: 'Jost', sans-serif;
  font-size: clamp(0.85rem, 1.3vw, 1.25rem);
  font-weight: 600;
  letter-spacing: 0.28em;
  color: #5D0A24;
  text-transform: uppercase;
}

.ph-top-copy {
  position: relative;
  z-index: 4;
  text-align: center;
  padding-inline: 20px;
}
.ph-headline {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 500;
  font-size: clamp(2.6rem, 6vw, 5.4rem);
  line-height: 0.95;
  margin: 6px auto 0;
  max-width: 16ch;
  color: #FAF6F1;
  text-shadow: 0 12px 34px rgba(0, 0, 0, 0.35);
}
.ph-headline em {
  font-style: italic;
  font-weight: 300;
  color: #E5B9A8;
}

/* Central 3D Canvas + Flanking Showcase Cards */
.ph-stage-row {
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-columns: 1fr minmax(280px, 460px) 1fr;
  align-items: center;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding-inline: clamp(16px, 4vw, 48px);
}
.ph-flank-pair {
  display: flex;
  justify-content: center;
  gap: 18px;
}
.ph-flank-card {
  width: 112px;
  height: 152px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.35);
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.45);
  cursor: pointer;
  background: #1A080E;
  transition: transform 0.3s ease, border-color 0.25s ease;
}
.ph-flank-card:hover {
  border-color: #FAF6F1;
  transform: translateY(-6px) scale(1.05) !important;
}
.ph-flank-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ph-center-stage {
  position: relative;
  height: clamp(270px, 38vh, 360px);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ph-arrow-btn {
  position: absolute;
  top: 52%;
  transform: translateY(-50%);
  z-index: 5;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(250, 246, 241, 0.28);
  background: rgba(20, 8, 12, 0.65);
  backdrop-filter: blur(8px);
  color: #FAF6F1;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}
.ph-arrow-btn:hover {
  background: #FAF6F1;
  color: #17120F;
}
.ph-arrow-btn.prev { left: 4px; }
.ph-arrow-btn.next { right: 4px; }

.ph-bottom-bar {
  position: relative;
  z-index: 4;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
  padding-inline: clamp(20px, 5vw, 64px);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: end;
  gap: 20px;
}
.ph-piece-meta small {
  display: block;
  font-size: 0.68rem;
  letter-spacing: 0.2em;
  color: #E0C88F;
  margin-bottom: 4px;
}
.ph-piece-meta h2 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  font-weight: 400;
  font-size: clamp(1.35rem, 2.2vw, 1.95rem);
  margin: 0;
  color: #FAF6F1;
}
.ph-ctas {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}
.ph-right-spec {
  text-align: right;
}
.ph-right-spec .carat {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: clamp(1.4rem, 2.4vw, 2rem);
  color: #E0C88F;
  display: block;
  line-height: 1;
}
.ph-right-spec .cert {
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(250, 246, 241, 0.72);
}

@media (max-width: 980px) {
  .ph-lightbox { display: none; }
  .ph-stage-row { grid-template-columns: 1fr; }
  .ph-flank-pair { display: none; }
  .ph-bottom-bar {
    grid-template-columns: 1fr;
    text-align: center;
    justify-items: center;
  }
  .ph-right-spec { text-align: center; }
}
`;

export default function PedestalHeroStage() {
  const heroPieces = useMemo(() => {
    const all = getStoredProducts();
    return all.filter((p) => p.featured || p.isExclusiveCollection).slice(0, 6);
  }, []);

  const [activeIdx, setActiveIdx] = useState(0);
  const canvasHostRef = useRef(null);
  const swapRef = useRef(null);

  const activePiece = heroPieces[activeIdx] || heroPieces[0];

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return undefined;

    const w = host.clientWidth || 420;
    const h = host.clientHeight || 340;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 30);
    camera.position.set(0, 0.62, 1.48);
    camera.lookAt(0, 0.24, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const sky = createMoodSkyTexture('sunset');
    scene.environment = pmrem.fromEquirectangular(sky).texture;

    const mats = createBoutiqueMaterials();

    scene.add(new THREE.HemisphereLight(0xfff0dd, 0x3b0b1a, 1.3));
    const key = new THREE.DirectionalLight(0xffe7c2, 3.4);
    key.position.set(2.5, 4.2, 2.6);
    scene.add(key);

    // Tiered Rose-Gold & Burgundy Pedestal (01-sale-hero.png)
    const tierGroup = new THREE.Group();
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.06, 48), mats.burgundyVelvet);
    tier1.position.y = -0.09;
    tierGroup.add(tier1);
    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.012, 10, 48), mats.roseGold);
    rim1.rotation.x = Math.PI / 2;
    rim1.position.y = -0.06;
    tierGroup.add(rim1);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.06, 48), mats.burgundyVelvet);
    tier2.position.y = -0.025;
    tierGroup.add(tier2);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.012, 10, 48), mats.brass);
    rim2.rotation.x = Math.PI / 2;
    rim2.position.y = 0.005;
    tierGroup.add(rim2);

    scene.add(tierGroup);

    const pieceSlot = new THREE.Group();
    pieceSlot.position.y = 0.015;
    scene.add(pieceSlot);

    let sparkles = [];
    const mountPiece = (piece) => {
      while (pieceSlot.children.length) {
        pieceSlot.remove(pieceSlot.children[0]);
      }
      const displayType =
        piece.category === 'necklaces'
          ? 'necklace'
          : piece.category === 'earrings'
            ? 'earrings'
            : piece.category === 'bracelets'
              ? 'bracelet'
              : piece.category === 'pendants'
                ? 'pendant'
                : 'ring';
      const built = createJewellerySculpture({ displayType, product: piece }, mats);
      built.group.scale.setScalar(1.36);
      pieceSlot.add(built.group);
      sparkles = built.sparkles;
    };

    if (heroPieces[0]) mountPiece(heroPieces[0]);
    swapRef.current = mountPiece;

    const onResize = () => {
      const nw = host.clientWidth || 420;
      const nh = host.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      pieceSlot.rotation.y += dt * 0.58;
      sparkles.forEach((sp) => {
        sp.material.opacity = 0.6 + 0.4 * Math.sin(t * 4.0);
      });
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      sky.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [heroPieces]);

  useEffect(() => {
    if (activePiece && swapRef.current) {
      swapRef.current(activePiece);
    }
  }, [activePiece]);

  const step = (dir) => {
    setActiveIdx((i) => (i + dir + heroPieces.length) % heroPieces.length);
  };

  return (
    <section className="ph-hero ed-crosshair-frame" aria-label="Carats by Grace Hero Showcase">
      <style>{HERO_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      {/* Glowing Lightboxes */}
      <div className="ph-lightbox left" aria-hidden="true">
        <span>TYPE IIa GROWN</span>
      </div>
      <div className="ph-lightbox right" aria-hidden="true">
        <span>IGI CERTIFIED</span>
      </div>

      {/* Top Headline */}
      <div className="ph-top-copy">
        <span className="ed-eyebrow" style={{ justifyContent: 'center' }}>
          CARATS BY GRACE · MAHANAGAR ATELIER
        </span>
        <h1 className="ph-headline">
          YOUR GROWN <em>diamond</em> DESTINATION.
        </h1>
      </div>

      {/* Center Pedestal Stage + Flanking Showcase Thumbnails */}
      <div className="ph-stage-row">
        <div className="ph-flank-pair">
          {heroPieces.slice(1, 3).map((p, idx) => (
            <div
              key={p.id}
              className="ph-flank-card"
              style={{ transform: `rotate(${idx === 0 ? -9 : -4}deg) translateY(${idx === 0 ? 18 : 0}px)` }}
              onClick={() => setActiveIdx(idx + 1)}
              title={p.name}
            >
              <img src={p.images?.[0]} alt={p.name} />
            </div>
          ))}
        </div>

        <div className="ph-center-stage">
          <button
            type="button"
            className="ph-arrow-btn prev"
            onClick={() => step(-1)}
            aria-label="Previous featured piece"
          >
            <ChevronLeft size={18} />
          </button>

          <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />

          <button
            type="button"
            className="ph-arrow-btn next"
            onClick={() => step(1)}
            aria-label="Next featured piece"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="ph-flank-pair">
          {heroPieces.slice(3, 5).map((p, idx) => (
            <div
              key={p.id}
              className="ph-flank-card"
              style={{ transform: `rotate(${idx === 0 ? 4 : 9}deg) translateY(${idx === 0 ? 0 : 18}px)` }}
              onClick={() => setActiveIdx(idx + 3)}
              title={p.name}
            >
              <img src={p.images?.[0]} alt={p.name} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Readout & Dual Action CTAs */}
      {activePiece && (
        <div className="ph-bottom-bar">
          <div className="ph-piece-meta">
            <small>
              0{activeIdx + 1} / 0{heroPieces.length} · {activePiece.diamondShape?.toUpperCase()}
            </small>
            <h2>{activePiece.name}</h2>
          </div>

          <div className="ph-ctas">
            <Link to="/atelier" className="ed-pill-btn ed-pill-btn-gold">
              <Sparkles size={15} />
              Step Inside 3D Atelier
              <ArrowRight size={15} />
            </Link>
            <Link to="/collections" className="ed-pill-btn">
              Explore Collections
            </Link>
            <a
              href={buildWhatsAppUrl({ type: 'order', product: activePiece })}
              target="_blank"
              rel="noopener noreferrer"
              className="ed-pill-btn"
            >
              <MessageCircle size={15} color="#E0C88F" />
              Concierge
            </a>
          </div>

          <div className="ph-right-spec">
            <span className="carat">{activePiece.caratWeight}</span>
            <span className="cert">
              {activePiece.metal} · {activePiece.clarity || 'VVS'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
