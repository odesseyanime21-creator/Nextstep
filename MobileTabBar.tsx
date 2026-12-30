import React, { useState } from 'react';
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
  MoreHorizontal,
  Smartphone,
  Sparkles,
  UserCircle2,
  Users,
} from 'lucide-react';
import { NavPage } from '../types';
import { usePortal } from '../context/PortalContext';
import { SheetModal } from './SheetModal';

export const MobileTabBar: React.FC = () => {
  const { currentUser, activePage, setActivePage, setCareerToolsOpen, logout } = usePortal();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryTabs: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'aptitude', label: 'Tests', icon: GraduationCap },
    { id: 'alerts', label: 'Alerts', icon: BellRing },
    { id: 'placements', label: 'Drives', icon: Briefcase },
  ];

  const isMoreActive =
    activePage === 'feed' ||
    activePage === 'profile' ||
    activePage === 'registrations' ||
    activePage === 'users' ||
    activePage === 'download' ||
    activePage === 'about' ||
    activePage === 'contact';

  return (
    <>
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pt-2 safe-bottom pointer-events-none"
      >
        <div className="liquid-panel-strong specular-border pointer-events-auto mx-auto max-w-md rounded-[28px] px-2 py-2 flex items-center justify-around shadow-glass-lg">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActivePage(tab.id)}
                className="relative flex flex-col items-center justify-center min-w-[58px] min-h-[46px] rounded-2xl px-2 transition-transform active:scale-95"
              >
                {active && (
                  <motion.span
                    layoutId="mobileActiveBubble"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-zinc-700 dark:bg-zinc-200 shadow-sm"
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 ${
                    active ? 'text-white dark:text-zinc-800' : 'text-theme-secondary'
                  }`}
                />
                <span
                  className={`relative z-10 text-[10px] font-semibold mt-0.5 ${
                    active ? 'text-white dark:text-zinc-800' : 'text-theme-muted'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => setMoreOpen(true)}
            className="relative flex flex-col items-center justify-center min-w-[58px] min-h-[46px] rounded-2xl px-2 transition-transform active:scale-95"
          >
            {isMoreActive && (
              <span className="absolute inset-0 rounded-2xl bg-black/[0.08] dark:bg-white/15 border border-black/15 dark:border-white/25" />
            )}
            <MoreHorizontal
              className={`relative z-10 h-5 w-5 ${
                isMoreActive ? 'text-theme-primary' : 'text-theme-secondary'
              }`}
            />
            <span
              className={`relative z-10 text-[10px] font-semibold mt-0.5 ${
                isMoreActive ? 'text-theme-primary' : 'text-theme-muted'
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile More Bottom Sheet */}
      <SheetModal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More OS Modules"
        subtitle={currentUser ? `${currentUser.name} · ${currentUser.branch}` : undefined}
      >
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              setActivePage('profile');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <UserCircle2 className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">My Profile</p>
              <p className="text-[11px] text-theme-muted">Edit details & skills</p>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePage('feed');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <Compass className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">Student Feed</p>
              <p className="text-[11px] text-theme-muted">Auto-CGPA Match</p>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePage('registrations');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <ClipboardCheck className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">Tracker</p>
              <p className="text-[11px] text-theme-muted">Ref-coded status</p>
            </div>
          </button>

          <button
            onClick={() => {
              setCareerToolsOpen(true);
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <Sparkles className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">AI Studio</p>
              <p className="text-[11px] text-theme-muted">Recommender & CV</p>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePage('download');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <Smartphone className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">Mobile App</p>
              <p className="text-[11px] text-theme-muted">Install on phone</p>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePage('about');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <Info className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">About</p>
              <p className="text-[11px] text-theme-muted">Project & team</p>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePage('contact');
              setMoreOpen(false);
            }}
            className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
          >
            <Mail className="h-5 w-5 text-theme-primary" />
            <div>
              <p className="text-sm font-semibold text-theme-primary">Contact</p>
              <p className="text-[11px] text-theme-muted">Help & FAQ</p>
            </div>
          </button>

          {currentUser?.type === 1 && (
            <button
              onClick={() => {
                setActivePage('users');
                setMoreOpen(false);
              }}
              className="liquid-pill rounded-2xl p-4 flex flex-col items-start gap-2 text-left"
            >
              <Users className="h-5 w-5 text-theme-primary" />
              <div>
                <p className="text-sm font-semibold text-theme-primary">Users & Roles</p>
                <p className="text-[11px] text-theme-muted">Manage access</p>
              </div>
            </button>
          )}
        </div>

        <button
          onClick={() => {
            setMoreOpen(false);
            logout();
          }}
          className="mt-4 w-full py-3 rounded-2xl liquid-pill text-theme-primary font-semibold text-sm flex items-center justify-center gap-2"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </SheetModal>
    </>
  );
};
