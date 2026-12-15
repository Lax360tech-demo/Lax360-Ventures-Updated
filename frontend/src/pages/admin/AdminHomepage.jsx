import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Save } from 'lucide-react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

export default function AdminHomepage() {
  const { notify, adminEmail } = useOutletContext();
  const cmsVersion = useCmsVersion();
  const [form, setForm] = useState(() => cmsStore.getHomepage());

  useEffect(() => {
    setForm(cmsStore.getHomepage());
  }, [cmsVersion]);

  const handleSave = (e) => {
    e.preventDefault();
    cmsStore.updateHomepage(form, adminEmail);
    notify('Homepage content updated');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-editorial text-3xl text-[#141413]">Homepage Content</h1>
          <p className="mt-1 text-xs text-[#57544F]">
            Edit the Hero headline, subtitle, CTAs, and About section shown on the Home page.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#122E22]"
        >
          <Save className="h-4 w-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 space-y-4 text-xs">
        <div>
          <label className="block font-medium mb-1">Hero Badge</label>
          <input
            value={form.heroBadge}
            onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Hero Headline</label>
          <input
            value={form.heroHeading}
            onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Hero Subtitle</label>
          <textarea
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Primary CTA</label>
            <input
              value={form.heroPrimaryCta}
              onChange={(e) => setForm({ ...form, heroPrimaryCta: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Secondary CTA</label>
            <input
              value={form.heroSecondaryCta}
              onChange={(e) => setForm({ ...form, heroSecondaryCta: e.target.value })}
              className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
            />
          </div>
        </div>
        <div>
          <label className="block font-medium mb-1">About Heading</label>
          <input
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
        <div>
          <label className="block font-medium mb-1">About Body</label>
          <textarea
            rows={3}
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
            className="w-full rounded-xl border border-[#D6D2C9] px-4 py-2.5"
          />
        </div>
      </div>
    </form>
  );
}
