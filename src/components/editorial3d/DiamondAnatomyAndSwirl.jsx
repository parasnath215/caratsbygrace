// src/components/editorial3d/DiamondAnatomyAndSwirl.jsx
// Inspired by ideas 2 (02-inside-the-case, 03-inside-the-formula, 04-ribbon-swirl)
// Interactive 4-Chapter 3D Diamond Anatomy + Glossy Champagne-Gold Ribbon Swirl

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { ArrowRight, Sparkles, ShieldCheck, Gem, Compass } from 'lucide-react';
import { createBoutiqueMaterials, createMoodSkyTexture } from '../../atelier3d/materials';
import {
  createBrilliantDiamondGeometry,
  createSparkleSprite,
} from '../../atelier3d/diamondGeometry';
import './editorial3d.css';

const CHAPTERS = [
  {
    num: '01',
    key: 'setting',
    tag: 'THE SETTING',
    short: '18KT Hallmarked',
    title: 'SCULPTED IN 18KT GOLD',
    desc: 'Every Carats by Grace solitaire is cast in solid BIS-750 hallmarked 18KT Rose, Yellow, or White Gold, hand-burnished for ergonomic balance and zero snagging.',
    icon: ShieldCheck,
    pose: { camZ: 2.3, rotY: 0.35, explode: 0.0, ribbon: false },
    hotspots: [
      { label: 'BIS 750 HALLMARK', sub: 'HUID TRACEABLE GOLD', top: '28%', left: '6%' },
      { label: 'COMFORT-FIT SHANK', sub: 'SOLID 18KT ALLOY', top: '52%', left: '4%' },
      { label: '4-PRONG CATHEDRAL', sub: 'MAXIMUM LIGHT ENTRY', top: '72%', left: '10%' },
    ],
  },
  {
    num: '02',
    key: 'cut',
    tag: 'THE CUT',
    short: '57 Ideal Facets',
    title: 'GEOMETRY OF FIRE',
    desc: 'Super Ideal proportions align every crown and pavilion facet to bounce 100% of entering light back through the table as rainbow dispersion and crisp brilliance.',
    icon: Gem,
    pose: { camZ: 1.85, rotY: 1.8, explode: 0.36, ribbon: false },
    hotspots: [
      { label: 'TABLE & CROWN', sub: '57 PRECISION FACETS', top: '24%', left: '8%' },
      { label: '2.417 REFRACTIVE INDEX', sub: 'OPTICAL DISPERSION', top: '50%', left: '5%' },
      { label: 'SYMMETRIC CULET', sub: 'TRIPLE EXCELLENT GRADE', top: '70%', left: '12%' },
    ],
  },
  {
    num: '03',
    key: 'origin',
    tag: 'THE ORIGIN',
    short: 'Type IIa Carbon',
    title: 'PURE TYPE IIa CRYSTAL',
    desc: 'Cultivated atom-by-atom with zero earth excavation. Chemically, physically, and optically 100% identical to the rarest top 2% of Type IIa mined diamonds.',
    icon: Sparkles,
    pose: { camZ: 2.0, rotY: 3.1, explode: 0.55, ribbon: false },
    hotspots: [
      { label: '100% TYPE IIa', sub: 'NITROGEN-FREE PURITY', top: '26%', left: '7%' },
      { label: 'D–F COLOURLESS', sub: 'VVS CLARITY GRADE', top: '50%', left: '4%' },
      { label: '10 MOHS HARDNESS', sub: 'ETERNAL CARBON LATTICE', top: '73%', left: '9%' },
    ],
  },
  {
    num: '04',
    key: 'swirl',
    tag: 'THE SIGNATURE',
    short: 'Wrapped in Gold',
    title: 'THE CHAMPAGNE RIBBON',
    desc: 'Once certified by IGI with a microscopic girdle inscription, each creation is sealed in our Mahanagar showroom — a singular heirloom meant to never repeat.',
    icon: Compass,
    pose: { camZ: 2.65, rotY: 4.5, explode: 0.0, ribbon: true },
    hotspots: [
      { label: 'IGI LASER INSCRIPTION', sub: 'INDEPENDENT DOSSIER', top: '26%', left: '8%' },
      { label: 'ASSURED BUYBACK', sub: 'LIFETIME EXCHANGE', top: '54%', left: '5%' },
      { label: 'ONE-OF-ONE EDITION', sub: 'SHOWROOM SEALED', top: '74%', left: '10%' },
    ],
  },
];

