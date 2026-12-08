import { Link } from 'react-router-dom';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';

export default function Navbar({ pageTitle, onOpenMenu }) {
  const { theme, toggleTheme } = useApplications();
  const isDark = theme === 'dark';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="btn btn-ghost btn-icon menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="navbar-title">{pageTitle}</h1>
      </div>

      <div className="navbar-actions">
        <Link to="/applications/new" className="btn btn-primary btn-sm">
          <Plus size={16} aria-hidden="true" />
          <span className="navbar-add-label">Add Application</span>
        </Link>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          <span className="theme-toggle-label">{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
}
