import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ActiveDetailTarget,
  AlertPreferences,
  AptitudeTest,
  CourseAlert,
  LinkTrackEvent,
  NavPage,
  OpportunityType,
  PlacementDrive,
  PortalUser,
  QuizScoreRecord,
  Registration,
  RegistrationStatus,
  ScholarshipAlert,
  ToastItem,
  TrackActionType,
  TrackTargetType,
  UserRoleType,
} from '../types';
import {
  SEED_APTITUDE_TESTS,
  SEED_COURSES,
  SEED_PLACEMENTS,
  SEED_REGISTRATIONS,
  SEED_SCHOLARSHIPS,
  SEED_USERS,
} from '../data/seed';
import {
  buildTrackedExternalUrl,
  generateRefCode,
  getDirectRoutePath,
  getDirectTrackingUrl,
  getRoleShort,
  getTrackingCode,
} from '../utils/helpers';

const STORAGE_KEY = 'cgip_liquid_os_state_v6';

const VALID_PAGES: NavPage[] = [
  'dashboard',
  'aptitude',
  'alerts',
  'placements',
  'feed',
  'profile',
  'registrations',
  'users',
  'about',
  'contact',
  'download',
];

function parseRoute(pathname: string): { page: NavPage | null; detail: ActiveDetailTarget | null } {
  const parts = pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
    .split('/')
    .filter(Boolean);

  if (parts.length === 0) return { page: null, detail: null };

  // Deep link: /placements/:id
  if (parts[0] === 'placements' && parts[1] && !Number.isNaN(Number(parts[1]))) {
    return { page: 'placements', detail: { type: 'placement', id: Number(parts[1]) } };
  }
  // Deep link: /alerts/course/:id or /courses/:id
  if (parts[0] === 'alerts' && parts[1] === 'course' && parts[2] && !Number.isNaN(Number(parts[2]))) {
    return { page: 'alerts', detail: { type: 'course', id: Number(parts[2]) } };
  }
  if (parts[0] === 'courses' && parts[1] && !Number.isNaN(Number(parts[1]))) {
    return { page: 'alerts', detail: { type: 'course', id: Number(parts[1]) } };
  }
  // Deep link: /alerts/scholarship/:id or /scholarships/:id
  if (
    parts[0] === 'alerts' &&
    parts[1] === 'scholarship' &&
    parts[2] &&
    !Number.isNaN(Number(parts[2]))
  ) {
    return { page: 'alerts', detail: { type: 'scholarship', id: Number(parts[2]) } };
  }
  if (parts[0] === 'scholarships' && parts[1] && !Number.isNaN(Number(parts[1]))) {
    return { page: 'alerts', detail: { type: 'scholarship', id: Number(parts[1]) } };
  }

  const page = parts[0] as NavPage;
  return { page: VALID_PAGES.includes(page) ? page : null, detail: null };
}

interface PersistedState {
  users: PortalUser[];
  tests: AptitudeTest[];
  courses: CourseAlert[];
  scholarships: ScholarshipAlert[];
  placements: PlacementDrive[];
  registrations: Registration[];
  bookmarks: string[];
  alertPrefs: AlertPreferences;
  quizScores: QuizScoreRecord[];
  linkEvents: LinkTrackEvent[];
  theme: 'dark' | 'light';
}

const DEFAULT_PREFS: AlertPreferences = {
  email: true,
  sms: false,
  push: true,
  closingSoonOnly: false,
  digestFrequency: 'Instant',
};