const ANATOMY_CSS = `
.an-section {
  padding: clamp(64px, 8vw, 112px) 0;
  position: relative;
}
.an-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: clamp(28px, 4vw, 60px);
  align-items: center;
}
.an-stage-wrap {
  position: relative;
  height: clamp(420px, 56vh, 560px);
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.22);
  background: radial-gradient(circle at 50% 48%, rgba(163, 21, 47, 0.28) 0%, rgba(28, 4, 13, 0.92) 78%);
}
/* Rose-gold architectural arch behind the 3D diamond (ideas 2 02-inside-the-case) */
.an-arch {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -48%);
  width: 58%;
  height: 76%;
  border-radius: 999px 999px 14px 14px;
  border: 1px solid rgba(224, 200, 143, 0.34);
  box-shadow: inset 0 0 60px rgba(224, 200, 143, 0.08);
  pointer-events: none;
  z-index: 1;
}
.an-arch::after {
  content: '';
  position: absolute;
  inset: 10px;
  border-radius: 999px 999px 10px 10px;
  border: 1px dashed rgba(224, 200, 143, 0.2);
}
.an-hotspot {
  position: absolute;
  z-index: 4;
  padding: 7px 12px;
  border-radius: 8px;
  background: rgba(24, 9, 14, 0.78);
  border: 1px solid rgba(224, 200, 143, 0.35);
  backdrop-filter: blur(10px);
  pointer-events: none;
  transition: all 0.45s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.an-hotspot::after {
  content: '';
  position: absolute;
  right: -34px;
  top: 50%;
  width: 34px;
  height: 1px;
  background: linear-gradient(90deg, rgba(224, 200, 143, 0.7), rgba(255, 255, 255, 0.95));
}
.an-hotspot strong {
  display: block;
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  color: #FAF6F1;
}
.an-hotspot span {
  display: block;
  font-size: 0.6rem;
  letter-spacing: 0.14em;
  color: #E0C88F;
}
.an-progress-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  color: #E0C88F;
  margin-bottom: 14px;
}
.an-progress-track {
  width: 96px;
  height: 2px;
  background: rgba(250, 246, 241, 0.18);
  overflow: hidden;
}
.an-progress-fill {
  height: 100%;
  background: #E0C88F;
  transition: width 0.4s ease;
}
.an-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: clamp(2.6rem, 4.8vw, 4.4rem);
  font-weight: 600;
  line-height: 0.96;
  margin: 0 0 18px;
  color: #FAF6F1;
}
.an-desc {
  font-size: 1rem;
  line-height: 1.75;
  color: rgba(250, 246, 241, 0.85);
  max-width: 46ch;
  margin: 0 0 28px;
}
.an-chapters {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 24px;
}
.an-chap-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid rgba(250, 246, 241, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: #FAF6F1;
  text-align: left;
  cursor: pointer;
  transition: all 0.25s ease;
}
.an-chap-btn.active {
  background: rgba(224, 200, 143, 0.14);
  border-color: #E0C88F;
}
.an-chap-ring {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(224, 200, 143, 0.45);
  display: grid;
  place-items: center;
  color: #E0C88F;
  flex-shrink: 0;
}
.an-chap-btn.active .an-chap-ring {
  background: #E0C88F;
  color: #17120F;
}
@media (max-width: 960px) {
  .an-grid { grid-template-columns: 1fr; }
  .an-stage-wrap { height: 380px; }
  .an-hotspot { display: none; }
}
@media (max-width: 560px) {
  .an-chapters { grid-template-columns: 1fr; }
}
`;

