import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, onClear }) {
  return (
    <div className="search-box">
      <label htmlFor="app-search" className="sr-only">
        Search job applications
      </label>
      <Search size={17} className="search-box-icon" aria-hidden="true" />
      <input
        id="app-search"
        type="search"
        className="form-control search-input"
        placeholder="Search by company, job role, location, or notes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={onClear}
          aria-label="Clear search"
          title="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
