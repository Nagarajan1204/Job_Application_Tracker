import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';

export default function Toast() {
  const { toast, dismissToast } = useApplications();

  if (!toast) return null;

  const Icon =
    toast.variant === 'error'
      ? AlertCircle
      : toast.variant === 'warning'
      ? AlertTriangle
      : CheckCircle2;

  const colorClass =
    toast.variant === 'error'
      ? 'text-danger'
      : toast.variant === 'warning'
      ? 'text-warning'
      : 'text-success';

  return (
    <div className={`toast ${toast.variant}`} role="status" aria-live="polite">
      <Icon size={18} className={colorClass} aria-hidden="true" />
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        type="button"
        className="btn btn-ghost btn-icon"
        onClick={dismissToast}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
