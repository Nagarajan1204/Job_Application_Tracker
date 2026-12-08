import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  APPLICATION_STATUSES,
  DEFAULT_PREFERENCES,
  INTERVIEW_MODES,
  INTERVIEW_STATUSES,
  JOB_TYPES,
  REMINDER_STATUSES,
  STORAGE_KEYS,
} from '../utils/constants';
import { getTodayDateString, isValidDateString } from '../utils/dateUtils';

export const JobTrackerContext = createContext(null);

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeApplications(raw) {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const companyName =
        typeof item.companyName === 'string' ? item.companyName.trim() : '';
      const jobRole = typeof item.jobRole === 'string' ? item.jobRole.trim() : '';
      if (!companyName || !jobRole) return null;

      const status = APPLICATION_STATUSES.includes(item.status) ? item.status : 'Applied';
      const jobType = JOB_TYPES.includes(item.jobType) ? item.jobType : 'Full-time';
      const applicationDate = isValidDateString(item.applicationDate)
        ? item.applicationDate
        : getTodayDateString();
      const createdAt =
        typeof item.createdAt === 'string' && item.createdAt
          ? item.createdAt
          : new Date().toISOString();
      const updatedAt =
        typeof item.updatedAt === 'string' && item.updatedAt ? item.updatedAt : createdAt;

      const statusHistory = Array.isArray(item.statusHistory)
        ? item.statusHistory
            .filter((h) => h && typeof h === 'object' && typeof h.to === 'string')
            .map((h) => ({
              id: typeof h.id === 'string' && h.id ? h.id : generateId('hist'),
              from: typeof h.from === 'string' ? h.from : null,
              to: h.to,
              changedAt: typeof h.changedAt === 'string' && h.changedAt ? h.changedAt : createdAt,
            }))
        : [
            {
              id: generateId('hist'),
              from: null,
              to: status,
              changedAt: createdAt,
            },
          ];

      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId('app'),
        companyName,
        jobRole,
        location: typeof item.location === 'string' ? item.location.trim() : '',
        jobType,
        salary: typeof item.salary === 'string' ? item.salary.trim() : String(item.salary || ''),
        applicationDate,
        jobLink: typeof item.jobLink === 'string' ? item.jobLink.trim() : '',
        companyWebsite:
          typeof item.companyWebsite === 'string' ? item.companyWebsite.trim() : '',
        contactPerson:
          typeof item.contactPerson === 'string' ? item.contactPerson.trim() : '',
        contactEmail:
          typeof item.contactEmail === 'string' ? item.contactEmail.trim() : '',
        resumeVersion:
          typeof item.resumeVersion === 'string' ? item.resumeVersion.trim() : '',
        status,
        notes: typeof item.notes === 'string' ? item.notes : '',
        createdAt,
        updatedAt,
        statusHistory,
      };
    })
    .filter(Boolean);
}

function sanitizeInterviews(raw) {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const applicationId =
        typeof item.applicationId === 'string' ? item.applicationId.trim() : '';
      const round = typeof item.round === 'string' ? item.round.trim() : '';
      if (!applicationId || !round) return null;

      const createdAt =
        typeof item.createdAt === 'string' && item.createdAt
          ? item.createdAt
          : new Date().toISOString();

      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId('int'),
        applicationId,
        round,
        date: isValidDateString(item.date) ? item.date : getTodayDateString(),
        time: typeof item.time === 'string' ? item.time.trim() : '',
        mode: INTERVIEW_MODES.includes(item.mode) ? item.mode : 'Online',
        meetingLinkOrLocation:
          typeof item.meetingLinkOrLocation === 'string'
            ? item.meetingLinkOrLocation.trim()
            : '',
        status: INTERVIEW_STATUSES.includes(item.status) ? item.status : 'Upcoming',
        notes: typeof item.notes === 'string' ? item.notes : '',
        createdAt,
        updatedAt:
          typeof item.updatedAt === 'string' && item.updatedAt ? item.updatedAt : createdAt,
      };
    })
    .filter(Boolean);
}

function sanitizeReminders(raw) {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const applicationId =
        typeof item.applicationId === 'string' ? item.applicationId.trim() : '';
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      if (!applicationId || !title) return null;

      const createdAt =
        typeof item.createdAt === 'string' && item.createdAt
          ? item.createdAt
          : new Date().toISOString();

      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId('rem'),
        applicationId,
        title,
        date: isValidDateString(item.date) ? item.date : getTodayDateString(),
        time: typeof item.time === 'string' ? item.time.trim() : '',
        notes: typeof item.notes === 'string' ? item.notes : '',
        status: REMINDER_STATUSES.includes(item.status) ? item.status : 'Pending',
        createdAt,
        updatedAt:
          typeof item.updatedAt === 'string' && item.updatedAt ? item.updatedAt : createdAt,
      };
    })
    .filter(Boolean);
}

