import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bell,
  Calendar as CalendarIcon,
  CalendarClock,
  Download,
  Info,
} from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import {
  sortInterviewsByDateTime,
  sortReminders,
} from '../utils/calculations';
import { downloadInterviewsCsv, downloadRemindersCsv } from '../utils/csvExport';
import { getCurrentMonthKey, isOverdueReminder } from '../utils/dateUtils';
import InterviewForm from '../components/InterviewForm';
import InterviewList from '../components/InterviewList';
import ReminderForm from '../components/ReminderForm';
import ReminderList from '../components/ReminderList';
import CalendarView from '../components/CalendarView';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Interviews() {
  const {
    applications,
    applicationMap,
    interviews,
    reminders,
    preferences,
    addInterview,
    updateInterview,
    deleteInterview,
    addReminder,
    updateReminder,
    toggleReminderStatus,
    deleteReminder,
    showToast,
  } = useApplications();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(() =>
    ['interviews', 'reminders', 'calendar'].includes(initialTab)
      ? initialTab
      : 'interviews'
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (['interviews', 'reminders', 'calendar'].includes(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const [editingInterview, setEditingInterview] = useState(null);
  const [interviewToDelete, setInterviewToDelete] = useState(null);

  const [editingReminder, setEditingReminder] = useState(null);
  const [reminderToDelete, setReminderToDelete] = useState(null);

  const upcomingInterviews = useMemo(
    () =>
      sortInterviewsByDateTime(
        interviews.filter((i) => i.status === 'Upcoming'),
        true
      ),
    [interviews]
  );

  const pastOrCompletedInterviews = useMemo(
    () =>
      sortInterviewsByDateTime(
        interviews.filter((i) => i.status !== 'Upcoming'),
        false
      ),
    [interviews]
  );

  const pendingReminders = useMemo(
    () => sortReminders(reminders.filter((r) => r.status === 'Pending')),
    [reminders]
  );

  const completedReminders = useMemo(
    () => sortReminders(reminders.filter((r) => r.status === 'Completed')),
    [reminders]
  );

  const overdueCount = useMemo(
    () => pendingReminders.filter((r) => isOverdueReminder(r)).length,
    [pendingReminders]
  );

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'interviews' ? {} : { tab });
  };

  const handleInterviewSubmit = (payload) => {
    if (editingInterview) {
      updateInterview(editingInterview.id, payload);
      showToast(`Updated ${payload.round} interview`);
      setEditingInterview(null);
    } else {
      addInterview(payload);
      showToast(`Scheduled ${payload.round} interview`);
    }
  };

  const handleReminderSubmit = (payload) => {
    if (editingReminder) {
      updateReminder(editingReminder.id, payload);
      showToast(`Updated reminder "${payload.title}"`);
      setEditingReminder(null);
    } else {
      addReminder(payload);
      showToast(`Added reminder "${payload.title}"`);
    }
  };

  const handleExportInterviews = () => {
    if (interviews.length === 0) {
      showToast('No interviews available to export.', 'warning');
      return;
    }
    const filename = `job-interviews-${getCurrentMonthKey()}.csv`;
    downloadInterviewsCsv(interviews, applicationMap, filename);
    showToast(`Exported ${interviews.length} interview(s) to ${filename}`);
  };

  const handleExportReminders = () => {
    if (reminders.length === 0) {
      showToast('No reminders available to export.', 'warning');
      return;
    }
    const filename = `job-reminders-${getCurrentMonthKey()}.csv`;
    downloadRemindersCsv(reminders, applicationMap, filename);
    showToast(`Exported ${reminders.length} reminder(s) to ${filename}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Interviews, Reminders &amp; Calendar</h2>
          <p className="page-header-subtitle">
            Schedule interview rounds, manage follow-ups, and view your monthly calendar.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {activeTab === 'interviews' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportInterviews}
            >
              <Download size={15} aria-hidden="true" />
              Export Interviews CSV
            </button>
          )}
          {activeTab === 'reminders' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportReminders}
            >
              <Download size={15} aria-hidden="true" />
              Export Reminders CSV
            </button>
          )}
        </div>
      </div>

      <div className="tabs-bar" role="tablist" aria-label="Tracker sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'interviews'}
          className={`tab-btn ${activeTab === 'interviews' ? 'active' : ''}`}
          onClick={() => switchTab('interviews')}
        >
          <CalendarClock size={16} aria-hidden="true" />
          Interviews ({interviews.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reminders'}
          className={`tab-btn ${activeTab === 'reminders' ? 'active' : ''}`}
          onClick={() => switchTab('reminders')}
        >
          <Bell size={16} aria-hidden="true" />
          Follow-up Reminders ({pendingReminders.length}
          {overdueCount > 0 ? ` · ${overdueCount} overdue` : ''})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'calendar'}
          className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => switchTab('calendar')}
        >
          <CalendarIcon size={16} aria-hidden="true" />
          Calendar View
        </button>
      </div>

      {activeTab === 'interviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <InterviewForm
            applications={applications}
            initialData={editingInterview}
            isEditMode={Boolean(editingInterview)}
            onSubmit={handleInterviewSubmit}
            onCancel={editingInterview ? () => setEditingInterview(null) : undefined}
          />

          <div className="two-col-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">
                    Upcoming Interviews ({upcomingInterviews.length})
                  </h3>
                  <p className="card-subtitle">Sorted chronologically by date and time</p>
                </div>
              </div>
              <InterviewList
                interviews={upcomingInterviews}
                applicationMap={applicationMap}
                emptyTitle="No upcoming interviews"
                emptyDescription="Use the form above to schedule an interview for any saved application."
                onEdit={setEditingInterview}
                onDelete={setInterviewToDelete}
                onMarkCompleted={(item) => {
                  updateInterview(item.id, { ...item, status: 'Completed' });
                  showToast(`${item.round} interview marked Completed`);
                }}
              />
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">
                    Completed &amp; Cancelled ({pastOrCompletedInterviews.length})
                  </h3>
                  <p className="card-subtitle">Previous interview rounds and notes</p>
                </div>
              </div>
              <InterviewList
                interviews={pastOrCompletedInterviews}
                applicationMap={applicationMap}
                emptyTitle="No completed interviews yet"
                emptyDescription="Completed or cancelled interview rounds will appear here."
                onEdit={setEditingInterview}
                onDelete={setInterviewToDelete}
              />
            </section>
          </div>
        </div>
      )}

      {activeTab === 'reminders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="alert alert-info">
            <Info size={18} aria-hidden="true" />
            <div className="alert-content">
              <strong>In-app reminders</strong>
              <p>
                Reminders are stored in your browser and appear when you open this app. Push
                or email notifications are not sent while the browser is closed.
              </p>
            </div>
          </div>

          <ReminderForm
            applications={applications}
            initialData={editingReminder}
            isEditMode={Boolean(editingReminder)}
            onSubmit={handleReminderSubmit}
            onCancel={editingReminder ? () => setEditingReminder(null) : undefined}
          />

          <div className="two-col-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">
                    Pending &amp; Overdue ({pendingReminders.length})
                  </h3>
                  <p className="card-subtitle">Overdue follow-ups are highlighted first</p>
                </div>
              </div>
              <ReminderList
                reminders={pendingReminders}
                applicationMap={applicationMap}
                emptyTitle="No pending reminders"
                emptyDescription="Add a follow-up reminder above to stay on top of applications."
                onToggleStatus={(id) => {
                  toggleReminderStatus(id);
                  showToast('Reminder marked Completed');
                }}
                onEdit={setEditingReminder}
                onDelete={setReminderToDelete}
              />
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">
                    Completed Reminders ({completedReminders.length})
                  </h3>
                  <p className="card-subtitle">Follow-ups you have already finished</p>
                </div>
              </div>
              <ReminderList
                reminders={completedReminders}
                applicationMap={applicationMap}
                emptyTitle="No completed reminders yet"
                emptyDescription="Completed reminders can be reviewed or reopened here."
                onToggleStatus={(id) => {
                  toggleReminderStatus(id);
                  showToast('Reminder reopened as Pending');
                }}
                onEdit={setEditingReminder}
                onDelete={setReminderToDelete}
              />
            </section>
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <CalendarView
          interviews={interviews}
          reminders={reminders}
          applicationMap={applicationMap}
          showCompleted={preferences.showCompletedInCalendar}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(interviewToDelete)}
        title="Delete Interview"
        message={
          interviewToDelete
            ? `Are you sure you want to delete this ${interviewToDelete.round} interview?`
            : ''
        }
        onConfirm={() => {
          if (!interviewToDelete) return;
          deleteInterview(interviewToDelete.id);
          if (editingInterview?.id === interviewToDelete.id) {
            setEditingInterview(null);
          }
          showToast('Interview deleted');
          setInterviewToDelete(null);
        }}
        onCancel={() => setInterviewToDelete(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(reminderToDelete)}
        title="Delete Reminder"
        message={
          reminderToDelete
            ? `Are you sure you want to delete the reminder "${reminderToDelete.title}"?`
            : ''
        }
        onConfirm={() => {
          if (!reminderToDelete) return;
          deleteReminder(reminderToDelete.id);
          if (editingReminder?.id === reminderToDelete.id) {
            setEditingReminder(null);
          }
          showToast('Reminder deleted');
          setReminderToDelete(null);
        }}
        onCancel={() => setReminderToDelete(null)}
      />
    </div>
  );
}
