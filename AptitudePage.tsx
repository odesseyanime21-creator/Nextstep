import React, { useMemo, useState } from 'react';
import {
  Clock,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge, statusTone } from '../components/Badge';
import { SheetModal } from '../components/SheetModal';
import { AptitudeTest, TestCategory, TestStatus } from '../types';
import { formatDate } from '../utils/helpers';

const CATEGORIES: ('All' | TestCategory)[] = [
  'All',
  'Quantitative',
  'Reasoning',
  'Verbal',
  'Technical',
];

export const AptitudePage: React.FC = () => {
  const {
    currentUser,
    tests,
    addTest,
    updateTest,
    deleteTest,
    setActiveQuizTest,
    registerForOpportunity,
  } = usePortal();

  const canManage = currentUser?.type === 1 || currentUser?.type === 2;
  const [category, setCategory] = useState<'All' | TestCategory>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AptitudeTest | null>(null);

  const [form, setForm] = useState({
    title: '',
    syllabus: '',
    category: 'Quantitative' as TestCategory,
    duration_mins: 60,
    total_marks: 50,
    test_date: '2027-01-15',
    status: 'Active' as TestStatus,
  });

  const filtered = useMemo(() => {
    return tests.filter((t) => {
      const catOk = category === 'All' || t.category === category;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.syllabus.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [tests, category, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      syllabus: '',
      category: 'Quantitative',
      duration_mins: 60,
      total_marks: 50,
      test_date: '2027-01-15',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (t: AptitudeTest) => {
    setEditing(t);
    setForm({
      title: t.title,
      syllabus: t.syllabus,
      category: t.category,
      duration_mins: t.duration_mins,
      total_marks: t.total_marks,
      test_date: t.test_date,
      status: t.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateTest(editing.id, form);
    else addTest(form);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-theme-primary">
            Aptitude Tests & Mock Lab
          </h1>
          <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
            Structured quantitative, logical, verbal & technical assessments with live timers
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="liquid-btn-primary px-4 py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" /> New Test
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                  : 'liquid-pill text-theme-muted hover:text-theme-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative md:ml-auto md:w-64">
          <Search className="h-4 w-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search test or syllabus..."
            className="liquid-input w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Desktop Glass Table */}
      <GlassCard className="hidden md:block p-2 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-subtle)] text-[11px] uppercase tracking-wider text-theme-muted">
                <th className="px-4 py-3 font-semibold">Test Title & Syllabus</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Duration / Marks</th>
                <th className="px-4 py-3 font-semibold">Test Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border-subtle)]">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-zinc-700/[0.025] dark:hover:bg-white/[0.03] transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-theme-primary">{t.title}</p>
                    <p className="text-xs text-theme-muted mt-0.5">{t.syllabus}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="violet">{t.category}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-theme-secondary">
                    {t.duration_mins} mins / {t.total_marks} marks
                  </td>
                  <td className="px-4 py-3.5 text-xs text-theme-secondary">
                    {formatDate(t.test_date)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge isStatus tone={statusTone(t.status)} pulse={t.status === 'Active'}>
                      {t.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          registerForOpportunity('Aptitude Test', t.id, t.title, 'Registered');
                          setActiveQuizTest(t);
                        }}
                        className="liquid-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1"
                      >
                        <Play className="h-3 w-3 fill-current" /> Start
                      </button>
                      {canManage && (
                        <>
                          <button
                            onClick={() => openEdit(t)}
                            aria-label="Edit test"
                            className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteTest(t.id)}
                            aria-label="Delete test"
                            className="liquid-pill h-8 w-8 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Mobile Card Stack */}
      <div className="md:hidden space-y-3">
        {filtered.map((t) => (
          <GlassCard key={t.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Badge tone="violet" className="mb-1.5">
                  {t.category}
                </Badge>
                <p className="font-semibold text-sm text-theme-primary">{t.title}</p>
                <p className="text-xs text-theme-muted mt-0.5">{t.syllabus}</p>
              </div>
              <Badge isStatus tone={statusTone(t.status)} pulse={t.status === 'Active'}>
                {t.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-theme-secondary">
              <span>
                {t.duration_mins}m · {t.total_marks} marks
              </span>
              <span>{formatDate(t.test_date)}</span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => {
                  registerForOpportunity('Aptitude Test', t.id, t.title, 'Registered');
                  setActiveQuizTest(t);
                }}
                className="liquid-btn-primary flex-1 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Start Mock Test
              </button>
              {canManage && (
                <>
                  <button
                    onClick={() => openEdit(t)}
                    className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => deleteTest(t.id)}
                    className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Live Quick Practice Preview Panel */}
      <GlassCard className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan">Quick Practice Preview</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-theme-primary font-semibold">
                <Clock className="h-3.5 w-3.5" /> Timer: 59:42
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-theme-primary">
              Q1. A train 150m long passes a pole in 15 seconds. What is the speed of the train
              in km/hr?
            </p>
            <p className="text-xs text-theme-muted font-mono">
              (A) 32 km/hr · (B) 36 km/hr · (C) 40 km/hr · (D) 45 km/hr
            </p>
          </div>
          <button
            onClick={() => tests[0] && setActiveQuizTest(tests[0])}
            className="liquid-btn-primary px-5 py-3 rounded-full text-sm font-semibold shrink-0 flex items-center justify-center gap-2"
          >
            <Play className="h-4 w-4 fill-current" /> Start Mock Test
          </button>
        </div>
      </GlassCard>

      {/* Create/Edit Test Modal / Bottom Sheet */}
      <SheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Aptitude Test' : 'Publish New Aptitude Test'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-theme-secondary mb-1">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="e.g. Quantitative Mock 2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-secondary mb-1">
              Syllabus Topics
            </label>
            <input
              required
              value={form.syllabus}
              onChange={(e) => setForm({ ...form, syllabus: e.target.value })}
              className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="e.g. Probability, Permutations"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as TestCategory })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="Quantitative">Quantitative</option>
                <option value="Reasoning">Reasoning</option>
                <option value="Verbal">Verbal</option>
                <option value="Technical">Technical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TestStatus })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">Mins</label>
              <input
                type="number"
                min={5}
                value={form.duration_mins}
                onChange={(e) => setForm({ ...form, duration_mins: Number(e.target.value) })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">Marks</label>
              <input
                type="number"
                min={5}
                value={form.total_marks}
                onChange={(e) => setForm({ ...form, total_marks: Number(e.target.value) })}
                className="liquid-input w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">Date</label>
              <input
                type="date"
                value={form.test_date}
                onChange={(e) => setForm({ ...form, test_date: e.target.value })}
                className="liquid-input w-full rounded-xl px-2.5 py-2.5 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold mt-2"
          >
            {editing ? 'Save Changes' : 'Publish Test'}
          </button>
        </form>
      </SheetModal>
    </div>
  );
};
