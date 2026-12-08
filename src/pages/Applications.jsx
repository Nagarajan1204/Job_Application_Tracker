import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Download, PlusCircle, RotateCcw, SearchX } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import {
  filterAndSortApplications,
  getUniqueFieldValues,
} from '../utils/calculations';
import { downloadApplicationsCsv } from '../utils/csvExport';
import { getCurrentMonthKey } from '../utils/dateUtils';
import SearchBar from '../components/SearchBar';
import ApplicationFilters from '../components/ApplicationFilters';
import ApplicationTable from '../components/ApplicationTable';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function Applications() {
  const {
    applications,
    applicationMap,
    interviews,
    reminders,
    preferences,
    updateApplicationStatus,
    deleteApplication,
    showToast,
  } = useApplications();

  const navigate = useNavigate();

  const [filters, setFilters] = useState(() => ({
    search: '',
    status: 'all',
    jobType: 'all',
    company: 'all',
    location: 'all',
    month: '',
    startDate: '',
    endDate: '',
    sortOrder: preferences.defaultSort || 'newest',
  }));

  const [selectedAppId, setSelectedAppId] = useState(null);
  const [appToDelete, setAppToDelete] = useState(null);

  const companyOptions = useMemo(
    () => getUniqueFieldValues(applications, 'companyName'),
    [applications]
  );

  const locationOptions = useMemo(
    () => getUniqueFieldValues(applications, 'location'),
    [applications]
  );

  const filteredApplications = useMemo(
    () => filterAndSortApplications(applications, filters),
    [applications, filters]
  );

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.status !== 'all' ||
      filters.jobType !== 'all' ||
      filters.company !== 'all' ||
      filters.location !== 'all' ||
      filters.month ||
      filters.startDate ||
      filters.endDate
  );

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      jobType: 'all',
      company: 'all',
      location: 'all',
      month: '',
      startDate: '',
      endDate: '',
      sortOrder: preferences.defaultSort || 'newest',
    });
  };

  const handleExportCsv = () => {
    if (filteredApplications.length === 0) {
      showToast('No applications available to export.', 'warning');
      return;
    }
    const suffix = filters.month || getCurrentMonthKey();
    const filename = `job-applications-${suffix}.csv`;
    const exported = downloadApplicationsCsv(filteredApplications, filename);
    if (exported) {
      showToast(`Exported ${filteredApplications.length} application(s) to ${filename}`);
    }
  };

  const selectedApplication = selectedAppId ? applicationMap.get(selectedAppId) || null : null;

  const linkedCounts = useMemo(() => {
    if (!appToDelete) return { interviews: 0, reminders: 0 };
    return {
      interviews: interviews.filter((i) => i.applicationId === appToDelete.id).length,
      reminders: reminders.filter((r) => r.applicationId === appToDelete.id).length,
    };
  }, [appToDelete, interviews, reminders]);

  const handleConfirmDelete = () => {
    if (!appToDelete) return;
    deleteApplication(appToDelete.id);
    if (selectedAppId === appToDelete.id) {
      setSelectedAppId(null);
    }
    showToast(`Deleted "${appToDelete.companyName} — ${appToDelete.jobRole}"`);
    setAppToDelete(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">My Applications</h2>
          <p className="page-header-subtitle">
            Search, filter, update status, inspect timelines, and export your applications.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={16} aria-hidden="true" />
            <span>
              {hasActiveFilters
                ? `Export Filtered CSV (${filteredApplications.length})`
                : `Export All CSV (${filteredApplications.length})`}
            </span>
          </button>
          <Link to="/applications/new" className="btn btn-primary">
            <PlusCircle size={16} aria-hidden="true" />
            Add Application
          </Link>
        </div>
      </div>

      <section className="card toolbar" aria-label="Search and filter applications">
        <div className="toolbar-top">
          <SearchBar
            value={filters.search}
            onChange={(val) => handleFilterChange('search', val)}
            onClear={() => handleFilterChange('search', '')}
          />
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
              <RotateCcw size={15} aria-hidden="true" />
              Clear Filters
            </button>
          )}
        </div>

        <ApplicationFilters
          filters={filters}
          companyOptions={companyOptions}
          locationOptions={locationOptions}
          onFilterChange={handleFilterChange}
        />

        {applications.length > 0 && (
          <div
            style={{
              paddingTop: '0.65rem',
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.88rem',
            }}
            className="text-muted"
          >
            Showing <strong>{filteredApplications.length}</strong> of{' '}
            <strong>{applications.length}</strong> application(s)
          </div>
        )}
      </section>

      <section className="card">
        {applications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No job applications recorded yet"
            description="Start adding roles you've applied for to track statuses, interviews, and follow-up reminders."
            action={
              <Link to="/applications/new" className="btn btn-primary">
                <PlusCircle size={16} aria-hidden="true" />
                Add Application
              </Link>
            }
          />
        ) : filteredApplications.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching applications found"
            description="Try clearing or adjusting your search keywords, date range, or dropdown filters."
            action={
              <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                <RotateCcw size={15} aria-hidden="true" />
                Clear Filters
              </button>
            }
          />
        ) : (
          <ApplicationTable
            applications={filteredApplications}
            onView={(app) => setSelectedAppId(app.id)}
            onEdit={(app) => navigate(`/applications/${app.id}/edit`)}
            onDelete={setAppToDelete}
            onStatusChange={(id, status) => {
              updateApplicationStatus(id, status);
              showToast(`Status updated to ${status}`);
            }}
          />
        )}
      </section>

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
                linkedCounts.interviews > 0 || linkedCounts.reminders > 0
                  ? ` Deleting this application will also remove ${linkedCounts.interviews} linked interview(s) and ${linkedCounts.reminders} linked reminder(s).`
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
