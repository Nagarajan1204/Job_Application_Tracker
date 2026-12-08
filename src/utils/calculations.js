import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  JOB_TYPE_COLORS,
  STATUS_COLORS,
} from './constants.js';
import {
  getMonthKey,
  getRecentMonthKeys,
  isOverdueReminder,
  isValidDateString,
} from './dateUtils.js';

/**
 * Computes dashboard KPI counts from live applications and interviews.
 * Uses a Set of application IDs for Interviews to avoid double-counting.
 */
export function calculateDashboardStats(applications = [], interviews = []) {
  const appIdSet = new Set(applications.map((a) => a.id));
  const interviewAppIds = new Set();

  let appliedCount = 0;
  let selectedCount = 0;
  let rejectedCount = 0;

  for (const app of applications) {
    if (app.status === 'Applied') appliedCount += 1;
    if (app.status === 'Interview') interviewAppIds.add(app.id);
    if (app.status === 'Selected' || app.status === 'Offer Received') selectedCount += 1;
    if (app.status === 'Rejected') rejectedCount += 1;
  }

  for (const interview of interviews) {
    if (interview.status === 'Upcoming' && appIdSet.has(interview.applicationId)) {
      interviewAppIds.add(interview.applicationId);
    }
  }

  return {
    totalApplications: applications.length,
    appliedCount,
    interviewStageCount: interviewAppIds.size,
    selectedCount,
    rejectedCount,
  };
}

export function sortApplications(applications = [], sortOrder = 'newest') {
  return [...applications].sort((a, b) => {
    const dateA = a?.applicationDate || '';
    const dateB = b?.applicationDate || '';
    if (dateA !== dateB) {
      return sortOrder === 'oldest'
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA);
    }
    const createdA = a?.createdAt || '';
    const createdB = b?.createdAt || '';
    return sortOrder === 'oldest'
      ? createdA.localeCompare(createdB)
      : createdB.localeCompare(createdA);
  });
}

export function filterAndSortApplications(applications = [], filters = {}) {
  const {
    search = '',
    status = 'all',
    jobType = 'all',
    company = 'all',
    location = 'all',
    month = '',
    startDate = '',
    endDate = '',
    sortOrder = 'newest',
  } = filters;

  const query = search.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    if (!app) return false;

    if (status !== 'all' && app.status !== status) return false;
    if (jobType !== 'all' && app.jobType !== jobType) return false;
    if (company !== 'all' && (app.companyName || '').trim() !== company) return false;
    if (location !== 'all' && (app.location || '').trim() !== location) return false;
    if (month && getMonthKey(app.applicationDate) !== month) return false;

    if (
      isValidDateString(startDate) &&
      (!isValidDateString(app.applicationDate) || app.applicationDate < startDate)
    ) {
      return false;
    }

    if (
      isValidDateString(endDate) &&
      (!isValidDateString(app.applicationDate) || app.applicationDate > endDate)
    ) {
      return false;
    }

    if (query) {
      const companyMatch = (app.companyName || '').toLowerCase().includes(query);
      const roleMatch = (app.jobRole || '').toLowerCase().includes(query);
      const locationMatch = (app.location || '').toLowerCase().includes(query);
      const notesMatch = (app.notes || '').toLowerCase().includes(query);
      if (!companyMatch && !roleMatch && !locationMatch && !notesMatch) {
        return false;
      }
    }

    return true;
  });

  return sortApplications(filtered, sortOrder);
}

