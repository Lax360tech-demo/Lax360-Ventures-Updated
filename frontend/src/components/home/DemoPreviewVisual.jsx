export default function DemoPreviewVisual({ type, accentColor = '#1B4332' }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#F5F3EE] p-3.5 transition-transform duration-500 group-hover:scale-[1.015]">
      <div className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#F0EDE6] px-3 py-2 bg-[#FAF9F6]">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D6D2C9]" />
            <span className="h-2 w-2 rounded-full bg-[#D6D2C9]" />
            <span className="h-2 w-2 rounded-full bg-[#D6D2C9]" />
          </div>
          <div className="h-2 w-24 rounded-full bg-[#ECE9E1]" />
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
        </div>

        {type === 'corporate' && (
          <div className="flex-1 p-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-2 w-16 rounded-full" style={{ backgroundColor: accentColor, opacity: 0.35 }} />
              <div className="h-3.5 w-3/4 rounded bg-[#141413]/85" />
              <div className="h-2 w-1/2 rounded bg-[#57544F]/30" />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 rounded-md border border-[#ECE9E1] bg-[#FAF9F6] p-2">
                  <div className="h-1.5 w-8 rounded mb-1.5" style={{ backgroundColor: accentColor, opacity: 0.45 }} />
                  <div className="h-1.5 w-full rounded bg-[#D6D2C9]" />
                </div>
              ))}
            </div>
          </div>
        )}

        {type === 'industrial' && (
          <div className="flex-1 p-4 grid grid-cols-12 gap-3">
            <div className="col-span-4 rounded-md border border-[#ECE9E1] bg-[#FAF9F6] p-2.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="h-2 w-10 rounded" style={{ backgroundColor: accentColor, opacity: 0.45 }} />
                <div className="h-2 w-full rounded bg-[#D6D2C9]" />
                <div className="h-2 w-4/5 rounded bg-[#D6D2C9]" />
              </div>
              <div className="h-4 w-full rounded" style={{ backgroundColor: accentColor, opacity: 0.7 }} />
            </div>
            <div className="col-span-8 flex flex-col justify-between space-y-2">
              <div className="h-14 rounded-md border border-[#ECE9E1] bg-[#FAF9F6] p-2.5 flex items-center justify-between">
                <div className="space-y-1.5 w-2/3">
                  <div className="h-2.5 w-3/4 rounded bg-[#141413]/75" />
                  <div className="h-2 w-1/2 rounded bg-[#8A867E]/40" />
                </div>
                <div className="h-7 w-7 rounded" style={{ backgroundColor: `${accentColor}22` }} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-9 rounded-md border border-[#ECE9E1] bg-white" />
                <div className="h-9 rounded-md border border-[#ECE9E1] bg-white" />
              </div>
            </div>
          </div>
        )}

        {type === 'portal' && (
          <div className="flex-1 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="h-3 w-1/3 rounded bg-[#141413]/80" />
              <div className="h-4 w-14 rounded-full" style={{ backgroundColor: accentColor, opacity: 0.25 }} />
            </div>
            <div className="space-y-2 my-2">
              <div className="flex items-center gap-2 rounded-md border border-[#ECE9E1] bg-[#FAF9F6] px-2.5 py-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
                <div className="h-2 w-1/2 rounded bg-[#57544F]/40" />
                <div className="ml-auto h-2 w-10 rounded bg-[#1B4332]/25" />
              </div>
              <div className="flex items-center gap-2 rounded-md border border-[#ECE9E1] bg-[#FAF9F6] px-2.5 py-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <div className="h-2 w-2/3 rounded bg-[#57544F]/40" />
                <div className="ml-auto h-2 w-8 rounded bg-blue-500/25" />
              </div>
            </div>
            <div className="h-2 w-1/4 rounded bg-[#D6D2C9]" />
          </div>
        )}
      </div>
    </div>
  );
}
