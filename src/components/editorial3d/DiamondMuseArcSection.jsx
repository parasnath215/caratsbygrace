// src/components/editorial3d/DiamondMuseArcSection.jsx
// Inspired by ideas 2 (05-muse-arc.png): Curved drifting Muse portraits + curved looping ribbon

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles } from 'lucide-react';
import { getStoredProducts } from '../../data/products';
import { useWishlist } from '../../context/WishlistContext';
import './editorial3d.css';

const MUSE_ENTRIES = [
  {
    num: '01',
    mood: 'SOLITAIRE · ROSE GOLD',
    title: 'After-hours fire',
    blurb: 'A 2.04 ct marquise solitaire catching candlelight in 18KT Rose Gold.',
    image: '/assets/model1/m1_8252_final.webp',
    productId: 'cg-24p009432',
  },
  {
    num: '02',
    mood: 'HAUTE JOAILLERIE · 1-OF-1',
    title: 'Emerald twilight',
    blurb: 'Chandelier diamonds and vivid colour, cut for black-tie evenings.',
    image: '/assets/model1/m1_8306_final.webp',
    productId: 'cg-24p008478',
  },
  {
    num: '03',
    mood: 'GALA · WHITE GOLD',
    title: 'Nocturne rivière',
    blurb: '8.22 carats of graduated oval diamonds resting along the collarbone.',
    image: '/assets/model2/m2_8090.webp',
    productId: 'cg-25p011471',
  },
  {
    num: '04',
    mood: 'BRIDAL · HERITAGE',
    title: 'Gilded veil',
    blurb: 'Heirloom luminosity paired with pure Type IIa VVS brilliance.',
    image: '/assets/model1/m1_8247_final.webp',
    productId: 'cg-26p005584',
  },
  {
    num: '05',
    mood: 'DAYLIGHT · STUDIO',
    title: 'Quiet scintillation',
    blurb: 'Everyday diamond bands engineered to layer effortlessly.',
    image: '/assets/model2/m2_8124.webp',
    productId: 'cg-24p008554',
  },
  {
    num: '06',
    mood: 'CAMPAIGN · YELLOW GOLD',
    title: 'Golden hour pear',
    blurb: 'Suspended pear-cut radiance designed to stand alone.',
    image: '/assets/model1/m1_8424_final.webp',
    productId: 'cg-26p006235',
  },
  {
    num: '07',
    mood: 'PRIVATE VIEW · 1-OF-1',
    title: 'The Empress edit',
    blurb: 'Hand-calibrated brilliance that will never be recreated twice.',
    image: '/assets/model2/cg_jewellers8471.webp',
    productId: 'cg-24p006031',
  },
  {
    num: '08',
    mood: 'ATELIER · CHANDELIER',
    title: 'Starlight drop',
    blurb: 'Sculptural ear-pendants that turn every glance into fire.',
    image: '/assets/model1/m1_8440_final.webp',
    productId: 'cg-25p000271',
  },
];

const MUSE_CSS = `
.ma-section {
  padding: clamp(64px, 8vw, 108px) 0 48px;
}
.ma-track-wrap {
  position: relative;
  width: 100%;
  overflow: hidden;
  padding: 28px 0 44px;
  cursor: grab;
}
.ma-track-wrap:active {
  cursor: grabbing;
}
.ma-track {
  display: flex;
  gap: 24px;
  width: max-content;
  will-change: transform;
  padding-inline: 24px;
}
.ma-card {
  position: relative;
  width: 280px;
  height: 390px;
  border-radius: 16px;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid rgba(224, 200, 143, 0.25);
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.42);
  background: #1B090F;
  transition: transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1), border-color 0.3s ease;
}
.ma-card:hover {
  border-color: rgba(224, 200, 143, 0.72);
  transform: translateY(-8px) scale(1.02) !important;
}
.ma-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 25%;
}
.ma-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(16, 6, 10, 0.1) 25%, rgba(16, 6, 10, 0.92) 100%);
}
.ma-num {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 2;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(20, 10, 14, 0.72);
  border: 1px solid rgba(250, 246, 241, 0.28);
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  color: #FAF6F1;
}
.ma-card-body {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 2;
}
.ma-card-mood {
  font-size: 0.62rem;
  letter-spacing: 0.2em;
  color: #E0C88F;
  margin-bottom: 4px;
  display: block;
}
.ma-card-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  font-size: 1.55rem;
  line-height: 1.1;
  color: #FAF6F1;
  margin: 0 0 6px;
}
.ma-card-blurb {
  font-size: 0.78rem;
  line-height: 1.45;
  color: rgba(250, 246, 241, 0.78);
  margin: 0 0 12px;
}
.ma-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ma-piece-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #FAF6F1;
  min-width: 0;
}
.ma-piece-chip img {
  position: static;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #E0C88F;
}
.ma-piece-chip span {
  font-size: 0.74rem;
  color: #E0C88F;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ma-save-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: none;
  background: #FAF6F1;
  color: #17120F;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}
.ma-save-btn.saved {
  background: #E0C88F;
}

/* Looping curved marquee ribbon */
.ma-marquee-band {
  margin-top: 8px;
  padding: 14px 0;
  border-top: 1px solid rgba(224, 200, 143, 0.22);
  border-bottom: 1px solid rgba(224, 200, 143, 0.22);
  transform: rotate(-1.2deg) scale(1.03);
  background: rgba(18, 5, 10, 0.55);
  overflow: hidden;
}
.ma-marquee-inner {
  display: flex;
  gap: 32px;
  width: max-content;
  animation: maScroll 32s linear infinite;
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: clamp(1.15rem, 2vw, 1.5rem);
  color: #FAF6F1;
  white-space: nowrap;
}
.ma-marquee-inner em {
  color: #E0C88F;
  font-style: italic;
}
@keyframes maScroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
`;

