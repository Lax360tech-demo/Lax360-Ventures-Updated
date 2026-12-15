import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import CurvedLensCarousel from '../ui/3d-curved-carousel';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';
import { PRODUCT_CATEGORIES } from '../../data/products';

const textureCache = new Map();

/**
 * Renders a crisp 4:5 portrait architectural card texture for WebGL.
 * Cached by product id + name + tone so 64 cards render once with zero CORS issues.
 */
function buildProductCardTexture(product, index) {
  const key = `${product.id}:${product.code}:${product.tone || ''}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 480;
  const h = 600;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const accent = product.tone || '#1B4332';

  // Rich dark editorial backdrop tinted by product accent
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#141413');
  bg.addColorStop(0.55, '#1B1C1A');
  bg.addColorStop(1, accent);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft radial glow
  const glow = ctx.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, 290);
  glow.addColorStop(0, `${accent}AA`);
  glow.addColorStop(1, 'rgba(20, 20, 19, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 40; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top badge: product code + index
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.roundRect(28, 28, 106, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.stroke();

  ctx.fillStyle = '#F3EDE4';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(product.code || `WEB-${String(index + 1).padStart(2, '0')}`, 44, 48);

  // Verified / Ready pill
  const statusLabel = product.contentStatus === 'authentic' ? 'VERIFIED CORE' : 'SUITE MODULE';
  ctx.fillStyle = product.contentStatus === 'authentic' ? 'rgba(27, 67, 50, 0.85)' : 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.roundRect(w - 154, 28, 126, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#E6F4EA';
  ctx.font = '500 10.5px "JetBrains Mono", monospace';
  ctx.fillText(statusLabel, w - 138, 47);

  // Mock UI wireframe window in middle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  ctx.roundRect(28, 86, w - 56, 200, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();

  // Window dots
  ['#F87171', '#FBBF24', '#34D399'].forEach((dot, i) => {
    ctx.fillStyle = dot;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(48 + i * 16, 108, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Wireframe bars & metric blocks
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.roundRect(46, 132, 160, 10, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.beginPath();
  ctx.roundRect(46, 150, 240, 8, 4);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const bx = 46 + i * 130;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(bx, 178, 118, 82, 10);
    ctx.fill();
    ctx.fillStyle = i === 0 ? accent : 'rgba(243, 237, 228, 0.22)';
    ctx.beginPath();
    ctx.roundRect(bx + 14, 196, 46, 8, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(243, 237, 228, 0.55)';
    ctx.font = '600 20px "Inter", sans-serif';
    ctx.fillText(i === 0 ? '99.9%' : i === 1 ? '24/7' : '360°', bx + 14, 238);
  }

  // Category label
  ctx.fillStyle = 'rgba(243, 237, 228, 0.6)';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText((product.category || 'ENTERPRISE').toUpperCase(), 28, 330);

  // Wrapped Product Title
  ctx.fillStyle = '#FAF9F6';
  ctx.font = '500 28px "Newsreader", Georgia, serif';
  const words = (product.name || '').split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 56 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, 28, 368 + idx * 36);
  });

  // Feature bullets (top 2)
  const feats = product.features || [];
  ctx.font = '400 13px "Inter", sans-serif';
  feats.slice(0, 2).forEach((f, idx) => {
    const y = 488 + idx * 24;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(34, y - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(243, 237, 228, 0.72)';
    const clipped = f.length > 46 ? `${f.slice(0, 44)}…` : f;
    ctx.fillText(clipped, 46, y);
  });

  // Bottom CTA cue
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(28, 544);
  ctx.lineTo(w - 28, 544);
  ctx.stroke();

  ctx.fillStyle = '#FAF9F6';
  ctx.font = '500 13px "Inter", sans-serif';
  ctx.fillText('Click center card to Request Demo →', 28, 574);

  const dataUrl = canvas.toDataURL('image/png');
  textureCache.set(key, dataUrl);
  return dataUrl;
}

export default function ProductEcosystemCarousel() {
  const navigate = useNavigate();
  const cmsVersion = useCmsVersion();
  const allProducts = useMemo(() => cmsStore.getProducts(), [cmsVersion]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [launchingProduct, setLaunchingProduct] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      const catMatch = selectedCategory === 'All Categories' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.shortDescription || '').toLowerCase().includes(q)
      );
    });
  }, [allProducts, query, selectedCategory]);

  const slides = useMemo(
    () =>
      filteredProducts.map((p, idx) => ({
        id: p.id,
        kicker: `${p.code} · ${p.category}`,
        title: p.name,
        caption: p.shortDescription,
        image: buildProductCardTexture(p, idx),
        alt: p.name,
      })),
    [filteredProducts]
  );

  const handleSelectCenter = (idx) => {
    const chosen = filteredProducts[idx];
    if (!chosen || launchingProduct) return;
    setLaunchingProduct(chosen);
    window.setTimeout(() => {
      navigate(`/request-demo?product=${encodeURIComponent(chosen.id)}`);
    }, 380);
  };

  return (
    <section
      id="ecosystem-64"
      className="relative border-b border-[#E5E2DA] bg-gradient-to-b from-[#FAF9F6] via-[#F7F5EF] to-[#F2F0EA] text-[#141413]"
    >
      {/* Dedicated Top Header & Filter Bar */}
      <div className="mx-auto max-w-7xl px-5 pt-8 pb-3 sm:px-8 sm:pt-10 lg:px-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#1B4332]">
            LAX360 · {allProducts.length} Web Platforms
          </span>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-normal leading-[1.08] text-[#141413]">
            Enterprise Software Ecosystem
          </h1>

          {/* Search Input */}
          <div className="mt-5 w-full max-w-md">
            <label htmlFor="home-64-search" className="sr-only">
              Search 64 software platforms
            </label>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#8A867E]" />
              <input
                id="home-64-search"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveSlideIdx(0);
                }}
                placeholder="Search platforms by name, category, or code"
                className="w-full rounded-full border border-[#D6D2C9] bg-white py-2.5 pl-11 pr-10 text-sm text-[#141413] placeholder-[#8A867E] shadow-[0_1px_6px_rgba(20,20,19,0.04)] outline-none transition focus:border-[#1B4332]/50 focus:ring-2 focus:ring-[#1B4332]/10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveSlideIdx(0);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-full p-1 text-[#8A867E] hover:bg-[#F2F0EA] hover:text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 pb-1">
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveSlideIdx(0);
                }}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                    : 'border-[#E5E2DA] bg-white text-[#57544F] hover:border-[#141413]/30 hover:text-[#141413]'
                }`}
              >
                {cat === 'All Categories' ? `All (${allProducts.length})` : cat.replace(' Management', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Curved Lens Carousel Stage */}
      {slides.length > 0 ? (
        <CurvedLensCarousel
          slides={slides}
          label={`LAX360 · ${filteredProducts.length} Web Platforms`}
          height="clamp(310px, 46vh, 450px)"
          background="transparent"
          ink="#141413"
          ctaLabel="Request Demo"
          onChange={setActiveSlideIdx}
          onSelectCenter={handleSelectCenter}
        />
      ) : (
        <div className="mx-auto flex h-[380px] max-w-xl flex-col items-center justify-center px-6 text-center">
          <Search className="h-7 w-7 text-[#1B4332]" />
          <p className="mt-3 font-editorial text-2xl text-[#141413]">No matching platforms found</p>
          <p className="mt-1.5 text-sm text-[#57544F]">
            Try searching another keyword or reset the category filter to browse all 64 platforms.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All Categories');
            }}
            className="mt-5 rounded-full bg-[#1B4332] px-5 py-2 text-xs font-medium text-white hover:bg-[#122E22]"
          >
            Reset Search
          </button>
        </div>
      )}

      {/* Animated Transition Overlay on Center Card Click */}
      <AnimatePresence>
        {launchingProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E10]/85 backdrop-blur-md px-6"
          >
            <motion.div
              initial={{ scale: 0.88, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-3xl border border-white/15 bg-[#161715] p-8 text-center shadow-2xl"
            >
              <span className="inline-block rounded-full bg-[#1B4332] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8CE0B0]">
                {launchingProduct.code}
              </span>
              <h3 className="mt-4 font-editorial text-3xl text-white">
                {launchingProduct.name}
              </h3>
              <p className="mt-2 text-sm text-[#A8A39A]">
                Preparing your guided Request Demo session…
              </p>
              <div className="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.36, ease: 'easeOut' }}
                  className="h-full w-full bg-[#8CE0B0]"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
