import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Lock, X } from 'lucide-react';
import ServiceVisualPreview from './ServiceVisualPreview';
import { EASE_LUSION } from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

export default function ServiceDetailModal({ service, onClose }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {service && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE_LUSION }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-8 text-[#141413] shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-0 h-48 w-48 rounded-full blur-3xl opacity-15"
              style={{ backgroundColor: service.accent?.primary || '#7C3AED' }}
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close service details"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E2DA] bg-[#FAF9F6] text-[#57544F] transition hover:border-[#141413]/30 hover:bg-white hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
                style={{ color: service.accent?.primary || '#1B4332' }}
              >
                {service.category} · {service.shortTag}
              </span>

              <h3 className="mt-2 font-editorial text-3xl font-normal text-[#141413]">
                {service.title}
              </h3>

              <p className="mt-3.5 text-sm leading-relaxed text-[#57544F]">
                {service.description}
              </p>

              <div className="mt-5">
                <ServiceVisualPreview serviceId={service.id} accent={service.accent} />
              </div>

              <div className="mt-6 border-t border-[#E5E2DA] pt-5">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A867E]">
                  Key Capabilities &amp; Deliverables
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {service.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-[#141413]">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: service.accent?.primary || '#1B4332' }}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E2DA] pt-5">
                <Link
                  to="/request-demo"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] transition"
                >
                  {!isAuthenticated && <Lock className="h-3.5 w-3.5 opacity-75" />}
                  <span>Request Software Demo</span>
                </Link>

                <Link
                  to={`/contact?subject=${encodeURIComponent(`Service Enquiry: ${service.title}`)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#122E22] transition"
                >
                  <span>Request Enquiry</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
