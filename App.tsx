import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortal } from './context/PortalContext';
import { AuroraBackground } from './components/AuroraBackground';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileTabBar } from './components/MobileTabBar';
import { SpotlightModal } from './components/SpotlightModal';
import { QuizModal } from './components/QuizModal';
import { CareerToolsDrawer } from './components/CareerToolsDrawer';
import { OpportunityDetailModal } from './components/OpportunityDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { SheetModal } from './components/SheetModal';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AptitudePage } from './pages/AptitudePage';
import { AlertsPage } from './pages/AlertsPage';
import { PlacementsPage } from './pages/PlacementsPage';
import { StudentFeedPage } from './pages/StudentFeedPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegistrationsPage } from './pages/RegistrationsPage';
import { UsersPage } from './pages/UsersPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DownloadPage } from './pages/DownloadPage';

const App: React.FC = () => {
  const { currentUser, activePage, setActivePage } = usePortal();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'aptitude':
        return <AptitudePage />;
      case 'alerts':
        return <AlertsPage />;
      case 'placements':
        return <PlacementsPage />;
      case 'feed':
        return <StudentFeedPage />;
      case 'profile':
        return <ProfilePage />;
      case 'registrations':
        return <RegistrationsPage />;
      case 'users':
        return currentUser.type === 1 ? <UsersPage /> : <DashboardPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'download':
        return <DownloadPage />;
      default:
        return (
          <div className="liquid-panel rounded-[28px] p-10 text-center space-y-3">
            <h1 className="font-display text-3xl font-bold text-theme-primary">404</h1>
            <p className="text-sm text-theme-muted">That page link could not be found.</p>
            <button
              onClick={() => setActivePage('dashboard')}
              className="liquid-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold"
            >
              Return Home
            </button>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-screen flex text-theme-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] liquid-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
      >
        Skip to main content
      </a>

      <AuroraBackground />

      {/* Desktop Floating Liquid Glass Dock */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />

        <main id="main-content" className="flex-1 px-4 sm:px-5 lg:px-6 pt-2 pb-28 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>

          {/* Complete Accessible Footer */}
          <footer className="mt-10 pt-5 border-t border-[var(--glass-border-subtle)] flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-theme-muted">
            <p>
              NextStep · Dept. of ICB, Alva's Institute of Engineering & Technology, Moodbidri ·
              VTU Belagavi (2026–2027)
            </p>
            <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => setActivePage('about')}
                className="hover:text-theme-primary transition-colors"
              >
                About
              </button>
              <button
                onClick={() => setActivePage('contact')}
                className="hover:text-theme-primary transition-colors"
              >
                Contact & FAQ
              </button>
              <button
                onClick={() => setActivePage('download')}
                className="hover:text-theme-primary transition-colors"
              >
                Mobile App
              </button>
              <button
                onClick={() => setPolicyModal('privacy')}
                className="hover:text-theme-primary transition-colors"
              >
                Privacy
              </button>
              <button
                onClick={() => setPolicyModal('terms')}
                className="hover:text-theme-primary transition-colors"
              >
                Terms
              </button>
            </nav>
          </footer>
        </main>
      </div>

      {/* Mobile Floating Bottom Tab Bar */}
      <MobileTabBar />

      {/* Global Overlays */}
      <SpotlightModal />
      <QuizModal />
      <CareerToolsDrawer />
      <OpportunityDetailModal />
      <ToastContainer />

      {/* Privacy Policy & Terms Sheet */}
      <SheetModal
        open={policyModal !== null}
        onClose={() => setPolicyModal(null)}
        title={policyModal === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
        subtitle="NextStep — Career Guidance & Information Portal"
      >
        {policyModal === 'privacy' ? (
          <div className="space-y-3 text-xs sm:text-sm text-theme-secondary leading-relaxed">
            <p>
              <strong>Student Data:</strong> Profile fields (name, USN, email, phone, branch, CGPA,
              backlogs, skills, and links) are used strictly for placement eligibility matching,
              registration tracking, and aptitude readiness inside NextStep.
            </p>
            <p>
              <strong>Local Storage Mode:</strong> In the current client-side build, records,
              inquiries, and link tracking events are stored locally inside your browser and are
              never sold or shared with third-party advertisers.
            </p>
            <p>
              <strong>External Links:</strong> Clicking an official course, scholarship, or career
              link opens the respective third-party portal with anonymous campaign tracking
              parameters (<code>utm_source=nextstep_aiet</code>).
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs sm:text-sm text-theme-secondary leading-relaxed">
            <p>
              <strong>Academic Accuracy:</strong> Students are responsible for entering accurate
              CGPA, branch, and backlog details. Final eligibility is always verified by the AIET
              Training & Placement Cell and recruiting organizations.
            </p>
            <p>
              <strong>Role Access:</strong> Students may edit only their own profile details. TPO
              Staff may manage upcoming placements, tests, courses, and scholarships. Only
              Administrators may manage both student and staff accounts.
            </p>
            <p>
              <strong>Deadlines:</strong> Always verify final submission dates on the linked
              official scholarship, course, or company recruitment portal.
            </p>
          </div>
        )}
      </SheetModal>
    </div>
  );
};

export default App;
