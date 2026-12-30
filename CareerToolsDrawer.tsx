import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  Sparkles,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { isEligibleForPlacement } from '../utils/helpers';
import { SheetModal } from './SheetModal';
import { Badge } from './Badge';

const SKILL_CHIPS = ['Cyber Security', 'IoT', 'Blockchain', 'Python', 'Web Dev', 'SQL/DBMS'];

export const CareerToolsDrawer: React.FC = () => {
  const {
    careerToolsOpen,
    setCareerToolsOpen,
    currentUser,
    courses,
    placements,
    quizScores,
    registrations,
    setActivePage,
    pushToast,
  } = usePortal();

  const [tab, setTab] = useState<'recommender' | 'resume'>('recommender');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Cyber Security', 'Python']);

  const toggleSkill = (s: string) => {
    setSelectedSkills((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const matchedCourses = useMemo(() => {
    if (selectedSkills.length === 0) {
      return courses.slice(0, 3).map((course) => ({ course, score: 0 }));
    }
    return courses
      .map((c) => {
        const text = `${c.course_name} ${c.domain} ${c.provider}`.toLowerCase();
        const hits = selectedSkills.filter((sk) =>
          text.includes(sk.toLowerCase().split(' ')[0])
        ).length;
        return { course: c, score: hits };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [courses, selectedSkills]);

  const matchedDrives = useMemo(
    () =>
      placements
        .filter((d) => isEligibleForPlacement(d, currentUser))
        .slice(0, 3),
    [placements, currentUser]
  );

  const avgAccuracy = useMemo(() => {
    if (quizScores.length === 0) return 0;
    return Math.round(
      quizScores.reduce((acc, s) => acc + s.accuracy, 0) / quizScores.length
    );
  }, [quizScores]);

  const myEnrolledCourses = registrations.filter(
    (r) =>
      r.opportunity_type === 'Course' &&
      (!currentUser || currentUser.type !== 3 || r.user_id === currentUser.id)
  );

  return (
    <SheetModal
      open={careerToolsOpen}
      onClose={() => setCareerToolsOpen(false)}
      title="AI Career & Resume Studio"
      subtitle="Personalized course/drive matching & instant resume snapshot"
      maxWidth="max-w-2xl"
    >
      {/* Tab Switcher */}
      <div className="liquid-pill inline-flex rounded-full p-1 mb-5">
        <button
          onClick={() => setTab('recommender')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
            tab === 'recommender'
              ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
              : 'text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Career Recommender
        </button>
        <button
          onClick={() => setTab('resume')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
            tab === 'resume'
              ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
              : 'text-theme-muted hover:text-theme-primary'
          }`}
        >
          <FileText className="h-3.5 w-3.5" /> Resume Snapshot
        </button>
      </div>

      {tab === 'recommender' ? (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold text-theme-muted mb-2">
              Select your target skills to tune recommendations:
            </p>
            <div className="flex flex-wrap gap-2">
              {SKILL_CHIPS.map((sk) => {
                const active = selectedSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    onClick={() => toggleSkill(sk)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-zinc-700 text-white border-zinc-700 dark:bg-zinc-200 dark:text-zinc-800 dark:border-white'
                        : 'liquid-pill text-theme-muted hover:text-theme-primary'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Courses */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
              Recommended Skill Tracks
            </p>
            {matchedCourses.map(({ course, score }) => (
              <div
                key={course.id}
                className="liquid-subcard rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-theme-primary truncate">
                    {course.course_name}
                  </p>
                  <p className="text-xs text-theme-muted truncate">
                    {course.provider} · {course.duration} · {course.domain}
                  </p>
                </div>
                <Badge tone={score > 0 ? 'emerald' : 'cyan'}>
                  {score > 0 ? `${Math.min(98, 72 + score * 12)}% Match` : 'Suggested'}
                </Badge>
              </div>
            ))}
          </div>

          {/* Drives */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
              Best-Fit Placement Drives
            </p>
            {matchedDrives.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setCareerToolsOpen(false);
                  setActivePage('placements');
                }}
                className="w-full liquid-subcard rounded-2xl p-3.5 hover:border-cyan-400/50 flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Briefcase className="h-4 w-4 text-theme-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-theme-primary truncate">
                      {d.company_name} — {d.role}
                    </p>
                    <p className="text-xs text-theme-muted truncate">
                      {d.package_lpa} · Min CGPA {d.min_cgpa}
                    </p>
                  </div>
                </div>
                <Badge isStatus tone="emerald">Eligible</Badge>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="liquid-subcard rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--glass-border-subtle)] pb-4">
              <div>
                <h4 className="font-display text-xl font-bold text-theme-primary">
                  {currentUser?.name ?? 'Student'}
                </h4>
                <p className="text-xs text-theme-muted mt-0.5">
                  {currentUser?.email} · {currentUser?.branch ?? 'ICB'} · AIET, Moodbidri
                </p>
                {currentUser?.usn && (
                  <p className="text-xs font-mono text-theme-primary mt-1">USN: {currentUser.usn}</p>
                )}
              </div>
              <Badge tone="cyan">CGPA: {currentUser?.cgpa?.toFixed(2) ?? '8.45'}</Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl p-3 bg-white/70 dark:bg-white/[0.04] border border-[var(--glass-border-subtle)]">
                <p className="font-display text-lg font-bold text-theme-primary">
                  {quizScores.length}
                </p>
                <p className="text-[11px] text-theme-muted">Mocks Taken</p>
              </div>
              <div className="rounded-2xl p-3 bg-white/70 dark:bg-white/[0.04] border border-[var(--glass-border-subtle)]">
                <p className="font-display text-lg font-bold text-theme-primary">{avgAccuracy}%</p>
                <p className="text-[11px] text-theme-muted">Avg Accuracy</p>
              </div>
              <div className="rounded-2xl p-3 bg-white/70 dark:bg-white/[0.04] border border-[var(--glass-border-subtle)]">
                <p className="font-display text-lg font-bold text-theme-primary">
                  {myEnrolledCourses.length}
                </p>
                <p className="text-[11px] text-theme-muted">Certifications</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted mb-2 flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-theme-primary" /> Core Skills & Focus
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/10 text-theme-primary"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-theme-primary" /> Verified Activity
              </p>
              <ul className="space-y-1.5 text-xs text-theme-secondary">
                {quizScores.slice(0, 2).map((q, i) => (
                  <li key={i}>
                    • {q.testTitle} — Score {q.score}/{q.total} ({q.accuracy}%)
                  </li>
                ))}
                {myEnrolledCourses.slice(0, 2).map((c) => (
                  <li key={c.id}>• Enrolled: {c.opportunity_title}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            onClick={() => {
              window.print();
              pushToast({
                title: 'Resume snapshot ready to print/save PDF',
                tone: 'success',
              });
            }}
            className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" /> Export Resume Snapshot (PDF / Print)
          </button>
        </div>
      )}
    </SheetModal>
  );
};
