export default function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
  variant = 'info',
  valueClassName = '',
}) {
  return (
    <article className="card summary-card">
      <div className="summary-card-top">
        <span className="summary-card-label">{label}</span>
        {Icon && (
          <span className={`summary-card-icon ${variant}`} aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className={`summary-card-value tabular-nums ${valueClassName}`}>{value}</div>
      {hint && <div className="summary-card-hint">{hint}</div>}
    </article>
  );
}
