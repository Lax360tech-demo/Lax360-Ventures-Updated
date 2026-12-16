import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Save, Eye, EyeOff, Loader2, RefreshCw, ArrowRight } from 'lucide-react';
import { cmsStore, DEFAULT_HOMEPAGE, useCmsVersion } from '../../services/cmsStore';

export default function AdminHomepage() {
  const { notify, adminEmail } = useOutletContext();
  const cmsVersion = useCmsVersion();
  const [form, setForm] = useState(() => ({ ...DEFAULT_HOMEPAGE, ...cmsStore.getHomepage() }));
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setForm({ ...DEFAULT_HOMEPAGE, ...cmsStore.getHomepage() });
  }, [cmsVersion]);

  const handleRefreshFromServer = async () => {
    setRefreshing(true);
    const ok = await cmsStore.hydrateFromServer({ force: true });
    setRefreshing(false);
    if (ok) {
      setForm({ ...DEFAULT_HOMEPAGE, ...cmsStore.getHomepage() });
      notify('Synced latest Homepage content from database');
    } else {
      notify(cmsStore.getLastSyncError() || 'Failed to sync from server', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await cmsStore.updateHomepage(form, adminEmail);
      notify('Homepage content saved to database');
    } catch (err) {
      notify(err.message || 'Failed to save homepage content', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-[#141413]">Homepage Content</h1>
          <p className="mt-1 text-xs text-[#57544F]">
            Manage the Hero heading, quote, description, CTAs, and section messaging rendered on the public Home page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshFromServer}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
          >
            {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showPreview ? 'Hide Preview' : 'Live Preview'}</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#122E22] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {showPreview && (
        <div className="rounded-2xl border-2 border-[#1B4332]/30 bg-[#FAF9F6] p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#1B4332]">
              Live Preview (Before Saving)
            </span>
            <span className="text-[11px] text-[#57544F]">Matches public Home page layout</span>
          </div>

          <div className="space-y-4">
            {form.heroBadge && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#57544F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
                {form.heroBadge}
              </span>
            )}
            <h2 className="font-editorial text-3xl text-[#141413] leading-tight">
              {form.heroHeading}
            </h2>
            {form.heroQuote && (
              <blockquote className="border-l-2 border-[#1B4332] pl-4 italic text-sm text-[#1B4332]">
                &ldquo;{form.heroQuote}&rdquo;
              </blockquote>
            )}
            <p className="text-sm text-[#57544F] max-w-2xl">{form.heroSubtitle}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-5 py-2 text-xs font-medium text-white">
                {form.heroPrimaryCta} <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center rounded-full border border-[#D6D2C9] bg-white px-5 py-2 text-xs font-medium text-[#141413]">
                {form.heroSecondaryCta}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[#E5E2DA] pt-4 text-xs">
            <div className="rounded-xl bg-white p-4 border border-[#E5E2DA]">
              <div className="font-mono text-[10px] uppercase text-[#1B4332]">Live Web Section</div>
              <div className="mt-1 font-editorial text-lg text-[#141413]">{form.liveWebTitle}</div>
              <p className="mt-1 text-[#57544F]">{form.liveWebDescription}</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-[#E5E2DA]">
              <div className="font-mono text-[10px] uppercase text-[#1B4332]">Secondary / About Section</div>
              <div className="mt-1 font-editorial text-lg text-[#141413]">{form.aboutHeading}</div>
              <p className="mt-1 text-[#57544F] line-clamp-3">{form.aboutBody}</p>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section Fields */}
      <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 space-y-4 text-xs">
        <h2 className="font-editorial text-xl text-[#141413] border-b border-[#F0EDE6] pb-2">
          1. Main Hero &amp; Quotes
        </h2>
        <div>
          <label className="block font-medium mb-1">Hero Badge</label>
          <input
            value={form.heroBadge}
            onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Main Hero Heading *</label>
          <input
            required
            value={form.heroHeading}
            onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Main Hero Quote</label>
          <input
            value={form.heroQuote}
            onChange={(e) => setForm({ ...form, heroQuote: e.target.value })}
            placeholder="e.g. Build. Automate. Grow. — Engineered for measurable digital transformation."
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Main Hero Description *</label>
          <textarea
            required
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Primary CTA Button Text *</label>
            <input
              required
              value={form.heroPrimaryCta}
              onChange={(e) => setForm({ ...form, heroPrimaryCta: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Primary CTA Button URL</label>
            <input
              value={form.heroPrimaryCtaUrl}
              onChange={(e) => setForm({ ...form, heroPrimaryCtaUrl: e.target.value })}
              placeholder="/products"
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5 font-mono"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Secondary CTA Button Text *</label>
            <input
              required
              value={form.heroSecondaryCta}
              onChange={(e) => setForm({ ...form, heroSecondaryCta: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Secondary CTA Button URL</label>
            <input
              value={form.heroSecondaryCtaUrl}
              onChange={(e) => setForm({ ...form, heroSecondaryCtaUrl: e.target.value })}
              placeholder="/request-demo"
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Secondary / About Section Fields */}
      <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 space-y-4 text-xs">
        <h2 className="font-editorial text-xl text-[#141413] border-b border-[#F0EDE6] pb-2">
          2. Secondary Heading &amp; Company Overview
        </h2>
        <div>
          <label className="block font-medium mb-1">Secondary Heading *</label>
          <input
            required
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Secondary Description *</label>
          <textarea
            required
            rows={3}
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
      </div>

      {/* Additional Home Page Sections */}
      <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 space-y-4 text-xs">
        <h2 className="font-editorial text-xl text-[#141413] border-b border-[#F0EDE6] pb-2">
          3. Additional Home Page Section Titles &amp; Descriptions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Live Web Section Title</label>
            <input
              value={form.liveWebTitle}
              onChange={(e) => setForm({ ...form, liveWebTitle: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Services Section Title</label>
            <input
              value={form.servicesTitle}
              onChange={(e) => setForm({ ...form, servicesTitle: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Live Web Section Description</label>
            <textarea
              rows={2}
              value={form.liveWebDescription}
              onChange={(e) => setForm({ ...form, liveWebDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Services Section Description</label>
            <textarea
              rows={2}
              value={form.servicesDescription}
              onChange={(e) => setForm({ ...form, servicesDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
        </div>
        <div>
          <label className="block font-medium mb-1">Final CTA Eyebrow Badge</label>
          <input
            value={form.finalCtaBadge}
            onChange={(e) => setForm({ ...form, finalCtaBadge: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Final CTA Section Title</label>
          <input
            value={form.finalCtaTitle}
            onChange={(e) => setForm({ ...form, finalCtaTitle: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Final CTA Section Description</label>
          <textarea
            rows={2}
            value={form.finalCtaDescription}
            onChange={(e) => setForm({ ...form, finalCtaDescription: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
      </div>
    </form>
  );
}
