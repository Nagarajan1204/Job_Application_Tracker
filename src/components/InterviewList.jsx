import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  Video,
  XCircle,
} from 'lucide-react';
import { formatDisplayDate, formatTimeDisplay } from '../utils/dateUtils';
import { isSafeExternalUrl } from '../utils/validators';
import EmptyState from './EmptyState';

export default function InterviewList({
  interviews,
  applicationMap,
  emptyTitle = 'No interviews scheduled',
  emptyDescription = 'Schedule an interview to track upcoming rounds and notes.',
  onEdit,
  onDelete,
  onMarkCompleted,
}) {
  if (interviews.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {interviews.map((item) => {
        const app = applicationMap.get(item.applicationId);
        const hasMeetingUrl = isSafeExternalUrl(item.meetingLinkOrLocation);
        const statusBadgeClass =
          item.status === 'Completed'
            ? 'badge-success'
            : item.status === 'Cancelled'
            ? 'badge-danger'
            : 'badge-warning';

        const StatusIcon =
          item.status === 'Completed'
            ? CheckCircle2
            : item.status === 'Cancelled'
            ? XCircle
            : Clock;

        return (
          <article key={item.id} className="app-mobile-card">
            <div className="app-mobile-top">
              <div>
                <div className="company-cell">
                  {app ? `${app.companyName} — ${app.jobRole}` : 'Application Removed'}
                </div>
                <div className="role-cell">Round: {item.round}</div>
              </div>

              <span className={`badge ${statusBadgeClass}`}>
                <StatusIcon size={12} aria-hidden="true" />
                <span>{item.status}</span>
              </span>
            </div>

            <div className="app-mobile-meta">
              <span>
                <Calendar size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                {formatDisplayDate(item.date)}
              </span>
              {item.time && (
                <span>
                  <Clock size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                  {formatTimeDisplay(item.time)}
                </span>
              )}
              <span className="badge badge-neutral">
                <Video size={12} aria-hidden="true" />
                {item.mode}
              </span>
              {item.meetingLinkOrLocation &&
                (hasMeetingUrl ? (
                  <a
                    href={item.meetingLinkOrLocation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="external-link"
                  >
                    Join Meeting <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <span>
                    <MapPin size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                    {item.meetingLinkOrLocation}
                  </span>
                ))}
            </div>

            {item.notes && (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {item.notes}
              </p>
            )}

            <div className="app-mobile-footer">
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {item.status === 'Upcoming' && onMarkCompleted && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onMarkCompleted(item)}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Mark Completed
                  </button>
                )}
              </div>

              <div className="row-actions">
                {onEdit && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${item.round} interview`}
                    title="Edit interview"
                  >
                    <Pencil size={16} />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon text-danger"
                    onClick={() => onDelete(item)}
                    aria-label={`Delete ${item.round} interview`}
                    title="Delete interview"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
