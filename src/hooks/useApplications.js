import { useContext } from 'react';
import { JobTrackerContext } from '../context/JobTrackerContext';

export function useApplications() {
  const ctx = useContext(JobTrackerContext);
  if (!ctx) {
    throw new Error('useApplications must be used within a JobTrackerProvider');
  }
  return ctx;
}