export default function DiamondMuseArcSection() {
  const products = useMemo(() => getStoredProducts(), []);
  const { items: wishlist, toggleWishlist } = useWishlist();
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const offsetRef = useRef(0);
  const [dragState, setDragState] = useState({ down: false, startX: 0 });

  const enrichedMuses = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return MUSE_ENTRIES.map((m, i) => ({
      ...m,
      product: map.get(m.productId) || products[i % products.length],
    }));
  }, [products]);

  const cardsLoop = useMemo(() => [...enrichedMuses, ...enrichedMuses], [enrichedMuses]);

  useEffect(() => {
    let raf;
    const step = () => {
      raf = requestAnimationFrame(step);
      const el = trackRef.current;
      if (!el) return;
      if (!pausedRef.current) {
        offsetRef.current -= 0.55;
        const half = el.scrollWidth / 2;
        if (Math.abs(offsetRef.current) >= half) {
          offsetRef.current = 0;
        }
        el.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const isSaved = (id) => wishlist.some((w) => w.id === id);

  return (
    <section className="ed-stage-wine ed-crosshair-frame ma-section" aria-label="Worn by Muses">
      <style>{MUSE_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div className="ed-section-head">
          <div>
            <span className="ed-eyebrow">THE ATELIER MUSES — EIGHT PORTRAITS</span>
            <h2 className="ed-mixed-title">
              WORN BY <em>muses</em>
            </h2>
          </div>
          <p className="ed-section-sub">
            Eight silhouettes, eight signature diamond creations — photographed the way they
            catch real evening light. Pause on any portrait to save the piece to your vault.
          </p>
        </div>
      </div>

      {/* Drifting Arc Strip */}
      <div
        className="ma-track-wrap"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
          setDragState({ down: false, startX: 0 });
        }}
        onPointerDown={(e) => {
          pausedRef.current = true;
          setDragState({ down: true, startX: e.clientX });
        }}
        onPointerMove={(e) => {
          if (!dragState.down || !trackRef.current) return;
          const dx = e.clientX - dragState.startX;
          offsetRef.current += dx;
          const half = trackRef.current.scrollWidth / 2;
          if (offsetRef.current > 0) offsetRef.current = -half;
          if (Math.abs(offsetRef.current) >= half) offsetRef.current = 0;
          trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
          setDragState({ down: true, startX: e.clientX });
        }}
        onPointerUp={() => {
          setDragState({ down: false, startX: 0 });
        }}
      >
        <div ref={trackRef} className="ma-track">
          {cardsLoop.map((muse, idx) => {
            const tilt = ((idx % 5) - 2) * 2.2;
            const arcY = Math.abs((idx % 5) - 2) * 8;
            const prod = muse.product;
            const saved = prod ? isSaved(prod.id) : false;

            return (
              <article
                key={`${muse.num}-${idx}`}
                className="ma-card"
                style={{ transform: `translateY(${arcY}px) rotate(${tilt}deg)` }}
              >
                <img src={muse.image} alt={muse.title} loading="lazy" draggable={false} />
                <span className="ma-num">{muse.num}</span>

                <div className="ma-card-body">
                  <span className="ma-card-mood">{muse.mood}</span>
                  <h3 className="ma-card-title">{muse.title}</h3>
                  <p className="ma-card-blurb">{muse.blurb}</p>

                  {prod && (
                    <div className="ma-card-foot">
                      <Link to={`/products/${prod.slug}`} className="ma-piece-chip">
                        {prod.images?.[0] && <img src={prod.images[0]} alt={prod.name} />}
                        <span>{prod.caratWeight}</span>
                      </Link>
                      <button
                        type="button"
                        className={`ma-save-btn ${saved ? 'saved' : ''}`}
                        onClick={() => toggleWishlist(prod)}
                      >
                        <Heart size={12} fill={saved ? '#17120F' : 'none'} />
                        {saved ? 'Saved' : 'Save +'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Curved Marquee Ribbon */}
      <div className="ma-marquee-band" aria-hidden="true">
        <div className="ma-marquee-inner">
          {[0, 1].map((dup) => (
            <React.Fragment key={dup}>
              <span>
                <strong>One Design.</strong> <em>One Owner.</em> ✦
              </span>
              <span>
                <strong>IGI Certified</strong> <em>Type IIa Brilliance</em> ✦
              </span>
              <span>
                <strong>BIS 750</strong> <em>Hallmarked 18KT Gold</em> ✦
              </span>
              <span>
                <strong>Mahanagar Atelier</strong> <em>Lucknow</em> ✦
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="ed-wrap" style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 34 }}>
        <Link to="/collections" className="ed-pill-btn ed-pill-btn-gold">
          Explore All Creations
        </Link>
        <Link to="/atelier" className="ed-pill-btn">
          <Sparkles size={14} /> Step Inside 3D Atelier
        </Link>
      </div>
    </section>
  );
}
