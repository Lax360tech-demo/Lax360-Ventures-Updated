import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';
import { PageShell, RevealText } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { PRODUCTS } from '../data/products';
import { SERVICES_DATA } from '../data/services';
import { mockDemoRequest } from '../services/mockDemoRequest';
import { POLICY_VERSION } from '../services/cookieConsentService';

const demoSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
  mobile: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,18}$/, 'Please enter a valid mobile number'),
  companyName: z.string().trim().min(2, 'Company name is required'),
  selectedProduct: z.string().min(1, 'Please select a product or service'),
  businessType: z.string().min(1, 'Please select your business type'),
  preferredDate: z.string().min(1, 'Please select a preferred demo date'),
  preferredContactMethod: z.string().min(1, 'Please select a contact method'),
  message: z.string().trim().min(5, 'Please share brief requirements or questions'),
  acceptPrivacyPolicy: z.literal(true, {
    errorMap: () => ({
      message: 'Please tick the box to consent to processing your demo request under our Privacy Policy',
    }),
  }),
});

const BUSINESS_TYPES = [
  'Healthcare (Clinic / Hospital / Pharmacy)',
  'Retail & Supermarket',
  'Restaurant, Cafe & Hotel',
  'Education & Training Institute',
  'Manufacturing & Export',
  'IT / SaaS / Technology Services',
  'Other Business',
];

const CONTACT_METHODS = ['Phone Call', 'WhatsApp', 'Email', 'Video Call (Google Meet / Zoom)'];

export default function RequestDemo() {
  const { user, isAuthenticated, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [confirmation, setConfirmation] = useState(null);

  const productParam = searchParams.get('product') || '';
  const matchedProduct = PRODUCTS.find((p) => p.id === productParam);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(demoSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
      companyName: '',
      selectedProduct: matchedProduct ? matchedProduct.name : PRODUCTS[0].name,
      businessType: '',
      preferredDate: '',
      preferredContactMethod: 'Phone Call',
      message: '',
      acceptPrivacyPolicy: false,
    },
  });

  useEffect(() => {
    if (user) {
      setValue('fullName', user.fullName || '');
      setValue('email', user.email || '');
      setValue('mobile', user.mobile || '');
    }
  }, [user, setValue]);

  useEffect(() => {
    if (matchedProduct) {
      setValue('selectedProduct', matchedProduct.name);
    }
  }, [matchedProduct, setValue]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF9F6] text-[#1B4332]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          productName: matchedProduct?.name,
        }}
      />
    );
  }

  const onSubmit = async (data) => {
    const result = await mockDemoRequest.submitDemoRequest(data, user);
    setConfirmation(result);
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <PageShell className="bg-[#FAF9F6] py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1B4332]/20 bg-[#EAF1ED] px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.16em] text-[#1B4332]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Authenticated Demo Request</span>
          </div>
          <RevealText>
            <h1 className="mt-4 font-editorial text-3xl sm:text-5xl font-normal text-[#141413]">
              Request a Software Demonstration
            </h1>
          </RevealText>
          <p className="mt-3 text-sm sm:text-base text-[#57544F]">
            Schedule a private walkthrough of any LAX360 software product tailored to your
            business workflow.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-10 shadow-sm">
          {confirmation ? (
            <div className="py-8 text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF1ED] text-[#1B4332]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="font-editorial text-3xl text-[#141413]">Demo Request Submitted</h2>
              <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#57544F]">
                Your software demonstration request for{' '}
                <span className="font-semibold text-[#141413]">{confirmation.selectedProduct}</span>{' '}
                has been recorded in this frontend prototype.
              </p>

              <div className="mx-auto max-w-md rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8A867E]">Reference ID</span>
                  <span className="font-mono font-medium text-[#141413]">
                    {confirmation.referenceId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A867E]">Preferred Date</span>
                  <span className="text-[#141413]">{confirmation.preferredDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A867E]">Contact Method</span>
                  <span className="text-[#141413]">{confirmation.preferredContactMethod}</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-xs font-medium text-white hover:bg-[#122E22]"
                >
                  <span>Browse More Products</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="rounded-full border border-[#E5E2DA] px-6 py-3 text-xs font-medium text-[#141413] hover:border-[#141413]"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    1. Full Name *
                  </label>
                  <input
                    type="text"
                    {...register('fullName')}
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    2. Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    3. Mobile Number *
                  </label>
                  <input
                    type="tel"
                    {...register('mobile')}
                    placeholder="Enter your mobile number"
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  {errors.mobile && (
                    <p className="mt-1 text-xs text-red-700">{errors.mobile.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    4. Company Name *
                  </label>
                  <input
                    type="text"
                    {...register('companyName')}
                    placeholder="Enter your organization name"
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-xs text-red-700">{errors.companyName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1.5">
                  5. Select Product / Service *
                </label>
                <select
                  {...register('selectedProduct')}
                  className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                >
                  <optgroup label="LAX360 Software Solutions">
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name}>
                        [{p.code}] {p.name} — {p.category}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="LAX360 Services">
                    {SERVICES_DATA.map((s) => (
                      <option key={s.id} value={`Service: ${s.title}`}>
                        Service: {s.title}
                      </option>
                    ))}
                  </optgroup>
                </select>
                {errors.selectedProduct && (
                  <p className="mt-1 text-xs text-red-700">{errors.selectedProduct.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    6. Business Type *
                  </label>
                  <select
                    {...register('businessType')}
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select type...</option>
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                  {errors.businessType && (
                    <p className="mt-1 text-xs text-red-700">{errors.businessType.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    7. Preferred Demo Date *
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    {...register('preferredDate')}
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  {errors.preferredDate && (
                    <p className="mt-1 text-xs text-red-700">{errors.preferredDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    8. Preferred Contact *
                  </label>
                  <select
                    {...register('preferredContactMethod')}
                    className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  >
                    {CONTACT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  {errors.preferredContactMethod && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.preferredContactMethod.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1.5">
                  9. Additional Requirements / Message *
                </label>
                <textarea
                  rows={4}
                  {...register('message')}
                  placeholder="Share team size, branches, integrations, or specific workflows you want to see in the demo..."
                  className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2.5 cursor-pointer select-none rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-3">
                  <input
                    type="checkbox"
                    {...register('acceptPrivacyPolicy')}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                  />
                  <span className="text-xs leading-relaxed text-[#57544F]">
                    I consent to LAX360 Ventures using these details to schedule and deliver my
                    software demonstration in accordance with the{' '}
                    <Link
                      to="/privacy-policy"
                      className="font-medium text-[#1B4332] underline underline-offset-2 hover:text-[#122E22]"
                    >
                      Privacy Policy
                    </Link>{' '}
                    (v{POLICY_VERSION}). <span className="text-red-700">*</span>
                  </span>
                </label>
                {errors.acceptPrivacyPolicy && (
                  <p className="mt-1 text-xs text-red-700">{errors.acceptPrivacyPolicy.message}</p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#1B4332] px-8 py-3.5 text-sm font-medium text-white transition hover:bg-[#122E22] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Demo Request</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}
