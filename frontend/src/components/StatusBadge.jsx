const VARIANTS = {
  available: 'success',
  accepted: 'success',
  resolved: 'success',
  active: 'success',
  pending: 'warning',
  open: 'warning',
  rented: 'info',
  inactive: 'secondary',
  rejected: 'danger',
  dismissed: 'secondary',
  closed: 'dark',
  tenant: 'primary',
  owner: 'teal',
  admin: 'danger',
};

export default function StatusBadge({ status, label, className = '' }) {
  const variant = VARIANTS[status] || 'secondary';
  const style = status === 'owner' ? { backgroundColor: '#0f766e', color: '#fff' } : undefined;
  return (
    <span
      className={`badge text-bg-${variant} text-capitalize ${className}`}
      style={style}
    >
      {label || status}
    </span>
  );
}
