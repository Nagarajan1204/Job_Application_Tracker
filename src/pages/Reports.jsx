import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Download,
  PlusCircle,
  XCircle,
} from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import {
  calculateCompanyBreakdown,
  calculateDashboardStats,
  calculateInterviewStats,
  calculateStatusBreakdown,
  filterAndSortApplications,
} from '../utils/calculations';
import { downloadApplicationsCsv } from '../utils/csvExport';
import {
  MONTH_NAMES,
  formatMonthLabel,
  getAvailableYears,
  getCurrentMonthKey,
} from '../utils/dateUtils';
import SummaryCard from '../components/SummaryCard';
import StatusChart from '../components/StatusChart';
import ActivityChart from '../components/ActivityChart';
import JobTypeChart from '../components/JobTypeChart';
import EmptyState from '../components/EmptyState';

export default function Reports() {
  const { applications, interviews, showToast } = useApplications();

  const [scope, setScope] = useState('all'); // 'all' | 'month'
  const currentMonthKey = getCurrentMonthKey();
  const [defaultYear, defaultMonth] = currentMonthKey.split('-');
  const [selectedYear, setSelectedYear] = useState(Number(defaultYear));
  const [selectedMonthNum, setSelectedMonthNum] = useState(Number(defaultMonth));

  const availableYears = useMemo(
    () => getAvailableYears(applications),
    [applications]
  );

  const selectedMonthKey = `${selectedYear}-${String(selectedMonthNum).padStart(2, '0')}`;

  const scopedApplications = useMemo(() => {
    if (scope === 'all') return applications;
    return filterAndSortApplications(applications, { month: selectedMonthKey });
  }, [applications, scope, selectedMonthKey]);

  const scopedInterviews = useMemo(() => {
    if (scope === 'all') return interviews;
    const appIds = new Set(scopedApplications.map((a) => a.id));
    return interviews.filter(
      (item) =>
        (item.date && item.date.startsWith(selectedMonthKey)) ||
        appIds.has(item.applicationId)
    );
  }, [interviews, scope, selectedMonthKey, scopedApplications]);

  const stats = useMemo(
    () => calculateDashboardStats(scopedApplications, scopedInterviews),
    [scopedApplications, scopedInterviews]
  );
  const interviewStats = useMemo(
    () => calculateInterviewStats(scopedInterviews),
    [scopedInterviews]
  );
  const statusBreakdown = useMemo(
    () => calculateStatusBreakdown(scopedApplications),
    [scopedApplications]
  );
  const companyBreakdown = useMemo(
    () => calculateCompanyBreakdown(scopedApplications),
    [scopedApplications]
  );

  const handleExportCsv = () => {
    if (scopedApplications.length === 0) {
      showToast('No applications in the selected report scope to export.', 'warning');
      return;
    }
    const suffix = scope === 'month' ? selectedMonthKey : 'all';
    const filename = `job-applications-${suffix}.csv`;
    downloadApplicationsCsv(scopedApplications, filename);
    showToast(`Exported ${scopedApplications.length} application(s) to ${filename}`);
  };

  const scopeLabel =
    scope === 'month' ? formatMonthLabel(selectedMonthKey) : 'All Time';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Reports &amp; Analytics</h2>
          <p className="page-header-subtitle">
            Analyze job-search conversion, companies, job types, and interview progress ({scopeLabel}).
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <select
            aria-label="Report scope"
            className="form-control"
            style={{ width: 'auto', minHeight: '38px' }}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="month">Specific Month</option>
          </select>

          {scope === 'month' && (
            <>
              <select
                aria-label="Report month"
                className="form-control"
                style={{ width: 'auto', minHeight: '38px' }}
                value={selectedMonthNum}
                onChange={(e) => setSelectedMonthNum(Number(e.target.value))}
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Report year"
                className="form-control"
                style={{ width: 'auto', minHeight: '38px' }}
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </>
          )}

          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <section className="summary-grid-4" aria-label="Report metrics">
        <SummaryCard
          label="Total Applications"
          value={stats.totalApplications}
          hint={scopeLabel}
          icon={Briefcase}
          variant="info"
        />
        <SummaryCard
          label="Interviews (Sched. / Done)"
          value={`${interviewStats.upcoming} / ${interviewStats.completed}`}
          hint={`${interviewStats.total} total interview record(s)`}
          icon={CalendarClock}
          variant="warning"
          valueClassName="text-warning"
        />
        <SummaryCard
          label="Selected / Offers"
          value={stats.selectedCount}
          hint="Positive outcomes"
          icon={CheckCircle2}
          variant="success"
          valueClassName="text-success"
        />
        <SummaryCard
          label="Rejections"
          value={stats.rejectedCount}
          hint="Marked Rejected"
          icon={XCircle}
          variant="danger"
          valueClassName="text-danger"
        />
      </section>

      {scopedApplications.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={BarChart3}
            title={`No application data for ${scopeLabel}`}
            description="No applications match this reporting period. Try switching to All Time or adding a new application."
            action={
              <Link to="/applications/new" className="btn btn-primary">
                <PlusCircle size={16} aria-hidden="true" />
                Add Application
              </Link>
            }
          />
        </section>
      ) : (
        <>
          <div className="charts-grid">
            <StatusChart
              applications={scopedApplications}
              title={`Applications by Status (${scopeLabel})`}
            />
            <JobTypeChart applications={scopedApplications} />
          </div>

          <ActivityChart
            applications={applications}
            title="Applications Submitted Per Month"
            subtitle="6-month submission trend across your tracker"
          />

          <div className="two-col-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Status Breakdown</h3>
                  <p className="card-subtitle">Counts across each application stage</p>
                </div>
              </div>
              <div className="breakdown-list">
                {statusBreakdown.items.map((item) => {
                  const pct = (item.count / scopedApplications.length) * 100;
                  return (
                    <div key={item.status} className="breakdown-row">
                      <div className="breakdown-top">
                        <span>{item.status}</span>
                        <strong className="tabular-nums">
                          {item.count} ({pct.toFixed(0)}%)
                        </strong>
                      </div>
                      <div className="breakdown-track">
                        <div
                          className="breakdown-fill"
                          style={{ width: `${pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Applications by Company</h3>
                  <p className="card-subtitle">Top companies applied to ({companyBreakdown.length})</p>
                </div>
              </div>
              <div className="breakdown-list">
                {companyBreakdown.slice(0, 10).map((item) => {
                  const pct = (item.count / scopedApplications.length) * 100;
                  return (
                    <div key={item.companyName} className="breakdown-row">
                      <div className="breakdown-top">
                        <span>{item.companyName}</span>
                        <strong className="tabular-nums">{item.count}</strong>
                      </div>
                      <div className="breakdown-track">
                        <div className="breakdown-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
