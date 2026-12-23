import React, { useEffect, useRef, useState } from 'react';

/**
 * ScrollReveal
 * Unified editorial entrance animation across homepage sections:
 * smooth fade + directional translate or gentle scale-settle,
 * cubic-bezier(0.22, 1, 0.36, 1), optional stagger delay in ms,
 * triggered once as elements enter the viewport.
 * Falls back to fully visible if IntersectionObserver is missing or
 * prefers-reduced-motion is enabled.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  distance = 28,
  duration = 0.78,
  threshold = 0.08,
  rootMargin = '0px 0px -10% 0px',
  className = '',
  style,
  as: Tag = 'div',
  scaleFrom = null,
  ...rest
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
        threshold,
        rootMargin,
      }
    );

    observer.observe(el);
    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [state, threshold, rootMargin]);

  const hiddenTransform = (() => {
    if (scaleFrom !== null) return `scale(${scaleFrom})`;
    if (direction === 'up') return `translate3d(0, ${distance}px, 0)`;
    if (direction === 'down') return `translate3d(0, ${-distance}px, 0)`;
    if (direction === 'left') return `translate3d(${-distance}px, 0, 0)`;
    if (direction === 'right') return `translate3d(${distance}px, 0, 0)`;
    return 'translate3d(0, 0, 0)';
  })();

  const shownTransform = scaleFrom !== null ? 'scale(1)' : 'translate3d(0, 0, 0)';
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const transformDuration = scaleFrom !== null ? Math.max(duration, 1.05) : duration;

  const transition = `opacity ${duration}s ${easing} ${delay}ms, transform ${transformDuration}s ${easing} ${delay}ms`;

  return (
    <Tag
      ref={ref}
      className={className}
      {...rest}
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
