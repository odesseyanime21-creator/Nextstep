import React, { useEffect, useState } from 'react';
import {
  Bell,
  Moon,
  Search,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getCountdownText, getRoleShort } from '../utils/helpers';
import { Badge } from './Badge';
import { SheetModal } from './SheetModal';
import { NextStepLogo } from './NextStepLogo';
import { UserRoleType } from '../types';

export const TopBar: React.FC = () => {
  const {
    currentUser,
    theme,
    toggleTheme,
    setSpotlightOpen,
    setCareerToolsOpen,
    loginAsRole,
    scholarships,
    courses,
    placements,
    setActivePage,
  } = usePortal();

  const [notifOpen, setNotifOpen] = useState(false);
  const [liveTime, setLiveTime] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveTime(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const urgentAlerts = [
    ...scholarships
      .filter((s) => s.status === 'Closing' || s.status === 'Open')
      .map((s) => ({
        id: `sch-${s.id}`,
        title: s.title,
        subtitle: `Scholarship · ${s.amount}`,
        date: s.deadline,
        page: 'alerts' as const,
        closing: s.status === 'Closing',
      })),
    ...courses
      .filter((c) => c.status === 'Closing')
      .map((c) => ({
        id: `crs-${c.id}`,
        title: c.course_name,
        subtitle: `Course · ${c.provider}`,
        date: c.deadline,
        page: 'alerts' as const,
        closing: true,
      })),
    ...placements
      .filter((p) => p.status === 'Open')
      .slice(0, 2)
      .map((p) => ({
        id: `pl-${p.id}`,
        title: `${p.company_name} — ${p.role}`,
        subtitle: `Drive · ${p.package_lpa}`,
        date: p.drive_date,
        page: 'placements' as const,
        closing: false,
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const roles: { type: UserRoleType; label: string }[] = [
    { type: 1, label: 'Admin' },
    { type: 2, label: 'Staff' },
    { type: 3, label: 'Student' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 px-4 pt-3 sm:pt-4 pb-2">
        <div className="liquid-panel specular-border rounded-[24px] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          {/* Mobile Brand Mark */}
          <button
            onClick={() => setActivePage('dashboard')}
            className="flex lg:hidden items-center shrink-0"
          >
            <NextStepLogo size="sm" />
          </button>

          {/* Search Command Bar */}
          <button
            onClick={() => setSpotlightOpen(true)}
            className="liquid-pill flex-1 max-w-md h-10 rounded-full px-3.5 flex items-center justify-between gap-2 text-theme-muted hover:text-theme-primary"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="h-4 w-4 text-theme-primary shrink-0" />
              <span className="text-xs sm:text-sm truncate">
                Search tests, scholarships, drives...
              </span>
            </span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-700/[0.05] dark:bg-white/10 border border-[var(--glass-border-subtle)] text-theme-muted">
              ⌘K
            </kbd>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 liquid-pill rounded-full px-3 py-1.5 text-[11px] font-mono text-theme-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {liveTime}
            </span>
            {/* AI Studio Mobile/Compact Button */}
            <button
              onClick={() => setCareerToolsOpen(true)}
              aria-label="Open AI Career Studio"
              className="liquid-pill h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-theme-primary"
            >
              <Sparkles className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => setNotifOpen(true)}
              aria-label="Deadline notifications"
              className="liquid-pill relative h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 text-[10px] font-bold flex items-center justify-center">
                {urgentAlerts.length}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark or light glass theme"
              className="liquid-pill h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-theme-primary" />
              ) : (
                <Moon className="h-4 w-4 text-theme-primary" />
              )}
            </button>

            {/* Profile Capsule */}
            {currentUser && (
              <button
                onClick={() => setActivePage('profile')}
                title="Edit my profile details"
                className="hidden sm:flex items-center gap-2 liquid-pill rounded-full pl-1.5 pr-3 py-1"
              >
                <div className="h-7 w-7 rounded-full bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 flex items-center justify-center text-[11px] font-bold">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left leading-none">
                  <p className="text-xs font-semibold text-theme-primary max-w-[110px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] text-theme-muted mt-0.5 flex items-center gap-1">
                    <UserCheck className="h-2.5 w-2.5 text-theme-primary" />
                    {getRoleShort(currentUser.type)}
                    {currentUser.type === 3 && currentUser.cgpa ? ` · ${currentUser.cgpa}` : ''}
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </header>

      <SheetModal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Deadline Radar & Alerts"
        subtitle="Closing-soon scholarships, courses & active placement drives"
      >
        <div className="space-y-2.5">
          {urgentAlerts.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setActivePage(a.page);
                setNotifOpen(false);
              }}
              className="w-full liquid-pill rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left hover:border-cyan-400/40"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-theme-primary truncate">{a.title}</p>
                <p className="text-xs text-theme-muted mt-0.5 truncate">{a.subtitle}</p>
              </div>
              <Badge isStatus tone={a.closing ? 'amber' : 'emerald'} pulse={a.closing}>
                {getCountdownText(a.date)}
              </Badge>
            </button>
          ))}
        </div>

        <div className="md:hidden mt-5 pt-4 border-t border-[var(--glass-border-subtle)]">
          <p className="text-[11px] text-theme-muted text-center">
            To switch accounts or roles, sign out and enter the required ID &amp; password.
          </p>
        </div>
      </SheetModal>
    </>
  );
};
