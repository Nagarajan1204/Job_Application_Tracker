import { formatIsoTimestamp } from '../utils/dateUtils';
import { buildApplicationTimeline } from '../utils/calculations';

export default function ApplicationTimeline({ application, interviews, reminders }) {
  const events = buildApplicationTimeline(application, interviews, reminders);

  if (events.length === 0) {
    return (
      <p className="text-muted" style={{ margin: 0 }}>
        No timeline events recorded yet.
      </p>
    );
  }

  return (
    <div className="timeline" aria-label="Application timeline">
      {events.map((event) => (
        <div key={event.id} className="timeline-item">
          <span className={`timeline-dot ${event.kind}`} aria-hidden="true" />
          <div className="timeline-title">{event.title}</div>
          <div className="timeline-time">{formatIsoTimestamp(event.timestamp)}</div>
          <div className="timeline-desc">{event.description}</div>
        </div>
      ))}
    </div>
  );
}
