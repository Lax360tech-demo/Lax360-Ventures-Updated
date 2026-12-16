import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Globe, Lock } from 'lucide-react';
import { FadeUp, RevealText, MagneticWrap } from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';
import { getSafeDemoUrl, openLiveDemoUrl } from '../../utils/demoLauncher';

/**
 * Live Web Showcase Section for Home Page
 * Light Minimal Premium aesthetic with direct live demo cards.
 * Opens each demo's own dedicated URL in a new tab when authenticated,
 * otherwise redirects to /login.
 */
export default function LiveWebShowcase({ demos = [], title, description }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!demos || demos.length === 0) return null;

  const handleOpenDemo = (demo, itemUrl) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: itemUrl,
          productName: demo.name,
        },
      });
      return;
    }
    openLiveDemoUrl(itemUrl);
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-white py-14 sm:py-18 text-[#141413]">
      {/* Subtle architectural ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-purple-500/[0.045] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-96 w-96 rounded-full bg-[#1B4332]/[0.05] blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <FadeUp className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#1B4332]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332] animate-pulse" />
              01 · Live Web Showcase
            </span>
            <RevealText>
              <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-normal text-[#141413]">
                {!title || title === 'Experience Our Web Systems. Live.' ? (
                  <>
                    Experience Our Web Systems. <span className="italic text-[#1B4332]">Live.</span>
                  </>
                ) : (
                  title
                )}
              </h2>
            </RevealText>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#57544F]">
              {description ||
                'Select any featured showcase below to inspect its architecture and launch its dedicated live website in a new browser tab.'}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-1.5 text-xs text-[#57544F]">
            <Globe className="h-3.5 w-3.5 text-[#1B4332]" />
            <span>Direct Individual Demo Links</span>
          </div>
        </FadeUp>

        {/* Showcase Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {demos.map((demo, idx) => {
            const itemUrl = getSafeDemoUrl(demo.demoUrl);
            return (
              <div
                key={demo.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-6 transition-all duration-300 hover:border-[#1B4332]/40 hover:bg-white hover:shadow-[0_10px_28px_rgba(20,20,19,0.05)]"
              >
                <div>
                  {demo.imageUrl && (
                    <div className="mb-4 overflow-hidden rounded-xl border border-[#E5E2DA] bg-white aspect-[16/9]">
                      <img
                        src={demo.imageUrl}
                        alt={demo.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#8A867E]">0{idx + 1}</span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1B4332]">
                      {demo.category}
                    </span>
                  </div>
                  <h3 className="mt-2 font-editorial text-2xl font-normal text-[#141413]">
                    {demo.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#57544F]">
                    {demo.shortDescription}
                  </p>
                  {demo.highlights && demo.highlights.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {demo.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-full border border-[#E5E2DA] bg-white px-2.5 py-0.5 text-[10.5px] text-[#57544F]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E5E2DA] pt-4">
                  <span className="font-mono text-[10px] text-[#8A867E] truncate">
                    {itemUrl || 'Coming Soon'}
                  </span>
                  {itemUrl && (
                    <button
                      type="button"
                      onClick={() => handleOpenDemo(demo, itemUrl)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#122E22]"
                    >
                      {!isAuthenticated && <Lock className="h-3 w-3 opacity-80" />}
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* View More -> Software Solutions Catalogue */}
        <FadeUp delay={0.15} className="mt-14 flex flex-col items-center text-center">
          <p className="text-sm text-[#57544F] mb-5">
            Looking for industry-specific software solutions and custom web applications?
          </p>
          <MagneticWrap>
            <Link
              to="/products"
              className="group inline-flex items-center gap-2 rounded-full border border-[#141413] bg-transparent px-7 py-3.5 text-sm font-medium text-[#141413] transition hover:bg-[#141413] hover:text-white"
            >
              <span>View More — Explore Software Solutions</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </MagneticWrap>
        </FadeUp>
      </div>
    </section>
  );
}
