import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Copy,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AuroraBackground } from '../components/AuroraBackground';
import { GlassCard } from '../components/GlassCard';
import { NextStepLogo } from '../components/NextStepLogo';
import { UserRoleType } from '../types';

const DEFAULT_CREDENTIALS: {
  role: UserRoleType;
  label: string;
  id: string;
  pass: string;
  alt?: string;
}[] = [
  { role: 1, label: 'Admin', id: 'admin', pass: 'Admin@123' },
  { role: 2, label: 'TPO Staff', id: 'tpo_staff', pass: 'Staff@123' },
  { role: 3, label: 'Student', id: 'student', pass: 'Student@123' },
];

export const LoginPage: React.FC = () => {
  const {
    login,
    registerStudentAccount,
    theme,
    toggleTheme,
    pendingDeepLink,
    pushToast,
    tests,
    courses,
    scholarships,
    placements,
  } = usePortal();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<UserRoleType>(3);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [signup, setSignup] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    usn: '',
    branch: 'ICB',
    semester: 7,
    cgpa: 7.5,
    backlogs: 0,
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(username, password, role);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signup.password || signup.password.length < 6) {
      pushToast({
        title: 'Password too short',
        description: 'Please choose a password with at least 6 characters.',
        tone: 'warning',
      });
      return;
    }
    registerStudentAccount({
      name: signup.name.trim(),
      username: signup.username.trim().toLowerCase(),
      email: signup.email.trim(),
      phone: signup.phone.trim(),
      usn: signup.usn.trim().toUpperCase(),
      branch: signup.branch,
      semester: Number(signup.semester) || 7,
      cgpa: Math.min(10, Math.max(0, Number(signup.cgpa) || 0)),
      backlogs: Math.max(0, Number(signup.backlogs) || 0),
      password: signup.password,
      passing_year: 2027,
      skills: [],
    });
  };

  const copyCred = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    pushToast({ title: `${label} copied`, description: value, tone: 'info' });
  };

  const roleOptions: { type: UserRoleType; label: string }[] = [
    { type: 1, label: 'Admin' },
    { type: 2, label: 'TPO Staff' },
    { type: 3, label: 'Student' },
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-10">
      <AuroraBackground />

      {/* Top right theme switcher */}
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="liquid-pill fixed top-4 right-4 z-20 h-10 w-10 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-theme-primary" />
        ) : (
          <Moon className="h-4 w-4 text-theme-primary" />
        )}
      </button>

      <div className="mx-auto w-full max-w-5xl grid lg:grid-cols-12 gap-6 items-center">
        {/* Left Brand Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex items-center gap-4">
            <NextStepLogo size="xl" />
            <div>
              <div className="inline-flex items-center gap-2 liquid-pill rounded-full px-3 py-1 text-[11px] font-semibold text-theme-primary mb-2">
                <Lock className="h-3 w-3" />
                Protected Access · Sign In Required
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-theme-primary leading-[1.06]">
                NextStep
              </h1>
              <p className="mt-1 text-sm sm:text-base font-medium text-theme-muted">
                Career Guidance & Information Portal
              </p>
            </div>
          </div>

          <p className="text-sm text-theme-secondary max-w-xl leading-relaxed">
            Access to NextStep requires a valid User ID and Password. Students can maintain their
            resume details and search matching jobs, TPO Staff manage upcoming placements, and
            Administrators manage both student and staff profiles.
          </p>

          {/* Live Portal Counts (real data) */}
          <div className="grid grid-cols-3 gap-3 max-w-md">
            <GlassCard className="p-3.5 sm:p-4">
              <GraduationCap className="h-5 w-5 text-theme-primary mb-2" />
              <p className="font-display text-xl sm:text-2xl font-bold text-theme-primary">
                {tests.length}
              </p>
              <p className="text-[11px] text-theme-muted">Aptitude Tests</p>
            </GlassCard>
            <GlassCard className="p-3.5 sm:p-4">
              <Award className="h-5 w-5 text-theme-primary mb-2" />
              <p className="font-display text-xl sm:text-2xl font-bold text-theme-primary">
                {courses.length + scholarships.length}
              </p>
              <p className="text-[11px] text-theme-muted">Courses & Alerts</p>
            </GlassCard>
            <GlassCard className="p-3.5 sm:p-4">
              <Briefcase className="h-5 w-5 text-theme-primary mb-2" />
              <p className="font-display text-xl sm:text-2xl font-bold text-theme-primary">
                {placements.length}
              </p>
              <p className="text-[11px] text-theme-muted">Placement Drives</p>
            </GlassCard>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-theme-muted">
            <ShieldCheck className="h-4 w-4 text-theme-primary shrink-0" />
            <span>
              Dept. of IoT & Cyber Security including Block Chain (ICB) · Alva's Institute of
              Engineering & Technology, Moodbidri · VTU Belagavi
            </span>
          </div>
        </motion.div>

        {/* Right Strict Login Panel */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <GlassCard className="p-6 sm:p-7 rounded-[30px]" specular={false}>
            {pendingDeepLink && (
              <div className="mb-4 rounded-2xl px-3.5 py-2.5 liquid-subcard text-xs text-theme-primary font-medium flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Sign in with your ID &amp; password to open{' '}
                  <strong className="capitalize">
                    {pendingDeepLink.type} #{pendingDeepLink.id}
                  </strong>
                  .
                </span>
              </div>
            )}

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 liquid-pill rounded-2xl p-1 mb-5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                  mode === 'signup'
                    ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" /> New Student
              </button>
            </div>

            {mode === 'login' ? (
              <>
                <div className="flex items-center gap-3 mb-5">
                  <NextStepLogo size="md" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-theme-primary">
                      Sign in to NextStep
                    </h2>
                    <p className="text-xs text-theme-muted">
                      Enter your assigned ID &amp; password
                    </p>
                  </div>
                </div>

                {/* Role Selector Pill */}
                <div className="grid grid-cols-3 gap-1.5 liquid-pill rounded-2xl p-1.5 mb-4">
                  {roleOptions.map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => setRole(opt.type)}
                      className={`py-2 px-2 rounded-xl text-center transition-all ${
                        role === opt.type
                          ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                          : 'text-theme-muted hover:text-theme-primary'
                      }`}
                    >
                      <p className="text-xs font-semibold leading-none">{opt.label}</p>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      User ID (Username, Email, or USN) *
                    </label>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="liquid-input w-full rounded-2xl px-4 py-3 text-sm"
                      placeholder="Enter your ID"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="liquid-input w-full rounded-2xl pl-4 pr-11 py-3 text-sm"
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                      >
                        {showPass ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="liquid-btn-primary w-full py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 mt-1"
                  >
                    <Lock className="h-4 w-4" /> Sign In <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Default ID & Password Reference Card */}
                <div className="mt-5 pt-4 border-t border-[var(--glass-border-subtle)] space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                    <Sparkles className="h-3.5 w-3.5" />
                    Default ID &amp; Password
                  </div>
                  <div className="space-y-1.5">
                    {DEFAULT_CREDENTIALS.map((cred) => (
                      <div
                        key={cred.label}
                        className="liquid-subcard rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-theme-primary w-16 shrink-0">
                            {cred.label}
                          </span>
                          <span className="font-mono text-[11px] text-theme-secondary truncate">
                            ID: <strong>{cred.id}</strong>
                            {cred.alt ? ` / ${cred.alt}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <code className="font-mono text-[11px] text-theme-primary bg-white/70 dark:bg-white/10 px-2 py-0.5 rounded-md border border-[var(--glass-border-subtle)]">
                            {cred.pass}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyCred(`${cred.label} ID`, cred.id)}
                            title="Copy ID"
                            className="text-theme-muted hover:text-theme-primary"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleSignup} className="space-y-3">
                <div className="mb-2">
                  <h2 className="font-display text-lg font-bold text-theme-primary">
                    Student Registration
                  </h2>
                  <p className="text-xs text-theme-muted">
                    Create your personal ID and password (min 6 characters)
                  </p>
                </div>
                <input
                  required
                  value={signup.name}
                  onChange={(e) => setSignup({ ...signup, name: e.target.value })}
                  placeholder="Full Name *"
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    required
                    value={signup.username}
                    onChange={(e) => setSignup({ ...signup, username: e.target.value })}
                    placeholder="Choose ID / Username *"
                    className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={signup.usn}
                    onChange={(e) => setSignup({ ...signup, usn: e.target.value })}
                    placeholder="USN *"
                    className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase"
                  />
                </div>
                <input
                  required
                  type="email"
                  value={signup.email}
                  onChange={(e) => setSignup({ ...signup, email: e.target.value })}
                  placeholder="Email Address *"
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={signup.branch}
                    onChange={(e) => setSignup({ ...signup, branch: e.target.value })}
                    className="liquid-input rounded-xl px-2.5 py-2.5 text-xs"
                  >
                    <option value="ICB">ICB</option>
                    <option value="CSE">CSE</option>
                    <option value="CSD">CSD</option>
                    <option value="ECE">ECE</option>
                  </select>
                  <input
                    type="number"
                    step="0.05"
                    min={0}
                    max={10}
                    value={signup.cgpa}
                    onChange={(e) => setSignup({ ...signup, cgpa: Number(e.target.value) })}
                    placeholder="CGPA"
                    className="liquid-input rounded-xl px-2.5 py-2.5 text-xs font-mono"
                  />
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={signup.backlogs}
                    onChange={(e) => setSignup({ ...signup, backlogs: Number(e.target.value) })}
                    placeholder="Backlogs"
                    className="liquid-input rounded-xl px-2.5 py-2.5 text-xs font-mono"
                  />
                </div>
                <input
                  required
                  type="password"
                  value={signup.password}
                  onChange={(e) => setSignup({ ...signup, password: e.target.value })}
                  placeholder="Create Password (min 6 chars) *"
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 mt-1"
                >
                  Create Student Account <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};
