import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';
import { SheetModal } from '../components/SheetModal';
import {
  buildTrackedExternalUrl,
  formatDate,
  getTrackingCode,
  isEligibleForPlacement,
} from '../utils/helpers';

export const StudentFeedPage: React.FC = () => {
  const {
    currentUser,
    tests,
    courses,
    scholarships,
    placements,
    bookmarks,
    toggleBookmark,
    alertPrefs,
    updateAlertPrefs,
    updateCurrentStudentProfile,
    registerForOpportunity,
    setActiveQuizTest,
    setActivePage,
    openDetail,
    recordLinkEvent,
    copyTrackedLink,
  } = usePortal();

  const [eligibleOnly, setEligibleOnly] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cgpaDraft, setCgpaDraft] = useState(String(currentUser?.cgpa ?? 8.45));
  const [branchDraft, setBranchDraft] = useState(currentUser?.branch ?? 'ICB');

  const feedDrives = useMemo(
    () =>
      placements.filter((d) =>
        eligibleOnly ? isEligibleForPlacement(d, currentUser) : true
      ),
    [placements, eligibleOnly, currentUser]
  );

  return (
    <div className="space-y-5">
      {/* Personalized Academic Header */}
      <GlassCard className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge tone="cyan">Auto-Eligibility Engine</Badge>
              <Badge tone="emerald">
                {currentUser?.branch ?? 'ICB'} · Sem {currentUser?.semester ?? 7} · CGPA{' '}
                {currentUser?.cgpa?.toFixed(2) ?? '8.45'}
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-bold text-theme-primary">
              Student Career Feed
            </h1>
            <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
              Personalized opportunities matched against your branch & CGPA in real time
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setEligibleOnly((v) => !v)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                eligibleOnly
                  ? 'bg-zinc-700 text-white border-zinc-700 dark:bg-zinc-200 dark:text-zinc-800 dark:border-white'
                  : 'liquid-pill text-theme-secondary'
              }`}
            >
              {eligibleOnly ? 'Showing: Eligible Only ✓' : 'Showing: All Opportunities'}
            </button>
            <button
              onClick={() => setActivePage('profile')}
              className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
            >
              Edit Student Details
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="liquid-pill px-4 py-2 rounded-full text-xs font-semibold text-theme-primary flex items-center gap-1.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-theme-primary" /> Alert Settings
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 4-Quadrant Mixed Opportunity Feed (matches PDF Fig 4.6) */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Aptitude Highlight */}
        {tests.slice(0, 1).map((t) => {
          const bk = `test-${t.id}`;
          return (
            <GlassCard key={bk} className="p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge tone="cyan">Aptitude Test</Badge>
                <button
                  onClick={() => toggleBookmark(bk, t.title)}
                  className="text-theme-muted hover:text-theme-primary"
                >
                  <Bookmark
                    className={`h-4 w-4 ${bookmarks.includes(bk) ? 'fill-current text-theme-primary' : ''}`}
                  />
                </button>
              </div>
              <h3 className="font-display text-lg font-semibold text-theme-primary">{t.title}</h3>
              <p className="text-xs text-theme-muted mt-1">
                {t.duration_mins} Mins · {t.total_marks} Marks · Scheduled {formatDate(t.test_date)}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => {
                    registerForOpportunity('Aptitude Test', t.id, t.title, 'Registered');
                    setActiveQuizTest(t);
                  }}
                  className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Start Test
                </button>
                <button
                  onClick={() => toggleBookmark(bk, t.title)}
                  className="liquid-pill px-4 py-2 rounded-full text-xs font-semibold text-theme-secondary"
                >
                  Bookmark
                </button>
              </div>
            </GlassCard>
          );
        })}

        {/* Scholarship Highlight */}
        {scholarships.slice(0, 2).map((s) => {
          const bk = `scholarship-${s.id}`;
          return (
            <GlassCard key={bk} className="p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge isStatus tone="amber" pulse={s.status === 'Closing'}>
                  Scholarship Alert
                </Badge>
                <button
                  onClick={() => toggleBookmark(bk, s.title)}
                  className="text-theme-muted hover:text-theme-primary"
                >
                  <Bookmark
                    className={`h-4 w-4 ${bookmarks.includes(bk) ? 'fill-current text-theme-primary' : ''}`}
                  />
                </button>
              </div>
              <h3 className="font-display text-lg font-semibold text-theme-primary">
                {s.title} ({s.amount})
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                Deadline: {formatDate(s.deadline)} · {s.eligibility}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.apply_link ? (
                  <a
                    href={buildTrackedExternalUrl(s.apply_link, getTrackingCode('scholarship', s.id))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordLinkEvent(
                        'scholarship',
                        s.id,
                        s.title,
                        'external_click',
                        buildTrackedExternalUrl(s.apply_link, getTrackingCode('scholarship', s.id))
                      );
                      registerForOpportunity('Scholarship', s.id, s.title, 'Registered');
                    }}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Open Portal
                  </a>
                ) : (
                  <button
                    onClick={() => openDetail('scholarship', s.id)}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Details
                  </button>
                )}
                <button
                  onClick={() => copyTrackedLink('scholarship', s.id, s.title)}
                  className="liquid-pill px-3.5 py-2 rounded-full text-xs font-semibold text-theme-secondary"
                >
                  Copy Link
                </button>
              </div>
            </GlassCard>
          );
        })}

        {/* Course Highlight */}
        {courses.slice(0, 1).map((c) => {
          const bk = `course-${c.id}`;
          return (
            <GlassCard key={bk} className="p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge tone="violet">Course Alert</Badge>
                <button
                  onClick={() => toggleBookmark(bk, c.course_name)}
                  className="text-theme-muted hover:text-theme-primary"
                >
                  <Bookmark
                    className={`h-4 w-4 ${bookmarks.includes(bk) ? 'fill-current text-theme-primary' : ''}`}
                  />
                </button>
              </div>
              <h3 className="font-display text-lg font-semibold text-theme-primary">
                {c.course_name}
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                {c.provider} ({c.duration}) · {c.benefit}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.apply_link ? (
                  <a
                    href={buildTrackedExternalUrl(c.apply_link, getTrackingCode('course', c.id))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordLinkEvent(
                        'course',
                        c.id,
                        c.course_name,
                        'external_click',
                        buildTrackedExternalUrl(c.apply_link, getTrackingCode('course', c.id))
                      );
                      registerForOpportunity('Course', c.id, c.course_name, 'Enrolled');
                    }}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Open Exact Course
                  </a>
                ) : (
                  <button
                    onClick={() => openDetail('course', c.id)}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Details
                  </button>
                )}
                <button
                  onClick={() => copyTrackedLink('course', c.id, c.course_name)}
                  className="liquid-pill px-3.5 py-2 rounded-full text-xs font-semibold text-theme-secondary"
                >
                  Copy Link
                </button>
              </div>
            </GlassCard>
          );
        })}

        {/* Eligible Placement Drives */}
        {feedDrives.map((d) => {
          const ok = isEligibleForPlacement(d, currentUser);
          return (
            <GlassCard key={`drive-${d.id}`} className="p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge tone="emerald">Placement Drive</Badge>
                <Badge isStatus tone={ok ? 'emerald' : 'amber'}>
                  {ok ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Eligible
                    </span>
                  ) : (
                    `Min ${d.min_cgpa} CGPA`
                  )}
                </Badge>
              </div>
              <h3 className="font-display text-lg font-semibold text-theme-primary">
                {d.company_name} — {d.role}
              </h3>
              <p className="text-xs text-theme-muted mt-1">
                {d.package_lpa} · Drive: {formatDate(d.drive_date)} · {d.drive_type}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {d.apply_link ? (
                  <a
                    href={buildTrackedExternalUrl(d.apply_link, getTrackingCode('placement', d.id))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordLinkEvent(
                        'placement',
                        d.id,
                        `${d.company_name} — ${d.role}`,
                        'external_click',
                        buildTrackedExternalUrl(d.apply_link, getTrackingCode('placement', d.id))
                      );
                      registerForOpportunity(
                        'Placement',
                        d.id,
                        `${d.company_name} — ${d.role}`,
                        'Registered'
                      );
                    }}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Open Vacancy
                  </a>
                ) : (
                  <button
                    onClick={() => openDetail('placement', d.id)}
                    className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    Details
                  </button>
                )}
                <button
                  onClick={() => copyTrackedLink('placement', d.id, d.company_name)}
                  className="liquid-pill px-3.5 py-2 rounded-full text-xs font-semibold text-theme-secondary"
                >
                  Copy Link
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Alert & CGPA Profile Settings Sheet */}
      <SheetModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Alert Settings & Academic Profile"
        subtitle="Adjust CGPA/branch to test real-time eligibility matching"
      >
        <div className="space-y-5">
          {currentUser?.type === 3 && (
            <div className="liquid-subcard rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Student Profile Matcher
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-theme-muted block mb-1">Branch</label>
                  <select
                    value={branchDraft}
                    onChange={(e) => setBranchDraft(e.target.value)}
                    className="liquid-input w-full rounded-xl px-3 py-2 text-sm"
                  >
                    <option value="ICB">ICB</option>
                    <option value="CSE">CSE</option>
                    <option value="CSD">CSD</option>
                    <option value="ECE">ECE</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-theme-muted block mb-1">CGPA</label>
                  <input
                    type="number"
                    step="0.05"
                    min={0}
                    max={10}
                    value={cgpaDraft}
                    onChange={(e) => setCgpaDraft(e.target.value)}
                    className="liquid-input w-full rounded-xl px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <button
                onClick={() =>
                  updateCurrentStudentProfile({
                    branch: branchDraft,
                    cgpa: Math.min(10, Math.max(0, Number(cgpaDraft) || 0)),
                  })
                }
                className="liquid-btn-primary w-full py-2.5 rounded-full text-xs font-semibold"
              >
                Update Profile & Re-match
              </button>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-theme-primary" /> Notification Channels
            </p>
            {(
              [
                ['email', 'Email Digest Alerts'],
                ['sms', 'SMS Deadline Alerts'],
                ['push', 'PWA Push Notifications'],
                ['closingSoonOnly', 'Urgent Closing-Soon Only'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="liquid-pill rounded-2xl px-4 py-3 flex items-center justify-between cursor-pointer"
              >
                <span className="text-sm text-theme-primary">{label}</span>
                <input
                  type="checkbox"
                  checked={alertPrefs[key]}
                  onChange={(e) =>
                    updateAlertPrefs({ ...alertPrefs, [key]: e.target.checked })
                  }
                  className="h-4 w-4 accent-zinc-700 dark:accent-white"
                />
              </label>
            ))}
          </div>
        </div>
      </SheetModal>
    </div>
  );
};
