// src/components/editorial3d/DiamondTryOnFinder.jsx
// Inspired by ideas 2 (10-shade-finder.png): Interactive Layered SVG Hand, Skin Tone & Diamond Cut Try-On

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getStoredProducts } from '../../data/products';
import './editorial3d.css';

const SKIN_TONES = [
  { id: 'porcelain', name: 'Porcelain', base: '#F7DFD0', shadow: '#D8B39D', highlight: '#FFF3EC' },
  { id: 'ivory', name: 'Warm Ivory', base: '#ECC8AE', shadow: '#C89B7C', highlight: '#FBE5D4' },
  { id: 'honey', name: 'Honey', base: '#D9A77F', shadow: '#B07B53', highlight: '#ECC3A2' },
  { id: 'caramel', name: 'Caramel', base: '#BD8359', shadow: '#905B35', highlight: '#D59E76' },
  { id: 'chestnut', name: 'Chestnut', base: '#8C583A', shadow: '#643A22', highlight: '#A67252' },
  { id: 'espresso', name: 'Espresso', base: '#5B3522', shadow: '#3A1F12', highlight: '#764932' },
];

const METALS = [
  { id: 'rose', label: '18KT Rose Gold', fill: '#DFAC92', rim: '#A57056', swatch: '#D69F83' },
  { id: 'yellow', label: '18KT Yellow Gold', fill: '#E8C574', rim: '#AA8435', swatch: '#D9B45C' },
  { id: 'white', label: '18KT White Gold', fill: '#E5E8EE', rim: '#9BA2AF', swatch: '#DCE1EA' },
];

const DIAMOND_CUTS = [
  { id: 'Round Brilliant', label: 'Round', desc: '57-facet timeless fire' },
  { id: 'Marquise Cut', label: 'Marquise', desc: 'Elongated royal silhouette' },
  { id: 'Oval Cut', label: 'Oval', desc: 'Luminous finger-lengthening cut' },
  { id: 'Pear Cut', label: 'Pear', desc: 'Teardrop brilliance' },
  { id: 'Princess Cut', label: 'Princess', desc: 'Architectural square fire' },
  { id: 'Emerald Cut', label: 'Emerald', desc: 'Hall-of-mirrors step facets' },
];

const CARAT_SCALES = [
  { label: '1.0 ct', scale: 0.85 },
  { label: '2.0 ct', scale: 1.08 },
  { label: '3.5 ct', scale: 1.32 },
];

const TRYON_CSS = `
.tf-section {
  padding: clamp(64px, 8vw, 108px) 0;
}
.tf-card {
  margin-top: 24px;
  border-radius: 22px;
  padding: clamp(20px, 3vw, 34px);
  background: linear-gradient(155deg, rgba(64, 10, 28, 0.72) 0%, rgba(30, 5, 14, 0.92) 100%);
  border: 1px solid rgba(224, 200, 143, 0.24);
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: clamp(24px, 3.5vw, 44px);
  align-items: center;
  box-shadow: 0 32px 72px rgba(0, 0, 0, 0.48);
}
.tf-stage {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: radial-gradient(circle at 50% 45%, #2D0C17 0%, #16050B 100%);
  border: 1px solid rgba(224, 200, 143, 0.22);
}
.tf-wrist-tag {
  position: absolute;
  right: 14px;
  bottom: 14px;
  padding: 7px 12px;
  border-radius: 10px;
  background: rgba(18, 8, 12, 0.82);
  border: 1px solid rgba(224, 200, 143, 0.3);
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #E0C88F;
}
.tf-label {
  font-size: 0.66rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(250, 246, 241, 0.68);
  display: block;
  margin: 14px 0 8px;
}
.tf-tones {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.tf-tone-dot {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.18);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease;
}
.tf-tone-dot.active {
  border-color: #FAF6F1;
  transform: scale(1.12);
  box-shadow: 0 0 0 3px rgba(224, 200, 143, 0.35);
}
.tf-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tf-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(250, 246, 241, 0.2);
  background: rgba(255, 255, 255, 0.04);
  color: #FAF6F1;
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: all 0.2s ease;
}
.tf-pill.active {
  background: #FAF6F1;
  color: #17120F;
  border-color: #FAF6F1;
  font-weight: 600;
}
.tf-match-box {
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(224, 200, 143, 0.25);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
@media (max-width: 900px) {
  .tf-card { grid-template-columns: 1fr; }
}
`;

