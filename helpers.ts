import { PlacementDrive, PortalUser, TrackTargetType, UserRoleType } from '../types';

export function getTrackingCode(type: TrackTargetType, id: number): string {
  const prefix = type === 'course' ? 'C' : type === 'scholarship' ? 'S' : 'P';
  return `CGIP-${prefix}${id}`;
}

export function getDirectRoutePath(type: TrackTargetType, id: number): string {
  if (type === 'placement') return `/placements/${id}`;
  if (type === 'course') return `/alerts/course/${id}`;
  return `/alerts/scholarship/${id}`;
}

export function getDirectTrackingUrl(type: TrackTargetType, id: number): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const path = getDirectRoutePath(type, id);
  const code = getTrackingCode(type, id);
  return `${origin}${path}?ref=${code}`;
}

export function normalizeExternalUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function buildTrackedExternalUrl(rawUrl: string | undefined, trackingCode: string): string {
  const normalized = normalizeExternalUrl(rawUrl);
  if (!normalized) return '';
  try {
    const u = new URL(normalized);
    u.searchParams.set('utm_source', 'nextstep_aiet');
    u.searchParams.set('utm_medium', 'direct_link');
    u.searchParams.set('utm_campaign', trackingCode);
    return u.toString();
  } catch {
    return normalized;
  }
}

export function getRoleLabel(type: UserRoleType): string {
  if (type === 1) return 'Administrator';
  if (type === 2) return 'TPO Staff';
  return 'Student';
}

export function getRoleShort(type: UserRoleType): string {
  if (type === 1) return 'Admin';
  if (type === 2) return 'Staff';
  return 'Student';
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getDaysRemaining(iso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso + 'T00:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getCountdownText(iso: string): string {
  const days = getDaysRemaining(iso);
  if (days < 0) return 'Closed';
  if (days === 0) return 'Due today';
  if (days === 1) return '1 day left';
  return `${days}d left`;
}

export function isEligibleForPlacement(drive: PlacementDrive, user: PortalUser | null): boolean {
  if (!user || user.type !== 3) return true;
  const cgpa = user.cgpa ?? 0;
  const backlogs = user.backlogs ?? 0;
  const branchOk =
    drive.allowed_branches.includes('ALL') ||
    drive.allowed_branches.some((b) => b.toUpperCase() === user.branch.toUpperCase());
  const backlogOk = drive.max_backlogs === undefined || backlogs <= drive.max_backlogs;
  return cgpa >= drive.min_cgpa && branchOk && backlogOk;
}

export function computeResumeMatch(
  drive: PlacementDrive,
  user: PortalUser | null
): { score: number; eligible: boolean; reasons: string[] } {
  if (!user || user.type !== 3) {
    return { score: 0, eligible: true, reasons: [] };
  }
  const reasons: string[] = [];
  let score = 0;

  const cgpa = user.cgpa ?? 0;
  const backlogs = user.backlogs ?? 0;
  const branchOk =
    drive.allowed_branches.includes('ALL') ||
    drive.allowed_branches.some((b) => b.toUpperCase() === user.branch.toUpperCase());
  const backlogOk = drive.max_backlogs === undefined || backlogs <= drive.max_backlogs;
  const cgpaOk = cgpa >= drive.min_cgpa;
  const eligible = branchOk && backlogOk && cgpaOk;

  if (cgpaOk) {
    score += 30;
    reasons.push(`CGPA ${cgpa.toFixed(2)} ≥ ${drive.min_cgpa}`);
  }
  if (branchOk) {
    score += 20;
    reasons.push(`Branch: ${user.branch}`);
  }
  if (backlogOk) {
    score += 10;
  }

  // Match resume skills, headline, preferred role & certifications against job text
  const jobText = `${drive.company_name} ${drive.role} ${drive.eligibility} ${drive.location ?? ''}`.toLowerCase();
  const resumeTokens = [
    ...(user.skills ?? []),
    ...(user.certifications ?? []),
    ...(user.preferred_role ? user.preferred_role.split(/[\s,/]+/) : []),
    ...(user.headline ? user.headline.split(/[\s,/]+/) : []),
  ]
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);

  const uniqueHits = Array.from(
    new Set(resumeTokens.filter((tok) => jobText.includes(tok.toLowerCase())))
  );

  if (uniqueHits.length > 0) {
    score += Math.min(25, uniqueHits.length * 10);
    reasons.push(`Skills: ${uniqueHits.slice(0, 3).join(', ')}`);
  } else {
    // Broad engineering fit bonus for general software roles
    if (
      /software|engineer|analyst|system|programmer/i.test(drive.role) &&
      (user.skills?.length ?? 0) > 0
    ) {
      score += 15;
      reasons.push('General B.E. role fit');
    }
  }

  if (
    user.preferred_location &&
    drive.location &&
    user.preferred_location
      .toLowerCase()
      .split(/[\s,/]+/)
      .some((loc) => loc.length >= 4 && drive.location!.toLowerCase().includes(loc))
  ) {
    score += 15;
    reasons.push('Location match');
  } else if (user.work_mode && user.work_mode !== 'Any' && drive.location) {
    if (drive.location.toLowerCase().includes(user.work_mode.toLowerCase())) {
      score += 10;
      reasons.push(`${user.work_mode} match`);
    }
  }

  return { score: Math.min(100, score), eligible, reasons };
}

export function parsePackageMaxLpa(pkg: string): number {
  const nums = pkg.match(/\d+(\.\d+)?/g);
  if (!nums || nums.length === 0) return 0;
  return Math.max(...nums.map(Number));
}

export function generateRefCode(existingCount: number): string {
  const num = 101 + existingCount;
  return `CGP-2026-${num}`;
}

export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
