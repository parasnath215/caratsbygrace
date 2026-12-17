// src/components/editorial3d/AtelierPageHero.jsx
// Unified luxury architectural page hero shared across all redesigned Carats by Grace pages

import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import './editorial3d.css';

const PAGE_HERO_CSS = `
.aph-hero {
  position: relative;
  background: radial-gradient(circle at 28% 20%, #751130 0%, #44081B 54%, #1E040C 100%);
  color: #FAF6F1;
  padding: clamp(44px, 6vw, 84px) 0 clamp(40px, 5vw, 70px);
  overflow: hidden;
  border-bottom: 1px solid rgba(224, 200, 143, 0.22);
}
.aph-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.22;
  filter: saturate(1.1);
  pointer-events: none;
}
.aph-inner {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 28px;
  flex-wrap: wrap;
}
.aph-crumb {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.68rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(250, 246, 241, 0.68);
  margin-bottom: 14px;
}
.aph-crumb a {
  color: #E0C88F;
  text-decoration: none;
}
.aph-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 500;
  font-size: clamp(2.4rem, 5vw, 4.3rem);
  line-height: 0.98;
  margin: 0 0 14px;
  color: #FAF6F1;
  max-width: 18ch;
}
.aph-title em {
  font-style: italic;
  font-weight: 300;
  color: #E5B9A8;
}
.aph-lede {
  max-width: 56ch;
  font-size: clamp(0.95rem, 1.3vw, 1.06rem);
  line-height: 1.7;
  color: rgba(250, 246, 241, 0.84);
  margin: 0;
}
.aph-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}
`;

export default function AtelierPageHero({
  eyebrow,
  title,
  italicWord,
  subtitle,
  crumbs = [],
  bgImage,
  showAtelierCta = true,
  atelierZone,
  rightSlot,
}) {
  const atelierHref = atelierZone ? `/atelier?zone=${atelierZone}` : '/atelier';

  return (
    <section className="aph-hero ed-crosshair-frame">
      <style>{PAGE_HERO_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      {bgImage && <img src={bgImage} alt="" className="aph-bg-img" aria-hidden="true" />}

      <div className="ed-wrap">
        <div className="aph-inner">
          <div>
            {crumbs.length > 0 && (
              <nav className="aph-crumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                {crumbs.map((c, i) => (
                  <React.Fragment key={i}>
                    <span>/</span>
                    {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
                  </React.Fragment>
                ))}
              </nav>
            )}

            {eyebrow && (
              <div>
                <span className="ed-eyebrow">{eyebrow}</span>
              </div>
            )}

            <h1 className="aph-title">
              {title} {italicWord && <em>{italicWord}</em>}
            </h1>

            {subtitle && <p className="aph-lede">{subtitle}</p>}
          </div>

          <div className="aph-actions">
            {rightSlot}
            {showAtelierCta && (
              <Link to={atelierHref} className="ed-pill-btn ed-pill-btn-gold">
                <Sparkles size={14} />
                Walk 3D Atelier
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
