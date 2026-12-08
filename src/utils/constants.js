export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Offer Received',
  'Rejected',
  'Withdrawn',
];

export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract'];

export const INTERVIEW_ROUNDS = [
  'HR',
  'Technical',
  'Coding',
  'Managerial',
  'Other',
];

export const INTERVIEW_MODES = ['Online', 'In-person', 'Phone'];

export const INTERVIEW_STATUSES = ['Upcoming', 'Completed', 'Cancelled'];

export const REMINDER_STATUSES = ['Pending', 'Completed'];

export const STORAGE_KEYS = {
  APPLICATIONS: 'job-tracker-applications',
  INTERVIEWS: 'job-tracker-interviews',
  REMINDERS: 'job-tracker-reminders',
  THEME: 'job-tracker-theme',
  PREFERENCES: 'job-tracker-preferences',
};

export const DEFAULT_PREFERENCES = {
  defaultSort: 'newest',
  showCompletedInCalendar: true,
  showOverdueBanner: true,
};

export const STATUS_COLORS = {
  Applied: '#3b82f6',
  Assessment: '#8b5cf6',
  Interview: '#d97706',
  Selected: '#16a34a',
  'Offer Received': '#059669',
  Rejected: '#dc2626',
  Withdrawn: '#64748b',
};

export const STATUS_BADGE_VARIANT = {
  Applied: 'info',
  Assessment: 'purple',
  Interview: 'warning',
  Selected: 'success',
  'Offer Received': 'success',
  Rejected: 'danger',
  Withdrawn: 'neutral',
};

export const JOB_TYPE_COLORS = {
  'Full-time': '#2563eb',
  Internship: '#0ea5e9',
  'Part-time': '#8b5cf6',
  Contract: '#f59e0b',
};
