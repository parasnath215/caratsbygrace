import React from 'react';
import { Link } from 'react-router-dom';
import SectionReveal from '../ui/SectionReveal';
import styles from './PromiseSection.module.css';

const DIAMOND_SPECS = [
  'COLOUR: E & F ONLY',
  'CLARITY: VS – VVS',
  'IGI CERTIFIED',
];

const POLICY_ITEMS = [
  { num: '01', label: 'LIFETIME BUYBACK', to: '/policies#exchange' },
  { num: '02', label: 'LIFETIME EXCHANGE', to: '/policies#exchange' },
  { num: '03', label: 'LIFETIME WARRANTY', to: '/policies#exchange' },
  { num: '04', label: '7 DAYS RETURN', to: '/policies#exchange' },
];

const TRANSPARENCY_CARDS = [
  {
    img: '/assets/products/cg-new-pear-floral-studs-1.jpeg',
    alt: 'IGI certified grown diamond ring presentation',
    label: '100% CERTIFIED DIAMONDS',
    to: '/grown-diamonds',
  },
  {
    img: '/assets/products/cg-new-screw-motif-bangle-1.jpeg',
    alt: 'BIS hallmarked 18KT gold bangle craftsmanship',
    label: 'BIS HALLMARKED 18KT GOLD',
    to: '/craftsmanship',
  },
];

export default function PromiseSection() {
  return (
    <section className={styles.section} aria-labelledby="promise-heading">
      <div className={styles.container}>
        <SectionReveal direction="up" distance={28} className={styles.header}>
          <h2 id="promise-heading" className={styles.title}>
            CARATS BY GRACE PROMISE
          </h2>
          <div className={styles.titleRule} aria-hidden="true" />
          <p className={styles.subtitle}>
            OUR COMMITMENT TO QUALITY, INTEGRITY &amp; CARE
          </p>
        </SectionReveal>

        <div className={styles.grid} role="region" aria-label="Carats by Grace promises">
          {/* Column 1: Superior Diamonds */}
          <SectionReveal direction="up" distance={36} delay={80} className={styles.col}>
            <div className={styles.colInner}>
              <div className={styles.colHeader}>
                <h3 className={styles.colTitle}>SUPERIOR DIAMONDS</h3>
                <p className={styles.colScript}>always</p>
              </div>

              <div className={styles.mediaBox}>
                <img
                  src="/assets/covers/cover_solitaire.webp"
                  alt="Superior D-E-F VVS grown diamond solitaire"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <ul className={styles.pillList}>
                {DIAMOND_SPECS.map((spec) => (
                  <li key={spec} className={styles.pill}>
                    {spec}
                  </li>
                ))}
              </ul>
            </div>
          </SectionReveal>

          {/* Column 2: Policies */}
          <SectionReveal direction="up" distance={36} delay={180} className={styles.col}>
            <div className={styles.colInner}>
              <div className={styles.colHeader}>
                <h3 className={styles.colTitle}>POLICIES</h3>
                <p className={styles.colScript}>no questions</p>
              </div>

              <div className={styles.mediaBox}>
                <img
                  src="/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg"
                  alt="Solitaire diamond ring crafted in 18KT gold"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <ul className={styles.policyList}>
                {POLICY_ITEMS.map((item) => (
                  <li key={item.num} className={styles.policyItem}>
                    <Link to={item.to} className={styles.policyLink}>
                      <span className={styles.policyNum}>{item.num}</span>
                      <span className={styles.policyLine} aria-hidden="true" />
                      <span className={styles.policyLabel}>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </SectionReveal>

          {/* Column 3: Transparency */}
          <SectionReveal direction="up" distance={36} delay={280} className={styles.col}>
            <div className={styles.colInner}>
              <div className={styles.colHeader}>
                <h3 className={styles.colTitle}>TRANSPARENCY</h3>
                <p className={styles.colScript}>true value</p>
              </div>

              <div className={styles.transparencyStack}>
                {TRANSPARENCY_CARDS.map((card) => (
                  <Link key={card.label} to={card.to} className={styles.transCard}>
                    <div className={styles.transMedia}>
                      <img
                        src={card.img}
                        alt={card.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <span className={styles.transLabel}>{card.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
