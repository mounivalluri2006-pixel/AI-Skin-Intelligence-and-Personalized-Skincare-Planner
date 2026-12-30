import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Download,
  Globe,
  MapPin,
  Film,
  Monitor,
  Trash2,
  Clock,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Settings,
  Camera,
  Pencil,
  Lock,
  ChevronDown,
  X,
  Check,
  FileText,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const ModernProfilePage: React.FC = () => {
  const { user, logout, updateUserContext } = useAuth();
  const { success, info } = useToast();
  const navigate = useNavigate();

  // Active view mode: 'my-profile' or 'edit-profile'
  const [viewMode, setViewMode] = useState<'my-profile' | 'edit-profile'>('my-profile');

  // Profile fields - default to active user account
  const [firstName, setFirstName] = useState(() => {
    return user?.full_name ? user.full_name.split(' ')[0] : 'Elena';
  });
  const [lastName, setLastName] = useState(() => {
    return user?.full_name ? user.full_name.split(' ').slice(1).join(' ') : 'Rostova';
  });
  const [username, setUsername] = useState(() => {
    return user?.full_name ? `@${user.full_name.toLowerCase().replace(/\s+/g, '')}` : '@elena';
  });
  const [email, setEmail] = useState(() => user?.email || 'user@skincare.ai');
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('555 0192');
  const [birthDate, setBirthDate] = useState('1996-08-22');
  const [gender, setGender] = useState(() => user?.gender || 'Female');
  const [avatar, setAvatar] = useState('/sabrina-avatar.jpg');

  // Sync state when user context is loaded
  useEffect(() => {
    if (user) {
      const parts = user.full_name.split(' ');
      setFirstName(parts[0] || 'User');
      setLastName(parts.slice(1).join(' ') || '');
      setUsername(`@${parts[0].toLowerCase()}`);
      setEmail(user.email);
      if (user.gender) setGender(user.gender);
    }
  }, [user]);

  // Modals state
  const [activeModal, setActiveModal] = useState<
    'password' | 'favourites' | 'downloads' | 'languages' | 'location' | 'subscription' | 'display' | 'history' | null
  >(null);

  // Password modal states
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Preferences
  const [selectedLanguage, setSelectedLanguage] = useState('English (US)');
  const [selectedLocation, setSelectedLocation] = useState('New York, USA (Humid Continental)');
  const [displayTheme, setDisplayTheme] = useState<'light' | 'dark' | 'auto'>('light');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullNameDisplay = `${firstName} ${lastName}`.trim() || 'User Profile';

  // Save changes
  const handleSaveProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (user) {
      updateUserContext({
        full_name: `${firstName} ${lastName}`.trim(),
        email: email,
        gender: gender,
      });
    }
    success('Profile changes updated successfully!');
  };

  // Clear cache handler
  const handleClearCache = () => {
    try {
      sessionStorage.clear();
      success('Device & app cache cleared: 148 MB freed.');
    } catch {
      success('App cache cleared successfully.');
    }
  };

  // Clear history handler
  const handleClearHistoryConfirm = () => {
    setActiveModal(null);
    success('Clinical skin analysis & product search history erased.');
  };

  // Avatar upload simulation
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
          success('Profile photo updated!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Password update submit
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      info('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      info('Passwords do not match. Please verify.');
      return;
    }
    setCurrPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setActiveModal(null);
    success('Password updated securely!');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hidden file input for avatar */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarChange}
        accept="image/*"
        className="hidden"
      />

      {/* Top Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-cream-200">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Account Governance
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            User Profile
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Manage your personal credentials, communication preferences, and security settings.
          </p>
        </div>

        {/* View Controls & Toggles */}
        {/* View Switcher Tabs */}
        <div className="flex bg-cream-200/70 p-1 rounded-xl border border-cream-300 text-xs font-semibold">
          <button
            onClick={() => setViewMode('my-profile')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'my-profile'
                ? 'bg-white text-charcoal-900 shadow-soft font-bold'
                : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            My Profile
          </button>
          <button
            onClick={() => setViewMode('edit-profile')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'edit-profile'
                ? 'bg-white text-charcoal-900 shadow-soft font-bold'
                : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Main Profile Canvas */}
      <div className="max-w-md mx-auto flex items-start justify-center">
        {/* ============================================================
            SCREEN 1: "EDIT PROFILE" SCREEN
           ============================================================ */}
        {viewMode === 'edit-profile' && (
          <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-card border border-cream-300 overflow-hidden flex flex-col relative transition-transform hover-lift">
            {/* Top Navigation Bar */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-cream-200">
              <button
                onClick={() => setViewMode('my-profile')}
                className="p-1 rounded-full text-charcoal-700 hover:bg-cream-100 transition-colors"
                title="Return to My Profile"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-lg font-bold text-charcoal-900 tracking-tight">Edit Profile</h2>
              <div className="w-6" />
            </div>

            {/* Centered Avatar Container */}
            <div className="pt-6 pb-2 flex justify-center">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full ring-4 ring-cream-200 shadow-md overflow-hidden bg-cream-100">
                  <img
                    src={avatar}
                    alt={fullNameDisplay}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                {/* Blue Pencil Edit Badge */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white flex items-center justify-center shadow-md ring-2 ring-white transition-all transform hover:scale-110"
                  title="Change Avatar Photo"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Form Content */}
            <div className="flex-1 bg-white pt-2 pb-6 px-7 flex flex-col">

                <form onSubmit={handleSaveProfile} className="space-y-3.5 flex-1">
                  {/* First Name */}
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all shadow-none"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all shadow-none"
                    />
                  </div>

                  {/* Username */}
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all shadow-none"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Email
                    </label>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all shadow-none"
                    />
                  </div>

                  {/* Phone Number with Country Code */}
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Phone Number
                    </label>
                    <div className="flex items-center rounded-xl border border-gray-700/80 bg-white overflow-hidden px-3 py-2.5 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600 transition-all">
                      <div className="flex items-center gap-1 pr-2.5 text-xs font-bold text-charcoal-900 cursor-pointer">
                        <span>{countryCode}</span>
                        <ChevronDown className="w-3 h-3 text-gray-600" />
                      </div>
                      <div className="h-4 w-[1px] bg-gray-300 mx-1.5" />
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="flex-1 pl-1 text-sm font-semibold text-charcoal-900 bg-transparent outline-none"
                      />
                    </div>
                  </div>

                  {/* Birth Selector */}
                  <div className="relative">
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Birth Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none appearance-none"
                      />
                      <ChevronDown className="w-4 h-4 text-gray-600 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Gender Selector */}
                  <div className="relative">
                    <label className="block text-[11px] font-medium text-gray-500 mb-1 ml-0.5">
                      Gender
                    </label>
                    <div className="relative">
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-700/80 text-sm font-semibold text-charcoal-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none appearance-none cursor-pointer"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Non-Binary">Non-Binary</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-600 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Change Password Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('password')}
                      className="w-full py-3 px-4 rounded-xl bg-[#0f3d64] hover:bg-[#0a2e4d] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
                    >
                      <span>Change Password</span>
                      <Lock className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Save Profile Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Profile Changes</span>
                    </button>
                  </div>
                </form>

                {/* Home Indicator Bar */}
                <div className="w-32 h-1 bg-gray-300 rounded-full mx-auto mt-4" />
              </div>
            </div>
          )}

          {/* ============================================================
              SCREEN 2: "MY PROFILE" SCREEN
             ============================================================ */}
          {viewMode === 'my-profile' && (
            <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-card border border-cream-300 overflow-hidden flex flex-col relative transition-transform hover-lift">
              {/* Top Navigation Bar */}
              <div className="px-5 py-4 flex items-center justify-between border-b border-cream-200">
                <button
                  onClick={() => navigate(-1)}
                  className="p-1 rounded-full text-charcoal-700 hover:bg-cream-100 transition-colors"
                  title="Go Back"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-lg font-bold text-charcoal-900 tracking-tight">My Profile</h2>
                <button
                  onClick={() => setActiveModal('display')}
                  className="p-1 rounded-full text-charcoal-700 hover:bg-cream-100 transition-colors"
                  title="Settings & Display"
                >
                  <Settings className="w-5 h-5" />
                </button>
              </div>

              {/* User Summary Header */}
              <div className="px-6 py-5 flex items-center gap-4">
                {/* Avatar with Camera Badge */}
                <div className="relative">
                  <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-gray-100 shadow-sm bg-cream-200">
                    <img
                      src={avatar}
                      alt={fullNameDisplay}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-gray-700 shadow-md border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-transform"
                    title="Change Photo"
                  >
                    <Camera className="w-3 h-3 text-gray-800" />
                  </button>
                </div>

                {/* Name, Email, Edit Pill Button */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold text-gray-900 truncate tracking-tight">
                    {fullNameDisplay}
                  </h2>
                  <p className="text-xs text-gray-500 truncate font-normal">{email}</p>
                  <button
                    onClick={() => setViewMode('edit-profile')}
                    className="mt-1.5 px-4 py-1 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[11px] font-semibold shadow-sm transition-all active:scale-95"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>

              {/* Menu Sections */}
              <div className="flex-1 px-6 py-2 space-y-3 overflow-y-auto">
                {/* Group 1 */}
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveModal('favourites')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Heart className="w-5 h-5 text-gray-800 group-hover:text-rose-500 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Favourites</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModal('downloads')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Download className="w-5 h-5 text-gray-800 group-hover:text-blue-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Downloads</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Divider Line */}
                <hr className="border-gray-300 my-1" />

                {/* Group 2 */}
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveModal('languages')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Globe className="w-5 h-5 text-gray-800 group-hover:text-teal-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Languages</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModal('location')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <MapPin className="w-5 h-5 text-gray-800 group-hover:text-rose-500 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Location</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModal('subscription')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Film className="w-5 h-5 text-gray-800 group-hover:text-amber-500 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Subscribtion</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModal('display')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Monitor className="w-5 h-5 text-gray-800 group-hover:text-purple-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Display</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Divider Line */}
                <hr className="border-gray-300 my-1" />

                {/* Group 3 */}
                <div className="space-y-1">
                  <button
                    onClick={handleClearCache}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Trash2 className="w-5 h-5 text-gray-800 group-hover:text-rose-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Clear Cache</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModal('history')}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <Clock className="w-5 h-5 text-gray-800 group-hover:text-indigo-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Clear History</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to log out of your session?')) {
                        logout();
                        navigate('/login');
                      }
                    }}
                    className="w-full flex items-center justify-between py-2.5 px-1 rounded-xl text-gray-800 hover:bg-rose-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <LogOut className="w-5 h-5 text-gray-800 group-hover:text-rose-600 transition-colors" />
                      <span className="text-sm font-semibold text-gray-800">Log Out</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* App Version Footer */}
              <div className="py-4 text-center">
                <p className="text-[11px] font-medium text-gray-400">App Version 2.3</p>
                <div className="w-32 h-1 bg-gray-300 rounded-full mx-auto mt-2" />
              </div>
            </div>
          )}
        </div>

      {/* ============================================================
          INTERACTIVE POPUP MODALS
         ============================================================ */}

      {/* 1. Change Password Modal */}
      {activeModal === 'password' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-cream-300 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#0f3d64]" />
                <h3 className="font-bold text-base text-charcoal-900">Change Password</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currPassword}
                  onChange={(e) => setCurrPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:border-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:border-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:border-blue-600 outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 py-2 rounded-xl border border-gray-200 text-charcoal-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#0f3d64] text-white font-semibold shadow-sm hover:bg-[#0b2c48]"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Favourites Modal */}
      {activeModal === 'favourites' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                <h3 className="font-bold text-base text-charcoal-900">Sabrina's Saved Skincare Items</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-charcoal-900">Hyaluronic Barrier Repair Serum</p>
                  <p className="text-[10px] text-charcoal-700/70">Hydration Boost • Morning Ritual</p>
                </div>
                <span className="text-[10px] font-bold text-sage-600 bg-sage-50 px-2 py-1 rounded-lg">
                  Routine Match
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-charcoal-900">Centella Soothing Gel Cream</p>
                  <p className="text-[10px] text-charcoal-700/70">Redness Calming • Sensitive Skin</p>
                </div>
                <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-1 rounded-lg">
                  Fav
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-charcoal-900">Mineral Invisible Shield SPF 50</p>
                  <p className="text-[10px] text-charcoal-700/70">Broad Spectrum • Daily Protection</p>
                </div>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                  Essential
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="mt-4 w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold"
            >
              Close Favourites
            </button>
          </div>
        </div>
      )}

      {/* 3. Downloads Modal */}
      {activeModal === 'downloads' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-charcoal-900">Offline Downloads & Clinical Reports</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-charcoal-700" />
                  <div>
                    <p className="text-xs font-bold text-charcoal-900">AI Clinical Skin Report (PDF)</p>
                    <p className="text-[10px] text-charcoal-700/70">Generated Sep 2026 • 2.4 MB</p>
                  </div>
                </div>
                <button
                  onClick={() => info('Downloading latest Skin Intelligence PDF...')}
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                >
                  Download
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-charcoal-700" />
                  <div>
                    <p className="text-xs font-bold text-charcoal-900">Weekly Care Schedule & Routine</p>
                    <p className="text-[10px] text-charcoal-700/70">Offline PDF Guide • 1.1 MB</p>
                  </div>
                </div>
                <button
                  onClick={() => info('Downloading weekly planner guide...')}
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                >
                  Download
                </button>
              </div>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="mt-5 w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* 4. Languages Modal */}
      {activeModal === 'languages' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-base text-charcoal-900">Select App Language</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {[
                'English (US)',
                'Español (América Latina)',
                'Français (Europe)',
                'Deutsch (Standard)',
                'Yorùbá (Nigeria)',
                '日本語 (Japanese)',
              ].map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setSelectedLanguage(lang);
                    setActiveModal(null);
                    success(`Language set to ${lang}`);
                  }}
                  className={`w-full p-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedLanguage === lang
                      ? 'bg-teal-50 text-teal-900 border border-teal-300'
                      : 'hover:bg-cream-100 text-charcoal-800'
                  }`}
                >
                  <span>{lang}</span>
                  {selectedLanguage === lang && <Check className="w-4 h-4 text-teal-600" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Location Modal */}
      {activeModal === 'location' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-500" />
                <h3 className="font-bold text-base text-charcoal-900">Regional Climate & Location</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-charcoal-700/70 mb-3">
              Location dynamically tunes sunscreen recommendations, barrier lipids, and humidity-adjusted routine steps.
            </p>

            <div className="space-y-2">
              {[
                'Lagos, Nigeria (Tropical Climate)',
                'London, UK (Temperate & Low UV)',
                'New York, USA (Humid Continental)',
                'Dubai, UAE (Arid & High UV Index)',
              ].map((loc) => (
                <button
                  key={loc}
                  onClick={() => {
                    setSelectedLocation(loc);
                    setActiveModal(null);
                    success(`Climate updated: ${loc}`);
                  }}
                  className={`w-full p-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedLocation === loc
                      ? 'bg-rose-50 text-rose-900 border border-rose-300'
                      : 'hover:bg-cream-100 text-charcoal-800'
                  }`}
                >
                  <span>{loc}</span>
                  {selectedLocation === loc && <Check className="w-4 h-4 text-rose-500" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. Subscription Modal */}
      {activeModal === 'subscription' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base text-charcoal-900">Subscription & Care Pass</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 mb-4">
              <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                Active Tier
              </span>
              <h4 className="text-lg font-bold text-charcoal-900 mt-1">AI Clinical Pro Pass</h4>
              <p className="text-xs text-charcoal-700/80 mt-1">
                Unlimited bi-weekly facial neural analysis, custom dermatologist formulations & smart ingredient alerts.
              </p>
              <p className="text-[11px] font-semibold text-charcoal-900 mt-3">Next billing: Oct 14, 2026 • $14.99/mo</p>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 7. Display Modal */}
      {activeModal === 'display' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-cream-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-base text-charcoal-900">Display Appearance</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  setDisplayTheme('light');
                  success('Theme set to Light Mode');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  displayTheme === 'light'
                    ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Sun className="w-5 h-5 mx-auto mb-1 text-amber-500" />
                <span className="text-xs">Light</span>
              </button>
              <button
                onClick={() => {
                  setDisplayTheme('dark');
                  success('Theme set to Dark Mode');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  displayTheme === 'dark'
                    ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Moon className="w-5 h-5 mx-auto mb-1 text-indigo-500" />
                <span className="text-xs">Dark</span>
              </button>
              <button
                onClick={() => {
                  setDisplayTheme('auto');
                  success('Theme set to System Default');
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  displayTheme === 'auto'
                    ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Monitor className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                <span className="text-xs">Auto</span>
              </button>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="mt-5 w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* 8. Clear History Confirmation Modal */}
      {activeModal === 'history' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-cream-300">
            <div className="flex items-center gap-2 mb-3 text-charcoal-900">
              <Clock className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-base">Clear Browsing & Search History?</h3>
            </div>
            <p className="text-xs text-charcoal-700/70 mb-5 leading-relaxed">
              This will erase all past skincare ingredient lookups, product comparison searches, and chat logs from your local session.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-charcoal-700"
              >
                Keep History
              </button>
              <button
                onClick={handleClearHistoryConfirm}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
