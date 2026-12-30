import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ScanFace, Sparkles, LineChart, User } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center py-2 px-3 text-[10px] font-semibold transition-all ${
      isActive ? 'text-sage-700 font-bold scale-105' : 'text-charcoal-700/60 hover:text-charcoal-800'
    }`;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-cream-300/80 shadow-card flex justify-around items-center px-2">
      <NavLink to="/dashboard" className={navItemClass}>
        <LayoutDashboard className="w-5 h-5 mb-0.5" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/skin-analysis" className={navItemClass}>
        <ScanFace className="w-5 h-5 mb-0.5 text-rose-400" />
        <span>Analyze</span>
      </NavLink>
      <NavLink to="/routine" className={navItemClass}>
        <Sparkles className="w-5 h-5 mb-0.5 text-amber-500" />
        <span>Routine</span>
      </NavLink>
      <NavLink to="/progress" className={navItemClass}>
        <LineChart className="w-5 h-5 mb-0.5" />
        <span>Progress</span>
      </NavLink>
      <NavLink to="/profile" className={navItemClass}>
        <User className="w-5 h-5 mb-0.5" />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
};
