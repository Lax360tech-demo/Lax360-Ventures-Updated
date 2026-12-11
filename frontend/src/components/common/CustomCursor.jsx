import { useEffect, useMemo, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Generates a high-resolution 256x256 convex lens displacement map for SVG feDisplacementMap.
 * Smooth radial falloff creates an optical magnifying-glass zoom without blocky artifacts.
 */
function buildLensMapDataUrl(size = 256) {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r2 = dx * dx + dy * dy;

      let r = 128;
      let g = 128;
      if (r2 < 1) {
        const falloff = Math.pow(1 - r2, 1.15);
        r = Math.round(128 - 124 * dx * falloff);
        g = Math.round(128 - 124 * dy * falloff);
      }

      const idx = (y * size + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Subtle Lusion-inspired kinetic cursor follower for fine-pointer (desktop) devices.
 * Renders a crisp magnifying glass lens on interactive elements.
 * Automatically disabled on touch devices and respects reduced-motion preferences.
 */
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [isPointer, setIsPointer] = useState(false);
  const lensMapUrl = useMemo(() => buildLensMapDataUrl(256), []);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target;
      if (!(target instanceof Element)) return;

      const cursorLabelEl = target.closest('[data-cursor]');
      if (cursorLabelEl) {
        setCursorText(cursorLabelEl.getAttribute('data-cursor') || '');
        setIsPointer(true);
        return;
      }

      setCursorText('');
      const interactive = target.closest('a, button, select, input, textarea, [role="button"]');
      setIsPointer(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled || !visible) return null;

  const showLens = isPointer && !cursorText;

  return (
    <>
      {lensMapUrl && (
        <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
          <defs>
            <filter id="cursor-magnifier" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={lensMapUrl} result="lensMap" preserveAspectRatio="none" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="10"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}
      <motion.div
        aria-hidden="true"
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        className="pointer-events-none fixed top-0 left-0 z-[90] hidden md:flex items-center justify-center"
      >
        <motion.div
          animate={{
            width: cursorText ? 76 : showLens ? 44 : 12,
            height: cursorText ? 30 : showLens ? 44 : 12,
            backgroundColor: cursorText
              ? '#1B4332'
              : showLens
                ? 'rgba(255, 255, 255, 0.03)'
                : 'rgba(20, 20, 19, 0.85)',
            borderColor: showLens ? 'rgba(27, 67, 50, 0.55)' : 'transparent',
            boxShadow: showLens
              ? 'inset 2px 3px 6px rgba(255, 255, 255, 0.5), inset -2px -2px 5px rgba(27, 67, 50, 0.14), 0 4px 14px rgba(0, 0, 0, 0.12)'
              : '0 0 0 rgba(0, 0, 0, 0)',
          }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backdropFilter: showLens && lensMapUrl ? 'url(#cursor-magnifier)' : 'none',
            WebkitBackdropFilter: showLens && lensMapUrl ? 'url(#cursor-magnifier)' : 'none',
          }}
          className="flex items-center justify-center rounded-full border-[1.5px]"
        >
          {cursorText && (
            <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-white">
              {cursorText}
            </span>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}
