import React, { useEffect, useRef, useState } from 'react';
import styles from './SectionReveal.module.css';

/**
 * SectionReveal
 * Shared scroll-triggered reveal used across all site pages, matching the
 * homepage choreography (smooth cubic-bezier(0.22, 1, 0.36, 1), directional
 * slide or scale-settle, optional stagger delay).
 * Falls back instantly when IntersectionObserver is unavailable or when
 * prefers-reduced-motion is enabled.
 */
export default function SectionReveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  duration = 0.9,
  distance = 40,
  direction = 'up', // 'up' | 'down' | 'left' | 'right' | 'none'
  scaleFrom = 1,
  once = true,
  threshold = 0.08,
  rootMargin = '0px 0px -8% 0px',
  style,
  ...rest
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return true;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || (visible && once)) return undefined;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold, rootMargin, visible]);

  const getTransform = () => {
    if (visible) return 'translate3d(0, 0, 0) scale(1)';
    switch (direction) {
      case 'up':
        return `translate3d(0, ${distance}px, 0) scale(${scaleFrom})`;
      case 'down':
        return `translate3d(0, -${distance}px, 0) scale(${scaleFrom})`;
      case 'left':
        return `translate3d(${distance}px, 0, 0) scale(${scaleFrom})`;
      case 'right':
        return `translate3d(-${distance}px, 0, 0) scale(${scaleFrom})`;
      case 'none':
        return `scale(${scaleFrom})`;
      default:
        return `translate3d(0, ${distance}px, 0) scale(${scaleFrom})`;
    }
  };

  return (
    <Tag
      ref={ref}
      className={`${styles.sectionReveal} ${visible ? styles.sectionRevealVisible : ''} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: `${duration}s`,
        transform: getTransform(),
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
