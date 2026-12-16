import { motion } from 'framer-motion';

const ITEMS = [
  'BUILD. AUTOMATE. GROW.',
  'CUSTOM SOFTWARE DEVELOPMENT',
  'WEB APPLICATION DEVELOPMENT',
  'AI & AUTOMATION SOLUTIONS',
  'CLOUD & TECHNOLOGY SOLUTIONS',
  'DIGITAL TRANSFORMATION & IT CONSULTING',
  'SALEM · BANGALORE · MUMBAI',
];

export default function KineticMarquee() {
  return (
    <div className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#F2F0EA] py-3.5 text-[#141413] select-none">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <div key={idx} className="flex items-center gap-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#57544F]">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