const SEED_LINK_EVENTS: LinkTrackEvent[] = [
  {
    id: 'evt-seed-1',
    targetType: 'placement',
    targetId: 1,
    targetTitle: 'TCS Ninja & Digital',
    trackingCode: 'CGIP-P1',
    action: 'external_click',
    userName: 'Student',
    userRole: 'Student',
    url: 'https://nextstep.tcs.com/campus/',
    timestamp: '2026-12-29T09:15:00.000Z',
  },
  {
    id: 'evt-seed-2',
    targetType: 'course',
    targetId: 1,
    targetTitle: 'NPTEL Data Structures in Python',
    trackingCode: 'CGIP-C1',
    action: 'view',
    userName: 'Student',
    userRole: 'Student',
    url: '/alerts/course/1?ref=CGIP-C1',
    timestamp: '2026-12-29T10:30:00.000Z',
  },
  {
    id: 'evt-seed-3',
    targetType: 'scholarship',
    targetId: 1,
    targetTitle: 'State Post-Matric Scholarship (SSP)',
    trackingCode: 'CGIP-S1',
    action: 'external_click',
    userName: 'Student',
    userRole: 'Student',
    url: 'https://ssp.karnataka.gov.in/',
    timestamp: '2026-12-30T04:45:00.000Z',
  },
];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        users: parsed.users?.length ? parsed.users : SEED_USERS,
        tests: parsed.tests?.length ? parsed.tests : SEED_APTITUDE_TESTS,
        courses: parsed.courses?.length ? parsed.courses : SEED_COURSES,
        scholarships: parsed.scholarships?.length ? parsed.scholarships : SEED_SCHOLARSHIPS,
        placements: parsed.placements?.length ? parsed.placements : SEED_PLACEMENTS,
        registrations: parsed.registrations?.length ? parsed.registrations : SEED_REGISTRATIONS,
        bookmarks: parsed.bookmarks ?? ['scholarship-1', 'placement-2'],
        alertPrefs: parsed.alertPrefs ?? DEFAULT_PREFS,
        quizScores: parsed.quizScores ?? [
          {
            testId: 1,
            testTitle: 'Quantitative Aptitude Mock 1',
            category: 'Quantitative',
            score: 4,
            total: 5,
            accuracy: 80,
            date: '2026-12-12',
          },
        ],
        linkEvents: parsed.linkEvents ?? SEED_LINK_EVENTS,
        theme: parsed.theme ?? 'light',
      };
    }
  } catch {
    // Fallback to seed data
  }
  return {
    users: SEED_USERS,
    tests: SEED_APTITUDE_TESTS,
    courses: SEED_COURSES,
    scholarships: SEED_SCHOLARSHIPS,
    placements: SEED_PLACEMENTS,
    registrations: SEED_REGISTRATIONS,
    bookmarks: ['scholarship-1', 'placement-2'],
    alertPrefs: DEFAULT_PREFS,
    quizScores: [
      {
        testId: 1,
        testTitle: 'Quantitative Aptitude Mock 1',
        category: 'Quantitative',
        score: 4,
        total: 5,
        accuracy: 80,
        date: '2026-12-12',
      },
    ],
    linkEvents: SEED_LINK_EVENTS,
    theme: 'light',
  };
}

interface PortalContextValue {
  currentUser: PortalUser | null;
  activePage: NavPage;
  setActivePage: (p: NavPage) => void;
  activeDetail: ActiveDetailTarget | null;
  openDetail: (type: TrackTargetType, id: number) => void;
  closeDetail: () => void;
  pendingDeepLink: ActiveDetailTarget | null;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  spotlightOpen: boolean;
  setSpotlightOpen: (v: boolean) => void;
  careerToolsOpen: boolean;
  setCareerToolsOpen: (v: boolean) => void;
  activeQuizTest: AptitudeTest | null;
  setActiveQuizTest: (t: AptitudeTest | null) => void;

  // Data
  users: PortalUser[];
  tests: AptitudeTest[];
  courses: CourseAlert[];
  scholarships: ScholarshipAlert[];
  placements: PlacementDrive[];
  registrations: Registration[];
  bookmarks: string[];
  alertPrefs: AlertPreferences;
  quizScores: QuizScoreRecord[];
  linkEvents: LinkTrackEvent[];
  toasts: ToastItem[];

