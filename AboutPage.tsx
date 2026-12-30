import React from 'react';
import {
  BookOpen,
  Building2,
  Database,
  GraduationCap,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';

export const AboutPage: React.FC = () => {
  const objectives = [
    'Centralize aptitude tests, certification courses, scholarship alerts, and placement drives in one portal.',
    'Provide structured aptitude prep across Quantitative, Logical, Verbal, and Technical domains.',
    'Deliver deadline-sorted scholarship & course alerts with clear eligibility and benefits.',
    'Maintain transparent campus and off-campus placement records with branch/CGPA matching.',
    'Track reference-coded student registrations across every opportunity.',
    'Enforce role-based access for Students, TPO Staff, and Administrators.',
  ];

  const credits = [
    { role: 'Platform', name: 'NextStep Portal', detail: 'Career Guidance & Information System' },
    { role: 'Department', name: 'Department of ICB', detail: 'IoT, Cyber Security & Blockchain' },
    { role: 'Institution', name: "AIET, Moodbidri", detail: 'Mijar, Dakshina Kannada, Karnataka' },
    { role: 'Affiliation', name: 'VTU, Belagavi', detail: 'Academic Year 2026–2027' },
  ];

  const tables = [
    'users (Admin / Staff / Student)',
    'aptitude_tests',
    'courses',
    'scholarship_alerts',
    'placements',
    'registrations',
  ];

  return (
    <div className="space-y-5 max-w-5xl">
      <GlassCard className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge>About NextStep</Badge>
          <Badge>Academic Year 2026–2027</Badge>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-theme-primary tracking-tight">
          Career Guidance & Information Portal
        </h1>
        <p className="mt-3 text-sm text-theme-secondary leading-relaxed max-w-3xl">
          <strong>NextStep</strong> replaces scattered notice boards, paper circulars, and messaging
          groups with one structured, browser- and mobile-accessible platform for students, training
          and placement coordinators, and administrators.
        </p>
      </GlassCard>

      <div className="grid md:grid-cols-2 gap-5">
        <GlassCard className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              Core Objectives
            </h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-theme-secondary">
            {objectives.map((item) => (
              <li key={item} className="flex items-start gap-2 leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-zinc-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              Institution & Affiliation
            </h2>
          </div>
          <div className="liquid-subcard rounded-2xl p-4 space-y-1.5 text-xs sm:text-sm text-theme-secondary">
            <p className="font-semibold text-theme-primary">
              Alva's Institute of Engineering and Technology (AIET)
            </p>
            <p>Department of IoT and Cyber Security including Block Chain (ICB)</p>
            <p>Mijar, Moodbidri – 574225, Dakshina Kannada, Karnataka</p>
            <p className="pt-1 border-t border-[var(--glass-border-subtle)] font-medium text-theme-primary">
              Affiliated to Visvesvaraya Technological University (VTU), Belagavi
            </p>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-theme-muted">
            <ShieldCheck className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
            <p>
              Built with role-based permissions: Students manage their own profile details, TPO
              Staff manage drives/tests/alerts, and Administrators manage both student and staff
              accounts.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Project Credits */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-theme-primary" />
          <h2 className="font-display text-base font-semibold text-theme-primary">
            Project Credits
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {credits.map((c) => (
            <div key={c.role} className="liquid-subcard rounded-2xl p-4 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-theme-muted">
                {c.role}
              </p>
              <p className="text-sm font-semibold text-theme-primary">{c.name}</p>
              <p className="text-xs text-theme-muted">{c.detail}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Architecture / Data Schema Summary */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              System Architecture & Schema
            </h2>
          </div>
          <Badge>6-Table Relational Model</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {tables.map((t) => (
            <span
              key={t}
              className="liquid-subcard px-3 py-1.5 rounded-full font-mono text-xs text-theme-primary"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="text-xs text-theme-muted flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          Frontend built with React, TypeScript, Vite & Tailwind CSS · Normalized MySQL schema
          included in <code>schema.sql</code> for XAMPP / phpMyAdmin deployment.
        </p>
      </GlassCard>
    </div>
  );
};
