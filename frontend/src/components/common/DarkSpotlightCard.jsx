import { useRef, useEffect } from 'react';

/**
 * Light Minimal Premium 3D Interactive Spotlight Card
 * Uses refs + requestAnimationFrame for 3D perspective tilt and
 * cursor-following spotlight with zero React re-renders on mousemove.
 */
export default function DarkSpotlightCard({
  children,
  accentColor = '#1B4332',
  accentGlow = 'rgba(27, 67, 50, 0.09)',
  accentBorder = 'rgba(27, 67, 50, 0.35)',
  cursorLabel,
  onClick,
  className = '',
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!supportsHover || reducedMotion) return;

    const handleMouseMove = (e) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;

        const rotateY = px * 8.5;
        const rotateX = -py * 8.5;

        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });
    };

    const handleMouseLeave = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    };

    el.addEventListener('mousemove', handleMouseMove, { passive: true });
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <article
      ref={cardRef}
      data-cursor={cursorLabel}
      onClick={onClick}
      style={{
        '--mx': '50%',
        '--my': '50%',
        '--accent-glow': accentGlow,
        '--accent-border': accentBorder,
        transformStyle: 'preserve-3d',
        transition:
          'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease',
      }}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white/95 p-5 sm:p-6 text-[#141413] backdrop-blur-xl shadow-[0_2px_12px_rgba(20,20,19,0.03)] hover:shadow-[0_18px_40px_rgba(20,20,19,0.08)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(360px circle at var(--mx) var(--my), var(--accent-glow), transparent 65%)',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${accentBorder}`,
        }}
      />

      <div
        aria-hidden="true"
        style={{
          backgroundColor: accentColor,
          transform: 'translateZ(20px)',
        }}
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-[0.06] blur-2xl transition-opacity duration-500 group-hover:opacity-[0.14]"
      />

      <div
        className="relative z-10 flex h-full flex-col justify-between"
        style={{ transform: 'translateZ(16px)' }}
      >
        {children}
      </div>
    </article>
  );
}
