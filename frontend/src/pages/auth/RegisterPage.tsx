import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { error } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    age_group: '25-34',
    gender: 'Female',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.full_name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!formData.email.trim()) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (formData.password !== formData.confirm_password) {
      const msg = 'Passwords do not match. Please re-check.';
      setFormError(msg);
      error(msg);
      return;
    }
    if (formData.password.length < 8) {
      const msg = 'Password must be at least 8 characters long.';
      setFormError(msg);
      error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(formData);
      navigate('/onboarding');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Registration failed.');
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
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal-900">Create Your Profile</h1>
        <p className="text-xs text-charcoal-700/70 mt-1">Begin your personalized AI skincare journey.</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card backdrop-blur-md">
          {formError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-fullname" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Display Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="Your name"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-username" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="Optional handle"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-charcoal-800 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-age" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Age Group
                </label>
                <select
                  id="reg-age"
                  value={formData.age_group}
                  onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                >
                  <option value="18-24">18-24</option>
                  <option value="25-34">25-34</option>
                  <option value="35-44">35-44</option>
                  <option value="45-54">45-54</option>
                  <option value="55+">55+</option>
                </select>
              </div>

              <div>
                <label htmlFor="reg-gender" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Gender
                </label>
                <select
                  id="reg-gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Min 8 characters"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="reg-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={formData.confirm_password}
                    onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Continue'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-cream-200 text-center text-xs text-charcoal-700/70">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-sage-700 hover:underline">
              Sign in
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
