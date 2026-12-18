import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import DarkSpotlightCard from '../common/DarkSpotlightCard';
import ProductThumbnail from './ProductThumbnail';
import { useAuth } from '../../context/AuthContext';

const ACCENT_PALETTE = [
  { color: '#1B4332', glow: 'rgba(27, 67, 50, 0.08)', border: 'rgba(27, 67, 50, 0.30)' },
  { color: '#7C3AED', glow: 'rgba(124, 58, 237, 0.08)', border: 'rgba(124, 58, 237, 0.28)' },
  { color: '#2563EB', glow: 'rgba(37, 99, 235, 0.08)', border: 'rgba(37, 99, 235, 0.28)' },
];

function pickAccent(code = '') {
  let sum = 0;
  for (let i = 0; i < code.length; i += 1) sum += code.charCodeAt(i);
  return ACCENT_PALETTE[sum % ACCENT_PALETTE.length];
}

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const accent = pickAccent(product.code);
  const [hasCursorView, setHasCursorView] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setHasCursorView(finePointer && !reducedMotion);
  }, []);

  const handleViewDetails = () => {
    navigate(`/products/${product.id}`);
  };

  const handleRequestDemo = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: `/request-demo?product=${encodeURIComponent(product.id)}`,
          productName: product.name,
        },
      });
      return;
    }
    navigate(`/request-demo?product=${encodeURIComponent(product.id)}`);
  };

  return (
    <DarkSpotlightCard
      cursorLabel="VIEW"
      onClick={handleViewDetails}
      className="cursor-pointer"
      accentColor={accent.color}
      accentGlow={accent.glow}
      accentBorder={accent.border}
    >
      <div>
        <div className="transition-transform duration-300 group-hover:scale-[1.015]">
          <ProductThumbnail
            image={product.image}
            name={product.name}
            code={product.code}
            category={product.category}
            accentColor={accent.color}
            isAuthentic={product.contentStatus === 'authentic'}
          />
        </div>

        <div className="mt-3.5">
          <span
            className="font-mono text-[10px] uppercase tracking-[0.14em]"
            style={{ color: accent.color }}
          >
            {product.category}
          </span>
          <h3 className="mt-1 font-editorial text-lg sm:text-xl font-normal leading-snug text-[#141413]">
            {product.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-[#57544F]">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-[#F0EDE6] pt-3.5">
        <div className="flex items-center gap-2">
          {!hasCursorView && (
            <Link
              to={`/products/${product.id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex flex-1 items-center justify-center rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#141413] transition hover:border-[#141413]"
            >
              View Details
            </Link>
          )}
          <button
            type="button"
            data-cursor=""
            onClick={handleRequestDemo}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1B4332] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#122E22]"
          >
            {!isAuthenticated && <Lock className="h-3 w-3 opacity-80" />}
            <span>Request Demo</span>
            {isAuthenticated && <ArrowRight className="h-3 w-3" />}
          </button>
        </div>
      </div>
    </DarkSpotlightCard>
  );
}
