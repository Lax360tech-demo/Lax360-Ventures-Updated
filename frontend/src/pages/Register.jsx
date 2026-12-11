import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, UserPlus, Info } from 'lucide-react';
import { PageShell } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name'),
    email: z.string().trim().email('Please enter a valid email address'),
    mobile: z
      .string()
      .trim()
      .regex(/^[+\d\s()-]{8,18}$/, 'Please enter a valid mobile number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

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
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    if (isSubmitting) return;
    setAuthError('');
    try {
      await registerAccount(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Unable to create account.');
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] py-16 sm:py-24 px-5">
      <div className="mx-auto max-w-md rounded-2xl border border-[#E5E2DA] bg-white p-7 sm:p-9 shadow-sm">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
          <UserPlus className="h-3.5 w-3.5" />
          <span>Create Account</span>
        </div>

        <h1 className="mt-3 font-editorial text-3xl text-[#141413]">
          Register for LAX360 Ventures
        </h1>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#57544F]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
          <span>
            Accounts created here are securely verified and stored on the LAX360 backend server.
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1.5">Full Name *</label>
            <input
              type="text"
              {...register('fullName')}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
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
              className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1.5">
              Mobile Number *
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
            <label className="block text-xs font-medium text-[#141413] mb-1.5">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="Enter password (min. 6 characters)"
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 pr-10 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A867E] hover:text-[#141413]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1.5">
              Confirm Password *
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('confirmPassword')}
              placeholder="Confirm your password"
              className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-700">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] py-3 text-sm font-medium text-white transition hover:bg-[#122E22] disabled:opacity-60"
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

          <p className="pt-3 text-center text-xs text-[#57544F]">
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
