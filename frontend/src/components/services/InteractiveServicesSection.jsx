import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { SERVICES_DATA, SERVICE_CATEGORIES } from '../../data/services';
import InteractiveServiceCard from './InteractiveServiceCard';
import ServiceDetailModal from './ServiceDetailModal';
import { EASE_LUSION, MagneticWrap } from '../common/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function InteractiveServicesSection({ isOverview = false, title, description }) {
  const sectionRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All Services');
  const [selectedService, setSelectedService] = useState(null);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All Services') return SERVICES_DATA;
    return SERVICES_DATA.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.gs-service-heading', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 95%',
          once: true,
        },
      });

      gsap.from('.gs-service-card', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '.gs-services-grid',
          start: 'top 95%',
          once: true,
        },
      });

      gsap.to('.gs-orb-parallax', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FAF9F6] py-12 sm:py-16 text-[#141413] border-b border-[#E5E2DA]"
    >
      {/* Subtle light-mode atmospheric accents (soft purple, blue, warm red) */}
      <div
        aria-hidden="true"
        className="gs-orb-parallax pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-purple-500/[0.06] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="gs-orb-parallax pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-500/[0.06] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="gs-orb-parallax pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-red-500/[0.05] blur-[120px]"
      />

      {/* Subtle architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20,20,19,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,19,0.03) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="gs-service-heading inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#1B4332]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332] animate-pulse" />
              {isOverview ? '03 · Capabilities' : 'LAX360 Capabilities'}
            </span>
            <h2 className="gs-service-heading mt-3 font-editorial text-3xl sm:text-5xl font-normal leading-tight text-[#141413]">
              {title ||
                (isOverview
                  ? 'Integrated Technology & Digital Services'
                  : 'Software Development, AI & IT Solutions')}
            </h2>
            <p className="gs-service-heading mt-4 text-sm sm:text-base leading-relaxed text-[#57544F]">
              {description ||
                "Every service is delivered by LAX360's integrated engineering teams across Salem, Bangalore, and Mumbai — spanning custom software development, AI automation, cloud solutions, and IT consulting."}
            </p>
          </div>

          {isOverview && (
            <div className="gs-service-heading shrink-0">
              <MagneticWrap strength={0.15}>
                <Link
                  to="/services"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#D6D2C9] bg-white px-5 py-3 text-xs sm:text-sm font-medium text-[#141413] shadow-sm transition hover:border-[#141413]"
                >
                  <span>View Services</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </MagneticWrap>
            </div>
          )}
        </div>

        {/* Interactive Category Filter Pills */}
        <div
          className="mt-10 flex flex-wrap items-center gap-2.5"
          role="tablist"
          aria-label="Service categories"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'border border-[#E5E2DA] bg-white text-[#57544F] hover:border-[#141413]/30 hover:text-[#141413]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="service-cat-pill"
                    transition={{ duration: 0.35, ease: EASE_LUSION }}
                    className="absolute inset-0 rounded-full bg-[#1B4332]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}

          {activeCategory !== 'All Services' && (
            <button
              type="button"
              onClick={() => setActiveCategory('All Services')}
              className="ml-1 text-xs font-mono text-[#1B4332] hover:underline underline-offset-4"
            >
              Explore All ({SERVICES_DATA.length})
            </button>
          )}
        </div>

        {/* Service Cards Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE_LUSION }}
            className="gs-services-grid mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredServices.map((service, idx) => (
              <InteractiveServiceCard
                key={service.id}
                service={service}
                index={idx}
                onSelect={setSelectedService}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Service Detail Modal */}
      <ServiceDetailModal service={selectedService} onClose={() => setSelectedService(null)} />
    </section>
  );
}
