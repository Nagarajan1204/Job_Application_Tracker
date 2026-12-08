import { ExternalLink, Eye, Pencil, Trash2, MapPin, Briefcase, Banknote } from 'lucide-react';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDisplayDate } from '../utils/dateUtils';
import { isSafeExternalUrl } from '../utils/validators';
import StatusBadge from './StatusBadge';

export default function ApplicationCard({
  application,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const hasValidJobLink = isSafeExternalUrl(application.jobLink);

  return (
    <article className="app-mobile-card">
      <div className="app-mobile-top">
        <div>
          <div className="company-cell">{application.companyName}</div>
          <div className="role-cell">{application.jobRole}</div>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="app-mobile-meta">
        <span>
          <Briefcase size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
          {application.jobType}
        </span>
        {application.location && (
          <span>
            <MapPin size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
            {application.location}
          </span>
        )}
        {application.salary && (
          <span>
            <Banknote size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
            {application.salary}
          </span>
        )}
        <span>Applied: {formatDisplayDate(application.applicationDate)}</span>
      </div>

      <div className="app-mobile-footer">
        <select
          aria-label={`Change status for ${application.companyName} ${application.jobRole}`}
          className="form-control status-inline-select"
          value={application.status}
          onChange={(e) => onStatusChange(application.id, e.target.value)}
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div className="row-actions">
          {hasValidJobLink && (
            <a
              href={application.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-icon"
              aria-label={`Open job posting for ${application.companyName}`}
              title="Open job link"
            >
              <ExternalLink size={16} />
            </a>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => onView(application)}
            aria-label={`View timeline and details for ${application.companyName}`}
            title="View details & timeline"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.companyName} application`}
            title="Edit"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon text-danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.companyName} application`}
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