  // Tracking
  recordLinkEvent: (
    targetType: TrackTargetType,
    targetId: number,
    targetTitle: string,
    action: TrackActionType,
    url: string
  ) => void;
  openExternalTracked: (
    targetType: TrackTargetType,
    targetId: number,
    targetTitle: string,
    rawUrl?: string
  ) => void;
  copyTrackedLink: (targetType: TrackTargetType, targetId: number, targetTitle: string) => void;
  getTargetStats: (
    targetType: TrackTargetType,
    targetId: number
  ) => { views: number; clicks: number; copies: number; events: LinkTrackEvent[] };

  // Auth & Self Profile
  login: (username: string, password: string, role?: UserRoleType) => boolean;
  loginAsRole: (role: UserRoleType) => void;
  registerStudentAccount: (details: Omit<PortalUser, 'id' | 'type'>) => boolean;
  logout: () => void;
  updateCurrentStudentProfile: (updates: Partial<Omit<PortalUser, 'id' | 'type'>>) => void;

  // CRUD
  addTest: (t: Omit<AptitudeTest, 'id' | 'date_created' | 'created_by'>) => void;
  updateTest: (id: number, t: Partial<AptitudeTest>) => void;
  deleteTest: (id: number) => void;

  addCourse: (c: Omit<CourseAlert, 'id' | 'date_created' | 'created_by'>) => void;
  updateCourse: (id: number, c: Partial<CourseAlert>) => void;
  deleteCourse: (id: number) => void;

  addScholarship: (s: Omit<ScholarshipAlert, 'id' | 'date_created' | 'created_by'>) => void;
  updateScholarship: (id: number, s: Partial<ScholarshipAlert>) => void;
  deleteScholarship: (id: number) => void;

  addPlacement: (p: Omit<PlacementDrive, 'id' | 'date_created' | 'created_by'>) => void;
  updatePlacement: (id: number, p: Partial<PlacementDrive>) => void;
  deletePlacement: (id: number) => void;

  registerForOpportunity: (
    type: OpportunityType,
    opportunityId: number,
    title: string,
    defaultStatus?: RegistrationStatus
  ) => Registration | null;
  updateRegistrationStatus: (id: number, status: RegistrationStatus) => void;
  deleteRegistration: (id: number) => void;

  addUser: (u: Omit<PortalUser, 'id'>) => void;
  updateUser: (id: number, u: Partial<PortalUser>) => void;
  deleteUser: (id: number) => void;

  toggleBookmark: (key: string, label?: string) => void;
  updateAlertPrefs: (prefs: AlertPreferences) => void;
  recordQuizScore: (record: QuizScoreRecord) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const initialRoute = parseRoute(window.location.pathname);

  const [currentUser, setCurrentUser] = useState<PortalUser | null>(() => {
    try {
      const savedId = sessionStorage.getItem('cgip_active_user_id');
      if (savedId) {
        const init = loadInitialState();
        return init.users.find((u) => u.id === Number(savedId)) ?? null;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [activePage, setActivePageState] = useState<NavPage>(() => initialRoute.page ?? 'dashboard');
  const [activeDetail, setActiveDetail] = useState<ActiveDetailTarget | null>(() =>
    initialRoute.detail
  );
  const [pendingDeepLink, setPendingDeepLink] = useState<ActiveDetailTarget | null>(() =>
    !currentUser && initialRoute.detail ? initialRoute.detail : null
  );

  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [careerToolsOpen, setCareerToolsOpen] = useState(false);
  const [activeQuizTest, setActiveQuizTest] = useState<AptitudeTest | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const recordLinkEvent = useCallback(
    (
      targetType: TrackTargetType,
      targetId: number,
      targetTitle: string,
      action: TrackActionType,
      url: string
    ) => {
      const evt: LinkTrackEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetType,
        targetId,
        targetTitle,
        trackingCode: getTrackingCode(targetType, targetId),
        action,
        userName: currentUser?.name ?? 'Guest Visitor',
        userRole: currentUser ? getRoleShort(currentUser.type) : 'Guest',
        url,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        linkEvents: [evt, ...prev.linkEvents].slice(0, 200),
      }));
    },
    [currentUser]
  );

  const setActivePage = useCallback((page: NavPage) => {
    setActivePageState(page);
    setActiveDetail(null);
    const targetPath = `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
  }, []);

  const openDetail = useCallback(
    (type: TrackTargetType, id: number) => {
      const page: NavPage = type === 'placement' ? 'placements' : 'alerts';
      setActivePageState(page);
      setActiveDetail({ type, id });
      const path = getDirectRoutePath(type, id);
      const code = getTrackingCode(type, id);
      const nextUrl = `${path}?ref=${code}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({ page, detail: { type, id } }, '', nextUrl);
      }

      const title =
        type === 'placement'
          ? state.placements.find((x) => x.id === id)?.company_name ?? `Drive #${id}`
          : type === 'course'
          ? state.courses.find((x) => x.id === id)?.course_name ?? `Course #${id}`
          : state.scholarships.find((x) => x.id === id)?.title ?? `Scholarship #${id}`;

      recordLinkEvent(type, id, title, 'view', nextUrl);
    },
    [state.placements, state.courses, state.scholarships, recordLinkEvent]
  );

