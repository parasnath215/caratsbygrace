// src/components/editorial3d/TheEditPedestals.jsx
// Inspired by ideas 2 (11-the-edit.png): Staggered cream-champagne pedestals still life ("Top 7 Creations")

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, ArrowRight } from 'lucide-react';
import { getStoredProducts } from '../../data/products';
import { useWishlist } from '../../context/WishlistContext';
import './editorial3d.css';

const PEDESTAL_SPECS = [
  { num: 'N° 03', height: 112, order: 1 },
  { num: 'N° 02', height: 175, order: 2 },
  { num: 'N° 06', height: 96, order: 3 },
  { num: 'N° 01', height: 245, order: 4 },
  { num: 'N° 04', height: 132, order: 5 },
  { num: 'N° 05', height: 184, order: 6 },
  { num: 'N° 07', height: 122, order: 7 },
];

const EDIT_CSS = `
.te-section {
  padding: clamp(64px, 8vw, 112px) 0 0;
  background: radial-gradient(circle at 65% 25%, #8A1E3D 0%, #520C22 52%, #29040F 100%);
  position: relative;
  overflow: hidden;
  color: #FAF6F1;
}
/* Slanted studio light shaft */
.te-sunbeam {
  position: absolute;
  top: -12%;
  right: 8%;
  width: 44%;
  height: 110%;
  background: linear-gradient(180deg, rgba(255, 240, 214, 0.16) 0%, rgba(255, 240, 214, 0) 80%);
  transform: skewX(-24deg);
  pointer-events: none;
}
.te-stage {
  position: relative;
  max-width: 1280px;
  margin: 44px auto 0;
  padding-inline: 20px;
  min-height: 410px;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: clamp(8px, 1.4vw, 18px);
  align-items: end;
}
.te-slot {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}
.te-piece-orb {
  width: clamp(68px, 7.6vw, 108px);
  height: clamp(68px, 7.6vw, 108px);
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid rgba(224, 200, 143, 0.72);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.48);
  margin-bottom: 10px;
  transition: transform 0.3s cubic-bezier(0.22, 0.61, 0.36, 1), border-color 0.25s ease;
  background: #FAF6F1;
}
.te-slot:hover .te-piece-orb,
.te-slot.active .te-piece-orb {
  transform: translateY(-8px) scale(1.08);
  border-color: #FFFFFF;
}
.te-piece-orb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.te-plinth {
  width: 100%;
  background: linear-gradient(180deg, #E5D9C4 0%, #C7B69B 55%, #A69378 100%);
  border-top: 2px solid #FAF4E8;
  border-radius: 3px 3px 0 0;
  box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.26);
  display: flex;
  justify-content: center;
  padding-top: 16px;
  transition: filter 0.25s ease;
}
.te-slot.active .te-plinth,
.te-slot:hover .te-plinth {
  filter: brightness(1.08);
}
.te-plinth-num {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  font-size: 0.9rem;
  letter-spacing: 0.12em;
  color: rgba(45, 29, 20, 0.72);
}
.te-hover-card {
  position: relative;
  max-width: 440px;
  margin: 22px auto 0;
  padding: 14px 18px;
  border-radius: 16px;
  background: rgba(24, 10, 15, 0.88);
  border: 1px solid rgba(224, 200, 143, 0.36);
  backdrop-filter: blur(14px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.42);
}
@media (max-width: 820px) {
  .te-stage {
    grid-template-columns: repeat(4, 1fr);
    min-height: 290px;
  }
  .te-slot:nth-child(n+5) {
    display: none;
  }
}
`;

export default function TheEditPedestals() {
  const products = useMemo(() => {
    const all = getStoredProducts();
    return all.filter((p) => p.isExclusiveCollection || p.featured).slice(0, 7);
  }, []);
  const { items: wishlist, toggleWishlist } = useWishlist();
  const [activeIdx, setActiveIdx] = useState(3); // Center N° 01 pedestal active by default

  const activeProd = products[activeIdx] || products[0];
  const isSaved = activeProd ? wishlist.some((w) => w.id === activeProd.id) : false;

  return (
    <section className="ed-crosshair-frame te-section" aria-label="The Atelier Edit">
      <style>{EDIT_CSS}</style>
      <div className="te-sunbeam" aria-hidden="true" />
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />

      <div className="ed-wrap" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <h2
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 400,
            fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)',
            margin: '0 0 8px',
          }}
        >
          Top 7 Signature Creations
        </h2>
        <span className="ed-eyebrow" style={{ justifyContent: 'center', marginBottom: 0 }}>
          HOVER OR TAP A PEDESTAL TO INSPECT · + SAVE TO VAULT
        </span>

        {activeProd && (
          <div className="te-hover-card">
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <div style={{ fontSize: '0.64rem', letterSpacing: '0.18em', color: '#E0C88F', textTransform: 'uppercase' }}>
                {PEDESTAL_SPECS[activeIdx]?.num} · {activeProd.isOneOfOne ? '1-OF-1 EXCLUSIVE' : 'IGI CERTIFIED'}
              </div>
              <Link
                to={`/products/${activeProd.slug}`}
                style={{
                  display: 'block',
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontStyle: 'italic',
                  fontSize: '1.42rem',
                  color: '#FAF6F1',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {activeProd.name}
              </Link>
              <div style={{ fontSize: '0.76rem', color: 'rgba(250,246,241,0.72)' }}>
                {activeProd.caratWeight} · {activeProd.metal}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <Link
                to={`/products/${activeProd.slug}`}
                className="ed-pill-btn"
                style={{ height: 36, padding: '0 14px', fontSize: '0.68rem' }}
              >
                View <ArrowRight size={12} />
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(activeProd)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: 'none',
                  background: isSaved ? '#E0C88F' : '#FAF6F1',
                  color: '#17120F',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
                aria-label="Save to Vault"
              >
                {isSaved ? <Check size={16} /> : <Plus size={17} />}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Staggered Pedestal Still Life */}
      <div className="te-stage">
        {PEDESTAL_SPECS.map((spec, idx) => {
          const prod = products[idx];
          if (!prod) return null;
          return (
            <div
              key={prod.id}
              className={`te-slot ${activeIdx === idx ? 'active' : ''}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
            >
              <div className="te-piece-orb">
                <img src={prod.images?.[0]} alt={prod.name} loading="lazy" />
              </div>
              <div className="te-plinth" style={{ height: spec.height }}>
                <span className="te-plinth-num">{spec.num}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
