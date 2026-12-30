import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanFace,
  CalendarDays,
  Sparkles,
  ShoppingBag,
  FlaskConical,
  LineChart,
  SplitSquareVertical,
  FileSpreadsheet,
  Bell,
  Settings,
  Wallet,
  Scale,
  Users,
  Stethoscope,
  SlidersHorizontal,
  Bot,
  User
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { getRoleBadgeClasses, getRoleLabel } from '../../utils/roles';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-sage-100 text-sage-900 shadow-soft font-bold'
        : 'text-charcoal-700/80 hover:text-charcoal-900 hover:bg-cream-200/70'
    }`;

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white/80 backdrop-blur-md border-r border-cream-300/80 h-[calc(100vh-4rem)] sticky top-16 p-4 overflow-y-auto">
      {/* Signed-in User Summary */}
      {user && (
        <div className="mb-4 p-3 rounded-2xl bg-cream-50/90 border border-cream-200 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center text-xs flex-shrink-0">
            {user.full_name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-charcoal-900 truncate">{user.full_name}</p>
            <span
              className={`inline-block mt-0.5 px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wider ${getRoleBadgeClasses(
                user.role_name
              )}`}
            >
              {getRoleLabel(user.role_name)}
            </span>
          </div>
        </div>
      )}

      {/* Role Portal Link (Shown first for professional/admin roles) */}
      {user?.role_name === 'CONSULTANT' && (
        <div className="mb-5 space-y-1">
          <p className="px-3 text-[10px] font-bold text-rose-600 uppercase tracking-wider mb-1.5">
            Consultant Portal
          </p>
          <NavLink to="/consultant" className={navLinkClasses}>
            <Users className="w-4 h-4 text-rose-500" />
            <span>Consultant Dashboard</span>
          </NavLink>
        </div>
      )}

      {user?.role_name === 'DERMATOLOGIST' && (
        <div className="mb-5 space-y-1">
          <p className="px-3 text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1.5">
            Dermatologist Portal
          </p>
          <NavLink to="/dermatologist" className={navLinkClasses}>
            <Stethoscope className="w-4 h-4 text-blue-600" />
            <span>Dermatologist Review</span>
          </NavLink>
        </div>
      )}

      {user?.role_name === 'ADMIN' && (
        <div className="mb-5 space-y-1">
          <p className="px-3 text-[10px] font-bold text-purple-700 uppercase tracking-wider mb-1.5">
            Admin Full Access
          </p>
          <NavLink to="/admin" className={navLinkClasses}>
            <SlidersHorizontal className="w-4 h-4 text-purple-600" />
            <span>Admin Dashboard</span>
          </NavLink>
          <NavLink to="/consultant" className={navLinkClasses}>
            <Users className="w-4 h-4 text-rose-500" />
            <span>Consultant Dashboard</span>
          </NavLink>
          <NavLink to="/dermatologist" className={navLinkClasses}>
            <Stethoscope className="w-4 h-4 text-blue-600" />
            <span>Dermatologist Review</span>
          </NavLink>
        </div>
      )}

      {/* Primary Section */}
      <div className="space-y-1">
        <p className="px-3 text-[10px] font-bold text-charcoal-700/50 uppercase tracking-wider mb-1.5">
          Intelligence Core
        </p>
        <NavLink to="/dashboard" className={navLinkClasses}>
          <LayoutDashboard className="w-4 h-4 text-sage-600" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/skin-analysis" className={navLinkClasses}>
          <ScanFace className="w-4 h-4 text-rose-400" />
          <span className="flex-1">AI Skin Analysis</span>
        </NavLink>
        <NavLink to="/chat" className={navLinkClasses}>
          <Bot className="w-4 h-4 text-sage-600" />
          <span className="flex-1">AI Assistant</span>
        </NavLink>
      </div>

      {/* Routine & Planning */}
      <div className="mt-6 space-y-1">
        <p className="px-3 text-[10px] font-bold text-charcoal-700/50 uppercase tracking-wider mb-1.5">
          Care &amp; Rituals
        </p>
        <NavLink to="/routine" className={navLinkClasses}>
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Personalized Routine</span>
        </NavLink>
        <NavLink to="/planner" className={navLinkClasses}>
          <CalendarDays className="w-4 h-4 text-sage-600" />
          <span>Weekly Planner</span>
        </NavLink>
        <NavLink to="/budget" className={navLinkClasses}>
          <Wallet className="w-4 h-4 text-sage-600" />
          <span>Budget Planner</span>
        </NavLink>
      </div>

      {/* Product & Ingredient Intelligence */}
      <div className="mt-6 space-y-1">
        <p className="px-3 text-[10px] font-bold text-charcoal-700/50 uppercase tracking-wider mb-1.5">
          Formulation Science
        </p>
        <NavLink to="/products" className={navLinkClasses}>
          <ShoppingBag className="w-4 h-4 text-charcoal-600" />
          <span>Product Catalog</span>
        </NavLink>
        <NavLink to="/products/compare" className={navLinkClasses}>
          <Scale className="w-4 h-4 text-charcoal-600" />
          <span>Product Comparison</span>
        </NavLink>
        <NavLink to="/ingredients" className={navLinkClasses}>
          <FlaskConical className="w-4 h-4 text-rose-400" />
          <span>Ingredient Library</span>
        </NavLink>
      </div>

      {/* Progress & Reporting */}
      <div className="mt-6 space-y-1">
        <p className="px-3 text-[10px] font-bold text-charcoal-700/50 uppercase tracking-wider mb-1.5">
          Analytics &amp; Records
        </p>
        <NavLink to="/progress" className={navLinkClasses}>
          <LineChart className="w-4 h-4 text-sage-600" />
          <span>Progress Analytics</span>
        </NavLink>
        <NavLink to="/progress/before-after" className={navLinkClasses}>
          <SplitSquareVertical className="w-4 h-4 text-sage-600" />
          <span>Before / After Slider</span>
        </NavLink>
        <NavLink to="/reports" className={navLinkClasses}>
          <FileSpreadsheet className="w-4 h-4 text-sage-600" />
          <span>Reports &amp; Export</span>
        </NavLink>
        <NavLink to="/notifications" className={navLinkClasses}>
          <Bell className="w-4 h-4 text-charcoal-600" />
          <span className="flex-1">Notifications</span>
          {unreadCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </NavLink>
        <NavLink to="/profile" className={navLinkClasses}>
          <User className="w-4 h-4 text-sage-600" />
          <span>My Profile</span>
        </NavLink>
        <NavLink to="/settings" className={navLinkClasses}>
          <Settings className="w-4 h-4 text-charcoal-600" />
          <span>Settings</span>
        </NavLink>
      </div>

      {/* Minimal bottom disclaimer */}
      <div className="mt-auto pt-6">
        <div className="p-3 rounded-xl bg-cream-200/60 border border-cream-300 text-[10px] text-charcoal-700/70 leading-relaxed">
          <p className="font-semibold text-charcoal-800">Non-Diagnostic Platform</p>
          <p className="mt-0.5">AI results are informational and do not substitute medical care.</p>
        </div>
      </div>
    </aside>
  );
};
