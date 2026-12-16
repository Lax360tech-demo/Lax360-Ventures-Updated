import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Globe, ArrowUpRight, Lock } from 'lucide-react';
import { PageShell, RevealText, EASE_LUSION } from '../components/common/MotionPrimitives';
import ProductCard from '../components/products/ProductCard';
import { useAuth } from '../context/AuthContext';
import { cmsStore, useCmsVersion } from '../services/cmsStore';
import { openLiveDemoUrl } from '../utils/demoLauncher';

const PAGE_SIZE = 12;

export default function Products() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenLiveDemo = (demo) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: demo.demoUrl,
          productName: demo.name,
        },
      });
      return;
    }
    openLiveDemoUrl(demo.demoUrl);
  };
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const cmsVersion = useCmsVersion();
  const allProducts = useMemo(() => cmsStore.getProducts(), [cmsVersion]);
  const featuredDemos = useMemo(() => cmsStore.getFeaturedDemos(), [cmsVersion]);
  const categories = useMemo(() => ['All Categories', ...cmsStore.getCategories()], [cmsVersion]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All Categories' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.code.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'category') {
      list = [...list].sort((a, b) => a.category.localeCompare(b.category));
    }

    return list;
  }, [allProducts, searchQuery, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All Categories' || sortBy !== 'featured';

  return (
    <PageShell className="bg-[#FAF9F6] text-[#141413] min-h-screen">
      <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#FAF9F6] py-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-purple-500/[0.04] blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-blue-500/[0.04] blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1B4332]">
                Software Portfolio · IT Solutions
              </span>
              <RevealText>
                <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-normal text-[#141413]">
                  LAX360 Software Catalogue
                </h1>
              </RevealText>
              <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#57544F] leading-relaxed">
                Browse our industry-focused software solutions across healthcare, retail,
                hospitality, education, and business operations. Sign in to request a guided
                private software demonstration.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E2DA] bg-white px-5 py-3 text-right shrink-0 shadow-[0_1px_4px_rgba(20,20,19,0.03)]">
              <div className="font-editorial text-2xl text-[#141413] tabular-nums">
                {filteredProducts.length}{' '}
                <span className="text-sm font-sans text-[#8A867E]">/ {allProducts.length}</span>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A867E]">
                Matching Products
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FAF9F6] py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {featuredDemos.length > 0 && (
            <div className="mb-10 rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-6 shadow-[0_1px_6px_rgba(20,20,19,0.02)]">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#F2F0EA] pb-4">
                <div>
                  <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#1B4332]">
                    <Globe className="h-3.5 w-3.5" />
                    Live Interactive Demos ({featuredDemos.length})
                  </span>
                  <h2 className="mt-1 font-editorial text-2xl text-[#141413]">
                    Featured Live Web Showcases
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#8A867E]">
                  Opens in dedicated sandbox tab
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {featuredDemos.map((demo) => (
                  <div
                    key={demo.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4 transition hover:border-[#1B4332]/40 hover:bg-white"
                  >
                    <div>
                      {demo.imageUrl && (
                        <div className="mb-3 overflow-hidden rounded-lg border border-[#E5E2DA] bg-white aspect-[16/9]">
                          <img
                            src={demo.imageUrl}
                            alt={demo.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#1B4332]">
                        {demo.category}
                      </span>
                      <h3 className="mt-1.5 text-base font-semibold text-[#141413]">
                        {demo.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#57544F] line-clamp-2">
                        {demo.shortDescription}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenLiveDemo(demo)}
                      className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#122E22]"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3 opacity-80" />}
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E2DA] bg-white p-4 shadow-[0_1px_6px_rgba(20,20,19,0.02)] sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search products by name, category, or code"
                className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2.5 pl-10 pr-9 text-sm text-[#141413] placeholder:text-[#8A867E] focus:border-[#1B4332] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A867E] hover:text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-[#57544F]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sort:</span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Sort products"
                className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-medium text-[#141413] focus:border-[#1B4332] focus:outline-none"
              >
                <option value="featured">Featured &amp; Default Order</option>
                <option value="name-asc">Name (A → Z)</option>
                <option value="name-desc">Name (Z → A)</option>
                <option value="category">Category (A → Z)</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E5E2DA] bg-white px-3 py-2.5 text-xs font-medium text-[#1B4332] hover:bg-[#EAF1ED] transition"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'text-white'
                      : 'border border-[#E5E2DA] bg-white text-[#57544F] hover:border-[#141413]/30 hover:text-[#141413]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-category-pill"
                      transition={{ duration: 0.35, ease: EASE_LUSION }}
                      className="absolute inset-0 rounded-full bg-[#1B4332]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-between text-xs text-[#57544F]">
            <p className="tabular-nums">
              Showing{' '}
              <span className="font-medium text-[#141413]">
                {filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredProducts.length)}
              </span>{' '}
              of <span className="font-medium text-[#141413]">{filteredProducts.length}</span>{' '}
              products
              {selectedCategory !== 'All Categories' && ` in ${selectedCategory}`}
            </p>
            <p className="hidden sm:block font-mono text-[11px] text-[#8A867E]">
              Page {safePage} of {totalPages}
            </p>
          </div>

          {paginatedProducts.length > 0 ? (
            <motion.div
              key={`${selectedCategory}-${sortBy}-${safePage}-${searchQuery}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_LUSION }}
              className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          ) : (
            <div className="mt-10 rounded-2xl border border-[#E5E2DA] bg-white px-6 py-16 text-center">
              <p className="font-editorial text-2xl text-[#141413]">
                No matching software products found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#57544F]">
                Try adjusting your search keywords or clearing the active category filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#122E22] transition"
              >
                Clear All Filters
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] disabled:opacity-40 hover:border-[#141413]/40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className={`h-8 w-8 rounded-full text-xs font-medium tabular-nums transition ${
                      safePage === pageNum
                        ? 'bg-[#1B4332] text-white'
                        : 'border border-[#E5E2DA] bg-white text-[#57544F] hover:text-[#141413]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] disabled:opacity-40 hover:border-[#141413]/40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
