// src/components/layout/Header.jsx
// Carats by Grace — Two-Row Sticky Header (Centered Logo Top + Centered Nav Bottom)
// Desktop: Top row (Centered logo · Search icon + Book a visit right) · Divider · Bottom row (Centered nav)
// Mobile: Menu left · Centered logo · Search icon right · Full-screen drawer

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, X, ChevronDown, MessageCircle, Instagram, Mail, Phone } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import BrandLogo from '../ui/BrandLogo';
import {
  buildWhatsAppUrl,
  INSTAGRAM_LINK,
  SHOWROOM_EMAIL,
  SHOWROOM_PHONE,
} from '../../utils/whatsapp';
import styles from './Header.module.css';

const NAV_ITEMS = [
  { label: 'Collections', href: '/collections', mega: true },
  { label: 'Exclusive', href: '/exclusive-collection' },
  { label: 'Craftsmanship', href: '/craftsmanship' },
  { label: 'About', href: '/about' },
];

const MEGA_DATA = {
  Shop: [
    { name: 'All Jewellery', href: '/collections' },
    { name: 'Rings', href: '/collections/rings' },
    { name: 'Bracelets', href: '/collections/bracelets' },
    { name: 'Earrings', href: '/collections/earrings' },
    { name: 'Necklaces', href: '/collections/necklaces' },
    { name: 'Pendants', href: '/collections/pendants' },
  ],
  Collections: [
    { name: 'One-of-One Archive', href: '/exclusive-designs' },
    { name: 'The Empress', href: '/collections/the-empress' },
    { name: 'The Nocturne Edit', href: '/collections/the-nocturne-edit' },
    { name: 'Solitaire Essentials', href: '/collections/solitaire-essentials' },
  ],
  'The House': [
    { name: 'About Carats by Grace', href: '/about' },
    { name: 'Grown Diamonds', href: '/grown-diamonds' },
    { name: 'Craftsmanship', href: '/craftsmanship' },
    { name: 'Visit Mahanagar Showroom', href: '/contact' },
  ],
};