  const closeDetail = useCallback(() => {
    setActiveDetail(null);
    const targetPath = `/${activePage}`;
    if (window.location.pathname !== targetPath || window.location.search) {
      window.history.pushState({ page: activePage }, '', targetPath);
    }
  }, [activePage]);

  const openExternalTracked = useCallback(
    (targetType: TrackTargetType, targetId: number, targetTitle: string, rawUrl?: string) => {
      const code = getTrackingCode(targetType, targetId);
      const tracked = buildTrackedExternalUrl(rawUrl, code);
      if (!tracked) {
        pushToast({
          title: 'No official URL added yet',
          description: 'Staff/Admin can add an official apply link by editing this item.',
          tone: 'warning',
        });
        return;
      }
      recordLinkEvent(targetType, targetId, targetTitle, 'external_click', tracked);
      window.open(tracked, '_blank', 'noopener,noreferrer');
      pushToast({
        title: `Link click tracked (${code})`,
        description: `Opening ${targetTitle}`,
        tone: 'success',
      });
    },
    [recordLinkEvent, pushToast]
  );

  const copyTrackedLink = useCallback(
    (targetType: TrackTargetType, targetId: number, targetTitle: string) => {
      const url = getDirectTrackingUrl(targetType, targetId);
      const code = getTrackingCode(targetType, targetId);
      navigator.clipboard?.writeText(url).catch(() => {});
      recordLinkEvent(targetType, targetId, targetTitle, 'copy_link', url);
      pushToast({
        title: `Direct link copied (${code})`,
        description: url,
        tone: 'info',
      });
    },
    [recordLinkEvent, pushToast]
  );

  const getTargetStats = useCallback(
    (targetType: TrackTargetType, targetId: number) => {
      const events = state.linkEvents.filter(
        (e) => e.targetType === targetType && e.targetId === targetId
      );
      return {
        views: events.filter((e) => e.action === 'view').length,
        clicks: events.filter((e) => e.action === 'external_click').length,
        copies: events.filter((e) => e.action === 'copy_link').length,
        events,
      };
    },
    [state.linkEvents]
  );

