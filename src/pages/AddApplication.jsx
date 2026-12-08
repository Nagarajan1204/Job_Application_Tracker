import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileWarning } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import ApplicationForm from '../components/ApplicationForm';
import EmptyState from '../components/EmptyState';

export default function AddApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addApplication, updateApplication, getApplicationById, showToast } =
    useApplications();

  const isEditMode = Boolean(id);
  const existingApplication = isEditMode ? getApplicationById(id) : null;

  const handleSubmit = (payload) => {
    if (isEditMode && existingApplication) {
      updateApplication(existingApplication.id, payload);
      showToast(`Updated "${payload.companyName} — ${payload.jobRole}"`);
      navigate('/applications');
    } else {
      addApplication(payload);
      showToast(`Added "${payload.companyName} — ${payload.jobRole}"`);
    }
  };

  const handleCancel = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(isEditMode ? '/applications' : '/');
    }
  };

  if (isEditMode && !existingApplication) {
    return (
      <section className="card form-card">
        <EmptyState
          icon={FileWarning}
          title="Application not found"
          description="The application you are trying to edit no longer exists or may have been deleted."
          action={
            <Link to="/applications" className="btn btn-primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to My Applications
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">
            {isEditMode ? 'Edit Job Application' : 'Add Job Application'}
          </h2>
          <p className="page-header-subtitle">
            {isEditMode
              ? 'Update role details, recruiter contacts, or status history.'
              : 'Record a new job application and track every stage from submission to offer.'}
          </p>
        </div>

        <Link to="/applications" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to My Applications
        </Link>
      </div>

      <ApplicationForm
        initialData={existingApplication}
        isEditMode={isEditMode}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  );
}
