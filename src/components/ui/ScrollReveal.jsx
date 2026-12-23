import React, { useEffect, useRef, useState } from 'react';

/**
 * ScrollReveal
 * Single unified entrance animation across homepage sections:
 * fade + 24px rise, 0.7s, power3.out (cubic-bezier(0.215, 0.61, 0.355, 1)),
 * optional stagger delay in ms, triggered once at ~80% viewport.
 * Falls back to fully visible if IntersectionObserver is missing or
 * prefers-reduced-motion is enabled.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  className = '',
  style,
  as: Tag = 'div',
  scaleFrom = null,
}) {
  const ref = useRef(null);
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') return 'shown';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'shown';
    if (typeof IntersectionObserver === 'undefined') return 'shown';
    return 'pending';
  });

  useEffect(() => {
    if (state === 'shown') return undefined;
    const el = ref.current;
    if (!el) return undefined;

    // Safety fallback so content is never trapped invisible if observer fails
    const safetyTimer = window.setTimeout(() => setState('shown'), 2200);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('shown');
          window.clearTimeout(safetyTimer);
          observer.disconnect();
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -20% 0px',
      }
    );

    observer.observe(el);
    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [state]);

  const hiddenTransform = scaleFrom
    ? `scale(${scaleFrom})`
    : 'translate3d(0, 24px, 0)';
  const shownTransform = scaleFrom ? 'scale(1)' : 'translate3d(0, 0, 0)';

  const transition = scaleFrom
    ? `opacity 0.7s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}ms, transform 1.1s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}ms`
    : `opacity 0.7s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}ms, transform 0.7s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}ms`;

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: state === 'shown' ? 1 : 0,
        transform: state === 'shown' ? shownTransform : hiddenTransform,
        transition,
        willChange: state === 'pending' ? 'opacity, transform' : 'auto',
      }}
    >
      {children}
    </Tag>
  );
}
