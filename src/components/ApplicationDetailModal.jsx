import { useEffect } from 'react';
import { ExternalLink, Mail, Pencil, X } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDisplayDate } from '../utils/dateUtils';
import { isSafeExternalUrl } from '../utils/validators';
import StatusBadge from './StatusBadge';
import ApplicationTimeline from './ApplicationTimeline';

export default function ApplicationDetailModal({ application, onClose, onEdit }) {
  const { interviews, reminders, updateApplicationStatus, showToast } = useApplications();

  useEffect(() => {
    if (!application) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [application, onClose]);

  if (!application) return null;

  const hasJobLink = isSafeExternalUrl(application.jobLink);
  const hasWebsite = isSafeExternalUrl(application.companyWebsite);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-detail-title"
      onClick={onClose}
    >
      <div className="modal-dialog wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="app-detail-title" className="modal-title">
              {application.companyName} — {application.jobRole}
            </h2>
            <div style={{ marginTop: '0.35rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <StatusBadge status={application.status} />
              <span className="badge badge-neutral">{application.jobType}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="detail-grid">
          <div>
            <div className="detail-item-label">Application Date</div>
            <div className="detail-item-val">
              {formatDisplayDate(application.applicationDate)}
            </div>
          </div>
          <div>
            <div className="detail-item-label">Location</div>
            <div className="detail-item-val">{application.location || '—'}</div>
          </div>
          <div>
            <div className="detail-item-label">Salary</div>
            <div className="detail-item-val">{application.salary || '—'}</div>
          </div>
          <div>
            <div className="detail-item-label">Resume Version</div>
            <div className="detail-item-val">{application.resumeVersion || '—'}</div>
          </div>
          <div>
            <div className="detail-item-label">Contact Person</div>
            <div className="detail-item-val">{application.contactPerson || '—'}</div>
          </div>
          <div>
            <div className="detail-item-label">Contact Email</div>
            <div className="detail-item-val">
              {application.contactEmail ? (
                <a href={`mailto:${application.contactEmail}`} className="external-link">
                  <Mail size={14} aria-hidden="true" />
                  {application.contactEmail}
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
          <div>
            <div className="detail-item-label">Job Posting</div>
            <div className="detail-item-val">
              {hasJobLink ? (
                <a
                  href={application.jobLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="external-link"
                >
                  Open Posting <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
          <div>
            <div className="detail-item-label">Company Website</div>
            <div className="detail-item-val">
              {hasWebsite ? (
                <a
                  href={application.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="external-link"
                >
                  Visit Website <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
        </div>

        {application.notes && (
          <div>
            <div className="detail-item-label" style={{ marginBottom: '0.25rem' }}>
              Notes
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
              {application.notes}
            </p>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
            padding: '0.75rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
          }}
        >
          <label htmlFor="detail-status-select" className="form-label" style={{ margin: 0 }}>
            Update Application Status:
          </label>
          <select
            id="detail-status-select"
            className="form-control"
            style={{ width: 'auto', minHeight: '38px' }}
            value={application.status}
            onChange={(e) => {
              updateApplicationStatus(application.id, e.target.value);
              showToast(`Status updated to ${e.target.value}`);
            }}
          >
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="card-title" style={{ marginBottom: '0.85rem' }}>
            Application Timeline
          </h3>
          <ApplicationTimeline
            application={application}
            interviews={interviews}
            reminders={reminders}
          />
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              onEdit(application);
            }}
          >
            <Pencil size={15} aria-hidden="true" />
            Edit Application
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
