// src/components/editorial3d/DiamondSwatchBar.jsx
// Inspired by ideas 2 (07-swatch-bar.png): Tilted interactive diamond cards with precision gemology bars

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, Sparkles, ArrowRight } from 'lucide-react';
import { getStoredProducts } from '../../data/products';
import { useWishlist } from '../../context/WishlistContext';
import './editorial3d.css';

const BAR_STYLES = `
.sb-section {
  padding: clamp(64px, 8vw, 108px) 0;
}
.sb-rail {
  display: flex;
  gap: 22px;
  overflow-x: auto;
  padding: 20px clamp(20px, 5vw, 72px) 34px;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.sb-rail::-webkit-scrollbar {
  display: none;
}
.sb-card {
  position: relative;
  width: 310px;
  min-height: 455px;
  border-radius: 18px;
  padding: 20px;
  flex-shrink: 0;
  scroll-snap-align: center;
  border: 1px solid rgba(250, 246, 241, 0.2);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.25s ease, box-shadow 0.3s ease, border-color 0.25s ease;
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}
.sb-card:hover {
  border-color: rgba(224, 200, 143, 0.72);
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.62);
}
.sb-card-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  color: rgba(250, 246, 241, 0.76);
  text-transform: uppercase;
}
.sb-bg-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 2rem;
  font-weight: 600;
  line-height: 0.96;
  text-align: center;
  color: #FAF6F1;
  margin: 10px 0 8px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.sb-media-box {
  position: relative;
  height: 188px;
  margin: 4px auto 12px;
  width: 188px;
  border-radius: 50%;
  padding: 6px;
  background: radial-gradient(circle, rgba(224, 200, 143, 0.25), transparent 72%);
  border: 1px solid rgba(224, 200, 143, 0.35);
}
.sb-media-box img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}
.sb-float-tag {
  position: absolute;
  right: -12px;
  top: 16px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(18, 9, 13, 0.88);
  border: 1px solid #E0C88F;
  font-size: 0.65rem;
  letter-spacing: 0.14em;
  color: #E0C88F;
}
.sb-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 14px;
  margin-bottom: 14px;
}
.sb-metric-row label {
  display: block;
  font-size: 0.66rem;
  color: rgba(250, 246, 241, 0.75);
  margin-bottom: 4px;
}
.sb-metric-track {
  height: 3px;
  border-radius: 2px;
  background: rgba(250, 246, 241, 0.2);
  overflow: hidden;
}
.sb-metric-fill {
  height: 100%;
  background: #FAF6F1;
  border-radius: 2px;
}
.sb-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid rgba(250, 246, 241, 0.14);
}
.sb-carat-val {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 1.5rem;
  color: #FAF6F1;
  line-height: 1;
}
.sb-carat-sub {
  display: block;
  font-size: 0.68rem;
  color: rgba(250, 246, 241, 0.68);
}
.sb-plus-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: #FAF6F1;
  color: #17120F;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease;
}
.sb-plus-btn:hover {
  transform: scale(1.08);
  background: #E0C88F;
}
`;

function pickCardBackground(metal = '', idx = 0) {
  const m = metal.toLowerCase();
  if (m.includes('rose')) {
    return 'linear-gradient(155deg, rgba(164, 58, 86, 0.92) 0%, rgba(72, 16, 34, 0.96) 100%)';
  }
  if (m.includes('white')) {
    return 'linear-gradient(155deg, rgba(64, 48, 66, 0.94) 0%, rgba(28, 16, 28, 0.98) 100%)';
  }
  return idx % 2 === 0
    ? 'linear-gradient(155deg, rgba(126, 25, 52, 0.92) 0%, rgba(48, 8, 22, 0.98) 100%)'
    : 'linear-gradient(155deg, rgba(112, 62, 46, 0.92) 0%, rgba(44, 16, 16, 0.98) 100%)';
}

