import React from 'react';

export const AuroraBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#fafafa] dark:bg-[#27272a] transition-colors duration-300"
    >
      {/* Clean architectural dot grid so glass transparency reads softly */}
      <div
        className="absolute inset-0 opacity-[0.3] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(63, 63, 70, 0.12) 1px, transparent 0)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Soft light-gray refraction shapes */}
      <div className="aurora-orb-1 absolute -top-[14%] -left-[8%] h-[48vw] w-[48vw] max-h-[600px] max-w-[600px] rounded-full bg-zinc-200/55 dark:bg-white/[0.09] blur-[110px]" />
      <div className="aurora-orb-2 absolute top-[18%] -right-[10%] h-[44vw] w-[44vw] max-h-[560px] max-w-[560px] rounded-full bg-zinc-300/35 dark:bg-white/[0.08] blur-[120px]" />
      <div className="aurora-orb-3 absolute -bottom-[16%] left-[20%] h-[42vw] w-[42vw] max-h-[520px] max-w-[520px] rounded-full bg-zinc-200/45 dark:bg-white/[0.06] blur-[115px]" />
    </div>
  );
};
