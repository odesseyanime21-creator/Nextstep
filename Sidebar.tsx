import React from 'react';
import { motion } from 'framer-motion';
import {
  BellRing,
  Briefcase,
  ClipboardCheck,
  Compass,
  GraduationCap,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Smartphone,
  Sparkles,
  UserCircle2,
  Users,
} from 'lucide-react';
import { NavPage } from '../types';
import { usePortal } from '../context/PortalContext';
import { NextStepLogo } from './NextStepLogo';

export const NAV_ITEMS: {
  id: NavPage;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}[] = [
  { id: 'dashboard', label: 'Home Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'aptitude', label: 'Aptitude Tests', shortLabel: 'Aptitude', icon: GraduationCap },
  { id: 'alerts', label: 'Courses & Scholarships', shortLabel: 'Alerts', icon: BellRing },
  { id: 'placements', label: 'Placement Drives', shortLabel: 'Drives', icon: Briefcase },
  { id: 'feed', label: 'Student Feed', shortLabel: 'Feed', icon: Compass },
  { id: 'profile', label: 'My Profile', shortLabel: 'Profile', icon: UserCircle2 },
  { id: 'registrations', label: 'Registrations', shortLabel: 'Tracker', icon: ClipboardCheck },
  { id: 'users', label: 'Manage Users', shortLabel: 'Users', icon: Users, adminOnly: true },
  { id: 'download', label: 'Mobile App', shortLabel: 'App', icon: Smartphone },
  { id: 'about', label: 'About', shortLabel: 'About', icon: Info },
  { id: 'contact', label: 'Contact & FAQ', shortLabel: 'Contact', icon: Mail },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { currentUser, activePage, setActivePage, setCareerToolsOpen, logout } = usePortal();
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || currentUser?.type === 1
  );

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 sticky top-4 h-[calc(100vh-2rem)] ml-4 my-4 transition-all duration-300 ${
        collapsed ? 'w-[84px]' : 'w-[258px]'
      }`}
    >
      <div className="liquid-panel specular-border h-full rounded-[28px] p-3 flex flex-col justify-between">
        {/* Brand */}
        <div>
          <div className="flex items-center justify-between gap-2 px-2 py-2 mb-4">
            <button
              onClick={() => setActivePage('dashboard')}
              className="flex items-center min-w-0 text-left"
            >
              <NextStepLogo
                size="md"
                showWordmark={!collapsed}
                subtitle={!collapsed ? 'AIET · Career Portal' : undefined}
              />
            </button>
            <button
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-muted hover:text-theme-primary shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftClose className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex flex-col gap-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white dark:text-zinc-800'
                      : 'text-theme-secondary hover:text-theme-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebarActivePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-zinc-700 dark:bg-zinc-200 shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
                  {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Futuristic AI Tools Launcher */}
          <div className="mt-4 pt-4 border-t border-[var(--glass-border-subtle)]">
            <button
              onClick={() => setCareerToolsOpen(true)}
              title={collapsed ? 'AI Career & Resume Studio' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium liquid-subcard text-theme-primary hover:border-black/30 dark:hover:border-white/30 transition-all ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <Sparkles className="h-[18px] w-[18px] text-theme-primary shrink-0" />
              {!collapsed && (
                <div className="text-left min-w-0">
                  <p className="text-xs font-semibold leading-tight truncate">AI Career Studio</p>
                  <p className="text-[10px] text-theme-muted truncate">Match & Resume Card</p>
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Institution + Logout */}
        <div className="space-y-2 pt-3 border-t border-[var(--glass-border-subtle)]">
          {!collapsed && (
            <div className="liquid-subcard px-3 py-2 rounded-2xl">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-theme-primary">
                VTU · 2026–2027
              </p>
              <p className="text-[11px] text-theme-muted leading-snug mt-0.5">
                Alva's Institute of Engg. & Tech., Moodbidri
              </p>
            </div>
          )}
          <button
            onClick={logout}
            title={collapsed ? 'Sign Out' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-theme-primary hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};
