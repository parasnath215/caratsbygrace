import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram,
  ArrowUp,
  ChevronDown,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import {
  SHOWROOM_ADDRESS,
  SHOWROOM_PHONE,
  SHOWROOM_EMAIL,
  SHOWROOM_HOURS,
  GOOGLE_MAPS_LINK,
  INSTAGRAM_LINK,
  buildWhatsAppUrl,
} from '../../utils/whatsapp';
import styles from './Footer.module.css';

const SHOP_LINKS = [
  { label: 'All Jewellery', to: '/collections' },
  { label: 'Rings', to: '/collections/rings' },
  { label: 'Bangles', to: '/collections/bangles' },
  { label: 'Bracelets', to: '/collections/bracelets' },
  { label: 'Earrings', to: '/collections/earrings' },
  { label: 'Necklaces', to: '/collections/necklaces' },
  { label: 'Pendants', to: '/collections/pendants' },
];

const HOUSE_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'One-of-One Archive', to: '/exclusive-designs' },
  { label: 'Exclusive Collection', to: '/exclusive-collection' },
  { label: 'Grown Diamonds', to: '/grown-diamonds' },
  { label: 'Craftsmanship', to: '/craftsmanship' },
];

const POLICY_LINKS = [
  { label: 'Policies & Guidelines', to: '/policies' },
  // { label: 'Purchase & Exchange Policy', to: '/purchase-policy' },
  // { label: 'Buyback Policy', to: '/buyback-policy' },
  // { label: 'Terms & Conditions', to: '/terms-and-conditions' },
];

function FooterColumn({ id, title, openId, onToggle, children }) {
  const isOpen = openId === id;
  return (
    <div className={styles.col}>
      <h3 className={styles.colHeadingDesktop}>{title}</h3>
      <button
        type="button"
        className={styles.colHeadingMobile}
        aria-expanded={isOpen}
        aria-controls={`footer-panel-${id}`}
        onClick={() => onToggle(id)}
      >
        <span>{title}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
        />
      </button>
      <div
        id={`footer-panel-${id}`}
        className={`${styles.colPanel} ${isOpen ? styles.colPanelOpen : ''}`}
      >
        {children}
      </div>
    </div>
  );
}

export default function Footer() {
  const [openCol, setOpenCol] = useState(null);
  const directWhatsAppUrl = buildWhatsAppUrl({ type: 'consultation' });

  const toggleCol = (id) => {
    setOpenCol((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        {/* Top Row: Logo, tagline, Book private viewing */}
        <div className={styles.top}>
          <div className={styles.brandBlock}>
            <Link to="/" className={styles.logoLink} aria-label="Carats by Grace — Home">
              <BrandLogo variant="light" height={48} />
            </Link>
            <p className={styles.tagline}>
              Certified grown diamond fine jewellery from Mahanagar, Lucknow.
            </p>
          </div>
          <a
            href={directWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.topCta}
          >
            Book private viewing
          </a>
        </div>

        {/* Four Columns (Accordions on mobile) */}
        <div className={styles.grid}>
          <FooterColumn id="shop" title="Shop" openId={openCol} onToggle={toggleCol}>
            <ul className={styles.linkList}>
              {SHOP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn id="house" title="The House" openId={openCol} onToggle={toggleCol}>
            <ul className={styles.linkList}>
              {HOUSE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn id="visit" title="Visit" openId={openCol} onToggle={toggleCol}>
            <ul className={styles.visitList}>
              <li className={styles.visitItem}>
                <MapPin size={16} aria-hidden="true" className={styles.visitIcon} />
                <span>{SHOWROOM_ADDRESS}</span>
              </li>
              <li className={styles.visitItem}>
                <Clock size={16} aria-hidden="true" className={styles.visitIcon} />
                <span>{SHOWROOM_HOURS}</span>
              </li>
              <li className={styles.visitItem}>
                <Phone size={16} aria-hidden="true" className={styles.visitIcon} />
                <a
                  href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}
                  className={styles.footerLink}
                >
                  {SHOWROOM_PHONE}
                </a>
              </li>
              <li className={styles.visitItem}>
                <Mail size={16} aria-hidden="true" className={styles.visitIcon} />
                <a
                  href={`mailto:${SHOWROOM_EMAIL}`}
                  className={styles.footerLink}
                >
                  {SHOWROOM_EMAIL}
                </a>
              </li>
              <li className={styles.visitItem}>
                <MessageCircle size={16} aria-hidden="true" className={styles.visitIcon} />
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerLink}
                >
                  WhatsApp Concierge
                </a>
              </li>
              <li className={styles.visitMapRow}>
                <a
                  href={GOOGLE_MAPS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mapLink}
                >
                  Get directions on Google Maps
                </a>
              </li>
            </ul>
          </FooterColumn>

          <FooterColumn id="policies" title="Policies" openId={openCol} onToggle={toggleCol}>
            <ul className={styles.linkList}>
              {POLICY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>
        </div>

        {/* Bottom Bar */}
        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} Carats by Grace. All rights reserved.
          </p>

          <div className={styles.legalLinks}>
            <Link to="/purchase-policy" className={styles.bottomLink}>
              Exchange Policy
            </Link>
            <Link to="/terms-and-conditions" className={styles.bottomLink}>
              Terms
            </Link>
            <a
              href={INSTAGRAM_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconAction}
              aria-label="Follow Carats by Grace on Instagram"
            >
              <Instagram size={18} strokeWidth={1.6} aria-hidden="true" />
              <span>Instagram</span>
            </a>
            <button
              type="button"
              className={styles.backToTop}
              onClick={scrollToTop}
              aria-label="Back to top"
            >
              <ArrowUp size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
