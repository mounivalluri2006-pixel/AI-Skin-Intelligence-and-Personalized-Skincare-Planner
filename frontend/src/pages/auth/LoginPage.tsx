import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, Lock, User, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getDashboardPathForRole } from '../../utils/roles';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!identifier.trim()) {
      setFormError('Please enter your username or email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedInUser = await login(identifier.trim(), password, rememberMe);
      navigate(getDashboardPathForRole(loggedInUser.role_name), { replace: true });
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-transparent flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-300 to-sage-200 flex items-center justify-center text-charcoal-900 shadow-soft group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-heading font-semibold text-xl tracking-tight text-charcoal-900">
            Skin<span className="text-sage-600 font-normal italic">Intelligence</span>
          </span>
        </Link>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal-900">Sign In</h1>
        <p className="text-xs text-charcoal-700/70 mt-1">
          Access your role-specific dashboard with your username or email and password.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        {searchParams.get('expired') === '1' && (
          <div className="mb-4 p-3 rounded-2xl bg-sage-50 border border-sage-200 text-xs text-sage-900 font-medium text-center">
            Your previous session ended. Please sign in again to continue.
          </div>
        )}

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card backdrop-blur-md">
          <div className="flex items-center gap-2 pb-4 mb-5 border-b border-cream-200 text-[11px] font-semibold text-charcoal-700/70">
            <ShieldCheck className="w-4 h-4 text-sage-600 flex-shrink-0" />
            <span>Secure role-based authentication for User, Consultant, Dermatologist &amp; Admin portals.</span>
          </div>

          {formError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-identifier" className="block text-xs font-semibold text-charcoal-800 mb-1">
                Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                <input
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter username or email"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-charcoal-800 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2.5 p-0.5 text-charcoal-700/50 hover:text-charcoal-900 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-charcoal-700/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-cream-300 text-sage-600 focus:ring-sage-400"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sage-700 font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-cream-200 text-center text-xs text-charcoal-700/70">
            Don't have a profile yet?{' '}
            <Link to="/register" className="font-bold text-sage-700 hover:underline">
              Create an account
            </Link>
          </div>
        </div>

        <div className="mt-6">
          <MedicalDisclaimer compact />
        </div>
      </div>
    </div>
  );
};
