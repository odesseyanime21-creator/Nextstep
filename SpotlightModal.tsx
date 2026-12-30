import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BellRing,
  Briefcase,
  ClipboardCheck,
  GraduationCap,
  Search,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { NavPage } from '../types';

export const SpotlightModal: React.FC = () => {
  const {
    spotlightOpen,
    setSpotlightOpen,
    tests,
    courses,
    scholarships,
    placements,
    registrations,
    setActivePage,
    setActiveQuizTest,
    openDetail,
  } = usePortal();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: {
      id: string;
      title: string;
      subtitle: string;
      type: string;
      page: NavPage;
      icon: React.ComponentType<{ className?: string }>;
      onSelect?: () => void;
    }[] = [
      ...tests.map((t) => ({
        id: `t-${t.id}`,
        title: t.title,
        subtitle: `${t.category} · ${t.duration_mins} mins · ${t.total_marks} marks`,
        type: 'Test',
        page: 'aptitude' as NavPage,
        icon: GraduationCap,
        onSelect: () => setActiveQuizTest(t),
      })),
      ...courses.map((c) => ({
        id: `c-${c.id}`,
        title: c.course_name,
        subtitle: `${c.provider} · ${c.duration}`,
        type: 'Course',
        page: 'alerts' as NavPage,
        icon: BellRing,
        onSelect: () => openDetail('course', c.id),
      })),
      ...scholarships.map((s) => ({
        id: `s-${s.id}`,
        title: s.title,
        subtitle: `${s.provider} · ${s.amount}`,
        type: 'Scholarship',
        page: 'alerts' as NavPage,
        icon: BellRing,
        onSelect: () => openDetail('scholarship', s.id),
      })),
      ...placements.map((p) => ({
        id: `p-${p.id}`,
        title: `${p.company_name} — ${p.role}`,
        subtitle: `${p.package_lpa} · ${p.drive_type}`,
        type: 'Drive',
        page: 'placements' as NavPage,
        icon: Briefcase,
        onSelect: () => openDetail('placement', p.id),
      })),
      ...registrations.map((r) => ({
        id: `r-${r.id}`,
        title: `${r.ref_code} · ${r.student_name}`,
        subtitle: `${r.opportunity_title} (${r.status})`,
        type: 'Tracker',
        page: 'registrations' as NavPage,
        icon: ClipboardCheck,
      })),
    ];
    if (!q) return list.slice(0, 8);
    return list
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, tests, courses, scholarships, placements, registrations, setActiveQuizTest, openDetail]);

  return (
    <AnimatePresence>
      {spotlightOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[10vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpotlightOpen(false)}
            className="absolute inset-0 bg-zinc-700/20 dark:bg-slate-950/65 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="liquid-panel-strong specular-border relative z-10 w-full max-w-xl rounded-[28px] overflow-hidden shadow-glass-lg"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--glass-border-subtle)]">
              <Search className="h-5 w-5 text-theme-primary shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to aptitude test, scholarship, drive, or ref code..."
                className="flex-1 bg-transparent text-sm text-theme-primary placeholder:text-theme-muted focus:outline-none"
              />
              <button
                onClick={() => setSpotlightOpen(false)}
                className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-3 space-y-1">
              {results.length === 0 ? (
                <p className="py-10 text-center text-sm text-theme-muted">
                  No matching portal records for "{query}".
                </p>
              ) : (
                results.map((r) => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        setActivePage(r.page);
                        r.onSelect?.();
                        setSpotlightOpen(false);
                        setQuery('');
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl hover:bg-zinc-700/[0.04] dark:hover:bg-white/10 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-black/[0.06] dark:bg-white/10 border border-[var(--glass-border-subtle)] flex items-center justify-center text-theme-primary shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-theme-primary truncate">
                            {r.title}
                          </p>
                          <p className="text-xs text-theme-muted truncate">{r.subtitle}</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 text-[11px] font-mono text-theme-muted shrink-0">
                        {r.type}
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
