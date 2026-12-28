// src/pages/ExclusiveDesignsPage.jsx
// Carats by Grace — Designs That Never Repeat (One of One Exclusive Gallery)

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getStoredProducts } from '../data/products';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import AtelierPageHero from '../components/editorial3d/AtelierPageHero';
import SectionReveal from '../components/ui/SectionReveal';
import styles from './ExclusiveDesignsPage.module.css';

export default function ExclusiveDesignsPage() {
  useDocumentTitle('Designs That Never Repeat · One of One Exclusive');
  const [filter, setFilter] = useState('all'); // 'all' | 'available' | 'sold'

  const allProducts = getStoredProducts();
  const exclusivePieces = useMemo(() => {
    return allProducts.filter((p) => p.isOneOfOne || p.collection === 'the-empress');
  }, [allProducts]);

  const filteredPieces = useMemo(() => {
    if (filter === 'available') {
      return exclusivePieces.filter((p) => p.status !== 'sold');
    }
    if (filter === 'sold') {
      return exclusivePieces.filter((p) => p.status === 'sold');
    }
    return exclusivePieces;
  }, [exclusivePieces, filter]);

  return (
    <main className={styles.page}>
      <AtelierPageHero
        eyebrow="THE SHOWROOM SIGNATURE EDIT · 1-OF-1"
        title="DESIGNS THAT NEVER"
        italicWord="repeat"
        subtitle="One design. One owner. Forever yours. Once a creation finds its owner, it is archived permanently and will never be recreated."
        crumbs={[{ label: 'Exclusive Designs' }]}
        bgImage="/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg"
        atelierZone="exclusive-vault"
      />

      {/* ── Filters ── */}
      <SectionReveal direction="up" distance={20} className={styles.filterBar}>
        <button
          className={`${styles.filterBtn} ${filter === 'all' ? styles.filterBtnActive : ''}`}
          onClick={() => setFilter('all')}
        >
          All Singular Pieces ({exclusivePieces.length})
        </button>
        <button
          className={`${styles.filterBtn} ${filter === 'available' ? styles.filterBtnActive : ''}`}
          onClick={() => setFilter('available')}
        >
          Available Now ({exclusivePieces.filter((p) => p.status !== 'sold').length})
        </button>
        <button
          className={`${styles.filterBtn} ${filter === 'sold' ? styles.filterBtnActive : ''}`}
          onClick={() => setFilter('sold')}
        >
          Acquired Archive ({exclusivePieces.filter((p) => p.status === 'sold').length})
        </button>
      </SectionReveal>

      {/* ── Gallery Grid ── */}
      <section className={styles.gridSection}>
        <div className={styles.grid}>
          {filteredPieces.map((piece, idx) => {
            const isSold = piece.status === 'sold';
            const whatsappUrl = buildWhatsAppUrl({
              type: 'exclusive',
              productName: piece.name,
              productUrl: typeof window !== 'undefined' ? `${window.location.origin}/products/${piece.slug}` : '',
              specs: piece.specs,
            });

            return (
              <SectionReveal
                key={piece.id}
                as="article"
                direction="up"
                distance={36}
                delay={(idx % 3) * 80}
                className={styles.card}
              >
                <div className={styles.imgWrap}>
                  <img
                    src={piece.images[0]}
                    alt={piece.name}
                    loading="lazy"
                  />
                  <span className={styles.oneOfOneBadge}>ONE OF ONE</span>

                  {isSold ? (
                    <>
                      <span className={styles.statusBadgeSold}>SOLD / ARCHIVED</span>
                      <div className={styles.soldOverlay}>Acquired · Private Collection</div>
                    </>
                  ) : (
                    <span className={styles.statusBadgeAvailable}>Available for Acquisition</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{piece.name}</h2>
                  <div className={styles.cardSpecs}>{piece.specs}</div>
                  <p className={styles.cardDesc}>{piece.description}</p>

                  <div className={styles.cardActions}>
                    {isSold ? (
                      <button className={styles.btnSold} disabled>
                        Acquired · Not Reproducible
                      </button>
                    ) : (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.btnEnquire}
                      >
                        <MessageCircle size={15} />
                        ENQUIRE ABOUT THIS DESIGN
                      </a>
                    )}
                    <Link
                      to={`/products/${piece.slug}`}
                      className={styles.btnDetails}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </SectionReveal>
            );
          })}
        </div>
      </section>
    </main>
  );
}
