import { useEffect, useState } from 'react';
import { CheckCircle2, Save, X } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { getTodayDateString, isValidDateString } from '../utils/dateUtils';
import { validateApplication } from '../utils/validators';

function buildInitialState(initialData) {
  if (initialData) {
    return {
      companyName: initialData.companyName || '',
      jobRole: initialData.jobRole || '',
      location: initialData.location || '',
      jobType: JOB_TYPES.includes(initialData.jobType) ? initialData.jobType : 'Full-time',
      salary: initialData.salary || '',
      applicationDate: isValidDateString(initialData.applicationDate)
        ? initialData.applicationDate
        : getTodayDateString(),
      jobLink: initialData.jobLink || '',
      companyWebsite: initialData.companyWebsite || '',
      contactPerson: initialData.contactPerson || '',
      contactEmail: initialData.contactEmail || '',
      resumeVersion: initialData.resumeVersion || '',
      status: APPLICATION_STATUSES.includes(initialData.status)
        ? initialData.status
        : 'Applied',
      notes: initialData.notes || '',
    };
  }

  return {
    companyName: '',
    jobRole: '',
    location: '',
    jobType: 'Full-time',
    salary: '',
    applicationDate: getTodayDateString(),
    jobLink: '',
    companyWebsite: '',
    contactPerson: '',
    contactEmail: '',
    resumeVersion: '',
    status: 'Applied',
    notes: '',
  };
}