export default function DiamondAnatomyAndSwirl() {
  const [activeIdx, setActiveIdx] = useState(0);
  const hostRef = useRef(null);
  const stateRef = useRef({ targetIdx: 0 });
  const active = CHAPTERS[activeIdx];

  useEffect(() => {
    stateRef.current.targetIdx = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const w = host.clientWidth || 560;
    const h = host.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40);
    camera.position.set(0, 0.15, 2.3);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const skyTex = createMoodSkyTexture('sunset');
    scene.environment = pmrem.fromEquirectangular(skyTex).texture;

    const mats = createBoutiqueMaterials();

    const hemi = new THREE.HemisphereLight(0xffebd6, 0x3b0c1a, 1.3);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff0d8, 3.2);
    key.position.set(3, 4, 3);
    scene.add(key);
    const rim = new THREE.PointLight(0xe0c88f, 2.6, 8);
    rim.position.set(-2.2, 1.5, -1.6);
    scene.add(rim);

    // Explodable Solitaire Ring Group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const bandGroup = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.052, 20, 64), mats.roseGold);
    bandGroup.add(band);

    // 4 cathedral prongs
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.16, 10), mats.yellowGold);
      prong.position.set(Math.cos(a) * 0.14, 0.43, Math.sin(a) * 0.14);
      prong.rotation.z = -Math.cos(a) * 0.25;
      prong.rotation.x = Math.sin(a) * 0.25;
      bandGroup.add(prong);
    }
    heroGroup.add(bandGroup);

    // Centre Diamond Group (lifts cleanly during exploded chapters 02 & 03)
    const gemGroup = new THREE.Group();
    const gem = new THREE.Mesh(createBrilliantDiamondGeometry(0.24, 16), mats.diamond);
    gem.position.y = 0.54;
    gemGroup.add(gem);

    const sp1 = createSparkleSprite(0.55);
    sp1.position.set(0.08, 0.62, 0.12);
    gemGroup.add(sp1);
    const sp2 = createSparkleSprite(0.38);
    sp2.position.set(-0.1, 0.52, 0.16);
    gemGroup.add(sp2);
    heroGroup.add(gemGroup);

    // Glossy Champagne S-Ribbon Swirl (visible in Chapter 04)
    const curvePts = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const angle = t * Math.PI * 3.4 - Math.PI * 0.5;
      const r = 0.58 + Math.sin(t * Math.PI) * 0.24;
      curvePts.push(new THREE.Vector3(Math.cos(angle) * r, (t - 0.5) * 1.9, Math.sin(angle) * r));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(curvePts);
    const ribbonGeom = new THREE.TubeGeometry(ribbonCurve, 120, 0.042, 8, false);
    ribbonGeom.scale(1, 0.38, 1); // flatten into glossy tape
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9b36c,
      metalness: 0.78,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeom, ribbonMat);
    scene.add(ribbonMesh);

    // Floating rose-gold petal / facet particles
    const petalGeom = new THREE.OctahedronGeometry(0.025, 0);
    const petalCount = 26;
    const petals = [];
    for (let i = 0; i < petalCount; i++) {
      const p = new THREE.Mesh(petalGeom, i % 2 === 0 ? mats.diamond : mats.roseGold);
      const radius = 0.7 + Math.random() * 0.95;
      const speed = 0.35 + Math.random() * 0.5;
      const yOffset = (Math.random() - 0.5) * 2.0;
      const phase = Math.random() * Math.PI * 2;
      petals.push({ mesh: p, radius, speed, yOffset, phase });
      scene.add(p);
    }

    const onResize = () => {
      const nw = host.clientWidth || 560;
      const nh = host.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    let curExplode = 0;
    let curRibbon = 0;
    let curCamZ = 2.3;
    const clock = new THREE.Clock();

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const targetChap = CHAPTERS[stateRef.current.targetIdx] || CHAPTERS[0];

      curExplode += (targetChap.pose.explode - curExplode) * Math.min(1, dt * 5);
      curRibbon += ((targetChap.pose.ribbon ? 1 : 0) - curRibbon) * Math.min(1, dt * 4);
      curCamZ += (targetChap.pose.camZ - curCamZ) * Math.min(1, dt * 4);

      camera.position.z = curCamZ;
      heroGroup.rotation.y = t * 0.55 + targetChap.pose.rotY * 0.25;
      heroGroup.rotation.x = Math.sin(t * 0.8) * 0.08 + 0.15;

      gemGroup.position.y = curExplode * 0.42;
      bandGroup.position.y = -curExplode * 0.16;

      ribbonMat.opacity = curRibbon * 0.92;
      ribbonMesh.rotation.y = -t * 0.45;
      ribbonMesh.visible = curRibbon > 0.02;

      sp1.material.opacity = 0.55 + 0.4 * Math.sin(t * 4.2);
      sp2.material.opacity = 0.45 + 0.4 * Math.cos(t * 3.5);

      for (const p of petals) {
        const ang = t * p.speed + p.phase;
        p.mesh.position.set(
          Math.cos(ang) * p.radius,
          p.yOffset + Math.sin(t * 0.9 + p.phase) * 0.25,
          Math.sin(ang) * p.radius
        );
        p.mesh.rotation.x += dt * 1.1;
        p.mesh.rotation.y += dt * 0.9;
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      skyTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="ed-stage-dark ed-crosshair-frame an-section" aria-label="Diamond Anatomy">
      <style>{ANATOMY_CSS}</style>
      <span className="ed-cross-tl" />
      <span className="ed-cross-tr" />
      <span className="ed-cross-bl" />
      <span className="ed-cross-br" />

      <div className="ed-wrap">
        <div className="an-grid">
          {/* Left 3D Stage + Arch + Leader-Line Hotspots */}
          <div className="an-stage-wrap">
            <div className="an-arch" />
            <div ref={hostRef} style={{ width: '100%', height: '100%', position: 'relative', zIndex: 2 }} />
            {active.hotspots.map((hs) => (
              <div
                key={hs.label}
                className="an-hotspot"
                style={{ top: hs.top, left: hs.left }}
              >
                <strong>{hs.label}</strong>
                <span>{hs.sub}</span>
              </div>
            ))}
          </div>

          {/* Right Chapter Controls & Editorial Copy */}
          <div>
            <div className="an-progress-bar">
              <span>{active.num}</span>
              <div className="an-progress-track">
                <div
                  className="an-progress-fill"
                  style={{ width: `${((activeIdx + 1) / CHAPTERS.length) * 100}%` }}
                />
              </div>
              <span>04</span>
            </div>

            <span className="ed-eyebrow">
              CHAPTER {active.num} — {active.tag}
            </span>
            <h2 className="an-title">{active.title}</h2>
            <p className="an-desc">{active.desc}</p>

            <div className="an-chapters" role="tablist" aria-label="Diamond anatomy chapters">
              {CHAPTERS.map((chap, idx) => {
                const Icon = chap.icon;
                return (
                  <button
                    key={chap.key}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    className={`an-chap-btn ${idx === activeIdx ? 'active' : ''}`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="an-chap-ring">
                      <Icon size={15} />
                    </span>
                    <div>
                      <div style={{ fontSize: '0.64rem', letterSpacing: '0.18em', color: '#E0C88F' }}>
                        {chap.num} {chap.tag}
                      </div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{chap.short}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/grown-diamonds" className="ed-pill-btn ed-pill-btn-gold">
                Explore Diamond Science <ArrowRight size={15} />
              </Link>
              <Link to="/collections" className="ed-pill-btn">
                View Collections
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
