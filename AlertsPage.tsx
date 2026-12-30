import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Copy,
  ExternalLink,
  Eye,
  MousePointerClick,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge, statusTone } from '../components/Badge';
import { SheetModal } from '../components/SheetModal';
import {
  buildTrackedExternalUrl,
  formatDate,
  getCountdownText,
  getTrackingCode,
} from '../utils/helpers';

type AlertFilter = 'All' | 'Courses' | 'Scholarships' | 'Closing' | 'Bookmarked';

export const AlertsPage: React.FC = () => {
  const {
    currentUser,
    courses,
    scholarships,
    bookmarks,
    toggleBookmark,
    registerForOpportunity,
    addCourse,
    updateCourse,
    addScholarship,
    updateScholarship,
    deleteCourse,
    deleteScholarship,
    openDetail,
    recordLinkEvent,
    copyTrackedLink,
    getTargetStats,
  } = usePortal();

  const canManage = currentUser?.type === 1 || currentUser?.type === 2;
  const [filter, setFilter] = useState<AlertFilter>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newType, setNewType] = useState<'Scholarship' | 'Course'>('Course');
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    title: '',
    provider: '',
    eligibility: '',
    amountOrBenefit: '',
    deadline: '2027-02-20',
    status: 'Open' as 'Open' | 'Closing' | 'Closed',
    domain: 'Cyber Security',
    duration: '6 Weeks',
    apply_link: '',
  });

  const combined = useMemo(() => {
    const items = [
      ...scholarships.map((s) => ({
        key: `scholarship-${s.id}`,
        id: s.id,
        targetType: 'scholarship' as const,
        kind: 'Scholarship' as const,
        title: s.title,
        provider: s.provider,
        meta: `${s.category} · ${s.eligibility}`,
        benefit: s.amount,
        deadline: s.deadline,
        status: s.status,
        link: s.apply_link ?? '',
        domain: '',
        duration: '',
      })),
      ...courses.map((c) => ({
        key: `course-${c.id}`,
        id: c.id,
        targetType: 'course' as const,
        kind: 'Course' as const,
        title: c.course_name,
        provider: c.provider,
        meta: `${c.domain} · ${c.duration} (${c.mode})`,
        benefit: c.benefit,
        deadline: c.deadline,
        status: c.status,
        link: c.apply_link,
        domain: c.domain,
        duration: c.duration,
      })),
    ];

    return items
      .filter((i) => {
        if (filter === 'Courses' && i.kind !== 'Course') return false;
        if (filter === 'Scholarships' && i.kind !== 'Scholarship') return false;
        if (filter === 'Closing' && i.status !== 'Closing') return false;
        if (filter === 'Bookmarked' && !bookmarks.includes(i.key)) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          i.title.toLowerCase().includes(q) ||
          i.provider.toLowerCase().includes(q) ||
          i.meta.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [courses, scholarships, filter, search, bookmarks]);

  const openCreate = () => {
    setEditingId(null);
    setNewType('Course');
    setForm({
      title: '',
      provider: '',
      eligibility: '',
      amountOrBenefit: '',
      deadline: '2027-02-20',
      status: 'Open',
      domain: 'Cyber Security',
      duration: '6 Weeks',
      apply_link: '',
    });
    setModalOpen(true);
  };

  const openEdit = (item: (typeof combined)[number]) => {
    setEditingId(item.id);
    setNewType(item.kind);
    if (item.kind === 'Course') {
      const c = courses.find((x) => x.id === item.id);
      setForm({
        title: c?.course_name ?? item.title,
        provider: c?.provider ?? item.provider,
        eligibility: c?.eligibility ?? '',
        amountOrBenefit: c?.benefit ?? item.benefit,
        deadline: c?.deadline ?? item.deadline,
        status: c?.status ?? item.status,
        domain: c?.domain ?? 'General',
        duration: c?.duration ?? '6 Weeks',
        apply_link: c?.apply_link ?? '',
      });
    } else {
      const s = scholarships.find((x) => x.id === item.id);
      setForm({
        title: s?.title ?? item.title,
        provider: s?.provider ?? item.provider,
        eligibility: s?.eligibility ?? '',
        amountOrBenefit: s?.amount ?? item.benefit,
        deadline: s?.deadline ?? item.deadline,
        status: s?.status ?? item.status,
        domain: '',
        duration: '',
        apply_link: s?.apply_link ?? '',
      });
    }
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newType === 'Scholarship') {
      const payload = {
        title: form.title.trim(),
        provider: form.provider.trim(),
        category: 'Merit' as const,
        eligibility: form.eligibility.trim(),
        amount: form.amountOrBenefit.trim(),
        deadline: form.deadline,
        status: form.status,
        apply_link: form.apply_link.trim(),
      };
      if (editingId !== null) updateScholarship(editingId, payload);
      else addScholarship(payload);
    } else {
      const payload = {
        course_name: form.title.trim(),
        provider: form.provider.trim(),
        domain: form.domain.trim(),
        duration: form.duration.trim(),
        mode: 'Online' as const,
        eligibility: form.eligibility.trim(),
        benefit: form.amountOrBenefit.trim(),
        deadline: form.deadline,
        status: form.status,
        apply_link: form.apply_link.trim(),
      };
      if (editingId !== null) updateCourse(editingId, payload);
      else addCourse(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-theme-primary">
            Courses & Scholarship Alerts
          </h1>
          <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
            Direct tracked links for every exact course & scholarship · live view/click counter
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="liquid-btn-primary px-4 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" /> New Alert
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {(['All', 'Courses', 'Scholarships', 'Closing', 'Bookmarked'] as AlertFilter[]).map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  filter === f
                    ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                    : 'liquid-pill text-theme-muted hover:text-theme-primary'
                }`}
              >
                {f}
              </button>
            )
          )}
        </div>
        <div className="relative md:ml-auto md:w-64">
          <Search className="h-4 w-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter provider or scheme..."
            className="liquid-input w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {combined.map((item) => {
          const saved = bookmarks.includes(item.key);
          const stats = getTargetStats(item.targetType, item.id);
          const code = getTrackingCode(item.targetType, item.id);
          return (
            <GlassCard key={item.key} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge tone={item.kind === 'Scholarship' ? 'amber' : 'cyan'}>
                      {item.kind}
                    </Badge>
                    <Badge isStatus tone={statusTone(item.status)} pulse={item.status === 'Closing'}>
                      {item.status}
                    </Badge>
                    <span className="text-[10px] font-mono text-theme-muted">{code}</span>
                  </div>
                  <button
                    onClick={() => toggleBookmark(item.key, item.title)}
                    aria-label="Bookmark opportunity"
                    className={`liquid-pill h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                      saved ? 'text-theme-primary border-black/40 dark:border-white/50' : 'text-theme-muted'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div>
                  <button
                    onClick={() => openDetail(item.targetType, item.id)}
                    className="text-left group"
                  >
                    <h3 className="font-display text-base font-semibold text-theme-primary leading-snug group-hover:underline">
                      {item.title}
                    </h3>
                  </button>
                  <p className="text-xs text-theme-muted font-medium mt-0.5">
                    {item.provider}
                  </p>
                </div>

                <p className="text-xs text-theme-secondary leading-relaxed">{item.meta}</p>

                <div className="liquid-subcard rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-theme-primary">
                    {item.benefit}
                  </span>
                  <span className="font-mono text-theme-muted">
                    {formatDate(item.deadline)} · {getCountdownText(item.deadline)}
                  </span>
                </div>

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
                    onClick={() => copyTrackedLink(item.targetType, item.id, item.title)}
                    className="inline-flex items-center gap-1 text-theme-primary hover:underline font-medium"
                  >
                    <Copy className="h-3 w-3" /> Copy Tracked Link
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                {item.link ? (
                  <a
                    href={buildTrackedExternalUrl(item.link, code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordLinkEvent(
                        item.targetType,
                        item.id,
                        item.title,
                        'external_click',
                        buildTrackedExternalUrl(item.link, code)
                      );
                      registerForOpportunity(
                        item.kind === 'Course' ? 'Course' : 'Scholarship',
                        item.id,
                        item.title,
                        item.kind === 'Course' ? 'Enrolled' : 'Registered'
                      );
                    }}
                    className="liquid-btn-primary flex-1 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {item.kind === 'Course' ? 'Open Course' : 'Open Portal'}
                  </a>
                ) : (
                  <button
                    onClick={() => openDetail(item.targetType, item.id)}
                    className="liquid-btn-primary flex-1 py-2.5 rounded-full text-xs font-semibold"
                  >
                    View Details
                  </button>
                )}
                <button
                  onClick={() => openDetail(item.targetType, item.id)}
                  title="Direct link & tracking stats"
                  className="liquid-pill px-3 py-2.5 rounded-full text-xs font-semibold text-theme-secondary"
                >
                  Details
                </button>
                {canManage && (
                  <>
                    <button
                      onClick={() => openEdit(item)}
                      aria-label="Edit alert and link"
                      className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        item.kind === 'Course' ? deleteCourse(item.id) : deleteScholarship(item.id)
                      }
                      aria-label="Delete alert"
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

      {/* Add / Edit Alert Sheet */}
      <SheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingId !== null
            ? `Edit ${newType} & Official Link`
            : 'Publish Course / Scholarship Alert'
        }
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {editingId === null && (
            <div className="grid grid-cols-2 gap-1.5 liquid-pill p-1 rounded-2xl">
              {(['Scholarship', 'Course'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNewType(t)}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    newType === t
                      ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
                      : 'text-theme-muted'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={newType === 'Scholarship' ? 'Scholarship title' : 'Course name'}
            className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            value={form.provider}
            onChange={(e) => setForm({ ...form, provider: e.target.value })}
            placeholder="Provider (e.g. AICTE / IIT Madras)"
            className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            value={form.eligibility}
            onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
            placeholder="Eligibility rules"
            className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            value={form.amountOrBenefit}
            onChange={(e) => setForm({ ...form, amountOrBenefit: e.target.value })}
            placeholder={
              newType === 'Scholarship'
                ? 'Amount (e.g. Rs. 40,000/yr)'
                : 'Benefit (e.g. Free Certificate)'
            }
            className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <div>
            <label className="block text-xs font-semibold text-theme-secondary mb-1">
              Exact Official Course / Apply URL *
            </label>
            <input
              value={form.apply_link}
              onChange={(e) => setForm({ ...form, apply_link: e.target.value })}
              placeholder="https://nptel.ac.in/courses/..."
              className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="liquid-input w-full rounded-xl px-3 py-2.5 text-xs"
            />
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as 'Open' | 'Closing' | 'Closed' })
              }
              className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="Open">Open</option>
              <option value="Closing">Closing</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <button
            type="submit"
            className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold"
          >
            {editingId !== null ? 'Save Changes' : `Publish ${newType}`}
          </button>
        </form>
      </SheetModal>
    </div>
  );
};
