import React, { useMemo, useState } from 'react';
import {
  Mail,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';
import { SheetModal } from '../components/SheetModal';
import { PortalUser, UserRoleType } from '../types';
import { getRoleShort } from '../utils/helpers';

type RoleFilter = 'All' | 3 | 2 | 1;

export const UsersPage: React.FC = () => {
  const { currentUser, users, addUser, updateUser, deleteUser, resetDemoData } = usePortal();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortalUser | null>(null);

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    type: 3 as UserRoleType,
    branch: 'ICB',
    designation: '',
    usn: '',
    semester: 7,
    cgpa: 8.0,
    tenth_pct: 85.0,
    twelfth_pct: 82.0,
    backlogs: 0,
    password: 'password',
  });

  const counts = useMemo(
    () => ({
      all: users.length,
      students: users.filter((u) => u.type === 3).length,
      staff: users.filter((u) => u.type === 2).length,
      admins: users.filter((u) => u.type === 1).length,
    }),
    [users]
  );

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.type !== roleFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.branch.toLowerCase().includes(q) ||
        (u.usn && u.usn.toLowerCase().includes(q))
      );
    });
  }, [users, roleFilter, search]);

  const openCreate = (presetRole: UserRoleType = 3) => {
    setEditing(null);
    setForm({
      name: '',
      username: '',
      email: '',
      phone: '',
      type: presetRole,
      branch: presetRole === 3 ? 'ICB' : 'Training & Placement',
      designation: presetRole === 2 ? 'TPO Coordinator' : '',
      usn: '',
      semester: 7,
      cgpa: 8.0,
      tenth_pct: 85.0,
      twelfth_pct: 82.0,
      backlogs: 0,
      password: presetRole === 1 ? 'Admin@123' : presetRole === 2 ? 'Staff@123' : 'Student@123',
    });
    setModalOpen(true);
  };

  const openEdit = (u: PortalUser) => {
    setEditing(u);
    setForm({
      name: u.name,
      username: u.username,
      email: u.email,
      phone: u.phone ?? '',
      type: u.type,
      branch: u.branch,
      designation: u.designation ?? '',
      usn: u.usn ?? '',
      semester: u.semester ?? 7,
      cgpa: u.cgpa ?? 8.0,
      tenth_pct: u.tenth_pct ?? 85.0,
      twelfth_pct: u.twelfth_pct ?? 82.0,
      backlogs: u.backlogs ?? 0,
      password: u.password || 'password',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const isStudent = form.type === 3;
    const payload = {
      name: form.name.trim(),
      username: form.username.trim().toLowerCase(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      type: form.type,
      branch: form.branch.trim(),
      password: form.password || (isStudent ? 'Student@123' : 'Staff@123'),
      designation: !isStudent ? form.designation.trim() : undefined,
      usn: isStudent ? form.usn.trim().toUpperCase() : undefined,
      semester: isStudent ? Number(form.semester) || 7 : undefined,
      cgpa: isStudent ? Math.min(10, Math.max(0, Number(form.cgpa) || 0)) : undefined,
      tenth_pct: isStudent ? Math.min(100, Math.max(0, Number(form.tenth_pct) || 0)) : undefined,
      twelfth_pct: isStudent ? Math.min(100, Math.max(0, Number(form.twelfth_pct) || 0)) : undefined,
      backlogs: isStudent ? Math.max(0, Number(form.backlogs) || 0) : undefined,
    };

    if (editing) {
      updateUser(editing.id, payload);
    } else {
      addUser({ ...payload, skills: isStudent ? [] : undefined });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-theme-primary">
            Manage Student & Staff Profiles
          </h1>
          <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
            Admin console to add, edit, change roles, and manage both students and TPO staff
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={resetDemoData}
            className="liquid-pill px-3.5 py-2.5 rounded-full text-xs font-semibold text-theme-secondary flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={() => openCreate(2)}
            className="liquid-pill px-3.5 py-2.5 rounded-full text-xs font-semibold text-theme-primary flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> Add Staff
          </button>
          <button
            onClick={() => openCreate(3)}
            className="liquid-btn-primary px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      </div>

      {/* Role Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {(
            [
              ['All', `All (${counts.all})`],
              [3, `Students (${counts.students})`],
              [2, `TPO Staff (${counts.staff})`],
              [1, `Admins (${counts.admins})`],
            ] as const
          ).map(([val, label]) => (
            <button
              key={String(val)}
              onClick={() => setRoleFilter(val)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                roleFilter === val
                  ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                  : 'liquid-pill text-theme-muted hover:text-theme-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative md:ml-auto md:w-64">
          <Search className="h-4 w-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, USN, branch..."
            className="liquid-input w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Profiles Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((u) => (
          <GlassCard key={u.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-2xl bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 flex items-center justify-center font-display font-bold shrink-0">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-theme-primary truncate">{u.name}</p>
                    <p className="text-xs font-mono text-theme-muted truncate">
                      @{u.username}
                      {u.usn ? ` · ${u.usn}` : ''}
                    </p>
                  </div>
                </div>
                <Badge tone={u.type === 1 ? 'rose' : u.type === 2 ? 'violet' : 'emerald'}>
                  {getRoleShort(u.type)}
                </Badge>
              </div>

              <div className="liquid-subcard rounded-xl p-3 text-xs space-y-1.5">
                <p className="text-theme-secondary flex items-center gap-1.5 truncate">
                  <Mail className="h-3.5 w-3.5 text-theme-primary shrink-0" />
                  <span className="truncate">{u.email}</span>
                </p>
                {u.phone && (
                  <p className="text-theme-secondary flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-theme-primary shrink-0" />
                    <span>{u.phone}</span>
                  </p>
                )}
                <p className="font-mono text-theme-muted pt-1 border-t border-[var(--glass-border-subtle)]">
                  {u.type === 3
                    ? `${u.branch} · Sem ${u.semester ?? 7} · CGPA ${u.cgpa?.toFixed(2) ?? '—'} · Backlogs: ${u.backlogs ?? 0}`
                    : `${u.branch}${u.designation ? ` · ${u.designation}` : ''}`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => openEdit(u)}
                className="liquid-pill px-3.5 py-1.5 rounded-full text-xs font-semibold text-theme-primary flex items-center gap-1.5"
              >
                <Pencil className="h-3 w-3" /> Edit Profile
              </button>
              {u.id !== currentUser?.id && (
                <button
                  onClick={() => deleteUser(u.id)}
                  aria-label="Remove profile"
                  className="liquid-pill px-3 py-1.5 rounded-full text-xs font-semibold text-theme-secondary hover:text-theme-primary flex items-center gap-1"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Add / Edit Student or Staff Profile Modal */}
      <SheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `Edit ${getRoleShort(editing.type)} Profile`
            : `Add New ${form.type === 3 ? 'Student' : form.type === 2 ? 'Staff' : 'Admin'} Profile`
        }
        subtitle="Admin can edit both student academic details and staff role info."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-3 gap-1.5 liquid-pill rounded-2xl p-1">
            {(
              [
                [3, 'Student'],
                [2, 'TPO Staff'],
                [1, 'Admin'],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  form.type === t
                    ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800'
                    : 'text-theme-muted hover:text-theme-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Full Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Username *
              </label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Email *
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Branch / Department
              </label>
              <input
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                placeholder={form.type === 3 ? 'ICB / CSE / CSD' : 'Training & Placement'}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Password
              </label>
              <input
                type="text"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          {form.type === 3 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  USN
                </label>
                <input
                  value={form.usn}
                  onChange={(e) => setForm({ ...form, usn: e.target.value })}
                  placeholder="Enter USN"
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  Semester
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  CGPA
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  value={form.cgpa}
                  onChange={(e) => setForm({ ...form, cgpa: Number(e.target.value) })}
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  10th %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={form.tenth_pct}
                  onChange={(e) => setForm({ ...form, tenth_pct: Number(e.target.value) })}
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  12th %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={form.twelfth_pct}
                  onChange={(e) => setForm({ ...form, twelfth_pct: Number(e.target.value) })}
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  Backlogs
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.backlogs}
                  onChange={(e) => setForm({ ...form, backlogs: Number(e.target.value) })}
                  className="liquid-input w-full rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Designation
              </label>
              <input
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                placeholder="e.g. Assistant Professor & TPO Coordinator"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            className="liquid-btn-primary w-full py-3 rounded-full text-sm font-semibold mt-1"
          >
            {editing ? 'Save Profile Changes' : 'Create Profile'}
          </button>
        </form>
      </SheetModal>
    </div>
  );
};
