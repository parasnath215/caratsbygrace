// src/components/home/Atelier3DShowcaseSection.jsx
// Interactive 3D Virtual Atelier Portal & Live Three.js Diamond Preview on HomePage

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { ArrowRight, Compass, Map as MapIcon, Sparkles, Sun, Sunset, Moon } from 'lucide-react';
import { BOUTIQUE_ZONES } from '../../atelier3d/sceneLayout';
import { createBoutiqueMaterials, createMoodSkyTexture } from '../../atelier3d/materials';
import { createJewellerySculpture } from '../../atelier3d/diamondGeometry';

const PREVIEW_CSS = `
.cbg-3d-portal {
  background: radial-gradient(circle at 20% 20%, #310918 0%, #160D0B 58%, #0E0908 100%);
  color: #FAF6F1;
  padding: clamp(56px, 7vw, 104px) 0;
  border-top: 1px solid rgba(224, 200, 143, 0.16);
  border-bottom: 1px solid rgba(224, 200, 143, 0.16);
}
.cbg-3d-grid {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: clamp(28px, 4vw, 56px);
  align-items: center;
}
.cbg-3d-stage-card {
  position: relative;
  height: 460px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(224, 200, 143, 0.28);
  background: #120B09;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
}
.cbg-3d-stage-hud {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 4;
  pointer-events: none;
}
.cbg-3d-stage-hud > * {
  pointer-events: auto;
}
.cbg-3d-mini-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(18, 12, 10, 0.78);
  border: 1px solid rgba(224, 200, 143, 0.3);
  color: #E0C88F;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
}
.cbg-3d-mini-moods {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(18, 12, 10, 0.8);
  border: 1px solid rgba(250, 246, 241, 0.16);
}
.cbg-3d-mini-mood {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: rgba(250, 246, 241, 0.65);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.cbg-3d-mini-mood.active {
  background: #FAF6F1;
  color: #17120F;
}
.cbg-3d-stage-foot {
  position: absolute;
  bottom: 14px;
  left: 14px;
  right: 14px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(18, 12, 10, 0.82);
  border: 1px solid rgba(224, 200, 143, 0.24);
  backdrop-filter: blur(12px);
}
.cbg-3d-zones-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin: 24px 0 28px;
}
.cbg-3d-zone-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(224, 200, 143, 0.16);
  color: #FAF6F1;
  text-decoration: none;
  transition: all 0.22s ease;
}
.cbg-3d-zone-card:hover {
  background: rgba(224, 200, 143, 0.12);
  border-color: rgba(224, 200, 143, 0.5);
  transform: translateY(-2px);
}
@media (max-width: 900px) {
  .cbg-3d-grid {
    grid-template-columns: 1fr;
  }
  .cbg-3d-stage-card {
    height: 360px;
  }
  .cbg-3d-zones-list {
    grid-template-columns: 1fr;
  }
}
`;

