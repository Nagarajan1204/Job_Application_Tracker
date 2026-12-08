import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  PlusCircle,
  Send,
  XCircle,
} from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import {
  calculateDashboardStats,
  sortApplications,
  sortInterviewsByDateTime,
  sortReminders,
} from '../utils/calculations';
import { isOverdueReminder } from '../utils/dateUtils';
import SummaryCard from '../components/SummaryCard';
import StatusChart from '../components/StatusChart';
import ActivityChart from '../components/ActivityChart';
import ApplicationTable from '../components/ApplicationTable';
import InterviewList from '../components/InterviewList';
import ReminderList from '../components/ReminderList';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function Dashboard() {
  const {
    applications,
    applicationMap,
    interviews,
    reminders,
    preferences,
    updateApplicationStatus,
    deleteApplication,
    updateInterview,
    toggleReminderStatus,
    showToast,
  } = useApplications();

  const navigate = useNavigate();
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [appToDelete, setAppToDelete] = useState(null);

  const stats = useMemo(
    () => calculateDashboardStats(applications, interviews),
    [applications, interviews]
  );

  const recentApplications = useMemo(
    () => sortApplications(applications, 'newest').slice(0, 5),
    [applications]
  );

  const upcomingInterviews = useMemo(
    () =>
      sortInterviewsByDateTime(
        interviews.filter((item) => item.status === 'Upcoming'),
        true
      ).slice(0, 5),
    [interviews]
  );

  const pendingReminders = useMemo(
    () =>
      sortReminders(reminders.filter((item) => item.status === 'Pending')).slice(0, 5),
    [reminders]
  );

  const overdueCount = useMemo(
    () => reminders.filter((item) => isOverdueReminder(item)).length,
    [reminders]
  );

  const selectedApplication = selectedAppId ? applicationMap.get(selectedAppId) || null : null;

  const linkedCountsForDelete = useMemo(() => {
    if (!appToDelete) return { interviews: 0, reminders: 0 };
    return {
      interviews: interviews.filter((i) => i.applicationId === appToDelete.id).length,
      reminders: reminders.filter((r) => r.applicationId === appToDelete.id).length,
    };
  }, [appToDelete, interviews, reminders]);

  const handleConfirmDelete = () => {
    if (!appToDelete) return;
    deleteApplication(appToDelete.id);
    showToast(`Deleted "${appToDelete.companyName} — ${appToDelete.jobRole}"`);
    setAppToDelete(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Job Search Overview</h2>
          <p className="page-header-subtitle">
            Monitor your applications, upcoming interviews, and follow-up reminders.
          </p>
        </div>

        <Link to="/applications/new" className="btn btn-primary">
          <PlusCircle size={16} aria-hidden="true" />
          Add Application
        </Link>
      </div>

      {preferences.showOverdueBanner && overdueCount > 0 && (
        <div className="alert alert-danger" role="alert">
          <AlertCircle size={19} aria-hidden="true" />
          <div className="alert-content">
            <strong>
              You have {overdueCount} overdue follow-up reminder{overdueCount > 1 ? 's' : ''}
            </strong>
            <p>
              Review pending follow-ups below or open the{' '}
              <Link to="/interviews" className="external-link">
                Interview &amp; Reminder Tracker
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      <section className="summary-grid-5" aria-label="Application summary statistics">
        <SummaryCard
          label="Total Applications"
          value={stats.totalApplications}
          hint="All saved applications"
          icon={Briefcase}
          variant="info"
        />
        <SummaryCard
          label="Applied"
          value={stats.appliedCount}
          hint="Awaiting initial response"
          icon={Send}
          variant="info"
          valueClassName="text-primary-accent"
        />
        <SummaryCard
          label="Interviews"
          value={stats.interviewStageCount}
          hint="In Interview stage or upcoming round"
          icon={CalendarClock}
          variant="warning"
          valueClassName="text-warning"
        />
        <SummaryCard
          label="Selected / Offers"
          value={stats.selectedCount}
          hint="Selected or Offer Received"
          icon={CheckCircle2}
          variant="success"
          valueClassName="text-success"
        />
        <SummaryCard
          label="Rejected"
          value={stats.rejectedCount}
          hint="Applications marked Rejected"
          icon={XCircle}
          variant="danger"
          valueClassName="text-danger"
        />
      </section>

      {applications.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={Briefcase}
            title="Start tracking your job applications"
            description="Add your first job application to view status charts, monthly activity, interview schedules, and follow-up reminders."
            action={
              <Link to="/applications/new" className="btn btn-primary">
                <PlusCircle size={17} aria-hidden="true" />
                Add Your First Application
              </Link>
            }
          />
        </section>
      ) : (
        <>
          <div className="charts-grid">
            <StatusChart applications={applications} />
            <ActivityChart applications={applications} />
          </div>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Applications</h2>
                <p className="card-subtitle">Latest 5 submitted applications</p>
              </div>
              <Link to="/applications" className="btn btn-secondary btn-sm">
                View All
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <ApplicationTable
              applications={recentApplications}
              onView={(app) => setSelectedAppId(app.id)}
              onEdit={(app) => navigate(`/applications/${app.id}/edit`)}
              onDelete={setAppToDelete}
              onStatusChange={(id, status) => {
                updateApplicationStatus(id, status);
                showToast(`Status updated to ${status}`);
              }}
            />
          </section>

          <div className="two-col-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming Interviews</h2>
                  <p className="card-subtitle">Sorted by date and time</p>
                </div>
                <Link to="/interviews" className="btn btn-secondary btn-sm">
                  Manage
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <InterviewList
                interviews={upcomingInterviews}
                applicationMap={applicationMap}
                emptyTitle="No upcoming interviews"
                emptyDescription="Schedule an interview round in the Interview Tracker."
                onMarkCompleted={(item) => {
                  updateInterview(item.id, { ...item, status: 'Completed' });
                  showToast(`${item.round} interview marked Completed`);
                }}
              />
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Pending Follow-up Reminders</h2>
                  <p className="card-subtitle">Overdue and upcoming in-app reminders</p>
                </div>
                <Link to="/interviews?tab=reminders" className="btn btn-secondary btn-sm">
                  Manage
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <ReminderList
                reminders={pendingReminders}
                applicationMap={applicationMap}
                emptyTitle="No pending reminders"
                emptyDescription="All caught up! Add reminders in the Interview & Reminder Tracker."
                onToggleStatus={(id) => {
                  toggleReminderStatus(id);
                  showToast('Reminder status updated');
                }}
              />
            </section>
          </div>
        </>
      )}

      <ApplicationDetailModal
        application={selectedApplication}
        onClose={() => setSelectedAppId(null)}
        onEdit={(app) => navigate(`/applications/${app.id}/edit`)}
      />

      <ConfirmDialog
        isOpen={Boolean(appToDelete)}
        title="Delete Application"
        message={
          appToDelete
            ? `Are you sure you want to delete "${appToDelete.companyName} — ${
                appToDelete.jobRole
              }"?${
                linkedCountsForDelete.interviews > 0 || linkedCountsForDelete.reminders > 0
                  ? ` This will also permanently delete ${linkedCountsForDelete.interviews} linked interview(s) and ${linkedCountsForDelete.reminders} linked reminder(s).`
                  : ''
              }`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setAppToDelete(null)}
      />
    </div>
  );
}
