import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, FileEdit, ShieldAlert } from 'lucide-react';

const STATUS_CONFIG = {
  DRAFT: {
    label: 'Draft',
    bg: '#f1f5f9',
    color: '#475569',
    border: '#cbd5e1',
    icon: FileEdit
  },
  SUBMITTED: {
    label: 'Submitted',
    bg: '#eff6ff',
    color: '#2563eb',
    border: '#bfdbfe',
    icon: Clock
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    bg: '#fef3c7',
    color: '#d97706',
    border: '#fde68a',
    icon: Clock
  },
  APPROVED: {
    label: 'Approved',
    bg: '#ecfdf5',
    color: '#059669',
    border: '#a7f3d0',
    icon: CheckCircle2
  },
  REJECTED: {
    label: 'Rejected',
    bg: '#fef2f2',
    color: '#dc2626',
    border: '#fecaca',
    icon: XCircle
  },
  NEEDS_CORRECTION: {
    label: 'Action Required',
    bg: '#fff7ed',
    color: '#ea580c',
    border: '#ffedd5',
    icon: AlertTriangle
  }
};

function StatusBadge({ status, size = 'medium' }) {
  const normStatus = (status || 'DRAFT').toUpperCase();
  const config = STATUS_CONFIG[normStatus] || STATUS_CONFIG.DRAFT;
  const Icon = config.icon;

  const padding = size === 'small' ? '3px 8px' : '5px 12px';
  const fontSize = size === 'small' ? '0.75rem' : '0.85rem';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        borderRadius: '9999px',
        padding,
        fontSize,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.03em'
      }}
    >
      <Icon size={size === 'small' ? 13 : 15} />
      {config.label}
    </span>
  );
}

export default StatusBadge;
