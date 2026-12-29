import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import SectionReveal from '../ui/SectionReveal';
import styles from './DiamondSpecsSection.module.css';

export default function DiamondSpecsSection() {
  return (
    <section className={styles.section} aria-labelledby="diamond-specs-heading">
      <div className={styles.container}>
        <h2 id="diamond-specs-heading" className={styles.srOnly}>
          Carats by Grace Diamond Standards
        </h2>

        <div className={styles.diagram}>
          {/* Left Column Callouts */}
          <div className={styles.leftCol}>
            <SectionReveal direction="right" distance={32} delay={80} className={`${styles.callout} ${styles.calloutLeft} ${styles.calloutTopLeft}`}>
              <div className={styles.calloutTextRight}>
                <h3 className={styles.calloutTitle}>LAB GROWN DIAMONDS</h3>
                <p className={styles.calloutSub}>Ethical &amp; Eco-Conscious</p>
              </div>
              <div className={styles.circleBadge}>
                <img
                  src="/assets/categories/cat_rings.webp"
                  alt="Lab grown diamond ring"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className={styles.connectorTopLeft} aria-hidden="true">
                <span className={styles.dot} />
              </span>
            </SectionReveal>

            <SectionReveal direction="right" distance={32} delay={180} className={`${styles.callout} ${styles.calloutLeft} ${styles.calloutBottomLeft}`}>
              <div className={styles.calloutTextRight}>
                <h3 className={styles.calloutTitle}>EXCHANGE &amp; BUYBACK</h3>
                <p className={styles.calloutSub}>Lifetime Guarantee Policies</p>
              </div>
              <div className={`${styles.circleBadge} ${styles.circleIcon}`}>
                <RefreshCw size={28} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <span className={styles.connectorBottomLeft} aria-hidden="true">
                <span className={styles.dot} />
              </span>
            </SectionReveal>
          </div>

          {/* Center Ring Medallion */}
          <SectionReveal direction="none" scaleFrom={0.94} duration={0.95} className={styles.centerCol}>
            <div className={styles.pedestalOuter}>
              <div className={styles.pedestalInner}>
                <img
                  src="/assets/products/cg-new-pear-floral-studs-1.jpeg"
                  alt="Solitaire grown diamond ring on velvet pedestal"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </SectionReveal>

          {/* Right Column Callouts */}
          <div className={styles.rightCol}>
            <SectionReveal direction="left" distance={32} delay={80} className={`${styles.callout} ${styles.calloutRight} ${styles.calloutTopRight}`}>
              <span className={styles.connectorTopRight} aria-hidden="true">
                <span className={styles.dot} />
              </span>
              <div className={styles.circleBadge}>
                <img
                  src="/assets/covers/cover_solitaire.webp"
                  alt="E/F pure colourless diamond grade"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className={styles.calloutTextLeft}>
                <h3 className={styles.calloutTitle}>E/F COLOUR</h3>
                <p className={styles.calloutSub}>Pure Colorless Grade</p>
              </div>
            </SectionReveal>

            <SectionReveal direction="left" distance={32} delay={160} className={`${styles.callout} ${styles.calloutRight} ${styles.calloutMidRight}`}>
              <span className={styles.connectorMidRight} aria-hidden="true">
                <span className={styles.dot} />
              </span>
              <div className={styles.circleBadge}>
                <img
                  src="/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg"
                  alt="VS-VVS eye-clean diamond clarity"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className={styles.calloutTextLeft}>
                <h3 className={styles.calloutTitle}>VS–VVS CLARITY</h3>
                <p className={styles.calloutSub}>Eye-Clean Perfection</p>
              </div>
            </SectionReveal>

            <SectionReveal direction="left" distance={32} delay={240} className={`${styles.callout} ${styles.calloutRight} ${styles.calloutBottomRight}`}>
              <span className={styles.connectorBottomRight} aria-hidden="true">
                <span className={styles.dot} />
              </span>
              <div className={`${styles.circleBadge} ${styles.circleIcon}`}>
                <ShieldCheck size={28} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <div className={styles.calloutTextLeft}>
                <h3 className={styles.calloutTitle}>IGI CERTIFIED &amp; BIS HALLMARKED</h3>
                <p className={styles.calloutSub}>100% Guaranteed Authenticity</p>
              </div>
            </SectionReveal>
          </div>
        </div>

        {/* Standalone Large IGI Trusted Jeweller Certificate */}
        <SectionReveal direction="up" distance={32} delay={120} className={styles.igiShowcase}>
          <div className={styles.igiHeader}>
            <p className={styles.igiEyebrow}>Official Recognition</p>
            <h3 className={styles.igiTitle}>IGI Trusted Jeweller</h3>
          </div>
          <div className={styles.igiFrame}>
            <img
              src="/assets/igi-trusted-jeweller.jpg"
              alt="IGI Trusted Jeweller Certificate — Carats by Grace (Certificate Number TJ 1380)"
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className={styles.igiCaption}>
            Certificate Number: TJ 1380 · Valid 27-10-2026 to 26-09-2027
          </p>
        </SectionReveal>
      </div>
    </section>
  );
}
