import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Trash2, Smartphone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { apiRequest } from '../../services/api';
import { getRoleLabel } from '../../utils/roles';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ProfileSettingsPage: React.FC = () => {
  const { user, logout, updateUserContext } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingInfo, setIsUpdatingInfo] = useState(false);
  const [isUpdatingPwd, setIsUpdatingPwd] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (user?.full_name) {
      setFullName(user.full_name);
    }
  }, [user?.full_name]);

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      error('Display name must be at least 2 characters long.');
      return;
    }
    setIsUpdatingInfo(true);
    try {
      const res = await apiRequest<{ message: string; user: { full_name: string } }>('/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim() }),
      });
      updateUserContext({ full_name: res.user.full_name });
      success(res.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not update personal details.');
    } finally {
      setIsUpdatingInfo(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      error('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('New passwords do not match.');
      return;
    }
    setIsUpdatingPwd(true);
    try {
      const res = await apiRequest<{ message: string }>('/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      success(res.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setIsUpdatingPwd(false);
    }
  };

  const handleConfirmLogoutSignout = async () => {
    setShowDeleteConfirm(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Account Governance
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Settings &amp; Privacy Controls
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Manage your personal credentials, communication preferences, and data privacy rights.
          </p>
        </div>

        <Link
          to="/profile"
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-200 to-cream-200 hover:from-rose-300 hover:to-cream-300 text-charcoal-900 text-xs font-bold shadow-soft border border-cream-300 transition-all hover-lift self-start sm:self-auto"
        >
          <Smartphone className="w-4 h-4 text-rose-600" />
          <span>View Profile Showcase</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Personal Info Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
            <h3 className="font-heading font-semibold text-lg text-charcoal-900 mb-4">
              Personal Information
            </h3>
            <form onSubmit={handleUpdateInfo} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="settings-username" className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Username
                  </label>
                  <input
                    id="settings-username"
                    type="text"
                    disabled
                    value={user?.username || user?.full_name || ''}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-100/70 text-xs text-charcoal-700/70 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="settings-role" className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Assigned Role
                  </label>
                  <input
                    id="settings-role"
                    type="text"
                    disabled
                    value={getRoleLabel(user?.role_name)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-100/70 text-xs text-charcoal-700/70 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="settings-fullname" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Display Name
                </label>
                <input
                  id="settings-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>

              <div>
                <label htmlFor="settings-email" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Registered Email
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-100/70 text-xs text-charcoal-700/70 cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingInfo}
                className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-soft transition-all disabled:opacity-50"
              >
                {isUpdatingInfo ? 'Saving...' : 'Update Information'}
              </button>
            </form>
          </div>

          {/* Password Security */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-lg text-charcoal-900">
                Security Credentials
              </h3>
              <Link to="/forgot-password" className="text-xs font-semibold text-sage-700 hover:underline">
                Reset via token
              </Link>
            </div>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label htmlFor="settings-current-pwd" className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Current Password
                </label>
                <input
                  id="settings-current-pwd"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="settings-new-pwd" className="block text-xs font-semibold text-charcoal-800 mb-1">
                    New Password
                  </label>
                  <input
                    id="settings-new-pwd"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
                <div>
                  <label htmlFor="settings-confirm-pwd" className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    id="settings-confirm-pwd"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingPwd}
                className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-soft transition-all disabled:opacity-50"
              >
                {isUpdatingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Session Action */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/50 border border-rose-200 shadow-soft space-y-3">
            <h3 className="font-heading font-semibold text-lg text-rose-900">
              Sign Out &amp; Session Security
            </h3>
            <p className="text-xs text-rose-800/80 leading-relaxed">
              Signing out immediately revokes your active refresh token on this device while preserving your saved skin analytics.
            </p>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow-soft transition-all flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Revoke Session &amp; Sign Out</span>
            </button>
          </div>
        </div>

        {/* Right: Privacy Summary */}
        <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <ShieldCheck className="w-5 h-5 text-sage-600" />
            <h3 className="font-heading font-semibold text-base text-charcoal-900">
              Privacy Commitments
            </h3>
          </div>

          <div className="space-y-3 text-xs text-charcoal-700 leading-relaxed">
            <p>
              • <strong>Facial Image Protection:</strong> Uploaded images are processed strictly for real-time feature extraction and Grad-CAM generation.
            </p>
            <p>
              • <strong>Secure Authentication:</strong> Passwords are stored using salted bcrypt hashing and never exposed to client code.
            </p>
            <p>
              • <strong>Role Isolation:</strong> Each portal strictly enforces server-side role authorization checks.
            </p>
            <p>
              • <strong>Audit Trails:</strong> Security events and role access checks are recorded in system audit logs.
            </p>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/40 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border border-cream-300 shadow-card p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-charcoal-900">Sign Out Now?</h3>
            <p className="text-xs text-charcoal-700/80 leading-relaxed">
              Your current session token will be revoked and you will be returned to the sign-in page.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-xs font-semibold text-charcoal-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogoutSignout}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
