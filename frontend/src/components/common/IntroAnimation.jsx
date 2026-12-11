import { useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * Dedicated 4.0-Second LAX360 Brand Intro Animation
 * ---------------------------------------------------------------------------
 * 0–1s: White background appears with a subtle light sweep.
 * 1–2s: LAX360 logo reveals smoothly.
 * 2–3s: BUILD. AUTOMATE. GROW. tagline appears.
 * 3–4s: Smooth transition into the homepage.
 *
 * Triggered once per full page load / browser refresh; never replays on
 * internal React Router navigation.
 */
export default function IntroAnimation({ onComplete }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      onComplete();
    }, 4000);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete]);

  return (
    <motion.div
      aria-label="LAX360 Ventures Intro"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 1, 0] }}
      transition={{
        duration: 4,
        times: [0, 0.74, 0.78, 1],
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white overflow-hidden"
    >
      {/* 0–1s: Subtle light sweep across pure white background */}
      <motion.div
        initial={{ x: '-120%', opacity: 0 }}
        animate={{ x: '130%', opacity: [0, 0.65, 0.35, 0] }}
        transition={{ duration: 1.15, times: [0, 0.35, 0.7, 1], ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 w-[45%] -skew-x-12 bg-gradient-to-r from-transparent via-[#E9F0EC]/70 to-transparent"
      />

      {/* Subtle architectural hairline frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.96, 1, 1, 1.02] }}
        transition={{ duration: 4, times: [0, 0.25, 0.75, 1], ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-6 sm:inset-10 border border-[#E5E2DA]/60 rounded-2xl"
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* 1–2s: LAX360 logo reveals smoothly */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.0, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <div className="flex items-center gap-3.5 sm:gap-4">
            <motion.img
              src="/lax360-logo.jpg"
              alt="LAX360 Ventures logo"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-12 w-12 sm:h-14 sm:w-14 object-contain mix-blend-multiply"
            />
            <div className="text-left">
              <div className="font-sans text-3xl sm:text-4xl font-semibold tracking-[-0.04em] text-[#141413]">
                LAX<span className="font-light">360</span>
              </div>
              <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#57544F] mt-0.5">
                Ventures
              </div>
            </div>
          </div>
        </motion.div>

        {/* Subtle divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.85, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 mb-5 h-px w-24 origin-center bg-[#E5E2DA]"
        />

        {/* 2–3s: BUILD. AUTOMATE. GROW. tagline appears */}
        <div className="overflow-hidden">
          <motion.p
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 2.0, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-xs sm:text-sm uppercase tracking-[0.32em] text-[#1B4332] font-medium"
          >
            BUILD. AUTOMATE. GROW.
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}
