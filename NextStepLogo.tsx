import React from 'react';
import { motion } from 'framer-motion';

interface NextStepLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  subtitle?: string;
}

const SIZE_MAP = {
  sm: 34,
  md: 40,
  lg: 52,
  xl: 72,
};

/**
 * NextStep Live Animated Logo
 * Replicates the core nature of the website: ascending career steps
 * (Profile -> Aptitude -> Skills -> Scholarships -> Placements)
 * with a live forward-moving trajectory beacon.
 */
export const NextStepLogo: React.FC<NextStepLogoProps> = ({
  size = 'md',
  showWordmark = false,
  subtitle,
}) => {
  const px = SIZE_MAP[size];

  return (
    <motion.div
      className="inline-flex items-center gap-3 select-none group"
      whileHover="hover"
      initial="rest"
      animate="rest"
    >
      <div
        className="relative shrink-0 rounded-[28%] liquid-panel flex items-center justify-center overflow-hidden"
        style={{ width: px, height: px }}
      >
        {/* Subtle rotating light shimmer inside the glass emblem */}
        <motion.div
          aria-hidden="true"
          className="absolute -inset-4 bg-gradient-to-tr from-transparent via-white/50 dark:via-white/20 to-transparent"
          animate={{ x: ['-100%', '120%'] }}
          transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
        />

        <svg
          viewBox="0 0 64 64"
          className="relative z-10 w-[82%] h-[82%]"
          fill="none"
          aria-label="NextStep live logo"
        >
          {/* Ascending Trajectory Arc */}
          <motion.path
            d="M12 36 C 24 27, 36 20, 50 13"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="3.5 4"
            className="text-zinc-500/70 dark:text-zinc-300/70"
            animate={{ strokeDashoffset: [0, -15] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
          />

          {/* Step 1 — Foundation (Aptitude / Profile) */}
          <motion.rect
            x="10"
            y="38"
            width="11"
            height="16"
            rx="3.8"
            className="fill-zinc-400 dark:fill-zinc-400"
            animate={{ y: [38, 36.2, 38] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0 }}
            variants={{ hover: { y: 34.5 } }}
          />

          {/* Step 2 — Growth (Courses / Scholarships) */}
          <motion.rect
            x="26.5"
            y="28"
            width="11"
            height="26"
            rx="3.8"
            className="fill-zinc-500 dark:fill-zinc-300"
            animate={{ y: [28, 25.8, 28] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
            variants={{ hover: { y: 23.5 } }}
          />

          {/* Step 3 — Destination (Placements / Career) */}
          <motion.rect
            x="43"
            y="18"
            width="11"
            height="36"
            rx="3.8"
            className="fill-zinc-700 dark:fill-zinc-100"
            animate={{ y: [18, 15.2, 18] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            variants={{ hover: { y: 12.5 } }}
          />

          {/* Live Forward Beacon (orbits / pulses at the apex of the next step) */}
          <motion.circle
            cx="50"
            cy="12"
            r="3.2"
            className="fill-zinc-700 dark:fill-white"
            animate={{
              scale: [1, 1.28, 1],
              opacity: [0.85, 1, 0.85],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="50"
            cy="12"
            r="5.6"
            stroke="currentColor"
            strokeWidth="1.2"
            className="text-zinc-500 dark:text-zinc-200"
            animate={{
              scale: [0.75, 1.45],
              opacity: [0.65, 0],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="min-w-0 leading-tight">
          <p className="font-display font-bold tracking-tight text-theme-primary flex items-center gap-1.5 text-sm sm:text-base">
            <span>NextStep</span>
            <motion.span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-zinc-500 dark:bg-zinc-300"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          </p>
          {subtitle && (
            <p className="text-[10px] text-theme-muted truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      )}
    </motion.div>
  );
};
