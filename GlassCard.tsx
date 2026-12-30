import React, { useRef, useState } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  specular?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  interactive = false,
  specular = true,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, hovering: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!specular || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCoords({ x, y, hovering: true });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, hovering: false }))}
      whileHover={interactive ? { y: -2 } : undefined}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={`liquid-panel specular-border rounded-[24px] overflow-hidden ${
        interactive ? 'cursor-pointer transition-shadow hover:shadow-[var(--glass-shadow-hover)]' : ''
      } ${className}`}
      {...rest}
    >
      {specular && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.hovering ? 1 : 0,
            background: `radial-gradient(360px circle at ${coords.x}% ${coords.y}%, rgba(255,255,255,0.45), transparent 55%)`,
          }}
        />
      )}
      <div className="relative z-[1] h-full">{children}</div>
    </motion.div>
  );
};