function sanitizeTheme(raw) {
  return raw === 'dark' ? 'dark' : 'light';
}

function sanitizePreferences(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_PREFERENCES;
  return {
    defaultSort: raw.defaultSort === 'oldest' ? 'oldest' : 'newest',
    showCompletedInCalendar:
      typeof raw.showCompletedInCalendar === 'boolean'
        ? raw.showCompletedInCalendar
        : DEFAULT_PREFERENCES.showCompletedInCalendar,
    showOverdueBanner:
      typeof raw.showOverdueBanner === 'boolean'
        ? raw.showOverdueBanner
        : DEFAULT_PREFERENCES.showOverdueBanner,
  };
}

export function JobTrackerProvider({ children }) {
  const [applications, setApplications] = useLocalStorage(
    STORAGE_KEYS.APPLICATIONS,
    [],
    sanitizeApplications
  );
  const [interviews, setInterviews] = useLocalStorage(
    STORAGE_KEYS.INTERVIEWS,
    [],
    sanitizeInterviews
  );
  const [reminders, setReminders] = useLocalStorage(
    STORAGE_KEYS.REMINDERS,
    [],
    sanitizeReminders
  );
  const [theme, setTheme] = useLocalStorage(
    STORAGE_KEYS.THEME,
    'light',
    sanitizeTheme
  );
  const [preferences, setPreferences] = useLocalStorage(
    STORAGE_KEYS.PREFERENCES,
    DEFAULT_PREFERENCES,
    sanitizePreferences
  );

  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Application CRUD
  const addApplication = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const status = APPLICATION_STATUSES.includes(payload.status)
        ? payload.status
        : 'Applied';

      const newApp = {
        id: generateId('app'),
        companyName: payload.companyName.trim(),
        jobRole: payload.jobRole.trim(),
        location: (payload.location || '').trim(),
        jobType: payload.jobType,
        salary: (payload.salary || '').trim(),
        applicationDate: payload.applicationDate,
        jobLink: (payload.jobLink || '').trim(),
        companyWebsite: (payload.companyWebsite || '').trim(),
        contactPerson: (payload.contactPerson || '').trim(),
        contactEmail: (payload.contactEmail || '').trim(),
        resumeVersion: (payload.resumeVersion || '').trim(),
        status,
        notes: (payload.notes || '').trim(),
        createdAt: now,
        updatedAt: now,
        statusHistory: [
          {
            id: generateId('hist'),
            from: null,
            to: status,
            changedAt: now,
          },
        ],
      };

      setApplications((prev) => [newApp, ...prev]);
      return newApp;
    },
    [setApplications]
  );

  const updateApplication = useCallback(
    (id, payload) => {
      const now = new Date().toISOString();
      let updatedApp = null;

      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== id) return app;
          const nextStatus = APPLICATION_STATUSES.includes(payload.status)
            ? payload.status
            : app.status;
          const statusChanged = app.status !== nextStatus;
          const nextHistory = statusChanged
            ? [
                ...(app.statusHistory || []),
                {
                  id: generateId('hist'),
                  from: app.status,
                  to: nextStatus,
                  changedAt: now,
                },
              ]
            : app.statusHistory || [];

          updatedApp = {
            ...app,
            companyName: payload.companyName.trim(),
            jobRole: payload.jobRole.trim(),
            location: (payload.location || '').trim(),
            jobType: payload.jobType,
            salary: (payload.salary || '').trim(),
            applicationDate: payload.applicationDate,
            jobLink: (payload.jobLink || '').trim(),
            companyWebsite: (payload.companyWebsite || '').trim(),
            contactPerson: (payload.contactPerson || '').trim(),
            contactEmail: (payload.contactEmail || '').trim(),
            resumeVersion: (payload.resumeVersion || '').trim(),
            status: nextStatus,
            notes: (payload.notes || '').trim(),
            updatedAt: now,
            statusHistory: nextHistory,
          };
          return updatedApp;
        })
      );

      return updatedApp;
    },
    [setApplications]
  );

  const updateApplicationStatus = useCallback(
    (id, nextStatus) => {
      if (!APPLICATION_STATUSES.includes(nextStatus)) return;
      const now = new Date().toISOString();

      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== id || app.status === nextStatus) return app;
          return {
            ...app,
            status: nextStatus,
            updatedAt: now,
            statusHistory: [
              ...(app.statusHistory || []),
              {
                id: generateId('hist'),
                from: app.status,
                to: nextStatus,
                changedAt: now,
              },
            ],
          };
        })
      );
    },
    [setApplications]
  );

  const deleteApplication = useCallback(
    (id) => {
      setApplications((prev) => prev.filter((app) => app.id !== id));
      setInterviews((prev) => prev.filter((item) => item.applicationId !== id));
      setReminders((prev) => prev.filter((item) => item.applicationId !== id));
    },
    [setApplications, setInterviews, setReminders]
  );

  const getApplicationById = useCallback(
    (id) => applications.find((app) => app.id === id) || null,
    [applications]
  );

  // Interview CRUD
  const addInterview = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const newInterview = {
        id: generateId('int'),
        applicationId: payload.applicationId,
        round: payload.round.trim(),
        date: payload.date,
        time: (payload.time || '').trim(),
        mode: payload.mode || 'Online',
        meetingLinkOrLocation: (payload.meetingLinkOrLocation || '').trim(),
        status: payload.status || 'Upcoming',
        notes: (payload.notes || '').trim(),
        createdAt: now,
        updatedAt: now,
      };
      setInterviews((prev) => [newInterview, ...prev]);
      return newInterview;
    },
    [setInterviews]
  );

  const updateInterview = useCallback(
    (id, payload) => {
      const now = new Date().toISOString();
      setInterviews((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            applicationId: payload.applicationId,
            round: payload.round.trim(),
            date: payload.date,
            time: (payload.time || '').trim(),
            mode: payload.mode || 'Online',
            meetingLinkOrLocation: (payload.meetingLinkOrLocation || '').trim(),
            status: payload.status || 'Upcoming',
            notes: (payload.notes || '').trim(),
            updatedAt: now,
          };
        })
      );
    },
    [setInterviews]
  );

  const deleteInterview = useCallback(
    (id) => {
      setInterviews((prev) => prev.filter((item) => item.id !== id));
    },
    [setInterviews]
  );

  // Reminder CRUD
  const addReminder = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const newReminder = {
        id: generateId('rem'),
        applicationId: payload.applicationId,
        title: payload.title.trim(),
        date: payload.date,
        time: (payload.time || '').trim(),
        notes: (payload.notes || '').trim(),
        status: payload.status || 'Pending',
        createdAt: now,
        updatedAt: now,
      };
      setReminders((prev) => [newReminder, ...prev]);
      return newReminder;
    },
    [setReminders]
  );

  const updateReminder = useCallback(
    (id, payload) => {
      const now = new Date().toISOString();
      setReminders((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            applicationId: payload.applicationId,
            title: payload.title.trim(),
            date: payload.date,
            time: (payload.time || '').trim(),
            notes: (payload.notes || '').trim(),
            status: payload.status || 'Pending',
            updatedAt: now,
          };
        })
      );
    },
    [setReminders]
  );

  const toggleReminderStatus = useCallback(
    (id) => {
      const now = new Date().toISOString();
      setReminders((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            status: item.status === 'Completed' ? 'Pending' : 'Completed',
            updatedAt: now,
          };
        })
      );
    },
    [setReminders]
  );

  const deleteReminder = useCallback(
    (id) => {
      setReminders((prev) => prev.filter((item) => item.id !== id));
    },
    [setReminders]
  );

  // Theme & Settings
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const updatePreferences = useCallback(
    (partial) => {
      setPreferences((prev) => ({ ...prev, ...partial }));
    },
    [setPreferences]
  );

  const clearAllData = useCallback(() => {
    setApplications([]);
    setInterviews([]);
    setReminders([]);
    setPreferences(DEFAULT_PREFERENCES);
  }, [setApplications, setInterviews, setReminders, setPreferences]);

  const applicationMap = useMemo(
    () => new Map(applications.map((app) => [app.id, app])),
    [applications]
  );

  const value = useMemo(
    () => ({
      applications,
      applicationMap,
      interviews,
      reminders,
      theme,
      preferences,
      toast,
      addApplication,
      updateApplication,
      updateApplicationStatus,
      deleteApplication,
      getApplicationById,
      addInterview,
      updateInterview,
      deleteInterview,
      addReminder,
      updateReminder,
      toggleReminderStatus,
      deleteReminder,
      toggleTheme,
      setTheme,
      updatePreferences,
      clearAllData,
      showToast,
      dismissToast,
    }),
    [
      applications,
      applicationMap,
      interviews,
      reminders,
      theme,
      preferences,
      toast,
      addApplication,
      updateApplication,
      updateApplicationStatus,
      deleteApplication,
      getApplicationById,
      addInterview,
      updateInterview,
      deleteInterview,
      addReminder,
      updateReminder,
      toggleReminderStatus,
      deleteReminder,
      toggleTheme,
      setTheme,
      updatePreferences,
      clearAllData,
      showToast,
      dismissToast,
    ]
  );

  return (
    <JobTrackerContext.Provider value={value}>
      {children}
    </JobTrackerContext.Provider>
  );
}
