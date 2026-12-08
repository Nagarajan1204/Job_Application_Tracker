import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Save, X } from 'lucide-react';
import { REMINDER_STATUSES } from '../utils/constants';
import { getTodayDateString, isValidDateString } from '../utils/dateUtils';
import { validateReminder } from '../utils/validators';

function buildInitialState(initialData, applications) {
  if (initialData) {
    return {
      applicationId: initialData.applicationId || '',
      title: initialData.title || '',
      date: isValidDateString(initialData.date) ? initialData.date : getTodayDateString(),
      time: initialData.time || '',
      notes: initialData.notes || '',
      status: REMINDER_STATUSES.includes(initialData.status)
        ? initialData.status
        : 'Pending',
    };
  }
  return {
    applicationId: applications[0]?.id || '',
    title: '',
    date: getTodayDateString(),
    time: '',
    notes: '',
    status: 'Pending',
  };
}

export default function ReminderForm({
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

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateReminder(formData, validAppIds);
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
            Add a job application first to attach follow-up reminders.{' '}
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
            {isEditMode ? 'Edit Reminder' : 'Add Follow-up Reminder'}
          </h2>
          <p className="card-subtitle">
            Reminders appear inside the app when you open it
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="rem-app" className="form-label">
              Related Application<span className="required-mark">*</span>
            </label>
            <select
              id="rem-app"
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
            <label htmlFor="rem-title" className="form-label">
              Reminder Title<span className="required-mark">*</span>
            </label>
            <input
              id="rem-title"
              type="text"
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              placeholder="e.g., Follow up with recruiter"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              maxLength={120}
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="rem-date" className="form-label">
              Reminder Date<span className="required-mark">*</span>
            </label>
            <input
              id="rem-date"
              type="date"
              className={`form-control ${errors.date ? 'is-invalid' : ''}`}
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
            />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="rem-time" className="form-label">
              Time (optional)
            </label>
            <input
              id="rem-time"
              type="time"
              className="form-control"
              value={formData.time}
              onChange={(e) => handleChange('time', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="rem-status" className="form-label">
              Status
            </label>
            <select
              id="rem-status"
              className="form-control"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {REMINDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="rem-notes" className="form-label">
            Notes
          </label>
          <textarea
            id="rem-notes"
            className="form-control"
            placeholder="Questions to ask or email draft notes..."
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            maxLength={400}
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
            {isEditMode ? 'Update Reminder' : 'Save Reminder'}
          </button>
        </div>
      </div>
    </form>
  );
}
