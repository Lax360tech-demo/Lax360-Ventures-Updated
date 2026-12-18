import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Building2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { PageShell, FadeUp } from '../components/common/MotionPrimitives';
import DarkSpotlightCard from '../components/common/DarkSpotlightCard';
import ProductThumbnail from '../components/products/ProductThumbnail';
import { cmsStore, useCmsVersion } from '../services/cmsStore';
import { useAuth } from '../context/AuthContext';
import { getSafeDemoUrl, openLiveDemoUrl } from '../utils/demoLauncher';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  useCmsVersion();

  const product = cmsStore.getProducts().find((p) => p.id === id);

  if (!product) {
    return (
      <PageShell className="bg-[#FAF9F6] text-[#141413] py-28 text-center px-5 min-h-[70vh]">
        <h1 className="font-editorial text-3xl text-[#141413]">Product Not Found</h1>
        <p className="mt-3 text-sm text-[#57544F]">
          The requested software product could not be located in the catalogue.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Catalogue
        </Link>
      </PageShell>
    );
  }

  const safeDemoUrl = product.demoAvailable ? getSafeDemoUrl(product.demoUrl) : null;

  const handleRequestDemo = () => {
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
    <PageShell className="bg-[#FAF9F6] text-[#141413]">
      <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#FAF9F6] py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-purple-500/[0.04] blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57544F] hover:text-[#141413] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Software Catalogue</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1B4332]">
                  {product.category}
                </span>
                <span className="text-[#D6D2C9]">•</span>
                <span className="font-mono text-[11px] text-[#8A867E]">{product.code}</span>
              </div>

              <h1 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#141413]">
                {product.name}
              </h1>

              <p className="mt-5 text-base leading-relaxed text-[#57544F]">
                {product.shortDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {safeDemoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        navigate('/login', {
                          state: {
                            from: safeDemoUrl,
                            productName: product.name,
                          },
                        });
                        return;
                      }
                      openLiveDemoUrl(safeDemoUrl);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#1B4332]"
                  >
                    {!isAuthenticated && <Lock className="h-4 w-4 opacity-80" />}
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRequestDemo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#122E22]"
                >
                  {!isAuthenticated && <Lock className="h-4 w-4 opacity-80" />}
                  <span>Request Software Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6D2C9] bg-white px-6 py-3.5 text-sm font-medium text-[#141413] hover:border-[#141413]/40 transition"
                >
                  Ask a Question
                </Link>
              </div>

              {!isAuthenticated && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[#8A867E]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
                  <span>
                    Private software demonstrations require customer login before submitting a
                    request.
                  </span>
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <ProductThumbnail
                image={product.image}
                name={product.name}
                code={product.code}
                category={product.category}
                accentColor="#1B4332"
                isAuthentic={product.contentStatus === 'authentic'}
                variant="detail"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <FadeUp>
              <DarkSpotlightCard
                accentColor="#1B4332"
                accentGlow="rgba(27, 67, 50, 0.08)"
                accentBorder="rgba(27, 67, 50, 0.30)"
              >
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1B4332]">
                    Core Features
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {(product.features || []).map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#141413]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </DarkSpotlightCard>
            </FadeUp>

            <FadeUp delay={0.08}>
              <DarkSpotlightCard
                accentColor="#2563EB"
                accentGlow="rgba(37, 99, 235, 0.08)"
                accentBorder="rgba(37, 99, 235, 0.28)"
              >
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700">
                    Business Benefits
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {(product.benefits || []).map((ben) => (
                      <li key={ben} className="flex items-start gap-2.5 text-sm text-[#141413]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </DarkSpotlightCard>
            </FadeUp>

            <FadeUp delay={0.16}>
              <DarkSpotlightCard
                accentColor="#7C3AED"
                accentGlow="rgba(124, 58, 237, 0.08)"
                accentBorder="rgba(124, 58, 237, 0.28)"
              >
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-purple-700">
                    Suitable Business Types
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {(product.suitableFor || []).map((biz) => (
                      <li key={biz} className="flex items-start gap-2.5 text-sm text-[#141413]">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
                        <span>{biz}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </DarkSpotlightCard>
            </FadeUp>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
