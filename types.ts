export type UserRoleType = 1 | 2 | 3; // 1 = Admin, 2 = TPO Staff, 3 = Student

export interface StudentProject {
  id: string;
  title: string;
  tech_stack: string;
  link?: string;
}

export interface PortalUser {
  id: number;
  name: string;
  username: string;
  password: string;
  email: string;
  type: UserRoleType;
  branch: string;
  phone?: string;
  designation?: string; // For Admin / TPO Staff
  cgpa?: number;
  semester?: number;
  usn?: string;
  passing_year?: number;
  tenth_pct?: number;
  twelfth_pct?: number;
  backlogs?: number;
  skills?: string[];
  headline?: string;
  preferred_role?: string;
  preferred_location?: string;
  work_mode?: 'Any' | 'On-Site' | 'Hybrid' | 'Remote';
  certifications?: string[];
  experience?: string;
  languages?: string[];
  projects?: StudentProject[];
  resume_file_name?: string;
  resume_file_size?: string;
  resume_updated_at?: string;
  linkedin_url?: string;
  github_url?: string;
  resume_url?: string;
  bio?: string;
}

export type TestCategory = 'Quantitative' | 'Reasoning' | 'Verbal' | 'Technical';
export type TestStatus = 'Active' | 'Upcoming' | 'Closed';

export interface AptitudeTest {
  id: number;
  title: string;
  syllabus: string;
  category: TestCategory;
  duration_mins: number;
  total_marks: number;
  test_date: string;
  status: TestStatus;
  created_by: number;
  date_created: string;
}

export interface QuizQuestion {
  id: number;
  category: TestCategory;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseAlert {
  id: number;
  course_name: string;
  provider: string;
  domain: string;
  duration: string;
  mode: 'Online' | 'Hybrid' | 'Self-Paced';
  eligibility: string;
  benefit: string;
  deadline: string;
  status: 'Open' | 'Closing' | 'Closed';
  apply_link: string;
  created_by: number;
  date_created: string;
}

export interface ScholarshipAlert {
  id: number;
  title: string;
  provider: string;
  category: 'Govt' | 'Merit';
  eligibility: string;
  amount: string;
  deadline: string;
  status: 'Open' | 'Closing' | 'Closed';
  apply_link?: string;
  created_by: number;
  date_created: string;
}

export interface PlacementDrive {
  id: number;
  company_name: string;
  role: string;
  package_lpa: string;
  eligibility: string;
  min_cgpa: number;
  max_backlogs?: number;
  allowed_branches: string[]; // 'ALL' means all engineering branches
  drive_type: 'On-Campus' | 'Off-Campus';
  drive_date: string;
  location?: string;
  apply_link?: string;
  status: 'Open' | 'Upcoming' | 'Completed';
  created_by: number;
  date_created: string;
}

export type OpportunityType = 'Placement' | 'Scholarship' | 'Aptitude Test' | 'Course';
export type RegistrationStatus = 'Registered' | 'Enrolled' | 'Verified' | 'Approved';

export interface Registration {
  id: number;
  ref_code: string;
  user_id: number;
  student_name: string;
  opportunity_type: OpportunityType;
  opportunity_id: number;
  opportunity_title: string;
  status: RegistrationStatus;
  date_created: string;
}

export interface AlertPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  closingSoonOnly: boolean;
  digestFrequency: 'Instant' | 'Daily' | 'Weekly';
}

export interface QuizScoreRecord {
  testId: number;
  testTitle: string;
  category: TestCategory;
  score: number;
  total: number;
  accuracy: number;
  date: string;
}

export type NavPage =
  | 'dashboard'
  | 'aptitude'
  | 'alerts'
  | 'placements'
  | 'feed'
  | 'profile'
  | 'registrations'
  | 'users'
  | 'about'
  | 'contact'
  | 'download';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

export type TrackTargetType = 'course' | 'scholarship' | 'placement';
export type TrackActionType = 'view' | 'external_click' | 'copy_link';

export interface LinkTrackEvent {
  id: string;
  targetType: TrackTargetType;
  targetId: number;
  targetTitle: string;
  trackingCode: string;
  action: TrackActionType;
  userName: string;
  userRole: string;
  url: string;
  timestamp: string;
}

export interface ActiveDetailTarget {
  type: TrackTargetType;
  id: number;
}
