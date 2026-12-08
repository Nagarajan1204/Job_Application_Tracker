const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeString() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return false;
  }
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function getMonthKey(dateStr) {
  return isValidDateString(dateStr) ? dateStr.slice(0, 7) : '';
}

export function formatDisplayDate(dateStr) {
  if (!isValidDateString(dateStr)) {
    return '—';
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${SHORT_MONTH_NAMES[m - 1]} ${y}`;
}

export function formatTimeDisplay(timeStr) {
  if (typeof timeStr !== 'string' || !/^\d{2}:\d{2}$/.test(timeStr)) {
    return '';
  }
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (h < 0 || h > 23 || m < 0 || m > 59) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatIsoTimestamp(isoStr) {
  if (typeof isoStr !== 'string' || !isoStr) return '—';
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return '—';
  const d = String(parsed.getDate()).padStart(2, '0');
  const m = SHORT_MONTH_NAMES[parsed.getMonth()];
  const y = parsed.getFullYear();
  const hh = String(parsed.getHours()).padStart(2, '0');
  const mm = String(parsed.getMinutes()).padStart(2, '0');
  return `${d} ${m} ${y}, ${formatTimeDisplay(`${hh}:${mm}`)}`;
}

export function formatMonthLabel(monthKey) {
  if (typeof monthKey !== 'string' || !MONTH_REGEX.test(monthKey)) {
    return 'Select Month';
  }
  const [y, m] = monthKey.split('-').map(Number);
  if (m < 1 || m > 12) return 'Select Month';
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function formatShortMonthLabel(monthKey) {
  if (typeof monthKey !== 'string' || !MONTH_REGEX.test(monthKey)) {
    return '';
  }
  const [y, m] = monthKey.split('-').map(Number);
  if (m < 1 || m > 12) return '';
  return `${SHORT_MONTH_NAMES[m - 1]} ${y}`;
}

export function getRecentMonthKeys(count = 6, endMonthKey = getCurrentMonthKey()) {
  const safeEnd = MONTH_REGEX.test(endMonthKey) ? endMonthKey : getCurrentMonthKey();
  const [year, month] = safeEnd.split('-').map(Number);
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(year, month - 1 - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return keys;
}

export function getAvailableYears(applications = []) {
  const currentYear = new Date().getFullYear();
  const set = new Set([currentYear - 1, currentYear, currentYear + 1]);
  applications.forEach((app) => {
    if (isValidDateString(app?.applicationDate)) {
      set.add(Number(app.applicationDate.slice(0, 4)));
    }
  });
  return Array.from(set).sort((a, b) => b - a);
}

/**
 * Determines whether a Pending reminder is overdue relative to local date/time.
 */
export function isOverdueReminder(reminder) {
  if (!reminder || reminder.status !== 'Pending' || !isValidDateString(reminder.date)) {
    return false;
  }
  const today = getTodayDateString();
  if (reminder.date < today) return true;
  if (reminder.date > today) return false;
  if (reminder.time && /^\d{2}:\d{2}$/.test(reminder.time)) {
    return reminder.time < getCurrentTimeString();
  }
  return false;
}

/**
 * Builds calendar grid cells (leading padding + month days + trailing padding).
 */
export function buildMonthGrid(year, monthIndexZeroBased) {
  const firstDayOfMonth = new Date(year, monthIndexZeroBased, 1);
  const daysInMonth = new Date(year, monthIndexZeroBased + 1, 0).getDate();
  const startWeekday = firstDayOfMonth.getDay();

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ dateStr: null, dayNumber: null });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${year}-${String(monthIndexZeroBased + 1).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`;
    cells.push({ dateStr, dayNumber: day });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ dateStr: null, dayNumber: null });
  }

  return cells;
}
