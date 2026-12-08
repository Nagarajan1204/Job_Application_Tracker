import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { JobTrackerProvider } from './context/JobTrackerContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AddApplication from './pages/AddApplication';
import Interviews from './pages/Interviews';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function getPageTitle(pathname) {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/applications') return 'My Applications';
  if (pathname === '/applications/new') return 'Add Application';
  if (pathname.startsWith('/applications/') && pathname.endsWith('/edit')) {
    return 'Edit Application';
  }
  if (pathname.startsWith('/interviews')) return 'Interview Tracker';
  if (pathname.startsWith('/reports')) return 'Reports & Analytics';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Job Application Tracker';
}

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <Navbar pageTitle={pageTitle} onOpenMenu={() => setSidebarOpen(true)} />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/applications/new" element={<AddApplication />} />
            <Route path="/applications/:id/edit" element={<AddApplication />} />
            <Route path="/interviews" element={<Interviews />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <JobTrackerProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </JobTrackerProvider>
  );
}
