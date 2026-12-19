/**
 * Shared status badge mapping across requirements, bids, projects, issues, DLP, AMC, and payments.
 */

export interface StatusStyle {
  label: string;
  color: string;
  backgroundColor: string;
}

const STATUS_MAP: Record<string, StatusStyle> = {
  pending: {
    label: 'Pending',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
  },
  under_review: {
    label: 'Under Review',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
  },
  approval_pending: {
    label: 'Approval Pending',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
  },
  awaiting_bids: {
    label: 'Awaiting Bids',
    color: '#0369A1',
    backgroundColor: '#E0F2FE',
  },
  bids_received: {
    label: 'Bids Received',
    color: '#0369A1',
    backgroundColor: '#E0F2FE',
  },
  selected: {
    label: 'Selected',
    color: '#007E3E',
    backgroundColor: '#E8F7EF',
  },
  finalized: {
    label: 'Finalized',
    color: '#007E3E',
    backgroundColor: '#E8F7EF',
  },
  ongoing: {
    label: 'Ongoing',
    color: '#007E3E',
    backgroundColor: '#E8F7EF',
  },
  in_progress: {
    label: 'In Progress',
    color: '#007E3E',
    backgroundColor: '#E8F7EF',
  },
  active: {
    label: 'Active',
    color: '#007E3E',
    backgroundColor: '#E8F7EF',
  },
  completed: {
    label: 'Completed',
    color: '#007E3E',
    backgroundColor: '#DCFCE7',
  },
  resolved: {
    label: 'Resolved',
    color: '#007E3E',
    backgroundColor: '#DCFCE7',
  },
  approved: {
    label: 'Approved',
    color: '#007E3E',
    backgroundColor: '#DCFCE7',
  },
  paid: {
    label: 'Paid',
    color: '#007E3E',
    backgroundColor: '#DCFCE7',
  },
  open: {
    label: 'Open',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
  },
  closed: {
    label: 'Closed',
    color: '#4B5563',
    backgroundColor: '#F3F4F6',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
  },
  rejected: {
    label: 'Rejected',
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
  },
  expired: {
    label: 'Expired',
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
  },
  unpaid: {
    label: 'Unpaid',
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
  },
};

export function getStatusStyle(status?: string | null): StatusStyle {
  if (!status) {
    return {
      label: 'Unknown',
      color: '#4B5563',
      backgroundColor: '#F3F4F6',
    };
  }
  const key = status.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (STATUS_MAP[key]) {
    return STATUS_MAP[key];
  }
  const label = key
    .split('_')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return {
    label: label || status,
    color: '#4B5563',
    backgroundColor: '#F3F4F6',
  };
}
