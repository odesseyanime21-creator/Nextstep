import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePortal();

  const iconFor = (tone: string) => {
    switch (tone) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-theme-primary shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-theme-primary shrink-0" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-theme-primary shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-theme-primary shrink-0" />;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[80] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="liquid-panel-strong specular-border pointer-events-auto rounded-2xl px-4 py-3 flex items-start gap-3 shadow-glass-lg"
          >
            <div className="mt-0.5">{iconFor(t.tone)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-theme-primary leading-snug">{t.title}</p>
              {t.description && (
                <p className="text-xs text-theme-muted mt-0.5 truncate">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-theme-muted hover:text-theme-primary transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
