import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BellRing,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  GraduationCap,
  MousePointerClick,
  Play,
  Radar,
  SlidersHorizontal,
  Sparkles,
  UserCircle2,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge, statusTone } from '../components/Badge';
import { NextStepLogo } from '../components/NextStepLogo';
import { QUIZ_QUESTION_BANK } from '../data/seed';
import {
  buildTrackedExternalUrl,
  formatDate,
  getCountdownText,
  getRoleLabel,
  getTrackingCode,
  isEligibleForPlacement,
} from '../utils/helpers';

type StageTab = 'overview' | 'radar' | 'lab';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    theme,
    tests,
    courses,
    scholarships,
    placements,
    registrations,
    bookmarks,
    quizScores,
    linkEvents,
    setActivePage,
    setActiveQuizTest,
    setCareerToolsOpen,
    setSpotlightOpen,
    openDetail,
    recordLinkEvent,
    copyTrackedLink,
  } = usePortal();

  const [stage, setStage] = useState<StageTab>('overview');
  const [now, setNow] = useState(() => new Date());
  const [chartMode, setChartMode] = useState<'modules' | 'cgpa'>('modules');

  // Specific, 100% real-data charts computed directly from live portal state
  const moduleChartData = useMemo(
    () => [
      {
        name: 'Tests',
        total: tests.length,
        active: tests.filter((t) => t.status === 'Active').length,
      },
      {
        name: 'Courses',
        total: courses.length,
        active: courses.filter((c) => c.status !== 'Closed').length,
      },
      {
        name: 'Scholarships',
        total: scholarships.length,
        active: scholarships.filter((s) => s.status !== 'Closed').length,
      },
      {
        name: 'Drives',
        total: placements.length,
        active: placements.filter((p) => p.status === 'Open').length,
      },
      {
        name: 'Applied',
        total: registrations.length,
        active: registrations.filter((r) => r.status === 'Approved' || r.status === 'Verified')
          .length,
      },
    ],
    [tests, courses, scholarships, placements, registrations]
  );

  const placementCgpaData = useMemo(
    () =>
      placements.map((p) => ({
        name: p.company_name.split(' ')[0],
        minCgpa: p.min_cgpa,
      })),
    [placements]
  );

  // Interactive Quick Lab state (Live mini-quiz + CGPA eligibility simulator)
  const [miniIdx, setMiniIdx] = useState(0);
  const [miniChoice, setMiniChoice] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [simCgpa, setSimCgpa] = useState<number>(currentUser?.cgpa ?? 7.8);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Compute live Readiness Score for the circular ring
  const readiness = useMemo(() => {
    let score = 28;
    if (currentUser?.email) score += 10;
    if (currentUser?.phone) score += 8;
    if (currentUser?.usn) score += 10;
    if (currentUser?.skills?.length) score += 12;
    if (quizScores.length > 0) score += 16;
    if (bookmarks.length > 0) score += 8;
    if (registrations.length > 0) score += 8;
    return Math.min(100, score);
  }, [currentUser, quizScores.length, bookmarks.length, registrations.length]);

  const totalViews = linkEvents.filter((e) => e.action === 'view').length;
  const totalClicks = linkEvents.filter((e) => e.action === 'external_click').length;

  // Interactive 5-Step Career Path representing the exact NextStep journey
  const careerSteps = [
    {
      step: 1,
      title: 'Profile',
      subtitle: currentUser?.usn ? `${currentUser.branch} · ${currentUser.cgpa ?? '—'}` : 'Add details',
      done: Boolean(currentUser?.phone && (currentUser?.type !== 3 || currentUser?.usn)),
      page: 'profile' as const,
      icon: UserCircle2,
    },
    {
      step: 2,
      title: 'Aptitude',
      subtitle: `${tests.length} live mocks`,
      done: quizScores.length > 0,
      page: 'aptitude' as const,
      icon: GraduationCap,
    },
    {
      step: 3,
      title: 'Courses',
      subtitle: `${courses.length} tracked links`,
      done: registrations.some((r) => r.opportunity_type === 'Course'),
      page: 'alerts' as const,
      icon: Compass,
    },
    {
      step: 4,
      title: 'Scholarships',
      subtitle: `${scholarships.filter((s) => s.status !== 'Closed').length} active`,
      done: registrations.some((r) => r.opportunity_type === 'Scholarship'),
      page: 'alerts' as const,
      icon: Award,
    },
    {
      step: 5,
      title: 'Placements',
      subtitle: `${placements.filter((p) => p.status === 'Open').length} open drives`,
      done: registrations.some((r) => r.opportunity_type === 'Placement'),
      page: 'placements' as const,
      icon: Briefcase,
    },
  ];

  // Unified Live Radar Feed
  const radarItems = useMemo(() => {
    return [
      ...placements.map((p) => ({
        key: `p-${p.id}`,
        id: p.id,
        type: 'placement' as const,
        title: `${p.company_name} — ${p.role}`,
        sub: `${p.package_lpa} · ${p.drive_type}`,
        date: p.drive_date,
        status: p.status,
        link: p.apply_link,
        eligible: isEligibleForPlacement(p, currentUser),
      })),
      ...scholarships.map((s) => ({
        key: `s-${s.id}`,
        id: s.id,
        type: 'scholarship' as const,
        title: s.title,
        sub: `${s.provider} · ${s.amount}`,
        date: s.deadline,
        status: s.status,
        link: s.apply_link,
        eligible: true,
      })),
      ...courses.map((c) => ({
        key: `c-${c.id}`,
        id: c.id,
        type: 'course' as const,
        title: c.course_name,
        sub: `${c.provider} · ${c.duration}`,
        date: c.deadline,
        status: c.status,
        link: c.apply_link,
        eligible: true,
      })),
    ].sort((a, b) => a.date.localeCompare(b.date));
  }, [placements, scholarships, courses, currentUser]);

  // Mini quiz current question
  const miniQ = QUIZ_QUESTION_BANK[miniIdx % QUIZ_QUESTION_BANK.length];
  const simEligibleDrives = useMemo(
    () => placements.filter((d) => simCgpa >= d.min_cgpa),
    [placements, simCgpa]
  );

  // SVG Ring calculations
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (readiness / 100) * circumference;

  const quickCommands = [
    {
      label: 'Start Mock',
      sub: 'Live Timer',
      icon: Play,
      onClick: () => tests[0] && setActiveQuizTest(tests[0]),
    },
    {
      label: 'Vacancies',
      sub: `${placements.length} Drives`,
      icon: Briefcase,
      onClick: () => setActivePage('placements'),
    },
    {
      label: 'Courses',
      sub: `${courses.length} Links`,
      icon: BellRing,
      onClick: () => setActivePage('alerts'),
    },
    {
      label: 'My Profile',
      sub: 'Edit Info',
      icon: UserCircle2,
      onClick: () => setActivePage('profile'),
    },
    {
      label: 'AI Studio',
      sub: 'Match & CV',
      icon: Sparkles,
      onClick: () => setCareerToolsOpen(true),
    },
    {
      label: 'Spotlight',
      sub: '⌘K Search',
      icon: Zap,
      onClick: () => setSpotlightOpen(true),
    },
  ];

  return (
    <div className="space-y-5">
      {/* NEXT-GEN SPATIAL OS HERO */}
      <GlassCard className="p-5 sm:p-7 rounded-[28px]" specular={false}>
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          {/* Left: Live Logo + Greeting + Time */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <NextStepLogo size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge isStatus tone="emerald" pulse>
                    Live OS
                  </Badge>
                  <Badge>{currentUser ? getRoleLabel(currentUser.type) : 'Guest'}</Badge>
                  <span className="text-[11px] font-mono text-theme-muted hidden sm:inline">
                    {dateStr} · {timeStr}
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-theme-primary mt-1.5">
                  {greeting}, {currentUser?.name.split(' ')[0] ?? 'Explorer'}
                </h1>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-theme-secondary max-w-2xl leading-relaxed">
              Your living career workspace — track exact course & vacancy links, jump into live
              mock drills, simulate CGPA eligibility, and move step-by-step toward placement.
            </p>

            {/* Quick Command Launch Dock */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pt-1">
              {quickCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <motion.button
                    key={cmd.label}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={cmd.onClick}
                    className="liquid-pill shrink-0 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-left"
                  >
                    <span className="h-8 w-8 rounded-xl bg-black/[0.06] dark:bg-white/10 flex items-center justify-center text-theme-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-xs font-semibold text-theme-primary whitespace-nowrap">
                        {cmd.label}
                      </span>
                      <span className="block text-[10px] text-theme-muted whitespace-nowrap">
                        {cmd.sub}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Live Readiness Ring + Link Pulse */}
          <div className="lg:col-span-4 flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[var(--glass-border-subtle)] lg:pl-6">
            <div className="space-y-2 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                Live OS Pulse
              </p>
              <div className="space-y-1 text-xs font-mono text-theme-secondary">
                <p className="flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-theme-primary" /> {totalViews} link views
                </p>
                <p className="flex items-center gap-1.5">
                  <MousePointerClick className="h-3.5 w-3.5 text-theme-primary" /> {totalClicks}{' '}
                  link clicks
                </p>
                <p className="flex items-center gap-1.5">
                  <ClipboardCheck className="h-3.5 w-3.5 text-theme-primary" />{' '}
                  {registrations.length} tracked apps
                </p>
              </div>
              <button
                onClick={() => setActivePage('profile')}
                className="text-[11px] font-semibold text-theme-primary hover:underline inline-flex items-center gap-1 pt-0.5"
              >
                Boost score <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <button
              onClick={() => setStage('overview')}
              title="Career Readiness Score"
              className="relative h-[106px] w-[106px] shrink-0 flex items-center justify-center group"
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="7"
                  fill="none"
                  className="text-black/[0.08] dark:text-white/10"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: strokeOffset }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="text-zinc-700 dark:text-zinc-200"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-bold text-theme-primary leading-none">
                  {readiness}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-theme-muted mt-1">
                  Ready
                </span>
              </div>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* INTERACTIVE OS STAGE SWITCHER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="liquid-pill inline-flex rounded-full p-1 gap-1 self-start">
          {(
            [
              { id: 'overview', label: 'Career OS Board', icon: Compass },
              { id: 'radar', label: 'Live Vacancy Radar', icon: Radar },
              { id: 'lab', label: 'Interactive Lab', icon: SlidersHorizontal },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = stage === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setStage(t.id)}
                className={`relative px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active
                    ? 'text-white dark:text-zinc-800'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="homeStagePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-zinc-700 dark:bg-zinc-200 shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-mono text-theme-muted hidden md:inline">
          Click any step, card, or link to interact live · Real-time sync
        </span>
      </div>

      {/* STAGE CONTENT */}
      <AnimatePresence mode="wait">
        {stage === 'overview' && (
          <motion.div
            key="stage-overview"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {/* Interactive 5-Step Career Path (Mirrors NextStep Logo!) */}
            <GlassCard className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-theme-primary">
                    Your NextStep Pathway
                  </h2>
                  <p className="text-xs text-theme-muted">
                    Five connected stages — click any milestone to jump straight in
                  </p>
                </div>
                <Badge isStatus tone="emerald">
                  {careerSteps.filter((s) => s.done).length} / 5 Active
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {careerSteps.map((s) => {
                  const Icon = s.icon;
                  return (
                    <motion.button
                      key={s.step}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActivePage(s.page)}
                      className="liquid-subcard rounded-2xl p-4 text-left flex flex-col justify-between gap-3 hover:border-black/25 dark:hover:border-white/30 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-9 w-9 rounded-xl bg-black/[0.06] dark:bg-white/10 flex items-center justify-center text-theme-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        {s.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <span className="text-[10px] font-mono text-theme-muted">
                            0{s.step}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-display text-sm font-semibold text-theme-primary">
                          {s.title}
                        </p>
                        <p className="text-[11px] text-theme-muted mt-0.5 truncate">
                          {s.subtitle}
                        </p>
                      </div>
                      {/* Progress bar proportional to step */}
                      <div className="h-1 rounded-full bg-black/[0.08] dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-zinc-700 dark:bg-zinc-200 transition-all duration-500"
                          style={{ width: s.done ? '100%' : '35%' }}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </GlassCard>

            {/* Velocity Chart + Live Activity Stream */}
            <div className="grid lg:grid-cols-12 gap-4 sm:gap-5">
              <GlassCard className="lg:col-span-7 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-theme-primary">
                      {chartMode === 'modules'
                        ? 'Live Portal Records by Category'
                        : 'Minimum CGPA Requirement by Company'}
                    </h3>
                    <p className="text-xs text-theme-muted">
                      {chartMode === 'modules'
                        ? 'Exact real-time counts: total vs. currently active/open'
                        : 'Actual cutoffs from listed campus & off-campus drives'}
                    </p>
                  </div>
                  <div className="liquid-pill inline-flex rounded-full p-0.5">
                    {(
                      [
                        ['modules', 'Categories'],
                        ['cgpa', 'CGPA Cutoffs'],
                      ] as const
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        onClick={() => setChartMode(m)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                          chartMode === m
                            ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
                            : 'text-theme-muted'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartMode === 'modules' ? (
                      <BarChart
                        data={moduleChartData}
                        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                        barGap={4}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}
                        />
                        <XAxis
                          dataKey="name"
                          stroke="#71717a"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          stroke="#71717a"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(113,113,122,0.08)' }}
                          contentStyle={{
                            background:
                              theme === 'dark'
                                ? 'rgba(54, 54, 60, 0.94)'
                                : 'rgba(255, 255, 255, 0.96)',
                            border:
                              theme === 'dark'
                                ? '1px solid rgba(255,255,255,0.18)'
                                : '1px solid rgba(39,39,42,0.12)',
                            borderRadius: '14px',
                            fontSize: '12px',
                            color: theme === 'dark' ? '#f4f4f5' : '#27272a',
                          }}
                        />
                        <Bar
                          dataKey="total"
                          name="Total Records"
                          fill={theme === 'dark' ? '#a1a1aa' : '#a1a1aa'}
                          radius={[8, 8, 2, 2]}
                        />
                        <Bar
                          dataKey="active"
                          name="Active / Open / Verified"
                          fill={theme === 'dark' ? '#e4e4e7' : '#3f3f46'}
                          radius={[8, 8, 2, 2]}
                        />
                      </BarChart>
                    ) : (
                      <BarChart
                        data={placementCgpaData}
                        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}
                        />
                        <XAxis
                          dataKey="name"
                          stroke="#71717a"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 10]}
                          stroke="#71717a"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(113,113,122,0.08)' }}
                          contentStyle={{
                            background:
                              theme === 'dark'
                                ? 'rgba(54, 54, 60, 0.94)'
                                : 'rgba(255, 255, 255, 0.96)',
                            border:
                              theme === 'dark'
                                ? '1px solid rgba(255,255,255,0.18)'
                                : '1px solid rgba(39,39,42,0.12)',
                            borderRadius: '14px',
                            fontSize: '12px',
                            color: theme === 'dark' ? '#f4f4f5' : '#27272a',
                          }}
                        />
                        <Bar
                          dataKey="minCgpa"
                          name="Minimum CGPA"
                          fill={theme === 'dark' ? '#e4e4e7' : '#3f3f46'}
                          radius={[8, 8, 2, 2]}
                        />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              <GlassCard className="lg:col-span-5 p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-theme-primary flex items-center gap-1.5">
                      <Activity className="h-4 w-4" /> Live Activity Stream
                    </h3>
                    <p className="text-xs text-theme-muted">Real-time tracked link opens & clicks</p>
                  </div>
                  <Badge isStatus tone="emerald" pulse>
                    Live
                  </Badge>
                </div>

                <div className="space-y-2 max-h-[228px] overflow-y-auto pr-1">
                  {linkEvents.slice(0, 6).map((ev) => (
                    <button
                      key={ev.id}
                      onClick={() => openDetail(ev.targetType, ev.targetId)}
                      className="w-full liquid-subcard rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:border-black/25 dark:hover:border-white/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-theme-primary truncate">
                          {ev.targetTitle}
                        </p>
                        <p className="text-[11px] text-theme-muted truncate">
                          {ev.userName} ·{' '}
                          {ev.action === 'external_click'
                            ? 'opened official link'
                            : ev.action === 'copy_link'
                            ? 'copied direct link'
                            : 'viewed details'}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-theme-muted shrink-0">
                        {ev.trackingCode}
                      </span>
                    </button>
                  ))}
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}

        {stage === 'radar' && (
          <motion.div
            key="stage-radar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <GlassCard className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-theme-primary">
                    Live Deadline & Vacancy Radar
                  </h2>
                  <p className="text-xs text-theme-muted">
                    Open exact courses, scholarships, or vacancies directly with click tracking
                  </p>
                </div>
                <Badge isStatus tone="amber" pulse>
                  {radarItems.length} Tracked Links
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {radarItems.slice(0, 9).map((item) => (
                  <div
                    key={item.key}
                    className="liquid-subcard rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="capitalize">{item.type}</Badge>
                        <Badge
                          isStatus
                          tone={statusTone(item.status)}
                          pulse={item.status === 'Closing' || item.status === 'Open'}
                        >
                          {getCountdownText(item.date)}
                        </Badge>
                      </div>
                      <button
                        onClick={() => openDetail(item.type, item.id)}
                        className="text-left block w-full group"
                      >
                        <p className="text-sm font-semibold text-theme-primary truncate group-hover:underline">
                          {item.title}
                        </p>
                      </button>
                      <p className="text-xs text-theme-muted truncate">{item.sub}</p>
                      <p className="text-[10px] font-mono text-theme-muted">
                        Deadline: {formatDate(item.date)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.link ? (
                        <a
                          href={buildTrackedExternalUrl(item.link, getTrackingCode(item.type, item.id))}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            recordLinkEvent(
                              item.type,
                              item.id,
                              item.title,
                              'external_click',
                              buildTrackedExternalUrl(item.link, getTrackingCode(item.type, item.id))
                            )
                          }
                          className="liquid-btn-primary flex-1 py-2 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" /> Open Direct
                        </a>
                      ) : (
                        <button
                          onClick={() => openDetail(item.type, item.id)}
                          className="liquid-btn-primary flex-1 py-2 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" /> View Details
                        </button>
                      )}
                      <button
                        onClick={() => copyTrackedLink(item.type, item.id, item.title)}
                        title="Copy tracked link"
                        className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-primary"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => openDetail(item.type, item.id)}
                        title="Open details"
                        className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-primary"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {stage === 'lab' && (
          <motion.div
            key="stage-lab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid lg:grid-cols-12 gap-5"
          >
            {/* Interactive Live Mini-Quiz right on the Homepage */}
            <GlassCard className="lg:col-span-7 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-theme-primary">
                    Live Aptitude Warmup
                  </h2>
                  <p className="text-xs text-theme-muted">
                    Instant interactive practice directly on the homepage
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{miniQ.category}</Badge>
                  <Badge isStatus tone={streak > 0 ? 'emerald' : 'slate'}>
                    Streak: {streak}
                  </Badge>
                </div>
              </div>

              <p className="text-sm sm:text-base font-semibold text-theme-primary leading-relaxed">
                {miniQ.prompt}
              </p>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {miniQ.options.map((opt, idx) => {
                  const answered = miniChoice !== null;
                  const chosen = miniChoice === idx;
                  const correct = idx === miniQ.correctIndex;
                  return (
                    <button
                      key={opt}
                      disabled={answered}
                      onClick={() => {
                        setMiniChoice(idx);
                        if (correct) setStreak((s) => s + 1);
                        else setStreak(0);
                      }}
                      className={`rounded-2xl px-4 py-3 text-left text-xs sm:text-sm border transition-all ${
                        answered && correct
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-theme-primary font-semibold'
                          : answered && chosen && !correct
                          ? 'bg-rose-500/15 border-rose-500/40 text-theme-primary'
                          : 'liquid-pill text-theme-secondary hover:text-theme-primary'
                      }`}
                    >
                      <span className="font-mono font-bold mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {miniChoice !== null && (
                <div className="liquid-subcard rounded-2xl p-3.5 text-xs text-theme-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p>{miniQ.explanation}</p>
                  <button
                    onClick={() => {
                      setMiniChoice(null);
                      setMiniIdx((i) => i + 1);
                    }}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold shrink-0"
                  >
                    Next Question →
                  </button>
                </div>
              )}
            </GlassCard>

            {/* Interactive CGPA Eligibility Simulator */}
            <GlassCard className="lg:col-span-5 p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-theme-primary">
                  CGPA Eligibility Simulator
                </h2>
                <p className="text-xs text-theme-muted">
                  Drag the slider to preview which drives unlock live
                </p>
              </div>

              <div className="liquid-subcard rounded-2xl p-4 space-y-3">
                <div className="flex items-end justify-between">
                  <span className="text-xs text-theme-muted">Simulated CGPA</span>
                  <span className="font-display text-3xl font-bold text-theme-primary">
                    {simCgpa.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={10}
                  step={0.05}
                  value={simCgpa}
                  onChange={(e) => setSimCgpa(Number(e.target.value))}
                  className="w-full accent-zinc-700 dark:accent-zinc-200 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-theme-muted">
                  <span>5.0</span>
                  <span>7.5</span>
                  <span>10.0</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-theme-secondary">Matching Vacancies</span>
                  <Badge isStatus tone={simEligibleDrives.length > 0 ? 'emerald' : 'amber'}>
                    {simEligibleDrives.length} / {placements.length} Eligible
                  </Badge>
                </div>
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {placements.map((d) => {
                    const ok = simCgpa >= d.min_cgpa;
                    return (
                      <button
                        key={d.id}
                        onClick={() => openDetail('placement', d.id)}
                        className="w-full liquid-subcard rounded-xl px-3 py-2 flex items-center justify-between text-xs text-left"
                      >
                        <span className="truncate font-medium text-theme-primary">
                          {d.company_name}
                        </span>
                        <Badge isStatus tone={ok ? 'emerald' : 'slate'}>
                          {ok ? 'Unlocked' : `≥ ${d.min_cgpa}`}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
