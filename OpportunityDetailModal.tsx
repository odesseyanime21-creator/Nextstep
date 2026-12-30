import React from 'react';
import {
  Activity,
  Briefcase,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  GraduationCap,
  Link2,
  MapPin,
  MousePointerClick,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { SheetModal } from './SheetModal';
import { Badge, statusTone } from './Badge';
import {
  buildTrackedExternalUrl,
  formatDate,
  getDirectTrackingUrl,
  getTrackingCode,
  isEligibleForPlacement,
} from '../utils/helpers';

export const OpportunityDetailModal: React.FC = () => {
  const {
    currentUser,
    activeDetail,
    closeDetail,
    courses,
    scholarships,
    placements,
    registrations,
    getTargetStats,
    recordLinkEvent,
    copyTrackedLink,
    registerForOpportunity,
  } = usePortal();

  if (!activeDetail) return null;

  const { type, id } = activeDetail;
  const code = getTrackingCode(type, id);
  const directUrl = getDirectTrackingUrl(type, id);
  const stats = getTargetStats(type, id);
  const canViewAuditLog = currentUser?.type === 1 || currentUser?.type === 2;

  const course = type === 'course' ? courses.find((c) => c.id === id) : undefined;
  const scholarship = type === 'scholarship' ? scholarships.find((s) => s.id === id) : undefined;
  const placement = type === 'placement' ? placements.find((p) => p.id === id) : undefined;

  const title =
    placement?.company_name ?? course?.course_name ?? scholarship?.title ?? `Item #${id}`;
  const subtitle = placement
    ? `${placement.role} · ${placement.drive_type}`
    : course
    ? `${course.provider} · ${course.domain}`
    : scholarship
    ? `${scholarship.provider} · ${scholarship.category} Scholarship`
    : 'Record not found';

  const officialRawUrl =
    placement?.apply_link ?? course?.apply_link ?? scholarship?.apply_link ?? '';
  const trackedOfficialUrl = buildTrackedExternalUrl(officialRawUrl, code);

  const alreadyRegistered = registrations.some(
    (r) =>
      r.user_id === currentUser?.id &&
      r.opportunity_id === id &&
      ((type === 'placement' && r.opportunity_type === 'Placement') ||
        (type === 'course' && r.opportunity_type === 'Course') ||
        (type === 'scholarship' && r.opportunity_type === 'Scholarship'))
  );

  const missing = !course && !scholarship && !placement;

  return (
    <SheetModal
      open={Boolean(activeDetail)}
      onClose={closeDetail}
      title={title}
      subtitle={subtitle}
      maxWidth="max-w-2xl"
    >
      {missing ? (
        <div className="py-10 text-center space-y-2">
          <p className="font-semibold text-theme-primary">Direct link target not found</p>
          <p className="text-xs text-theme-muted">
            This {type} (ID #{id}) may have been removed or updated.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Status + Tracking ID */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={type === 'placement' ? 'violet' : type === 'course' ? 'cyan' : 'amber'}>
                {type === 'placement' ? (
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3 w-3" /> Vacancy
                  </span>
                ) : type === 'course' ? (
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" /> Course
                  </span>
                ) : (
                  'Scholarship'
                )}
              </Badge>
              <Badge
                isStatus
                tone={statusTone(
                  placement?.status ?? course?.status ?? scholarship?.status ?? 'Open'
                )}
                pulse={
                  placement?.status === 'Open' ||
                  course?.status === 'Closing' ||
                  scholarship?.status === 'Closing'
                }
              >
                {placement?.status ?? course?.status ?? scholarship?.status}
              </Badge>
              <Badge tone="indigo">
                <span className="font-mono">ID: {code}</span>
              </Badge>
            </div>

            {placement && currentUser?.type === 3 && (
              <Badge isStatus tone={isEligibleForPlacement(placement, currentUser) ? 'emerald' : 'amber'}>
                {isEligibleForPlacement(placement, currentUser)
                  ? 'You Are Eligible'
                  : `Criteria: CGPA ≥ ${placement.min_cgpa}`}
              </Badge>
            )}
          </div>

          {/* Core Details Box */}
          <div className="liquid-subcard rounded-2xl p-4 grid sm:grid-cols-2 gap-3 text-xs">
            {placement && (
              <>
                <div>
                  <p className="text-theme-muted">Package (CTC)</p>
                  <p className="font-mono text-sm font-bold text-theme-primary mt-0.5">
                    {placement.package_lpa}
                  </p>
                </div>
                <div>
                  <p className="text-theme-muted">Drive Date</p>
                  <p className="font-mono text-sm font-semibold text-theme-primary mt-0.5 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-theme-primary" />
                    {formatDate(placement.drive_date)}
                  </p>
                </div>
                {placement.location && (
                  <div>
                    <p className="text-theme-muted">Venue / Location</p>
                    <p className="font-medium text-theme-primary mt-0.5 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-theme-primary shrink-0" />
                      {placement.location}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-theme-muted">Allowed Branches</p>
                  <p className="font-mono font-semibold text-theme-primary mt-0.5">
                    {placement.allowed_branches.join(', ')}
                  </p>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-[var(--glass-border-subtle)]">
                  <p className="text-theme-muted">Eligibility Criteria</p>
                  <p className="text-theme-primary font-medium mt-0.5">{placement.eligibility}</p>
                </div>
              </>
            )}

            {course && (
              <>
                <div>
                  <p className="text-theme-muted">Duration & Mode</p>
                  <p className="font-semibold text-theme-primary mt-0.5">
                    {course.duration} · {course.mode}
                  </p>
                </div>
                <div>
                  <p className="text-theme-muted">Enrollment Deadline</p>
                  <p className="font-mono font-semibold text-theme-primary mt-0.5">
                    {formatDate(course.deadline)}
                  </p>
                </div>
                <div>
                  <p className="text-theme-muted">Eligibility</p>
                  <p className="font-medium text-theme-primary mt-0.5">{course.eligibility}</p>
                </div>
                <div>
                  <p className="text-theme-muted">Outcome / Benefit</p>
                  <p className="font-semibold text-theme-primary mt-0.5">
                    {course.benefit}
                  </p>
                </div>
              </>
            )}

            {scholarship && (
              <>
                <div>
                  <p className="text-theme-muted">Financial Benefit</p>
                  <p className="font-mono text-sm font-bold text-theme-primary mt-0.5">
                    {scholarship.amount}
                  </p>
                </div>
                <div>
                  <p className="text-theme-muted">Application Deadline</p>
                  <p className="font-mono text-sm font-semibold text-theme-primary mt-0.5">
                    {formatDate(scholarship.deadline)}
                  </p>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-[var(--glass-border-subtle)]">
                  <p className="text-theme-muted">Eligibility Rules</p>
                  <p className="font-medium text-theme-primary mt-0.5">{scholarship.eligibility}</p>
                </div>
              </>
            )}
          </div>

          {/* Direct Tracking Link & Official Portal */}
          <div className="liquid-subcard rounded-2xl p-4 space-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5 mb-1.5">
                <Link2 className="h-3.5 w-3.5 text-theme-primary" />
                Direct Shareable Tracking Link
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate text-[11px] font-mono px-3 py-2 rounded-xl bg-white/70 dark:bg-white/[0.05] border border-[var(--glass-border-subtle)] text-theme-primary">
                  {directUrl}
                </code>
                <button
                  onClick={() => copyTrackedLink(type, id, title)}
                  className="liquid-pill px-3.5 py-2 rounded-xl text-xs font-semibold text-theme-primary flex items-center gap-1.5 shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5 mb-1.5">
                <ExternalLink className="h-3.5 w-3.5 text-theme-primary" />
                Official External Portal (Tracked)
              </p>
              {trackedOfficialUrl ? (
                <code className="block truncate text-[11px] font-mono px-3 py-2 rounded-xl bg-white/70 dark:bg-white/[0.05] border border-[var(--glass-border-subtle)] text-theme-primary">
                  {trackedOfficialUrl}
                </code>
              ) : (
                <p className="text-xs text-theme-muted">
                  No official URL configured yet — Staff/Admin can add one by editing this item.
                </p>
              )}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {trackedOfficialUrl && (
              <a
                href={trackedOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordLinkEvent(type, id, title, 'external_click', trackedOfficialUrl)
                }
                className="liquid-btn-primary flex-1 py-3 px-5 rounded-full text-sm font-semibold flex items-center justify-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                {type === 'placement'
                  ? 'Open Official Vacancy'
                  : type === 'course'
                  ? 'Open Exact Course'
                  : 'Open Scholarship Portal'}
              </a>
            )}
            <button
              onClick={() =>
                registerForOpportunity(
                  type === 'placement' ? 'Placement' : type === 'course' ? 'Course' : 'Scholarship',
                  id,
                  placement ? `${placement.company_name} — ${placement.role}` : title,
                  type === 'course' ? 'Enrolled' : 'Registered'
                )
              }
              className={`px-5 py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                alreadyRegistered
                  ? 'liquid-pill border-black/35 dark:border-white/35 text-theme-primary'
                  : 'liquid-pill text-theme-primary'
              }`}
            >
              {alreadyRegistered ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Tracked in Portal
                </>
              ) : type === 'course' ? (
                'Mark Enrolled'
              ) : (
                'Save Registration'
              )}
            </button>
          </div>

          {/* Live Link Analytics */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="liquid-subcard rounded-2xl p-3">
              <Eye className="h-4 w-4 text-theme-primary mx-auto mb-1" />
              <p className="font-display text-lg font-bold text-theme-primary">{stats.views}</p>
              <p className="text-[11px] text-theme-muted">Direct Views</p>
            </div>
            <div className="liquid-subcard rounded-2xl p-3">
              <MousePointerClick className="h-4 w-4 text-theme-primary mx-auto mb-1" />
              <p className="font-display text-lg font-bold text-theme-primary">{stats.clicks}</p>
              <p className="text-[11px] text-theme-muted">Link Clicks</p>
            </div>
            <div className="liquid-subcard rounded-2xl p-3">
              <Copy className="h-4 w-4 text-theme-primary mx-auto mb-1" />
              <p className="font-display text-lg font-bold text-theme-primary">{stats.copies}</p>
              <p className="text-[11px] text-theme-muted">Shares / Copies</p>
            </div>
          </div>

          {/* Recent Activity Log for Staff & Admin */}
          {canViewAuditLog && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-theme-primary" />
                Recent Link Tracking Log
              </p>
              {stats.events.length === 0 ? (
                <p className="text-xs text-theme-muted py-2">No link activity recorded yet.</p>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {stats.events.slice(0, 8).map((ev) => (
                    <div
                      key={ev.id}
                      className="liquid-subcard rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-theme-primary">{ev.userName}</span>{' '}
                        <span className="text-theme-muted">
                          {ev.action === 'external_click'
                            ? 'opened official link'
                            : ev.action === 'copy_link'
                            ? 'copied direct link'
                            : 'viewed direct page'}
                        </span>
                      </div>
                      <span className="font-mono text-theme-muted shrink-0">
                        {new Date(ev.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </SheetModal>
  );
};
