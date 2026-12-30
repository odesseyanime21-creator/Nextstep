import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge, statusTone } from '../components/Badge';
import { RegistrationStatus } from '../types';
import { exportToCsv, formatDate } from '../utils/helpers';

export const RegistrationsPage: React.FC = () => {
  const {
    currentUser,
    registrations,
    updateRegistrationStatus,
    deleteRegistration,
  } = usePortal();

  const canManage = currentUser?.type === 1 || currentUser?.type === 2;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = useMemo(() => {
    return registrations.filter((r) => {
      if (currentUser?.type === 3 && r.user_id !== currentUser.id) return false;
      if (typeFilter !== 'All' && r.opportunity_type !== typeFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        r.ref_code.toLowerCase().includes(q) ||
        r.student_name.toLowerCase().includes(q) ||
        r.opportunity_title.toLowerCase().includes(q)
      );
    });
  }, [registrations, currentUser, search, typeFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-theme-primary">
            Student Registrations & Application Tracker
          </h1>
          <p className="text-xs sm:text-sm text-theme-muted mt-0.5">
            Reference-coded applications across tests, courses, scholarships & drives
          </p>
        </div>
        <button
          onClick={() =>
            exportToCsv(
              'nextstep-registrations.csv',
              filtered.map((r) => ({
                RefCode: r.ref_code,
                Student: r.student_name,
                Category: r.opportunity_type,
                Opportunity: r.opportunity_title,
                Status: r.status,
                Date: r.date_created,
              }))
            )
          }
          className="liquid-pill px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-theme-primary flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="h-4 w-4 text-theme-primary" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {['All', 'Placement', 'Scholarship', 'Aptitude Test', 'Course'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-800 shadow-sm'
                  : 'liquid-pill text-theme-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative md:ml-auto md:w-64">
          <Search className="h-4 w-4 text-theme-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref code or student..."
            className="liquid-input w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Desktop Table */}
      <GlassCard className="hidden md:block p-2 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-subtle)] text-[11px] uppercase tracking-wider text-theme-muted">
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Ref Code</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Opportunity</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canManage && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border-subtle)]">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-zinc-700/[0.025] dark:hover:bg-white/[0.03] transition-colors">
                  <td className="px-4 py-3.5 text-xs text-theme-muted">
                    {formatDate(r.date_created)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-theme-primary">
                    {r.ref_code}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-theme-primary">
                    {r.student_name}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="indigo">{r.opportunity_type}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-theme-secondary">
                    {r.opportunity_title}
                  </td>
                  <td className="px-4 py-3.5">
                    {canManage ? (
                      <select
                        value={r.status}
                        onChange={(e) =>
                          updateRegistrationStatus(r.id, e.target.value as RegistrationStatus)
                        }
                        className="liquid-input rounded-full px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="Registered">Registered</option>
                        <option value="Enrolled">Enrolled</option>
                        <option value="Verified">Verified</option>
                        <option value="Approved">Approved</option>
                      </select>
                    ) : (
                      <Badge isStatus tone={statusTone(r.status)}>{r.status}</Badge>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => deleteRegistration(r.id)}
                        className="liquid-pill h-8 w-8 rounded-full inline-flex items-center justify-center text-theme-secondary hover:text-theme-primary"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((r) => (
          <GlassCard key={r.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-theme-primary">{r.ref_code}</span>
              <Badge isStatus tone={statusTone(r.status)}>{r.status}</Badge>
            </div>
            <p className="font-semibold text-sm text-theme-primary">{r.opportunity_title}</p>
            <p className="text-xs text-theme-muted">
              {r.student_name} · {r.opportunity_type} · {formatDate(r.date_created)}
            </p>
            {canManage && (
              <div className="flex items-center gap-2 pt-1">
                <select
                  value={r.status}
                  onChange={(e) =>
                    updateRegistrationStatus(r.id, e.target.value as RegistrationStatus)
                  }
                  className="liquid-input flex-1 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <option value="Registered">Registered</option>
                  <option value="Enrolled">Enrolled</option>
                  <option value="Verified">Verified</option>
                  <option value="Approved">Approved</option>
                </select>
                <button
                  onClick={() => deleteRegistration(r.id)}
                  className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-secondary hover:text-theme-primary"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
