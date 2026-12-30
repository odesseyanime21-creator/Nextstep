import React from 'react';

type Tone = 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate';

/**
 * STRICT MONOCHROME DESIGN RULE:
 * Category / role / metadata badges render strictly in transparent black & white.
 * Only STATUS badges (via <Badge status ... /> or statusTone) keep subtle semantic color.
 */
const NEUTRAL_BADGE =
  'bg-black/[0.05] text-zinc-900 border-black/15 dark:bg-white/10 dark:text-zinc-100 dark:border-white/20';

const STATUS_TONE_MAP: Record<Tone, string> = {
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  cyan: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  violet: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  slate: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/25',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: Tone;
  isStatus?: boolean;
  pulse?: boolean;
  className?: string;
}> = ({ children, tone = 'slate', isStatus = false, pulse = false, className = '' }) => {
  const classes = isStatus || pulse ? STATUS_TONE_MAP[tone] : NEUTRAL_BADGE;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border whitespace-nowrap ${classes} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
};

export function statusTone(status: string): Tone {
  switch (status) {
    case 'Active':
    case 'Open':
    case 'Approved':
    case 'Verified':
      return 'emerald';
    case 'Closing':
    case 'Pending':
      return 'amber';
    case 'Upcoming':
    case 'Enrolled':
      return 'cyan';
    case 'Registered':
      return 'violet';
    case 'Closed':
    case 'Completed':
      return 'slate';
    default:
      return 'indigo';
  }
}
