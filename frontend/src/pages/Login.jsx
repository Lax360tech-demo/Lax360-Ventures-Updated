import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Lock, Shield } from 'lucide-react';
import { PageShell } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { POLICY_VERSION } from '../services/cookieConsentService';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login({ defaultPortal = 'customer' }) {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;
  const pendingProductName = location.state?.productName;

  const [portal] = useState(
    defaultPortal === 'admin' || redirectTo?.startsWith('/admin') ? 'admin' : 'customer'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const isAdminPortal = portal === 'admin';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    if (isSubmitting) return;
    setAuthError('');
    try {
      const user = await login(data);
      const isUserAdmin = user?.role === 'admin' || user?.role === 'super_admin';
      if (isAdminPortal && !isUserAdmin) {
        await logout();
        setAuthError('Access denied. Please sign in with an administrator account.');
        return;
      }
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else if (isUserAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setAuthError(err.message || 'Unable to sign in.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim() || forgotLoading) return;
    setForgotLoading(true);
    setForgotMessage('');
    setAuthError('');
    try {
      const res = await authService.requestPasswordReset(forgotEmail);
      setForgotMessage(res.message);
    } catch (err) {
      setAuthError(err.message || 'Unable to process password reset.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] py-16 sm:py-24 px-5">
      <div className="mx-auto max-w-md rounded-2xl border border-[#E5E2DA] bg-white p-7 sm:p-9 shadow-sm">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
          {isAdminPortal ? <Shield className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          <span>{isAdminPortal ? 'Admin Portal' : 'Customer Portal'}</span>
        </div>

        <h1 className="mt-3 font-editorial text-3xl text-[#141413]">
          {forgotMode
            ? 'Reset Password'
            : isAdminPortal
              ? 'Administrator Sign In'
              : 'Welcome back'}
        </h1>
        {!forgotMode && !isAdminPortal && (
          <p className="mt-1.5 text-sm text-[#57544F]">Log in to your LAX360 account.</p>
        )}

        {pendingProductName && !forgotMode && !isAdminPortal && (
          <div className="mt-4 rounded-xl border border-[#1B4332]/20 bg-[#EAF1ED] px-4 py-3 text-xs text-[#1B4332]">
            Sign in to continue your software demo request for{' '}
            <span className="font-semibold">{pendingProductName}</span>.
          </div>
        )}

        {forgotMode ? (
          <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#141413] mb-1.5">
                Registered Email Address
              </label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
              />
            </div>

            {forgotMessage && (
              <p className="rounded-xl bg-[#EAF1ED] p-3 text-xs text-[#1B4332]">{forgotMessage}</p>
            )}

            <button
              type="submit"
              disabled={forgotLoading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] py-3 text-sm font-medium text-white hover:bg-[#122E22] disabled:opacity-60"
            >
              {forgotLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Send Reset Instructions</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setForgotMessage('');
              }}
              className="block w-full text-center text-xs font-medium text-[#57544F] hover:text-[#141413]"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#141413] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#141413] focus:border-[#1B4332] focus:bg-white focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#141413]">Password *</label>
                <button
                  type="button"
                  onClick={() => setForgotMode(true)}
                  className="text-xs text-[#1B4332] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 pr-10 text-sm text-[#141413] focus:border-[#1B4332] focus:bg-white focus:outline-none"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] py-3 text-sm font-medium text-white transition hover:bg-[#122E22] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>{isAdminPortal ? 'Sign In to Admin Panel' : 'Sign In'}</span>
              )}
            </button>

            <p className="pt-1 text-center text-[11px] leading-relaxed text-[#8A867E]">
              Protected by session security. Review our{' '}
              <Link to="/privacy-policy" className="font-medium text-[#1B4332] hover:underline">
                Privacy Policy (v{POLICY_VERSION})
              </Link>{' '}
              and{' '}
              <Link to="/cookie-policy" className="font-medium text-[#1B4332] hover:underline">
                Cookie Policy
              </Link>
              .
            </p>

            {!isAdminPortal && (
              <p className="pt-3 text-center text-xs text-[#57544F]">
                New to LAX360 Ventures?{' '}
                <Link
                  to="/register"
                  state={location.state}
                  className="font-medium text-[#1B4332] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            )}
          </form>
        )}
      </div>
    </PageShell>
  );
}
