import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Cpu, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { EASE_LUSION } from '../common/MotionPrimitives';

/**
 * Creative scroll-parallax & floating architectural ecosystem visual for the Hero
 */
export default function HeroVisual() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const ySlow = useTransform(scrollYProgress, [0, 1], [16, -28]);
  const yFast = useTransform(scrollYProgress, [0, 1], [-12, 34]);

  return (
    <div ref={containerRef} className="relative hidden lg:block h-[430px] w-full select-none">
      {/* Subtle architectural orbital ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute right-8 top-8 h-[340px] w-[340px] rounded-full border border-dashed border-[#D6D2C9]"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
        className="absolute right-20 top-20 h-[244px] w-[244px] rounded-full border border-[#E5E2DA]"
      />

      {/* Primary Center Card */}
      <motion.div
        style={{ y: ySlow }}
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.25, ease: EASE_LUSION }}
        className="absolute right-12 top-14 w-[310px] rounded-2xl border border-[#E5E2DA] bg-white/95 p-5 shadow-[0_20px_50px_rgba(20,20,19,0.07)] backdrop-blur-md"
      >
        <div className="flex items-center justify-between border-b border-[#F2F0EA] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#1B4332]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#57544F]">
              LAX360 Core Stack
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#1B4332] bg-[#EAF1ED] px-2 py-0.5 rounded-full">
            v2026
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {[
            { icon: Layers, label: 'Custom Software Solutions', sub: 'Healthcare · Retail · ERP' },
            { icon: Workflow, label: 'AI & n8n Automation', sub: 'Webhooks · WhatsApp · RAG' },
            { icon: Cpu, label: 'Cloud & API Hub', sub: 'Auth · Billing · CRM' },
          ].map((row, idx) => {
            const Icon = row.icon;
            return (
              <motion.div
                key={row.label}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45 + idx * 0.1, duration: 0.5, ease: EASE_LUSION }}
                className="flex items-center gap-3 rounded-xl border border-[#F0EDE6] bg-[#FAF9F6] p-2.5"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E5E2DA] text-[#1B4332]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#141413] truncate">{row.label}</div>
                  <div className="text-[10.5px] text-[#8A867E] truncate">{row.sub}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Floating Secondary Badge Top-Left */}
      <motion.div
        style={{ y: yFast }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-0 top-6 rounded-xl border border-[#E5E2DA] bg-white px-4 py-3 shadow-lg"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8A867E]">
          Live Web Showcases
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
          <span className="font-editorial text-lg text-[#141413]">3 Public Demos</span>
        </div>
      </motion.div>

      {/* Floating Secondary Badge Bottom-Left */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="absolute left-6 bottom-6 flex items-center gap-2.5 rounded-full border border-[#E5E2DA] bg-[#141413] px-4 py-2.5 text-white shadow-xl"
      >
        <ShieldCheck className="h-4 w-4 text-[#6EE7B7]" />
        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em]">
          Guided Software Demos
        </span>
      </motion.div>
    </div>
  );
}