export function getUniqueFieldValues(applications = [], field) {
  const set = new Set();
  for (const app of applications) {
    const val = typeof app?.[field] === 'string' ? app[field].trim() : '';
    if (val) set.add(val);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function calculateStatusBreakdown(applications = []) {
  const counts = new Map(APPLICATION_STATUSES.map((s) => [s, 0]));
  for (const app of applications) {
    if (counts.has(app.status)) {
      counts.set(app.status, counts.get(app.status) + 1);
    }
  }
  const items = Array.from(counts.entries())
    .map(([status, count]) => ({
      status,
      count,
      color: STATUS_COLORS[status] || '#64748b',
    }))
    .filter((item) => item.count > 0);

  return {
    items,
    labels: items.map((i) => i.status),
    counts: items.map((i) => i.count),
    colors: items.map((i) => i.color),
  };
}

export function calculateJobTypeBreakdown(applications = []) {
  const counts = new Map(JOB_TYPES.map((t) => [t, 0]));
  for (const app of applications) {
    if (counts.has(app.jobType)) {
      counts.set(app.jobType, counts.get(app.jobType) + 1);
    }
  }
  const items = Array.from(counts.entries())
    .map(([jobType, count]) => ({
      jobType,
      count,
      color: JOB_TYPE_COLORS[jobType] || '#64748b',
    }))
    .filter((item) => item.count > 0);

  return {
    items,
    labels: items.map((i) => i.jobType),
    counts: items.map((i) => i.count),
    colors: items.map((i) => i.color),
  };
}

export function calculateCompanyBreakdown(applications = []) {
  const map = new Map();
  for (const app of applications) {
    const name = (app.companyName || '').trim() || 'Unknown';
    map.set(name, (map.get(name) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([companyName, count]) => ({ companyName, count }))
    .sort((a, b) => b.count - a.count || a.companyName.localeCompare(b.companyName));
}

export function calculateMonthlyApplications(applications = [], count = 6, endMonthKey) {
  const monthKeys = getRecentMonthKeys(count, endMonthKey);
  const buckets = new Map(monthKeys.map((key) => [key, 0]));

  for (const app of applications) {
    const key = getMonthKey(app?.applicationDate);
    if (buckets.has(key)) {
      buckets.set(key, buckets.get(key) + 1);
    }
  }

  return monthKeys.map((monthKey) => ({
    monthKey,
    count: buckets.get(monthKey),
  }));
}

export function sortInterviewsByDateTime(interviews = [], ascending = true) {
  return [...interviews].sort((a, b) => {
    const keyA = `${a?.date || ''} ${a?.time || '23:59'}`;
    const keyB = `${b?.date || ''} ${b?.time || '23:59'}`;
    return ascending ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
  });
}

export function sortReminders(reminders = []) {
  return [...reminders].sort((a, b) => {
    const overdueA = isOverdueReminder(a) ? 0 : 1;
    const overdueB = isOverdueReminder(b) ? 0 : 1;
    if (overdueA !== overdueB) return overdueA - overdueB;
    const keyA = `${a?.date || ''} ${a?.time || '23:59'}`;
    const keyB = `${b?.date || ''} ${b?.time || '23:59'}`;
    return keyA.localeCompare(keyB);
  });
}

export function calculateInterviewStats(interviews = []) {
  let upcoming = 0;
  let completed = 0;
  let cancelled = 0;
  for (const item of interviews) {
    if (item.status === 'Upcoming') upcoming += 1;
    else if (item.status === 'Completed') completed += 1;
    else if (item.status === 'Cancelled') cancelled += 1;
  }
  return { total: interviews.length, upcoming, completed, cancelled };
}

/**
 * Builds chronological timeline events for a single application.
 */
export function buildApplicationTimeline(application, interviews = [], reminders = []) {
  if (!application) return [];
  const events = [];

  events.push({
    id: `created-${application.id}`,
    kind: 'created',
    timestamp: application.createdAt || `${application.applicationDate}T00:00:00.000Z`,
    title: 'Application Created',
    description: `Submitted ${application.jobRole} application at ${application.companyName} (Status: ${
      application.statusHistory?.[0]?.to || application.status
    }).`,
  });

  if (Array.isArray(application.statusHistory)) {
    application.statusHistory.forEach((entry) => {
      if (entry.from === null) return;
      events.push({
        id: `status-${entry.id}`,
        kind: 'status',
        timestamp: entry.changedAt,
        title: `Status Changed: ${entry.from} → ${entry.to}`,
        description: `Updated status from ${entry.from} to ${entry.to}.`,
      });
    });
  }

  interviews
    .filter((item) => item.applicationId === application.id)
    .forEach((item) => {
      events.push({
        id: `int-sched-${item.id}`,
        kind: 'interview',
        timestamp: item.createdAt || `${item.date}T00:00:00.000Z`,
        title: `Interview Scheduled: ${item.round}`,
        description: `Scheduled for ${item.date}${item.time ? ` at ${item.time}` : ''} (${item.mode}).`,
      });
      if (item.status === 'Completed' || item.status === 'Cancelled') {
        events.push({
          id: `int-status-${item.id}`,
          kind: item.status === 'Completed' ? 'interview-done' : 'interview-cancelled',
          timestamp: item.updatedAt || item.createdAt || `${item.date}T00:00:00.000Z`,
          title: `Interview ${item.status}: ${item.round}`,
          description: `${item.round} interview marked as ${item.status}.`,
        });
      }
    });

  reminders
    .filter((item) => item.applicationId === application.id)
    .forEach((item) => {
      events.push({
        id: `rem-add-${item.id}`,
        kind: 'reminder',
        timestamp: item.createdAt || `${item.date}T00:00:00.000Z`,
        title: `Reminder Created: ${item.title}`,
        description: `Due on ${item.date}${item.time ? ` at ${item.time}` : ''}.`,
      });
      if (item.status === 'Completed') {
        events.push({
          id: `rem-done-${item.id}`,
          kind: 'reminder-done',
          timestamp: item.updatedAt || item.createdAt || `${item.date}T00:00:00.000Z`,
          title: `Reminder Completed: ${item.title}`,
          description: 'Follow-up reminder marked completed.',
        });
      }
    });

  return events.sort((a, b) => (a.timestamp || '').localeCompare(b.timestamp || ''));
}
