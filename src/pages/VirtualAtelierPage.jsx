// src/pages/VirtualAtelierPage.jsx
// Full-viewport interactive 3D walkable Carats by Grace Diamond Atelier

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Map as MapIcon,
  Moon,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  BOUTIQUE_ZONES,
  CURATED_CAMERA_VIEWS,
  buildShowcasesFromCatalog,
} from '../atelier3d/sceneLayout';
import { AtelierEngine } from '../atelier3d/AtelierEngine';
import PrivateViewingTicket from '../components/atelier3d/PrivateViewingTicket';
import './VirtualAtelierPage.css';

function getTomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

// Gentle synthesized ambient luxury harmonic pad using Web Audio API
function createAmbientAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = 0.045;
  master.connect(ctx.destination);

  const freqs = [220, 277.18, 329.63, 415.3]; // A major7 soft pad
  const oscs = freqs.map((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.connect(master);
    osc.start();
    return osc;
  });

  return {
    stop: () => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      ctx.close();
    },
  };
}

export default function VirtualAtelierPage() {
  useDocumentTitle('3D Walkable Diamond Showroom · Carats by Grace');
  const [searchParams] = useSearchParams();
  const canvasHostRef = useRef(null);
  const engineRef = useRef(null);
  const ambientRef = useRef(null);

  const showcases = useMemo(() => buildShowcasesFromCatalog(), []);

  const [sceneReady, setSceneReady] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [mood, setMood] = useState('sunset');
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [snapshotNotice, setSnapshotNotice] = useState(false);

  const [hovered, setHovered] = useState(null); // { showcase, x, y }
  const [selectedShowcase, setSelectedShowcase] = useState(null);
  const [selectedAngleIdx, setSelectedAngleIdx] = useState(0);
  const [zonePins, setZonePins] = useState([]);

  useEffect(() => {
    setSelectedAngleIdx(0);
  }, [selectedShowcase?.slotId]);

  const [bookingPrefs, setBookingPrefs] = useState({
    date: getTomorrowIso(),
    time: '17:30',
    guests: 2,
  });

  // Boot Three.js AtelierEngine once
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return undefined;

    const engine = new AtelierEngine(host, showcases, {
      onReady: () => setSceneReady(true),
      onEnterAtelier: () => setHasEntered(true),
      onHoverShowcase: (showcase, x, y) => {
        if (!showcase) {
          setHovered(null);
        } else {
          setHovered({ showcase, x, y });
        }
      },
      onSelectShowcase: (showcase) => {
        setSelectedShowcase(showcase);
        setFloorPlanOpen(false);
        setHasEntered(true);
      },
      onToggleFloorPlan: (val) => setFloorPlanOpen(val),
      onZoneScreenPositions: (pins) => setZonePins(pins),
    });

    engineRef.current = engine;

    // Deep link to ?zone= or ?piece=
    const zoneParam = searchParams.get('zone');
    const pieceParam = searchParams.get('piece');
    if (pieceParam) {
      const target = showcases.find((s) => s.product.id === pieceParam || s.slotId === pieceParam);
      if (target) {
        setTimeout(() => {
          engine.focusShowcase(target);
          setSelectedShowcase(target);
          setHasEntered(true);
        }, 350);
      }
    } else if (zoneParam) {
      const zoneObj = BOUTIQUE_ZONES.find((z) => z.id === zoneParam);
      if (zoneObj) {
        setTimeout(() => {
          engine.goToZone(zoneObj);
          setHasEntered(true);
        }, 350);
      }
    }

    return () => {
      if (ambientRef.current) {
        ambientRef.current.stop();
        ambientRef.current = null;
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, [showcases, searchParams]);

  const handleMoodChange = (nextMood) => {
    setMood(nextMood);
    engineRef.current?.setMood(nextMood);
  };

  const handleToggleFloorPlan = () => {
    const next = !floorPlanOpen;
    setFloorPlanOpen(next);
    setViewsOpen(false);
    engineRef.current?.setFloorPlanMode(next);
  };

  const handleStepPiece = (dir) => {
    if (!showcases.length) return;
    const currentIdx = selectedShowcase
      ? showcases.findIndex((s) => s.slotId === selectedShowcase.slotId)
      : 0;
    const nextIdx = (currentIdx + dir + showcases.length) % showcases.length;
    const nextItem = showcases[nextIdx];
    setSelectedShowcase(nextItem);
    engineRef.current?.focusShowcase(nextItem);
  };

  const handleStepBack = () => {
    setSelectedShowcase(null);
    engineRef.current?.clearSelection();
  };

  const handleSnapshot = () => {
    const dataUrl = engineRef.current?.captureSnapshot();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `CaratsByGrace-Showroom-${mood}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setSnapshotNotice(true);
    setTimeout(() => setSnapshotNotice(false), 2200);
  };

  const handleToggleAudio = () => {
    if (audioOn) {
      ambientRef.current?.stop();
      ambientRef.current = null;
      setAudioOn(false);
    } else {
      ambientRef.current = createAmbientAudio();
      setAudioOn(Boolean(ambientRef.current));
    }
  };

  // Zone stats for Floor Plan sidebar
  const zoneSummaries = useMemo(() => {
    return BOUTIQUE_ZONES.map((z) => {
      const items = showcases.filter((s) => s.zoneId === z.id);
      const exclCount = items.filter((s) => s.status === 'exclusive').length;
      return {
        ...z,
        count: items.length,
        exclCount,
      };
    });
  }, [showcases]);

  return (
    <div className="cbg-atelier-root">
      {/* 3D WebGL Canvas Host */}
      <div ref={canvasHostRef} className="cbg-atelier-canvas" />

      {/* Poster-First Fast Loader */}
      <div className={`cbg-atelier-loader ${sceneReady ? 'ready' : ''}`}>
        <img
          src="/video/hero-desktop-poster.webp"
          alt="Carats by Grace Showroom"
          className="cbg-loader-poster"
        />
        <div className="cbg-loader-card">
          <BrandLogo variant="stacked-light" height={74} />
          <span className="cbg-loader-text">Illuminating Your Private Diamond Showroom…</span>
        </div>
      </div>

      {/* Top Floating HUD */}
      <header className="cbg-hud-top">
        <div className="cbg-hud-brand">
          <Link to="/" className="cbg-pill" title="Return to Carats by Grace Catalogue">
            <ArrowLeft size={15} />
            <span>Catalogue</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <BrandLogo variant="light" height={34} />
          </div>
        </div>

        {/* Center Lighting Mood Switcher */}
        <div className="cbg-mood-switch" role="group" aria-label="Boutique Lighting Mood">
          <button
            type="button"
            className={`cbg-mood-btn ${mood === 'day' ? 'active' : ''}`}
            onClick={() => handleMoodChange('day')}
          >
            <Sun size={14} />
            <span>Daylight</span>
          </button>
          <button
            type="button"
            className={`cbg-mood-btn ${mood === 'sunset' ? 'active' : ''}`}
            onClick={() => handleMoodChange('sunset')}
          >
            <Sunset size={14} />
            <span>Golden Hour</span>
          </button>
          <button
            type="button"
            className={`cbg-mood-btn ${mood === 'night' ? 'active' : ''}`}
            onClick={() => handleMoodChange('night')}
          >
            <Moon size={14} />
            <span>Gala Night</span>
          </button>
        </div>

        {/* Top-Right HUD Pills */}
        <div className="cbg-hud-right">
          <button
            type="button"
            className="cbg-pill"
            onClick={() => {
              if (!selectedShowcase && showcases[0]) {
                setSelectedShowcase(showcases[0]);
              }
              setTicketOpen(true);
            }}
            title="Private Viewing Details"
          >
            <Calendar size={14} color="#E0C88F" />
            <span>
              {bookingPrefs.date} · {bookingPrefs.time} · {bookingPrefs.guests} guests
            </span>
          </button>

          <button
            type="button"
            className={`cbg-pill ${floorPlanOpen ? 'active' : ''}`}
            onClick={handleToggleFloorPlan}
          >
            <MapIcon size={14} />
            <span>{floorPlanOpen ? 'Back to walking' : 'Floor plan'}</span>
          </button>

          <button
            type="button"
            className={`cbg-pill ${viewsOpen ? 'active' : ''}`}
            onClick={() => setViewsOpen((v) => !v)}
          >
            <Compass size={14} />
            <span>Showroom views</span>
          </button>

          <button
            type="button"
            className="cbg-pill cbg-pill-icon"
            onClick={handleSnapshot}
            title="Capture boutique snapshot"
            aria-label="Capture boutique snapshot"
          >
            <Camera size={15} />
          </button>

          <button
            type="button"
            className="cbg-pill cbg-pill-icon"
            onClick={handleToggleAudio}
            title={audioOn ? 'Mute showroom ambience' : 'Play showroom ambience'}
            aria-label={audioOn ? 'Mute showroom ambience' : 'Play showroom ambience'}
          >
            {audioOn ? <Volume2 size={15} color="#E0C88F" /> : <VolumeX size={15} />}
          </button>

          {viewsOpen && (
            <div className="cbg-views-popover">
              {CURATED_CAMERA_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  className="cbg-view-item"
                  onClick={() => {
                    engineRef.current?.goToCameraView(view);
                    setHasEntered(view.id !== 'entrance');
                    setFloorPlanOpen(false);
                    setViewsOpen(false);
                  }}
                >
                  <strong>{view.title}</strong>
                  <span>{view.subtitle}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Snapshot Toast */}
      {snapshotNotice && (
        <div
          style={{
            position: 'fixed',
            top: 72,
            right: 24,
            zIndex: 50,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(22, 15, 12, 0.9)',
            border: '1px solid #E0C88F',
            color: '#E0C88F',
            fontSize: '0.78rem',
          }}
        >
          Boutique snapshot saved
        </div>
      )}

      {/* Entrance Step-Inside Cue */}
      {!hasEntered && !floorPlanOpen && !selectedShowcase && (
        <div className="cbg-enter-cue">
          <button
            type="button"
            className="cbg-enter-btn"
            onClick={() => engineRef.current?.enterAtelier()}
          >
            <Sparkles size={16} color="#E0C88F" />
            <span>Scroll or click to step inside</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Bottom-Left Controls Hint */}
      {!floorPlanOpen && !selectedShowcase && (
        <div className="cbg-controls-hint">
          <div>
            <span className="cbg-key">W</span>
            <span className="cbg-key">A</span>
            <span className="cbg-key">S</span>
            <span className="cbg-key">D</span> walk ·{' '}
            <span className="cbg-key">←</span>
            <span className="cbg-key">→</span> turn ·{' '}
            <span className="cbg-key">Shift</span> run
          </div>
          <div>Drag to look · click the marble floor to walk · click any diamond vitrine to inspect</div>
        </div>
      )}

      {/* Hover Tooltip on Vitrines */}
      {hovered && !ticketOpen && (
        <div
          className="cbg-hover-tooltip"
          style={{
            left: Math.min(window.innerWidth - 284, hovered.x + 18),
            top: Math.max(72, Math.min(window.innerHeight - 170, hovered.y - 24)),
          }}
        >
          <div className="cbg-tooltip-top">
            <span className="cbg-tooltip-zone">{hovered.showcase.zone.name}</span>
            <span className="cbg-status-badge">
              <span
                className="cbg-status-dot"
                style={{
                  background:
                    hovered.showcase.status === 'exclusive' ? '#E0C88F' : '#8AD3BE',
                }}
              />
              {hovered.showcase.status === 'exclusive' ? '1-of-1' : 'Available'}
            </span>
          </div>
          <h4 className="cbg-tooltip-name">{hovered.showcase.product.name}</h4>
          <div className="cbg-tooltip-meta">
            {hovered.showcase.product.caratWeight} · {hovered.showcase.product.metal}
          </div>
          <div className="cbg-tooltip-foot">Click vitrine to inspect & reserve viewing</div>
        </div>
      )}

      {/* Bottom Selection Bar when a Vitrine is Selected */}
      {selectedShowcase && !floorPlanOpen && (
        <div className="cbg-seat-bar">
          <button
            type="button"
            className="cbg-nav-circle"
            onClick={() => handleStepPiece(-1)}
            aria-label="Previous diamond piece"
          >
            <ChevronLeft size={18} />
          </button>

          {selectedShowcase.product.images?.[0] && (
            <div className="cbg-bar-media">
              <img
                src={
                  selectedShowcase.product.images[selectedAngleIdx] ||
                  selectedShowcase.product.images[0]
                }
                alt={selectedShowcase.product.name}
                className={`cbg-bar-thumb ${
                  selectedShowcase.product.isStudioNew ? 'is-studio' : ''
                }`}
              />
              {selectedShowcase.product.images.length > 1 && (
                <div className="cbg-bar-angles" aria-label="Product angles">
                  {selectedShowcase.product.images.map((imgSrc, idx) => (
                    <button
                      key={imgSrc}
                      type="button"
                      className={`cbg-bar-angle-btn ${
                        idx === selectedAngleIdx ? 'active' : ''
                      }`}
                      onClick={() => setSelectedAngleIdx(idx)}
                      title={`View angle ${idx + 1}`}
                      aria-label={`View angle ${idx + 1}`}
                    >
                      <img src={imgSrc} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="cbg-bar-info">
            <span className="cbg-bar-zone">{selectedShowcase.zone.name}</span>
            <h3 className="cbg-bar-title">{selectedShowcase.product.name}</h3>
            <div className="cbg-bar-pills">
              <span className="cbg-spec-pill">{selectedShowcase.product.metal}</span>
              <span className="cbg-spec-pill">{selectedShowcase.product.diamondShape}</span>
              <span className="cbg-spec-pill">
                {selectedShowcase.product.clarity} · {selectedShowcase.product.colour}
              </span>
              {selectedShowcase.product.huid && (
                <span className="cbg-spec-pill">HUID: {selectedShowcase.product.huid}</span>
              )}
            </div>
          </div>

          <div className="cbg-bar-carat">
            <small>Total Weight</small>
            <strong>{selectedShowcase.product.caratWeight}</strong>
          </div>

          <div className="cbg-bar-actions">
            <Link
              to={`/products/${selectedShowcase.product.slug}`}
              className="cbg-bar-btn-ghost"
              title="Open full product specification page"
            >
              <Eye size={14} />
              <span>Full specs</span>
              <ExternalLink size={12} />
            </Link>

            <button type="button" className="cbg-bar-btn-ghost" onClick={handleStepBack}>
              Step back
            </button>

            <button
              type="button"
              className="cbg-bar-btn-gold"
              onClick={() => setTicketOpen(true)}
            >
              <span>Book viewing</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <button
            type="button"
            className="cbg-nav-circle"
            onClick={() => handleStepPiece(1)}
            aria-label="Next diamond piece"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Floor Plan Cutaway Left Sidebar + 3D Zone Pins */}
      {floorPlanOpen && (
        <>
          <aside className="cbg-plan-sidebar">
            <div>
              <span className="cbg-bar-zone">Showroom Floor Plan</span>
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: '1.85rem',
                  fontWeight: 400,
                  margin: '4px 0 4px',
                }}
              >
                Choose a showroom zone
              </h2>
              <p style={{ fontSize: '0.78rem', color: 'rgba(250,246,241,0.65)', margin: 0 }}>
                {showcases.length} curated diamond vitrines across 5 showrooms
              </p>

              <div className="cbg-plan-zones">
                {zoneSummaries.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    className="cbg-plan-zone-btn"
                    onClick={() => {
                      setFloorPlanOpen(false);
                      engineRef.current?.goToZone(z);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="cbg-zone-bar" style={{ background: z.accentColor }} />
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{z.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'rgba(250,246,241,0.6)' }}>
                          {z.count} vitrines · {z.exclCount} 1-of-1 pieces
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={14} color="#E0C88F" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  fontSize: '0.72rem',
                  color: 'rgba(250,246,241,0.68)',
                  marginBottom: 14,
                }}
              >
                <span>● Available</span>
                <span style={{ color: '#E0C88F' }}>● 1-of-1 Exclusive</span>
              </div>
              <button
                type="button"
                className="cbg-pill"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleToggleFloorPlan}
              >
                <ArrowLeft size={14} />
                <span>Back to walking</span>
              </button>
            </div>
          </aside>

          {/* 3D Projected Zone Marker Pills */}
          {zonePins.map(
            (pin) =>
              pin.visible && (
                <button
                  key={pin.id}
                  type="button"
                  className="cbg-plan-pin"
                  style={{ left: pin.x, top: pin.y }}
                  onClick={() => {
                    const zoneObj = BOUTIQUE_ZONES.find((z) => z.id === pin.id);
                    if (zoneObj) {
                      setFloorPlanOpen(false);
                      engineRef.current?.goToZone(zoneObj);
                    }
                  }}
                >
                  <span
                    className="cbg-status-dot"
                    style={{ background: pin.accentColor }}
                  />
                  <span>{pin.name}</span>
                </button>
              )
          )}
        </>
      )}

      {/* Two-Column Perforated Private Viewing Reservation Ticket */}
      <PrivateViewingTicket
        open={ticketOpen}
        showcase={selectedShowcase || showcases[0]}
        bookingPrefs={bookingPrefs}
        onUpdatePrefs={setBookingPrefs}
        onClose={() => setTicketOpen(false)}
      />
    </div>
  );
}