export default function Atelier3DShowcaseSection() {
  const hostRef = useRef(null);
  const [previewMood, setPreviewMood] = useState('sunset');
  const moodRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const w = host.clientWidth || 560;
    const h = host.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40);
    camera.position.set(0, 0.72, 1.35);
    camera.lookAt(0, 0.34, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envs = {};
    const applyMood = (m) => {
      if (!envs[m]) {
        const tex = createMoodSkyTexture(m);
        envs[m] = { sky: tex, env: pmrem.fromEquirectangular(tex).texture };
      }
      scene.environment = envs[m].env;
      scene.background = new THREE.Color(
        m === 'day' ? 0x261d19 : m === 'sunset' ? 0x1a0c0b : 0x090a12
      );
      keyLight.color.setHex(m === 'day' ? 0xfff8ec : m === 'sunset' ? 0xffbb78 : 0xb8ceff);
      keyLight.intensity = m === 'night' ? 2.4 : 3.1;
    };

    const mats = createBoutiqueMaterials();

    const hemi = new THREE.HemisphereLight(0xffe8cc, 0x2a1412, 1.1);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffbb78, 3.0);
    keyLight.position.set(2.5, 4, 2.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xe0c88f, 2.2, 6);
    rimLight.position.set(-1.5, 1.4, -1.2);
    scene.add(rimLight);

    // Marble pedestal + brass ring + 3D Marquise Solitaire Ring sculpture
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.3, 36), mats.flutedWalnut);
    pedestal.position.y = 0.0;
    scene.add(pedestal);

    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 36), mats.brass);
    trim.position.y = 0.16;
    scene.add(trim);

    const velvetDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 36), mats.burgundyVelvet);
    velvetDeck.position.y = 0.185;
    scene.add(velvetDeck);

    const { group: sculpture, sparkles } = createJewellerySculpture(
      {
        displayType: 'ring',
        product: {
          metal: '18KT Rose Gold',
          diamondShape: 'Marquise Cut',
        },
      },
      mats
    );
    sculpture.position.y = 0.195;
    sculpture.scale.setScalar(1.38);
    scene.add(sculpture);

    applyMood('sunset');
    moodRef.current = applyMood;

    let pointerX = 0;
    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
    };
    host.addEventListener('pointermove', onMove);

    const onResize = () => {
      const nw = host.clientWidth || 560;
      const nh = host.clientHeight || 460;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = clock.getDelta();
      const t = clock.elapsedTime;
      sculpture.rotation.y += dt * 0.55;
      camera.position.x += (pointerX * 0.5 - camera.position.x) * 0.08;
      camera.lookAt(0, 0.36, 0);
      sparkles.forEach((sp) => {
        sp.material.opacity = 0.65 + 0.35 * Math.sin(t * 3.6);
      });
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      Object.values(envs).forEach((e) => {
        e.sky.dispose();
        e.env.dispose();
      });
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  const switchPreviewMood = (m) => {
    setPreviewMood(m);
    moodRef.current?.(m);
  };

  return (
    <section className="cbg-3d-portal" aria-label="3D Virtual Diamond Atelier">
      <style>{PREVIEW_CSS}</style>
      <div className="cg-wrap">
        <div className="cbg-3d-grid">
          {/* Interactive Live 3D Diamond Preview Stage */}
          <div className="cbg-3d-stage-card">
            <div ref={hostRef} style={{ width: '100%', height: '100%' }} />

            <div className="cbg-3d-stage-hud">
              <span className="cbg-3d-mini-pill">
                <Sparkles size={13} />
                Live 3D Diamond Stage
              </span>

              <div className="cbg-3d-mini-moods" aria-label="Preview lighting mood">
                <button
                  type="button"
                  className={`cbg-3d-mini-mood ${previewMood === 'day' ? 'active' : ''}`}
                  onClick={() => switchPreviewMood('day')}
                  title="Daylight"
                >
                  <Sun size={13} />
                </button>
                <button
                  type="button"
                  className={`cbg-3d-mini-mood ${previewMood === 'sunset' ? 'active' : ''}`}
                  onClick={() => switchPreviewMood('sunset')}
                  title="Golden Hour"
                >
                  <Sunset size={13} />
                </button>
                <button
                  type="button"
                  className={`cbg-3d-mini-mood ${previewMood === 'night' ? 'active' : ''}`}
                  onClick={() => switchPreviewMood('night')}
                  title="Gala Night"
                >
                  <Moon size={13} />
                </button>
              </div>
            </div>

            <div className="cbg-3d-stage-foot">
              <div>
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#E0C88F' }}>
                  Featured Vitrine · 1-of-1 Exclusive
                </div>
                <div style={{ fontFamily: 'var(--serif)', fontSize: '1.15rem', color: '#FAF6F1' }}>
                  The Sovereign 2.04 ct Marquise Solitaire
                </div>
              </div>
              <Link
                to="/atelier?piece=cg-24p009432"
                className="cg-btn cg-btn-gold"
                style={{ minHeight: 38, padding: '0 16px', fontSize: '0.7rem', borderRadius: 999 }}
              >
                Inspect in 3D <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Editorial Copy & Salon Zone Jump Links */}
          <div>
            <span className="cg-eyebrow cg-eyebrow-light">
              <Compass size={14} /> Interactive Flagship Experience
            </span>
            <h2
              className="cg-display cg-display-light"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.3rem)' }}
            >
              Walk Our 3D Diamond Atelier.
            </h2>
            <p
              style={{
                color: 'rgba(250, 246, 241, 0.84)',
                lineHeight: 1.75,
                fontSize: '1rem',
                marginBottom: 8,
              }}
            >
              Stroll freely through five bespoke diamond salons, switch lighting from
              Daylight to Golden Hour and Gala Night, inspect 20 curated IGI-certified
              and 1-of-1 creations inside glass vitrines, and reserve a private
              loupe-viewing ticket in one click.
            </p>

            <div className="cbg-3d-zones-list">
              {BOUTIQUE_ZONES.map((z) => (
                <Link
                  key={z.id}
                  to={`/atelier?zone=${z.id}`}
                  className="cbg-3d-zone-card"
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: z.accentColor,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{z.name}</div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        color: 'rgba(250,246,241,0.62)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Enter salon →
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/atelier" className="cg-btn cg-btn-gold">
                <Sparkles size={16} />
                STEP INSIDE 3D ATELIER
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/atelier?zone=exclusive-vault"
                className="cg-btn cg-btn-ghost-light"
              >
                <MapIcon size={15} />
                1-OF-1 VAULT TOUR
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