function DiamondCutSvg({ cutId, scale, metal }) {
  const s = scale;
  const cx = 250;
  const cy = 190;

  let outerPath = '';
  let tablePath = '';
  if (cutId === 'Marquise Cut') {
    outerPath = `M ${cx} ${cy - 34 * s} Q ${cx + 22 * s} ${cy} ${cx} ${cy + 34 * s} Q ${cx - 22 * s} ${cy} ${cx} ${cy - 34 * s} Z`;
    tablePath = `M ${cx} ${cy - 19 * s} Q ${cx + 12 * s} ${cy} ${cx} ${cy + 19 * s} Q ${cx - 12 * s} ${cy} ${cx} ${cy - 19 * s} Z`;
  } else if (cutId === 'Oval Cut') {
    outerPath = `M ${cx} ${cy - 28 * s} A ${19 * s} ${28 * s} 0 1 1 ${cx - 0.1} ${cy - 28 * s} Z`;
    tablePath = `M ${cx} ${cy - 16 * s} A ${11 * s} ${16 * s} 0 1 1 ${cx - 0.1} ${cy - 16 * s} Z`;
  } else if (cutId === 'Pear Cut') {
    outerPath = `M ${cx} ${cy - 32 * s} C ${cx + 24 * s} ${cy - 4 * s}, ${cx + 22 * s} ${cy + 28 * s}, ${cx} ${cy + 28 * s} C ${cx - 22 * s} ${cy + 28 * s}, ${cx - 24 * s} ${cy - 4 * s}, ${cx} ${cy - 32 * s} Z`;
    tablePath = `M ${cx} ${cy - 17 * s} C ${cx + 13 * s} ${cy}, ${cx + 12 * s} ${cy + 16 * s}, ${cx} ${cy + 16 * s} C ${cx - 12 * s} ${cy + 16 * s}, ${cx - 13 * s} ${cy}, ${cx} ${cy - 17 * s} Z`;
  } else if (cutId === 'Princess Cut' || cutId === 'Emerald Cut') {
    const w = cutId === 'Emerald Cut' ? 17 * s : 21 * s;
    const h = cutId === 'Emerald Cut' ? 25 * s : 21 * s;
    outerPath = `M ${cx - w + 5} ${cy - h} L ${cx + w - 5} ${cy - h} L ${cx + w} ${cy - h + 5} L ${cx + w} ${cy + h - 5} L ${cx + w - 5} ${cy + h} L ${cx - w + 5} ${cy + h} L ${cx - w} ${cy + h - 5} L ${cx - w} ${cy - h + 5} Z`;
    tablePath = `M ${cx - w * 0.56} ${cy - h * 0.56} L ${cx + w * 0.56} ${cy - h * 0.56} L ${cx + w * 0.56} ${cy + h * 0.56} L ${cx - w * 0.56} ${cy + h * 0.56} Z`;
  } else {
    // Round Brilliant
    const r = 23 * s;
    outerPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r} Z`;
    const tr = 13 * s;
    tablePath = `M ${cx} ${cy - tr} A ${tr} ${tr} 0 1 1 ${cx - 0.1} ${cy - tr} Z`;
  }

  return (
    <g>
      {/* Ring Shank across finger */}
      <rect
        x={cx - 33}
        y={cy - 7}
        width={66}
        height={14}
        rx={6}
        fill={`url(#metalGrad)`}
        stroke={metal.rim}
        strokeWidth="1.2"
      />
      {/* Prong setting */}
      <circle cx={cx - 14 * s} cy={cy - 14 * s} r="3" fill={metal.fill} stroke={metal.rim} />
      <circle cx={cx + 14 * s} cy={cy - 14 * s} r="3" fill={metal.fill} stroke={metal.rim} />
      <circle cx={cx - 14 * s} cy={cy + 14 * s} r="3" fill={metal.fill} stroke={metal.rim} />
      <circle cx={cx + 14 * s} cy={cy + 14 * s} r="3" fill={metal.fill} stroke={metal.rim} />

      {/* Faceted Diamond */}
      <path d={outerPath} fill="url(#diamondGrad)" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d={tablePath} fill="rgba(255,255,255,0.45)" stroke="rgba(255,255,255,0.9)" strokeWidth="0.8" />
      {/* Facet sparkle lines */}
      <line x1={cx - 16 * s} y1={cy - 14 * s} x2={cx + 16 * s} y2={cy + 14 * s} stroke="rgba(255,255,255,0.65)" strokeWidth="0.7" />
      <line x1={cx + 16 * s} y1={cy - 14 * s} x2={cx - 16 * s} y2={cy + 14 * s} stroke="rgba(255,255,255,0.65)" strokeWidth="0.7" />

      {/* Optical sparkle cross */}
      <path
        d={`M ${cx + 12 * s} ${cy - 22 * s} L ${cx + 14 * s} ${cy - 14 * s} L ${cx + 22 * s} ${cy - 12 * s} L ${cx + 14 * s} ${cy - 10 * s} L ${cx + 12 * s} ${cy - 2 * s} L ${cx + 10 * s} ${cy - 10 * s} L ${cx + 2 * s} ${cy - 12 * s} L ${cx + 10 * s} ${cy - 14 * s} Z`}
        fill="#FFFFFF"
        opacity="0.92"
      />
    </g>
  );
}

