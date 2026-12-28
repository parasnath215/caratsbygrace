// src/pages/ContactPage.jsx
// Carats by Grace — Showroom Experience, Location & Consultation Booking

import React, { useMemo, useState } from 'react';
import { MapPin, Phone, Clock, MessageCircle, ExternalLink, Calendar, Sparkles } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  SHOWROOM_ADDRESS,
  SHOWROOM_PHONE,
  GOOGLE_MAPS_LINK,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import AtelierPageHero from '../components/editorial3d/AtelierPageHero';
import PrivateViewingTicket from '../components/atelier3d/PrivateViewingTicket';
import { buildShowcasesFromCatalog } from '../atelier3d/sceneLayout';
import SectionReveal from '../components/ui/SectionReveal';
import styles from './ContactPage.module.css';

export default function ContactPage() {
  useDocumentTitle('Showroom Experience & Showroom Consultation · Lucknow');
  const [ticketOpen, setTicketOpen] = useState(false);
  const [bookingPrefs, setBookingPrefs] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return { date: d.toISOString().split('T')[0], time: '17:30', guests: 2 };
  });
  const showcases = useMemo(() => buildShowcasesFromCatalog(), []);

  const consultationUrl = buildWhatsAppUrl({ type: 'consultation' });

  return (
    <main className={styles.page}>
      <AtelierPageHero
        eyebrow="FLAGSHIP BOUTIQUE · MAHANAGAR, LUCKNOW"
        title="EXPERIENCE THE"
        italicWord="brilliance"
        subtitle="Step into an intimate private showroom setting for curated one-on-one viewing, IGI loupe inspection, and bespoke consultations."
        crumbs={[{ label: 'Showroom' }]}
        bgImage="/assets/products/cg-new-wishbone-solitaire-ring-1.jpeg"
        rightSlot={
          <button
            type="button"
            className="ed-pill-btn"
            onClick={() => setTicketOpen(true)}
          >
            <Calendar size={14} color="#E0C88F" />
            Reserve Viewing Ticket
          </button>
        }
      />

      {/* ── Showroom Details ── */}
      <section className={styles.showroomSection}>
        <div className={styles.container}>
          <div className={styles.grid}>
            <SectionReveal direction="right" distance={44} scaleFrom={1.04} duration={1.0} className={styles.visualFrame}>
              <img
                src="/assets/products/cg-new-emerald-diamond-bracelet-1.jpeg"
                alt="Carats by Grace Showroom Boutique Interior in Mahanagar, Lucknow"
                loading="lazy"
              />
            </SectionReveal>

            <SectionReveal direction="left" distance={44} delay={120} className={styles.infoCard}>
              <h2>The Flagship Showroom</h2>

              <div className={styles.infoItem}>
                <MapPin className={styles.infoIcon} size={22} />
                <div>
                  <span className={styles.infoLabel}>Address & Location</span>
                  <p className={styles.infoValue}>
                    Carats By Grace<br />
                    Mahanagar, Lucknow, Uttar Pradesh 226006
                  </p>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Clock className={styles.infoIcon} size={22} />
                <div>
                  <span className={styles.infoLabel}>Hours</span>
                  <p className={styles.infoValue}>
                    Monday – Saturday · 11:00 AM – 8:00 PM<br />
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted, #7A6F70)' }}>
                      Sunday by appointment only
                    </span>
                  </p>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Phone className={styles.infoIcon} size={22} />
                <div>
                  <span className={styles.infoLabel}>Telephone</span>
                  <p className={styles.infoValue}>
                    <a href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}>
                      {SHOWROOM_PHONE}
                    </a>
                  </p>
                </div>
              </div>

              <div className={styles.actionRow}>
                <button
                  type="button"
                  onClick={() => setTicketOpen(true)}
                  className={styles.btnPrimary}
                  style={{ border: 'none', cursor: 'pointer' }}
                >
                  <Sparkles size={16} />
                  RESERVE PRIVATE VIEWING TICKET
                </button>

                <a
                  href={GOOGLE_MAPS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  <ExternalLink size={16} />
                  GET DIRECTIONS ↗
                </a>

                <a
                  href={consultationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnWhatsApp}
                >
                  <MessageCircle size={16} />
                  BOOK A VISIT VIA WHATSAPP
                </a>
              </div>
            </SectionReveal>
          </div>

          {/* Interactive Google Map Embed */}
          <SectionReveal direction="up" distance={36} delay={120} className={styles.mapEmbed}>
            <iframe
              title="Carats by Grace Mahanagar Lucknow Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14234.908077592476!2d80.9427!3d26.8776!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399bfd9ea0c46231%3A0xc3c513258c735d4f!2sMahanagar%2C%20Lucknow%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </SectionReveal>
        </div>
      </section>

      <PrivateViewingTicket
        open={ticketOpen}
        showcase={showcases[0]}
        bookingPrefs={bookingPrefs}
        onUpdatePrefs={setBookingPrefs}
        onClose={() => setTicketOpen(false)}
      />
    </main>
  );
}
