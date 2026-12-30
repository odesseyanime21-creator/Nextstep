import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Share2,
  Smartphone,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';
import { NextStepLogo } from '../components/NextStepLogo';
import { usePortal } from '../context/PortalContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const DownloadPage: React.FC = () => {
  const { pushToast } = usePortal();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  const mobileUrl = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const triggerInstall = async () => {
    if (!deferredPrompt) {
      pushToast({
        title: 'Use browser "Install App" menu',
        description: 'On Android Chrome: Menu (⋮) → Install app. On iPhone Safari: Share → Add to Home Screen.',
        tone: 'info',
      });
      return;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      pushToast({ title: 'NextStep installed!', tone: 'success' });
    }
    setDeferredPrompt(null);
  };

  const copyLink = () => {
    navigator.clipboard?.writeText(mobileUrl).catch(() => {});
    pushToast({ title: 'Mobile app link copied', description: mobileUrl, tone: 'success' });
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <GlassCard className="p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <NextStepLogo size="xl" />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Mobile App (PWA)</Badge>
              <Badge isStatus tone={installed ? 'emerald' : 'cyan'}>
                {installed ? 'Installed' : 'Ready to Install'}
              </Badge>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-theme-primary tracking-tight">
              Get NextStep on Your Phone
            </h1>
            <p className="text-sm text-theme-secondary max-w-xl">
              Install NextStep as a fast, full-screen mobile app directly from your browser — works
              on both Android and iPhone with bottom navigation and offline shell support.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={triggerInstall}
            className="liquid-btn-primary px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            {installed ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> App Installed
              </>
            ) : (
              <>
                <Download className="h-4 w-4" /> Install Mobile App
              </>
            )}
          </button>
          <button
            onClick={copyLink}
            className="liquid-pill px-5 py-3 rounded-full text-sm font-semibold text-theme-primary inline-flex items-center gap-2"
          >
            <Copy className="h-4 w-4" /> Copy Mobile Link
          </button>
        </div>

        {/* Direct Mobile Link Box */}
        <div className="mt-5 liquid-subcard rounded-2xl p-4 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
            Direct Mobile Web App Link
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate font-mono text-xs text-theme-primary px-3 py-2 rounded-xl bg-white/70 dark:bg-white/[0.06] border border-[var(--glass-border-subtle)]">
              {mobileUrl}
            </code>
            <a
              href={mobileUrl}
              target="_blank"
              rel="noreferrer"
              className="liquid-pill h-9 w-9 rounded-xl flex items-center justify-center text-theme-primary shrink-0"
              aria-label="Open mobile web link"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </GlassCard>

      {/* Step-by-step Install Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <GlassCard className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              Android (Chrome / Edge)
            </h2>
          </div>
          <ol className="space-y-2 text-xs sm:text-sm text-theme-secondary list-decimal list-inside">
            <li>Open the link above in Chrome or Edge on your Android phone.</li>
            <li>Tap <strong>Install Mobile App</strong> above, or tap the browser menu (⋮).</li>
            <li>Select <strong>Install app</strong> / <strong>Add to Home screen</strong>.</li>
            <li>Launch <strong>NextStep</strong> directly from your app drawer.</li>
          </ol>
        </GlassCard>

        <GlassCard className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-theme-primary" />
            <h2 className="font-display text-base font-semibold text-theme-primary">
              iPhone / iPad (Safari)
            </h2>
          </div>
          <ol className="space-y-2 text-xs sm:text-sm text-theme-secondary list-decimal list-inside">
            <li>Open the link above in <strong>Safari</strong> on iOS.</li>
            <li>Tap the <strong>Share</strong> icon at the bottom of Safari.</li>
            <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
            <li>Tap <strong>Add</strong> — NextStep opens full-screen like a native app.</li>
          </ol>
        </GlassCard>
      </div>

      {/* Transparent Android APK note (no fake dead link) */}
      <GlassCard className="p-5 text-xs sm:text-sm text-theme-secondary space-y-1.5">
        <p className="font-semibold text-theme-primary">Standalone Android APK Package</p>
        <p className="leading-relaxed">
          Once NextStep is hosted at a public HTTPS URL (for example via Netlify or Vercel), you
          can wrap that exact URL into an installable Play Store / direct <code>.apk</code> file in
          minutes using <strong>PWABuilder</strong> or <strong>Capacitor</strong> without
          changing a single line of portal code.
        </p>
      </GlassCard>
    </div>
  );
};
