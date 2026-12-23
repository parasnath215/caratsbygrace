// src/components/ui/FloatingWhatsApp.jsx
import React, { useEffect, useState } from 'react';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import styles from './FloatingWhatsApp.module.css';

export default function FloatingWhatsApp() {
  const url = buildWhatsAppUrl({ type: 'general' });
  const [hiddenForFooter, setHiddenForFooter] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    let observer = null;
    const attach = () => {
      const footer = document.querySelector('footer[role="contentinfo"]');
      if (!footer) return false;
      observer = new IntersectionObserver(
        (entries) => {
          setHiddenForFooter(entries.some((entry) => entry.isIntersecting));
        },
        { threshold: 0.02 }
      );
      observer.observe(footer);
      return true;
    };

    if (!attach()) {
      const mo = new MutationObserver(() => {
        if (attach()) mo.disconnect();
      });
      mo.observe(document.body, { childList: true, subtree: true });
      return () => {
        mo.disconnect();
        observer?.disconnect();
      };
    }

    return () => observer?.disconnect();
  }, []);

  return (
    <div
      className={`${styles.floatWrap} ${hiddenForFooter ? styles.floatHidden : ''}`}
      aria-hidden={hiddenForFooter}
    >
      <span className={styles.tooltip}>Chat on WhatsApp</span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hiddenForFooter ? -1 : 0}
        className={styles.floatBtn}
        aria-label="Connect with Carats by Grace on WhatsApp"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 20l1.5-4A8 8 0 1 1 9 19.4L4 20Z" />
          <path d="M9 10c.5 2 2 3.5 4 4" />
        </svg>
      </a>
    </div>
  );
}
