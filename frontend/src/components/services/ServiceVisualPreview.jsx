export default function ServiceVisualPreview({ serviceId, accent }) {
  const color = accent?.primary || '#7C3AED';

  return (
    <div className="relative h-28 w-full overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3">
      {/* Subtle atmospheric light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl opacity-15"
        style={{ backgroundColor: color }}
      />

      {serviceId === 'software-it-services' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#8A867E]">
            <span>SYS // CORE_ERP</span>
            <span style={{ color }} className="font-semibold">ACTIVE</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['Web App', 'ERP/CRM', 'DevOps'].map((label) => (
              <div
                key={label}
                className="rounded-md border border-[#E5E2DA] bg-white px-2 py-2 text-center shadow-[0_1px_3px_rgba(20,20,19,0.03)]"
              >
                <div
                  className="mx-auto mb-1 h-1.5 w-6 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="font-mono text-[9px] text-[#141413]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {serviceId === 'ai-business-automation' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#8A867E]">
            <span>NODE // n8n + RAG</span>
            <span style={{ color }} className="font-semibold">99.8% SYNC</span>
          </div>
          <div className="flex items-center justify-between gap-2 px-1">
            {['Trigger', 'AI Agent', 'WhatsApp'].map((step, i) => (
              <div key={step} className="flex items-center gap-1.5">
                <div className="rounded-md border border-[#E5E2DA] bg-white px-2 py-1.5 font-mono text-[9px] text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.03)]">
                  {step}
                </div>
                {i < 2 && <span className="h-[1.5px] w-3" style={{ backgroundColor: color }} />}
              </div>
            ))}
          </div>
        </div>
      )}

      {serviceId === 'headless-saas-api' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#8A867E]">
            <span>API // GATEWAY</span>
            <span style={{ color }} className="font-semibold">REST · WEBHOOKS</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded border border-[#E5E2DA] bg-white px-2.5 py-1 font-mono text-[9px] text-[#141413]">
              <span>/v1/auth &amp; billing</span>
              <span className="text-emerald-700 font-medium">200 OK</span>
            </div>
            <div className="flex items-center justify-between rounded border border-[#E5E2DA] bg-white px-2.5 py-1 font-mono text-[9px] text-[#141413]">
              <span>/v1/crm &amp; bookings</span>
              <span className="text-emerald-700 font-medium">200 OK</span>
            </div>
          </div>
        </div>
      )}

      {serviceId === 'mobile-business-apps' && (
        <div className="relative z-10 flex h-full items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] text-[#8A867E]">MOBILE // iOS &amp; ANDROID</div>
            <div className="font-mono text-[9.5px] text-[#141413]">Offline-Resilient Sync</div>
            <div className="h-1 w-20 rounded-full bg-[#E5E2DA] overflow-hidden">
              <div className="h-full w-3/4 rounded-full" style={{ backgroundColor: color }} />
            </div>
          </div>
          <div className="h-20 w-12 shrink-0 rounded-lg border border-[#D6D2C9] bg-white p-1.5 flex flex-col justify-between shadow-sm">
            <div className="mx-auto h-1 w-4 rounded-full bg-[#D6D2C9]" />
            <div className="space-y-1">
              <div className="h-2 rounded bg-[#F2F0EA]" />
              <div className="h-4 rounded" style={{ backgroundColor: `${color}30` }} />
            </div>
          </div>
        </div>
      )}

      {serviceId === 'digital-marketing' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#8A867E]">
            <span>GROWTH // FUNNEL</span>
            <span style={{ color }} className="font-semibold">SEO · ADS · LEADS</span>
          </div>
          <div className="flex items-end gap-2 h-12 pt-1">
            {[35, 52, 48, 72, 65, 92].map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-sm transition-all duration-500"
                style={{
                  height: `${h}%`,
                  backgroundColor: idx === 5 ? color : '#E5E2DA',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {serviceId === 'education-training' && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#8A867E]">
            <span>ACADEMY // COHORTS</span>
            <span style={{ color }} className="font-semibold">CERTIFIED</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-[#E5E2DA] bg-white p-2">
              <div className="font-mono text-[9px] text-[#8A867E]">Tracks</div>
              <div className="mt-0.5 font-mono text-[10px] text-[#141413]">Full-Stack &amp; AI</div>
            </div>
            <div className="rounded-md border border-[#E5E2DA] bg-white p-2">
              <div className="font-mono text-[9px] text-[#8A867E]">Format</div>
              <div className="mt-0.5 font-mono text-[10px] text-[#141413]">Internships &amp; Labs</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
