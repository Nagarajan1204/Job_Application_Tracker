import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';

export default function ApplicationFilters({
  filters,
  companyOptions,
  locationOptions,
  onFilterChange,
}) {
  return (
    <div className="filters-grid">
      <div className="form-group">
        <label htmlFor="filter-status" className="form-label">
          Status
        </label>
        <select
          id="filter-status"
          className="form-control"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="all">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="filter-job-type" className="form-label">
          Job Type
        </label>
        <select
          id="filter-job-type"
          className="form-control"
          value={filters.jobType}
          onChange={(e) => onFilterChange('jobType', e.target.value)}
        >
          <option value="all">All Job Types</option>
          {JOB_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="filter-company" className="form-label">
          Company
        </label>
        <select
          id="filter-company"
          className="form-control"
          value={filters.company}
          onChange={(e) => onFilterChange('company', e.target.value)}
        >
          <option value="all">All Companies</option>
          {companyOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="filter-location" className="form-label">
          Location
        </label>
        <select
          id="filter-location"
          className="form-control"
          value={filters.location}
          onChange={(e) => onFilterChange('location', e.target.value)}
        >
          <option value="all">All Locations</option>
          {locationOptions.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="filter-month" className="form-label">
          Month &amp; Year
        </label>
        <input
          id="filter-month"
          type="month"
          className="form-control"
          value={filters.month}
          onChange={(e) => onFilterChange('month', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="filter-start-date" className="form-label">
          From Date
        </label>
        <input
          id="filter-start-date"
          type="date"
          className="form-control"
          value={filters.startDate}
          onChange={(e) => onFilterChange('startDate', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="filter-end-date" className="form-label">
          To Date
        </label>
        <input
          id="filter-end-date"
          type="date"
          className="form-control"
          value={filters.endDate}
          onChange={(e) => onFilterChange('endDate', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="filter-sort" className="form-label">
          Sort By Date
        </label>
        <select
          id="filter-sort"
          className="form-control"
          value={filters.sortOrder}
          onChange={(e) => onFilterChange('sortOrder', e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>
    </div>
  );
}