export default function ApplicationForm({
  initialData = null,
  isEditMode = false,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setFormData(buildInitialState(initialData));
    setErrors({});
    setSuccessMessage('');
  }, [initialData]);

  const handleChange = (field, value) => {
    setSuccessMessage('');
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateApplication(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessMessage('');
      return;
    }

    onSubmit(formData);

    if (!isEditMode) {
      setFormData(buildInitialState(null));
      setErrors({});
      setSuccessMessage('Application saved successfully. You can add another one below.');
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      {successMessage && (
        <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div className="alert-content">
            <strong>Saved</strong>
            <p>{successMessage}</p>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="app-company" className="form-label">
              Company Name<span className="required-mark">*</span>
            </label>
            <input
              id="app-company"
              type="text"
              className={`form-control ${errors.companyName ? 'is-invalid' : ''}`}
              placeholder="e.g., TCS"
              value={formData.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              maxLength={120}
              aria-invalid={Boolean(errors.companyName)}
              aria-describedby={errors.companyName ? 'app-company-err' : undefined}
            />
            {errors.companyName && (
              <p id="app-company-err" className="field-error">
                {errors.companyName}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="app-role" className="form-label">
              Job Role<span className="required-mark">*</span>
            </label>
            <input
              id="app-role"
              type="text"
              className={`form-control ${errors.jobRole ? 'is-invalid' : ''}`}
              placeholder="e.g., Software Developer"
              value={formData.jobRole}
              onChange={(e) => handleChange('jobRole', e.target.value)}
              maxLength={120}
              aria-invalid={Boolean(errors.jobRole)}
              aria-describedby={errors.jobRole ? 'app-role-err' : undefined}
            />
            {errors.jobRole && (
              <p id="app-role-err" className="field-error">
                {errors.jobRole}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="app-location" className="form-label">
              Job Location
            </label>
            <input
              id="app-location"
              type="text"
              className="form-control"
              placeholder="e.g., Chennai / Remote"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="app-job-type" className="form-label">
              Job Type<span className="required-mark">*</span>
            </label>
            <select
              id="app-job-type"
              className={`form-control ${errors.jobType ? 'is-invalid' : ''}`}
              value={formData.jobType}
              onChange={(e) => handleChange('jobType', e.target.value)}
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.jobType && <p className="field-error">{errors.jobType}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="app-salary" className="form-label">
              Salary / Compensation
            </label>
            <input
              id="app-salary"
              type="text"
              className="form-control"
              placeholder="e.g., 4 LPA or ₹40,000/mo"
              value={formData.salary}
              onChange={(e) => handleChange('salary', e.target.value)}
              maxLength={60}
            />
          </div>

          <div className="form-group">
            <label htmlFor="app-date" className="form-label">
              Application Date<span className="required-mark">*</span>
            </label>
            <input
              id="app-date"
              type="date"
              className={`form-control ${errors.applicationDate ? 'is-invalid' : ''}`}
              value={formData.applicationDate}
              onChange={(e) => handleChange('applicationDate', e.target.value)}
              aria-invalid={Boolean(errors.applicationDate)}
              aria-describedby={errors.applicationDate ? 'app-date-err' : undefined}
            />
            {errors.applicationDate && (
              <p id="app-date-err" className="field-error">
                {errors.applicationDate}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="app-status" className="form-label">
              Status<span className="required-mark">*</span>
            </label>
            <select
              id="app-status"
              className={`form-control ${errors.status ? 'is-invalid' : ''}`}
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.status && <p className="field-error">{errors.status}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="app-resume" className="form-label">
              Resume Version
            </label>
            <input
              id="app-resume"
              type="text"
              className="form-control"
              placeholder="e.g., Frontend_Developer_Resume.pdf"
              value={formData.resumeVersion}
              onChange={(e) => handleChange('resumeVersion', e.target.value)}
              maxLength={120}
            />
          </div>
        </div>

        <h3 className="form-section-title">Company Links &amp; Recruiter Details (Optional)</h3>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="app-job-link" className="form-label">
              Job Link (URL)
            </label>
            <input
              id="app-job-link"
              type="url"
              className={`form-control ${errors.jobLink ? 'is-invalid' : ''}`}
              placeholder="https://company.com/careers/role"
              value={formData.jobLink}
              onChange={(e) => handleChange('jobLink', e.target.value)}
              aria-invalid={Boolean(errors.jobLink)}
              aria-describedby={errors.jobLink ? 'app-job-link-err' : undefined}
            />
            {errors.jobLink && (
              <p id="app-job-link-err" className="field-error">
                {errors.jobLink}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="app-website" className="form-label">
              Company Website (URL)
            </label>
            <input
              id="app-website"
              type="url"
              className={`form-control ${errors.companyWebsite ? 'is-invalid' : ''}`}
              placeholder="https://company.com"
              value={formData.companyWebsite}
              onChange={(e) => handleChange('companyWebsite', e.target.value)}
              aria-invalid={Boolean(errors.companyWebsite)}
              aria-describedby={errors.companyWebsite ? 'app-website-err' : undefined}
            />
            {errors.companyWebsite && (
              <p id="app-website-err" className="field-error">
                {errors.companyWebsite}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="app-contact-person" className="form-label">
              Contact Person
            </label>
            <input
              id="app-contact-person"
              type="text"
              className="form-control"
              placeholder="Recruiter or hiring manager name"
              value={formData.contactPerson}
              onChange={(e) => handleChange('contactPerson', e.target.value)}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="app-contact-email" className="form-label">
              Contact Email
            </label>
            <input
              id="app-contact-email"
              type="email"
              className={`form-control ${errors.contactEmail ? 'is-invalid' : ''}`}
              placeholder="recruiter@company.com"
              value={formData.contactEmail}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
              aria-invalid={Boolean(errors.contactEmail)}
              aria-describedby={errors.contactEmail ? 'app-email-err' : undefined}
            />
            {errors.contactEmail && (
              <p id="app-email-err" className="field-error">
                {errors.contactEmail}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="app-notes" className="form-label">
            Notes
          </label>
          <textarea
            id="app-notes"
            className="form-control"
            placeholder="Assessment status, referral info, key role notes..."
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            maxLength={600}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            <X size={16} aria-hidden="true" />
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} aria-hidden="true" />
            {isEditMode ? 'Update Application' : 'Save Application'}
          </button>
        </div>
      </div>
    </form>
  );
}
