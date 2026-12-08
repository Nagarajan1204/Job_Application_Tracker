import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatTimeDisplay,
  isOverdueReminder,
} from '../utils/dateUtils';
import EmptyState from './EmptyState';

export default function ReminderList({
  reminders,
  applicationMap,
  emptyTitle = 'No reminders yet',
  emptyDescription = 'Create a follow-up reminder so you never miss checking in with recruiters.',
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  if (reminders.length === 0) {
    return (
      <EmptyState icon={Bell} title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
      {reminders.map((item) => {
        const app = applicationMap.get(item.applicationId);
        const overdue = isOverdueReminder(item);
        const isCompleted = item.status === 'Completed';

        const badgeClass = isCompleted
          ? 'badge-success'
          : overdue
          ? 'badge-danger'
          : 'badge-info';

        const BadgeIcon = isCompleted
          ? CheckCircle2
          : overdue
          ? AlertCircle
          : Bell;

        const badgeLabel = isCompleted ? 'Completed' : overdue ? 'Overdue' : 'Pending';

        return (
          <article key={item.id} className="app-mobile-card">
            <div className="app-mobile-top">
              <div>
                <div className="company-cell">{item.title}</div>
                <div className="role-cell">
                  {app ? `${app.companyName} — ${app.jobRole}` : 'Application Removed'}
                </div>
              </div>

              <span className={`badge ${badgeClass}`}>
                <BadgeIcon size={12} aria-hidden="true" />
                <span>{badgeLabel}</span>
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
            </div>

            {item.notes && (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {item.notes}
              </p>
            )}

            <div className="app-mobile-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onToggleStatus(item.id)}
              >
                {isCompleted ? (
                  <>
                    <RotateCcw size={14} aria-hidden="true" />
                    Reopen
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Mark Completed
                  </>
                )}
              </button>

              <div className="row-actions">
                {onEdit && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit reminder ${item.title}`}
                    title="Edit reminder"
                  >
                    <Pencil size={16} />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon text-danger"
                    onClick={() => onDelete(item)}
                    aria-label={`Delete reminder ${item.title}`}
                    title="Delete reminder"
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
