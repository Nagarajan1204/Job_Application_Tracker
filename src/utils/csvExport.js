export function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(headers, rows, filename) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return false;
  }

  const csvLines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvValue(cell)).join(',')
  );
  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);

  return true;
}

export function generateApplicationsCsv(applications = []) {
  const headers = [
    'Company Name',
    'Job Role',
    'Location',
    'Job Type',
    'Salary',
    'Application Date',
    'Job Link',
    'Status',
    'Resume Version',
    'Notes',
  ];

  const rows = applications.map((app) => [
    app.companyName || '',
    app.jobRole || '',
    app.location || '',
    app.jobType || '',
    app.salary || '',
    app.applicationDate || '',
    app.jobLink || '',
    app.status || '',
    app.resumeVersion || '',
    app.notes || '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvValue(cell)).join(','))
    .join('\r\n');
}

export function downloadApplicationsCsv(applications = [], filename = 'job-applications.csv') {
  const headers = [
    'Company Name',
    'Job Role',
    'Location',
    'Job Type',
    'Salary',
    'Application Date',
    'Job Link',
    'Status',
    'Resume Version',
    'Notes',
  ];

  const rows = applications.map((app) => [
    app.companyName || '',
    app.jobRole || '',
    app.location || '',
    app.jobType || '',
    app.salary || '',
    app.applicationDate || '',
    app.jobLink || '',
    app.status || '',
    app.resumeVersion || '',
    app.notes || '',
  ]);

  return triggerCsvDownload(headers, rows, filename);
}

export function downloadInterviewsCsv(
  interviews = [],
  applicationMap = new Map(),
  filename = 'job-interviews.csv'
) {
  const headers = [
    'Company Name',
    'Job Role',
    'Interview Round',
    'Date',
    'Time',
    'Mode',
    'Meeting Link / Location',
    'Status',
    'Notes',
  ];

  const rows = interviews.map((item) => {
    const app = applicationMap.get(item.applicationId);
    return [
      app?.companyName || 'Missing Application',
      app?.jobRole || '—',
      item.round || '',
      item.date || '',
      item.time || '',
      item.mode || '',
      item.meetingLinkOrLocation || '',
      item.status || '',
      item.notes || '',
    ];
  });

  return triggerCsvDownload(headers, rows, filename);
}

export function downloadRemindersCsv(
  reminders = [],
  applicationMap = new Map(),
  filename = 'job-reminders.csv'
) {
  const headers = [
    'Company Name',
    'Job Role',
    'Reminder Title',
    'Date',
    'Time',
    'Status',
    'Notes',
  ];

  const rows = reminders.map((item) => {
    const app = applicationMap.get(item.applicationId);
    return [
      app?.companyName || 'Missing Application',
      app?.jobRole || '—',
      item.title || '',
      item.date || '',
      item.time || '',
      item.status || '',
      item.notes || '',
    ];
  });

  return triggerCsvDownload(headers, rows, filename);
}
