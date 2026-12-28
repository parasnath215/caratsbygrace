// src/components/home/InstagramReelsSection.jsx
// Carats by Grace — Center-Stage Instagram Reels Coverflow
// Placed at the end of HomePage just before Footer; the center reel autoplays when in view.

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  Play,
} from 'lucide-react';
import { INSTAGRAM_LINK } from '../../utils/whatsapp';
import SectionReveal from '../ui/ScrollReveal';
import styles from './InstagramReelsSection.module.css';

const INSTAGRAM_REELS = [
  {
    id: 'DhXwQsayP90',
    label: 'Reel 01',
    url: 'https://www.instagram.com/reel/DhXwQsayP90/?utm_source=ig_web_copy_link&lqvp=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
  },
  {
    id: 'DhVVTdjSoer',
    label: 'Reel 02',
    url: 'https://www.instagram.com/reel/DhVVTdjSoer/?utm_source=ig_web_copy_link&fqnt=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
  },
  {
    id: 'DhU3-WgSYdJ',
    label: 'Reel 03',
    url: 'https://www.instagram.com/reel/DhU3-WgSYdJ/?utm_source=ig_web_copy_link&avpt=MzRlODBiNWFlZA==',
  },
  {
    id: 'DhSES07yvGm',
    label: 'Reel 04',
    url: 'https://www.instagram.com/reel/DhSES07yvGm/?utm_source=ig_web_copy_link&bqrl=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
  },
  {
    id: 'DhNjnywyT_q',
    label: 'Reel 05',
    url: 'https://www.instagram.com/reel/DhNjnywyT_q/?utm_source=ig_web_copy_link&cnvx=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
  },
  {
    id: 'DhLJWIRyfNg',
    label: 'Reel 06',
    url: 'https://www.instagram.com/reel/DhLJWIRyfNg/?utm_source=ig_web_copy_link&lqvp=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
  },
];

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function InstagramReelsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const total = INSTAGRAM_REELS.length;
  const activeReel = INSTAGRAM_REELS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) handlePrev();
    else handleNext();
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="instagram-reels-heading"
    >
      <div className={styles.container}>
        <SectionReveal direction="up" distance={28} className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.eyebrow}>@caratsbygrace · Reels</p>
            <h2 id="instagram-reels-heading" className={styles.h2}>
              From our Instagram showroom
            </h2>
            <p className={styles.body}>
              Explore our latest diamond reveals, close-up craftsmanship, and styling moments straight from @caratsbygrace.
            </p>
          </div>

          <div className={styles.headerControls}>
            <a
              href={INSTAGRAM_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.headerLink}
            >
              <Instagram size={16} aria-hidden="true" />
              <span>Follow @caratsbygrace</span>
            </a>

            <div className={styles.arrowGroup} aria-label="Reels navigation">
              <button
                type="button"
                className={styles.navBtn}
                onClick={handlePrev}
                aria-label="Previous reel"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className={styles.navBtn}
                onClick={handleNext}
                aria-label="Next reel"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </SectionReveal>

        {/* Center-Stage Coverflow Track */}
        <div
          className={styles.stage}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="region"
          aria-roledescription="carousel"
          aria-label="Instagram Reels Showcase"
        >
          {INSTAGRAM_REELS.map((reel, index) => {
            const offset = getCircularOffset(index, activeIndex, total);
            const isCenter = offset === 0;
            const isVisible = Math.abs(offset) <= 2;

            // Only autoplay the centered reel once the section enters the viewport
            const embedSrc =
              isCenter && inView
                ? `https://www.instagram.com/reel/${reel.id}/embed/?autoplay=1`
                : `https://www.instagram.com/reel/${reel.id}/embed/`;

            return (
              <article
                key={reel.id}
                className={`${styles.card} ${isCenter ? styles.cardCenter : ''} ${
                  !isVisible ? styles.cardHidden : ''
                }`}
                style={{
                  '--offset': offset,
                  '--abs-offset': Math.abs(offset),
                  zIndex: 10 - Math.abs(offset) * 2,
                }}
                aria-hidden={!isVisible}
              >
                <div className={styles.cardTopBar}>
                  <span className={styles.reelLabel}>
                    {isCenter && <span className={styles.liveDot} aria-hidden="true" />}
                    {reel.label}
                  </span>
                  <a
                    href={reel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.openLink}
                    title={`Open ${reel.label} on Instagram`}
                  >
                    <span>Instagram</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>

                <div className={styles.iframeWrapper}>
                  <iframe
                    key={isCenter && inView ? `${reel.id}-active` : reel.id}
                    src={embedSrc}
                    title={`Carats by Grace Instagram ${reel.label}`}
                    className={styles.instagramIframe}
                    loading={Math.abs(offset) <= 1 ? 'eager' : 'lazy'}
                    frameBorder="0"
                    scrolling="no"
                    allowTransparency="true"
                    allowFullScreen
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  />

                  {!isCenter && (
                    <button
                      type="button"
                      className={styles.sideSelectOverlay}
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Center and play ${reel.label}`}
                    >
                      <span className={styles.sidePlayBadge}>
                        <Play size={18} fill="currentColor" aria-hidden="true" />
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Dots + Active Reel Action Row */}
        <div className={styles.bottomBar}>
          <div className={styles.dots} role="tablist" aria-label="Select a reel">
            {INSTAGRAM_REELS.map((reel, index) => (
              <button
                key={reel.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Show ${reel.label}`}
                className={`${styles.dot} ${
                  index === activeIndex ? styles.dotActive : ''
                }`}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>

          <div className={styles.ctaRow}>
            <a
              href={activeReel.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.followBtn}
            >
              <Instagram size={16} aria-hidden="true" />
              <span>Watch {activeReel.label} on Instagram</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
