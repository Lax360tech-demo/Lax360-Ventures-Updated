const CATEGORY_FALLBACK_IMAGE = {
  'Healthcare Management': '/images/software/healthcare-clinical.svg',
  'Retail Management': '/images/software/retail-store.svg',
  'Billing & POS': '/images/software/billing-pos.svg',
  'Inventory Management': '/images/software/inventory-warehouse.svg',
  'Restaurant & Hotel Management': '/images/software/hospitality-hotel.svg',
  'Education Management': '/images/software/education-lms.svg',
  'Business Management': '/images/software/business-crm-erp.svg',
  'Other Business Solutions': '/images/software/automation-api.svg',
};

export default function ProductThumbnail({
  image,
  name,
  code,
  category,
  accentColor = '#1B4332',
  isAuthentic,
  variant = 'card',
}) {
  const resolvedImage =
    image || CATEGORY_FALLBACK_IMAGE[category] || '/images/software/business-crm-erp.svg';
  const heightClass = variant === 'detail' ? 'h-60 sm:h-72' : 'h-40';

  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#F5F3EE]`}
    >
      <img
        src={resolvedImage}
        alt={name ? `${name} software interface preview` : `${category} software interface preview`}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-[#FAF9F6]/90 via-[#FAF9F6]/45 to-transparent p-2.5">
        <span
          className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.08em] text-white shadow-sm"
          style={{ backgroundColor: accentColor }}
        >
          {code}
        </span>
        {isAuthentic && (
          <span className="rounded-full border border-[#1B4332]/20 bg-[#EAF1ED]/95 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1B4332] shadow-sm backdrop-blur-sm">
            Verified Core
          </span>
        )}
      </div>
    </div>
  );
}