export default function Header() {
  const { toggleSearch } = useUI();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const directWhatsAppUrl = buildWhatsAppUrl({ type: 'general' });

  const mobileDrawer = (
    <div
      className={`${styles.drawer} ${mobileOpen ? styles.drawerOpen : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      aria-hidden={!mobileOpen}
    >
      <div className={styles.drawerHeader}>
        <Link
          to="/"
          className={styles.logoLink}
          onClick={() => setMobileOpen(false)}
          aria-label="Carats by Grace — Home"
        >
          <BrandLogo height={38} variant="dark" />
        </Link>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
        >
          <X size={24} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      <nav className={styles.drawerNav} aria-label="Mobile menu">
        <div className={styles.drawerGroup}>
          <button
            type="button"
            className={styles.drawerAccordionBtn}
            aria-expanded={mobileGroup === 'collections'}
            onClick={() =>
              setMobileGroup(mobileGroup === 'collections' ? null : 'collections')
            }
          >
            <span>Collections</span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`${styles.chevron} ${mobileGroup === 'collections' ? styles.chevronOpen : ''
                }`}
            />
          </button>
          {mobileGroup === 'collections' && (
            <div className={styles.drawerSubLinks}>
              {MEGA_DATA.Shop.map((it) => (
                <Link
                  key={it.name}
                  to={it.href}
                  className={styles.drawerSubLink}
                  onClick={() => setMobileOpen(false)}
                >
                  {it.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          to="/exclusive-collection"
          className={styles.drawerLink}
          onClick={() => setMobileOpen(false)}
        >
          Exclusive Collection
        </Link>
        <Link
          to="/craftsmanship"
          className={styles.drawerLink}
          onClick={() => setMobileOpen(false)}
        >
          Craftsmanship
        </Link>
        <Link
          to="/about"
          className={styles.drawerLink}
          onClick={() => setMobileOpen(false)}
        >
          About
        </Link>
        <Link
          to="/contact"
          className={styles.drawerLink}
          onClick={() => setMobileOpen(false)}
        >
          Visit Showroom
        </Link>
      </nav>

      <div className={styles.drawerFooter}>
        <Link
          to="/contact"
          className={styles.drawerPrimaryBtn}
          onClick={() => setMobileOpen(false)}
        >
          Book a visit
        </Link>
        <a
          href={directWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.drawerSecondaryBtn}
        >
          <MessageCircle size={18} aria-hidden="true" />
          <span>WhatsApp Concierge</span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      <header
        className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className={styles.inner}>
          {/* Top Row: Mobile Menu (mobile) / Socials (desktop) · Centered Logo · Right Actions */}
          <div className={styles.topRow}>
            <div className={styles.leftCol}>
              <button
                type="button"
                className={styles.mobileMenuBtn}
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
              >
                <Menu size={22} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <div className={styles.socialLinks}>
                <a
                  href={INSTAGRAM_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.iconBtn}
                  aria-label="Carats by Grace on Instagram"
                >
                  <Instagram size={18} strokeWidth={1.6} aria-hidden="true" />
                </a>
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.iconBtn}
                  aria-label="Carats by Grace on WhatsApp"
                >
                  <MessageCircle size={18} strokeWidth={1.6} aria-hidden="true" />
                </a>
                <a
                  href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}
                  className={styles.iconBtn}
                  aria-label={`Call ${SHOWROOM_PHONE}`}
                >
                  <Phone size={18} strokeWidth={1.6} aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${SHOWROOM_EMAIL}`}
                  className={styles.iconBtn}
                  aria-label={`Email ${SHOWROOM_EMAIL}`}
                >
                  <Mail size={18} strokeWidth={1.6} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className={styles.logoCol}>
              <Link to="/" className={styles.logoLink} aria-label="Carats by Grace — Home">
                <BrandLogo height={scrolled ? 40 : 48} variant="dark" />
              </Link>
            </div>

            {/* Right Actions: Search icon + Book a visit */}
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={toggleSearch}
                aria-label="Open search"
              >
                <Search size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <Link to="/contact" className={styles.bookBtn}>
                Book a visit
              </Link>
            </div>
          </div>

          {/* Bottom Row: Desktop Centered Navigation */}
          <div className={styles.navRow}>
            <nav className={styles.nav} aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  location.pathname === item.href ||
                  (item.href !== '/' && location.pathname.startsWith(item.href));

                return (
                  <div
                    key={item.label}
                    className={styles.navItem}
                    onMouseEnter={() => setMegaOpen(Boolean(item.mega))}
                  >
                    <Link
                      to={item.href}
                      className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                      {item.mega && (
                        <ChevronDown
                          size={14}
                          strokeWidth={1.6}
                          aria-hidden="true"
                          className={`${styles.chevron} ${megaOpen ? styles.chevronOpen : ''}`}
                        />
                      )}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        <div
          className={`${styles.mega} ${megaOpen ? styles.megaOpen : ''}`}
          onMouseEnter={() => setMegaOpen(true)}
          onMouseLeave={() => setMegaOpen(false)}
          role="region"
          aria-label="Collections menu"
        >
          <div className={styles.megaInner}>
            {Object.entries(MEGA_DATA).map(([heading, items]) => (
              <div key={heading}>
                <h3 className={styles.megaHeading}>{heading}</h3>
                <ul className={styles.megaList}>
                  {items.map((it) => (
                    <li key={it.name}>
                      <Link
                        to={it.href}
                        className={styles.megaLink}
                        onClick={() => setMegaOpen(false)}
                      >
                        {it.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <Link
              to="/exclusive-designs"
              className={styles.megaFeature}
              onClick={() => setMegaOpen(false)}
            >
              <div className={styles.megaFeatureMedia}>
                <img
                  src="/assets/model1/m1_8424_final.webp"
                  alt="One-of-one diamond jewellery campaign"
                  loading="lazy"
                  width="320"
                  height="400"
                />
              </div>
              <span className={styles.megaFeatureLabel}>One-of-One Archive</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Rendered via portal outside backdrop-filtered header so fixed covers full viewport */}
      {typeof document !== 'undefined' && createPortal(mobileDrawer, document.body)}
    </>
  );
}
