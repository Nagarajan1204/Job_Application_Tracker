import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Save, X } from 'lucide-react';
import {
  INTERVIEW_MODES,
  INTERVIEW_ROUNDS,
  INTERVIEW_STATUSES,
} from '../utils/constants';
import { getTodayDateString, isValidDateString } from '../utils/dateUtils';
import { validateInterview } from '../utils/validators';

function buildInitialState(initialData, applications) {
  if (initialData) {
    return {
      applicationId: initialData.applicationId || '',
      round: initialData.round || 'Technical',
      date: isValidDateString(initialData.date) ? initialData.date : getTodayDateString(),
      time: initialData.time || '',
      mode: INTERVIEW_MODES.includes(initialData.mode) ? initialData.mode : 'Online',
      meetingLinkOrLocation: initialData.meetingLinkOrLocation || '',
      status: INTERVIEW_STATUSES.includes(initialData.status)
        ? initialData.status
        : 'Upcoming',
      notes: initialData.notes || '',
    };
  }

  return {
    applicationId: applications[0]?.id || '',
    round: 'Technical',
    date: getTodayDateString(),
    time: '',
    mode: 'Online',
    meetingLinkOrLocation: '',
    status: 'Upcoming',
    notes: '',
  };
}

export default function InterviewForm({
  applications,
  initialData = null,
  isEditMode = false,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(() =>
    buildInitialState(initialData, applications)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(buildInitialState(initialData, applications));
    setErrors({});
  }, [initialData, applications]);

  const validAppIds = new Set(applications.map((a) => a.id));
  const missingSelectedApp =
    Boolean(formData.applicationId) && !validAppIds.has(formData.applicationId);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateInterview(formData, validAppIds);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit(formData);
    if (!isEditMode) {
      setFormData(buildInitialState(null, applications));
      setErrors({});
    }
  };

  if (applications.length === 0) {
    return (
      <div className="alert alert-warning">
        <AlertTriangle size={18} aria-hidden="true" />
        <div className="alert-content">
          <strong>No job applications yet</strong>
          <p>
            Add a job application first before scheduling an interview.{' '}
            <Link to="/applications/new" className="external-link">
              Add Application
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="card-header">
        <div>
          <h2 className="card-title">
            {isEditMode ? 'Edit Interview' : 'Schedule New Interview'}
          </h2>
          <p className="card-subtitle">Link an interview round to one of your applications</p>
        </div>
      </div>

      {missingSelectedApp && (
        <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
          <AlertTriangle size={18} aria-hidden="true" />
          <div className="alert-content">
            <strong>Application missing</strong>
            <p>
              The previously linked application no longer exists. Please choose a valid
              application.
            </p>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="int-app" className="form-label">
              Related Application<span className="required-mark">*</span>
            </label>
            <select
              id="int-app"
              className={`form-control ${errors.applicationId ? 'is-invalid' : ''}`}
              value={formData.applicationId}
              onChange={(e) => handleChange('applicationId', e.target.value)}
            >
              <option value="">Select application</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.companyName} — {app.jobRole}
                </option>
              ))}
            </select>
            {errors.applicationId && <p className="field-error">{errors.applicationId}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="int-round" className="form-label">
              Interview Round<span className="required-mark">*</span>
            </label>
            <select
              id="int-round"
              className={`form-control ${errors.round ? 'is-invalid' : ''}`}
              value={formData.round}
              onChange={(e) => handleChange('round', e.target.value)}
            >
              {INTERVIEW_ROUNDS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {errors.round && <p className="field-error">{errors.round}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="int-date" className="form-label">
              Interview Date<span className="required-mark">*</span>
            </label>
            <input
              id="int-date"
              type="date"
              className={`form-control ${errors.date ? 'is-invalid' : ''}`}
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
            />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="int-time" className="form-label">
              Interview Time
            </label>
            <input
              id="int-time"
              type="time"
              className="form-control"
              value={formData.time}
              onChange={(e) => handleChange('time', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="int-mode" className="form-label">
              Interview Mode
            </label>
            <select
              id="int-mode"
              className="form-control"
              value={formData.mode}
              onChange={(e) => handleChange('mode', e.target.value)}
            >
              {INTERVIEW_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="int-status" className="form-label">
              Interview Status<span className="required-mark">*</span>
            </label>
            <select
              id="int-status"
              className={`form-control ${errors.status ? 'is-invalid' : ''}`}
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {INTERVIEW_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.status && <p className="field-error">{errors.status}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="int-location" className="form-label">
            Meeting Link or Location
          </label>
          <input
            id="int-location"
            type="text"
            className={`form-control ${errors.meetingLinkOrLocation ? 'is-invalid' : ''}`}
            placeholder="https://meet.example.com/... or Office Address"
            value={formData.meetingLinkOrLocation}
            onChange={(e) => handleChange('meetingLinkOrLocation', e.target.value)}
            maxLength={200}
          />
          {errors.meetingLinkOrLocation && (
            <p className="field-error">{errors.meetingLinkOrLocation}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="int-notes" className="form-label">
            Notes
          </label>
          <textarea
            id="int-notes"
            className="form-control"
            placeholder="Topics to prepare, interviewer names, feedback..."
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            maxLength={500}
          />
        </div>

        <div className="form-actions">
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              <X size={16} aria-hidden="true" />
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            <Save size={16} aria-hidden="true" />
            {isEditMode ? 'Update Interview' : 'Schedule Interview'}
          </button>
        </div>
      </div>
    </form>
  );
}
