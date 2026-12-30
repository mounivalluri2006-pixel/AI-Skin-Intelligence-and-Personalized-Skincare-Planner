import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Bell, LogOut, Menu, X, ArrowRight, CheckCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { getDashboardPathForRole, getRoleBadgeClasses, getRoleLabel } from '../../utils/roles';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { unreadCount, recentNotifications, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const isPublicPage = ['/', '/about', '/how-it-works', '/features', '/knowledge', '/chat', '/faq', '/contact', '/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setBellOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const homePath = user ? getDashboardPathForRole(user.role_name) : '/';

  return (
    <nav className="sticky top-0 z-40 glass-nav transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo */}
          <Link to={homePath} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-300 via-rose-200 to-sage-200 flex items-center justify-center text-charcoal-800 shadow-soft group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-charcoal-900" />
            </div>
            <div>
              <span className="font-heading font-semibold text-lg tracking-tight text-charcoal-900">
                Skin<span className="text-sage-600 font-normal italic">Intelligence</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-medium uppercase tracking-widest text-charcoal-700/60 ml-2 px-1.5 py-0.5 rounded bg-cream-200/80">
                AI Clinical
              </span>
            </div>
          </Link>

          {/* Public Nav Links (Desktop) */}
          {(!user || isPublicPage) && (
            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-charcoal-700">
              <Link to="/how-it-works" className="hover:text-sage-600 transition-colors">How It Works</Link>
              <Link to="/features" className="hover:text-sage-600 transition-colors">Features</Link>
              <Link to="/knowledge" className="hover:text-sage-600 transition-colors">Skincare Knowledge</Link>
              <Link to="/about" className="hover:text-sage-600 transition-colors">About</Link>
              <Link to="/chat" className="hover:text-sage-600 transition-colors flex items-center gap-1.5 font-semibold text-sage-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>AI Assistant</span>
              </Link>
            </div>
          )}

          {/* Right Action Area */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Notification Bell with Unread Count & Dropdown */}
                <div className="relative" ref={bellRef}>
                  <button
                    type="button"
                    onClick={() => setBellOpen((prev) => !prev)}
                    className="p-2 rounded-xl text-charcoal-700 hover:text-charcoal-900 hover:bg-cream-200/80 transition-colors relative"
                    aria-label={`Notifications (${unreadCount} unread)`}
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-cream-100">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {bellOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-card border border-cream-300 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-cream-200 flex items-center justify-between bg-cream-50/60">
                        <div>
                          <p className="text-xs font-bold text-charcoal-900">Notifications</p>
                          <p className="text-[10px] text-charcoal-700/60">
                            {unreadCount} unread • Asia/Kolkata (IST)
                          </p>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllAsRead()}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-sage-700 hover:underline"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Mark all read</span>
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-cream-100">
                        {recentNotifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-charcoal-700/60">
                            No notifications yet.
                          </div>
                        ) : (
                          recentNotifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={async () => {
                                if (!n.is_read) {
                                  await markAsRead(n.id);
                                }
                                setBellOpen(false);
                                navigate('/notifications');
                              }}
                              className={`p-3.5 cursor-pointer transition-colors hover:bg-cream-50 ${
                                !n.is_read ? 'bg-sage-50/40' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-charcoal-900 flex items-center gap-1.5">
                                  {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0" />}
                                  <span>{n.title}</span>
                                </p>
                                <span className="text-[10px] text-charcoal-700/50 whitespace-nowrap">
                                  {n.time || n.created_at}
                                </span>
                              </div>
                              <p className="text-[11px] text-charcoal-700/75 mt-1 line-clamp-2">
                                {n.message}
                              </p>
                              {n.date && (
                                <p className="text-[10px] text-charcoal-700/45 mt-1">{n.date}</p>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      <Link
                        to="/notifications"
                        onClick={() => setBellOpen(false)}
                        className="block px-4 py-2.5 text-center text-xs font-bold text-sage-700 bg-cream-50/80 border-t border-cream-200 hover:bg-cream-100 transition-colors"
                      >
                        Open Notification Dashboard
                      </Link>
                    </div>
                  )}
                </div>

                {/* User Name & Role Badge */}
                <div className="hidden sm:flex items-center gap-2.5 pl-2.5 border-l border-cream-300">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-charcoal-900 leading-none">{user.full_name}</p>
                    <span
                      className={`inline-block mt-1 px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wider ${getRoleBadgeClasses(
                        user.role_name
                      )}`}
                    >
                      {getRoleLabel(user.role_name)}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center text-xs hover:ring-2 hover:ring-sage-300 transition-all"
                    title="My Profile"
                  >
                    {user.full_name.charAt(0).toUpperCase()}
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700/80 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-charcoal-800 hover:text-sage-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold shadow-soft hover:bg-charcoal-800 hover-lift transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-charcoal-700 hover:bg-cream-200 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-cream-300/70 flex flex-col gap-2 text-sm font-medium text-charcoal-800">
            {user && (
              <div className="px-3 py-2 mb-1 rounded-xl bg-cream-50 border border-cream-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-charcoal-900">{user.full_name}</p>
                  <p className="text-[10px] font-bold uppercase text-sage-700">{getRoleLabel(user.role_name)}</p>
                </div>
                <Link
                  to="/notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-cream-300 text-xs font-semibold"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{unreadCount}</span>
                </Link>
              </div>
            )}
            {user ? (
              <>
                <Link to={homePath} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">
                  My Dashboard
                </Link>
                <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">
                  Notifications
                </Link>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">
                  My Profile
                </Link>
                <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left px-3 py-2 rounded-lg text-rose-700 hover:bg-rose-50 font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">How It Works</Link>
                <Link to="/features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">Features</Link>
                <Link to="/knowledge" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">Skincare Knowledge</Link>
                <Link to="/chat" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200 text-sage-800 font-bold">AI Assistant</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">About</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-cream-200">Contact</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
