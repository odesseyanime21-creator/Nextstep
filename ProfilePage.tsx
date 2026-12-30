import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  Link2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';
import { StudentProject } from '../types';
import { getRoleLabel, isEligibleForPlacement } from '../utils/helpers';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    updateCurrentStudentProfile,
    placements,
    setActivePage,
    pushToast,
  } = usePortal();

  const [form, setForm] = useState({
    name: currentUser?.name ?? '',
    email: currentUser?.email ?? '',
    phone: currentUser?.phone ?? '',
    usn: currentUser?.usn ?? '',
    branch: currentUser?.branch ?? 'ICB',
    designation: currentUser?.designation ?? '',
    semester: String(currentUser?.semester ?? 7),
    passing_year: String(currentUser?.passing_year ?? 2027),
    cgpa: String(currentUser?.cgpa ?? ''),
    tenth_pct: String(currentUser?.tenth_pct ?? ''),
    twelfth_pct: String(currentUser?.twelfth_pct ?? ''),
    backlogs: String(currentUser?.backlogs ?? 0),
    headline: currentUser?.headline ?? '',
    preferred_role: currentUser?.preferred_role ?? '',
    preferred_location: currentUser?.preferred_location ?? '',
    work_mode: (currentUser?.work_mode ?? 'Any') as 'Any' | 'On-Site' | 'Hybrid' | 'Remote',
    experience: currentUser?.experience ?? '',
    linkedin_url: currentUser?.linkedin_url ?? '',
    github_url: currentUser?.github_url ?? '',
    resume_url: currentUser?.resume_url ?? '',
    bio: currentUser?.bio ?? '',
  });

  const [skills, setSkills] = useState<string[]>(currentUser?.skills ?? []);
  const [skillInput, setSkillInput] = useState('');

  const [certifications, setCertifications] = useState<string[]>(
    currentUser?.certifications ?? []
  );
  const [certInput, setCertInput] = useState('');

  const [languages, setLanguages] = useState<string[]>(currentUser?.languages ?? []);
  const [langInput, setLangInput] = useState('');

  const [projects, setProjects] = useState<StudentProject[]>(currentUser?.projects ?? []);
  const [projDraft, setProjDraft] = useState({ title: '', tech_stack: '', link: '' });

  const [resumeMeta, setResumeMeta] = useState({
    name: currentUser?.resume_file_name ?? '',
    size: currentUser?.resume_file_size ?? '',
    updated: currentUser?.resume_updated_at ?? '',
  });

  useEffect(() => {
    if (!currentUser) return;
    setForm({
      name: currentUser.name ?? '',
      email: currentUser.email ?? '',
      phone: currentUser.phone ?? '',
      usn: currentUser.usn ?? '',
      branch: currentUser.branch ?? 'ICB',
      designation: currentUser.designation ?? '',
      semester: String(currentUser.semester ?? 7),
      passing_year: String(currentUser.passing_year ?? 2027),
      cgpa: currentUser.cgpa !== undefined ? String(currentUser.cgpa) : '',
      tenth_pct: currentUser.tenth_pct !== undefined ? String(currentUser.tenth_pct) : '',
      twelfth_pct: currentUser.twelfth_pct !== undefined ? String(currentUser.twelfth_pct) : '',
      backlogs: String(currentUser.backlogs ?? 0),
      headline: currentUser.headline ?? '',
      preferred_role: currentUser.preferred_role ?? '',
      preferred_location: currentUser.preferred_location ?? '',
      work_mode: (currentUser.work_mode ?? 'Any') as 'Any' | 'On-Site' | 'Hybrid' | 'Remote',
      experience: currentUser.experience ?? '',
      linkedin_url: currentUser.linkedin_url ?? '',
      github_url: currentUser.github_url ?? '',
      resume_url: currentUser.resume_url ?? '',
      bio: currentUser.bio ?? '',
    });
    setSkills(currentUser.skills ?? []);
    setCertifications(currentUser.certifications ?? []);
    setLanguages(currentUser.languages ?? []);
    setProjects(currentUser.projects ?? []);
    setResumeMeta({
      name: currentUser.resume_file_name ?? '',
      size: currentUser.resume_file_size ?? '',
      updated: currentUser.resume_updated_at ?? '',
    });
  }, [currentUser]);

  if (!currentUser) return null;
  const isStudent = currentUser.type === 3;

  const eligibleCount = isStudent
    ? placements.filter((d) => isEligibleForPlacement(d, currentUser)).length
    : placements.length;

  const addChip = (
    raw: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    clear: (v: string) => void
  ) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!list.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setList((prev) => [...prev, clean]);
    }
    clear('');
  };

  const addProject = () => {
    if (!projDraft.title.trim()) return;
    setProjects((prev) => [
      ...prev,
      {
        id: `proj-${Date.now()}`,
        title: projDraft.title.trim(),
        tech_stack: projDraft.tech_stack.trim() || 'General',
        link: projDraft.link.trim() || undefined,
      },
    ]);
    setProjDraft({ title: '', tech_stack: '', link: '' });
  };

  const handleResumeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const sizeText = kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`;
    const today = new Date().toISOString().slice(0, 10);
    setResumeMeta({ name: file.name, size: sizeText, updated: today });
    pushToast({
      title: 'Resume reference attached',
      description: `${file.name} (${sizeText}) — click Save Details to persist.`,
      tone: 'info',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentStudentProfile({
      name: form.name.trim() || currentUser.name,
      email: form.email.trim(),
      phone: form.phone.trim(),
      usn: isStudent ? form.usn.trim().toUpperCase() : currentUser.usn,
      branch: form.branch.trim() || currentUser.branch,
      designation: !isStudent ? form.designation.trim() : currentUser.designation,
      semester: isStudent ? Number(form.semester) || 7 : undefined,
      passing_year: isStudent ? Number(form.passing_year) || 2027 : undefined,
      cgpa: isStudent && form.cgpa !== '' ? Math.min(10, Math.max(0, Number(form.cgpa))) : undefined,
      tenth_pct:
        isStudent && form.tenth_pct !== ''
          ? Math.min(100, Math.max(0, Number(form.tenth_pct)))
          : undefined,
      twelfth_pct:
        isStudent && form.twelfth_pct !== ''
          ? Math.min(100, Math.max(0, Number(form.twelfth_pct)))
          : undefined,
      backlogs: isStudent ? Math.max(0, Number(form.backlogs) || 0) : undefined,
      headline: isStudent ? form.headline.trim() : undefined,
      preferred_role: isStudent ? form.preferred_role.trim() : undefined,
      preferred_location: isStudent ? form.preferred_location.trim() : undefined,
      work_mode: isStudent ? form.work_mode : undefined,
      experience: isStudent ? form.experience.trim() : undefined,
      skills: isStudent ? skills : undefined,
      certifications: isStudent ? certifications : undefined,
      languages: isStudent ? languages : undefined,
      projects: isStudent ? projects : undefined,
      resume_file_name: isStudent ? resumeMeta.name : undefined,
      resume_file_size: isStudent ? resumeMeta.size : undefined,
      resume_updated_at: isStudent ? resumeMeta.updated : undefined,
      linkedin_url: form.linkedin_url.trim(),
      github_url: form.github_url.trim(),
      resume_url: form.resume_url.trim(),
      bio: form.bio.trim(),
    });
  };

  const copyProfileLink = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    pushToast({
      title: 'Profile link copied',
      description: window.location.href,
      tone: 'info',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <GlassCard className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl liquid-btn-primary flex items-center justify-center font-display text-xl font-bold shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge isStatus tone={isStudent ? 'emerald' : currentUser.type === 2 ? 'violet' : 'rose'}>
                  {getRoleLabel(currentUser.type)}
                </Badge>
                {currentUser.usn && (
                  <Badge>
                    <span className="font-mono">{currentUser.usn}</span>
                  </Badge>
                )}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-theme-primary truncate">
                {isStudent ? 'Student Resume & Job Profile' : 'My Account Profile'}
              </h1>
              <p className="text-xs text-theme-muted mt-0.5">
                {isStudent
                  ? 'Keep your resume details updated — NextStep automatically matches jobs to your profile.'
                  : 'Update your contact details and department information.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isStudent && (
              <button
                onClick={() => setActivePage('placements')}
                className="liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5" /> Search Matching Jobs ({eligibleCount})
              </button>
            )}
            <button
              onClick={copyProfileLink}
              className="liquid-pill px-3.5 py-2 rounded-full text-xs font-semibold text-theme-secondary flex items-center gap-1.5"
            >
              <Link2 className="h-3.5 w-3.5 text-theme-primary" /> Copy Link
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Editable Form */}
      <form onSubmit={handleSave} className="grid lg:grid-cols-12 gap-5">
        <GlassCard className="lg:col-span-8 p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[var(--glass-border-subtle)] pb-3">
            <UserCircle2 className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              Personal & Contact Information
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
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
              <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                Email Address *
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
              <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                Phone Number
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                {isStudent ? 'Branch / Department' : 'Department'}
              </label>
              {isStudent ? (
                <select
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <option value="ICB">ICB (IoT, Cyber Security & Blockchain)</option>
                  <option value="CSE">CSE</option>
                  <option value="CSD">CSD</option>
                  <option value="ECE">ECE</option>
                  <option value="ISE">ISE</option>
                  <option value="ME">ME</option>
                </select>
              ) : (
                <input
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              )}
            </div>
            {!isStudent && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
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
          </div>

          {isStudent && (
            <>
              {/* Resume Headline & Job Preferences */}
              <div className="border-t border-[var(--glass-border-subtle)] pt-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-theme-primary" />
                  <h3 className="font-display text-base font-semibold text-theme-primary">
                    Resume Summary & Job Preferences
                  </h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-theme-secondary mb-1">
                      Resume Headline
                    </label>
                    <input
                      value={form.headline}
                      onChange={(e) => setForm({ ...form, headline: e.target.value })}
                      placeholder="e.g. Aspiring Cyber Security & Full-Stack Engineer"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1">
                      Target Job Role
                    </label>
                    <input
                      value={form.preferred_role}
                      onChange={(e) => setForm({ ...form, preferred_role: e.target.value })}
                      placeholder="e.g. Software Engineer, Security Analyst"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1">
                      Preferred Location
                    </label>
                    <input
                      value={form.preferred_location}
                      onChange={(e) => setForm({ ...form, preferred_location: e.target.value })}
                      placeholder="e.g. Bengaluru, Mangaluru, Remote"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1">
                      Preferred Work Mode
                    </label>
                    <select
                      value={form.work_mode}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          work_mode: e.target.value as 'Any' | 'On-Site' | 'Hybrid' | 'Remote',
                        })
                      }
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      <option value="Any">Any Mode</option>
                      <option value="On-Site">On-Site</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1">
                      Internship / Experience
                    </label>
                    <input
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      placeholder="e.g. 2-Month Web Dev Intern, XYZ Labs"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Academic Details */}
              <div className="border-t border-[var(--glass-border-subtle)] pt-4">
                <h3 className="font-display text-base font-semibold text-theme-primary mb-3">
                  Academic Details (Used for Auto-Eligibility)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      USN
                    </label>
                    <input
                      value={form.usn}
                      onChange={(e) => setForm({ ...form, usn: e.target.value })}
                      placeholder="Enter USN"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      Semester
                    </label>
                    <select
                      value={form.semester}
                      onChange={(e) => setForm({ ...form, semester: e.target.value })}
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      Passing Year
                    </label>
                    <input
                      type="number"
                      min={2024}
                      max={2032}
                      value={form.passing_year}
                      onChange={(e) => setForm({ ...form, passing_year: e.target.value })}
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      Current CGPA (0–10)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={10}
                      value={form.cgpa}
                      onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                      placeholder="8.45"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      10th %
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={form.tenth_pct}
                      onChange={(e) => setForm({ ...form, tenth_pct: e.target.value })}
                      placeholder="90.0"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      12th / Diploma %
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={form.twelfth_pct}
                      onChange={(e) => setForm({ ...form, twelfth_pct: e.target.value })}
                      placeholder="88.5"
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                      Active Backlogs
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={form.backlogs}
                      onChange={(e) => setForm({ ...form, backlogs: e.target.value })}
                      className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Projects Section for Resume Reference */}
              <div className="border-t border-[var(--glass-border-subtle)] pt-4 space-y-3">
                <h3 className="font-display text-base font-semibold text-theme-primary">
                  Projects (Resume Reference)
                </h3>
                <div className="space-y-2">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="liquid-subcard rounded-xl p-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-theme-primary truncate">
                          {p.title}
                        </p>
                        <p className="text-xs text-theme-muted font-mono truncate">
                          {p.tech_stack}
                        </p>
                        {p.link && (
                          <a
                            href={p.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-theme-primary hover:underline mt-0.5"
                          >
                            Project link <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setProjects((prev) => prev.filter((x) => x.id !== p.id))}
                        className="text-theme-muted hover:text-theme-primary shrink-0"
                        aria-label="Remove project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    value={projDraft.title}
                    onChange={(e) => setProjDraft({ ...projDraft, title: e.target.value })}
                    placeholder="Project title"
                    className="liquid-input rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    value={projDraft.tech_stack}
                    onChange={(e) => setProjDraft({ ...projDraft, tech_stack: e.target.value })}
                    placeholder="Tech stack (React, SQL)"
                    className="liquid-input rounded-xl px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      value={projDraft.link}
                      onChange={(e) => setProjDraft({ ...projDraft, link: e.target.value })}
                      placeholder="GitHub URL (opt)"
                      className="liquid-input flex-1 rounded-xl px-3 py-2 text-xs min-w-0"
                    />
                    <button
                      type="button"
                      onClick={addProject}
                      className="liquid-pill h-9 w-9 rounded-xl flex items-center justify-center text-theme-primary shrink-0"
                      aria-label="Add project"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--glass-border-subtle)] pt-4">
                <label className="block text-xs font-semibold text-theme-secondary mb-1.5">
                  Career Objective / Short Bio
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Write a brief summary about your strengths, interests, and projects..."
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
                />
              </div>
            </>
          )}

          <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
            {isStudent && (
              <button
                type="button"
                onClick={() => setActivePage('placements')}
                className="liquid-pill px-4 py-2.5 rounded-full text-xs font-semibold text-theme-primary flex items-center gap-1.5"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> View {eligibleCount} Eligible Jobs
              </button>
            )}
            <button
              type="submit"
              className="liquid-btn-primary px-6 py-3 rounded-full text-sm font-semibold flex items-center gap-2 ml-auto"
            >
              <Save className="h-4 w-4" /> Save Resume & Details
            </button>
          </div>
        </GlassCard>

        {/* Right Side: Resume File Upload, Skills, Certifications, Languages & Links */}
        <div className="lg:col-span-4 space-y-5">
          {isStudent && (
            <>
              {/* Resume File Reference Upload */}
              <GlassCard className="p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-theme-primary" />
                  <h3 className="font-display text-base font-semibold text-theme-primary">
                    Resume File Reference
                  </h3>
                </div>
                {resumeMeta.name ? (
                  <div className="liquid-subcard rounded-xl p-3 text-xs space-y-0.5">
                    <p className="font-semibold text-theme-primary truncate">{resumeMeta.name}</p>
                    <p className="text-theme-muted font-mono">
                      {resumeMeta.size} · Updated {resumeMeta.updated}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-theme-muted">No resume file attached yet.</p>
                )}
                <label className="liquid-pill w-full py-2.5 px-4 rounded-full text-xs font-semibold text-theme-primary flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" /> Attach PDF / DOCX
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeFile}
                    className="sr-only"
                  />
                </label>
              </GlassCard>

              {/* Skills */}
              <GlassCard className="p-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-theme-primary">
                  Skills (Used for Job Search)
                </h3>
                <div className="flex gap-2">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChip(skillInput, skills, setSkills, setSkillInput);
                      }
                    }}
                    placeholder="Add skill (e.g. Python)"
                    className="liquid-input flex-1 rounded-full px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addChip(skillInput, skills, setSkills, setSkillInput)}
                    className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((sk) => (
                    <span
                      key={sk}
                      className="liquid-pill px-2.5 py-1 rounded-full text-xs font-medium text-theme-primary inline-flex items-center gap-1"
                    >
                      {sk}
                      <button
                        type="button"
                        onClick={() => setSkills((prev) => prev.filter((x) => x !== sk))}
                        className="text-theme-muted hover:text-theme-primary"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </GlassCard>

              {/* Certifications */}
              <GlassCard className="p-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-theme-primary">
                  Certifications
                </h3>
                <div className="flex gap-2">
                  <input
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChip(certInput, certifications, setCertifications, setCertInput);
                      }
                    }}
                    placeholder="e.g. NPTEL Python DSA"
                    className="liquid-input flex-1 rounded-full px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addChip(certInput, certifications, setCertifications, setCertInput)
                    }
                    className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {certifications.map((ct) => (
                    <span
                      key={ct}
                      className="liquid-pill px-2.5 py-1 rounded-full text-xs font-medium text-theme-primary inline-flex items-center gap-1"
                    >
                      {ct}
                      <button
                        type="button"
                        onClick={() =>
                          setCertifications((prev) => prev.filter((x) => x !== ct))
                        }
                        className="text-theme-muted hover:text-theme-primary"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </GlassCard>

              {/* Languages */}
              <GlassCard className="p-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-theme-primary">
                  Languages Known
                </h3>
                <div className="flex gap-2">
                  <input
                    value={langInput}
                    onChange={(e) => setLangInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChip(langInput, languages, setLanguages, setLangInput);
                      }
                    }}
                    placeholder="e.g. English, Kannada"
                    className="liquid-input flex-1 rounded-full px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addChip(langInput, languages, setLanguages, setLangInput)}
                    className="liquid-pill h-9 w-9 rounded-full flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {languages.map((lg) => (
                    <span
                      key={lg}
                      className="liquid-pill px-2.5 py-1 rounded-full text-xs font-medium text-theme-primary inline-flex items-center gap-1"
                    >
                      {lg}
                      <button
                        type="button"
                        onClick={() => setLanguages((prev) => prev.filter((x) => x !== lg))}
                        className="text-theme-muted hover:text-theme-primary"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </GlassCard>
            </>
          )}

          {/* External Links */}
          <GlassCard className="p-5 space-y-3.5">
            <h3 className="font-display text-base font-semibold text-theme-primary">
              Portfolio & Document Links
            </h3>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                LinkedIn URL
              </label>
              <div className="flex gap-2">
                <input
                  value={form.linkedin_url}
                  onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                  className="liquid-input flex-1 rounded-xl px-3 py-2 text-xs"
                />
                {form.linkedin_url && (
                  <a
                    href={form.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-pill h-9 w-9 rounded-xl flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                GitHub URL
              </label>
              <div className="flex gap-2">
                <input
                  value={form.github_url}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                  placeholder="https://github.com/..."
                  className="liquid-input flex-1 rounded-xl px-3 py-2 text-xs"
                />
                {form.github_url && (
                  <a
                    href={form.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-pill h-9 w-9 rounded-xl flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Resume Link (Google Drive / PDF)
              </label>
              <div className="flex gap-2">
                <input
                  value={form.resume_url}
                  onChange={(e) => setForm({ ...form, resume_url: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="liquid-input flex-1 rounded-xl px-3 py-2 text-xs"
                />
                {form.resume_url && (
                  <a
                    href={form.resume_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-pill h-9 w-9 rounded-xl flex items-center justify-center text-theme-primary shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </GlassCard>
        </div>
      </form>
    </div>
  );
};
