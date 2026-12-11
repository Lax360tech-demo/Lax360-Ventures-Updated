import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Workflow,
  Layers,
  Smartphone,
  TrendingUp,
  GraduationCap,
  Check,
  ArrowUpRight,
} from 'lucide-react';

const ICON_MAP = {
  Code2,
  Workflow,
  Layers,
  Smartphone,
  TrendingUp,
  GraduationCap,
};

/**
 * Light Minimal Premium 3D Interactive Service Card
 * Uses refs + requestAnimationFrame for cursor spotlight & 3D perspective tilt
 * with zero React re-renders during mouse movement.
 */
export default function InteractiveServiceCard({ service, index, onSelect }) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const Icon = ICON_MAP[service.icon] || Code2;
  const accent = service.accent || {
    primary: '#7C3AED',
    glow: 'rgba(124, 58, 237, 0.09)',
    border: 'rgba(124, 58, 237, 0.35)',
  };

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
      data-cursor="EXPLORE"
      onClick={() => onSelect(service)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(service);
        }
      }}
      style={{
        '--mx': '50%',
        '--my': '50%',
        '--accent-glow': accent.glow,
        '--accent-border': accent.border,
        transformStyle: 'preserve-3d',
        transition:
          'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease',
      }}
      className="gs-service-card group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white/95 p-5 backdrop-blur-xl shadow-[0_2px_12px_rgba(20,20,19,0.03)] hover:shadow-[0_18px_40px_rgba(20,20,19,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/50"
    >
      {/* Cursor-following radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(380px circle at var(--mx) var(--my), var(--accent-glow), transparent 65%)',
        }}
      />

      {/* Subtle animated border sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${accent.border}`,
        }}
      />

      {/* Floating decorative 3D orb */}
      <div
        aria-hidden="true"
        style={{
          backgroundColor: accent.primary,
          transform: 'translateZ(24px)',
        }}
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-[0.06] blur-2xl transition-opacity duration-500 group-hover:opacity-[0.14]"
      />

      <div className="relative z-10" style={{ transform: 'translateZ(18px)' }}>
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] transition-transform duration-300 group-hover:scale-105">
            <Icon className="h-4 w-4" style={{ color: accent.primary }} />
          </div>
          <div className="text-right">
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A867E]">
              0{index + 1} · {service.shortTag}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 font-editorial text-xl font-normal text-[#141413] transition-transform duration-300 group-hover:translate-x-0.5">
          {service.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-[#57544F]">
          {service.description}
        </p>

        {/* Key Features */}
        <ul className="mt-3.5 space-y-1.5 border-t border-[#F0EDE6] pt-3">
          {service.features.slice(0, 3).map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-xs text-[#262523]">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent.primary }} />
              <span className="line-clamp-1">{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom Actions */}
      <div
        className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EDE6] pt-3.5"
        style={{ transform: 'translateZ(26px)' }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(service);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57544F] hover:text-[#141413] transition"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>

        <Link
          to={`/contact?subject=${encodeURIComponent(`Service Enquiry: ${service.title}`)}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#122E22]"
        >
          <span>Request Enquiry</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
