export default function ProductThumbnail({ code, category, accentColor = '#1B4332', isAuthentic }) {
  return (
    <div className="relative h-28 w-full overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#F5F3EE] p-2">
      <div className="flex h-full flex-col justify-between rounded-lg border border-[#E5E2DA] bg-white p-2.5 shadow-[0_1px_4px_rgba(20,20,19,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.08em] text-white"
            style={{ backgroundColor: accentColor }}
          >
            {code}
          </span>
          {isAuthentic && (
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#1B4332] bg-[#EAF1ED] px-2 py-0.5 rounded-full">
              Verified Core
            </span>
          )}
        </div>

        {/* Minimal light architectural wireframe bars */}
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-sm shrink-0" style={{ backgroundColor: accentColor, opacity: 0.8 }} />
          <div className="h-1.5 w-2/3 rounded bg-[#141413]/15" />
        </div>

        <div className="flex items-center justify-between border-t border-[#F2F0EA] pt-1.5">
          <span className="truncate font-mono text-[9.5px] text-[#8A867E]">{category}</span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor, opacity: 0.6 }} />
        </div>
      </div>
    </div>
  );
}
