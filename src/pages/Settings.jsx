import { useState } from 'react';
import { Download, Moon, Sun, Trash2 } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import {
  downloadApplicationsCsv,
  downloadInterviewsCsv,
  downloadRemindersCsv,
} from '../utils/csvExport';
import { getCurrentMonthKey } from '../utils/dateUtils';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Settings() {
  const {
    applications,
    applicationMap,
    interviews,
    reminders,
    theme,
    preferences,
    toggleTheme,
    updatePreferences,
    clearAllData,
    showToast,
  } = useApplications();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExportApps = () => {
    if (applications.length === 0) {
      showToast('No applications to export.', 'warning');
      return;
    }
    const filename = `job-applications-${getCurrentMonthKey()}.csv`;
    downloadApplicationsCsv(applications, filename);
    showToast(`Exported ${applications.length} application(s)`);
  };

  const handleExportInterviews = () => {
    if (interviews.length === 0) {
      showToast('No interviews to export.', 'warning');
      return;
    }
    const filename = `job-interviews-${getCurrentMonthKey()}.csv`;
    downloadInterviewsCsv(interviews, applicationMap, filename);
    showToast(`Exported ${interviews.length} interview(s)`);
  };

  const handleExportReminders = () => {
    if (reminders.length === 0) {
      showToast('No reminders to export.', 'warning');
      return;
    }
    const filename = `job-reminders-${getCurrentMonthKey()}.csv`;
    downloadRemindersCsv(reminders, applicationMap, filename);
    showToast(`Exported ${reminders.length} reminder(s)`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '820px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Settings &amp; Data Management</h2>
          <p className="page-header-subtitle">
            Customize appearance, display preferences, CSV exports, and browser storage.
          </p>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Appearance</h3>
            <p className="card-subtitle">
              Theme preference is saved locally and restored automatically
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <strong>Color Theme</strong>
            <div className="text-muted" style={{ fontSize: '0.86rem' }}>
              Currently using {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            Switch to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Display Preferences</h3>
            <p className="card-subtitle">Control sorting, calendar events, and reminder alerts</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ maxWidth: '320px' }}>
            <label htmlFor="pref-default-sort" className="form-label">
              Default Application Sort Order
            </label>
            <select
              id="pref-default-sort"
              className="form-control"
              value={preferences.defaultSort}
              onChange={(e) => {
                updatePreferences({ defaultSort: e.target.value });
                showToast('Preference saved');
              }}
            >
              <option value="newest">Newest Application Date First</option>
              <option value="oldest">Oldest Application Date First</option>
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={preferences.showCompletedInCalendar}
              onChange={(e) => {
                updatePreferences({ showCompletedInCalendar: e.target.checked });
                showToast('Calendar display preference saved');
              }}
            />
            <span>Show completed interviews and reminders in Calendar View</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={preferences.showOverdueBanner}
              onChange={(e) => {
                updatePreferences({ showOverdueBanner: e.target.checked });
                showToast('Dashboard banner preference saved');
              }}
            />
            <span>Show overdue reminder alert banner on Dashboard</span>
          </label>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Export Data (CSV)</h3>
            <p className="card-subtitle">
              Download your saved records for spreadsheets or backup
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportApps}>
            <Download size={16} aria-hidden="true" />
            Export Applications ({applications.length})
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportInterviews}>
            <Download size={16} aria-hidden="true" />
            Export Interviews ({interviews.length})
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportReminders}>
            <Download size={16} aria-hidden="true" />
            Export Reminders ({reminders.length})
          </button>
        </div>
      </section>

      <section className="card" style={{ borderColor: 'rgba(220, 38, 38, 0.35)' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title text-danger">Danger Zone — Clear All Data</h3>
            <p className="card-subtitle">
              Permanently remove all applications, interviews, reminders, and history from{' '}
              <code>localStorage</code>.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-danger"
          onClick={() => setConfirmClearOpen(true)}
        >
          <Trash2 size={16} aria-hidden="true" />
          Clear All Data
        </button>
      </section>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Permanently Clear All Data?"
        message={`This will permanently delete all ${applications.length} application(s), ${interviews.length} interview(s), ${reminders.length} reminder(s), and status history from this browser. Export a CSV backup first if you want to keep a copy.`}
        confirmLabel="Yes, Clear Everything"
        onConfirm={() => {
          clearAllData();
          setConfirmClearOpen(false);
          showToast('All browser data cleared');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
