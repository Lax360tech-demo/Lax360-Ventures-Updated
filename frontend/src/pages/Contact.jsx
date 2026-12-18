import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Phone, Send, Loader2 } from 'lucide-react';
import { PageShell, RevealText, FadeUp } from '../components/common/MotionPrimitives';
import { COMPANY_INFO } from '../data/company';
import { mockDemoRequest } from '../services/mockDemoRequest';
import { POLICY_VERSION } from '../services/cookieConsentService';

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,18}$/, 'Please enter a valid phone number'),
  companyName: z.string().trim().min(2, 'Please enter your company or organization name'),
  subject: z.string().trim().min(3, 'Please enter a subject'),
  message: z.string().trim().min(10, 'Please share at least 10 characters about your enquiry'),
  acceptPrivacyPolicy: z.literal(true, {
    errorMap: () => ({
      message: 'Please tick the box to consent to processing your enquiry under our Privacy Policy',
    }),
  }),
});

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [submittedResult, setSubmittedResult] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      companyName: '',
      subject: searchParams.get('subject') || '',
      message: '',
      acceptPrivacyPolicy: false,
    },
  });

  useEffect(() => {
    const subj = searchParams.get('subject');
    if (subj) setValue('subject', subj);
  }, [searchParams, setValue]);

  const onSubmit = async (data) => {
    const res = await mockDemoRequest.submitContactEnquiry({
      ...data,
      consentAccepted: true,
      policyVersion: POLICY_VERSION,
    });
    setSubmittedResult(res);
    reset();
  };

  return (
    <PageShell>
      <section className="border-b border-[#E5E2DA] bg-[#FAF9F6] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1B4332]">
                Get in Touch
              </span>
              <RevealText>
                <h1 className="mt-2.5 font-editorial text-4xl sm:text-5xl font-normal text-[#141413]">
                  Contact LAX360 Ventures
                </h1>
              </RevealText>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#57544F] leading-relaxed">
                Reach out to discuss custom software engineering, AI automation, digital marketing, or
                general enquiries across our Salem, Bangalore, and Mumbai offices.
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-[#E5E2DA] bg-white px-5 py-3 shadow-[0_1px_4px_rgba(20,20,19,0.03)]">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1B4332]">
                Branches
              </div>
              <div className="mt-1 text-sm font-medium text-[#141413]">
                Salem · Bangalore · Mumbai
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <FadeUp className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-editorial text-2xl text-[#141413]">Verified Contact Details</h2>
                <p className="mt-2 text-sm text-[#57544F]">
                  Direct channels for {COMPANY_INFO.legalName}.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-6">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-[#1B4332] shrink-0" />
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A867E]">
                      Official Email
                    </div>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="mt-1 block text-sm font-medium text-[#141413] hover:text-[#1B4332]"
                    >
                      {COMPANY_INFO.email}
                    </a>
                    <span className="text-xs text-[#57544F]">{COMPANY_INFO.secondaryEmail}</span>
                  </div>
                </div>

                <div className="border-t border-[#E5E2DA] pt-4 flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-[#1B4332] shrink-0" />
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A867E]">
                      Phone Support
                    </div>
                    <div className="mt-1 space-y-1 text-sm text-[#141413] tabular-nums">
                      <div>+91 95666 79928 (Salem &amp; Bangalore)</div>
                      <div>+91 86676 30258 (Salem)</div>
                      <div>+91 95666 05272 (Mumbai)</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A867E]">
                  Branch Offices
                </h3>
                {COMPANY_INFO.offices.map((office) => (
                  <div
                    key={office.city}
                    className="rounded-xl border border-[#E5E2DA] bg-white p-5"
                  >
                    <div className="flex items-center gap-2 font-medium text-sm text-[#141413]">
                      <MapPin className="h-4 w-4 text-[#1B4332]" />
                      <span>
                        {office.city}
                        {office.label && (
                          <>
                            {' — '}
                            <span className="font-normal text-[#57544F]">{office.label}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-2 pl-6 text-xs leading-relaxed text-[#57544F]">
                      {office.address}
                    </p>
                  </div>
                ))}
              </div>
            </FadeUp>

            <FadeUp delay={0.1} className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-6 sm:p-10">
                {submittedResult ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF1ED] text-[#1B4332]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h3 className="font-editorial text-3xl text-[#141413]">Enquiry Recorded</h3>
                    <p className="mx-auto max-w-md text-sm text-[#57544F]">
                      Thank you for reaching out to LAX360 Ventures. Reference:{' '}
                      <span className="font-mono font-medium text-[#141413]">
                        {submittedResult.referenceId}
                      </span>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="mt-4 inline-flex items-center rounded-full border border-[#141413] px-5 py-2.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                    <div>
                      <h2 className="font-editorial text-2xl text-[#141413]">Send an Enquiry</h2>
                      <p className="mt-1 text-xs text-[#57544F]">
                        Frontend prototype submission — ready for backend email dispatch integration.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#141413] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          {...register('fullName')}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#141413] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          {...register('email')}
                          placeholder="Enter your email address"
                          className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#141413] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          {...register('phone')}
                          placeholder="Enter your phone number"
                          className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#141413] mb-1.5">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          {...register('companyName')}
                          placeholder="Enter your organization or business name"
                          className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
                        />
                        {errors.companyName && (
                          <p className="mt-1 text-xs text-red-700">{errors.companyName.message}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1.5">
                        Subject *
                      </label>
                      <input
                        type="text"
                        {...register('subject')}
                        placeholder="Enter the subject of your enquiry"
                        className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
                      />
                      {errors.subject && (
                        <p className="mt-1 text-xs text-red-700">{errors.subject.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1.5">
                        Message *
                      </label>
                      <textarea
                        rows={4}
                        {...register('message')}
                        placeholder="Tell us about your project, timeline, or enquiry..."
                        className="w-full rounded-xl border border-[#D6D2C9] bg-white px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:outline-none"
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
                          I consent to LAX360 Ventures processing my contact details to respond to
                          this enquiry in accordance with the{' '}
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
                        <p className="mt-1 text-xs text-red-700">
                          {errors.acceptPrivacyPolicy.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#1B4332] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#122E22] disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Submit Enquiry</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </FadeUp>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
