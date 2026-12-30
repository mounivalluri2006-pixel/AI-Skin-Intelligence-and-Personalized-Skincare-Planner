import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, KeyRound, User, Lock, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

export const ForgotPasswordPage: React.FC = () => {
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [identifier, setIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devNotice, setDevNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!identifier.trim()) {
      setFormError('Please enter your username or registered email.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; expires_in_minutes: number; dev_reset_token?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: identifier.trim() }),
        }
      );
      if (res.dev_reset_token) {
        setResetToken(res.dev_reset_token);
        setDevNotice(`Development reset token generated (expires in ${res.expires_in_minutes} minutes).`);
      }
      success(res.message);
      setStep('reset');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to start password reset.';
      setFormError(msg);
      error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!resetToken.trim()) {
      setFormError('Please enter your password reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setFormError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('New passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: resetToken.trim(),
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      success(res.message);
      setStep('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not reset password.';
      setFormError(msg);
      error(msg);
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
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal-900">Reset Password</h1>
        <p className="text-xs text-charcoal-700/70 mt-1">
          {step === 'request' && 'Enter your username or email to request a secure reset token.'}
          {step === 'reset' && 'Enter your reset token and choose a new password.'}
          {step === 'done' && 'Your password has been updated securely.'}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card backdrop-blur-md">
          {formError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {formError}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
              <div>
                <label htmlFor="reset-identifier" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Username or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reset-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter username or email"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Requesting Token...' : 'Request Password Reset'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleCompleteReset} className="space-y-4" noValidate>
              {devNotice && (
                <div className="p-3 rounded-xl bg-sage-50 border border-sage-200 text-[11px] text-sage-900">
                  {devNotice}
                </div>
              )}

              <div>
                <label htmlFor="reset-token" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Reset Token
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reset-token"
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Paste reset token"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reset-new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reset-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Updating Password...' : 'Set New Password'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-2xl bg-sage-100 text-sage-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                All previous sessions have been revoked for security. You can now sign in with your new password.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all"
              >
                Return to Sign In
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-cream-200 text-center text-xs text-charcoal-700/70">
            <Link to="/login" className="inline-flex items-center gap-1 font-bold text-sage-700 hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
