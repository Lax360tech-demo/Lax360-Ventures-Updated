import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import {
  PageShell,
  RevealText,
  FadeUp,
  MagneticWrap,
  EASE_LUSION,
} from '../components/common/MotionPrimitives';
import DarkSpotlightCard from '../components/common/DarkSpotlightCard';
import AnimatedCounter from '../components/common/AnimatedCounter';
import KineticMarquee from '../components/home/KineticMarquee';
import LiveWebShowcase from '../components/home/LiveWebShowcase';
import ProductEcosystemCarousel from '../components/home/ProductEcosystemCarousel';
import InteractiveServicesSection from '../components/services/InteractiveServicesSection';
import { cmsStore, useCmsVersion } from '../services/cmsStore';
import { COMPANY_INFO } from '../data/company';

export default function Home() {
  const cmsVersion = useCmsVersion();
  const [heroGlow, setHeroGlow] = useState({ x: 50, y: 35 });
  const hp = cmsStore.getHomepage();
  const featuredDemos = cmsStore.getFeaturedDemos();

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHeroGlow({ x, y });
  };

  return (
    <PageShell>
      {/* PRIMARY HERO: 3D CURVED LENS CAROUSEL */}
      <ProductEcosystemCarousel />

      {/* KINETIC MARQUEE */}
      <KineticMarquee />

      {/* EDITORIAL INTRO & STATS */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#FAF9F6]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(650px circle at ${heroGlow.x}% ${heroGlow.y}%, rgba(27, 67, 50, 0.055), transparent 60%)`,
          }}
        />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_LUSION }}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#E5E2DA] bg-white px-4 py-1.5 mb-7 shadow-[0_1px_6px_rgba(20,20,19,0.03)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332] animate-pulse" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#57544F]">
                  {hp.heroBadge}
                </span>
              </motion.div>

              <RevealText>
                <h2 className="font-editorial text-4xl sm:text-6xl lg:text-[4.15rem] font-normal leading-[1.06] text-[#141413]">
                  {hp.heroHeading}
                </h2>
              </RevealText>

              {hp.heroQuote && (
                <motion.blockquote
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.12, ease: EASE_LUSION }}
                  className="mt-5 border-l-2 border-[#1B4332] pl-4 font-editorial text-lg sm:text-xl italic text-[#1B4332]"
                >
                  &ldquo;{hp.heroQuote}&rdquo;
                </motion.blockquote>
              )}

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: EASE_LUSION }}
                className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#57544F]"
              >
                {hp.heroSubtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.28, ease: EASE_LUSION }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <MagneticWrap>
                  <Link
                    to={hp.heroPrimaryCtaUrl || '/products'}
                    className="group inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#122E22] shadow-sm"
                  >
                    <span>{hp.heroPrimaryCta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </MagneticWrap>

                <MagneticWrap strength={0.16}>
                  <Link
                    to={hp.heroSecondaryCtaUrl || '/request-demo'}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D6D2C9] bg-white px-6 py-3.5 text-sm font-medium text-[#141413] transition hover:border-[#141413]/40"
                  >
                    <span>{hp.heroSecondaryCta}</span>
                  </Link>
                </MagneticWrap>
              </motion.div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-7 shadow-[0_8px_28px_rgba(20,20,19,0.04)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#F2F0EA] pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
                    Execution Architecture
                  </span>
                  <span className="rounded-full bg-[#EAF1ED] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#1B4332]">
                    360° Delivery
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E5E2DA]/80 bg-[#FAF9F6] p-4">
                    <div className="text-sm font-semibold text-[#141413]">
                      Custom Software &amp; Web Applications
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#57544F]">
                      Production-ready business systems across healthcare, retail POS, hospitality,
                      and multi-branch operations.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E2DA]/80 bg-[#FAF9F6] p-4">
                    <div className="text-sm font-semibold text-[#141413]">
                      AI &amp; Workflow Automation
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#57544F]">
                      Automated client onboarding, WhatsApp/n8n pipelines, and custom API
                      integrations.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E2DA]/80 bg-[#FAF9F6] p-4">
                    <div className="text-sm font-semibold text-[#141413]">
                      Guided Live Sandboxes
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#57544F]">
                      Explore interactive web showcases immediately or book a tailored product
                      walkthrough.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.36, ease: EASE_LUSION }}
            className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E5E2DA] pt-7 sm:grid-cols-4"
          >
            <div>
              <div className="font-editorial text-3xl sm:text-4xl text-[#141413]">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="mt-1 text-xs font-mono uppercase tracking-[0.14em] text-[#8A867E]">
                Custom-Engineered IT
              </div>
            </div>
            <div>
              <div className="font-editorial text-3xl sm:text-4xl text-[#141413]">
                <AnimatedCounter value={cmsStore.getCategories().length} />
              </div>
              <div className="mt-1 text-xs font-mono uppercase tracking-[0.14em] text-[#8A867E]">
                Industry Verticals
              </div>
            </div>
            <div>
              <div className="font-editorial text-3xl sm:text-4xl text-[#141413]">
                <AnimatedCounter value={3} />
              </div>
              <div className="mt-1 text-xs font-mono uppercase tracking-[0.14em] text-[#8A867E]">
                Indian Tech Hubs
              </div>
            </div>
            <div>
              <div className="font-editorial text-3xl sm:text-4xl text-[#141413]">
                <AnimatedCounter value={360} suffix="°" />
              </div>
              <div className="mt-1 text-xs font-mono uppercase tracking-[0.14em] text-[#8A867E]">
                Integrated Execution
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* A & B. UNIQUE SPLIT-STAGE LIVE WEB SHOWCASE + VIEW MORE */}
      <LiveWebShowcase
        demos={featuredDemos}
        title={hp.liveWebTitle}
        description={hp.liveWebDescription}
      />

      {/* C. COMPANY OVERVIEW */}
      <section className="border-b border-[#E5E2DA] bg-[#FAF9F6] py-14 sm:py-18 text-[#141413]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <FadeUp className="lg:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1B4332]">
                02 · About {COMPANY_INFO.legalName}
              </span>
              <RevealText>
                <h2 className="mt-3 font-editorial text-3xl sm:text-4xl font-normal leading-tight text-[#141413]">
                  {hp.aboutHeading}
                </h2>
              </RevealText>
            </FadeUp>

            <FadeUp delay={0.1} className="lg:col-span-7 space-y-6">
              <p className="text-base sm:text-lg leading-relaxed text-[#262523]">{hp.aboutBody}</p>
              <div className="grid grid-cols-1 gap-5 pt-4 sm:grid-cols-2">
                <DarkSpotlightCard
                  accentColor="#7C3AED"
                  accentGlow="rgba(124, 58, 237, 0.08)"
                  accentBorder="rgba(124, 58, 237, 0.30)"
                >
                  <div>
                    <ShieldCheck className="h-5 w-5 text-purple-700" />
                    <h3 className="mt-3 text-sm font-semibold text-[#141413]">
                      Private Software Demonstrations
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57544F]">
                      Every software solution is demonstrated in a guided, authenticated
                      session tailored to your business workflow.
                    </p>
                  </div>
                </DarkSpotlightCard>
                <DarkSpotlightCard
                  accentColor="#2563EB"
                  accentGlow="rgba(37, 99, 235, 0.08)"
                  accentBorder="rgba(37, 99, 235, 0.30)"
                >
                  <div>
                    <Compass className="h-5 w-5 text-blue-700" />
                    <h3 className="mt-3 text-sm font-semibold text-[#141413]">
                      360° Execution Model
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57544F]">
                      Operating from Salem, Bangalore, and Mumbai to build, automate, and scale
                      digital infrastructure end-to-end.
                    </p>
                  </div>
                </DarkSpotlightCard>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* D. SERVICES OVERVIEW */}
      <InteractiveServicesSection
        isOverview={true}
        title={hp.servicesTitle}
        description={hp.servicesDescription}
      />

      {/* E. FINAL CTA */}
      <section className="relative overflow-hidden bg-white py-14 sm:py-16 text-[#141413]">
        <motion.div
          animate={{ opacity: [0.35, 0.65, 0.35], scale: [1, 1.06, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#1B4332]/[0.06] blur-3xl"
        />
        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
          <FadeUp>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#1B4332]">
              {hp.finalCtaBadge || 'Ready to modernize operations?'}
            </span>
            <RevealText>
              <h2 className="mt-4 font-editorial text-3xl sm:text-5xl font-normal leading-tight text-[#141413]">
                {hp.finalCtaTitle ||
                  'Explore our software solutions or schedule a guided technology consultation.'}
              </h2>
            </RevealText>
            <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-[#57544F]">
              {hp.finalCtaDescription ||
                'Speak directly with the LAX360 engineering and IT consulting team across Salem, Bangalore, and Mumbai.'}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <MagneticWrap>
                <Link
                  to={hp.heroPrimaryCtaUrl || '/products'}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#122E22]"
                >
                  <span>{hp.heroPrimaryCta || 'Explore Solutions'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={0.16}>
                <Link
                  to={hp.heroSecondaryCtaUrl || '/request-demo'}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-6 py-3.5 text-sm font-medium text-[#141413] transition hover:border-[#141413]"
                >
                  <span>{hp.heroSecondaryCta || 'Request a Demo'}</span>
                </Link>
              </MagneticWrap>
            </div>
          </FadeUp>
        </div>
      </section>
    </PageShell>
  );
}
