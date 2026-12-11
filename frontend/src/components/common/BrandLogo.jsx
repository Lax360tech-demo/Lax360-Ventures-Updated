export default function BrandLogo({ showSub = true, className = '', dark = false }) {
  const ink = dark ? 'text-white' : 'text-[#141413]';
  const sub = dark ? 'text-white/60' : 'text-[#57544F]';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
          dark ? 'bg-white p-0.5 shadow-sm' : ''
        }`}
      >
        <img
          src="/lax360-logo.jpg"
          alt="LAX360 Ventures logo"
          className={`h-full w-full object-contain ${dark ? '' : 'mix-blend-multiply'}`}
        />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-sans text-[17px] font-semibold tracking-[-0.03em] ${ink}`}>
          LAX<span className="font-normal">360</span>
        </span>
        {showSub && (
          <span className={`font-mono text-[9.5px] uppercase tracking-[0.22em] mt-1 ${sub}`}>
            Ventures
          </span>
        )}
      </div>
    </div>
  );
}
