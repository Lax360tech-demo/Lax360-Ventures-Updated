import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { PageShell } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { POLICY_VERSION, TERMS_VERSION } from '../services/cookieConsentService';

const ABOUT_OPTIONS = [
  {
    value: 'student',
    title: 'Student',
    subtitle: 'In school, college or university',
  },
  {
    value: 'professional',
    title: 'Working professional / Employee',
    subtitle: 'Employed or running a business',
  },
  {
    value: 'other',
    title: 'Other',
    subtitle: 'Anything else: freelancer, job seeker, parent, enthusiast…',
  },
];

const STUDY_YEARS = [
  '1st year',
  '2nd year',
  '3rd year',
  '4th year',
  '5th year',
  'Postgraduate',
  'Other',
];

const INDUSTRY_SUGGESTIONS = [
  'IT & Software',
  'Education & Training',
  'Manufacturing',
  'Healthcare',
  'Banking & Finance',
  'Retail & E-commerce',
  'Real Estate & Construction',
  'Hospitality & Travel',
  'Media & Marketing',
  'Government / Public sector',
  'Startup',
  'Other',
];

const PURPOSE_OPTIONS = [
  'Looking for Software Development Services',
  'Interested in AI Workflow Automations & Integrations',
  'Interested in Digital Marketing Services',
  'Looking for Business Software / SaaS Products',
  'Interested in Courses and Training',
  'Looking for Internship / Career Opportunities',
  'Interested in Business Partnerships / Franchise Opportunities',
  "Exploring LAX360's Products and Services",
  'Other',
];

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name'),
    email: z.string().trim().email('Please enter a valid email address'),
    mobile: z
      .string()
      .trim()
      .regex(/^[+\d\s()-]{8,18}$/, 'Please enter a valid mobile number'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
    category: z.enum(['student', 'professional', 'other'], {
      errorMap: () => ({ message: 'Please select what best describes you' }),
    }),
    // Student fields
    institution: z.string().optional(),
    course: z.string().optional(),
    department: z.string().optional(),
    studyYear: z.string().optional(),
    // Working professional fields
    company: z.string().optional(),
    jobRole: z.string().optional(),
    industry: z.string().optional(),
    experienceYears: z.string().optional(),
    // Other fields
    otherDetails: z.string().max(300, 'Please keep this under 300 characters').optional(),
    // Purpose fields
    purposes: z.array(z.string()).optional(),
    purposeNote: z.string().max(500, 'Please keep this under 500 characters').optional(),
    isUnder18: z.boolean().optional(),
    parentalConsentConfirmed: z.boolean().optional(),
    acceptPrivacyPolicy: z.literal(true, {
      errorMap: () => ({ message: 'You must read and agree to the Privacy Policy to register' }),
    }),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must agree to the Terms & Conditions to register' }),
    }),
    marketingOptIn: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .superRefine((data, ctx) => {
    if (data.isUnder18 && !data.parentalConsentConfirmed) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Verifiable parental or lawful guardian consent is required for users under 18',
        path: ['parentalConsentConfirmed'],
      });
    }
    if (data.category === 'student') {
      if (!data.institution?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your college or institution name',
          path: ['institution'],
        });
      }
      if (!data.course?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your course or degree',
          path: ['course'],
        });
      }
      if (!data.department?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your department or specialization',
          path: ['department'],
        });
      }
      if (!data.studyYear?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select your current year of study',
          path: ['studyYear'],
        });
      }
    }

    if (data.category === 'professional') {
      if (!data.company?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your company or business name',
          path: ['company'],
        });
      }
      if (!data.jobRole?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your current job role or designation',
          path: ['jobRole'],
        });
      }
      if (!data.industry?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please choose or enter your industry',
          path: ['industry'],
        });
      }
      if (data.experienceYears?.trim()) {
        const yrs = Number(data.experienceYears);
        if (Number.isNaN(yrs) || yrs < 0 || yrs > 60) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Enter a value between 0 and 60',
            path: ['experienceYears'],
          });
        }
      }
    }
  });

const inputClass =
  'w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#141413] placeholder:text-[#8A867E] focus:border-[#1B4332] focus:bg-white focus:outline-none';