  // Back/Forward browser support including deep links
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRoute(window.location.pathname);
      if (parsed.page) setActivePageState(parsed.page);
      setActiveDetail(parsed.detail);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync initial deep link when already logged in
  useEffect(() => {
    if (currentUser && initialRoute.detail) {
      const { type, id } = initialRoute.detail;
      const title =
        type === 'placement'
          ? state.placements.find((x) => x.id === id)?.company_name ?? `Drive #${id}`
          : type === 'course'
          ? state.courses.find((x) => x.id === id)?.course_name ?? `Course #${id}`
          : state.scholarships.find((x) => x.id === id)?.title ?? `Scholarship #${id}`;
      recordLinkEvent(type, id, title, 'view', `${window.location.pathname}${window.location.search}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep currentUser in sync when Admin edits the currently signed-in user
  useEffect(() => {
    if (!currentUser) return;
    const latest = state.users.find((u) => u.id === currentUser.id);
    if (latest && JSON.stringify(latest) !== JSON.stringify(currentUser)) {
      setCurrentUser(latest);
    } else if (!latest) {
      setCurrentUser(null);
      sessionStorage.removeItem('cgip_active_user_id');
    }
  }, [state.users, currentUser]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply theme class to html
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#27272a');
    } else {
      root.classList.remove('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#fafafa');
    }
  }, [state.theme]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (currentUser) setSpotlightOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSpotlightOpen(false);
        setCareerToolsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const navigateAfterAuth = useCallback(
    (user: PortalUser) => {
      if (pendingDeepLink) {
        const target = pendingDeepLink;
        setPendingDeepLink(null);
        const page: NavPage = target.type === 'placement' ? 'placements' : 'alerts';
        setActivePageState(page);
        setActiveDetail(target);
        const path = `${getDirectRoutePath(target.type, target.id)}?ref=${getTrackingCode(target.type, target.id)}`;
        window.history.replaceState({ page, detail: target }, '', path);
        return;
      }
      const dest: NavPage = user.type === 3 ? 'feed' : 'dashboard';
      setActivePage(dest);
    },
    [pendingDeepLink, setActivePage]
  );

  const login = useCallback(
    (username: string, password: string, role?: UserRoleType) => {
      const normalized = username.trim().toLowerCase();
      if (!normalized || !password) {
        pushToast({
          title: 'ID and Password required',
          description: 'Please enter both your ID and password to sign in.',
          tone: 'error',
        });
        return false;
      }
      const matched = state.users.find(
        (u) =>
          (u.username.toLowerCase() === normalized ||
            u.email.toLowerCase() === normalized ||
            (u.usn && u.usn.toLowerCase() === normalized)) &&
          u.password === password &&
          (!role || u.type === role)
      );
      if (matched) {
        setCurrentUser(matched);
        sessionStorage.setItem('cgip_active_user_id', String(matched.id));
        navigateAfterAuth(matched);
        pushToast({
          title: `Welcome back, ${matched.name.split(' ')[0]}`,
          description: pendingDeepLink ? 'Opened your direct link.' : 'Signed in successfully.',
          tone: 'success',
        });
        return true;
      }
      pushToast({
        title: 'Invalid ID or Password',
        description: 'Check the default credentials shown on the login page.',
        tone: 'error',
      });
      return false;
    },
    [state.users, pushToast, navigateAfterAuth, pendingDeepLink]
  );

  const loginAsRole = useCallback(
    (role: UserRoleType) => {
      const user = state.users.find((u) => u.type === role);
      if (user) {
        setCurrentUser(user);
        sessionStorage.setItem('cgip_active_user_id', String(user.id));
        navigateAfterAuth(user);
        pushToast({
          title: `Signed in as ${user.name}`,
          description:
            role === 1
              ? 'Full Admin control over student & staff profiles.'
              : role === 2
              ? 'TPO Staff access to edit upcoming placements & links.'
              : 'Direct tracking links ready.',
          tone: 'success',
        });
      }
    },
    [state.users, pushToast, navigateAfterAuth]
  );

  const registerStudentAccount = useCallback(
    (details: Omit<PortalUser, 'id' | 'type'>) => {
      const uname = details.username.trim().toLowerCase();
      const exists = state.users.some(
        (u) =>
          u.username.toLowerCase() === uname ||
          u.email.toLowerCase() === details.email.trim().toLowerCase()
      );
      if (exists) {
        pushToast({
          title: 'Account already exists',
          description: 'Username or email is already registered.',
          tone: 'error',
        });
        return false;
      }
      const nextUser: PortalUser = {
        ...details,
        id: Math.max(0, ...state.users.map((u) => u.id)) + 1,
        type: 3,
      };
      setState((prev) => ({ ...prev, users: [...prev.users, nextUser] }));
      setCurrentUser(nextUser);
      sessionStorage.setItem('cgip_active_user_id', String(nextUser.id));
      setActivePage('profile');
      pushToast({
        title: `Welcome, ${nextUser.name.split(' ')[0]}!`,
        description: 'Student profile created.',
        tone: 'success',
      });
      return true;
    },
    [state.users, pushToast, setActivePage]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('cgip_active_user_id');
    setSpotlightOpen(false);
    setCareerToolsOpen(false);
    setActiveQuizTest(null);
    setActiveDetail(null);
    window.history.replaceState({}, '', '/login');
  }, []);

  const updateCurrentStudentProfile = useCallback(
    (updates: Partial<Omit<PortalUser, 'id' | 'type'>>) => {
      if (!currentUser) return;
      const next = { ...currentUser, ...updates };
      setCurrentUser(next);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === next.id ? next : u)),
      }));
      pushToast({
        title: 'Profile details saved',
        description:
          next.type === 3
            ? `Updated ${next.name} · ${next.branch} · CGPA ${next.cgpa?.toFixed(2) ?? '—'}`
            : `Updated ${next.name}`,
        tone: 'success',
      });
    },
    [currentUser, pushToast]
  );

  const todayIso = () => new Date().toISOString().slice(0, 10);

  // Tests CRUD
  const addTest = useCallback(
    (t: Omit<AptitudeTest, 'id' | 'date_created' | 'created_by'>) => {
      setState((prev) => ({
        ...prev,
        tests: [
          {
            ...t,
            id: Math.max(0, ...prev.tests.map((x) => x.id)) + 1,
            created_by: currentUser?.id ?? 1,
            date_created: todayIso(),
          },
          ...prev.tests,
        ],
      }));
      pushToast({ title: 'Aptitude test published', description: t.title, tone: 'success' });
    },
    [currentUser, pushToast]
  );

  const updateTest = useCallback(
    (id: number, t: Partial<AptitudeTest>) => {
      setState((prev) => ({
        ...prev,
        tests: prev.tests.map((item) => (item.id === id ? { ...item, ...t } : item)),
      }));
      pushToast({ title: 'Aptitude test updated', tone: 'info' });
    },
    [pushToast]
  );

  const deleteTest = useCallback(
    (id: number) => {
      setState((prev) => ({ ...prev, tests: prev.tests.filter((item) => item.id !== id) }));
      pushToast({ title: 'Aptitude test removed', tone: 'warning' });
    },
    [pushToast]
  );

  // Courses CRUD
  const addCourse = useCallback(
    (c: Omit<CourseAlert, 'id' | 'date_created' | 'created_by'>) => {
      setState((prev) => ({
        ...prev,
        courses: [
          {
            ...c,
            id: Math.max(0, ...prev.courses.map((x) => x.id)) + 1,
            created_by: currentUser?.id ?? 1,
            date_created: todayIso(),
          },
          ...prev.courses,
        ],
      }));
      pushToast({ title: 'Course alert published', description: c.course_name, tone: 'success' });
    },
    [currentUser, pushToast]
  );

  const updateCourse = useCallback(
    (id: number, c: Partial<CourseAlert>) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((item) => (item.id === id ? { ...item, ...c } : item)),
      }));
      pushToast({ title: 'Course updated', description: c.course_name, tone: 'success' });
    },
    [pushToast]
  );

  const deleteCourse = useCallback(
    (id: number) => {
      setState((prev) => ({ ...prev, courses: prev.courses.filter((item) => item.id !== id) }));
      pushToast({ title: 'Course alert removed', tone: 'warning' });
    },
    [pushToast]
  );

  // Scholarships CRUD
  const addScholarship = useCallback(
    (s: Omit<ScholarshipAlert, 'id' | 'date_created' | 'created_by'>) => {
      setState((prev) => ({
        ...prev,
        scholarships: [
          {
            ...s,
            id: Math.max(0, ...prev.scholarships.map((x) => x.id)) + 1,
            created_by: currentUser?.id ?? 1,
            date_created: todayIso(),
          },
          ...prev.scholarships,
        ],
      }));
      pushToast({ title: 'Scholarship alert published', description: s.title, tone: 'success' });
    },
    [currentUser, pushToast]
  );

  const updateScholarship = useCallback(
    (id: number, s: Partial<ScholarshipAlert>) => {
      setState((prev) => ({
        ...prev,
        scholarships: prev.scholarships.map((item) => (item.id === id ? { ...item, ...s } : item)),
      }));
      pushToast({ title: 'Scholarship updated', tone: 'success' });
    },
    [pushToast]
  );

  const deleteScholarship = useCallback(
    (id: number) => {
      setState((prev) => ({
        ...prev,
        scholarships: prev.scholarships.filter((item) => item.id !== id),
      }));
      pushToast({ title: 'Scholarship removed', tone: 'warning' });
    },
    [pushToast]
  );

  // Placements CRUD
  const addPlacement = useCallback(
    (p: Omit<PlacementDrive, 'id' | 'date_created' | 'created_by'>) => {
      setState((prev) => ({
        ...prev,
        placements: [
          {
            ...p,
            id: Math.max(0, ...prev.placements.map((x) => x.id)) + 1,
            created_by: currentUser?.id ?? 1,
            date_created: todayIso(),
          },
          ...prev.placements,
        ],
      }));
      pushToast({ title: 'Placement drive published', description: p.company_name, tone: 'success' });
    },
    [currentUser, pushToast]
  );

  const updatePlacement = useCallback(
    (id: number, p: Partial<PlacementDrive>) => {
      setState((prev) => ({
        ...prev,
        placements: prev.placements.map((item) => (item.id === id ? { ...item, ...p } : item)),
      }));
      pushToast({
        title: 'Placement drive updated',
        description: p.company_name ? `${p.company_name} saved` : 'Changes saved',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const deletePlacement = useCallback(
    (id: number) => {
      setState((prev) => ({
        ...prev,
        placements: prev.placements.filter((item) => item.id !== id),
      }));
      pushToast({ title: 'Placement drive removed', tone: 'warning' });
    },
    [pushToast]
  );

  // Registrations
  const registerForOpportunity = useCallback(
    (
      type: OpportunityType,
      opportunityId: number,
      title: string,
      defaultStatus: RegistrationStatus = 'Registered'
    ): Registration | null => {
      if (!currentUser) return null;
      const existing = state.registrations.find(
        (r) =>
          r.user_id === currentUser.id &&
          r.opportunity_type === type &&
          r.opportunity_id === opportunityId
      );
      if (existing) {
        pushToast({
          title: 'Already registered',
          description: `Reference ID: ${existing.ref_code}`,
          tone: 'info',
        });
        return existing;
      }
      const nextReg: Registration = {
        id: Math.max(0, ...state.registrations.map((r) => r.id)) + 1,
        ref_code: generateRefCode(state.registrations.length),
        user_id: currentUser.id,
        student_name: currentUser.name,
        opportunity_type: type,
        opportunity_id: opportunityId,
        opportunity_title: title,
        status: defaultStatus,
        date_created: todayIso(),
      };
      setState((prev) => ({ ...prev, registrations: [nextReg, ...prev.registrations] }));
      pushToast({
        title: `${defaultStatus}: ${nextReg.ref_code}`,
        description: title,
        tone: 'success',
      });
      return nextReg;
    },
    [currentUser, state.registrations, pushToast]
  );

  const updateRegistrationStatus = useCallback(
    (id: number, status: RegistrationStatus) => {
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
      pushToast({ title: `Status updated to ${status}`, tone: 'info' });
    },
    [pushToast]
  );

  const deleteRegistration = useCallback(
    (id: number) => {
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.filter((r) => r.id !== id),
      }));
      pushToast({ title: 'Registration entry deleted', tone: 'warning' });
    },
    [pushToast]
  );

  // Users CRUD
  const addUser = useCallback(
    (u: Omit<PortalUser, 'id'>) => {
      setState((prev) => ({
        ...prev,
        users: [...prev.users, { ...u, id: Math.max(0, ...prev.users.map((x) => x.id)) + 1 }],
      }));
      pushToast({
        title:
          u.type === 3
            ? 'Student profile added'
            : u.type === 2
            ? 'Staff profile added'
            : 'Admin profile added',
        description: u.name,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const updateUser = useCallback(
    (id: number, u: Partial<PortalUser>) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((item) => (item.id === id ? { ...item, ...u } : item)),
      }));
      pushToast({
        title: 'Profile updated',
        description: u.name ?? 'Changes saved successfully',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const deleteUser = useCallback(
    (id: number) => {
      setState((prev) => ({ ...prev, users: prev.users.filter((item) => item.id !== id) }));
      pushToast({ title: 'Profile removed', tone: 'warning' });
    },
    [pushToast]
  );

  const toggleBookmark = useCallback(
    (key: string, label?: string) => {
      setState((prev) => {
        const exists = prev.bookmarks.includes(key);
        pushToast({
          title: exists ? 'Bookmark removed' : 'Saved to bookmarks',
          description: label,
          tone: exists ? 'info' : 'success',
        });
        return {
          ...prev,
          bookmarks: exists ? prev.bookmarks.filter((b) => b !== key) : [...prev.bookmarks, key],
        };
      });
    },
    [pushToast]
  );

  const updateAlertPrefs = useCallback(
    (prefs: AlertPreferences) => {
      setState((prev) => ({ ...prev, alertPrefs: prefs }));
      pushToast({
        title: 'Alert preferences saved',
        description: `${prefs.digestFrequency} alerts`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const recordQuizScore = useCallback((record: QuizScoreRecord) => {
    setState((prev) => ({
      ...prev,
      quizScores: [record, ...prev.quizScores].slice(0, 20),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: SEED_USERS,
      tests: SEED_APTITUDE_TESTS,
      courses: SEED_COURSES,
      scholarships: SEED_SCHOLARSHIPS,
      placements: SEED_PLACEMENTS,
      registrations: SEED_REGISTRATIONS,
      bookmarks: ['scholarship-1', 'placement-2'],
      alertPrefs: DEFAULT_PREFS,
      quizScores: [],
      linkEvents: SEED_LINK_EVENTS,
      theme: state.theme,
    });
    pushToast({ title: 'Demo data restored', tone: 'info' });
  }, [state.theme, pushToast]);

  return (
    <PortalContext.Provider
      value={{
        currentUser,
        activePage,
        setActivePage,
        activeDetail,
        openDetail,
        closeDetail,
        pendingDeepLink,
        theme: state.theme,
        toggleTheme,
        spotlightOpen,
        setSpotlightOpen,
        careerToolsOpen,
        setCareerToolsOpen,
        activeQuizTest,
        setActiveQuizTest,
        users: state.users,
        tests: state.tests,
        courses: state.courses,
        scholarships: state.scholarships,
        placements: state.placements,
        registrations: state.registrations,
        bookmarks: state.bookmarks,
        alertPrefs: state.alertPrefs,
        quizScores: state.quizScores,
        linkEvents: state.linkEvents,
        toasts,
        recordLinkEvent,
        openExternalTracked,
        copyTrackedLink,
        getTargetStats,
        login,
        loginAsRole,
        registerStudentAccount,
        logout,
        updateCurrentStudentProfile,
        addTest,
        updateTest,
        deleteTest,
        addCourse,
        updateCourse,
        deleteCourse,
        addScholarship,
        updateScholarship,
        deleteScholarship,
        addPlacement,
        updatePlacement,
        deletePlacement,
        registerForOpportunity,
        updateRegistrationStatus,
        deleteRegistration,
        addUser,
        updateUser,
        deleteUser,
        toggleBookmark,
        updateAlertPrefs,
        recordQuizScore,
        pushToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