export default function DiamondSwatchBar() {
  const products = useMemo(() => {
    const all = getStoredProducts();
    return all.filter((p) => p.featured || p.isExclusiveCollection).slice(0, 8);
  }, []);
  const { items: wishlist, toggleWishlist } = useWishlist();
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e, idx) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHoveredIdx(idx);
    setTilt({ rx: -y * 9, ry: x * 11 });
  };

  return (
    <section className="ed-stage-dark ed-crosshair-frame sb-section" aria-label="Pick Your Brilliance">
      <style>{BAR_STYLES}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div className="ed-section-head">
          <div>
            <span className="ed-eyebrow">THE DIAMOND BAR — EIGHT CREATIONS</span>
            <h2 className="ed-mixed-title">
              PICK YOUR <em>brilliance</em>
            </h2>
          </div>
          <p className="ed-section-sub">
            Tilt a showcase card to compare Cut, Clarity, Fire, and Rarity. Press{' '}
            <strong>+</strong> to save a creation to your Private Vault.
          </p>
        </div>
      </div>

      <div className="sb-rail">
        {products.map((prod, idx) => {
          const isSaved = wishlist.some((w) => w.id === prod.id);
          const baseTilt = ((idx % 3) - 1) * 1.4;
          const activeTransform =
            hoveredIdx === idx
              ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`
              : `rotate(${baseTilt}deg)`;

          // Short display title (first 2-3 words)
          const shortTitle = prod.name.split(' ').slice(0, 3).join(' ');

          return (
            <article
              key={prod.id}
              className="sb-card"
              style={{
                background: pickCardBackground(prod.metal, idx),
                transform: activeTransform,
              }}
              onMouseMove={(e) => handleMove(e, idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div>
                <div className="sb-card-top">
                  <span>0{idx + 1} / 0{products.length}</span>
                  <span>{prod.diamondShape}</span>
                </div>

                <h3 className="sb-bg-title">{shortTitle}</h3>

                <div className="sb-media-box">
                  <Link to={`/products/${prod.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                    <img src={prod.images?.[0]} alt={prod.name} loading="lazy" />
                  </Link>
                  <span className="sb-float-tag">
                    {prod.isOneOfOne ? '1-OF-1' : 'IGI CERTIFIED'}
                  </span>
                </div>
              </div>

              <div>
                <div className="sb-metrics">
                  <div className="sb-metric-row">
                    <label>Fire &amp; Brilliance</label>
                    <div className="sb-metric-track">
                      <div className="sb-metric-fill" style={{ width: '96%' }} />
                    </div>
                  </div>
                  <div className="sb-metric-row">
                    <label>VVS Clarity</label>
                    <div className="sb-metric-track">
                      <div className="sb-metric-fill" style={{ width: '94%' }} />
                    </div>
                  </div>
                  <div className="sb-metric-row">
                    <label>D–F Colour</label>
                    <div className="sb-metric-track">
                      <div className="sb-metric-fill" style={{ width: '98%' }} />
                    </div>
                  </div>
                  <div className="sb-metric-row">
                    <label>Showroom Rarity</label>
                    <div className="sb-metric-track">
                      <div
                        className="sb-metric-fill"
                        style={{ width: prod.isOneOfOne ? '100%' : '82%' }}
                      />
                    </div>
                  </div>
                </div>

                <div className="sb-card-foot">
                  <div>
                    <span className="sb-carat-val">{prod.caratWeight}</span>
                    <span className="sb-carat-sub">{prod.metal}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Link
                      to={`/atelier?piece=${prod.id}`}
                      title="Inspect in 3D Showroom"
                      style={{
                        fontSize: '0.68rem',
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#E0C88F',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Sparkles size={12} /> 3D
                    </Link>

                    <button
                      type="button"
                      className="sb-plus-btn"
                      onClick={() => toggleWishlist(prod)}
                      aria-label={isSaved ? 'Remove from Vault' : 'Save to Vault'}
                      title={isSaved ? 'Saved in Vault' : 'Save to Private Vault'}
                    >
                      {isSaved ? <Check size={17} /> : <Plus size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="ed-wrap" style={{ textAlign: 'center', marginTop: 10 }}>
        <Link to="/collections" className="ed-pill-btn">
          View All 70 Creations <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