export default function DiamondTryOnFinder() {
  const products = useMemo(() => getStoredProducts(), []);
  const [skinIdx, setSkinIdx] = useState(2); // Honey default
  const [metalIdx, setMetalIdx] = useState(0); // Rose Gold default
  const [cutIdx, setCutIdx] = useState(1); // Marquise default
  const [caratIdx, setCaratIdx] = useState(1); // 2.0 ct default

  const skin = SKIN_TONES[skinIdx];
  const metal = METALS[metalIdx];
  const cut = DIAMOND_CUTS[cutIdx];
  const carat = CARAT_SCALES[caratIdx];

  const matchedProduct = useMemo(() => {
    const exact = products.find(
      (p) =>
        p.category === 'rings' &&
        (p.diamondShape || '').toLowerCase().includes(cut.label.toLowerCase()) &&
        (p.metal || '').toLowerCase().includes(metal.id)
    );
    if (exact) return exact;
    const shapeOnly = products.find(
      (p) =>
        p.category === 'rings' &&
        (p.diamondShape || '').toLowerCase().includes(cut.label.toLowerCase())
    );
    return shapeOnly || products[0];
  }, [products, cut, metal]);

  return (
    <section className="ed-stage-dark ed-crosshair-frame tf-section" aria-label="Diamond Try-On Studio">
      <style>{TRYON_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div>
          <span className="ed-eyebrow">CUT &amp; SKIN TONE — TRY IT ON</span>
          <h2 className="ed-mixed-title">
            FIND YOUR <em>match</em>
          </h2>
        </div>

        <div className="tf-card">
          {/* Left Layered SVG Hand & Diamond Try-On */}
          <div className="tf-stage">
            <svg viewBox="0 0 500 375" style={{ width: '100%', height: '100%' }}>
              <defs>
                <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={skin.highlight} />
                  <stop offset="55%" stopColor={skin.base} />
                  <stop offset="100%" stopColor={skin.shadow} />
                </linearGradient>
                <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={metal.rim} />
                  <stop offset="45%" stopColor={metal.fill} />
                  <stop offset="100%" stopColor={metal.rim} />
                </linearGradient>
                <linearGradient id="diamondGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="35%" stopColor="#E4F1FF" />
                  <stop offset="68%" stopColor="#FFF5E2" />
                  <stop offset="100%" stopColor="#C9DDF4" />
                </linearGradient>
              </defs>

              {/* Soft studio vignette */}
              <rect width="500" height="375" fill="transparent" />

              {/* Stylized Sculpted Hand Silhouette (Ring finger centered at x=250, y=190) */}
              <g style={{ transition: 'all 0.35s ease' }}>
                {/* Index Finger */}
                <rect x="122" y="88" width="46" height="190" rx="23" fill="url(#skinGrad)" opacity="0.92" />
                {/* Middle Finger */}
                <rect x="174" y="56" width="48" height="224" rx="24" fill="url(#skinGrad)" opacity="0.96" />
                {/* Ring Finger (Focal) */}
                <rect x="226" y="72" width="48" height="214" rx="24" fill="url(#skinGrad)" />
                {/* Little Finger */}
                <rect x="279" y="114" width="42" height="172" rx="21" fill="url(#skinGrad)" opacity="0.92" />
                {/* Palm & Wrist */}
                <path
                  d="M 118 228 Q 116 320 148 375 L 306 375 Q 332 315 322 225 Z"
                  fill="url(#skinGrad)"
                />
                {/* Subtle knuckle & nail highlights */}
                <ellipse cx="250" cy="95" rx="13" ry="16" fill={skin.highlight} opacity="0.45" />
                <ellipse cx="198" cy="79" rx="13" ry="16" fill={skin.highlight} opacity="0.38" />
                <ellipse cx="145" cy="110" rx="12" ry="14" fill={skin.highlight} opacity="0.35" />
                <ellipse cx="300" cy="134" rx="11" ry="13" fill={skin.highlight} opacity="0.35" />
              </g>

              <DiamondCutSvg cutId={cut.id} scale={carat.scale} metal={metal} />
            </svg>

            <span className="tf-wrist-tag">
              {skin.name} · {carat.label} {cut.label}
            </span>
          </div>

          {/* Right Controls */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h3
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontSize: '2.1rem',
                    fontWeight: 500,
                    margin: 0,
                    color: '#E5B9A8',
                    textTransform: 'uppercase',
                  }}
                >
                  {cut.id}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'rgba(250,246,241,0.72)', margin: '2px 0 0' }}>
                  {cut.desc} · {metal.label} · VVS Type IIa
                </p>
              </div>
              <Link
                to="/collections"
                className="ed-pill-btn"
                style={{ height: 36, padding: '0 14px', fontSize: '0.68rem', background: '#FAF6F1', color: '#17120F' }}
              >
                View Collections →
              </Link>
            </div>

            <span className="tf-label">Skin Tone — {skin.name}</span>
            <div className="tf-tones">
              {SKIN_TONES.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  className={`tf-tone-dot ${skinIdx === i ? 'active' : ''}`}
                  style={{ background: t.base }}
                  onClick={() => setSkinIdx(i)}
                  title={t.name}
                  aria-label={`Select ${t.name} skin tone`}
                />
              ))}
            </div>

            <span className="tf-label">Gold Finish</span>
            <div className="tf-pills">
              {METALS.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  className={`tf-pill ${metalIdx === i ? 'active' : ''}`}
                  onClick={() => setMetalIdx(i)}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: m.swatch,
                    }}
                  />
                  {m.label}
                </button>
              ))}
            </div>

            <span className="tf-label">Diamond Cut</span>
            <div className="tf-pills">
              {DIAMOND_CUTS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={`tf-pill ${cutIdx === i ? 'active' : ''}`}
                  onClick={() => setCutIdx(i)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <span className="tf-label">Carat Presence</span>
            <div className="tf-pills">
              {CARAT_SCALES.map((cs, i) => (
                <button
                  key={cs.label}
                  type="button"
                  className={`tf-pill ${caratIdx === i ? 'active' : ''}`}
                  onClick={() => setCaratIdx(i)}
                >
                  {cs.label}
                </button>
              ))}
            </div>

            {matchedProduct && (
              <div className="tf-match-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  {matchedProduct.images?.[0] && (
                    <img
                      src={matchedProduct.images[0]}
                      alt={matchedProduct.name}
                      style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.62rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#E0C88F' }}>
                      Closest Showroom Match
                    </div>
                    <div
                      style={{
                        fontFamily: "'Cormorant Garamond', Georgia, serif",
                        fontSize: '1.08rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {matchedProduct.name}
                    </div>
                  </div>
                </div>
                <Link
                  to={`/products/${matchedProduct.slug}`}
                  className="ed-pill-btn ed-pill-btn-gold"
                  style={{ height: 36, padding: '0 14px', fontSize: '0.68rem', flexShrink: 0 }}
                >
                  View <ArrowRight size={13} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
