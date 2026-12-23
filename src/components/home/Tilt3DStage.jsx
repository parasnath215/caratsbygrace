import React, { useRef, useEffect } from 'react';

/**
 * Tilt3DStage
 * Smooth, requestAnimationFrame-damped 3D perspective wrapper with subtle
 * specular rim sheen. Respects prefers-reduced-motion and stays flat on touch.
 */
export default function Tilt3DStage({
  children,
  className = '',
  style,
  maxTilt = 7,
  perspective = 1200,
  glare = true,
  glareColor = 'rgba(255, 245, 224, 0.22)',
  ...rest
}) {
  const containerRef = useRef(null);
  const innerRef = useRef(null);
  const glareRef = useRef(null);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const rafRef = useRef(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    const onChange = (e) => {
      reducedRef.current = e.matches;
    };
    mq.addEventListener?.('change', onChange);
    return () => {
      mq.removeEventListener?.('change', onChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = () => {
    const t = targetRef.current;
    const c = currentRef.current;
    const ease = 0.085;

    c.rx += (t.rx - c.rx) * ease;
    c.ry += (t.ry - c.ry) * ease;
    c.gx += (t.gx - c.gx) * ease;
    c.gy += (t.gy - c.gy) * ease;
    c.active += (t.active - c.active) * ease;

    if (innerRef.current) {
      innerRef.current.style.transform = `perspective(${perspective}px) rotateX(${c.rx.toFixed(
        3
      )}deg) rotateY(${c.ry.toFixed(3)}deg)`;
    }

    if (glare && glareRef.current) {
      glareRef.current.style.opacity = c.active.toFixed(3);
      glareRef.current.style.background = `radial-gradient(circle at ${c.gx.toFixed(
        1
      )}% ${c.gy.toFixed(1)}%, ${glareColor}, transparent 62%)`;
    }

    const done =
      Math.abs(t.rx - c.rx) < 0.01 &&
      Math.abs(t.ry - c.ry) < 0.01 &&
      Math.abs(t.active - c.active) < 0.005;

    if (!done) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
    }
  };

  const kick = () => {
    if (!rafRef.current && !reducedRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const handlePointerMove = (e) => {
    if (reducedRef.current || e.pointerType === 'touch') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    targetRef.current = {
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: 1,
    };
    kick();
  };

  const handlePointerLeave = () => {
    targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, active: 0 };
    kick();
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: 'relative', ...style }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      <div
        ref={innerRef}
        style={{
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          position: 'relative',
        }}
      >
        {children}
        {glare && (
          <div
            ref={glareRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              pointerEvents: 'none',
              opacity: 0,
              zIndex: 4,
              mixBlendMode: 'soft-light',
            }}
          />
        )}
      </div>
    </div>
  );
}
