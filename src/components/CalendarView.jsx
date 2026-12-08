import { useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  buildMonthGrid,
  formatDisplayDate,
  formatTimeDisplay,
  getTodayDateString,
  isOverdueReminder,
} from '../utils/dateUtils';
import { isSafeExternalUrl } from '../utils/validators';
import EmptyState from './EmptyState';

export default function CalendarView({
  interviews,
  reminders,
  applicationMap,
  showCompleted = true,
}) {
  const todayStr = getTodayDateString();
  const [todayYear, todayMonth] = todayStr.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonthIdx, setViewMonthIdx] = useState(todayMonth - 1);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonthIdx),
    [viewYear, viewMonthIdx]
  );

  const currentMonthPrefix = `${viewYear}-${String(viewMonthIdx + 1).padStart(2, '0')}`;

  const eventsByDate = useMemo(() => {
    const map = new Map();

    const pushEvent = (dateStr, event) => {
      if (!dateStr || !dateStr.startsWith(currentMonthPrefix)) return;
      if (!map.has(dateStr)) map.set(dateStr, []);
      map.get(dateStr).push(event);
    };

    interviews.forEach((item) => {
      if (item.status === 'Cancelled') return;
      if (!showCompleted && item.status === 'Completed') return;
      const app = applicationMap.get(item.applicationId);
      pushEvent(item.date, {
        id: `int-${item.id}`,
        kind: 'interview',
        status: item.status,
        title: `${item.round} (${app?.companyName || 'Interview'})`,
        companyName: app?.companyName || 'Application Removed',
        jobRole: app?.jobRole || '—',
        date: item.date,
        time: item.time,
        mode: item.mode,
        meetingLinkOrLocation: item.meetingLinkOrLocation,
        notes: item.notes,
      });
    });

    reminders.forEach((item) => {
      if (!showCompleted && item.status === 'Completed') return;
      const app = applicationMap.get(item.applicationId);
      const overdue = isOverdueReminder(item);
      pushEvent(item.date, {
        id: `rem-${item.id}`,
        kind: 'reminder',
        status: overdue ? 'Overdue' : item.status,
        overdue,
        title: item.title,
        companyName: app?.companyName || 'Application Removed',
        jobRole: app?.jobRole || '—',
        date: item.date,
        time: item.time,
        notes: item.notes,
      });
    });

    return map;
  }, [interviews, reminders, applicationMap, showCompleted, currentMonthPrefix]);

  const totalMonthEvents = Array.from(eventsByDate.values()).reduce(
    (sum, list) => sum + list.length,
    0
  );

  const goPrevMonth = () => {
    setSelectedEvent(null);
    if (viewMonthIdx === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIdx(11);
    } else {
      setViewMonthIdx((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    setSelectedEvent(null);
    if (viewMonthIdx === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIdx(0);
    } else {
      setViewMonthIdx((m) => m + 1);
    }
  };

  const goToday = () => {
    setSelectedEvent(null);
    setViewYear(todayYear);
    setViewMonthIdx(todayMonth - 1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="card">
        <div className="calendar-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="card-title">
              {MONTH_NAMES[viewMonthIdx]} {viewYear}
            </h2>
            <p className="card-subtitle">
              Click any interview or reminder to inspect details
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-warning">
              <CalendarClock size={12} aria-hidden="true" />
              Interview
            </span>
            <span className="badge badge-info">
              <Bell size={12} aria-hidden="true" />
              Reminder
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={goPrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={goToday}
            >
              Today
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={goNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-grid" role="grid" aria-label="Monthly schedule calendar">
          {WEEKDAY_NAMES.map((day) => (
            <div key={day} className="calendar-weekday" role="columnheader">
              {day}
            </div>
          ))}

          {cells.map((cell, index) => {
            if (!cell.dateStr) {
              return <div key={`empty-${index}`} className="calendar-cell empty" />;
            }

            const dayEvents = eventsByDate.get(cell.dateStr) || [];
            const isToday = cell.dateStr === todayStr;

            return (
              <div
                key={cell.dateStr}
                className={`calendar-cell ${isToday ? 'today' : ''}`}
              >
                <div className="calendar-day-num">{cell.dayNumber}</div>
                {dayEvents.map((ev) => {
                  const isInterview = ev.kind === 'interview';
                  const btnClass = isInterview
                    ? ev.status === 'Completed'
                      ? 'interview-completed'
                      : 'interview'
                    : ev.overdue
                    ? 'reminder-overdue'
                    : 'reminder';

                  return (
                    <button
                      key={ev.id}
                      type="button"
                      className={`calendar-event-btn ${btnClass}`}
                      onClick={() => setSelectedEvent(ev)}
                      title={`${isInterview ? 'Interview' : 'Reminder'}: ${ev.title}`}
                    >
                      {isInterview ? (
                        <CalendarClock size={12} style={{ flexShrink: 0 }} aria-hidden="true" />
                      ) : (
                        <Bell size={12} style={{ flexShrink: 0 }} aria-hidden="true" />
                      )}
                      <span>
                        {isInterview ? 'Interview: ' : 'Reminder: '}
                        {ev.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {totalMonthEvents === 0 && (
          <div style={{ marginTop: '1rem' }}>
            <EmptyState
              icon={CalendarIcon}
              title={`No events in ${MONTH_NAMES[viewMonthIdx]} ${viewYear}`}
              description="Schedule an interview or add a follow-up reminder to see events on this month's calendar."
            />
          </div>
        )}
      </div>

      {selectedEvent && (
        <section className="card" aria-live="polite">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {selectedEvent.kind === 'interview' ? 'Interview Details' : 'Reminder Details'}
              </h3>
              <p className="card-subtitle">
                {selectedEvent.companyName} — {selectedEvent.jobRole}
              </p>
            </div>
            <span
              className={`badge ${
                selectedEvent.status === 'Completed'
                  ? 'badge-success'
                  : selectedEvent.overdue
                  ? 'badge-danger'
                  : 'badge-warning'
              }`}
            >
              {selectedEvent.kind === 'interview' ? (
                <CalendarClock size={12} aria-hidden="true" />
              ) : (
                <Bell size={12} aria-hidden="true" />
              )}
              {selectedEvent.kind === 'interview' ? 'Interview' : 'Reminder'} ·{' '}
              {selectedEvent.status}
            </span>
          </div>

          <div className="detail-grid">
            <div>
              <div className="detail-item-label">Title / Round</div>
              <div className="detail-item-val">{selectedEvent.title}</div>
            </div>
            <div>
              <div className="detail-item-label">Date &amp; Time</div>
              <div className="detail-item-val">
                {formatDisplayDate(selectedEvent.date)}
                {selectedEvent.time ? ` at ${formatTimeDisplay(selectedEvent.time)}` : ''}
              </div>
            </div>
            {selectedEvent.mode && (
              <div>
                <div className="detail-item-label">Mode</div>
                <div className="detail-item-val">{selectedEvent.mode}</div>
              </div>
            )}
            {selectedEvent.meetingLinkOrLocation && (
              <div>
                <div className="detail-item-label">Meeting Link / Location</div>
                <div className="detail-item-val">
                  {isSafeExternalUrl(selectedEvent.meetingLinkOrLocation) ? (
                    <a
                      href={selectedEvent.meetingLinkOrLocation}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="external-link"
                    >
                      Join Meeting <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    selectedEvent.meetingLinkOrLocation
                  )}
                </div>
              </div>
            )}
          </div>

          {selectedEvent.notes && (
            <p style={{ margin: '0.85rem 0 0', fontSize: '0.9rem' }}>
              <strong>Notes:</strong> {selectedEvent.notes}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
