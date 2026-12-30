import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  MapPin,
  MousePointerClick,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge, statusTone } from '../components/Badge';
import { SheetModal } from '../components/SheetModal';
import { PlacementDrive } from '../types';
import {
  buildTrackedExternalUrl,
  computeResumeMatch,
  formatDate,
  getTrackingCode,
  parsePackageMaxLpa,
} from '../utils/helpers';

export const PlacementsPage: React.FC = () => {
  const {
    currentUser,
    placements,
    registrations,
    addPlacement,
    updatePlacement,
    deletePlacement,
    registerForOpportunity,
    openDetail,
    recordLinkEvent,
    copyTrackedLink,
    getTargetStats,
    setActivePage,
    pushToast,
  } = usePortal();

  const canManage = currentUser?.type === 1 || currentUser?.type === 2;
  const [driveType, setDriveType] = useState<'All' | 'On-Campus' | 'Off-Campus'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Upcoming' | 'Completed'>('All');
  const [matchResumeOnly, setMatchResumeOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'match' | 'date' | 'package'>(
    currentUser?.type === 3 ? 'match' : 'date'
  );
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlacementDrive | null>(null);

  const [form, setForm] = useState({
    company_name: '',
    role: '',
    package_lpa: '6.0 LPA',
    eligibility: 'B.E. >= 6.5 CGPA, 0 Backlogs',
    min_cgpa: 6.5,
    max_backlogs: 0,
    allowed_branches: 'ALL',
    drive_type: 'On-Campus' as 'On-Campus' | 'Off-Campus',
    drive_date: '2027-02-20',
    location: 'AIET Auditorium, Moodbidri',
    apply_link: '',
    status: 'Upcoming' as 'Open' | 'Upcoming' | 'Completed',
  });

  const filtered = useMemo(() => {
    const rows = placements
      .map((p) => ({
        drive: p,
        match: computeResumeMatch(p, currentUser),
      }))
      .filter(({ drive: p, match }) => {
        const typeOk = driveType === 'All' || p.drive_type === driveType;
        const stOk = statusFilter === 'All' || p.status === statusFilter;
        const resumeOk = !matchResumeOnly || match.eligible;
        const q = search.trim().toLowerCase();
        const qOk =
          !q ||
          p.company_name.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.eligibility.toLowerCase().includes(q) ||
          p.allowed_branches.join(' ').toLowerCase().includes(q) ||
          (p.location && p.location.toLowerCase().includes(q));
        return typeOk && stOk && resumeOk && qOk;
      });

    return rows.sort((a, b) => {
      if (sortBy === 'match') return b.match.score - a.match.score;
      if (sortBy === 'package') {
        return parsePackageMaxLpa(b.drive.package_lpa) - parsePackageMaxLpa(a.drive.package_lpa);
      }
      return a.drive.drive_date.localeCompare(b.drive.drive_date);
    });
  }, [placements, currentUser, driveType, statusFilter, matchResumeOnly, sortBy, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      company_name: '',
      role: '',
      package_lpa: '6.0 LPA',
      eligibility: 'B.E. >= 6.5 CGPA, 0 Backlogs',
      min_cgpa: 6.5,
      max_backlogs: 0,
      allowed_branches: 'ALL',
      drive_type: 'On-Campus',
      drive_date: '2027-02-20',
      location: 'AIET Auditorium, Moodbidri',
      apply_link: '',
      status: 'Upcoming',
    });
    setModalOpen(true);
  };

  const openEdit = (d: PlacementDrive) => {
    setEditing(d);
    setForm({
      company_name: d.company_name,
      role: d.role,
      package_lpa: d.package_lpa,
      eligibility: d.eligibility,
      min_cgpa: d.min_cgpa,
      max_backlogs: d.max_backlogs ?? 0,
      allowed_branches: d.allowed_branches.join(', '),
      drive_type: d.drive_type,
      drive_date: d.drive_date,
      location: d.location ?? '',
      apply_link: d.apply_link ?? '',
      status: d.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      company_name: form.company_name.trim(),
      role: form.role.trim(),
      package_lpa: form.package_lpa.trim(),
      eligibility: form.eligibility.trim(),
      min_cgpa: Number(form.min_cgpa) || 0,
      max_backlogs: Number(form.max_backlogs) || 0,
      allowed_branches: form.allowed_branches
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
      drive_type: form.drive_type,
      drive_date: form.drive_date,
      location: form.location.trim(),
      apply_link: form.apply_link.trim(),
      status: form.status,
    };

    if (editing) {
      updatePlacement(editing.id, payload);
    } else {
      addPlacement(payload);
    }
    setModalOpen(false);
  };

  const isRegistered = (driveId: number) =>
    registrations.some(
      (r) =>
        r.user_id === currentUser?.id &&
        r.opportunity_type === 'Placement' &&
        r.opportunity_id === driveId
    );

  const copyPageLink = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    pushToast({ title: 'Placements page link copied', description: window.location.href, tone: 'info' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-theme-primary">
            Campus & Off-Campus Placement Drives
          </h1>
          <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
            {canManage
              ? 'Staff & Admin can add, edit, update status, and manage upcoming placement drives.'
              : 'Real-time eligibility matched against your profile details · register in one click.'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={copyPageLink}
            className="liquid-pill px-3.5 py-2.5 rounded-full text-xs font-semibold text-theme-secondary flex items-center gap-1.5"
          >
            <Link2 className="h-3.5 w-3.5 text-theme-primary" /> Share Link
          </button>
          {canManage && (
            <button
              onClick={openCreate}
              className="liquid-btn-primary px-4 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> New Drive
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          {(['All', 'On-Campus', 'Off-Campus'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setDriveType(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                driveType === t
                  ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                  : 'liquid-pill text-theme-muted hover:text-theme-primary'
              }`}
            >
              {t}
            </button>
          ))}
          <span className="w-px h-5 bg-[var(--glass-border-subtle)] mx-1 shrink-0" />
          {(['All', 'Open', 'Upcoming', 'Completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
                  : 'liquid-pill text-theme-muted hover:text-theme-primary'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative lg:ml-auto lg:w-64">
          <Search className="h-4 w-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, role, venue..."
            className="liquid-input w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Resume-Aware Smart Job Search Bar */}
      {currentUser?.type === 3 && (
        <GlassCard className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-semibold text-theme-primary flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Resume-Based Job Matching Active
            </p>
            <p className="text-[11px] text-theme-muted truncate">
              Matching against: {currentUser.branch} · CGPA {currentUser.cgpa?.toFixed(2) ?? '—'} ·{' '}
              {(currentUser.skills ?? []).slice(0, 4).join(', ') || 'Add skills in /profile'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setMatchResumeOnly((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                matchResumeOnly
                  ? 'bg-zinc-700 text-white border-zinc-700 dark:bg-zinc-200 dark:text-zinc-800'
                  : 'liquid-pill text-theme-primary'
              }`}
            >
              {matchResumeOnly ? 'Eligible Only ✓' : 'Match My Resume'}
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'match' | 'date' | 'package')}
              className="liquid-input rounded-full px-3 py-1.5 text-xs font-semibold"
              aria-label="Sort placement drives"
            >
              <option value="match">Sort: Best Match</option>
              <option value="date">Sort: Drive Date</option>
              <option value="package">Sort: Highest Package</option>
            </select>
            <button
              onClick={() => setActivePage('profile')}
              className="text-xs font-semibold text-theme-primary hover:underline px-1"
            >
              Edit Resume →
            </button>
          </div>
        </GlassCard>
      )}

      {/* Drive Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(({ drive: d, match }) => {
          const eligible = match.eligible;
          const regDone = isRegistered(d.id);
          const stats = getTargetStats('placement', d.id);
          const code = getTrackingCode('placement', d.id);
          const trackedHref = buildTrackedExternalUrl(d.apply_link, code);
          return (
            <GlassCard key={d.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="h-11 w-11 rounded-2xl bg-black/[0.06] dark:bg-white/10 border border-[var(--glass-border-subtle)] flex items-center justify-center font-display font-bold text-sm text-theme-primary">
                    {d.company_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <span className="text-[10px] font-mono text-theme-muted">{code}</span>
                    <Badge tone="indigo">{d.drive_type}</Badge>
                    <Badge isStatus tone={statusTone(d.status)} pulse={d.status === 'Open'}>
                      {d.status}
                    </Badge>
                  </div>
                </div>

                <div>
                  <button onClick={() => openDetail('placement', d.id)} className="text-left group">
                    <h3 className="font-display text-lg font-semibold text-theme-primary leading-tight group-hover:underline">
                      {d.company_name}
                    </h3>
                  </button>
                  <p className="text-xs text-theme-secondary flex items-center gap-1.5 mt-0.5">
                    <Briefcase className="h-3.5 w-3.5 text-theme-primary" /> {d.role}
                  </p>
                </div>

                <div className="liquid-subcard rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-theme-muted">Package (CTC)</span>
                    <span className="font-mono font-bold text-theme-primary">
                      {d.package_lpa}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-theme-muted">Drive Date</span>
                    <span className="font-mono text-theme-primary flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-theme-primary" />{' '}
                      {formatDate(d.drive_date)}
                    </span>
                  </div>
                  {d.location && (
                    <div className="flex items-center gap-1.5 text-theme-muted pt-1">
                      <MapPin className="h-3 w-3 shrink-0 text-theme-primary" />
                      <span className="truncate">{d.location}</span>
                    </div>
                  )}
                  <p className="text-theme-secondary pt-1.5 border-t border-[var(--glass-border-subtle)]">
                    {d.eligibility}
                  </p>
                </div>

                {currentUser?.type === 3 && (
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge isStatus tone={eligible ? 'emerald' : 'amber'}>
                        {eligible
                          ? `Eligible · ${match.score}% Match`
                          : `Criteria: CGPA ≥ ${d.min_cgpa}`}
                      </Badge>
                    </div>
                    {match.reasons.length > 0 && (
                      <p className="text-[11px] text-theme-muted truncate">
                        {match.reasons.join(' · ')}
                      </p>
                    )}
                  </div>
                )}

                {/* Staff / Admin inline status switch */}
                {canManage && (
                  <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                    <span className="text-theme-muted font-medium">Quick Status:</span>
                    <select
                      value={d.status}
                      onChange={(e) =>
                        updatePlacement(d.id, {
                          status: e.target.value as 'Open' | 'Upcoming' | 'Completed',
                        })
                      }
                      className="liquid-input rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Open">Open</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                )}
                {/* Live Tracking Strip */}
                <div className="flex items-center justify-between text-[11px] text-theme-muted px-0.5">
                  <span className="inline-flex items-center gap-2 font-mono">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3 text-theme-primary" /> {stats.views}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MousePointerClick className="h-3 w-3 text-theme-primary" />{' '}
                      {stats.clicks}
                    </span>
                  </span>
                  <button
                    onClick={() => copyTrackedLink('placement', d.id, d.company_name)}
                    className="inline-flex items-center gap-1 text-theme-primary hover:underline font-medium"
                  >
                    <Copy className="h-3 w-3" /> Copy Tracked Link
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {trackedHref ? (
                  <a
                    href={trackedHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordLinkEvent(
                        'placement',
                        d.id,
                        `${d.company_name} — ${d.role}`,
                        'external_click',
                        trackedHref
                      );
                      registerForOpportunity(
                        'Placement',
                        d.id,
                        `${d.company_name} — ${d.role}`,
                        'Registered'
                      );
                    }}
                    className={`flex-1 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      regDone
                        ? 'liquid-pill text-theme-primary border-black/30 dark:border-white/35'
                        : 'liquid-btn-primary'
                    }`}
                  >
                    {regDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Open Vacancy
                      </>
                    ) : (
                      <>
                        <ExternalLink className="h-3.5 w-3.5" /> Open Vacancy
                      </>
                    )}
                  </a>
                ) : (
                  <button
                    onClick={() => openDetail('placement', d.id)}
                    className="flex-1 py-2.5 rounded-full text-xs font-semibold liquid-btn-primary"
                  >
                    View Vacancy
                  </button>
                )}
                <button
                  onClick={() => openDetail('placement', d.id)}
                  title="Direct link & tracking stats"
                  className="liquid-pill px-3 py-2.5 rounded-full text-xs font-semibold text-theme-secondary shrink-0"
                >
                  Details
                </button>
                {canManage && (
                  <>
                    <button
                      onClick={() => openEdit(d)}
                      aria-label="Edit placement drive"
                      title="Edit Drive"
                      className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deletePlacement(d.id)}
                      aria-label="Delete drive"
                      title="Delete Drive"
                      className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Add / Edit Placement Modal */}
      <SheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Drive · ${editing.company_name}` : 'Add Upcoming Placement Drive'}
        subtitle="Changes appear live for all eligible students immediately."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Company Name *
              </label>
              <input
                required
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                placeholder="e.g. Infosys SP"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Job Role *
              </label>
              <input
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Systems Engineer"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Package (LPA) *
              </label>
              <input
                required
                value={form.package_lpa}
                onChange={(e) => setForm({ ...form, package_lpa: e.target.value })}
                placeholder="6.5 LPA"
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Min CGPA
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={form.min_cgpa}
                onChange={(e) => setForm({ ...form, min_cgpa: Number(e.target.value) })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Max Backlogs
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={form.max_backlogs}
                onChange={(e) => setForm({ ...form, max_backlogs: Number(e.target.value) })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-theme-secondary mb-1">
              Eligibility Description
            </label>
            <input
              value={form.eligibility}
              onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
              placeholder="B.E. >= 6.5 CGPA, 0 Backlogs"
              className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Allowed Branches
              </label>
              <input
                value={form.allowed_branches}
                onChange={(e) => setForm({ ...form, allowed_branches: e.target.value })}
                placeholder="ALL or ICB, CSE, CSD"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Venue / Location
              </label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="AIET Auditorium / Online"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Drive Type
              </label>
              <select
                value={form.drive_type}
                onChange={(e) =>
                  setForm({ ...form, drive_type: e.target.value as 'On-Campus' | 'Off-Campus' })
                }
                className="liquid-input w-full rounded-xl px-2.5 py-2.5 text-xs"
              >
                <option value="On-Campus">On-Campus</option>
                <option value="Off-Campus">Off-Campus</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Drive Date
              </label>
              <input
                type="date"
                value={form.drive_date}
                onChange={(e) => setForm({ ...form, drive_date: e.target.value })}
                className="liquid-input w-full rounded-xl px-2 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'Open' | 'Upcoming' | 'Completed',
                  })
                }
                className="liquid-input w-full rounded-xl px-2.5 py-2.5 text-xs"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Open">Open</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-theme-secondary mb-1">
              Official Registration / Career Link
            </label>
            <input
              type="text"
              value={form.apply_link}
              onChange={(e) => setForm({ ...form, apply_link: e.target.value })}
              placeholder="https://careers.company.com/..."
              className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold mt-1"
          >
            {editing ? 'Save Drive Changes' : 'Publish Drive'}
          </button>
        </form>
      </SheetModal>
    </div>
  );
};