export default function Register() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const redirectTo = location.state?.from || '/';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      category: 'professional',
      institution: '',
      course: '',
      department: '',
      studyYear: '',
      company: '',
      jobRole: '',
      industry: '',
      experienceYears: '',
      otherDetails: '',
      purposes: [],
      purposeNote: '',
      isUnder18: false,
      parentalConsentConfirmed: false,
      acceptPrivacyPolicy: false,
      acceptTerms: false,
      marketingOptIn: false,
    },
  });

  const selectedCategory = watch('category');
  const selectedPurposes = watch('purposes') || [];
  const isUnder18 = watch('isUnder18');

  const togglePurpose = (purpose) => {
    const exists = selectedPurposes.includes(purpose);
    const next = exists
      ? selectedPurposes.filter((item) => item !== purpose)
      : [...selectedPurposes, purpose];
    setValue('purposes', next, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    if (isSubmitting) return;
    setAuthError('');

    let aboutDetails = {};
    if (data.category === 'student') {
      aboutDetails = {
        institution: data.institution?.trim() || '',
        course: data.course?.trim() || '',
        department: data.department?.trim() || '',
        studyYear: data.studyYear || '',
      };
    } else if (data.category === 'professional') {
      aboutDetails = {
        company: data.company?.trim() || '',
        jobRole: data.jobRole?.trim() || '',
        industry: data.industry?.trim() || '',
        experienceYears: data.experienceYears?.trim() || '',
      };
    } else {
      aboutDetails = {
        otherDetails: data.otherDetails?.trim() || '',
      };
    }

    try {
      await registerAccount({
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
        acceptPrivacyPolicy: data.acceptPrivacyPolicy,
        acceptTerms: data.acceptTerms,
        marketingOptIn: Boolean(data.marketingOptIn),
        isUnder18: Boolean(data.isUnder18),
        parentalConsentConfirmed: Boolean(data.parentalConsentConfirmed),
        policyVersion: POLICY_VERSION,
        termsVersion: TERMS_VERSION,
        profileData: {
          category: data.category,
          aboutDetails,
          purposes: data.purposes || [],
          purposeNote: data.purposeNote?.trim() || '',
        },
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Unable to create account.');
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] py-12 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-10 shadow-sm">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
          <UserPlus className="h-3.5 w-3.5" />
          <span>Create Account</span>
        </div>

        <h1 className="mt-3 font-editorial text-3xl sm:text-4xl text-[#141413]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#57544F]">
          Free, and it takes about two minutes. Fields marked <span className="text-[#141413]">*</span> are required.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-8" noValidate>
          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {authError}
            </div>
          )}

          {/* Section 1: Your account */}
          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2.5 text-base font-medium text-[#141413] pb-2 border-b border-[#E5E2DA] w-full">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF1ED] font-mono text-xs font-semibold text-[#1B4332]">
                1
              </span>
              <span>Your account</span>
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="sm:col-span-2">
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Full name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  {...register('fullName')}
                  placeholder="Your name"
                  className={inputClass}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Email address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  {...register('email')}
                  placeholder="name@example.com"
                  className={inputClass}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-mobile" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Mobile number *
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  {...register('mobile')}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
                {errors.mobile && (
                  <p className="mt-1 text-xs text-red-700">{errors.mobile.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    {...register('password')}
                    placeholder="At least 8 characters"
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A867E] hover:text-[#141413]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#8A867E]">At least 8 characters.</p>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Confirm password *
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                  placeholder="Re-enter your password"
                  className={inputClass}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-700">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
          </fieldset>

          {/* Section 2: About you */}
          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2.5 text-base font-medium text-[#141413] pb-2 border-b border-[#E5E2DA] w-full">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF1ED] font-mono text-xs font-semibold text-[#1B4332]">
                2
              </span>
              <span>About you</span>
            </legend>
            <p className="text-xs text-[#57544F]">
              Which of these describes you? We only ask for details that fit your choice.
            </p>

            <div
              role="radiogroup"
              aria-label="I am"
              aria-required="true"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {ABOUT_OPTIONS.map((opt) => {
                const active = selectedCategory === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`cursor-pointer rounded-xl border p-3.5 transition ${
                      active
                        ? 'border-[#1B4332] bg-[#EAF1ED]/60 ring-1 ring-[#1B4332]/25'
                        : 'border-[#E5E2DA] bg-[#FAF9F6] hover:border-[#D6D2C9]'
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      {...register('category')}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#141413]">{opt.title}</span>
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
                          active ? 'border-[#1B4332] bg-[#1B4332]' : 'border-[#C5C0B6] bg-white'
                        }`}
                      >
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#57544F]">{opt.subtitle}</p>
                  </label>
                );
              })}
            </div>
            {errors.category && (
              <p className="text-xs text-red-700">{errors.category.message}</p>
            )}

            {/* Conditional fields for Student */}
            {selectedCategory === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6]/60 p-4">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-institution" className="block text-xs font-medium text-[#141413] mb-1.5">
                    College / Institution name *
                  </label>
                  <input
                    id="reg-institution"
                    type="text"
                    autoComplete="organization"
                    {...register('institution')}
                    placeholder="Enter your college or institution name"
                    className={inputClass}
                  />
                  {errors.institution && (
                    <p className="mt-1 text-xs text-red-700">{errors.institution.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-course" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Course / Degree *
                  </label>
                  <input
                    id="reg-course"
                    type="text"
                    {...register('course')}
                    placeholder="e.g. B.E., B.Sc., MBA"
                    className={inputClass}
                  />
                  {errors.course && (
                    <p className="mt-1 text-xs text-red-700">{errors.course.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-department" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Department / Specialization *
                  </label>
                  <input
                    id="reg-department"
                    type="text"
                    {...register('department')}
                    placeholder="e.g. Computer Science"
                    className={inputClass}
                  />
                  {errors.department && (
                    <p className="mt-1 text-xs text-red-700">{errors.department.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="reg-study_year" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Current year of study *
                  </label>
                  <select id="reg-study_year" {...register('studyYear')} className={inputClass}>
                    <option value="">Select…</option>
                    {STUDY_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  {errors.studyYear && (
                    <p className="mt-1 text-xs text-red-700">{errors.studyYear.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Conditional fields for Working professional / Employee */}
            {selectedCategory === 'professional' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6]/60 p-4">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-company" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Company name *
                  </label>
                  <input
                    id="reg-company"
                    type="text"
                    autoComplete="organization"
                    {...register('company')}
                    placeholder="Your company or business name"
                    className={inputClass}
                  />
                  {errors.company && (
                    <p className="mt-1 text-xs text-red-700">{errors.company.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-job_role" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Current job role / Designation *
                  </label>
                  <input
                    id="reg-job_role"
                    type="text"
                    autoComplete="organization-title"
                    {...register('jobRole')}
                    placeholder="e.g. Founder, Manager, Developer"
                    className={inputClass}
                  />
                  {errors.jobRole && (
                    <p className="mt-1 text-xs text-red-700">{errors.jobRole.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-industry" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Industry / Business sector *
                  </label>
                  <input
                    id="reg-industry"
                    type="text"
                    list="reg-industries"
                    {...register('industry')}
                    placeholder="Choose or type"
                    className={inputClass}
                  />
                  <datalist id="reg-industries">
                    {INDUSTRY_SUGGESTIONS.map((ind) => (
                      <option key={ind} value={ind} />
                    ))}
                  </datalist>
                  {errors.industry && (
                    <p className="mt-1 text-xs text-red-700">{errors.industry.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="reg-experience_years" className="block text-xs font-medium text-[#141413] mb-1.5">
                    Years of experience (optional)
                  </label>
                  <input
                    id="reg-experience_years"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={60}
                    {...register('experienceYears')}
                    placeholder="e.g. 4"
                    className={inputClass}
                  />
                  {errors.experienceYears && (
                    <p className="mt-1 text-xs text-red-700">{errors.experienceYears.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Conditional field for Other */}
            {selectedCategory === 'other' && (
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6]/60 p-4">
                <label htmlFor="reg-other_details" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Tell us a little about yourself (optional)
                </label>
                <input
                  id="reg-other_details"
                  type="text"
                  maxLength={300}
                  {...register('otherDetails')}
                  placeholder="e.g. Freelance designer, job seeker, business owner"
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] text-[#8A867E]">
                  A line is enough: it helps us give you relevant information.
                </p>
                {errors.otherDetails && (
                  <p className="mt-1 text-xs text-red-700">{errors.otherDetails.message}</p>
                )}
              </div>
            )}
          </fieldset>

          {/* Section 3: Primary purpose */}
          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2.5 text-base font-medium text-[#141413] pb-2 border-b border-[#E5E2DA] w-full">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF1ED] font-mono text-xs font-semibold text-[#1B4332]">
                3
              </span>
              <span>What is your primary purpose for visiting LAX360?</span>
            </legend>
            <p className="text-xs text-[#57544F]">Choose one or more.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PURPOSE_OPTIONS.map((purpose) => {
                const checked = selectedPurposes.includes(purpose);
                return (
                  <button
                    key={purpose}
                    type="button"
                    onClick={() => togglePurpose(purpose)}
                    className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      checked
                        ? 'border-[#1B4332] bg-[#EAF1ED]/60 text-[#141413]'
                        : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#57544F] hover:border-[#D6D2C9]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#1B4332] bg-[#1B4332] text-white'
                          : 'border-[#C5C0B6] bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className="leading-snug">{purpose}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="reg-purpose_note" className="block text-xs font-medium text-[#141413] mb-1.5">
                Anything else you would like us to know? (optional)
              </label>
              <textarea
                id="reg-purpose_note"
                rows={3}
                maxLength={500}
                {...register('purposeNote')}
                placeholder="Share any specific software, timeline, or requirement…"
                className={inputClass}
              />
              {errors.purposeNote && (
                <p className="mt-1 text-xs text-red-700">{errors.purposeNote.message}</p>
              )}
            </div>
          </fieldset>

          {/* Children's Data Protection & DPDP Consent Checkboxes */}
          <div className="space-y-3 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
            {selectedCategory === 'student' && (
              <div className="space-y-2 border-b border-[#E5E2DA] pb-3">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    {...register('isUnder18')}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                  />
                  <span className="text-xs leading-relaxed text-[#141413]">
                    I am under 18 years of age (requires parental / lawful guardian consent under
                    Section 9 of the DPDP Act, 2023).
                  </span>
                </label>

                {isUnder18 && (
                  <div className="pl-6">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none rounded-lg border border-[#1B4332]/25 bg-white p-2.5">
                      <input
                        type="checkbox"
                        {...register('parentalConsentConfirmed')}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                      />
                      <span className="text-xs leading-relaxed text-[#141413]">
                        I confirm that my parent or lawful guardian has reviewed the{' '}
                        <Link to="/privacy-policy" className="font-medium text-[#1B4332] underline">
                          Privacy Policy
                        </Link>{' '}
                        and consents to this registration. No behavioural tracking or targeted
                        advertising will be applied. <span className="text-red-700">*</span>
                      </span>
                    </label>
                    {errors.parentalConsentConfirmed && (
                      <p className="mt-1 text-xs text-red-700">
                        {errors.parentalConsentConfirmed.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register('acceptPrivacyPolicy')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-[#141413]">
                  I have read and agree to the{' '}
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
                <p className="mt-1 pl-6 text-xs text-red-700">
                  {errors.acceptPrivacyPolicy.message}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register('acceptTerms')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-[#141413]">
                  I agree to the{' '}
                  <Link
                    to="/terms"
                    className="font-medium text-[#1B4332] underline underline-offset-2 hover:text-[#122E22]"
                  >
                    Terms &amp; Conditions
                  </Link>
                  . <span className="text-red-700">*</span>
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 pl-6 text-xs text-red-700">{errors.acceptTerms.message}</p>
              )}
            </div>

            <div className="border-t border-[#E5E2DA] pt-2.5">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register('marketingOptIn')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332] cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-[#57544F]">
                  I would like to receive occasional product updates and service communications from
                  LAX360 Ventures (optional).
                </span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] py-3.5 text-sm font-medium text-white transition hover:bg-[#122E22] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create Account &amp; Continue</span>
            )}
          </button>

          <p className="text-center text-[11px] leading-relaxed text-[#57544F]">
            We use these details only to give you relevant information and follow up on your requests.
            You can log in later with just your email and password.
          </p>

          <p className="pt-1 text-center text-xs text-[#57544F]">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-medium text-[#1B4332] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </PageShell>
  );
}
