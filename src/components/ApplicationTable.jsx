import { ExternalLink, Eye, Pencil, Trash2 } from 'lucide-react';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDisplayDate } from '../utils/dateUtils';
import { isSafeExternalUrl } from '../utils/validators';
import ApplicationCard from './ApplicationCard';
import StatusBadge from './StatusBadge';

export default function ApplicationTable({
  applications,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <>
      <div className="table-wrapper">
        <table className="app-table">
          <thead>
            <tr>
              <th>Company &amp; Role</th>
              <th>Location</th>
              <th>Job Type</th>
              <th>Salary</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const hasValidLink = isSafeExternalUrl(app.jobLink);
              return (
                <tr key={app.id}>
                  <td>
                    <div className="company-cell">{app.companyName}</div>
                    <div className="role-cell">{app.jobRole}</div>
                  </td>
                  <td>{app.location || <span className="text-muted">—</span>}</td>
                  <td>
                    <span className="badge badge-neutral">{app.jobType}</span>
                  </td>
                  <td>{app.salary || <span className="text-muted">—</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {formatDisplayDate(app.applicationDate)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-start' }}>
                      <StatusBadge status={app.status} />
                      <select
                        aria-label={`Quick status update for ${app.companyName} ${app.jobRole}`}
                        className="form-control status-inline-select"
                        value={app.status}
                        onChange={(e) => onStatusChange(app.id, e.target.value)}
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td>
                    <div className="row-actions">
                      {hasValidLink && (
                        <a
                          href={app.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost btn-icon"
                          aria-label={`Open job posting for ${app.companyName}`}
                          title="Open job posting"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => onView(app)}
                        aria-label={`View details and timeline for ${app.companyName}`}
                        title="View details & timeline"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => onEdit(app)}
                        aria-label={`Edit ${app.companyName} application`}
                        title="Edit application"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon text-danger"
                        onClick={() => onDelete(app)}
                        aria-label={`Delete ${app.companyName} application`}
                        title="Delete application"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mobile-cards-list">
        {applications.map((app) => (
          <ApplicationCard
            key={app.id}
            application={app}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </>
  );
}
