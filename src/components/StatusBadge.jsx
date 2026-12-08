import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Send,
  Sparkles,
  XCircle,
  MinusCircle,
} from 'lucide-react';
import { STATUS_BADGE_VARIANT } from '../utils/constants';

const STATUS_ICONS = {
  Applied: Send,
  Assessment: FileCheck2,
  Interview: Clock,
  Selected: CheckCircle2,
  'Offer Received': Sparkles,
  Rejected: XCircle,
  Withdrawn: MinusCircle,
};

export default function StatusBadge({ status }) {
  const variant = STATUS_BADGE_VARIANT[status] || 'neutral';
  const Icon = STATUS_ICONS[status] || Send;

  return (
    <span className={`badge badge-${variant}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
